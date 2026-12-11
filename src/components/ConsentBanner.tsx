import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, ShieldCheck, X } from 'lucide-react';
import {
  CONSENT_DISMISSED_SESSION_KEY,
  getDefaultConsentPreferences,
  getSavedConsent,
  saveAndApplyConsent,
} from '../utils/siteConfig';

/**
 * Custom Consent Mode v2 preference banner for GTM / GA4 signals.
 *
 * IMPORTANT COMPLIANCE NOTE:
 * This component is NOT a Google-certified IAB TCF v2.2 CMP.
 * Before serving Google AdSense ads to visitors in the EEA, UK, or Switzerland,
 * enable a Google-certified CMP (such as Google AdSense Privacy & Messaging)
 * in your AdSense account.
 */
export const OPEN_CONSENT_EVENT = 'itsupport-open-consent-settings';
export const CONSENT_BANNER_VISIBILITY_EVENT = 'itsupport-consent-visibility';

export function openConsentSettings(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT));
  }
}

export const ConsentBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(false);

  useEffect(() => {
    const saved = getSavedConsent();
    const defaults = getDefaultConsentPreferences();
    const initial = saved ?? defaults;
    setAnalyticsEnabled(initial.analytics);
    setAdsEnabled(initial.ads);

    let dismissedThisSession = false;
    try {
      dismissedThisSession =
        window.sessionStorage.getItem(CONSENT_DISMISSED_SESSION_KEY) === '1';
    } catch {
      dismissedThisSession = false;
    }

    if (!saved && !dismissedThisSession) {
      setVisible(true);
    }

    const handleOpen = () => {
      const latest = getSavedConsent() ?? getDefaultConsentPreferences();
      setAnalyticsEnabled(latest.analytics);
      setAdsEnabled(latest.ads);
      setShowDetails(true);
      setVisible(true);
    };

    window.addEventListener(OPEN_CONSENT_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(
      new CustomEvent<{ visible: boolean }>(CONSENT_BANNER_VISIBILITY_EVENT, {
        detail: { visible },
      })
    );
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible]);

  if (!visible) return null;

  const handleSave = (analytics: boolean, ads: boolean) => {
    saveAndApplyConsent({ analytics, ads });
    setAnalyticsEnabled(analytics);
    setAdsEnabled(ads);
    setVisible(false);
    setShowDetails(false);
  };

  // Closing the banner without choosing an explicit preference keeps the visitor's
  // existing regional Consent Mode v2 default (granted outside EEA/UK/CH, denied in EEA/UK/CH).
  const handleDismiss = () => {
    try {
      window.sessionStorage.setItem(CONSENT_DISMISSED_SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
    setShowDetails(false);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie and Privacy Preferences"
      data-testid="consent-banner"
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-50 rounded-xl border border-slate-200 bg-white/95 dark:border-[#242e4e] dark:bg-[#0d101b]/95 backdrop-blur-md p-4 shadow-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Privacy &amp; Cookie Preferences</span>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss privacy banner without changing defaults"
          className="rounded-md p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:focus-visible:outline-[#27d3f0] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        We store theme and study progress locally in your browser. With your consent, we use Google Tag Manager and Analytics to measure educational content usefulness and support future AdSense cookies.{' '}
        <Link
          to="/privacy-policy"
          className="font-medium text-sky-700 dark:text-[#27d3f0] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {showDetails && (
        <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1c233a] dark:bg-[#080a12] p-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              Essential Storage (Theme &amp; Progress)
            </span>
            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              Always On
            </span>
          </div>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-slate-700 dark:text-slate-300">
              Analytics Measurement (GA4 / GTM)
            </span>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#6d4aff] dark:accent-[#27d3f0] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-slate-700 dark:text-slate-300">
              Advertising &amp; Personalization (AdSense)
            </span>
            <input
              type="checkbox"
              checked={adsEnabled}
              onChange={(e) => setAdsEnabled(e.target.checked)}
              className="h-4 w-4 accent-[#6d4aff] dark:accent-[#27d3f0] cursor-pointer"
            />
          </label>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleSave(true, true)}
          className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-3.5 py-2 text-xs font-semibold text-white dark:text-[#06070d] hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 transition-opacity cursor-pointer whitespace-nowrap"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => handleSave(false, false)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#242c46] dark:bg-[#111525] dark:text-slate-200 dark:hover:border-[#8b6cff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
        >
          Essential Only
        </button>
        {showDetails ? (
          <button
            type="button"
            onClick={() => handleSave(analyticsEnabled, adsEnabled)}
            className="rounded-lg border border-sky-600/40 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 dark:border-[#27d3f0]/40 dark:bg-[#27d3f0]/10 dark:text-[#27d3f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer whitespace-nowrap"
          >
            Save Choices
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowDetails(true)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Manage</span>
          </button>
        )}
      </div>
    </aside>
  );
};
