/**
 * Analytics & Conversion Event Tracker (GA4 & GTM Ready).
 * Strictly strips personal lead information (PII) from event payloads.
 */

export type ConversionEventName =
  | 'franchise_cta_click'
  | 'franchise_form_start'
  | 'franchise_form_step_complete'
  | 'franchise_form_submit'
  | 'brochure_request'
  | 'brochure_download'
  | 'investment_calculator_use'
  | 'territory_enquiry'
  | 'whatsapp_click'
  | 'call_click';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

const DISALLOWED_PII_KEYS = new Set([
  'name',
  'fullName',
  'email',
  'phone',
  'mobile',
  'address',
  'message',
  'notes',
]);

function sanitizeParams(
  params?: Record<string, string | number | boolean | undefined>,
): Record<string, string | number | boolean> {
  if (!params) return {};
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (DISALLOWED_PII_KEYS.has(key)) continue;
    clean[key] = value;
  }
  return clean;
}

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
  const gtmId = import.meta.env.VITE_GTM_ID as string | undefined;

  if (gaId && gaId.trim()) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId.trim())}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args as unknown as Record<string, unknown>);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId.trim(), { anonymize_ip: true });
  }

  if (gtmId && gtmId.trim()) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      'gtm.start': new Date().getTime(),
      event: 'gtm.js',
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId.trim())}`;
    document.head.appendChild(script);
  }
}

export function trackEvent(
  eventName: ConversionEventName,
  params?: Record<string, string | number | boolean | undefined>,
): void {
  if (typeof window === 'undefined') return;
  const safeParams = sanitizeParams(params);

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, safeParams);
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({
      event: eventName,
      ...safeParams,
    });
  }
}
