import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { BRAND_IMAGES, type BrandImageAsset } from '../../config/brandData';
import { SmartImage } from '../SmartImage';

const SHOWCASE_ITEMS: (BrandImageAsset & { id: string; title: string })[] = [
  { id: 'sc-storefront', title: 'TeaBerg Evening Storefront', ...BRAND_IMAGES.storefront },
  { id: 'sc-chai-pour', title: 'Handcrafted Masala Chai Pour', ...BRAND_IMAGES.chai },
  { id: 'sc-staff', title: 'Counter Service & Hospitality', ...BRAND_IMAGES.staffService },
  { id: 'sc-customer', title: 'Savoring the TeaBerg Ritual', ...BRAND_IMAGES.customerEnjoying },
  { id: 'sc-boiling', title: 'Small-Batch Spiced Brewing', ...BRAND_IMAGES.chaiBoiling },
  { id: 'sc-milk', title: 'Rich Milk & Tea Infusion', ...BRAND_IMAGES.milkPouring },
  { id: 'sc-scoop', title: 'Measured Assam Leaf Blend', ...BRAND_IMAGES.teaScoopPan },
  { id: 'sc-macro', title: 'Aromatic Tea Granules', ...BRAND_IMAGES.teaGranulesMacro },
  { id: 'sc-counter', title: 'Forest Green Brewing Bar', ...BRAND_IMAGES.counter },
  { id: 'sc-food', title: 'Burgers, Coffee & Café Bites', ...BRAND_IMAGES.burgerCoffee },
  { id: 'sc-culture', title: 'Seating & Social Atmosphere', ...BRAND_IMAGES.lifestyle },
];

const CATEGORIES = [
  'All',
  'Storefront',
  'Service Counter',
  'Food & Chai',
  'Tea Craft',
  'Café Culture',
] as const;

export function DesignShowcaseLightbox() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visible =
    filter === 'All'
      ? SHOWCASE_ITEMS
      : SHOWCASE_ITEMS.filter((item) => item.category === filter);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i === null ? null : (i + 1) % visible.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, visible.length]);

  const currentItem = lightboxIdx !== null ? visible[lightboxIdx] : null;

  return (
    <section className="py-20 lg:py-28 bg-[#F8F3E7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-sm font-medium text-[#4A5A50]">Brand World &amp; Café Craft</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D]">
              Outlet &amp; Tea Craft Showcase
            </h2>
            <p className="text-sm sm:text-base text-[#4A5A50]">
              Step inside the TeaBerg experience — from our warmly lit storefront and welcoming
              service counter to every stage of our freshly simmered chai craft.
            </p>
          </div>
        </div>

        {/* Category Filter */}
        <div
          role="tablist"
          aria-label="Outlet design categories"
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 border-b border-[#173B2D]/15"
        >
          {CATEGORIES.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(cat);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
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

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              className="group text-left bg-[#FFFDF7] border border-[#173B2D]/12 overflow-hidden focus-visible:ring-2 focus-visible:ring-[#E7B85E]"
            >
              <div className="relative">
                <SmartImage
                  src={item.src}
                  alt={item.alt}
                  aspectClass="aspect-[4/3] w-full"
                  className="group-hover:scale-[1.03]"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-3 right-3 w-9 h-9 bg-[#102A20]/80 text-[#F8F3E7] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-4 h-4" />
                </span>
              </div>
              <div className="p-5 space-y-1">
                <p className="text-xs text-[#4A5A50]">
                  {item.category} · {item.isConceptualRender ? 'Design Direction' : 'TeaBerg Showcase'}
                </p>
                <h3 className="font-serif text-lg text-[#173B2D]">{item.title}</h3>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Accessible Lightbox */}
      {currentItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#102A20]/95 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={currentItem.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 w-11 h-11 bg-[#173B2D] text-[#F8F3E7] flex items-center justify-center hover:bg-[#E7B85E] hover:text-[#102A20] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          {visible.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx - 1 + visible.length) % visible.length)
                }
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#173B2D] text-[#F8F3E7] flex items-center justify-center hover:bg-[#E7B85E] hover:text-[#102A20] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % visible.length)}
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 bg-[#173B2D] text-[#F8F3E7] flex items-center justify-center hover:bg-[#E7B85E] hover:text-[#102A20] transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}

          <div className="max-w-4xl w-full space-y-4">
            <img
              src={currentItem.src}
              alt={currentItem.alt}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain mx-auto border border-[#E7B85E]/25"
            />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[#F8F3E7] px-1">
              <div>
                <h3 className="font-serif text-xl">{currentItem.title}</h3>
                <p className="text-xs text-[#A7B5A1]">{currentItem.caption}</p>
              </div>
              <span className="font-mono text-xs text-[#E7B85E] tabular-nums">
                {lightboxIdx + 1} / {visible.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
