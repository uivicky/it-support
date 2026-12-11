import crypto from 'node:crypto';

const CANONICAL_HOST = 'it-support-engg.vercel.app';
const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const DEFAULT_INDEXNOW_TIMEOUT_MS = 8_000;

const indexNowRateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkIndexNowRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = indexNowRateBuckets.get(clientKey);
  if (!existing || existing.resetAt <= now) {
    indexNowRateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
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
  const providedDigest = crypto.createHash('sha256').update(provided, 'utf8').digest();
  const expectedDigest = crypto.createHash('sha256').update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(providedDigest, expectedDigest);
}

function extractAdminSecret(headers: Record<string, string | string[] | undefined>): string {
  const authHeader = headers['authorization'] ?? headers['Authorization'];
  const rawAuth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  if (typeof rawAuth === 'string') {
    const match = rawAuth.match(/^Bearer\s+(.+)$/i);
    if (match?.[1]) {
      return match[1].trim();
    }
  }

  const customHeader = headers['x-indexnow-admin-secret'] ?? headers['X-IndexNow-Admin-Secret'];
  const rawCustom = Array.isArray(customHeader) ? customHeader[0] : customHeader;
  if (typeof rawCustom === 'string') {
    return rawCustom.trim();
  }

  return '';
}

export function isValidCanonicalIndexNowUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname.toLowerCase() !== CANONICAL_HOST) return false;
    if (parsed.port !== '' || parsed.username !== '' || parsed.password !== '') return false;
    return true;
  } catch {
    return false;
  }
}

export function resetIndexNowRateLimitForTesting(): void {
  indexNowRateBuckets.clear();
}

export async function handleIndexNowRequest(params: {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  clientIp?: string;
  body?: unknown;
  timeoutMs?: number;
}): Promise<{ status: number; headers?: Record<string, string>; payload: Record<string, unknown> }> {
  if (params.method !== 'POST') {
    return {
      status: 405,
      headers: { Allow: 'POST' },
      payload: { error: 'Method Not Allowed. Use POST.' },
    };
  }

  const adminSecret = process.env.INDEXNOW_ADMIN_SECRET?.trim();
  if (!adminSecret) {
    return {
      status: 503,
      payload: {
        error:
          'IndexNow submission endpoint is disabled until INDEXNOW_ADMIN_SECRET is configured on the server.',
      },
    };
  }

  const providedSecret = extractAdminSecret(params.headers || {});
  if (!providedSecret || !timingSafeSecretMatch(providedSecret, adminSecret)) {
    return {
      status: 401,
      headers: { 'WWW-Authenticate': 'Bearer realm="IndexNow Admin"' },
      payload: { error: 'Unauthorized. Valid server admin authorization is required.' },
    };
  }

  const rate = checkIndexNowRateLimit(params.clientIp || 'anonymous');
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      payload: {
        error: `Rate limit reached (max ${RATE_LIMIT_MAX_REQUESTS} requests/minute). Retry in ${rate.retryAfterSec}s.`,
      },
    };
  }

  const indexNowApiKey = process.env.INDEXNOW_API_KEY?.trim();
  if (!indexNowApiKey) {
    return {
      status: 503,
      payload: {
        error: 'IndexNow is not configured. Add INDEXNOW_API_KEY in environment variables.',
      },
    };
  }

  let parsedBody: Record<string, unknown>;
  if (typeof params.body === 'string') {
    try {
      const json = JSON.parse(params.body || '{}');
      if (!json || typeof json !== 'object' || Array.isArray(json)) {
        return { status: 400, payload: { error: 'Request body must be a JSON object.' } };
      }
      parsedBody = json as Record<string, unknown>;
    } catch {
      return { status: 400, payload: { error: 'Invalid JSON request body.' } };
    }
  } else if (params.body && typeof params.body === 'object' && !Array.isArray(params.body)) {
    parsedBody = params.body as Record<string, unknown>;
  } else {
    return { status: 400, payload: { error: 'Request body must be a JSON object.' } };
  }

  if (
    typeof parsedBody.host === 'string' &&
    parsedBody.host.trim() !== '' &&
    parsedBody.host.trim().toLowerCase() !== CANONICAL_HOST
  ) {
    return {
      status: 400,
      payload: { error: `Invalid host. Only ${CANONICAL_HOST} is permitted.` },
    };
  }

  const urlList = parsedBody.urlList;
  if (!Array.isArray(urlList) || urlList.length === 0) {
    return { status: 400, payload: { error: 'urlList must be a non-empty array of URLs.' } };
  }

  if (urlList.length > 1000) {
    return { status: 400, payload: { error: 'urlList cannot exceed 1,000 URLs per request.' } };
  }

  const invalidUrls = urlList.filter((u) => !isValidCanonicalIndexNowUrl(u));
  if (invalidUrls.length > 0) {
    return {
      status: 400,
      payload: {
        error: `Rejected external or malformed URLs. Every URL must use ${CANONICAL_ORIGIN}/`,
      },
    };
  }

  const dedupedUrls = Array.from(new Set(urlList.map((u) => (u as string).trim())));

  const controller = new AbortController();
  const timeoutMs = params.timeoutMs ?? DEFAULT_INDEXNOW_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      signal: controller.signal,
      body: JSON.stringify({
        host: CANONICAL_HOST,
        key: indexNowApiKey,
        keyLocation: `${CANONICAL_ORIGIN}/${encodeURIComponent(indexNowApiKey)}.txt`,
        urlList: dedupedUrls,
      }),
    });

    return {
      status: response.status,
      payload: {
        status: response.status,
        statusText: response.statusText,
        submittedUrls: dedupedUrls.length,
      },
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 504,
        payload: { error: 'IndexNow submission request timed out.' },
      };
    }
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return {
      status: 502,
      payload: { error: 'Failed to submit URLs to IndexNow', details: errorMsg },
    };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: any, res: any) {
  const forwarded = req.headers?.['x-forwarded-for'];
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.socket?.remoteAddress ||
    'anonymous';

  const result = await handleIndexNowRequest({
    method: req.method,
    headers: req.headers || {},
    clientIp,
    body: req.body,
  });

  if (result.headers) {
    for (const [key, val] of Object.entries(result.headers)) {
      res.setHeader(key, val);
    }
  }
  return res.status(result.status).json(result.payload);
}
