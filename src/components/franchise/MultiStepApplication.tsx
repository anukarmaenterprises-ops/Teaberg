import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import {
  BRAND_CONFIG,
  CONFIGURABLE_BUDGET_BRACKETS,
  FRANCHISE_MODELS,
  INDIAN_STATES_AND_UTS,
} from '../../config/brandData';
import { trackEvent } from '../../utils/analytics';

interface MultiStepApplicationProps {
  preselectedFormat?: string;
  sourceTag?: string;
}

interface ApplicationFormState {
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
  consentGiven: boolean;
  website: string; // honeypot
}

const STEP_LABELS = [
  'Personal Details',
  'Preferred Location',
  'Investment Profile',
  'Background & Consent',
  'Review & Submit',
];

const START_TIMEFRAMES = [
  'Within 1–3 months',
  'Within 3–6 months',
  'Within 6–12 months',
  'Exploring options for later',
];

const EXPERIENCE_OPTIONS = [
  'First-time entrepreneur',
  'Existing business owner (non-F&B)',
  'Food, beverage or hospitality operator',
  'Multi-brand franchise investor',
];

export function MultiStepApplication({
  preselectedFormat,
  sourceTag = 'franchise_application',
}: MultiStepApplicationProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<ApplicationFormState>({
    fullName: '',
    phone: '',
    email: '',
    state: 'Madhya Pradesh',
    city: '',
    locality: '',
    hasCommercialProperty: 'No — Looking for a suitable property',
    availableSpaceSqFt: '',
    investmentBudget: CONFIGURABLE_BUDGET_BRACKETS[5],
    preferredFormat: preselectedFormat || 'Undecided — Need guidance',
    expectedStartTimeframe: START_TIMEFRAMES[1],
    previousExperience: EXPERIENCE_OPTIONS[0],
    interestReason: '',
    additionalQuestions: '',
    consentGiven: false,
    website: '',
  });

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const hasStartedTracking = useRef(false);
  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `tb-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  useEffect(() => {
    if (preselectedFormat) {
      setForm((prev) => ({ ...prev, preferredFormat: preselectedFormat }));
    }
  }, [preselectedFormat]);

  function updateField<K extends keyof ApplicationFormState>(
    key: K,
    value: ApplicationFormState[K],
  ) {
    if (!hasStartedTracking.current) {
      hasStartedTracking.current = true;
      trackEvent('franchise_form_start', { source: sourceTag });
    }
    setStepError(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function validateStep(currentStep: number): string | null {
    if (currentStep === 0) {
      if (form.fullName.trim().length < 2) return 'Please enter your full name.';
      if (form.phone.replace(/[^\d]/g, '').length < 10)
        return 'Please enter a valid 10-digit mobile number.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim()))
        return 'Please enter a valid email address.';
    }
    if (currentStep === 1) {
      if (!form.state) return 'Please select a state or union territory.';
      if (form.city.trim().length < 2) return 'Please enter your target city.';
    }
    if (currentStep === 2) {
      if (!form.investmentBudget) return 'Please select a budget preference.';
      if (!form.preferredFormat) return 'Please select a preferred format.';
    }
    if (currentStep === 3) {
      if (!form.consentGiven)
        return 'Please check the consent box so the TeaBerg team can respond to your application.';
    }
    return null;
  }

  function handleNext() {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    trackEvent('franchise_form_step_complete', { step_index: step + 1 });
    setStep((prev) => Math.min(STEP_LABELS.length - 1, prev + 1));
  }

  function handleBack() {
    setStepError(null);
    setSubmitError(null);
    setStep((prev) => Math.max(0, prev - 1));
  }

  async function handleFinalSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    for (let s = 0; s <= 3; s++) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/leads/franchise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          sourceTag,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });
      const data = (await response.json()) as {
        referenceCode?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Submission could not be completed. Please retry.');
      }

      setSubmittedRef(data.referenceCode || 'TB-APP');
      trackEvent('franchise_form_submit', {
        preferred_format: form.preferredFormat,
        state: form.state,
        source: sourceTag,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Network error while submitting your enquiry. You can safely retry.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="apply"
      className="py-20 lg:py-28 bg-[#F8F3E7] editorial-grain border-t border-[#173B2D]/12 scroll-mt-20"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="text-sm font-medium text-[#4A5A50]">Franchise Application</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D]">
            Begin Your TeaBerg Partnership
          </h2>
          <p className="text-base text-[#4A5A50]">
            Complete this structured 4-step enquiry so our Franchise Desk can prepare relevant
            format and city insights before your discovery call.
          </p>
        </div>

        <div className="bg-[#FFFDF7] border border-[#173B2D]/18 p-6 sm:p-10 shadow-sm">
          {submittedRef ? (
            <div className="py-8 text-center max-w-lg mx-auto space-y-6">
              <div className="w-14 h-14 mx-auto bg-[#173B2D] text-[#E7B85E] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <p className="font-mono text-xs font-medium text-[#4A5A50]">
                  Application Reference · {submittedRef}
                </p>
                <h3 className="font-serif text-3xl text-[#173B2D]">
                  Franchise Enquiry Received
                </h3>
                <p className="text-sm leading-relaxed text-[#4A5A50]">
                  Thank you, {form.fullName}. Your franchise application for{' '}
                  <strong className="text-[#173B2D]">
                    {form.city}, {form.state}
                  </strong>{' '}
                  has been securely logged with the TeaBerg Franchise Team. Our partnership desk
                  will contact you to schedule your Discovery Call.
                </p>
              </div>
              <div className="p-4 bg-[#F8F3E7] border border-[#173B2D]/12 text-xs text-[#4A5A50] space-y-1">
                <p className="font-semibold text-[#173B2D]">Direct Franchise Desk</p>
                <p className="tabular-nums">
                  Phone: {BRAND_CONFIG.verifiedContact.phoneDisplay} · Email:{' '}
                  {BRAND_CONFIG.verifiedContact.email}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFinalSubmit} noValidate>
              {/* Progress Indicator */}
              <div className="mb-8">
                <div className="flex items-center justify-between text-xs text-[#4A5A50] mb-3">
                  <span className="font-semibold text-[#173B2D]">
                    Step {step + 1} of {STEP_LABELS.length} — {STEP_LABELS[step]}
                  </span>
                  <span className="font-mono tabular-nums">
                    {Math.round(((step + 1) / STEP_LABELS.length) * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {STEP_LABELS.map((label, idx) => (
                    <div
                      key={label}
                      className={`h-1.5 transition-colors duration-300 ${
                        idx <= step ? 'bg-[#173B2D]' : 'bg-[#173B2D]/15'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="apply-website">Website</label>
                <input
                  id="apply-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5 min-h-[260px]"
                >
                  {/* Step 1: Personal Info */}
                  {step === 0 && (
                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="app-fullName"
                          className="block text-xs font-medium text-[#1C2921] mb-1.5"
                        >
                          Full Name *
                        </label>
                        <input
                          id="app-fullName"
                          type="text"
                          required
                          value={form.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          placeholder="Enter your full name"
                          className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="app-phone"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Mobile Number *
                          </label>
                          <input
                            id="app-phone"
                            type="tel"
                            required
                            value={form.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                            placeholder="+91 98XXX XXXXX"
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="app-email"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Email Address *
                          </label>
                          <input
                            id="app-email"
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            placeholder="name@company.com"
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Preferred Location */}
                  {step === 1 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="app-state"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Preferred State *
                          </label>
                          <select
                            id="app-state"
                            value={form.state}
                            onChange={(e) => updateField('state', e.target.value)}
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          >
                            {INDIAN_STATES_AND_UTS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="app-city"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Preferred City *
                          </label>
                          <input
                            id="app-city"
                            type="text"
                            required
                            value={form.city}
                            onChange={(e) => updateField('city', e.target.value)}
                            placeholder="e.g., Indore, Ujjain, Surat, Pune"
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="app-locality"
                          className="block text-xs font-medium text-[#1C2921] mb-1.5"
                        >
                          Target Locality / Area
                        </label>
                        <input
                          id="app-locality"
                          type="text"
                          value={form.locality}
                          onChange={(e) => updateField('locality', e.target.value)}
                          placeholder="e.g., High street, campus hub, commercial plaza"
                          className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="app-property"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Do you have a commercial property?
                          </label>
                          <select
                            id="app-property"
                            value={form.hasCommercialProperty}
                            onChange={(e) => updateField('hasCommercialProperty', e.target.value)}
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          >
                            <option value="Yes — Owned commercial space">
                              Yes — Owned commercial space
                            </option>
                            <option value="Yes — Identified rental property">
                              Yes — Identified rental property
                            </option>
                            <option value="No — Looking for a suitable property">
                              No — Looking for a suitable property
                            </option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="app-space"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Approximate Available Space (sq ft, optional)
                          </label>
                          <input
                            id="app-space"
                            type="text"
                            value={form.availableSpaceSqFt}
                            onChange={(e) => updateField('availableSpaceSqFt', e.target.value)}
                            placeholder="e.g., 450 sq ft"
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Investment Profile */}
                  {step === 2 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="app-budget"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Approximate Planning Budget *
                          </label>
                          <select
                            id="app-budget"
                            value={form.investmentBudget}
                            onChange={(e) => updateField('investmentBudget', e.target.value)}
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          >
                            {CONFIGURABLE_BUDGET_BRACKETS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                          <p className="text-[11px] text-[#4A5A50] mt-1">
                            Planning preference only — not an approved minimum investment figure.
                          </p>
                        </div>

                        <div>
                          <label
                            htmlFor="app-format"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Preferred Franchise Format *
                          </label>
                          <select
                            id="app-format"
                            value={form.preferredFormat}
                            onChange={(e) => updateField('preferredFormat', e.target.value)}
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          >
                            {FRANCHISE_MODELS.map((m) => (
                              <option key={m.id} value={m.name}>
                                {m.name} ({m.proposedTag})
                              </option>
                            ))}
                            <option value="Undecided — Need guidance">
                              Undecided — Need guidance from Franchise Team
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label
                            htmlFor="app-timeframe"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Expected Business Start Timeframe
                          </label>
                          <select
                            id="app-timeframe"
                            value={form.expectedStartTimeframe}
                            onChange={(e) =>
                              updateField('expectedStartTimeframe', e.target.value)
                            }
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          >
                            {START_TIMEFRAMES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="app-experience"
                            className="block text-xs font-medium text-[#1C2921] mb-1.5"
                          >
                            Previous Business Experience
                          </label>
                          <select
                            id="app-experience"
                            value={form.previousExperience}
                            onChange={(e) => updateField('previousExperience', e.target.value)}
                            className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                          >
                            {EXPERIENCE_OPTIONS.map((exp) => (
                              <option key={exp} value={exp}>
                                {exp}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Additional Info & Consent */}
                  {step === 3 && (
                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="app-reason"
                          className="block text-xs font-medium text-[#1C2921] mb-1.5"
                        >
                          Why are you interested in opening a TeaBerg café?
                        </label>
                        <textarea
                          id="app-reason"
                          rows={3}
                          value={form.interestReason}
                          onChange={(e) => updateField('interestReason', e.target.value)}
                          placeholder="Tell us briefly about your motivation and local market..."
                          className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="app-questions"
                          className="block text-xs font-medium text-[#1C2921] mb-1.5"
                        >
                          Additional Questions for Our Franchise Team
                        </label>
                        <textarea
                          id="app-questions"
                          rows={3}
                          value={form.additionalQuestions}
                          onChange={(e) => updateField('additionalQuestions', e.target.value)}
                          placeholder="Any questions regarding space, onboarding, or city feasibility..."
                          className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                        />
                      </div>

                      <label className="flex items-start gap-3 p-4 bg-[#F8F3E7] border border-[#173B2D]/15 text-xs text-[#1C2921] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.consentGiven}
                          onChange={(e) => updateField('consentGiven', e.target.checked)}
                          className="mt-0.5 w-4 h-4 accent-[#173B2D] shrink-0"
                        />
                        <span className="leading-relaxed text-[#4A5A50]">
                          I confirm that the details shared are accurate and consent to the TeaBerg
                          franchise team contacting me via phone, email, or WhatsApp regarding this
                          enquiry in accordance with the{' '}
                          <Link to="/privacy-policy" className="underline text-[#173B2D] font-medium">
                            Privacy Policy
                          </Link>
                          .
                        </span>
                      </label>
                    </div>
                  )}

                  {/* Step 5: Review Summary */}
                  {step === 4 && (
                    <div className="space-y-5">
                      <p className="text-sm text-[#4A5A50]">
                        Please review your details below before submitting to the TeaBerg Franchise
                        Desk.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div className="p-4 bg-[#F8F3E7] border border-[#173B2D]/12 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#173B2D]">
                              Personal Information
                            </span>
                            <button
                              type="button"
                              onClick={() => setStep(0)}
                              className="text-xs underline text-[#4A5A50] hover:text-[#173B2D]"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="font-medium text-[#1C2921]">{form.fullName}</p>
                          <p className="text-xs text-[#4A5A50] tabular-nums">{form.phone}</p>
                          <p className="text-xs text-[#4A5A50] break-all">{form.email}</p>
                        </div>

                        <div className="p-4 bg-[#F8F3E7] border border-[#173B2D]/12 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#173B2D]">
                              Preferred Location
                            </span>
                            <button
                              type="button"
                              onClick={() => setStep(1)}
                              className="text-xs underline text-[#4A5A50] hover:text-[#173B2D]"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="font-medium text-[#1C2921]">
                            {form.city}, {form.state}
                          </p>
                          {form.locality && (
                            <p className="text-xs text-[#4A5A50]">Locality: {form.locality}</p>
                          )}
                          <p className="text-xs text-[#4A5A50]">{form.hasCommercialProperty}</p>
                          {form.availableSpaceSqFt && (
                            <p className="text-xs text-[#4A5A50]">
                              Space: {form.availableSpaceSqFt}
                            </p>
                          )}
                        </div>

                        <div className="p-4 bg-[#F8F3E7] border border-[#173B2D]/12 space-y-1 sm:col-span-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#173B2D]">
                              Investment Profile
                            </span>
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="text-xs underline text-[#4A5A50] hover:text-[#173B2D]"
                            >
                              Edit
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#4A5A50] pt-1">
                            <p>
                              Budget Preference:{' '}
                              <span className="text-[#1C2921] font-medium">
                                {form.investmentBudget}
                              </span>
                            </p>
                            <p>
                              Preferred Format:{' '}
                              <span className="text-[#1C2921] font-medium">
                                {form.preferredFormat}
                              </span>
                            </p>
                            <p>
                              Timeframe:{' '}
                              <span className="text-[#1C2921] font-medium">
                                {form.expectedStartTimeframe}
                              </span>
                            </p>
                            <p>
                              Background:{' '}
                              <span className="text-[#1C2921] font-medium">
                                {form.previousExperience}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#4A5A50]">
                        <ShieldCheck className="w-4 h-4 text-[#173B2D] shrink-0" aria-hidden="true" />
                        <span>
                          Your enquiry is transmitted securely and kept strictly confidential by
                          the TeaBerg Franchise Team.
                        </span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {stepError && (
                <p
                  role="alert"
                  className="mt-4 text-xs text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5"
                >
                  {stepError}
                </p>
              )}

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 text-xs text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-center justify-between gap-4"
                >
                  <span>{submitError}</span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="font-semibold underline whitespace-nowrap"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="mt-8 pt-6 border-t border-[#173B2D]/12 flex items-center justify-between gap-4">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#173B2D] border border-[#173B2D]/25 hover:bg-[#173B2D]/5 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="text-xs text-[#4A5A50]">* Required fields</span>
                )}

                {step < STEP_LABELS.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-7 py-3 text-sm font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] transition-colors"
                  >
                    <span>{step === 3 ? 'Review Application' : 'Continue'}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Submit Franchise Application</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
