import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, FileText, Loader2, X } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brandData';
import { trackEvent } from '../utils/analytics';

interface BrochureModalProps {
  open: boolean;
  onClose: () => void;
}

export function BrochureModal({ open, onClose }: BrochureModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!city.trim()) {
      setError('Please enter your preferred city.');
      return;
    }
    if (!consentGiven) {
      setError('Please confirm your consent to be contacted by the TeaBerg franchise team.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/leads/brochure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          consentGiven,
          website: honeypot,
        }),
      });
      const data = (await response.json()) as { referenceCode?: string; error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Could not submit brochure request. Please try again.');
      }
      setReferenceCode(data.referenceCode || 'TB-PROSPECTUS');
      trackEvent('brochure_request', { has_pdf_configured: Boolean(BRAND_CONFIG.brochure.pdfUrl) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit request. Please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#102A20]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brochure-modal-title"
    >
      <div className="relative w-full max-w-lg bg-[#FFFDF7] border border-[#173B2D]/20 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close brochure request dialog"
          className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-[#173B2D] hover:bg-[#173B2D]/5 transition-colors"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {referenceCode ? (
          <div className="py-4 space-y-5">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-[#173B2D] text-[#E7B85E]">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-wide text-[#4A5A50]">
                Request Registered · Reference {referenceCode}
              </p>
              <h3 id="brochure-modal-title" className="font-serif text-2xl text-[#173B2D]">
                {BRAND_CONFIG.brochure.pdfUrl
                  ? 'Your Franchise Prospectus Is Ready'
                  : 'Brochure Request Received'}
              </h3>
              <p className="text-sm leading-relaxed text-[#4A5A50]">
                {BRAND_CONFIG.brochure.pdfUrl
                  ? 'Thank you for your interest in TeaBerg. Download the latest franchise brochure below.'
                  : 'The latest official TeaBerg Franchise Brochure is shared directly by our Franchise Desk so you receive current city-relevant commercial details. Our team will reach out shortly.'}
              </p>
            </div>

            {BRAND_CONFIG.brochure.pdfUrl ? (
              <a
                href={BRAND_CONFIG.brochure.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('brochure_download')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#E7B85E] text-[#102A20] text-sm font-semibold hover:bg-[#D9A748] transition-colors"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Franchise Brochure (PDF)</span>
              </a>
            ) : (
              <div className="p-4 bg-[#F8F3E7] border border-[#173B2D]/15 text-xs text-[#1C2921] space-y-1">
                <p className="font-semibold text-[#173B2D]">Prefer an immediate conversation?</p>
                <p>
                  Call our Franchise Desk at{' '}
                  <a
                    href={BRAND_CONFIG.verifiedContact.phoneHref}
                    className="underline font-medium tabular-nums"
                  >
                    {BRAND_CONFIG.verifiedContact.phoneDisplay}
                  </a>{' '}
                  or email{' '}
                  <a
                    href={`mailto:${BRAND_CONFIG.verifiedContact.email}`}
                    className="underline font-medium"
                  >
                    {BRAND_CONFIG.verifiedContact.email}
                  </a>
                  .
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 border border-[#173B2D]/25 text-sm font-medium text-[#173B2D] hover:bg-[#173B2D]/5 transition-colors"
            >
              Return to Franchise Overview
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2 pr-8">
              <div className="flex items-center gap-2 text-xs text-[#4A5A50]">
                <FileText className="w-4 h-4 text-[#173B2D]" aria-hidden="true" />
                <span>{BRAND_CONFIG.brochure.title}</span>
              </div>
              <h3 id="brochure-modal-title" className="font-serif text-2xl sm:text-3xl text-[#173B2D]">
                Request the Franchise Brochure
              </h3>
              <p className="text-sm text-[#4A5A50]">
                {BRAND_CONFIG.brochure.pdfUrl
                  ? 'Share your details below for immediate access to the TeaBerg franchise brochure.'
                  : 'Leave your details below and our Franchise Desk will share the official TeaBerg brochure directly.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Anti-spam honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="brochure-website">Website</label>
                <input
                  id="brochure-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="brochure-name"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="brochure-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921] focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="brochure-phone"
                    className="block text-xs font-medium text-[#1C2921] mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="brochure-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921] focus:border-[#173B2D] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="brochure-email"
                    className="block text-xs font-medium text-[#1C2921] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="brochure-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921] focus:border-[#173B2D] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="brochure-city"
                  className="block text-xs font-medium text-[#1C2921] mb-1.5"
                >
                  Preferred City *
                </label>
                <input
                  id="brochure-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Indore, Pune, Jaipur, Bengaluru"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921] focus:border-[#173B2D] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#4A5A50] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#173B2D]"
                />
                <span>
                  I consent to the TeaBerg franchise team contacting me regarding my brochure
                  request in accordance with the{' '}
                  <Link
                    to="/privacy-policy"
                    onClick={onClose}
                    className="underline text-[#173B2D]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

              {error && (
                <p role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#173B2D] text-[#F8F3E7] text-sm font-semibold hover:bg-[#102A20] disabled:opacity-60 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Submitting Request...</span>
                  </>
                ) : (
                  <span>
                    {BRAND_CONFIG.brochure.pdfUrl
                      ? 'Continue to Brochure'
                      : 'Request Franchise Brochure'}
                  </span>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
