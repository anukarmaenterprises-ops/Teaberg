import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { DesignShowcaseLightbox } from '../components/franchise/DesignShowcaseLightbox';
import { trackEvent } from '../utils/analytics';

export function GalleryPage() {
  return (
    <>
      <SEOHead
        title="Gallery — TeaBerg Café Design, Food & Hospitality Aesthetics"
        description="Explore TeaBerg's Forest Green café interior concepts, brewing counter architecture, handcrafted masala chai, burgers, and social café moments."
        path="/gallery"
      />

      <section className="bg-[#102A20] text-[#F8F3E7] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#E7B85E]">Visual Journal</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FFFDF7]">
            TeaBerg Gallery
          </h1>
          <p className="text-base sm:text-lg text-[#F8F3E7]/85 max-w-2xl leading-relaxed">
            A curated look into our Forest Green café identity, warm hospitality textures,
            handcrafted beverages, and culinary presentation.
          </p>
        </div>
      </section>

      <DesignShowcaseLightbox />

      <section className="py-16 bg-[#FFFDF7] border-t border-[#173B2D]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#173B2D]">
              Envision This Café Experience in Your City
            </h2>
            <p className="text-sm text-[#4A5A50]">
              Connect with our Franchise Team to discuss outlet formats and design guidelines.
            </p>
          </div>
          <Link
            to="/franchise"
            onClick={() => trackEvent('franchise_cta_click', { location: 'gallery_page' })}
            className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] transition-colors whitespace-nowrap self-start sm:self-center"
          >
            <span>Explore Franchise Opportunities</span>
            <ArrowUpRight className="w-4 h-4 text-[#E7B85E]" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
