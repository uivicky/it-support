/**
 * IT SUPPORT - Google AdSense Configuration & Consent-Gated Loader
 * Strictly controlled by environment variables:
 * - VITE_ADSENSE_PUBLISHER_ID (e.g. ca-pub-1234567890123456)
 * - VITE_ADSENSE_SLOT_HOME
 * - VITE_ADSENSE_SLOT_ARTICLE
 * - VITE_ADSENSE_SLOT_GUIDE
 *
 * When unconfigured or when ad personalization/ad storage consent is not granted,
 * no scripts or empty ad boxes are rendered.
 */

import { getDefaultConsentPreferences } from './siteConfig';

const CONSENT_STORAGE_KEY = 'itsupport_privacy_consent_v1';
let adsenseScriptLoaded = false;

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function getAdSensePublisherId(): string | undefined {
  let raw: unknown;
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      raw = import.meta.env.VITE_ADSENSE_PUBLISHER_ID;
    }
  } catch {
    // Ignore when running outside Vite
  }
  if (!raw && typeof process !== 'undefined' && process.env) {
    raw = process.env.VITE_ADSENSE_PUBLISHER_ID;
  }

  if (typeof raw !== 'string') return undefined;
  const clean = raw.trim();
  if (!/^ca-pub-\d{10,20}$/.test(clean)) return undefined;
  return clean;
}

export type AdPlacementKey = 'home' | 'article' | 'guide';

export function getAdSenseSlotId(placement: AdPlacementKey): string | undefined {
  const envName =
    placement === 'home'
      ? 'VITE_ADSENSE_SLOT_HOME'
      : placement === 'article'
      ? 'VITE_ADSENSE_SLOT_ARTICLE'
      : 'VITE_ADSENSE_SLOT_GUIDE';

  let raw: unknown;
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      raw = (import.meta.env as Record<string, unknown>)[envName];
    }
  } catch {
    // Ignore outside Vite
  }
  if (!raw && typeof process !== 'undefined' && process.env) {
    raw = process.env[envName];
  }

  if (typeof raw !== 'string') return undefined;
  const clean = raw.trim();
  if (!/^\d{6,20}$/.test(clean)) return undefined;
  return clean;
}

export function hasAdConsentGranted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage?.getItem(CONSENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { ads?: boolean };
      return parsed.ads === true;
    }
  } catch {
    // Fall back to regional defaults
  }

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = window.navigator?.language || '';
    return getDefaultConsentPreferences(tz, lang).ads === true;
  } catch {
    return false;
  }
}

export function isAdPlacementEnabled(placement: AdPlacementKey): {
  enabled: boolean;
  publisherId?: string;
  slotId?: string;
} {
  const publisherId = getAdSensePublisherId();
  const slotId = getAdSenseSlotId(placement);
  if (!publisherId || !slotId) {
    return { enabled: false };
  }
  if (!hasAdConsentGranted()) {
    return { enabled: false };
  }
  return { enabled: true, publisherId, slotId };
}

export function ensureAdSenseScriptLoaded(publisherId: string): void {
  if (typeof document === 'undefined' || adsenseScriptLoaded) return;
  if (
    document.querySelector(
      `script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]`
    )
  ) {
    adsenseScriptLoaded = true;
    return;
  }

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    publisherId
  )}`;
  document.head.appendChild(script);
  adsenseScriptLoaded = true;
}
