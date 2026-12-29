export interface CookieConsent {
  essential: true;
  analytics: boolean;
  decidedAt: string;
}

const CONSENT_KEY = 'groomer_cookie_consent_v1';

export const getCookieConsent = (): CookieConsent | null => {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsent;
    if (typeof parsed.analytics === 'boolean') return parsed;
    return null;
  } catch {
    return null;
  }
};

export const setCookieConsent = (analytics: boolean): CookieConsent => {
  const consent: CookieConsent = {
    essential: true,
    analytics,
    decidedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {
    // Ignore storage issues
  }
  if (analytics) {
    initAnalyticsIfConfigured();
  }
  return consent;
};

let initialized = false;

/**
 * Loads privacy-conscious Plausible or GA4 ONLY after explicit user consent
 * AND only when environment variables are provided at build time.
 */
export const initAnalyticsIfConfigured = (): void => {
  if (initialized) return;
  const consent = getCookieConsent();
  if (!consent?.analytics) return;

  const plausibleDomain = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;
  const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

  if (plausibleDomain && !document.querySelector('script[data-domain]')) {
    const script = document.createElement('script');
    script.defer = true;
    script.setAttribute('data-domain', plausibleDomain);
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
    initialized = true;
  } else if (gaId && !document.querySelector('script[data-ga-loader]')) {
    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-ga-loader', 'true');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    w.gtag = (...args: unknown[]) => {
      w.dataLayer?.push(args);
    };
    w.gtag('js', new Date());
    w.gtag('config', gaId, { anonymize_ip: true });
    initialized = true;
  }
};

export const trackPageView = (path: string): void => {
  const consent = getCookieConsent();
  if (!consent?.analytics) return;
  const w = window as unknown as {
    plausible?: (event: string, opts?: Record<string, unknown>) => void;
    gtag?: (...args: unknown[]) => void;
  };
  if (typeof w.plausible === 'function') {
    w.plausible('pageview', { u: window.location.origin + path });
  }
  if (typeof w.gtag === 'function') {
    w.gtag('event', 'page_view', { page_path: path });
  }
};

export const trackEvent = (name: string, props?: Record<string, string | number>): void => {
  const consent = getCookieConsent();
  if (!consent?.analytics) return;
  const w = window as unknown as {
    plausible?: (event: string, opts?: Record<string, unknown>) => void;
    gtag?: (...args: unknown[]) => void;
  };
  if (typeof w.plausible === 'function') {
    w.plausible(name, props ? { props } : undefined);
  }
  if (typeof w.gtag === 'function') {
    w.gtag('event', name, props);
  }
};
