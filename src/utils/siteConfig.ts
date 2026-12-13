/**
 * IT SUPPORT — Runtime Configuration & Privacy Consent Helpers
 * Strictly avoids fabricated URLs, fake entry IDs, fake emails, or hardcoded placeholders.
 */

export const CONSENT_STORAGE_KEY = 'itsupport_consent_v1';
export const CONSENT_UPDATED_EVENT = 'itsupport-consent-updated';
export const CONSENT_DISMISSED_SESSION_KEY = 'itsupport_consent_dismissed_v1';
export const DEFAULT_FEEDBACK_FORM_SHORT_URL = 'https://forms.gle/Tnj7n93u5vfphVoC7';
export const DEFAULT_PUBLIC_GOOGLE_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSerRswKTNEumCYJPclhP_PzO6u_UMy_dB0rZFgUzlzSzr6MVA/viewform';
export const DEFAULT_PUBLIC_GOOGLE_FORM_EMBED_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSerRswKTNEumCYJPclhP_PzO6u_UMy_dB0rZFgUzlzSzr6MVA/viewform?embedded=true';

const EEA_UK_CH_COUNTRY_CODES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR',
  'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK',
  'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
]);

const NON_EEA_EUROPEAN_TIMEZONES = new Set([
  'Europe/Moscow',
  'Europe/Minsk',
  'Europe/Kiev',
  'Europe/Kyiv',
  'Europe/Istanbul',
  'Europe/Chisinau',
  'Europe/Belgrade',
  'Europe/Sarajevo',
  'Europe/Podgorica',
  'Europe/Skopje',
  'Europe/Tirane',
  'Europe/Tiraspol',
  'Europe/Kaliningrad',
  'Europe/Samara',
  'Europe/Volgograd',
  'Europe/Saratov',
  'Europe/Astrakhan',
  'Europe/Ulyanovsk',
  'Europe/Kirov',
  'Europe/Simferopol',
  'Europe/Zaporozhye',
  'Europe/Uzhgorod',
]);

const EXTRA_EEA_TIMEZONES = new Set([
  'Atlantic/Reykjavik',
  'Atlantic/Canary',
  'Atlantic/Madeira',
  'Atlantic/Azores',
  'Atlantic/Faroe',
  'Arctic/Longyearbyen',
  'Indian/Reunion',
  'America/Guadeloupe',
  'America/Martinique',
  'America/Cayenne',
]);

export interface ConsentPreferences {
  analytics: boolean;
  ads: boolean;
  updatedAt: string;
}

export interface GoogleFormSubmissionConfig {
  actionUrl: string;
  nameEntry: string;
  locationEntry: string;
  descriptionEntry: string;
}

function readViteEnv(key: string): string | undefined {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      const val = import.meta.env[key];
      if (typeof val === 'string' && val.trim()) return val.trim();
    }
  } catch {
    // Ignore Vite env access errors in Node SSR/tests
  }
  if (typeof process !== 'undefined' && process.env) {
    const val = process.env[key];
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  return undefined;
}

/**
 * Estimates whether the visitor is in the EEA, UK, or Switzerland based on browser
 * Intl timezone or locale subtag so ConsentBanner checkbox defaults match index.html
 * Consent Mode v2 regional defaults.
 */
export function isLikelyEeaUkChRegion(
  timeZoneOverride?: string,
  languageOverride?: string
): boolean {
  let tz = timeZoneOverride;
  if (tz === undefined && typeof Intl !== 'undefined') {
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      tz = undefined;
    }
  }

  if (typeof tz === 'string' && tz.trim()) {
    const cleanTz = tz.trim();
    if (EXTRA_EEA_TIMEZONES.has(cleanTz)) return true;
    if (cleanTz.startsWith('Europe/')) {
      return !NON_EEA_EUROPEAN_TIMEZONES.has(cleanTz);
    }
    return false;
  }

  let lang = languageOverride;
  if (lang === undefined && typeof navigator !== 'undefined') {
    lang = navigator.language;
  }
  if (typeof lang === 'string') {
    const regionMatch = lang.trim().match(/[-_]([A-Za-z]{2})$/);
    if (regionMatch?.[1]) {
      return EEA_UK_CH_COUNTRY_CODES.has(regionMatch[1].toUpperCase());
    }
  }

  return false;
}

/**
 * Returns default consent toggles matching index.html Consent Mode v2 region rules:
 * - EEA/UK/CH: denied by default (false, false)
 * - Other regions: granted by default (true, true)
 */
export function getDefaultConsentPreferences(
  timeZoneOverride?: string,
  languageOverride?: string
): { analytics: boolean; ads: boolean } {
  const isEea = isLikelyEeaUkChRegion(timeZoneOverride, languageOverride);
  return {
    analytics: !isEea,
    ads: !isEea,
  };
}

/**
 * Validates and normalizes an external Google Form embed URL configured via VITE_GOOGLE_FEEDBACK_FORM_URL.
 * Returns undefined if unset or still using a placeholder string.
 */
export function normalizeGoogleFormEmbedUrl(raw?: string): string | undefined {
  const value = (raw ?? readViteEnv('VITE_GOOGLE_FEEDBACK_FORM_URL') ?? '').trim();
  if (
    !value ||
    value.includes('[GOOGLE_FORM_EMBED_URL]') ||
    value.includes('YOUR_FORM_ID')
  ) {
    return undefined;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') return undefined;
    const host = parsed.hostname.toLowerCase();
    if (host === 'forms.gle') {
      const normalizedShortPath = parsed.pathname.replace(/\/+$/, '');
      if (normalizedShortPath === '/Tnj7n93u5vfphVoC7') {
        return DEFAULT_PUBLIC_GOOGLE_FORM_EMBED_URL;
      }
      return `https://forms.gle${normalizedShortPath}`;
    }
    if (host !== 'docs.google.com') {
      return undefined;
    }
    if (!parsed.searchParams.has('embedded')) {
      parsed.searchParams.set('embedded', 'true');
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function getFeedbackFormEmbedConfig(overrideUrl?: string): {
  embedUrl: string;
  directUrl: string;
} {
  const envUrl = readViteEnv('VITE_GOOGLE_FEEDBACK_FORM_URL');
  const candidate = (overrideUrl ?? envUrl ?? '').trim();
  const normalizedEmbed = normalizeGoogleFormEmbedUrl(
    candidate || DEFAULT_PUBLIC_GOOGLE_FORM_URL
  );
  const embedUrl = normalizedEmbed || DEFAULT_PUBLIC_GOOGLE_FORM_EMBED_URL;
  const directUrl = embedUrl.startsWith(DEFAULT_PUBLIC_GOOGLE_FORM_URL)
    ? DEFAULT_FEEDBACK_FORM_SHORT_URL
    : embedUrl.replace(/[?&]embedded=true$/, '');
  return { embedUrl, directUrl };
}

/**
 * Normalizes a configured Google Form URL into a direct /formResponse POST endpoint.
 * Rejects placeholder strings and non-Google-Forms URLs.
 */
export function normalizeGoogleFormResponseUrl(raw?: string): string | undefined {
  const value = (raw ?? readViteEnv('VITE_GOOGLE_FEEDBACK_FORM_URL') ?? '').trim();
  if (
    !value ||
    value.includes('[GOOGLE_FORM_EMBED_URL]') ||
    value.includes('YOUR_FORM_ID')
  ) {
    return undefined;
  }
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') return undefined;
    if (parsed.hostname.toLowerCase() !== 'docs.google.com') return undefined;
    if (!/^\/forms\/d\/(e\/)?[A-Za-z0-9_-]+(\/(viewform|formResponse))?\/?$/.test(parsed.pathname)) {
      return undefined;
    }

    const basePath = parsed.pathname.replace(/\/(viewform|formResponse)\/?$/, '').replace(/\/+$/, '');
    return `https://docs.google.com${basePath}/formResponse`;
  } catch {
    return undefined;
  }
}

/**
 * Validates a Google Form field entry identifier (e.g., entry.123456789).
 */
export function normalizeGoogleFormEntryId(raw?: string): string | undefined {
  const value = (raw ?? '').trim().toLowerCase();
  return /^entry\.\d{3,20}$/.test(value) ? value : undefined;
}

/**
 * Returns complete Google Form submission configuration only when the Form URL
 * and all three required field entry IDs are explicitly configured.
 */
export function getGoogleFormSubmissionConfig(overrides?: {
  formUrl?: string;
  nameEntry?: string;
  locationEntry?: string;
  descriptionEntry?: string;
}): GoogleFormSubmissionConfig | null {
  const actionUrl = normalizeGoogleFormResponseUrl(overrides?.formUrl);
  const nameEntry = normalizeGoogleFormEntryId(
    overrides?.nameEntry ?? readViteEnv('VITE_GOOGLE_FORM_ENTRY_NAME')
  );
  const locationEntry = normalizeGoogleFormEntryId(
    overrides?.locationEntry ?? readViteEnv('VITE_GOOGLE_FORM_ENTRY_LOCATION')
  );
  const descriptionEntry = normalizeGoogleFormEntryId(
    overrides?.descriptionEntry ?? readViteEnv('VITE_GOOGLE_FORM_ENTRY_DESCRIPTION')
  );

  if (!actionUrl || !nameEntry || !locationEntry || !descriptionEntry) {
    return null;
  }

  return {
    actionUrl,
    nameEntry,
    locationEntry,
    descriptionEntry,
  };
}

/**
 * Returns a validated public contact email if configured via VITE_CONTACT_EMAIL.
 */
export function getConfiguredContactEmail(raw?: string): string | undefined {
  const value = (raw ?? readViteEnv('VITE_CONTACT_EMAIL') ?? '').trim();
  if (
    !value ||
    value.includes('[CONTACT_EMAIL]') ||
    /@example\.(com|org|net)$/i.test(value)
  ) {
    return undefined;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? value : undefined;
}

export function getSavedConsent(): ConsentPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.ads !== 'boolean') {
      return null;
    }
    return {
      analytics: parsed.analytics,
      ads: parsed.ads,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return null;
  }
}

export function applyConsentModeV2(prefs: { analytics: boolean; ads: boolean }): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  const updateFn =
    typeof window.gtag === 'function'
      ? window.gtag
      : (...args: unknown[]) => {
          window.dataLayer?.push(args);
        };

  updateFn('consent', 'update', {
    ad_storage: prefs.ads ? 'granted' : 'denied',
    ad_user_data: prefs.ads ? 'granted' : 'denied',
    ad_personalization: prefs.ads ? 'granted' : 'denied',
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
  });
}

export function saveAndApplyConsent(prefs: { analytics: boolean; ads: boolean }): ConsentPreferences {
  const next: ConsentPreferences = {
    analytics: prefs.analytics,
    ads: prefs.ads,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
      window.sessionStorage.removeItem(CONSENT_DISMISSED_SESSION_KEY);
    } catch {
      // Ignore storage quota errors
    }
    applyConsentModeV2(next);
    window.dispatchEvent(new CustomEvent(CONSENT_UPDATED_EVENT, { detail: next }));
  }

  return next;
}
