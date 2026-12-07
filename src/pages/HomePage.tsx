import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Clock, ExternalLink, MapPin } from 'lucide-react';
import {
  BRAND_HIGHLIGHTS,
  BRAND_IMAGES,
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategoryFilter,
  VERIFIED_OUTLETS,
} from '../config/brandData';
import { SEOHead } from '../components/SEOHead';
import { SmartImage } from '../components/SmartImage';
import { trackEvent } from '../utils/analytics';

const HOME_MENU_TABS = MENU_CATEGORIES.filter((c) => c !== 'All') as Exclude<
  MenuCategoryFilter,
  'All'
>[];

export function HomePage() {
  const [selectedCategory, setSelectedCategory] =
    useState<Exclude<MenuCategoryFilter, 'All'>>('Signature Chai');
  const [selectedCity, setSelectedCity] = useState<string>('All Cities');

  const cities = useMemo(() => {
    const unique = Array.from(
      new Set(VERIFIED_OUTLETS.filter((o) => o.verified).map((o) => o.city)),
    );
    return ['All Cities', ...unique];
  }, []);

  const filteredMenu = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === selectedCategory),
    [selectedCategory],
  );

  const filteredOutlets = useMemo(
    () =>
      VERIFIED_OUTLETS.filter(
        (o) => o.verified && (selectedCity === 'All Cities' || o.city === selectedCity),
      ),
    [selectedCity],
  );

  return (
    <>
      <SEOHead
        title="TeaBerg — Good Chai, Artisanal Bites & Café Franchise Opportunities in India"
        description="Discover TeaBerg, a modern Indian café brand serving freshly brewed chai, specialty coffee, burgers, and snacks. Explore our menu, outlets, and café franchise opportunities."
        path="/"
        schemaType="home"
      />

      {/* 1. Cinematic Hero Section */}
      <section className="relative bg-[#102A20] text-[#F8F3E7] overflow-hidden">
        <div className="absolute inset-0">
          <SmartImage
            src={BRAND_IMAGES.storefront.src}
            alt={BRAND_IMAGES.storefront.alt}
            priority
            aspectClass="w-full h-full"
            className="opacity-85 object-[62%_center] scale-[1.06] origin-top-left"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#102A20]/95 via-[#102A20]/68 to-[#102A20]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102A20]/85 via-transparent to-[#102A20]/20" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl space-y-6"
          >
            <p className="text-sm font-medium tracking-wide text-[#E7B85E]">
              Modern Indian Café Culture
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[62px] font-medium leading-[1.08] tracking-tight text-[#FFFDF7]">
              Good Chai. Good Bites. Good Vibes.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#F8F3E7]/90 max-w-lg">
              Your everyday escape into great flavours, warm conversations, and unforgettable café
              moments.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors whitespace-nowrap"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/franchise"
                onClick={() => trackEvent('franchise_cta_click', { location: 'home_hero' })}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold border border-[#F8F3E7]/50 bg-[#102A20]/35 text-[#FFFDF7] hover:border-[#E7B85E] hover:text-[#E7B85E] transition-colors whitespace-nowrap"
              >
                <span>Own a TeaBerg Franchise</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <p className="mt-16 text-[11px] text-[#F8F3E7]/75">
            {BRAND_IMAGES.storefront.caption}
          </p>
        </div>
      </section>

      {/* 2. Brand Highlights Strip */}
      <section className="bg-[#FFFDF7] border-b border-[#173B2D]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {BRAND_HIGHLIGHTS.map((item) => (
              <div key={item.number} className="space-y-2.5">
                <p className="font-mono text-xs text-[#4A5A50] tabular-nums">{item.number}</p>
                <h2 className="font-serif text-xl font-medium text-[#173B2D]">{item.title}</h2>
                <p className="text-sm leading-relaxed text-[#4A5A50]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Signature Menu Preview */}
      <section className="py-20 lg:py-28 bg-[#F8F3E7] editorial-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-3 max-w-xl">
              <p className="text-sm font-medium text-[#4A5A50]">Crafted for Every Hour</p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D] leading-tight">
                Signature Café Menu
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#173B2D] hover:text-[#102A20] underline underline-offset-4 whitespace-nowrap self-start lg:self-end"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Signature menu categories"
            className="flex items-center gap-2 overflow-x-auto pb-3 mb-10 border-b border-[#173B2D]/15"
          >
            {HOME_MENU_TABS.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#173B2D] text-[#FFFDF7]'
                      : 'text-[#4A5A50] hover:text-[#173B2D] hover:bg-[#173B2D]/5'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredMenu.map((item) => {
              const img = BRAND_IMAGES[item.imageKey];
              return (
                <article
                  key={item.id}
                  className="group bg-[#FFFDF7] border border-[#173B2D]/12 flex flex-col transition-transform duration-300 hover:-translate-y-0.5"
                >
                  <SmartImage
                    src={img.src}
                    alt={item.name}
                    aspectClass="aspect-[4/3] w-full"
                    className="group-hover:scale-[1.03]"
                  />
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#4A5A50]">
                        <span>{item.category}</span>
                        {item.dietary && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.dietary}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-serif text-xl font-medium text-[#173B2D]">
                        {item.name}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#4A5A50]">{item.description}</p>
                    </div>
                    <div className="pt-4 border-t border-[#173B2D]/10 flex items-center justify-between text-xs text-[#4A5A50]">
                      <span className="font-medium text-[#173B2D] tabular-nums">
                        {item.priceInr !== null ? `₹${item.priceInr}` : 'Available in-store'}
                      </span>
                      {item.allergens && <span className="truncate max-w-[180px]">{item.allergens}</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Editorial Brand Story Split */}
      <section className="py-20 lg:py-28 bg-[#FFFDF7] border-y border-[#173B2D]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <div className="lg:col-span-6">
              <SmartImage
                src={BRAND_IMAGES.customerEnjoying.src}
                alt={BRAND_IMAGES.customerEnjoying.alt}
                aspectClass="aspect-[4/3] lg:h-full w-full"
                className="object-center scale-[1.04] origin-top-left"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-[#4A5A50]">Our Story</p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D] leading-tight">
                More Than a Cup of Chai.
              </h2>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                In India, chai is never just a beverage — it is the ritual that starts mornings,
                anchors friendships, and pauses busy afternoons. TeaBerg was built to bring that
                familiar warmth into a thoughtfully designed contemporary café environment.
              </p>
              <p className="text-base leading-relaxed text-[#4A5A50]">
                From steaming ginger and cardamom chai to South Indian filter coffee, crisp bun
                maska, burgers, and evening coolers, every detail is shaped around consistency,
                comfort, and community.
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold border border-[#173B2D] text-[#173B2D] hover:bg-[#173B2D] hover:text-[#FFFDF7] transition-colors"
                >
                  <span>Read the TeaBerg Story</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Café Experience Editorial Strip */}
      <section className="py-20 lg:py-28 bg-[#F8F3E7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-xl">
              <p className="text-sm font-medium text-[#4A5A50]">The TeaBerg Atmosphere</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173B2D]">
                Designed for Unhurried Conversations
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#173B2D] underline underline-offset-4 whitespace-nowrap"
            >
              <span>Explore Full Gallery</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7">
              <SmartImage
                src={BRAND_IMAGES.staffService.src}
                alt={BRAND_IMAGES.staffService.alt}
                aspectClass="aspect-[16/10] w-full"
                className="scale-[1.05] origin-top-left"
                caption={BRAND_IMAGES.staffService.caption}
                showCaption
              />
            </div>
            <div className="md:col-span-5 flex flex-col justify-between gap-6">
              <SmartImage
                src={BRAND_IMAGES.chai.src}
                alt={BRAND_IMAGES.chai.alt}
                aspectClass="aspect-[4/3] w-full"
                className="scale-[1.04] origin-top-left"
                caption={BRAND_IMAGES.chai.caption}
                showCaption
              />
            </div>
          </div>

          {/* Step-by-Step Brewing Craft Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
            <SmartImage
              src={BRAND_IMAGES.teaScoopPan.src}
              alt={BRAND_IMAGES.teaScoopPan.alt}
              aspectClass="aspect-[16/10] w-full"
              className="scale-[1.06] origin-top-left"
              caption={BRAND_IMAGES.teaScoopPan.caption}
              showCaption
            />
            <SmartImage
              src={BRAND_IMAGES.milkPouring.src}
              alt={BRAND_IMAGES.milkPouring.alt}
              aspectClass="aspect-[16/10] w-full"
              className="scale-[1.06] origin-top-left"
              caption={BRAND_IMAGES.milkPouring.caption}
              showCaption
            />
            <SmartImage
              src={BRAND_IMAGES.chaiBoiling.src}
              alt={BRAND_IMAGES.chaiBoiling.alt}
              aspectClass="aspect-[16/10] w-full"
              className="scale-[1.06] origin-top-left"
              caption={BRAND_IMAGES.chaiBoiling.caption}
              showCaption
            />
          </div>
        </div>
      </section>

      {/* 6. Flagship Franchise Teaser — Prominent Conversion Band */}
      <section className="bg-[#102A20] text-[#F8F3E7] editorial-grain-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium tracking-wide text-[#E7B85E]">
                TeaBerg Franchise Opportunity
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl text-[#FFFDF7] leading-[1.1]">
                Great Chai. Greater Opportunities.
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-[#F8F3E7]/85 max-w-xl">
                Take the next step in your entrepreneurial journey. Discover what it means to build
                your own TeaBerg café — backed by a structured café concept, operational guidance,
                and a nationwide growth vision.
              </p>

              <div className="grid grid-cols-2 gap-6 py-4 border-y border-[#F8F3E7]/15">
                <div>
                  <p className="font-serif text-xl text-[#E7B85E]">Multi-Format Vision</p>
                  <p className="text-xs text-[#A7B5A1] mt-1">
                    Configurable Express, Café &amp; Signature formats
                  </p>
                </div>
                <div>
                  <p className="font-serif text-xl text-[#E7B85E]">End-to-End Guidance</p>
                  <p className="text-xs text-[#A7B5A1] mt-1">
                    Site evaluation, training &amp; launch assistance
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/franchise"
                  onClick={() =>
                    trackEvent('franchise_cta_click', { location: 'home_franchise_teaser' })
                  }
                  className="inline-flex items-center gap-2 px-7 py-4 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors whitespace-nowrap"
                >
                  <span>Explore Franchise Opportunities</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/franchise#apply"
                  onClick={() =>
                    trackEvent('franchise_cta_click', { location: 'home_franchise_apply' })
                  }
                  className="inline-flex items-center gap-2 px-6 py-4 text-sm font-semibold border border-[#F8F3E7]/35 text-[#FFFDF7] hover:border-[#E7B85E] hover:text-[#E7B85E] transition-colors whitespace-nowrap"
                >
                  <span>Submit Enquiry</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <SmartImage
                src={BRAND_IMAGES.storefront.src}
                alt={BRAND_IMAGES.storefront.alt}
                aspectClass="aspect-[16/11] lg:h-full w-full border border-[#E7B85E]/25"
                className="scale-[1.06] origin-top-left"
                caption={BRAND_IMAGES.storefront.caption}
                showCaption
                darkSurface
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Verified Outlet Finder */}
      <section className="py-20 lg:py-28 bg-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-sm font-medium text-[#4A5A50]">Visit TeaBerg</p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173B2D]">
                Find an Outlet Near You
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter outlets by city">
              {cities.map((city) => {
                const active = selectedCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#173B2D] text-[#FFFDF7]'
                        : 'border border-[#173B2D]/20 text-[#173B2D] hover:bg-[#173B2D]/5'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredOutlets.map((outlet) => (
              <article
                key={outlet.id}
                className="p-7 bg-[#F8F3E7] border border-[#173B2D]/12 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <p className="text-xs font-medium text-[#4A5A50]">
                    {outlet.city} · {outlet.state}
                  </p>
                  <h3 className="font-serif text-2xl text-[#173B2D]">{outlet.name}</h3>
                  <p className="text-sm leading-relaxed text-[#4A5A50] flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#173B2D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{outlet.address}</span>
                  </p>
                  <p className="text-sm text-[#1C2921] flex items-center gap-2 tabular-nums">
                    <Clock className="w-4 h-4 text-[#173B2D] shrink-0" aria-hidden="true" />
                    <span>{outlet.timings}</span>
                  </p>
                </div>

                <div className="pt-4 border-t border-[#173B2D]/12 flex items-center justify-between gap-4">
                  <a
                    href={outlet.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173B2D] hover:underline"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <Link
                    to="/outlets"
                    className="text-xs text-[#4A5A50] hover:text-[#173B2D]"
                  >
                    Outlet details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
