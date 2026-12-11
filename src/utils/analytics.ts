/**
 * IT SUPPORT - Google Tag Manager (GTM) & Google Analytics 4 (GA4) Integration
 * Safe, privacy-preserving tracking configured via:
 * - GTM Container ID: GTM-N8XQFGK3 (installed via index.html)
 * - Optional Direct GA4: VITE_GA_MEASUREMENT_ID (e.g. G-XXXXXXXXXX)
 *
 * Respects Do Not Track (DNT), avoids sending PII, and prevents duplicate page views or events.
 */

export const GTM_CONTAINER_ID = 'GTM-N8XQFGK3';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>;
    gtag?: (...args: unknown[]) => void;
    google_tag_manager?: Record<string, unknown>;
  }
}

let isInitialized = false;
let lastTrackedPageKey: string | null = null;

export const CANONICAL_PRODUCTION_HOST = 'it-support-engg.vercel.app';

function getNavigator(): Partial<Navigator> | undefined {
  if (typeof window !== 'undefined' && (window as unknown as { navigator?: Partial<Navigator> }).navigator) {
    return (window as unknown as { navigator?: Partial<Navigator> }).navigator;
  }
  return typeof navigator !== 'undefined' ? navigator : undefined;
}

/**
 * Checks whether user has enabled Do-Not-Track in their browser.
 */
export function isDoNotTrackEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = getNavigator();
  return (
    nav?.doNotTrack === '1' ||
    (window as unknown as { doNotTrack?: string }).doNotTrack === '1'
  );
}

/**
 * Filters out automated browsers, headless lighthouse/crawlers, localhost,
 * and non-canonical Vercel preview domains to preserve GA4 reporting hygiene.
 */
export function isAnalyticsAllowedEnvironment(): boolean {
  if (typeof window === 'undefined' || isDoNotTrackEnabled()) return false;

  const nav = getNavigator();
  if (nav?.webdriver) return false;

  const ua = typeof nav?.userAgent === 'string' ? nav.userAgent : '';
  if (/HeadlessChrome|Lighthouse|PTST|Googlebot|Bingbot|Slurp|DuckDuckBot/i.test(ua)) {
    return false;
  }

  let host = typeof window.location?.hostname === 'string' ? window.location.hostname.toLowerCase() : '';
  if (!host && typeof window.location?.href === 'string') {
    try {
      host = new URL(window.location.href).hostname.toLowerCase();
    } catch {
      host = '';
    }
  }

  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local')
  ) {
    return false;
  }

  // Block temporary Vercel preview deployments while allowing the canonical production host
  if (host.endsWith('.vercel.app') && host !== CANONICAL_PRODUCTION_HOST) {
    return false;
  }

  return true;
}

function scrubUrlParams(searchParams: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams();
  for (const [key, val] of searchParams.entries()) {
    const lowerKey = key.toLowerCase();
    // Strip free-text search queries or personal identifiers before sending to analytics
    if (lowerKey === 'q' || lowerKey === 'query' || lowerKey === 'email' || lowerKey === 'phone') {
      continue;
    }
    if (/@/.test(val)) {
      next.set(key, '[REDACTED_EMAIL]');
    } else if (/\b\d{10,15}\b/.test(val.replace(/[\s\-\(\)\+]/g, ''))) {
      next.set(key, '[REDACTED_PHONE]');
    } else {
      next.set(key, val);
    }
  }
  return next;
}

/**
 * Strips free-text search strings (?q=) and any email/phone patterns from tracked paths.
 */
export function sanitizeTrackedPath(rawPath: string): string {
  const cleaned = (rawPath || '/').trim();
  const qIndex = cleaned.indexOf('?');
  if (qIndex === -1) return cleaned;

  const basePath = cleaned.slice(0, qIndex) || '/';
  const rawSearch = cleaned.slice(qIndex + 1);
  const scrubbed = scrubUrlParams(new URLSearchParams(rawSearch));
  const qs = scrubbed.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/**
 * Strips free-text search strings (?q=) and PII from full window.location.href URLs.
 */
export function sanitizeLocationUrl(rawHref: string): string {
  if (!rawHref) return '';
  try {
    const parsed = new URL(rawHref);
    const scrubbed = scrubUrlParams(parsed.searchParams);
    parsed.search = scrubbed.toString() ? `?${scrubbed.toString()}` : '';
    return parsed.toString();
  } catch {
    return sanitizeTrackedPath(rawHref);
  }
}

/**
 * Extracts and strictly validates the GA4 Measurement ID.
 * Rejects GTM container IDs (GTM-*) to prevent accidental duplication.
 */
export function getMeasurementId(): string | undefined {
  let id: unknown;
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      id = import.meta.env.VITE_GA_MEASUREMENT_ID;
    }
  } catch {
    // Fall back to process.env if in Node environment
  }
  if (!id && typeof process !== 'undefined' && process.env) {
    id = process.env.VITE_GA_MEASUREMENT_ID;
  }

  if (!id || typeof id !== 'string') {
    return undefined;
  }

  const cleanId = id.trim();

  // Strictly reject empty, placeholder, or GTM container IDs
  if (
    !cleanId ||
    cleanId === 'G-XXXXXXXXXX' ||
    cleanId.toUpperCase().startsWith('GTM-') ||
    !cleanId.toUpperCase().startsWith('G-')
  ) {
    return undefined;
  }

  return cleanId;
}

/**
 * Pushes a structured event object to the Google Tag Manager dataLayer.
 * Respects Do Not Track, environment hygiene, and guarantees window.dataLayer exists.
 */
export function pushToDataLayer(payload: Record<string, unknown>): void {
  if (!isAnalyticsAllowedEnvironment()) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/**
 * Initializes direct Google Analytics 4 if a valid Measurement ID is configured
 * and user/environment permits analytics.
 *
 * When only GTM is used (default), this exits gracefully without loading extra scripts.
 */
export function initGA(): void {
  if (isInitialized || !isAnalyticsAllowedEnvironment()) return;

  const measurementId = getMeasurementId();
  if (!measurementId) {
    // GTM handles tags via dataLayer; direct GA4 is not configured
    return;
  }

  try {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    }
    window.gtag = gtag;

    gtag('js', new Date());
    gtag('config', measurementId, {
      send_page_view: false, // Prevent duplicate initial page view; SPA router controls view timing
      anonymize_ip: true,
      cookie_flags: 'SameSite=None;Secure',
    });

    isInitialized = true;
  } catch {
    // Fail gracefully without breaking application UI
  }
}

/**
 * Track SPA route changes with sanitized title and path.
 * Deduplicates rapid consecutive identical triggers and notifies both GTM and direct GA4.
 */
export function trackPageView(path: string, title?: string): void {
  if (!isAnalyticsAllowedEnvironment()) return;

  const safePath = sanitizeTrackedPath(path);
  const pageTitle = title || (typeof document !== 'undefined' ? document.title : '');
  const rawLocation = typeof window !== 'undefined' ? window.location?.href || '' : '';
  const pageLocation = sanitizeLocationUrl(rawLocation);

  // Prevent duplicate page view events for rapid re-renders on the same route
  const currentKey = `${safePath}:::${pageTitle}`;
  if (lastTrackedPageKey === currentKey) {
    return;
  }
  lastTrackedPageKey = currentKey;

  // 1. Notify GTM container via dataLayer virtual_page_view event
  pushToDataLayer({
    event: 'virtual_page_view',
    page_path: safePath,
    page_title: pageTitle,
    page_location: pageLocation,
  });

  // 2. If direct GA4 is configured, send targeted page_view directly to measurementId
  const measurementId = getMeasurementId();
  if (measurementId && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: safePath,
      page_title: pageTitle,
      page_location: pageLocation,
      send_to: measurementId,
    });
  }
}

/**
 * Track custom engagement events (internal search, runbook reading, WhatsApp contact click, AI tool use).
 * Pushes event to GTM dataLayer and forwards to direct GA4 if active, redacting any PII.
 */
export function trackEvent(
  eventName: string,
  eventParams: Record<string, string | number | boolean> = {}
): void {
  if (!isAnalyticsAllowedEnvironment()) return;

  // Sanitize params - remove undefined/null/PII
  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(eventParams)) {
    if (val !== undefined && val !== null) {
      const strVal = String(val);
      // Redact email addresses
      if (/@/.test(strVal) && strVal.length < 100) {
        cleanParams[key] = '[REDACTED_EMAIL]';
      }
      // Redact phone numbers
      else if (
        key.toLowerCase().includes('phone') ||
        key.toLowerCase().includes('mobile') ||
        /\b\d{10,15}\b/.test(strVal.replace(/[\s\-\(\)\+]/g, ''))
      ) {
        cleanParams[key] = '[REDACTED_PHONE]';
      } else {
        cleanParams[key] = val;
      }
    }
  }

  // 1. Push custom event to Google Tag Manager dataLayer
  pushToDataLayer({
    event: eventName,
    ...cleanParams,
  });

  // 2. If direct GA4 is configured, send directly via gtag scoped to measurementId
  const measurementId = getMeasurementId();
  if (measurementId && window.gtag) {
    window.gtag('event', eventName, {
      ...cleanParams,
      send_to: measurementId,
    });
  }
}

/**
 * Coordinates SPA pageview tracking with route SEO updates so React.lazy routes
 * only fire pageviews after document.title reflects the newly mounted page.
 */
export interface SeoUpdateDetail {
  pathname: string;
  canonicalPath: string;
  title: string;
}

export function createSpaPageViewCoordinator(
  onTrack: (fullPath: string, pageTitle: string) => void = trackPageView
) {
  let pendingRoute: { pathname: string; fullPath: string } | null = null;

  const matchesSeoToRoute = (seo: SeoUpdateDetail | null, pathname: string): boolean => {
    if (!seo) return false;
    if (seo.pathname === pathname) return true;
    // Handle /issues and /quick-desk alias sharing canonical /issues without remounting
    if (seo.canonicalPath === '/issues' && (pathname === '/issues' || pathname === '/quick-desk')) {
      return true;
    }
    return false;
  };

  return {
    onRouteChange(params: {
      pathname: string;
      fullPath: string;
      appliedSeo: SeoUpdateDetail | null;
    }) {
      if (matchesSeoToRoute(params.appliedSeo, params.pathname)) {
        pendingRoute = null;
        onTrack(params.fullPath, params.appliedSeo!.title);
        return;
      }
      pendingRoute = {
        pathname: params.pathname,
        fullPath: params.fullPath,
      };
    },
    onSeoUpdated(seo: SeoUpdateDetail) {
      if (!pendingRoute) return;
      if (!matchesSeoToRoute(seo, pendingRoute.pathname)) return;
      const targetFullPath = pendingRoute.fullPath;
      pendingRoute = null;
      onTrack(targetFullPath, seo.title);
    },
    hasPendingRoute() {
      return pendingRoute !== null;
    },
  };
}

/**
 * Reset internal state for test runner suites
 */
export function resetAnalyticsForTesting(): void {
  isInitialized = false;
  lastTrackedPageKey = null;
}

