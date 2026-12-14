import crypto from 'node:crypto';
import {
  extractClientIp,
  getGoogleSearchConsoleCredentials,
  getGoogleServiceAccountToken,
} from './_lib/integrations.js';

const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const DEFAULT_TIMEOUT_MS = 10_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

const gscRateBuckets = new Map<string, { count: number; resetAt: number }>();

export function resetGscRateLimitForTesting(): void {
  gscRateBuckets.clear();
}

function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = gscRateBuckets.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    gscRateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function timingSafeSecretMatch(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided, 'utf8').digest();
  const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

function extractDashboardSecret(headers: Record<string, string | string[] | undefined>): string {
  const authHeader = headers['authorization'] ?? headers['Authorization'];
  const rawAuth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (typeof rawAuth === 'string') {
    const match = rawAuth.match(/^Bearer\s+(.+)$/i);
    if (match?.[1]) return match[1].trim();
  }

  const customHeader = headers['x-seo-dashboard-secret'] ?? headers['X-SEO-Dashboard-Secret'];
  const rawCustom = Array.isArray(customHeader) ? customHeader[0] : customHeader;
  if (typeof rawCustom === 'string') return rawCustom.trim();

  return '';
}

function formatDateDaysAgo(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86_400_000);
  return d.toISOString().split('T')[0];
}

export interface SearchConsoleRowMetric {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export async function handleSearchConsoleRequest(params: {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  clientIp?: string;
  days?: number;
  timeoutMs?: number;
}): Promise<{ status: number; headers?: Record<string, string>; payload: Record<string, unknown> }> {
  if (params.method !== 'GET' && params.method !== 'POST') {
    return {
      status: 405,
      headers: { Allow: 'GET, POST' },
      payload: { error: 'Method Not Allowed. Use GET or POST.' },
    };
  }

  const creds = getGoogleSearchConsoleCredentials();
  const dashboardSecret = process.env.SEO_DASHBOARD_SECRET?.trim() || '';

  if (!creds) {
    return {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
      payload: {
        configured: false,
        secretConfigured: Boolean(dashboardSecret),
        reason:
          'Google Search Console API is not configured yet. Add GSC_SITE_URL, GSC_SERVICE_ACCOUNT_EMAIL (or GOOGLE_SERVICE_ACCOUNT_EMAIL), and GSC_PRIVATE_KEY (or GOOGLE_PRIVATE_KEY) in Vercel environment variables.',
        setupSteps: [
          '1. Enable "Google Search Console API" in your Google Cloud project.',
          '2. Grant the Google Cloud service account email (Restricted or Full user) access inside Google Search Console -> Settings -> Users and permissions for sc-domain:it-support-engg.vercel.app (or https://it-support-engg.vercel.app/).',
          '3. Add GSC_SITE_URL, GSC_SERVICE_ACCOUNT_EMAIL, GSC_PRIVATE_KEY, and SEO_DASHBOARD_SECRET to Vercel environment variables.',
          '4. Keep Search Console metrics server-side only; never fabricate or cache placeholder numbers.',
        ],
      },
    };
  }

  if (!dashboardSecret) {
    return {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
      payload: {
        configured: true,
        secretConfigured: false,
        error:
          'SEO_DASHBOARD_SECRET must be set on the server before exposing live Google Search Console analytics.',
      },
    };
  }

  const providedSecret = extractDashboardSecret(params.headers || {});
  if (!providedSecret || !timingSafeSecretMatch(providedSecret, dashboardSecret)) {
    return {
      status: 401,
      headers: {
        'Cache-Control': 'no-store',
        'WWW-Authenticate': 'Bearer realm="SEO Intelligence Console"',
      },
      payload: {
        configured: true,
        secretConfigured: true,
        error: 'Unauthorized. Enter your valid SEO_DASHBOARD_SECRET token to fetch live Search Console data.',
      },
    };
  }

  const rate = checkRateLimit(params.clientIp || 'anonymous');
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec), 'Cache-Control': 'no-store' },
      payload: {
        error: `Rate limit reached. Retry in ${rate.retryAfterSec}s.`,
      },
    };
  }

  const rawDays = Number(params.days);
  const windowDays = rawDays === 7 || rawDays === 90 ? rawDays : 28;
  // GSC data typically lags ~2 days behind current UTC date
  const endDate = formatDateDaysAgo(2);
  const startDate = formatDateDaysAgo(windowDays + 2);
  const timeoutMs = params.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  try {
    const accessToken = await getGoogleServiceAccountToken({
      serviceAccountEmail: creds.serviceAccountEmail,
      privateKey: creds.privateKey,
      scope: GSC_SCOPE,
      cacheSuffix: creds.siteUrl,
      timeoutMs,
    });

    const encodedSite = encodeURIComponent(creds.siteUrl);
    const analyticsEndpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`;
    const sitemapsEndpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/sitemaps`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const [summaryRes, pagesRes, sitemapsRes] = await Promise.all([
        fetch(analyticsEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            startDate,
            endDate,
            type: 'web',
            rowLimit: 1,
          }),
        }),
        fetch(analyticsEndpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            startDate,
            endDate,
            type: 'web',
            dimensions: ['page'],
            rowLimit: 50,
          }),
        }),
        fetch(sitemapsEndpoint, {
          method: 'GET',
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: controller.signal,
        }),
      ]);

      if (!summaryRes.ok || !pagesRes.ok) {
        const errText = await (!summaryRes.ok ? summaryRes : pagesRes).text().catch(() => '');
        return {
          status: 502,
          headers: { 'Cache-Control': 'no-store' },
          payload: {
            configured: true,
            error: `Google Search Console API returned HTTP ${summaryRes.ok ? pagesRes.status : summaryRes.status}: ${errText.slice(0, 220)}`,
          },
        };
      }

      const summaryJson = (await summaryRes.json().catch(() => ({}))) as {
        rows?: Array<{ clicks?: number; impressions?: number; ctr?: number; position?: number }>;
      };
      const pagesJson = (await pagesRes.json().catch(() => ({}))) as {
        rows?: Array<{
          keys?: string[];
          clicks?: number;
          impressions?: number;
          ctr?: number;
          position?: number;
        }>;
      };
      const sitemapsJson = sitemapsRes.ok
        ? ((await sitemapsRes.json().catch(() => ({}))) as {
            sitemap?: Array<{
              path?: string;
              lastSubmitted?: string;
              lastDownloaded?: string;
              isPending?: boolean;
              errors?: string | number;
              warnings?: string | number;
              contents?: Array<{ type?: string; submitted?: string | number; indexed?: string | number }>;
            }>;
          })
        : { sitemap: [] };

      const rows: SearchConsoleRowMetric[] = (pagesJson.rows || [])
        .map((r) => ({
          page: String(r.keys?.[0] || ''),
          clicks: Number(r.clicks || 0),
          impressions: Number(r.impressions || 0),
          ctr: Number(r.ctr || 0),
          position: Number(r.position || 0),
        }))
        .filter((r) => r.page);

      const summaryRow = summaryJson.rows?.[0];
      const totalClicks =
        typeof summaryRow?.clicks === 'number'
          ? summaryRow.clicks
          : rows.reduce((sum, r) => sum + r.clicks, 0);
      const totalImpressions =
        typeof summaryRow?.impressions === 'number'
          ? summaryRow.impressions
          : rows.reduce((sum, r) => sum + r.impressions, 0);
      const avgCtr =
        typeof summaryRow?.ctr === 'number'
          ? summaryRow.ctr
          : totalImpressions > 0
          ? totalClicks / totalImpressions
          : 0;
      const avgPosition =
        typeof summaryRow?.position === 'number'
          ? summaryRow.position
          : rows.length > 0
          ? rows.reduce((sum, r) => sum + r.position, 0) / rows.length
          : 0;

      let submittedCount = 0;
      let indexedCount = 0;
      for (const sm of sitemapsJson.sitemap || []) {
        for (const content of sm.contents || []) {
          if (content.type === 'web') {
            submittedCount += Number(content.submitted || 0);
            indexedCount += Number(content.indexed || 0);
          }
        }
      }

      const topLandingPages = [...rows]
        .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
        .slice(0, 15);

      const pagesNeedingImprovement = rows
        .filter((r) => r.impressions >= 20 && (r.ctr < 0.03 || r.position > 8))
        .sort((a, b) => b.impressions - a.impressions)
        .slice(0, 15);

      return {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
        payload: {
          configured: true,
          secretConfigured: true,
          siteUrl: creds.siteUrl,
          dateRange: { startDate, endDate, windowDays },
          summary: {
            clicks: totalClicks,
            impressions: totalImpressions,
            ctr: avgCtr,
            position: avgPosition,
            submittedUrls: submittedCount > 0 ? submittedCount : null,
            indexedUrls: indexedCount > 0 ? indexedCount : null,
          },
          topLandingPages,
          pagesNeedingImprovement,
          sitemaps: (sitemapsJson.sitemap || []).map((s) => ({
            path: s.path || '',
            lastDownloaded: s.lastDownloaded || null,
            isPending: Boolean(s.isPending),
            errors: Number(s.errors || 0),
            warnings: Number(s.warnings || 0),
          })),
        },
      };
    } finally {
      clearTimeout(timer);
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to connect to Google Search Console API.';
    return {
      status: 502,
      headers: { 'Cache-Control': 'no-store' },
      payload: {
        configured: true,
        error: message,
      },
    };
  }
}

export default async function handler(req: any, res: any) {
  const rawDays = Number(req.query?.days ?? req.body?.days);
  const result = await handleSearchConsoleRequest({
    method: req.method,
    headers: req.headers || {},
    clientIp: extractClientIp(req),
    days: Number.isFinite(rawDays) ? rawDays : 28,
  });

  if (result.headers) {
    for (const [key, val] of Object.entries(result.headers)) {
      res.setHeader(key, val);
    }
  }
  return res.status(result.status).json(result.payload);
}
