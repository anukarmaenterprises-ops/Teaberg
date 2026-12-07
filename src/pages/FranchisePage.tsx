import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  MessageCircle,
  Phone,
  Scale,
} from 'lucide-react';
import {
  BRAND_CONFIG,
  BRAND_IMAGES,
  FRANCHISE_FAQS,
  FRANCHISE_JOURNEY_STEPS,
  FRANCHISE_MODELS,
  FRANCHISE_SUPPORT_ECOSYSTEM,
  FRANCHISE_TESTIMONIALS,
  FRANCHISE_WHY_PILLARS,
  type VerifiedMetric,
} from '../config/brandData';
import { SEOHead } from '../components/SEOHead';
import { SmartImage } from '../components/SmartImage';
import { BrochureModal } from '../components/BrochureModal';
import { InvestmentCalculator } from '../components/franchise/InvestmentCalculator';
import { DesignShowcaseLightbox } from '../components/franchise/DesignShowcaseLightbox';
import { TerritoryExpansionSection } from '../components/franchise/TerritoryExpansionSection';
import { MultiStepApplication } from '../components/franchise/MultiStepApplication';
import { trackEvent } from '../utils/analytics';

function AnimatedVerifiedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);
  const elRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const el = elRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const duration = 700;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(eased * value));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={elRef} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export function FranchisePage() {
  const location = useLocation();
  const [selectedModelForForm, setSelectedModelForForm] = useState<string | undefined>(undefined);
  const [applicationSourceTag, setApplicationSourceTag] = useState<string>('franchise_page');
  const [showCompareTable, setShowCompareTable] = useState(false);
  const [activeSupportPhase, setActiveSupportPhase] = useState<
    'Pre-launch' | 'Launch' | 'Post-launch'
  >('Pre-launch');
  const [openFaqId, setOpenFaqId] = useState<string | null>(FRANCHISE_FAQS[0]?.id ?? null);
  const [brochureModalOpen, setBrochureModalOpen] = useState(false);

  // Scroll to hash target when navigated from header / teasers (e.g. /franchise#apply)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const target = document.getElementById(id);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, [location.hash]);

  const verifiedMetrics = useMemo<VerifiedMetric[]>(
    () =>
      BRAND_CONFIG.verifiedMetrics.filter(
        (m) => m.verified && m.value !== null,
      ),
    [],
  );

  const approvedTestimonials = useMemo(
    () => FRANCHISE_TESTIMONIALS.filter((t) => t.verifiedApproved),
    [],
  );

  const activeSupportObj =
    FRANCHISE_SUPPORT_ECOSYSTEM.find((s) => s.phase === activeSupportPhase) ||
    FRANCHISE_SUPPORT_ECOSYSTEM[0];

  const confirmedSupportServices = activeSupportObj.services.filter((s) => s.confirmedByBrand);

  const whatsappUrl = BRAND_CONFIG.verifiedContact.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.verifiedContact.whatsappNumber}?text=${encodeURIComponent(
        'Hello TeaBerg Franchise Team, I am exploring a TeaBerg café franchise opportunity and would like to schedule a discussion.',
      )}`
    : null;

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function handleEnquireModel(modelName: string) {
    setSelectedModelForForm(modelName);
    setApplicationSourceTag(`model_${modelName.toLowerCase().replace(/\s+/g, '_')}`);
    trackEvent('franchise_cta_click', { location: 'business_model_card', model: modelName });
    scrollToSection('apply');
  }

  return (
    <>
      <SEOHead
        title="TeaBerg Franchise Opportunities — Own a Modern Indian Café Brand"
        description="Explore TeaBerg café franchise opportunities across India. Review proposed outlet formats, business potential simulator, support ecosystem, and apply directly."
        path="/franchise"
        schemaType="franchise"
        faqItems={FRANCHISE_FAQS.map((f) => ({ question: f.question, answer: f.answer }))}
      />

      {/* SECTION 1: Cinematic Franchise Hero */}
      <section className="relative bg-[#102A20] text-[#F8F3E7] overflow-hidden">
        <div className="absolute inset-0">
          <SmartImage
            src={BRAND_IMAGES.storefront.src}
            alt={BRAND_IMAGES.storefront.alt}
            priority
            aspectClass="w-full h-full"
            className="opacity-70 object-[62%_center] scale-[1.06] origin-top-left"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#102A20]/96 via-[#102A20]/78 to-[#102A20]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102A20] via-transparent to-[#102A20]/25" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 sm:pt-32 sm:pb-24 lg:pt-36 lg:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-6"
          >
            <p className="text-xs sm:text-sm font-semibold tracking-[0.14em] text-[#E7B85E] uppercase">
              The TeaBerg Franchise Opportunity
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[64px] font-medium leading-[1.06] tracking-tight text-[#FFFDF7]">
              Own a TeaBerg.
              <br />
              Build Your Tomorrow.
            </h1>
            <p className="text-base sm:text-xl leading-relaxed text-[#F8F3E7]/85 max-w-2xl">
              Turn your entrepreneurial ambition into a café experience that brings people
              together.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                type="button"
                onClick={() => {
                  setApplicationSourceTag('franchise_hero');
                  trackEvent('franchise_cta_click', { location: 'franchise_hero_primary' });
                  scrollToSection('apply');
                }}
                className="inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors whitespace-nowrap"
              >
                <span>Apply for Franchise</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  trackEvent('franchise_cta_click', { location: 'franchise_hero_models' });
                  scrollToSection('models');
                }}
                className="inline-flex items-center gap-2 px-7 py-4 text-sm font-semibold border border-[#F8F3E7]/45 text-[#FFFDF7] hover:border-[#E7B85E] hover:text-[#E7B85E] transition-colors whitespace-nowrap"
              >
                <span>Explore the Business Model</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          <div className="mt-16 pt-6 border-t border-[#F8F3E7]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#A7B5A1]">
            <span>{BRAND_IMAGES.storefront.caption}</span>
            <button
              type="button"
              onClick={() => scrollToSection('brand-overview')}
              className="inline-flex items-center gap-1.5 text-[#E7B85E] hover:underline self-start sm:self-auto"
            >
              <span>Scroll to explore the partnership</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: Brand at a Glance (Strictly Verified Metrics Only) */}
      {verifiedMetrics.length > 0 && (
        <section id="brand-overview" className="bg-[#FFFDF7] border-b border-[#173B2D]/12 scroll-mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="space-y-2 max-w-xl">
                <p className="text-sm font-medium text-[#4A5A50]">Brand at a Glance</p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#173B2D]">
                  Grounded in Real Operations
                </h2>
              </div>
              <p className="text-xs text-[#4A5A50] max-w-sm">
                Only publicly verified figures from teaberg.in are displayed here. Additional
                network disclosures are shared during official investor briefings.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8">
              {verifiedMetrics.map((metric) => (
                <div
                  key={metric.id}
                  className="p-7 bg-[#F8F3E7] border border-[#173B2D]/12 space-y-2"
                >
                  <p className="font-serif text-4xl sm:text-5xl text-[#173B2D]">
                    <AnimatedVerifiedCounter
                      value={metric.value as number}
                      suffix={metric.suffix}
                    />
                  </p>
                  <h3 className="font-sans text-sm font-semibold text-[#1C2921]">
                    {metric.label}
                  </h3>
                  <p className="text-xs text-[#4A5A50]">{metric.context}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: Why Franchise with TeaBerg? */}
      <section className="py-20 lg:py-28 bg-[#F8F3E7] editorial-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <p className="text-sm font-medium text-[#4A5A50]">The Partnership Advantage</p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D] leading-tight">
                Why Franchise with TeaBerg?
              </h2>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                India&apos;s daily chai and neighbourhood café culture creates consistent social
                demand across mornings, workdays, and evenings. TeaBerg combines familiar Indian
                flavours with structured café operations and distinctive hospitality design.
              </p>
              <SmartImage
                src={BRAND_IMAGES.chai.src}
                alt={BRAND_IMAGES.chai.alt}
                aspectClass="aspect-[4/3] w-full border border-[#173B2D]/12"
                caption={BRAND_IMAGES.chai.caption}
                showCaption
              />
              <p className="text-xs text-[#4A5A50] leading-relaxed">
                All operational deliverables, territory rights, and brand support components are
                configurable and governed by the signed franchise agreement upon brand approval.
                Business outcomes depend on local execution, site economics, and market conditions.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
              {FRANCHISE_WHY_PILLARS.map((pillar) => (
                <div
                  key={pillar.number}
                  className="pt-6 border-t border-[#173B2D]/20 space-y-2.5"
                >
                  <span className="font-mono text-xs text-[#4A5A50] tabular-nums">
                    {pillar.number}
                  </span>
                  <h3 className="font-serif text-xl text-[#173B2D]">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-[#4A5A50]">{pillar.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Franchise Business Models */}
      <section id="models" className="py-20 lg:py-28 bg-[#FFFDF7] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <p className="text-sm font-medium text-[#4A5A50]">
                Configurable Opportunity Catalogue
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D]">
                Proposed Franchise Formats
              </h2>
              <p className="text-base text-[#4A5A50] leading-relaxed">
                Below are TeaBerg&apos;s proposed format directions designed to match varied
                property footprints and city catchments. Commercial schedules, carpet area norms,
                and fee structures are provided directly by our Franchise Team.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowCompareTable((prev) => !prev)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold border border-[#173B2D] text-[#173B2D] hover:bg-[#173B2D] hover:text-[#FFFDF7] transition-colors self-start lg:self-end whitespace-nowrap"
            >
              <Scale className="w-4 h-4" aria-hidden="true" />
              <span>{showCompareTable ? 'Hide Comparison Table' : 'Compare Formats Side-by-Side'}</span>
            </button>
          </div>

          {/* Model Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {FRANCHISE_MODELS.map((model) => {
              const img = BRAND_IMAGES[model.imageKey];
              return (
                <article
                  key={model.id}
                  className="bg-[#F8F3E7] border border-[#173B2D]/15 flex flex-col justify-between"
                >
                  <div>
                    <SmartImage
                      src={img.src}
                      alt={`${model.name} conceptual format`}
                      aspectClass="aspect-[4/3] w-full"
                    />
                    <div className="p-6 sm:p-7 space-y-5">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-[#4A5A50]">{model.proposedTag}</p>
                        <h3 className="font-serif text-2xl text-[#173B2D]">{model.name}</h3>
                        <p className="text-sm leading-relaxed text-[#4A5A50]">
                          {model.formatSummary}
                        </p>
                      </div>

                      <dl className="divide-y divide-[#173B2D]/12 text-xs border-y border-[#173B2D]/12">
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-[#4A5A50]">Ideal Location</dt>
                          <dd className="text-[#1C2921] font-medium text-right max-w-[60%]">
                            {model.idealLocation}
                          </dd>
                        </div>
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-[#4A5A50]">Required Carpet Area</dt>
                          <dd className="text-[#173B2D] font-medium text-right">
                            {model.carpetArea ?? 'Contact Franchise Team'}
                          </dd>
                        </div>
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-[#4A5A50]">Indicative Investment</dt>
                          <dd className="text-[#173B2D] font-medium text-right">
                            {model.indicativeInvestment ?? 'Contact Franchise Team'}
                          </dd>
                        </div>
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-[#4A5A50]">Seating Capacity</dt>
                          <dd className="text-[#173B2D] font-medium text-right">
                            {model.seatingCapacity ?? 'Contact Franchise Team'}
                          </dd>
                        </div>
                        <div className="py-3 flex justify-between gap-4">
                          <dt className="text-[#4A5A50]">Operations</dt>
                          <dd className="text-[#1C2921] text-right max-w-[60%]">
                            {model.operationalRequirements}
                          </dd>
                        </div>
                      </dl>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[#173B2D]">
                          Configurable Inclusions
                        </p>
                        <ul className="space-y-1.5 text-xs text-[#4A5A50]">
                          {model.keyInclusions.map((inc) => (
                            <li key={inc} className="flex items-start gap-2">
                              <Check
                                className="w-3.5 h-3.5 text-[#173B2D] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{inc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-7">
                    <button
                      type="button"
                      onClick={() => handleEnquireModel(model.name)}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] transition-colors"
                    >
                      <span>Enquire About This Model</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Side-by-Side Comparison Matrix */}
          {showCompareTable && (
            <div className="overflow-x-auto border border-[#173B2D]/20 bg-[#FFFDF7]">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-[#102A20] text-[#F8F3E7]">
                    <th className="p-4 text-xs font-semibold">Format Parameter</th>
                    {FRANCHISE_MODELS.map((m) => (
                      <th key={m.id} className="p-4 font-serif text-base font-medium">
                        {m.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#173B2D]/12 text-sm">
                  <tr>
                    <td className="p-4 font-medium text-[#173B2D] bg-[#F8F3E7]/60">Format Focus</td>
                    {FRANCHISE_MODELS.map((m) => (
                      <td key={m.id} className="p-4 text-[#4A5A50]">
                        {m.proposedTag}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-[#173B2D] bg-[#F8F3E7]/60">
                      Ideal Catchment
                    </td>
                    {FRANCHISE_MODELS.map((m) => (
                      <td key={m.id} className="p-4 text-[#4A5A50]">
                        {m.idealLocation}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-[#173B2D] bg-[#F8F3E7]/60">
                      Carpet Area &amp; Seating
                    </td>
                    {FRANCHISE_MODELS.map((m) => (
                      <td key={m.id} className="p-4 text-[#1C2921]">
                        {m.carpetArea ?? 'Contact Franchise Team'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-[#173B2D] bg-[#F8F3E7]/60">
                      Investment &amp; Commercials
                    </td>
                    {FRANCHISE_MODELS.map((m) => (
                      <td key={m.id} className="p-4 text-[#1C2921]">
                        {m.indicativeInvestment ?? 'Contact Franchise Team'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-[#173B2D] bg-[#F8F3E7]/60">
                      Operational Scope
                    </td>
                    {FRANCHISE_MODELS.map((m) => (
                      <td key={m.id} className="p-4 text-[#4A5A50]">
                        {m.operationalRequirements}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-[#173B2D] bg-[#F8F3E7]/60">Next Step</td>
                    {FRANCHISE_MODELS.map((m) => (
                      <td key={m.id} className="p-4">
                        <button
                          type="button"
                          onClick={() => handleEnquireModel(m.name)}
                          className="text-xs font-semibold text-[#173B2D] underline underline-offset-4 hover:text-[#102A20]"
                        >
                          Select {m.name}
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5: Investment & Business Potential Calculator */}
      <InvestmentCalculator
        onDiscussPlan={() => {
          setApplicationSourceTag('investment_calculator');
          scrollToSection('apply');
        }}
      />

      {/* SECTION 6: Franchise Support Ecosystem */}
      <section className="py-20 lg:py-28 bg-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#4A5A50]">Partner Enablement</p>
                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D]">
                  Franchise Support Ecosystem
                </h2>
                <p className="text-base leading-relaxed text-[#4A5A50]">
                  From evaluating your prospective café space to training your opening team,
                  TeaBerg structures partner support across three operational phases.
                </p>
              </div>

              {/* Phase Selector Tabs */}
              <div
                role="tablist"
                aria-label="Franchise support phases"
                className="inline-flex border border-[#173B2D]/20 bg-[#F8F3E7] p-1"
              >
                {FRANCHISE_SUPPORT_ECOSYSTEM.map((pillar) => {
                  const active = pillar.phase === activeSupportPhase;
                  return (
                    <button
                      key={pillar.phase}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveSupportPhase(pillar.phase)}
                      className={`px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#173B2D] text-[#FFFDF7]'
                          : 'text-[#4A5A50] hover:text-[#173B2D]'
                      }`}
                    >
                      {pillar.phase}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="font-serif text-2xl text-[#173B2D]">
                    {activeSupportObj.headline}
                  </h3>
                  <p className="text-sm text-[#4A5A50] mt-1">{activeSupportObj.summary}</p>
                </div>

                <div className="divide-y divide-[#173B2D]/12 border-t border-[#173B2D]/12">
                  {confirmedSupportServices.map((srv, idx) => (
                    <div key={srv.title} className="py-4 flex items-start gap-4">
                      <span className="font-mono text-xs text-[#4A5A50] pt-1 tabular-nums">
                        0{idx + 1}
                      </span>
                      <div>
                        <h4 className="font-sans text-sm font-semibold text-[#173B2D]">
                          {srv.title}
                        </h4>
                        <p className="text-sm text-[#4A5A50] mt-0.5 leading-relaxed">
                          {srv.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SmartImage
                src={BRAND_IMAGES.staffService.src}
                alt={BRAND_IMAGES.staffService.alt}
                aspectClass="aspect-[4/3] lg:h-full w-full"
                className="scale-[1.05] origin-top-left"
                caption={BRAND_IMAGES.staffService.caption}
                showCaption
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: Your Franchise Journey (7-Step Timeline) */}
      <section className="py-20 lg:py-28 bg-[#102A20] text-[#F8F3E7] editorial-grain-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-14">
            <p className="text-sm font-medium text-[#E7B85E]">Transparent Onboarding Roadmap</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFFDF7]">
              Your Franchise Journey
            </h2>
            <p className="text-base text-[#A7B5A1] leading-relaxed">
              A clear, structured progression from your initial enquiry to opening day. Project
              schedules are planned realistically per site after property evaluation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FRANCHISE_JOURNEY_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="p-6 bg-[#173B2D]/70 border border-[#F8F3E7]/12 space-y-3"
              >
                <p className="font-mono text-xs text-[#E7B85E] tabular-nums">
                  Step {item.step}
                </p>
                <h3 className="font-serif text-xl text-[#FFFDF7]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[#A7B5A1]">{item.description}</p>
              </motion.div>
            ))}

            {/* 8th tile: Direct jump to application */}
            <div className="p-6 bg-[#E7B85E] text-[#102A20] flex flex-col justify-between space-y-6">
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold">Ready for Step 01?</p>
                <h3 className="font-serif text-2xl">Start Your Application Today</h3>
                <p className="text-sm text-[#102A20]/85">
                  Takes less than three minutes to share your city and preferred format.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setApplicationSourceTag('journey_timeline');
                  trackEvent('franchise_cta_click', { location: 'journey_timeline' });
                  scrollToSection('apply');
                }}
                className="inline-flex items-center justify-between px-4 py-3 bg-[#102A20] text-[#FFFDF7] text-sm font-semibold hover:bg-[#173B2D] transition-colors"
              >
                <span>Submit Enquiry</span>
                <ArrowRight className="w-4 h-4 text-[#E7B85E]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: Outlet Design Showcase */}
      <DesignShowcaseLightbox />

      {/* SECTION 9: Territory & Expansion Opportunities */}
      <TerritoryExpansionSection />

      {/* SECTION 10: Franchise Partner Testimonials — Hidden Until Verified Testimonials Exist */}
      {approvedTestimonials.length > 0 && (
        <section className="py-20 lg:py-28 bg-[#F8F3E7] border-t border-[#173B2D]/12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-medium text-[#4A5A50]">Partner Voices</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173B2D]">
                Words from TeaBerg Partners
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {approvedTestimonials.map((item) => (
                <blockquote
                  key={item.id}
                  className="p-7 bg-[#FFFDF7] border border-[#173B2D]/12 flex flex-col justify-between space-y-6"
                >
                  <p className="text-sm leading-relaxed text-[#1C2921]">&ldquo;{item.quote}&rdquo;</p>
                  <footer className="pt-4 border-t border-[#173B2D]/10">
                    <p className="font-serif text-lg text-[#173B2D]">{item.partnerName}</p>
                    <p className="text-xs text-[#4A5A50]">{item.outletLocation}</p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 11: Franchise Brochure */}
      <section className="py-20 lg:py-28 bg-[#173B2D] text-[#F8F3E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Editorial Brochure Cover Mockup (Pure Architectural Typography & CSS) */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-[320px] aspect-[3/4] bg-[#102A20] border border-[#E7B85E]/50 p-8 flex flex-col justify-between shadow-2xl relative">
                <div className="flex items-center justify-between border-b border-[#E7B85E]/30 pb-4">
                  <span className="font-serif text-xl text-[#FFFDF7]">TeaBerg</span>
                  <span className="font-mono text-[10px] text-[#E7B85E]">FRANCHISE</span>
                </div>

                <div className="space-y-4">
                  <div className="w-10 h-[1px] bg-[#E7B85E]" />
                  <h3 className="font-serif text-3xl leading-tight text-[#FFFDF7]">
                    {BRAND_CONFIG.brochure.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#A7B5A1]">
                    {BRAND_CONFIG.brochure.subtitle}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F8F3E7]/15 flex items-center justify-between text-[11px] text-[#A7B5A1]">
                  <span>teaberg.in</span>
                  <FileText className="w-4 h-4 text-[#E7B85E]" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="text-sm font-medium text-[#E7B85E]">Investor Information Kit</p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFFDF7] leading-tight">
                Your First Step Towards Owning a TeaBerg.
              </h2>
              <p className="text-base leading-relaxed text-[#F8F3E7]/85 max-w-xl">
                Request our franchise information kit to review TeaBerg&apos;s brand philosophy,
                proposed outlet formats, onboarding workflow, and next steps with our partnership
                desk.
              </p>
              <p className="text-xs text-[#A7B5A1]">{BRAND_CONFIG.brochure.editionNote}</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    trackEvent('franchise_cta_click', { location: 'brochure_section' });
                    setBrochureModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>Get Franchise Brochure</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12: Frequently Asked Questions */}
      <section className="py-20 lg:py-28 bg-[#FFFDF7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <p className="text-sm font-medium text-[#4A5A50]">Investor Clarifications</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D]">
              Frequently Asked Questions
            </h2>
            <p className="text-base text-[#4A5A50]">
              Straightforward answers on how TeaBerg evaluates locations, supports partners, and
              handles commercial discussions.
            </p>
          </div>

          <div className="divide-y divide-[#173B2D]/15 border-y border-[#173B2D]/15">
            {FRANCHISE_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${faq.id}`}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left group"
                  >
                    <span className="font-serif text-lg sm:text-xl text-[#173B2D] group-hover:text-[#102A20]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#173B2D] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div
                      id={`panel-${faq.id}`}
                      className="pb-6 pr-8 text-sm sm:text-base leading-relaxed text-[#4A5A50]"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 13: Premium Multi-Step Franchise Application */}
      <MultiStepApplication
        preselectedFormat={selectedModelForForm}
        sourceTag={applicationSourceTag}
      />

      {/* SECTION 14: Final Conversion Section */}
      <section className="relative bg-[#102A20] text-[#F8F3E7] overflow-hidden">
        <div className="absolute inset-0">
          <SmartImage
            src={BRAND_IMAGES.storefront.src}
            alt={BRAND_IMAGES.storefront.alt}
            aspectClass="w-full h-full"
            className="opacity-35 scale-[1.06] origin-top-left"
          />
          <div className="absolute inset-0 bg-[#102A20]/80" />
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 text-center space-y-6">
          <p className="text-sm font-medium text-[#E7B85E]">TeaBerg Franchise Desk</p>
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-[56px] text-[#FFFDF7] leading-tight">
            Your City. Your Café. Your Next Chapter.
          </h2>
          <p className="text-base sm:text-lg text-[#F8F3E7]/85 max-w-xl mx-auto">
            Start a conversation with the TeaBerg franchise team and explore the possibilities.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={() => {
                setApplicationSourceTag('franchise_final_banner');
                trackEvent('franchise_cta_click', { location: 'franchise_final_cta' });
                scrollToSection('apply');
              }}
              className="inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors whitespace-nowrap"
            >
              <span>Start Your Franchise Journey</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <a
              href={BRAND_CONFIG.verifiedContact.phoneHref}
              onClick={() => trackEvent('call_click', { location: 'franchise_final_cta' })}
              className="inline-flex items-center gap-2 px-7 py-4 text-sm font-semibold border border-[#F8F3E7]/40 text-[#FFFDF7] hover:border-[#E7B85E] hover:text-[#E7B85E] transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Talk to Our Franchise Team</span>
            </a>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'franchise_final_cta' })}
                className="inline-flex items-center gap-2 px-6 py-4 text-sm font-semibold border border-[#E7B85E]/50 text-[#E7B85E] hover:bg-[#E7B85E] hover:text-[#102A20] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
            )}
          </div>
        </div>
      </section>

      <BrochureModal open={brochureModalOpen} onClose={() => setBrochureModalOpen(false)} />
    </>
  );
}
