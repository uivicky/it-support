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
export const INTERNAL_TRAFFIC_STORAGE_KEY = 'itsupport_internal_traffic';

function getNavigator(): Partial<Navigator> | undefined {
  if (typeof window !== 'undefined' && (window as unknown as { navigator?: Partial<Navigator> }).navigator) {
    return (window as unknown as { navigator?: Partial<Navigator> }).navigator;
  }
  return typeof navigator !== 'undefined' ? navigator : undefined;
}

/**
 * Checks whether the current browser has opted out as internal/admin traffic.
 */
export function isInternalTrafficExcluded(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage?.getItem(INTERNAL_TRAFFIC_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Enables or disables internal-traffic exclusion on this browser (localStorage-persisted).
 */
export function setInternalTrafficExcluded(excluded: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (excluded) {
      window.localStorage?.setItem(INTERNAL_TRAFFIC_STORAGE_KEY, '1');
    } else {
      window.localStorage?.removeItem(INTERNAL_TRAFFIC_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Reads ?internal_traffic=1|0 from URL search params so admins can cleanly toggle exclusion.
 */
export function syncInternalTrafficFlagFromUrl(): void {
  if (typeof window === 'undefined' || !window.location?.search) return;
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get('internal_traffic');
    if (val === '1' || val === 'true') {
      setInternalTrafficExcluded(true);
    } else if (val === '0' || val === 'false') {
      setInternalTrafficExcluded(false);
    }
  } catch {
    // Ignore malformed query strings
  }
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
 * internal-traffic opt-outs, and non-canonical Vercel preview domains.
 */
export function isAnalyticsAllowedEnvironment(): boolean {
  if (typeof window === 'undefined' || isDoNotTrackEnabled() || isInternalTrafficExcluded()) {
    return false;
  }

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

export function inferContentCategory(pathname: string): string {
  const path = (pathname || '/').toLowerCase();
  if (path === '/') return 'home';
  if (path.startsWith('/issues/')) return 'runbook';
  if (path === '/issues' || path === '/quick-desk') return 'runbook_directory';
  if (path.includes('windows-troubleshooting')) return 'windows';
  if (path.includes('networking')) return 'networking';
  if (path.includes('active-directory')) return 'active_directory';
  if (path.includes('microsoft-365')) return 'microsoft_365';
  if (path.includes('windows-server')) return 'windows_server';
  if (path.includes('linux')) return 'linux';
  if (path.includes('azure')) return 'azure';
  if (path.startsWith('/beginners')) return 'beginners';
  if (path.startsWith('/learning-lab')) return 'learning_lab';
  if (path.startsWith('/challenges')) return 'challenges';
  if (path.startsWith('/simulator')) return 'simulator';
  if (path.startsWith('/ai-assistant')) return 'ai_assistant';
  if (path.startsWith('/roadmap')) return 'roadmap';
  if (path.startsWith('/skill-assessment')) return 'skill_assessment';
  if (path.startsWith('/resume-builder')) return 'resume_builder';
  if (path.startsWith('/job-preparation')) return 'job_preparation';
  if (path.startsWith('/my-learning')) return 'personal_dashboard';
  if (path.startsWith('/tools')) return 'tools';
  if (path.startsWith('/commands') || path.startsWith('/interview-questions')) return 'reference';
  if (
    path === '/about' ||
    path === '/contact' ||
    path === '/privacy-policy' ||
    path === '/terms'
  ) {
    return 'trust_legal';
  }
  return 'general';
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
 */
export function initGA(): void {
  syncInternalTrafficFlagFromUrl();
  if (isInitialized || !isAnalyticsAllowedEnvironment()) return;

  const measurementId = getMeasurementId();
  if (!measurementId) {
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
      send_page_view: false,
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
  const contentCategory = inferContentCategory(safePath.split('?')[0]);

  const currentKey = `${safePath}:::${pageTitle}`;
  if (lastTrackedPageKey === currentKey) {
    return;
  }
  lastTrackedPageKey = currentKey;

  pushToDataLayer({
    event: 'virtual_page_view',
    page_path: safePath,
    page_title: pageTitle,
    page_location: pageLocation,
    content_category: contentCategory,
  });

  const measurementId = getMeasurementId();
  if (measurementId && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: safePath,
      page_title: pageTitle,
      page_location: pageLocation,
      content_category: contentCategory,
      send_to: measurementId,
    });
  }
}

/**
 * Track custom engagement events with uniform page context and strict PII scrubbing.
 */
export function trackEvent(
  eventName: string,
  eventParams: Record<string, string | number | boolean> = {}
): void {
  if (!isAnalyticsAllowedEnvironment()) return;

  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(eventParams)) {
    if (val !== undefined && val !== null) {
      const strVal = String(val);
      if (/@/.test(strVal) && strVal.length < 100) {
        cleanParams[key] = '[REDACTED_EMAIL]';
      } else if (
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

  const currentPath =
    typeof window !== 'undefined' && window.location?.pathname ? window.location.pathname : '/';
  const currentLocation =
    typeof window !== 'undefined' && window.location?.href
      ? sanitizeLocationUrl(window.location.href)
      : '';
  const currentTitle = typeof document !== 'undefined' ? document.title || '' : '';

  const enrichedParams: Record<string, string | number | boolean> = {
    ...(currentLocation && !cleanParams.page_location ? { page_location: currentLocation } : {}),
    ...(currentTitle && !cleanParams.page_title ? { page_title: currentTitle } : {}),
    ...(!cleanParams.content_category
      ? { content_category: inferContentCategory(currentPath) }
      : {}),
    ...cleanParams,
  };

  pushToDataLayer({
    event: eventName,
    ...enrichedParams,
  });

  const measurementId = getMeasurementId();
  if (measurementId && window.gtag) {
    window.gtag('event', eventName, {
      ...enrichedParams,
      send_to: measurementId,
    });
  }
}

export function trackScrollDepth(depthPercent: 25 | 50 | 75 | 90, pathname: string): void {
  trackEvent('scroll_depth', {
    percent_scrolled: depthPercent,
    content_id: sanitizeTrackedPath(pathname),
    content_category: inferContentCategory(pathname),
    engagement_type: 'scroll_milestone',
    completion_status: depthPercent >= 75 ? 'deep_read' : 'reading',
  });
}

export function trackSearchUsed(
  queryLength: number,
  resultsCount: number,
  source: string,
  category?: string
): void {
  trackEvent('search_used', {
    search_length: queryLength,
    results_count: resultsCount,
    search_source: source,
    content_category: category || 'search',
    engagement_type: 'search',
    completion_status: resultsCount > 0 ? 'results_found' : 'no_results',
  });
}

export function trackSearchResultClicked(
  issueSlug: string,
  category: string,
  source: string
): void {
  trackEvent('search_result_clicked', {
    content_id: issueSlug,
    content_category: category,
    click_source: source,
    engagement_type: 'search_navigation',
    completion_status: 'selected',
  });
}

export function trackRunbookOpened(issueSlug: string, category: string, difficulty: string): void {
  trackEvent('runbook_opened', {
    content_id: issueSlug,
    content_category: category,
    difficulty,
    engagement_type: 'runbook_view',
    completion_status: 'opened',
  });
}

export function trackTroubleshootingCompleted(issueSlug: string, category: string): void {
  trackEvent('troubleshooting_completed', {
    content_id: issueSlug,
    content_category: category,
    engagement_type: 'runbook_verification',
    completion_status: 'completed',
  });
}

export function trackLessonStarted(lessonId: string, category: string): void {
  trackEvent('beginner_lesson_started', {
    content_id: lessonId,
    content_category: category,
    engagement_type: 'beginner_lesson',
    completion_status: 'started',
  });
}

export function trackLessonCompleted(lessonId: string, category: string, xpGained: number): void {
  trackEvent('beginner_lesson_completed', {
    content_id: lessonId,
    content_category: category,
    xp_gained: xpGained,
    engagement_type: 'beginner_lesson',
    completion_status: 'completed',
  });
}

export function trackQuizStarted(quizModeId: string, totalQuestions: number): void {
  trackEvent('quiz_started', {
    content_id: quizModeId,
    content_category: 'challenges',
    question_count: totalQuestions,
    engagement_type: 'quiz',
    completion_status: 'started',
  });
}

export function trackQuizCompleted(
  quizModeId: string,
  score: number,
  totalQuestions: number
): void {
  const pct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  trackEvent('quiz_completed', {
    content_id: quizModeId,
    content_category: 'challenges',
    score,
    total_questions: totalQuestions,
    score_percent: pct,
    engagement_type: 'quiz',
    completion_status: pct >= 70 ? 'passed' : 'completed',
  });
}

export function trackSimulationStarted(simId: string, category: string): void {
  trackEvent('simulation_started', {
    content_id: simId,
    content_category: category,
    engagement_type: 'simulation',
    completion_status: 'started',
  });
}

export function trackSimulationCompleted(
  simId: string,
  category: string,
  status: string
): void {
  trackEvent('simulation_completed', {
    content_id: simId,
    content_category: category,
    engagement_type: 'simulation',
    completion_status: status,
  });
}

export function trackAiAssistantUsed(category: string, mode: string): void {
  trackEvent('ai_assistant_used', {
    content_id: mode,
    content_category: category || 'ai_assistant',
    engagement_type: 'ai_diagnostic',
    completion_status: 'generated',
  });
}

export function trackFeedbackOpened(source: string): void {
  trackEvent('feedback_opened', {
    content_id: source,
    content_category: 'feedback',
    engagement_type: 'feedback_modal',
    completion_status: 'opened',
  });
}

export function trackFeedbackSubmitted(category: string, destination: string): void {
  trackEvent('feedback_submitted', {
    content_id: category || 'general_feedback',
    content_category: 'feedback',
    destination,
    engagement_type: 'feedback_form',
    completion_status: 'submitted',
  });
}

export function trackNewsletterSubscribed(topic: string, source: string): void {
  trackEvent('newsletter_subscribed', {
    content_id: topic,
    content_category: 'newsletter',
    form_source: source,
    engagement_type: 'newsletter_signup',
    completion_status: 'subscribed',
  });
}

export function trackInternalNavClicked(
  targetPath: string,
  linkLabel: string,
  source: string
): void {
  trackEvent('internal_navigation_clicked', {
    content_id: sanitizeTrackedPath(targetPath),
    content_category: inferContentCategory(targetPath),
    link_label: linkLabel.slice(0, 60),
    nav_source: source,
    engagement_type: 'internal_navigation',
    completion_status: 'clicked',
  });
}

export function trackToolUsed(
  toolId: string,
  action: string,
  category: string = 'tools'
): void {
  trackEvent('it_tool_used', {
    content_id: toolId,
    content_category: category,
    tool_action: action.slice(0, 60),
    engagement_type: 'interactive_tool',
    completion_status: 'interacted',
  });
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

