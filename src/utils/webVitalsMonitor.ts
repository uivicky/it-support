/**
 * IT SUPPORT - Real Browser Core Web Vitals Instrumentation
 * Uses native PerformanceObserver APIs (no fabricated numbers, zero bundle bloat)
 * to measure LCP, CLS, INP, FCP, and TTFB in real user sessions.
 */

import { trackEvent } from './analytics';

export type WebVitalRating = 'good' | 'needs-improvement' | 'poor';

export interface WebVitalSample {
  name: 'LCP' | 'CLS' | 'INP' | 'FCP' | 'TTFB';
  value: number;
  unit: 'ms' | 'score';
  rating: WebVitalRating;
  target: string;
}

export const WEB_VITALS_UPDATED_EVENT = 'itsupport-cwv-updated';

const recordedVitals = new Map<WebVitalSample['name'], WebVitalSample>();
const reportedToGa = new Set<WebVitalSample['name']>();
let monitorStarted = false;

export function rateWebVital(name: WebVitalSample['name'], value: number): WebVitalRating {
  if (name === 'LCP') {
    return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
  }
  if (name === 'INP') {
    return value <= 200 ? 'good' : value <= 500 ? 'needs-improvement' : 'poor';
  }
  if (name === 'CLS') {
    return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
  }
  if (name === 'FCP') {
    return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
  }
  return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
}

function recordVital(
  name: WebVitalSample['name'],
  rawValue: number,
  unit: 'ms' | 'score',
  target: string
): void {
  const value =
    unit === 'score' ? Math.round(rawValue * 1000) / 1000 : Math.round(rawValue);
  const sample: WebVitalSample = {
    name,
    value,
    unit,
    rating: rateWebVital(name, value),
    target,
  };
  recordedVitals.set(name, sample);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(WEB_VITALS_UPDATED_EVENT));
  }

  if (!reportedToGa.has(name)) {
    reportedToGa.add(name);
    trackEvent('web_vital_measured', {
      metric_name: name,
      metric_value: value,
      metric_rating: sample.rating,
      engagement_type: 'performance_telemetry',
    });
  }
}

export function startWebVitalsMonitor(): void {
  if (monitorStarted || typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') {
    return;
  }
  monitorStarted = true;

  try {
    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (navEntries && navEntries[0]) {
      const ttfb = Math.max(0, navEntries[0].responseStart - navEntries[0].requestStart);
      recordVital('TTFB', ttfb, 'ms', '<= 800 ms');
    }
  } catch {
    // Unsupported browser API
  }

  try {
    const paintEntries = performance.getEntriesByType('paint');
    const fcp = paintEntries.find((p) => p.name === 'first-contentful-paint');
    if (fcp) {
      recordVital('FCP', fcp.startTime, 'ms', '<= 1,800 ms');
    } else {
      const fcpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === 'first-contentful-paint') {
            recordVital('FCP', entry.startTime, 'ms', '<= 1,800 ms');
            fcpObs.disconnect();
          }
        }
      });
      fcpObs.observe({ type: 'paint', buffered: true });
    }
  } catch {
    // Unsupported browser API
  }

  try {
    const lcpObs = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) {
        recordVital('LCP', last.startTime, 'ms', '<= 2,500 ms');
      }
    });
    lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Unsupported browser API
  }

  try {
    let clsTotal = 0;
    const clsObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { value?: number; hadRecentInput?: boolean }
      >) {
        if (!entry.hadRecentInput && typeof entry.value === 'number') {
          clsTotal += entry.value;
        }
      }
      recordVital('CLS', clsTotal, 'score', '<= 0.10');
    });
    clsObs.observe({ type: 'layout-shift', buffered: true });
  } catch {
    // Unsupported browser API
  }

  try {
    let maxInteractionMs = 0;
    const inpObs = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { interactionId?: number; duration?: number }
      >) {
        if (entry.duration && entry.duration > maxInteractionMs) {
          maxInteractionMs = entry.duration;
          recordVital('INP', maxInteractionMs, 'ms', '<= 200 ms');
        }
      }
    });
    inpObs.observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
  } catch {
    // Unsupported browser API
  }
}

export function getRecordedWebVitals(): WebVitalSample[] {
  const order: WebVitalSample['name'][] = ['LCP', 'INP', 'CLS', 'FCP', 'TTFB'];
  return order
    .map((name) => recordedVitals.get(name))
    .filter((v): v is WebVitalSample => Boolean(v));
}
