import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BRAND_IMAGES } from '../config/brandData';
import { SEOHead } from '../components/SEOHead';
import { SmartImage } from '../components/SmartImage';
import { trackEvent } from '../utils/analytics';

export function AboutPage() {
  return (
    <>
      <SEOHead
        title="About TeaBerg — Our Story, Café Philosophy & Growth Vision"
        description="Learn the story behind TeaBerg, a modern Indian café brand shaped around freshly brewed chai, welcoming hospitality, and nationwide franchise partnerships."
        path="/about"
      />

      {/* Editorial Hero */}
      <section className="bg-[#102A20] text-[#F8F3E7] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-sm font-medium text-[#E7B85E]">Our Story</p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FFFDF7] leading-[1.08]">
              More Than a Cup of Chai.
            </h1>
            <p className="text-base sm:text-xl text-[#F8F3E7]/85 leading-relaxed">
              TeaBerg reimagines India&apos;s everyday tea ritual inside warm, contemporary café
              spaces built for flavour, conversation, and community.
            </p>
          </div>
        </div>
      </section>

      {/* Brand Introduction Split */}
      <section className="py-20 lg:py-28 bg-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6">
              <SmartImage
                src={BRAND_IMAGES.customerEnjoying.src}
                alt={BRAND_IMAGES.customerEnjoying.alt}
                aspectClass="aspect-[4/3] lg:h-full w-full"
                className="scale-[1.04] origin-top-left"
                caption={BRAND_IMAGES.customerEnjoying.caption}
                showCaption
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-[#4A5A50]">Brand Introduction</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173B2D] leading-tight">
                Rooted in Everyday Indian Hospitality
              </h2>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                Across India, a good cup of chai anchors daily life — from brisk morning breaks
                and campus catch-ups to unhurried evening conversations with friends. Yet too
                often, guests had to choose between familiar local flavours and clean, comfortable,
                modern café spaces.
              </p>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                TeaBerg bridges that gap. Originating in Madhya Pradesh with outlets serving Indore
                and Khargone, TeaBerg brings together freshly simmered teas, classic filter coffee,
                crispy bun maska, burgers, grilled sandwiches, and chilled coolers under one
                welcoming roof.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy, Mission & Vision */}
      <section className="py-20 lg:py-28 bg-[#F8F3E7] editorial-grain border-y border-[#173B2D]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-medium text-[#4A5A50]">What Guides Us</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D]">
              Our Philosophy &amp; Café Craft
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-[#FFFDF7] border border-[#173B2D]/12 space-y-3">
              <p className="font-mono text-xs text-[#4A5A50]">01 · Philosophy</p>
              <h3 className="font-serif text-2xl text-[#173B2D]">Honest Flavours, Served Warm</h3>
              <p className="text-sm leading-relaxed text-[#4A5A50]">
                We focus on repeatable preparation, balanced spice infusions, and comfort-first
                café bites that reward everyday repeat visits rather than passing fads.
              </p>
            </div>
            <div className="p-8 bg-[#FFFDF7] border border-[#173B2D]/12 space-y-3">
              <p className="font-mono text-xs text-[#4A5A50]">02 · Mission</p>
              <h3 className="font-serif text-2xl text-[#173B2D]">Elevated Everyday Escapes</h3>
              <p className="text-sm leading-relaxed text-[#4A5A50]">
                To craft inviting neighbourhood cafés where students, families, and professionals
                always feel welcome — whether stopping in for ten minutes or lingering for two
                hours.
              </p>
            </div>
            <div className="p-8 bg-[#FFFDF7] border border-[#173B2D]/12 space-y-3">
              <p className="font-mono text-xs text-[#4A5A50]">03 · Vision</p>
              <h3 className="font-serif text-2xl text-[#173B2D]">National Partner-Led Growth</h3>
              <p className="text-sm leading-relaxed text-[#4A5A50]">
                To expand TeaBerg across Indian cities alongside dedicated franchise partners who
                share our commitment to hospitality, consistency, and local community building.
              </p>
            </div>
          </div>

          {/* The Ritual of Brewing — 4-Stage Visual Craft Strip */}
          <div className="pt-4 space-y-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#4A5A50]">
              The Ritual of Brewing
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <SmartImage
                src={BRAND_IMAGES.teaGranulesMacro.src}
                alt={BRAND_IMAGES.teaGranulesMacro.alt}
                aspectClass="aspect-[4/3] w-full"
                className="scale-[1.06] origin-top-left"
                caption="01 · Select Tea Granules"
                showCaption
              />
              <SmartImage
                src={BRAND_IMAGES.teaScoopPan.src}
                alt={BRAND_IMAGES.teaScoopPan.alt}
                aspectClass="aspect-[4/3] w-full"
                className="scale-[1.06] origin-top-left"
                caption="02 · Measured Spice Blend"
                showCaption
              />
              <SmartImage
                src={BRAND_IMAGES.milkPouring.src}
                alt={BRAND_IMAGES.milkPouring.alt}
                aspectClass="aspect-[4/3] w-full"
                className="scale-[1.06] origin-top-left"
                caption="03 · Rich Milk Infusion"
                showCaption
              />
              <SmartImage
                src={BRAND_IMAGES.chaiBoiling.src}
                alt={BRAND_IMAGES.chaiBoiling.alt}
                aspectClass="aspect-[4/3] w-full"
                className="scale-[1.06] origin-top-left"
                caption="04 · Slow-Simmered Finish"
                showCaption
              />
            </div>
          </div>
        </div>
      </section>

      {/* Food & Beverage Experience + Franchise Ambition */}
      <section className="py-20 lg:py-28 bg-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 order-2 lg:order-1">
              <p className="text-sm font-medium text-[#4A5A50]">Growth &amp; Franchise Ambition</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173B2D] leading-tight">
                Building a Modern Indian Café Network Together
              </h2>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                As café culture deepens across Tier-1, Tier-2, and emerging university and business
                hubs across India, TeaBerg is inviting aligned entrepreneurs to carry the brand
                into new neighbourhoods.
              </p>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                Our approach emphasizes thoughtful site evaluation, structured staff training, and
                a refined Forest Green visual identity that stands out immediately on any high
                street.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/franchise"
                  onClick={() => trackEvent('franchise_cta_click', { location: 'about_page' })}
                  className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors"
                >
                  <span>Explore Franchise Opportunities</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold border border-[#173B2D] text-[#173B2D] hover:bg-[#173B2D] hover:text-[#FFFDF7] transition-colors"
                >
                  <span>Explore Our Menu</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2">
              <SmartImage
                src={BRAND_IMAGES.storefront.src}
                alt={BRAND_IMAGES.storefront.alt}
                aspectClass="aspect-[4/3] lg:h-full w-full"
                className="scale-[1.06] origin-top-left"
                caption={BRAND_IMAGES.storefront.caption}
                showCaption
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
