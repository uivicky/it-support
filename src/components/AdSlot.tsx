import React, { useEffect, useState } from 'react';
import {
  AdPlacementKey,
  ensureAdSenseScriptLoaded,
  isAdPlacementEnabled,
} from '../utils/adsense';
import { CONSENT_UPDATED_EVENT } from '../utils/siteConfig';

interface AdSlotProps {
  placement: AdPlacementKey;
  className?: string;
}

/**
 * Policy-safe, CLS-protected Google AdSense placement wrapper.
 * Renders nothing (no empty boxes, no scripts) unless VITE_ADSENSE_PUBLISHER_ID,
 * the matching slot env var, and user ad consent are all present.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '' }) => {
  const [config, setConfig] = useState<{
    enabled: boolean;
    publisherId?: string;
    slotId?: string;
  }>({ enabled: false });

  useEffect(() => {
    const evaluate = () => {
      const next = isAdPlacementEnabled(placement);
      setConfig(next);
      if (next.enabled && next.publisherId) {
        ensureAdSenseScriptLoaded(next.publisherId);
        try {
          window.adsbygoogle = window.adsbygoogle || [];
          window.adsbygoogle.push({});
        } catch {
          // Fail cleanly if script is blocked by client extension
        }
      }
    };

    evaluate();
    window.addEventListener('storage', evaluate);
    window.addEventListener(CONSENT_UPDATED_EVENT, evaluate);
    return () => {
      window.removeEventListener('storage', evaluate);
      window.removeEventListener(CONSENT_UPDATED_EVENT, evaluate);
    };
  }, [placement]);

  if (!config.enabled || !config.publisherId || !config.slotId) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored advertisement"
      className={`rounded-xl border border-slate-200 dark:border-[#1c233a] bg-slate-50/70 dark:bg-[#080b14] px-4 py-3 ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center mb-2">
        Advertisement
      </p>
      <div className="min-h-[100px] sm:min-h-[120px] flex items-center justify-center overflow-hidden">
        <ins
          className="adsbygoogle block w-full text-center"
          data-ad-client={config.publisherId}
          data-ad-slot={config.slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
