import { useEffect } from 'react';
import { BRAND_CONFIG, VERIFIED_OUTLETS } from '../config/brandData';

interface SEOHeadProps {
  title: string;
  description: string;
  path: string;
  schemaType?: 'home' | 'franchise' | 'menu' | 'outlets' | 'default';
  faqItems?: { question: string; answer: string }[];
}

function upsertMeta(selector: string, attrName: string, attrValue: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SEOHead({
  title,
  description,
  path,
  schemaType = 'default',
  faqItems,
}: SEOHeadProps) {
  useEffect(() => {
    document.title = title;

    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : BRAND_CONFIG.websiteUrl;
    const canonicalUrl = `${origin}${path}`;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    let canonicalLink = document.head.querySelector(
      'link[rel="canonical"]',
    ) as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const existingScript = document.getElementById('teaberg-jsonld');
    if (existingScript) {
      existingScript.remove();
    }

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        name: BRAND_CONFIG.brandName,
        url: BRAND_CONFIG.websiteUrl,
        telephone: BRAND_CONFIG.verifiedContact.phoneDisplay,
        email: BRAND_CONFIG.verifiedContact.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Near Monk Library, Sundaram Complex, Tower Square',
          addressLocality: 'Indore',
          addressRegion: 'Madhya Pradesh',
          addressCountry: 'IN',
        },
      },
    ];

    if (schemaType === 'home' || schemaType === 'outlets') {
      VERIFIED_OUTLETS.filter((o) => o.verified).forEach((outlet) => {
        graph.push({
          '@type': 'CafeOrCoffeeShop',
          name: outlet.name,
          servesCuisine: ['Indian Tea', 'Coffee', 'Café Snacks', 'Burgers', 'Sandwiches'],
          telephone: outlet.phone,
          address: {
            '@type': 'PostalAddress',
            streetAddress: outlet.address,
            addressLocality: outlet.city,
            addressRegion: outlet.state,
            addressCountry: 'IN',
          },
          url: canonicalUrl,
        });
      });
    }

    if (schemaType === 'franchise' && faqItems && faqItems.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    const script = document.createElement('script');
    script.id = 'teaberg-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
    document.head.appendChild(script);

    return () => {
      const s = document.getElementById('teaberg-jsonld');
      if (s) s.remove();
    };
  }, [title, description, path, schemaType, faqItems]);

  return null;
}
