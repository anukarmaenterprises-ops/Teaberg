import { type ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Mail, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brandData';
import { trackEvent } from '../utils/analytics';

interface LayoutProps {
  children: ReactNode;
}

const PRIMARY_NAV = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Our Story', to: '/about' },
  { label: 'Our Outlets', to: '/outlets' },
  { label: 'Franchise', to: '/franchise' },
  { label: 'Contact', to: '/contact' },
];

export function Layout({ children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const isFranchisePage = location.pathname === '/franchise';
  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    setMobileMenuOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash]);

  const whatsappUrl = BRAND_CONFIG.verifiedContact.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.verifiedContact.whatsappNumber}?text=${encodeURIComponent(
        'Hello TeaBerg Franchise Team, I would like to learn more about TeaBerg franchise opportunities.',
      )}`
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F3E7] text-[#1C2921] overflow-x-clip">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 h-16 md:h-20 bg-[#FFFDF7]/95 backdrop-blur-md border-b border-[#173B2D]/12">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-serif text-2xl md:text-[26px] font-semibold tracking-tight text-[#173B2D] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
            aria-label="TeaBerg Home"
          >
            TeaBerg
          </Link>

          {/* Zone 2: Primary Text Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#1C2921]/80"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#173B2D] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#173B2D]'
                      : 'hover:text-[#173B2D]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/franchise#apply"
              onClick={() =>
                trackEvent('franchise_cta_click', { location: 'header_cta' })
              }
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              <span>Own a Franchise</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#173B2D] hover:bg-[#173B2D]/5 transition-colors"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation-drawer"
            className="lg:hidden fixed inset-x-0 top-16 md:top-20 bottom-0 bg-[#102A20] text-[#F8F3E7] z-50 overflow-y-auto px-6 py-8 flex flex-col justify-between"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#F8F3E7]/10">
              {[...PRIMARY_NAV, { label: 'Gallery', to: '/gallery' }].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `py-4 font-serif text-2xl transition-colors ${
                      isActive ? 'text-[#E7B85E]' : 'text-[#F8F3E7] hover:text-[#E7B85E]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="pt-8 border-t border-[#F8F3E7]/15 space-y-4">
              <Link
                to="/franchise#apply"
                onClick={() =>
                  trackEvent('franchise_cta_click', { location: 'mobile_drawer' })
                }
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#E7B85E] text-[#102A20]"
              >
                <span>Own a TeaBerg Franchise</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <div className="flex flex-col gap-2 text-sm text-[#A7B5A1]">
                <a
                  href={BRAND_CONFIG.verifiedContact.phoneHref}
                  onClick={() => trackEvent('call_click', { location: 'mobile_drawer' })}
                  className="inline-flex items-center gap-2 hover:text-[#F8F3E7]"
                >
                  <Phone className="w-4 h-4 text-[#E7B85E]" aria-hidden="true" />
                  <span>{BRAND_CONFIG.verifiedContact.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${BRAND_CONFIG.verifiedContact.email}`}
                  className="inline-flex items-center gap-2 hover:text-[#F8F3E7]"
                >
                  <Mail className="w-4 h-4 text-[#E7B85E]" aria-hidden="true" />
                  <span>{BRAND_CONFIG.verifiedContact.email}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className={`flex-1 ${!isAdminPage ? 'pb-14 sm:pb-0' : ''}`}>{children}</main>

      {/* Footer */}
      {!isAdminPage && (
        <footer className="bg-[#102A20] text-[#F8F3E7] border-t border-[#E7B85E]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
              {/* Brand Column */}
              <div className="lg:col-span-4 space-y-5">
                <Link
                  to="/"
                  className="font-serif text-3xl font-semibold tracking-tight text-[#F8F3E7] inline-block"
                >
                  TeaBerg
                </Link>
                <p className="text-sm leading-relaxed text-[#A7B5A1] max-w-sm">
                  A modern Indian café brand bringing together freshly brewed chai, specialty
                  coffee, artisanal quick bites, and warm neighbourhood hospitality.
                </p>
                <p className="text-xs text-[#A7B5A1]/80 flex items-start gap-2 max-w-sm">
                  <MapPin className="w-4 h-4 text-[#E7B85E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{BRAND_CONFIG.verifiedContact.headquartersAddress}</span>
                </p>
              </div>

              {/* Explore Links */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-wider text-[#E7B85E]">
                  Explore
                </h3>
                <ul className="space-y-3 text-sm text-[#F8F3E7]/85">
                  <li>
                    <Link to="/" className="hover:text-[#E7B85E] transition-colors">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link to="/menu" className="hover:text-[#E7B85E] transition-colors">
                      Our Menu
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="hover:text-[#E7B85E] transition-colors">
                      About TeaBerg
                    </Link>
                  </li>
                  <li>
                    <Link to="/outlets" className="hover:text-[#E7B85E] transition-colors">
                      Our Outlets
                    </Link>
                  </li>
                  <li>
                    <Link to="/gallery" className="hover:text-[#E7B85E] transition-colors">
                      Gallery
                    </Link>
                  </li>
                  <li>
                    <Link to="/contact" className="hover:text-[#E7B85E] transition-colors">
                      Contact Us
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Franchise Desk */}
              <div className="lg:col-span-3 space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-wider text-[#E7B85E]">
                  Franchise Desk
                </h3>
                <ul className="space-y-3 text-sm text-[#F8F3E7]/85">
                  <li>
                    <Link to="/franchise" className="hover:text-[#E7B85E] transition-colors">
                      Franchise Overview
                    </Link>
                  </li>
                  <li>
                    <Link to="/franchise#models" className="hover:text-[#E7B85E] transition-colors">
                      Proposed Formats
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/franchise#calculator"
                      className="hover:text-[#E7B85E] transition-colors"
                    >
                      Business Potential Calculator
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/franchise#territory"
                      className="hover:text-[#E7B85E] transition-colors"
                    >
                      Territory Enquiry
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/franchise#apply"
                      onClick={() =>
                        trackEvent('franchise_cta_click', { location: 'footer_link' })
                      }
                      className="text-[#E7B85E] font-medium hover:underline"
                    >
                      Apply for a Franchise
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Direct Contact & Legal */}
              <div className="lg:col-span-3 space-y-4">
                <h3 className="font-sans text-xs font-semibold tracking-wider text-[#E7B85E]">
                  Connect Directly
                </h3>
                <div className="space-y-3 text-sm text-[#F8F3E7]/90">
                  <a
                    href={BRAND_CONFIG.verifiedContact.phoneHref}
                    onClick={() => trackEvent('call_click', { location: 'footer' })}
                    className="flex items-center gap-2.5 hover:text-[#E7B85E] transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#E7B85E] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {BRAND_CONFIG.verifiedContact.phoneDisplay}
                    </span>
                  </a>
                  <a
                    href={`mailto:${BRAND_CONFIG.verifiedContact.email}`}
                    className="flex items-center gap-2.5 hover:text-[#E7B85E] transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 text-[#E7B85E] shrink-0" aria-hidden="true" />
                    <span>{BRAND_CONFIG.verifiedContact.email}</span>
                  </a>
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('whatsapp_click', { location: 'footer' })}
                      className="inline-flex items-center gap-2.5 pt-1 text-[#E7B85E] hover:underline"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>WhatsApp Franchise Desk</span>
                    </a>
                  )}
                </div>

                <div className="pt-4 border-t border-[#F8F3E7]/10 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#A7B5A1]">
                  <Link to="/privacy-policy" className="hover:text-[#F8F3E7] transition-colors">
                    Privacy Policy
                  </Link>
                  <Link
                    to="/terms-and-conditions"
                    className="hover:text-[#F8F3E7] transition-colors"
                  >
                    Terms &amp; Conditions
                  </Link>
                  <Link to="/admin" className="hover:text-[#F8F3E7] transition-colors">
                    Lead Admin
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-14 pt-6 border-t border-[#F8F3E7]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A7B5A1]">
              <p>© {new Date().getFullYear()} TeaBerg Café. All rights reserved.</p>
              <p>
                Official reference:{' '}
                <a
                  href={BRAND_CONFIG.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F8F3E7]/85 hover:text-[#E7B85E] underline underline-offset-2"
                >
                  teaberg.in
                </a>
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* Desktop Sticky Franchise Enquiry Button (non-intrusive) */}
      {!isAdminPage && (
        <div className="hidden sm:flex fixed bottom-6 right-6 z-30 items-center gap-2">
          <Link
            to="/franchise#apply"
            onClick={() =>
              trackEvent('franchise_cta_click', { location: 'sticky_desktop_cta' })
            }
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#173B2D] text-[#F8F3E7] border border-[#E7B85E]/50 hover:bg-[#102A20] transition-colors shadow-lg"
          >
            <span>{isFranchisePage ? 'Apply for Franchise' : 'Franchise Enquiry'}</span>
            <ArrowUpRight className="w-4 h-4 text-[#E7B85E]" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Compact Mobile Sticky Franchise CTA (<= 52px height, respecting 15% mobile sticky cap) */}
      {!isAdminPage && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 h-[52px] bg-[#102A20] border-t border-[#E7B85E]/30 px-3 flex items-center justify-between gap-2">
          <a
            href={BRAND_CONFIG.verifiedContact.phoneHref}
            onClick={() => trackEvent('call_click', { location: 'mobile_sticky_bar' })}
            className="inline-flex items-center justify-center gap-1.5 px-3 h-9 text-xs font-medium text-[#F8F3E7] border border-[#F8F3E7]/25 whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-[#E7B85E]" aria-hidden="true" />
            <span>Call Desk</span>
          </a>
          <Link
            to="/franchise#apply"
            onClick={() =>
              trackEvent('franchise_cta_click', { location: 'mobile_sticky_bar' })
            }
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-semibold bg-[#E7B85E] text-[#102A20] whitespace-nowrap"
          >
            <span>Own a TeaBerg Franchise</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
