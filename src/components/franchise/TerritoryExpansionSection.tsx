import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, MapPin } from 'lucide-react';
import { INDIAN_STATES_AND_UTS } from '../../config/brandData';
import { trackEvent } from '../../utils/analytics';

interface RegionZone {
  id: string;
  label: string;
  states: string[];
  cx: number;
  cy: number;
  path: string;
}

const INDIA_ZONES: RegionZone[] = [
  {
    id: 'north',
    label: 'North India',
    states: ['Delhi (NCT)', 'Punjab', 'Haryana', 'Uttar Pradesh', 'Uttarakhand', 'Himachal Pradesh', 'Chandigarh', 'Jammu & Kashmir', 'Rajasthan'],
    cx: 162,
    cy: 112,
    path: 'M120,42 L185,36 L218,86 L205,150 L142,155 L112,115 Z',
  },
  {
    id: 'west',
    label: 'West India',
    states: ['Maharashtra', 'Gujarat', 'Goa', 'Rajasthan'],
    cx: 108,
    cy: 215,
    path: 'M68,176 L142,155 L146,245 L108,284 L74,238 Z',
  },
  {
    id: 'central',
    label: 'Central India (Active Presence)',
    states: ['Madhya Pradesh', 'Chhattisgarh'],
    cx: 176,
    cy: 205,
    path: 'M142,155 L228,158 L226,238 L146,245 Z',
  },
  {
    id: 'east',
    label: 'East India',
    states: ['West Bengal', 'Bihar', 'Jharkhand', 'Odisha'],
    cx: 264,
    cy: 196,
    path: 'M228,158 L298,154 L304,228 L226,238 Z',
  },
  {
    id: 'northeast',
    label: 'North-East India',
    states: ['Assam', 'Meghalaya', 'Sikkim', 'Tripura', 'Arunachal Pradesh', 'Manipur', 'Nagaland', 'Mizoram'],
    cx: 344,
    cy: 158,
    path: 'M298,140 L376,122 L386,184 L322,198 L300,174 Z',
  },
  {
    id: 'south',
    label: 'South India',
    states: ['Karnataka', 'Telangana', 'Andhra Pradesh', 'Tamil Nadu', 'Kerala', 'Puducherry'],
    cx: 172,
    cy: 325,
    path: 'M108,284 L146,245 L226,238 L228,308 L184,394 L148,390 L114,328 Z',
  },
];

export function TerritoryExpansionSection() {
  const [selectedZone, setSelectedZone] = useState<string>('central');
  const [stateVal, setStateVal] = useState('Madhya Pradesh');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [proposedLocation, setProposedLocation] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const activeZoneObj = INDIA_ZONES.find((z) => z.id === selectedZone) || INDIA_ZONES[2];

  function handleSelectZone(zone: RegionZone) {
    setSelectedZone(zone.id);
    setStateVal(zone.states[0]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!stateVal || !city.trim()) {
      setError('Please select a state and enter your target city.');
      return;
    }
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
    if (!consentGiven) {
      setError('Please confirm your consent to be contacted by the TeaBerg team.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads/territory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          state: stateVal,
          city: city.trim(),
          locality: locality.trim(),
          proposedLocation: proposedLocation.trim(),
          consentGiven,
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { referenceCode?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit territory enquiry.');
      }
      setReferenceCode(data.referenceCode || 'TB-CITY');
      trackEvent('territory_enquiry', { state: stateVal });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit enquiry. Please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="territory" className="py-20 lg:py-28 bg-[#FFFDF7] border-t border-[#173B2D]/10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3 mb-14">
          <p className="text-sm font-medium text-[#4A5A50]">Pan-India Expansion</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#173B2D] leading-tight">
            Territory &amp; City Enquiries
          </h2>
          <p className="text-base leading-relaxed text-[#4A5A50]">
            TeaBerg welcomes franchise conversations from entrepreneurs across India. Select a
            region below or specify your target city and locality to initiate a territory
            discussion directly with our franchise team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Interactive India Regional Selector */}
          <div className="lg:col-span-6 bg-[#102A20] text-[#F8F3E7] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#F8F3E7]/15 pb-4">
              <div>
                <p className="text-xs text-[#E7B85E] font-medium">Interactive Region Map</p>
                <h3 className="font-serif text-xl text-[#FFFDF7] mt-0.5">
                  {activeZoneObj.label}
                </h3>
              </div>
              <span className="text-xs text-[#A7B5A1]">Select a region</span>
            </div>

            <div className="relative flex justify-center py-2">
              <svg
                viewBox="0 0 430 430"
                className="w-full max-w-[360px] h-auto"
                role="img"
                aria-label="Stylized regional expansion map of India"
              >
                {INDIA_ZONES.map((zone) => {
                  const isSelected = zone.id === selectedZone;
                  return (
                    <g
                      key={zone.id}
                      onClick={() => handleSelectZone(zone)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectZone(zone);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Select ${zone.label}`}
                      className="cursor-pointer focus:outline-none"
                    >
                      <path
                        d={zone.path}
                        fill={isSelected ? '#E7B85E' : '#173B2D'}
                        stroke="#F8F3E7"
                        strokeOpacity={isSelected ? 0.95 : 0.35}
                        strokeWidth={isSelected ? 1.8 : 1.1}
                        className="transition-colors duration-200 hover:fill-[#245944]"
                      />
                      <text
                        x={zone.cx}
                        y={zone.cy}
                        textAnchor="middle"
                        className="text-[10px] font-sans font-semibold pointer-events-none select-none"
                        fill={isSelected ? '#102A20' : '#F8F3E7'}
                      >
                        {zone.id === 'central'
                          ? 'Central'
                          : zone.id === 'northeast'
                            ? 'NE'
                            : zone.label.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}
                {/* Verified HQ marker (Indore, MP) */}
                <circle cx="158" cy="206" r="4" fill="#FFFDF7" stroke="#102A20" strokeWidth="1.5" />
              </svg>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#F8F3E7]/15">
              <p className="text-xs text-[#A7B5A1]">
                Quick-select a state in {activeZoneObj.label}:
              </p>
              <div className="flex flex-wrap gap-2">
                {activeZoneObj.states.map((st) => {
                  const active = stateVal === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStateVal(st)}
                      className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#E7B85E] text-[#102A20]'
                          : 'border border-[#F8F3E7]/20 text-[#F8F3E7]/85 hover:border-[#E7B85E]'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#A7B5A1]/85 pt-2 flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#E7B85E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Verified operational outlets currently listed in Indore &amp; Khargone, Madhya
                  Pradesh. Territory feasibility for any city is confirmed directly by the
                  Franchise Team upon enquiry.
                </span>
              </p>
            </div>
          </div>

          {/* Accessible Territory Enquiry Form */}
          <div className="lg:col-span-6 bg-[#F8F3E7] border border-[#173B2D]/15 p-6 sm:p-8">
            {referenceCode ? (
              <div className="py-8 space-y-5">
                <div className="w-12 h-12 bg-[#173B2D] text-[#E7B85E] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#4A5A50]">
                    Territory Enquiry Registered · Ref {referenceCode}
                  </p>
                  <h3 className="font-serif text-2xl text-[#173B2D]">
                    Thank You for Enquiring About {city}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4A5A50]">
                    Our Franchise Desk has recorded your territory enquiry for {city}, {stateVal}.
                    A representative will review catchment details and reach out shortly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReferenceCode(null);
                    setCity('');
                    setLocality('');
                    setProposedLocation('');
                  }}
                  className="px-5 py-2.5 text-xs font-semibold border border-[#173B2D] text-[#173B2D] hover:bg-[#173B2D] hover:text-white transition-colors"
                >
                  Enquire About Another City
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="space-y-1 pb-2">
                  <h3 className="font-serif text-2xl text-[#173B2D]">Enquire About Your City</h3>
                  <p className="text-xs text-[#4A5A50]">
                    Share your preferred location to check current expansion scope with our team.
                  </p>
                </div>

                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="territory-website">Website</label>
                  <input
                    id="territory-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="territory-state"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      State / Union Territory *
                    </label>
                    <select
                      id="territory-state"
                      value={stateVal}
                      onChange={(e) => setStateVal(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 text-[#1C2921] focus:border-[#173B2D] focus:outline-none"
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
                      htmlFor="territory-city"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      City *
                    </label>
                    <input
                      id="territory-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Bhopal, Pune, Jaipur"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="territory-locality"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Preferred Locality
                    </label>
                    <input
                      id="territory-locality"
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="e.g., Vijay Nagar, FC Road"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="territory-proposed"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Proposed Outlet Location (Optional)
                    </label>
                    <input
                      id="territory-proposed"
                      type="text"
                      value={proposedLocation}
                      onChange={(e) => setProposedLocation(e.target.value)}
                      placeholder="High street, college hub, mall..."
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#173B2D]/12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="territory-name"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="territory-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="territory-phone"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="territory-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="territory-email"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="territory-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#4A5A50] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={consentGiven}
                    onChange={(e) => setConsentGiven(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#173B2D]"
                  />
                  <span>
                    I agree to be contacted regarding my territory enquiry as described in the{' '}
                    <Link to="/privacy-policy" className="underline text-[#173B2D]">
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
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#173B2D] text-[#FFFDF7] text-sm font-semibold hover:bg-[#102A20] disabled:opacity-60 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Submitting Territory Enquiry...</span>
                    </>
                  ) : (
                    <span>Enquire About Your City</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
