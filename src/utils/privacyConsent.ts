export const PRIVACY_CONSENT_KEY = 'unovitta-privacy-consent-v1';

export interface PrivacyConsent {
  marketing: boolean;
  updatedAt: string;
}

let currentConsent: PrivacyConsent | null | undefined;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    gtag_report_conversion_whatsapp?: (url?: string) => boolean;
    gtag_report_conversion_contact?: (url?: string) => boolean;
  }
}

export function readPrivacyConsent(): PrivacyConsent | null {
  if (typeof window === 'undefined') return null;
  if (currentConsent !== undefined) return currentConsent;
  try {
    const stored = window.localStorage.getItem(PRIVACY_CONSENT_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as Partial<PrivacyConsent>;
    if (typeof parsed.marketing !== 'boolean') return null;
    return { marketing: parsed.marketing, updatedAt: parsed.updatedAt ?? '' };
  } catch {
    return null;
  }
}

function clearMarketingCookies(): void {
  const names = document.cookie.split(';').map((part) => part.trim().split('=')[0]);
  const knownMarketingCookies = names.filter((name) => name.startsWith('_gcl_') || name.startsWith('_gac_') || name === '_ga' || name.startsWith('_ga_') || name === '_gid');
  knownMarketingCookies.forEach((name) => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    const hostname = window.location.hostname;
    const domains = [hostname, ...(hostname.endsWith('.unovitta.com.br') ? ['unovitta.com.br'] : [])];
    domains.forEach(domain => {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}; SameSite=Lax`;
    });
  });
}

function enableGoogleAds(announcePageView = false): void {
  if (typeof window === 'undefined') return;

  window.dataLayer = window.dataLayer ?? [];
  window.gtag = window.gtag ?? function (...args: unknown[]) {
    window.dataLayer?.push(args);
  };

  window.gtag('consent', 'update', {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'granted',
    analytics_storage: 'granted',
  });

  window.gtag_report_conversion_whatsapp = () => {
    window.gtag?.('event', 'conversion', {
      send_to: 'AW-962820594/_qA-CK2N8aIaEPLzjcsD',
      value: 1.0,
      currency: 'BRL',
    });
    return false;
  };

  window.gtag_report_conversion_contact = (url?: string) => {
    window.gtag?.('event', 'conversion', {
      send_to: 'AW-962820594/0EUkCN3XqcQaEPLzjcsD',
      value: 1.0,
      currency: 'BRL',
      event_callback: () => {
        if (url) window.location.assign(url);
      },
    });
    return false;
  };

  const announce = () => {
    if (announcePageView) window.gtag?.('event', 'page_view', { page_title: document.title, page_location: window.location.href });
  };
  if (document.getElementById('google-ads-tag')) {
    announce();
    return;
  }
  window.gtag('js', new Date());
  window.gtag('config', 'AW-962820594');

  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  const manager = document.createElement('script');
  manager.id = 'google-tag-manager';
  manager.async = true;
  manager.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NFJQ9KNC';
  document.head.appendChild(manager);

  // Load third-party tags only after an explicit, persisted choice.
  if (!document.getElementById('google-ads-tag')) {
    const script = document.createElement('script');
    script.id = 'google-ads-tag';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=AW-962820594';
    document.head.appendChild(script);
  }
  window.gtag('config', import.meta.env.VITE_GA4_MEASUREMENT_ID?.trim() || 'G-R46VM95LRK', { send_page_view: false });
  announce();
}

export function savePrivacyConsent(marketing: boolean): void {
  const consent: PrivacyConsent = { marketing, updatedAt: new Date().toISOString() };
  currentConsent = consent;
  try {
    window.localStorage.setItem(PRIVACY_CONSENT_KEY, JSON.stringify(consent));
  } catch {
    // The current selection still applies to this page view if storage is unavailable.
  }

  if (marketing) {
    enableGoogleAds(true);
    return;
  }

  window.gtag?.('consent', 'update', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  window.gtag_report_conversion_whatsapp = undefined;
  window.gtag_report_conversion_contact = undefined;
  clearMarketingCookies();
}

export function applySavedPrivacyConsent(): void {
  if (readPrivacyConsent()?.marketing === true) enableGoogleAds();
  else {
    window.gtag?.('consent', 'update', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied',
    });
    clearMarketingCookies();
  }
}
