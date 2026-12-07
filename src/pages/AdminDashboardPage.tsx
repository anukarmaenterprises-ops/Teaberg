import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Download,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';

type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Meeting Scheduled'
  | 'Proposal Sent'
  | 'Converted'
  | 'Closed';

interface LeadRecord {
  id: string;
  leadType: 'franchise' | 'brochure' | 'territory' | 'contact';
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
  notes: string;
  followUpDate: string;
}

interface SummaryData {
  total: number;
  newLeads: number;
  qualified: number;
  followUpRequired: number;
  byCity: { name: string; count: number }[];
  byBudget: { name: string; count: number }[];
  byModel: { name: string; count: number }[];
}

const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Meeting Scheduled',
  'Proposal Sent',
  'Converted',
  'Closed',
];

export function AdminDashboardPage() {
  // Session Bearer token held strictly in React state memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [needsFirstRunSetup, setNeedsFirstRunSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [summary, setSummary] = useState<SummaryData>({
    total: 0,
    newLeads: 0,
    qualified: 0,
    followUpRequired: 0,
    byCity: [],
    byBudget: [],
    byModel: [],
  });
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Selected lead detail editor
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [editStatus, setEditStatus] = useState<LeadStatus>('New');
  const [editFollowUp, setEditFollowUp] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingLead, setSavingLead] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [exportingCsv, setExportingCsv] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data: { envConfigured?: boolean; needsFirstRunSetup?: boolean }) => {
        if (!active) return;
        setEnvConfigured(Boolean(data.envConfigured));
        setNeedsFirstRunSetup(Boolean(data.needsFirstRunSetup));
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Unable to reach backend admin service.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchLeads = useCallback(
    async (authToken: string) => {
      setLoadingLeads(true);
      setDashboardError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (statusFilter !== 'All') params.set('status', statusFilter);
        if (typeFilter !== 'All') params.set('type', typeFilter);

        const res = await fetch(`/api/admin/leads?${params.toString()}`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        if (res.status === 401) {
          setToken(null);
          setAuthError('Your admin session expired. Please sign in again.');
          return;
        }
        const data = (await res.json()) as {
          leads?: LeadRecord[];
          summary?: SummaryData;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error || 'Failed to load leads.');
        setLeads(data.leads || []);
        if (data.summary) setSummary(data.summary);
      } catch (err) {
        setDashboardError(err instanceof Error ? err.message : 'Unable to load leads.');
      } finally {
        setLoadingLeads(false);
      }
    },
    [search, statusFilter, typeFilter],
  );

  useEffect(() => {
    if (token) {
      fetchLeads(token);
    }
  }, [token, fetchLeads]);

  async function handleFirstRunSetup(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 10) {
      setAuthError('Please choose an admin password of at least 10 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Admin setup failed.');
      }
      setNeedsFirstRunSetup(false);
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Invalid credentials.');
      }
      setPassword('');
      setToken(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  function openLeadDetail(lead: LeadRecord) {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditFollowUp(lead.followUpDate || '');
    setEditNotes(lead.notes || '');
    setSaveNotice(null);
    setConfirmDeleteId(null);
  }

  async function handleSaveLeadUpdate(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedLead) return;
    setSavingLead(true);
    setSaveNotice(null);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(selectedLead.id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: editStatus,
          followUpDate: editFollowUp,
          notes: editNotes,
        }),
      });
      const data = (await res.json()) as { lead?: LeadRecord; error?: string };
      if (!res.ok || !data.lead) {
        throw new Error(data.error || 'Unable to update lead.');
      }
      setSelectedLead(data.lead);
      setSaveNotice('Lead record updated.');
      fetchLeads(token);
    } catch (err) {
      setSaveNotice(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingLead(false);
    }
  }

  async function handleDeleteLead(id: string) {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Could not delete record.');
      setSelectedLead(null);
      setConfirmDeleteId(null);
      fetchLeads(token);
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  async function handleExportCsv() {
    if (!token) return;
    setExportingCsv(true);
    try {
      const res = await fetch('/api/admin/leads/export', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('CSV export failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `teaberg-franchise-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDashboardError(err instanceof Error ? err.message : 'Unable to export CSV.');
    } finally {
      setExportingCsv(false);
    }
  }

  // Unauthenticated View (First-Run Claim or Standard Sign In)
  if (!token) {
    return (
      <>
        <SEOHead
          title="Franchise Lead Admin — TeaBerg"
          description="Protected TeaBerg franchise lead management dashboard."
          path="/admin"
        />
        <div className="min-h-[82vh] bg-[#F8F3E7] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FFFDF7] border border-[#173B2D]/20 p-8 space-y-6 shadow-sm">
            <div className="space-y-2">
              <div className="w-11 h-11 bg-[#173B2D] text-[#E7B85E] flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-xs font-medium text-[#4A5A50]">Protected Franchise CRM</p>
              <h1 className="font-serif text-3xl text-[#173B2D]">
                {statusLoading
                  ? 'Checking Admin Status'
                  : needsFirstRunSetup
                    ? 'Claim Admin Access'
                    : 'TeaBerg Lead Admin'}
              </h1>
              <p className="text-sm text-[#4A5A50] leading-relaxed">
                {statusLoading
                  ? 'Connecting to the TeaBerg lead service...'
                  : needsFirstRunSetup
                    ? 'No server admin password is set yet. Create your initial admin password below (minimum 10 characters). Setting ADMIN_PASSCODE in server Secrets later will override this credential.'
                    : envConfigured
                      ? 'Sign in using the configured server ADMIN_PASSCODE to review and manage franchise enquiries.'
                      : 'Sign in with your TeaBerg admin password to review and manage incoming franchise enquiries.'}
              </p>
            </div>

            {!statusLoading && (
              <form
                onSubmit={needsFirstRunSetup ? handleFirstRunSetup : handleLogin}
                className="space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#1C2921] mb-1.5"
                  >
                    {needsFirstRunSetup ? 'Create Admin Password *' : 'Admin Password *'}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete={needsFirstRunSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      needsFirstRunSetup ? 'At least 10 characters' : 'Enter admin password'
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/25 focus:border-[#173B2D] focus:outline-none"
                  />
                </div>

                {needsFirstRunSetup && (
                  <div>
                    <label
                      htmlFor="admin-confirm-password"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Confirm Admin Password *
                    </label>
                    <input
                      id="admin-confirm-password"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter admin password"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/25 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                )}

                {authError && (
                  <p role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 px-3 py-2">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#173B2D] text-[#FFFDF7] text-sm font-semibold hover:bg-[#102A20] disabled:opacity-60 transition-colors"
                >
                  {authSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>{needsFirstRunSetup ? 'Set Admin Password & Enter' : 'Sign In'}</span>
                  )}
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-[#173B2D]/12">
              <Link
                to="/franchise"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5A50] hover:text-[#173B2D]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to TeaBerg Franchise Page</span>
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title="Franchise Lead Management Dashboard — TeaBerg"
        description="Protected TeaBerg franchise lead management CRM."
        path="/admin"
      />

      <div className="min-h-screen bg-[#F8F3E7] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#173B2D]/15 pb-6">
            <div>
              <p className="text-xs font-medium text-[#4A5A50]">TeaBerg Franchise Desk CRM</p>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#173B2D]">
                Franchise Lead Management
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchLeads(token)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#173B2D]/25 bg-[#FFFDF7] text-[#173B2D] hover:bg-[#173B2D]/5"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={exportingCsv}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] disabled:opacity-60"
              >
                <Download className="w-3.5 h-3.5 text-[#E7B85E]" aria-hidden="true" />
                <span>{exportingCsv ? 'Exporting...' : 'Download CSV'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setToken(null);
                  setSelectedLead(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#173B2D]/25 text-[#4A5A50] hover:text-[#173B2D]"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-[#FFFDF7] border border-[#173B2D]/15">
              <p className="text-xs text-[#4A5A50]">Total Enquiries</p>
              <p className="font-mono text-3xl font-semibold text-[#173B2D] mt-1 tabular-nums">
                {summary.total}
              </p>
            </div>
            <div className="p-5 bg-[#FFFDF7] border border-[#173B2D]/15">
              <p className="text-xs text-[#4A5A50]">New Leads</p>
              <p className="font-mono text-3xl font-semibold text-[#173B2D] mt-1 tabular-nums">
                {summary.newLeads}
              </p>
            </div>
            <div className="p-5 bg-[#FFFDF7] border border-[#173B2D]/15">
              <p className="text-xs text-[#4A5A50]">Qualified Pipeline</p>
              <p className="font-mono text-3xl font-semibold text-[#173B2D] mt-1 tabular-nums">
                {summary.qualified}
              </p>
            </div>
            <div className="p-5 bg-[#102A20] text-[#F8F3E7]">
              <p className="text-xs text-[#A7B5A1]">Follow-Up Required</p>
              <p className="font-mono text-3xl font-semibold text-[#E7B85E] mt-1 tabular-nums">
                {summary.followUpRequired}
              </p>
            </div>
          </div>

          {/* Breakdowns (City, Investment Range, Model) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {[
              { title: 'Leads by City', items: summary.byCity },
              { title: 'Leads by Budget Preference', items: summary.byBudget },
              { title: 'Leads by Franchise Model', items: summary.byModel },
            ].map((panel) => (
              <div
                key={panel.title}
                className="p-5 bg-[#FFFDF7] border border-[#173B2D]/15 space-y-3"
              >
                <h2 className="font-serif text-lg text-[#173B2D]">{panel.title}</h2>
                {panel.items.length === 0 ? (
                  <p className="text-xs text-[#4A5A50]">No enquiries logged yet.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {panel.items.slice(0, 5).map((item) => (
                      <li key={item.name} className="flex items-center justify-between gap-3">
                        <span className="text-[#4A5A50] truncate">{item.name}</span>
                        <span className="font-mono font-semibold text-[#173B2D] tabular-nums">
                          {item.count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="bg-[#FFFDF7] border border-[#173B2D]/15 p-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#4A5A50] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by applicant name, city, phone, email, or notes..."
                aria-label="Search leads"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="px-3 py-2 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921]"
            >
              <option value="All">All Statuses</option>
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by enquiry type"
              className="px-3 py-2 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921]"
            >
              <option value="All">All Enquiry Types</option>
              <option value="franchise">Franchise Application</option>
              <option value="territory">Territory Enquiry</option>
              <option value="brochure">Brochure Request</option>
              <option value="contact">General Contact</option>
            </select>
          </div>

          {dashboardError && (
            <p role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 px-4 py-3">
              {dashboardError}
            </p>
          )}

          {/* Leads Table & Detail Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div
              className={`${
                selectedLead ? 'lg:col-span-7' : 'lg:col-span-12'
              } bg-[#FFFDF7] border border-[#173B2D]/15 overflow-x-auto`}
            >
              {loadingLeads ? (
                <div className="p-12 text-center text-sm text-[#4A5A50] flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Loading enquiries...</span>
                </div>
              ) : leads.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="font-serif text-xl text-[#173B2D]">No enquiries found</p>
                  <p className="text-xs text-[#4A5A50]">
                    Incoming Franchise Applications, Brochure Requests, Territory Enquiries, and
                    Contact messages appear here in real time.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-[#102A20] text-[#F8F3E7] text-xs">
                      <th className="p-3.5 font-medium">Applicant</th>
                      <th className="p-3.5 font-medium">City &amp; Type</th>
                      <th className="p-3.5 font-medium">Format / Budget</th>
                      <th className="p-3.5 font-medium">Status</th>
                      <th className="p-3.5 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#173B2D]/10 text-sm">
                    {leads.map((lead) => {
                      const active = selectedLead?.id === lead.id;
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => openLeadDetail(lead)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#F8F3E7]' : 'hover:bg-[#F8F3E7]/60'
                          }`}
                        >
                          <td className="p-3.5">
                            <p className="font-medium text-[#173B2D]">{lead.fullName}</p>
                            <p className="text-xs text-[#4A5A50] tabular-nums">{lead.phone}</p>
                          </td>
                          <td className="p-3.5">
                            <p className="text-[#1C2921]">{lead.city || '—'}</p>
                            <p className="text-xs text-[#4A5A50] capitalize">{lead.leadType}</p>
                          </td>
                          <td className="p-3.5">
                            <p className="text-xs text-[#1C2921] truncate max-w-[160px]">
                              {lead.preferredFormat || '—'}
                            </p>
                            <p className="text-xs text-[#4A5A50] truncate max-w-[160px]">
                              {lead.investmentBudget || '—'}
                            </p>
                          </td>
                          <td className="p-3.5">
                            <span className="text-xs font-semibold text-[#173B2D]">
                              {lead.status}
                            </span>
                            {lead.followUpDate && (
                              <p className="text-[11px] text-[#4A5A50] font-mono tabular-nums">
                                Follow-up: {lead.followUpDate}
                              </p>
                            )}
                          </td>
                          <td className="p-3.5 text-xs text-[#4A5A50] font-mono tabular-nums whitespace-nowrap">
                            {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Lead Detail & CRM Workflow Panel */}
            {selectedLead && (
              <div className="lg:col-span-5 bg-[#FFFDF7] border border-[#173B2D]/20 p-6 space-y-5">
                <div className="flex items-start justify-between gap-4 border-b border-[#173B2D]/12 pb-4">
                  <div>
                    <p className="font-mono text-xs text-[#4A5A50]">
                      Ref TB-{selectedLead.id.slice(0, 6).toUpperCase()} ·{' '}
                      <span className="capitalize">{selectedLead.leadType}</span>
                    </p>
                    <h2 className="font-serif text-2xl text-[#173B2D] mt-0.5">
                      {selectedLead.fullName}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    aria-label="Close lead details"
                    className="w-8 h-8 flex items-center justify-center text-[#4A5A50] hover:text-[#173B2D]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[#4A5A50]">Phone</dt>
                    <dd className="font-medium text-[#1C2921] tabular-nums">{selectedLead.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-[#4A5A50]">Email</dt>
                    <dd className="font-medium text-[#1C2921] break-all">{selectedLead.email}</dd>
                  </div>
                  <div>
                    <dt className="text-[#4A5A50]">Location</dt>
                    <dd className="font-medium text-[#1C2921]">
                      {[selectedLead.locality, selectedLead.city, selectedLead.state]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4A5A50]">Preferred Format</dt>
                    <dd className="font-medium text-[#1C2921]">
                      {selectedLead.preferredFormat || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4A5A50]">Budget Preference</dt>
                    <dd className="font-medium text-[#1C2921]">
                      {selectedLead.investmentBudget || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#4A5A50]">Property / Space</dt>
                    <dd className="font-medium text-[#1C2921]">
                      {[selectedLead.hasCommercialProperty, selectedLead.availableSpaceSqFt]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </dd>
                  </div>
                </dl>

                {(selectedLead.interestReason || selectedLead.additionalQuestions) && (
                  <div className="p-3.5 bg-[#F8F3E7] border border-[#173B2D]/10 text-xs space-y-2">
                    {selectedLead.interestReason && (
                      <div>
                        <p className="font-semibold text-[#173B2D]">Applicant Note</p>
                        <p className="text-[#4A5A50] mt-0.5 whitespace-pre-wrap">
                          {selectedLead.interestReason}
                        </p>
                      </div>
                    )}
                    {selectedLead.additionalQuestions && (
                      <div>
                        <p className="font-semibold text-[#173B2D]">Questions / Message</p>
                        <p className="text-[#4A5A50] mt-0.5 whitespace-pre-wrap">
                          {selectedLead.additionalQuestions}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <form
                  onSubmit={handleSaveLeadUpdate}
                  className="space-y-4 pt-3 border-t border-[#173B2D]/12"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="crm-status"
                        className="block text-xs font-medium text-[#1C2921] mb-1"
                      >
                        Pipeline Status
                      </label>
                      <select
                        id="crm-status"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as LeadStatus)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#173B2D]/25"
                      >
                        {LEAD_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="crm-followup"
                        className="flex items-center gap-1 text-xs font-medium text-[#1C2921] mb-1"
                      >
                        <Calendar className="w-3 h-3" aria-hidden="true" />
                        <span>Follow-Up Date</span>
                      </label>
                      <input
                        id="crm-followup"
                        type="date"
                        value={editFollowUp}
                        onChange={(e) => setEditFollowUp(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-white border border-[#173B2D]/25"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="crm-notes"
                      className="block text-xs font-medium text-[#1C2921] mb-1"
                    >
                      Internal Franchise Desk Notes
                    </label>
                    <textarea
                      id="crm-notes"
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Log discovery call notes, site details, or proposal dates..."
                      className="w-full px-3 py-2 text-xs bg-white border border-[#173B2D]/25"
                    />
                  </div>

                  {saveNotice && (
                    <p className="text-xs font-medium text-[#173B2D]">{saveNotice}</p>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={savingLead}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5 text-[#E7B85E]" aria-hidden="true" />
                      <span>{savingLead ? 'Saving...' : 'Save Changes'}</span>
                    </button>

                    {confirmDeleteId === selectedLead.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(selectedLead.id)}
                          className="px-3 py-2 text-xs font-semibold bg-red-700 text-white"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-2 text-xs text-[#4A5A50]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedLead.id)}
                        className="inline-flex items-center gap-1 text-xs text-red-800 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
