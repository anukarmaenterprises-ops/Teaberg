import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { BRAND_CONFIG, VERIFIED_OUTLETS } from '../config/brandData';
import { SEOHead } from '../components/SEOHead';
import { trackEvent } from '../utils/analytics';

export function OutletsPage() {
  const [selectedCity, setSelectedCity] = useState<string>('All Cities');

  const verifiedList = useMemo(
    () => VERIFIED_OUTLETS.filter((o) => o.verified),
    [],
  );

  const cities = useMemo(
    () => ['All Cities', ...Array.from(new Set(verifiedList.map((o) => o.city)))],
    [verifiedList],
  );

  const displayed = useMemo(
    () =>
      verifiedList.filter(
        (o) => selectedCity === 'All Cities' || o.city === selectedCity,
      ),
    [verifiedList, selectedCity],
  );

  return (
    <>
      <SEOHead
        title="Our Outlets — Find a TeaBerg Café Near You"
        description="Locate verified TeaBerg café outlets in Indore and Khargone, Madhya Pradesh with timings, addresses, and Google Maps directions."
        path="/outlets"
        schemaType="outlets"
      />

      <section className="bg-[#102A20] text-[#F8F3E7] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#E7B85E]">Verified Café Locations</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FFFDF7]">
            Our Outlets
          </h1>
          <p className="text-base sm:text-lg text-[#F8F3E7]/85 max-w-2xl leading-relaxed">
            Visit an operational TeaBerg café for freshly brewed chai, specialty coffee, and warm
            hospitality. Only verified outlets published on teaberg.in are listed below.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F8F3E7] editorial-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#173B2D]/15 pb-6">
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
                        : 'bg-[#FFFDF7] border border-[#173B2D]/20 text-[#173B2D] hover:bg-[#173B2D]/5'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-[#4A5A50] tabular-nums">
              Showing {displayed.length} verified {displayed.length === 1 ? 'outlet' : 'outlets'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayed.map((outlet) => (
              <article
                key={outlet.id}
                className="bg-[#FFFDF7] border border-[#173B2D]/15 p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#4A5A50]">
                      {outlet.city} · {outlet.state}
                    </p>
                    <h2 className="font-serif text-2xl text-[#173B2D]">{outlet.name}</h2>
                  </div>

                  <div className="space-y-3 text-sm text-[#4A5A50]">
                    <p className="flex items-start gap-2.5 leading-relaxed">
                      <MapPin className="w-4 h-4 text-[#173B2D] shrink-0 mt-1" aria-hidden="true" />
                      <span>{outlet.address}</span>
                    </p>
                    <p className="flex items-center gap-2.5 tabular-nums text-[#1C2921]">
                      <Clock className="w-4 h-4 text-[#173B2D] shrink-0" aria-hidden="true" />
                      <span>{outlet.timings}</span>
                    </p>
                    <a
                      href={BRAND_CONFIG.verifiedContact.phoneHref}
                      onClick={() => trackEvent('call_click', { location: 'outlets_card' })}
                      className="inline-flex items-center gap-2.5 tabular-nums text-[#1C2921] hover:text-[#173B2D]"
                    >
                      <Phone className="w-4 h-4 text-[#173B2D] shrink-0" aria-hidden="true" />
                      <span>{outlet.phone}</span>
                    </a>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#173B2D]/12">
                  <a
                    href={outlet.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] transition-colors"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Bring TeaBerg to Your City */}
          <div className="p-8 sm:p-12 bg-[#102A20] text-[#F8F3E7] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#E7B85E]">Nationwide Expansion</p>
              <h2 className="font-serif text-3xl text-[#FFFDF7]">
                Don&apos;t See TeaBerg in Your City Yet?
              </h2>
              <p className="text-sm sm:text-base text-[#A7B5A1]">
                Be the entrepreneur to introduce TeaBerg&apos;s café experience to your local
                neighbourhood. Submit a city enquiry with our Franchise Desk.
              </p>
            </div>
            <Link
              to="/franchise#territory"
              onClick={() => trackEvent('franchise_cta_click', { location: 'outlets_page' })}
              className="inline-flex items-center gap-2 px-7 py-4 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors whitespace-nowrap self-start lg:self-center"
            >
              <span>Enquire About Your City</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
