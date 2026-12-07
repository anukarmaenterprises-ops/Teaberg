import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, MapPin, Search, X } from 'lucide-react';
import {
  BRAND_CONFIG,
  BRAND_IMAGES,
  MENU_CATEGORIES,
  MENU_ITEMS,
  type MenuCategoryFilter,
} from '../config/brandData';
import { SEOHead } from '../components/SEOHead';
import { SmartImage } from '../components/SmartImage';

export function MenuPage() {
  const [category, setCategory] = useState<MenuCategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const hasExternalOrdering =
    Boolean(BRAND_CONFIG.orderingLinks.swiggy) || Boolean(BRAND_CONFIG.orderingLinks.zomato);

  return (
    <>
      <SEOHead
        title="Our Menu — Signature Chai, Coffee, Burgers & Snacks | TeaBerg"
        description="Explore the TeaBerg café menu featuring freshly brewed Masala Chai, South Indian Filter Coffee, burgers, sandwiches, bun maska, shakes, and coolers."
        path="/menu"
        schemaType="menu"
      />

      {/* Editorial Header */}
      <section className="bg-[#102A20] text-[#F8F3E7] py-16 sm:py-24 border-b border-[#E7B85E]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm font-medium text-[#E7B85E]">All-Day Café Kitchen &amp; Tea Bar</p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FFFDF7] leading-tight">
              Our Menu
            </h1>
            <p className="text-base sm:text-lg text-[#F8F3E7]/85 leading-relaxed">
              From freshly brewed ginger and masala chai to filter coffee, bun maska, burgers,
              grilled sandwiches, and chilled coolers — crafted for every hour of the day.
            </p>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="py-12 lg:py-20 bg-[#F8F3E7] editorial-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#173B2D]/15 pb-6">
            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Menu categories"
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {MENU_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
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

            {/* Product Search */}
            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="w-4 h-4 text-[#4A5A50] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search TeaBerg menu"
                placeholder="Search chai, coffee, burgers..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#FFFDF7] border border-[#173B2D]/20 text-[#1C2921] focus:border-[#173B2D] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5A50] hover:text-[#173B2D]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Menu Notice */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#4A5A50]">
            <p>
              Showing <span className="font-semibold text-[#173B2D] tabular-nums">{filteredItems.length}</span>{' '}
              menu {filteredItems.length === 1 ? 'selection' : 'selections'}. Menu pricing and
              seasonal availability may vary by outlet.
            </p>
            {hasExternalOrdering ? (
              <div className="flex items-center gap-4">
                {BRAND_CONFIG.orderingLinks.swiggy && (
                  <a
                    href={BRAND_CONFIG.orderingLinks.swiggy}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#173B2D] underline"
                  >
                    <span>Order on Swiggy</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
                {BRAND_CONFIG.orderingLinks.zomato && (
                  <a
                    href={BRAND_CONFIG.orderingLinks.zomato}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#173B2D] underline"
                  >
                    <span>Order on Zomato</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : (
              <Link
                to="/outlets"
                className="inline-flex items-center gap-1.5 font-semibold text-[#173B2D] hover:underline whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Visit an Outlet for Fresh In-Store Service</span>
              </Link>
            )}
          </div>

          {/* Menu Grid */}
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center bg-[#FFFDF7] border border-[#173B2D]/12 space-y-3">
              <p className="font-serif text-2xl text-[#173B2D]">No matching items found</p>
              <p className="text-sm text-[#4A5A50]">
                Try a different keyword or browse all menu categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 text-xs font-semibold bg-[#173B2D] text-[#FFFDF7]"
              >
                Reset Menu Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredItems.map((item) => {
                const img = BRAND_IMAGES[item.imageKey];
                return (
                  <article
                    key={item.id}
                    className="bg-[#FFFDF7] border border-[#173B2D]/12 flex flex-col justify-between"
                  >
                    <div>
                      <SmartImage
                        src={img.src}
                        alt={item.name}
                        aspectClass="aspect-[4/3] w-full"
                      />
                      <div className="p-6 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#4A5A50]">
                          <div className="flex items-center gap-2">
                            <span>{item.category}</span>
                            {item.dietary && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-medium text-[#173B2D]">
                                  <span
                                    aria-hidden="true"
                                    className="w-2.5 h-2.5 border border-[#173B2D] inline-flex items-center justify-center"
                                  >
                                    <span className="w-1.5 h-1.5 bg-[#173B2D] rounded-full" />
                                  </span>
                                  {item.dietary}
                                </span>
                              </>
                            )}
                          </div>
                          {item.verifiedBestseller && (
                            <span className="font-semibold text-[#173B2D]">House Favourite</span>
                          )}
                        </div>
                        <h2 className="font-serif text-xl text-[#173B2D]">{item.name}</h2>
                        <p className="text-sm leading-relaxed text-[#4A5A50]">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-[#173B2D]/10 flex items-center justify-between gap-3 text-xs">
                      <span className="font-semibold text-[#173B2D] tabular-nums">
                        {item.priceInr !== null ? `₹${item.priceInr}` : 'In-store pricing'}
                      </span>
                      {item.allergens && (
                        <span className="text-[#4A5A50] text-right">{item.allergens}</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Franchise CTA strip */}
          <div className="p-8 sm:p-10 bg-[#102A20] text-[#F8F3E7] flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-medium text-[#E7B85E]">Bring These Flavours to Your City</p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#FFFDF7]">
                Interested in Operating a TeaBerg Café?
              </h2>
              <p className="text-sm text-[#A7B5A1]">
                Explore our multi-daypart café menu architecture and franchise support ecosystem.
              </p>
            </div>
            <Link
              to="/franchise"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors whitespace-nowrap self-start md:self-center"
            >
              <span>Explore Franchise</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
