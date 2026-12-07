import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral in-memory signing secret if SESSION_SECRET is not provided
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 24
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'teaberg-store.json');

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Meeting Scheduled'
  | 'Proposal Sent'
  | 'Converted'
  | 'Closed';

export type LeadType = 'franchise' | 'brochure' | 'territory' | 'contact';

const ALLOWED_STATUSES: ReadonlySet<LeadStatus> = new Set([
  'New',
  'Contacted',
  'Qualified',
  'Meeting Scheduled',
  'Proposal Sent',
  'Converted',
  'Closed',
]);

export interface LeadRecord {
  id: string;
  leadType: LeadType;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
  fullName: string;
  phone: string;
  email: string;
  state: string;
  city: string;
  locality: string;
  hasCommercialProperty: string;
  availableSpaceSqFt: string;
  investmentBudget: string;
  preferredFormat: string;
  expectedStartTimeframe: string;
  previousExperience: string;
  interestReason: string;
  additionalQuestions: string;
  sourceTag: string;
  consentGiven: boolean;
  notes: string;
  followUpDate: string;
  idempotencyKey?: string;
}

interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface StoreShape {
  admin: AdminCredential | null;
  leads: LeadRecord[];
}

function ensureStore(): StoreShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreShape = { admin: null, leads: [] };
    writeStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      admin: parsed.admin ?? null,
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
    };
  } catch {
    const fallback: StoreShape = { admin: null, leads: [] };
    writeStore(fallback);
    return fallback;
  }
}

function writeStore(data: StoreShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// Scrypt password hashing
function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyPasswordAgainstScrypt(password: string, cred: AdminCredential): boolean {
  const { hash } = hashPassword(password, cred.salt);
  const bufA = Buffer.from(hash, 'hex');
  const bufB = Buffer.from(cred.hash, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Stateless HMAC-SHA256 Bearer token (12h TTL)
function issueSessionToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt, nonce })).toString(
    'base64url',
  );
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

// Per-IP sliding-window rate limiter
const rateBuckets = new Map<string, number[]>();

function checkRateLimit(bucketKey: string, maxHits: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(bucketKey) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxHits) {
    rateBuckets.set(bucketKey, hits);
    return false;
  }
  hits.push(now);
  rateBuckets.set(bucketKey, hits);
  return true;
}

function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/\s+/g, ' ').slice(0, maxLen);
}

function cleanMultiline(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function hasRecentDuplicate(
  leads: LeadRecord[],
  leadType: LeadType,
  email: string,
  phone: string,
  idempotencyKey?: string,
): LeadRecord | undefined {
  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  const normalizedEmail = email.toLowerCase();
  const normalizedPhone = phone.replace(/[^\d]/g, '');

  return leads.find((lead) => {
    if (idempotencyKey && lead.idempotencyKey && lead.idempotencyKey === idempotencyKey) {
      return true;
    }
    const createdMs = Date.parse(lead.createdAt);
    if (Number.isNaN(createdMs) || createdMs < tenMinutesAgo) return false;
    return (
      lead.leadType === leadType &&
      lead.email.toLowerCase() === normalizedEmail &&
      lead.phone.replace(/[^\d]/g, '') === normalizedPhone
    );
  });
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Health route
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public Lead Submission Endpoints
  app.post('/api/leads/franchise', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`lead:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    // Honeypot spam trap
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(201).json({ id: 'accepted', referenceCode: 'TB-REQ' });
      return;
    }

    const fullName = cleanText(body.fullName, 120);
    const phone = cleanText(body.phone, 24);
    const email = cleanText(body.email, 160);
    const state = cleanText(body.state, 80);
    const city = cleanText(body.city, 80);
    const locality = cleanText(body.locality, 140);
    const hasCommercialProperty = cleanText(body.hasCommercialProperty, 40);
    const availableSpaceSqFt = cleanText(body.availableSpaceSqFt, 60);
    const investmentBudget = cleanText(body.investmentBudget, 100);
    const preferredFormat = cleanText(body.preferredFormat, 80);
    const expectedStartTimeframe = cleanText(body.expectedStartTimeframe, 80);
    const previousExperience = cleanText(body.previousExperience, 120);
    const interestReason = cleanMultiline(body.interestReason, 1200);
    const additionalQuestions = cleanMultiline(body.additionalQuestions, 1200);
    const sourceTag = cleanText(body.sourceTag, 80) || 'franchise_application';
    const idempotencyKey = cleanText(body.idempotencyKey, 80);
    const consentGiven = body.consentGiven === true;

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!state || !city) {
      res.status(400).json({ error: 'Please specify your preferred state and city.' });
      return;
    }
    if (!consentGiven) {
      res.status(400).json({ error: 'Please confirm your consent to be contacted by the franchise team.' });
      return;
    }

    const store = ensureStore();
    const dup = hasRecentDuplicate(store.leads, 'franchise', email, phone, idempotencyKey);
    if (dup) {
      res.status(200).json({
        id: dup.id,
        referenceCode: `TB-${dup.id.slice(0, 6).toUpperCase()}`,
        duplicatePrevented: true,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const record: LeadRecord = {
      id,
      leadType: 'franchise',
      status: 'New',
      createdAt: nowIso,
      updatedAt: nowIso,
      fullName,
      phone,
      email,
      state,
      city,
      locality,
      hasCommercialProperty,
      availableSpaceSqFt,
      investmentBudget,
      preferredFormat,
      expectedStartTimeframe,
      previousExperience,
      interestReason,
      additionalQuestions,
      sourceTag,
      consentGiven: true,
      notes: '',
      followUpDate: '',
      idempotencyKey: idempotencyKey || undefined,
    };

    store.leads.unshift(record);
    writeStore(store);

    res.status(201).json({
      id: record.id,
      referenceCode: `TB-${record.id.slice(0, 6).toUpperCase()}`,
    });
  });

  app.post('/api/leads/brochure', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`lead:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(201).json({ id: 'accepted', referenceCode: 'TB-BR' });
      return;
    }

    const fullName = cleanText(body.fullName, 120);
    const phone = cleanText(body.phone, 24);
    const email = cleanText(body.email, 160);
    const city = cleanText(body.city, 80);
    const consentGiven = body.consentGiven === true;

    if (fullName.length < 2 || !isValidPhone(phone) || !isValidEmail(email) || !city || !consentGiven) {
      res.status(400).json({ error: 'Please complete all required fields and provide consent.' });
      return;
    }

    const store = ensureStore();
    const dup = hasRecentDuplicate(store.leads, 'brochure', email, phone);
    if (dup) {
      res.status(200).json({
        id: dup.id,
        referenceCode: `TB-${dup.id.slice(0, 6).toUpperCase()}`,
        duplicatePrevented: true,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const record: LeadRecord = {
      id,
      leadType: 'brochure',
      status: 'New',
      createdAt: nowIso,
      updatedAt: nowIso,
      fullName,
      phone,
      email,
      state: '',
      city,
      locality: '',
      hasCommercialProperty: '',
      availableSpaceSqFt: '',
      investmentBudget: 'Brochure Request',
      preferredFormat: 'Unspecified',
      expectedStartTimeframe: '',
      previousExperience: '',
      interestReason: 'Requested TeaBerg Franchise Brochure',
      additionalQuestions: '',
      sourceTag: 'brochure_modal',
      consentGiven: true,
      notes: '',
      followUpDate: '',
    };

    store.leads.unshift(record);
    writeStore(store);

    res.status(201).json({
      id: record.id,
      referenceCode: `TB-${record.id.slice(0, 6).toUpperCase()}`,
    });
  });

  app.post('/api/leads/territory', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`lead:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(201).json({ id: 'accepted', referenceCode: 'TB-TR' });
      return;
    }

    const fullName = cleanText(body.fullName, 120);
    const phone = cleanText(body.phone, 24);
    const email = cleanText(body.email, 160);
    const state = cleanText(body.state, 80);
    const city = cleanText(body.city, 80);
    const locality = cleanText(body.locality, 140);
    const proposedLocation = cleanText(body.proposedLocation, 240);
    const consentGiven = body.consentGiven === true;

    if (
      fullName.length < 2 ||
      !isValidPhone(phone) ||
      !isValidEmail(email) ||
      !state ||
      !city ||
      !consentGiven
    ) {
      res.status(400).json({ error: 'Please complete all required territory enquiry fields.' });
      return;
    }

    const store = ensureStore();
    const dup = hasRecentDuplicate(store.leads, 'territory', email, phone);
    if (dup) {
      res.status(200).json({
        id: dup.id,
        referenceCode: `TB-${dup.id.slice(0, 6).toUpperCase()}`,
        duplicatePrevented: true,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const record: LeadRecord = {
      id,
      leadType: 'territory',
      status: 'New',
      createdAt: nowIso,
      updatedAt: nowIso,
      fullName,
      phone,
      email,
      state,
      city,
      locality,
      hasCommercialProperty: proposedLocation ? 'Proposed site noted' : 'Not specified',
      availableSpaceSqFt: '',
      investmentBudget: 'Territory Enquiry',
      preferredFormat: 'Unspecified',
      expectedStartTimeframe: '',
      previousExperience: '',
      interestReason: proposedLocation
        ? `Territory enquiry — Proposed location: ${proposedLocation}`
        : `Territory enquiry for ${city}, ${state}`,
      additionalQuestions: '',
      sourceTag: 'territory_section',
      consentGiven: true,
      notes: '',
      followUpDate: '',
    };

    store.leads.unshift(record);
    writeStore(store);

    res.status(201).json({
      id: record.id,
      referenceCode: `TB-${record.id.slice(0, 6).toUpperCase()}`,
    });
  });

  app.post('/api/leads/contact', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`lead:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a few minutes and try again.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(201).json({ id: 'accepted', referenceCode: 'TB-CT' });
      return;
    }

    const fullName = cleanText(body.fullName, 120);
    const phone = cleanText(body.phone, 24);
    const email = cleanText(body.email, 160);
    const subject = cleanText(body.subject, 120) || 'General Enquiry';
    const city = cleanText(body.city, 80);
    const message = cleanMultiline(body.message, 1500);

    if (fullName.length < 2 || !isValidPhone(phone) || !isValidEmail(email) || message.length < 5) {
      res.status(400).json({ error: 'Please fill in your name, phone, email, and message.' });
      return;
    }

    const store = ensureStore();
    const dup = hasRecentDuplicate(store.leads, 'contact', email, phone);
    if (dup) {
      res.status(200).json({
        id: dup.id,
        referenceCode: `TB-${dup.id.slice(0, 6).toUpperCase()}`,
        duplicatePrevented: true,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const record: LeadRecord = {
      id,
      leadType: 'contact',
      status: 'New',
      createdAt: nowIso,
      updatedAt: nowIso,
      fullName,
      phone,
      email,
      state: '',
      city: city || 'Not specified',
      locality: '',
      hasCommercialProperty: '',
      availableSpaceSqFt: '',
      investmentBudget: 'General Contact',
      preferredFormat: subject,
      expectedStartTimeframe: '',
      previousExperience: '',
      interestReason: subject,
      additionalQuestions: message,
      sourceTag: 'contact_page',
      consentGiven: true,
      notes: '',
      followUpDate: '',
    };

    store.leads.unshift(record);
    writeStore(store);

    res.status(201).json({
      id: record.id,
      referenceCode: `TB-${record.id.slice(0, 6).toUpperCase()}`,
    });
  });

  // Admin Authentication Status, One-Time Setup & Login
  app.get('/api/admin/status', (_req, res) => {
    const envPass = getEnvPasscode();
    const store = ensureStore();
    res.json({
      envConfigured: envPass.length > 0,
      needsFirstRunSetup: envPass.length === 0 && store.admin === null,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-setup:${ip}`, 5, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many setup attempts. Try again later.' });
      return;
    }

    if (getEnvPasscode().length > 0) {
      res.status(403).json({ error: 'Admin passcode is managed via server environment.' });
      return;
    }

    const store = ensureStore();
    if (store.admin !== null) {
      res.status(403).json({ error: 'Admin account has already been configured.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 10 || password.length > 128) {
      res.status(400).json({ error: 'Please choose an admin password between 10 and 128 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    store.admin = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    writeStore(store);

    const session = issueSessionToken();
    res.status(201).json({ token: session.token, expiresAt: session.expiresAt });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = getEnvPasscode();
    let authenticated = false;

    if (envPass.length > 0) {
      // Environment passcode always overrides any claimed fallback hash
      authenticated = safeEqualStrings(password, envPass);
    } else {
      const store = ensureStore();
      if (!store.admin) {
        res.status(400).json({ error: 'Admin password has not been set up yet.' });
        return;
      }
      authenticated = verifyPasswordAgainstScrypt(password, store.admin);
    }

    if (!authenticated) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const session = issueSessionToken();
    res.json({ token: session.token, expiresAt: session.expiresAt });
  });

  // Protected Admin Lead Management Endpoints
  app.get('/api/admin/leads', requireAdminAuth, (req, res) => {
    const store = ensureStore();
    const search = cleanText(req.query.search, 120).toLowerCase();
    const statusFilter = cleanText(req.query.status, 40);
    const typeFilter = cleanText(req.query.type, 40);
    const cityFilter = cleanText(req.query.city, 80).toLowerCase();
    const modelFilter = cleanText(req.query.model, 80).toLowerCase();
    const budgetFilter = cleanText(req.query.budget, 100).toLowerCase();

    const filtered = store.leads.filter((lead) => {
      if (statusFilter && statusFilter !== 'All' && lead.status !== statusFilter) return false;
      if (typeFilter && typeFilter !== 'All' && lead.leadType !== typeFilter) return false;
      if (cityFilter && cityFilter !== 'all' && !lead.city.toLowerCase().includes(cityFilter)) {
        return false;
      }
      if (
        modelFilter &&
        modelFilter !== 'all' &&
        !lead.preferredFormat.toLowerCase().includes(modelFilter)
      ) {
        return false;
      }
      if (
        budgetFilter &&
        budgetFilter !== 'all' &&
        !lead.investmentBudget.toLowerCase().includes(budgetFilter)
      ) {
        return false;
      }
      if (search) {
        const hay = [
          lead.fullName,
          lead.email,
          lead.phone,
          lead.city,
          lead.state,
          lead.locality,
          lead.preferredFormat,
          lead.investmentBudget,
          lead.notes,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const todayStr = new Date().toISOString().slice(0, 10);
    const summary = {
      total: store.leads.length,
      newLeads: store.leads.filter((l) => l.status === 'New').length,
      qualified: store.leads.filter(
        (l) =>
          l.status === 'Qualified' ||
          l.status === 'Meeting Scheduled' ||
          l.status === 'Proposal Sent' ||
          l.status === 'Converted',
      ).length,
      followUpRequired: store.leads.filter(
        (l) =>
          l.status !== 'Converted' &&
          l.status !== 'Closed' &&
          ((l.followUpDate && l.followUpDate <= todayStr) || l.status === 'New' || l.status === 'Contacted'),
      ).length,
      byCity: Object.entries(
        store.leads.reduce<Record<string, number>>((acc, l) => {
          const key = l.city || 'Unspecified';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {}),
      )
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8),
      byBudget: Object.entries(
        store.leads.reduce<Record<string, number>>((acc, l) => {
          const key = l.investmentBudget || 'Unspecified';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {}),
      )
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
      byModel: Object.entries(
        store.leads.reduce<Record<string, number>>((acc, l) => {
          const key = l.preferredFormat || 'Unspecified';
          acc[key] = (acc[key] || 0) + 1;
          return acc;
        }, {}),
      )
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count),
    };

    res.json({ leads: filtered, summary });
  });

  app.patch('/api/admin/leads/:id', requireAdminAuth, (req, res) => {
    const id = cleanText(req.params.id, 64);
    const body = req.body as Record<string, unknown>;
    const store = ensureStore();
    const target = store.leads.find((l) => l.id === id);

    if (!target) {
      res.status(404).json({ error: 'Lead record not found.' });
      return;
    }

    if (body.status !== undefined) {
      const nextStatus = cleanText(body.status, 40) as LeadStatus;
      if (!ALLOWED_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Invalid lead status.' });
        return;
      }
      target.status = nextStatus;
    }

    if (body.notes !== undefined) {
      target.notes = cleanMultiline(body.notes, 2000);
    }

    if (body.followUpDate !== undefined) {
      const dateStr = cleanText(body.followUpDate, 20);
      if (dateStr && !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        res.status(400).json({ error: 'Follow-up date must be in YYYY-MM-DD format.' });
        return;
      }
      target.followUpDate = dateStr;
    }

    target.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ lead: target });
  });

  app.delete('/api/admin/leads/:id', requireAdminAuth, (req, res) => {
    const id = cleanText(req.params.id, 64);
    const store = ensureStore();
    const before = store.leads.length;
    store.leads = store.leads.filter((l) => l.id !== id);
    if (store.leads.length === before) {
      res.status(404).json({ error: 'Lead record not found.' });
      return;
    }
    writeStore(store);
    res.json({ deleted: true });
  });

  app.get('/api/admin/leads/export', requireAdminAuth, (_req, res) => {
    const store = ensureStore();
    const headers = [
      'Reference',
      'Date',
      'Type',
      'Status',
      'Full Name',
      'Phone',
      'Email',
      'State',
      'City',
      'Locality',
      'Commercial Property',
      'Space (sq ft)',
      'Budget Preference',
      'Preferred Format',
      'Expected Timeframe',
      'Previous Experience',
      'Interest / Details',
      'Additional Questions',
      'Follow-Up Date',
      'Internal Notes',
    ];

    const rows = store.leads.map((l) =>
      [
        `TB-${l.id.slice(0, 6).toUpperCase()}`,
        l.createdAt,
        l.leadType,
        l.status,
        l.fullName,
        l.phone,
        l.email,
        l.state,
        l.city,
        l.locality,
        l.hasCommercialProperty,
        l.availableSpaceSqFt,
        l.investmentBudget,
        l.preferredFormat,
        l.expectedStartTimeframe,
        l.previousExperience,
        l.interestReason,
        l.additionalQuestions,
        l.followUpDate,
        l.notes,
      ]
        .map(escapeCsvCell)
        .join(','),
    );

    const csv = [headers.join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="teaberg-franchise-leads.csv"');
    res.send(csv);
  });

  // Frontend Serving (Vite Dev Middleware or Static Production Dist)
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TeaBerg server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start TeaBerg server:', err);
  process.exit(1);
});
