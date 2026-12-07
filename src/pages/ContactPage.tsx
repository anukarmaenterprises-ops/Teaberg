import { type FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND_CONFIG } from '../config/brandData';
import { SEOHead } from '../components/SEOHead';
import { trackEvent } from '../utils/analytics';

export function ContactPage() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [subject, setSubject] = useState('General Café Enquiry');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const whatsappUrl = BRAND_CONFIG.verifiedContact.whatsappNumber
    ? `https://wa.me/${BRAND_CONFIG.verifiedContact.whatsappNumber}`
    : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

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
    if (message.trim().length < 5) {
      setError('Please include a brief message so we can assist you.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/leads/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          subject,
          message: message.trim(),
          website: honeypot,
        }),
      });
      const data = (await res.json()) as { referenceCode?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Unable to send message right now.');
      }
      setReferenceCode(data.referenceCode || 'TB-MSG');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message. Please retry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SEOHead
        title="Contact Us — TeaBerg Café & Franchise Desk"
        description="Get in touch with TeaBerg Café for guest inquiries, feedback, or franchise discussions. Call +91 79875 70840 or email teabergofficial@gmail.com."
        path="/contact"
      />

      <section className="bg-[#102A20] text-[#F8F3E7] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-sm font-medium text-[#E7B85E]">Get in Touch</p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FFFDF7]">
            Contact TeaBerg
          </h1>
          <p className="text-base sm:text-lg text-[#F8F3E7]/85 max-w-2xl leading-relaxed">
            Whether you have a question about our outlets, want to share feedback, or are ready to
            discuss opening a TeaBerg franchise, our team is here to help.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#F8F3E7] editorial-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Verified Contact Details */}
            <div className="lg:col-span-5 space-y-8">
              <div className="bg-[#FFFDF7] border border-[#173B2D]/15 p-7 sm:p-8 space-y-6">
                <h2 className="font-serif text-2xl text-[#173B2D]">Official Contact Desk</h2>

                <div className="space-y-4 text-sm text-[#4A5A50]">
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#173B2D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-[#4A5A50]">Phone / Franchise Helpline</p>
                      <a
                        href={BRAND_CONFIG.verifiedContact.phoneHref}
                        onClick={() => trackEvent('call_click', { location: 'contact_page' })}
                        className="font-semibold text-[#173B2D] text-base tabular-nums hover:underline"
                      >
                        {BRAND_CONFIG.verifiedContact.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#173B2D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-[#4A5A50]">Email Support</p>
                      <a
                        href={`mailto:${BRAND_CONFIG.verifiedContact.email}`}
                        className="font-semibold text-[#173B2D] hover:underline break-all"
                      >
                        {BRAND_CONFIG.verifiedContact.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#173B2D] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-[#4A5A50]">Official Address</p>
                      <p className="text-[#1C2921] leading-relaxed">
                        {BRAND_CONFIG.verifiedContact.headquartersAddress}
                      </p>
                    </div>
                  </div>
                </div>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { location: 'contact_page' })}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold border border-[#173B2D] text-[#173B2D] hover:bg-[#173B2D] hover:text-[#FFFDF7] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                )}
              </div>

              {/* Dedicated Franchise Fast Track */}
              <div className="bg-[#102A20] text-[#F8F3E7] p-7 sm:p-8 space-y-4">
                <p className="text-xs font-medium text-[#E7B85E]">Looking for a Franchise?</p>
                <h3 className="font-serif text-2xl text-[#FFFDF7]">
                  Use Our Dedicated Franchise Application
                </h3>
                <p className="text-sm text-[#A7B5A1] leading-relaxed">
                  For faster evaluation of your target city, property details, and format
                  preferences, submit directly via our structured Franchise Application.
                </p>
                <Link
                  to="/franchise#apply"
                  onClick={() => trackEvent('franchise_cta_click', { location: 'contact_sidebar' })}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#E7B85E] text-[#102A20] hover:bg-[#D9A748] transition-colors"
                >
                  <span>Go to Franchise Application</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7 bg-[#FFFDF7] border border-[#173B2D]/15 p-7 sm:p-10">
              {referenceCode ? (
                <div className="py-10 space-y-5">
                  <div className="w-12 h-12 bg-[#173B2D] text-[#E7B85E] flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <p className="font-mono text-xs text-[#4A5A50]">
                      Message Recorded · Ref {referenceCode}
                    </p>
                    <h2 className="font-serif text-3xl text-[#173B2D]">Thank You for Reaching Out</h2>
                    <p className="text-sm text-[#4A5A50] leading-relaxed">
                      We have received your message and our team will respond shortly.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setReferenceCode(null);
                      setMessage('');
                    }}
                    className="px-5 py-2.5 text-xs font-semibold border border-[#173B2D] text-[#173B2D]"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div className="space-y-1">
                    <h2 className="font-serif text-3xl text-[#173B2D]">Send Us a Message</h2>
                    <p className="text-sm text-[#4A5A50]">
                      Have a café question, event request, or partnership query? Write to us below.
                    </p>
                  </div>

                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#1C2921] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-medium text-[#1C2921] mb-1.5"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#1C2921] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-city"
                        className="block text-xs font-medium text-[#1C2921] mb-1.5"
                      >
                        City
                      </label>
                      <input
                        id="contact-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Your city"
                        className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Enquiry Topic
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    >
                      <option value="General Café Enquiry">General Café Enquiry</option>
                      <option value="Franchise Partnership">Franchise Partnership</option>
                      <option value="Outlet Feedback">Outlet Feedback</option>
                      <option value="Vendor / Supplier Inquiry">Vendor / Supplier Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#1C2921] mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help you?"
                      className="w-full px-4 py-3 text-sm bg-white border border-[#173B2D]/20 focus:border-[#173B2D] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs text-red-800 bg-red-50 border border-red-200 px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-semibold bg-[#173B2D] text-[#FFFDF7] hover:bg-[#102A20] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <span>Send Message</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
