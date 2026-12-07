import { BRAND_CONFIG } from '../config/brandData';
import { SEOHead } from '../components/SEOHead';

export function PrivacyPolicyPage() {
  return (
    <>
      <SEOHead
        title="Privacy Policy — TeaBerg Café"
        description="Read TeaBerg's Privacy Policy detailing how franchise enquiry details, contact submissions, and website analytics are handled responsibly."
        path="/privacy-policy"
      />

      <section className="bg-[#102A20] text-[#F8F3E7] py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-[#E7B85E]">Legal &amp; Governance</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#FFFDF7]">Privacy Policy</h1>
          <p className="text-sm text-[#A7B5A1]">
            Effective for TeaBerg Café web properties and franchise enquiry channels.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#FFFDF7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base leading-relaxed text-[#4A5A50]">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">1. Information We Collect</h2>
            <p>
              When you submit a franchise application, territory enquiry, brochure request, or
              general contact form on this website, we collect only the details you voluntarily
              provide — such as your name, mobile number, email address, preferred state and city,
              property status, and enquiry notes.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">2. How We Use Your Information</h2>
            <p>
              Enquiry details are used solely to evaluate your franchise or guest request, schedule
              discovery conversations, share official brand documentation, and respond to questions.
              We do not sell, rent, or publicly disclose franchise applicant records.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">
              3. Data Protection &amp; Access Control
            </h2>
            <p>
              Submitted lead records are stored securely on the server and accessible only to
              authorized TeaBerg administrators through authenticated access. Optional website
              analytics events never include personal lead identifiers such as names, email
              addresses, or phone numbers.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">4. Your Rights &amp; Contact</h2>
            <p>
              You may request updates or deletion of your submitted enquiry information at any time
              by emailing{' '}
              <a
                href={`mailto:${BRAND_CONFIG.verifiedContact.email}`}
                className="text-[#173B2D] underline font-medium"
              >
                {BRAND_CONFIG.verifiedContact.email}
              </a>{' '}
              or calling{' '}
              <a
                href={BRAND_CONFIG.verifiedContact.phoneHref}
                className="text-[#173B2D] underline font-medium tabular-nums"
              >
                {BRAND_CONFIG.verifiedContact.phoneDisplay}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export function TermsConditionsPage() {
  return (
    <>
      <SEOHead
        title="Terms and Conditions — TeaBerg Café"
        description="Review the Terms and Conditions governing use of the TeaBerg website, illustrative franchise calculators, and conceptual brand visualizations."
        path="/terms-and-conditions"
      />

      <section className="bg-[#102A20] text-[#F8F3E7] py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-medium text-[#E7B85E]">Legal &amp; Governance</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#FFFDF7]">
            Terms and Conditions
          </h1>
          <p className="text-sm text-[#A7B5A1]">
            Governing access to TeaBerg Café digital pages and franchise information tools.
          </p>
        </div>
      </section>

      <section className="py-16 bg-[#FFFDF7]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base leading-relaxed text-[#4A5A50]">
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">
              1. Informational Purpose &amp; No Binding Offer
            </h2>
            <p>
              Information presented on this website regarding TeaBerg franchise opportunities,
              proposed outlet formats, and support frameworks is provided for general
              informational purposes only. Nothing on this site constitutes a binding franchise
              offer, territory reservation, or financial guarantee. Formal franchise rights are
              granted exclusively through a mutually executed written Franchise Agreement.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">
              2. Illustrative Business Potential Calculator
            </h2>
            <p>
              The Investment &amp; Business Potential Simulator calculates mathematical summaries
              strictly from user-entered figures. Outputs represent illustrative operating
              estimates only and do not constitute projections, warranties, or guarantees of
              revenue, profitability, operating surplus, or capital recovery.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">
              3. Menu, Pricing &amp; Conceptual Visuals
            </h2>
            <p>
              Menu items, availability, and pricing may vary across operational outlets.
              Architectural visualizations marked as conceptual renders illustrate brand design
              direction and may differ from individual physical café layouts.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-[#173B2D]">4. Contact &amp; Clarifications</h2>
            <p>
              For official verification of TeaBerg commercial policies, outlet details, or legal
              notices, please contact{' '}
              <a
                href={`mailto:${BRAND_CONFIG.verifiedContact.email}`}
                className="text-[#173B2D] underline font-medium"
              >
                {BRAND_CONFIG.verifiedContact.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
