const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const DEFAULT_WEBHOOK_TIMEOUT_MS = 8_000;

function checkContactRateLimit(clientIp: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(clientIp);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export function resetContactRateLimitForTesting(): void {
  rateLimitMap.clear();
}

export function isAllowedWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username !== '' || parsed.password !== '') return false;
    const host = parsed.hostname.toLowerCase();
    const cleanHost = host.replace(/^\[|\]$/g, '');
    if (
      cleanHost === 'localhost' ||
      cleanHost === '0.0.0.0' ||
      cleanHost === '127.0.0.1' ||
      cleanHost === '::1' ||
      cleanHost.endsWith('.local') ||
      cleanHost.endsWith('.internal') ||
      cleanHost.startsWith('10.') ||
      cleanHost.startsWith('127.') ||
      cleanHost.startsWith('192.168.') ||
      cleanHost.startsWith('169.254.') ||
      cleanHost.startsWith('fe80:') ||
      cleanHost.startsWith('fc') ||
      cleanHost.startsWith('fd') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(cleanHost)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function hasTriggeredHoneypot(body: Record<string, unknown>): boolean {
  const trapKeys = ['website', 'honeypot', 'company_website', 'hp_field'];
  return trapKeys.some((key) => {
    const val = body[key];
    if (val === undefined || val === null) return false;
    if (typeof val !== 'string') return true;
    return val.trim().length > 0;
  });
}

export async function handleContactRequest(params: {
  clientIp: string;
  body: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<{ status: number; headers?: Record<string, string>; payload: Record<string, unknown> }> {
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (!webhookUrl || !isAllowedWebhookUrl(webhookUrl)) {
    return {
      status: 503,
      payload: {
        configured: false,
        error:
          'Direct contact form webhook is not configured yet. Please use the Feedback form instead.',
      },
    };
  }

  const rate = checkContactRateLimit(params.clientIp || 'anonymous');
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      payload: {
        configured: true,
        error: 'Too many requests. Please wait a minute before submitting again.',
      },
    };
  }

  if (!params.body || typeof params.body !== 'object' || Array.isArray(params.body)) {
    return {
      status: 400,
      payload: {
        configured: true,
        error: 'Invalid contact request payload.',
      },
    };
  }

  if (hasTriggeredHoneypot(params.body)) {
    return {
      status: 400,
      payload: {
        configured: true,
        spamBlocked: true,
        error: 'Submission rejected by spam protection.',
      },
    };
  }

  const name = typeof params.body.name === 'string' ? params.body.name.trim() : '';
  const email = typeof params.body.email === 'string' ? params.body.email.trim() : '';
  const topic = typeof params.body.topic === 'string' ? params.body.topic.trim() : '';
  const message = typeof params.body.message === 'string' ? params.body.message.trim() : '';

  if (
    name.length < 2 ||
    message.length < 5 ||
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    return {
      status: 400,
      payload: {
        configured: true,
        error:
          'Please provide your name (at least 2 characters), a valid email address, and a technical message (at least 5 characters).',
      },
    };
  }

  if (name.length > 120 || email.length > 160 || topic.length > 120 || message.length > 3000) {
    return {
      status: 400,
      payload: {
        configured: true,
        error: 'Message fields exceed maximum allowed length.',
      },
    };
  }

  const controller = new AbortController();
  const timeoutMs = params.timeoutMs ?? DEFAULT_WEBHOOK_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const upstreamRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        source: 'it-support-contact',
        name,
        email,
        topic: topic || 'General Technical Inquiry',
        message,
        submittedAt: new Date().toISOString(),
      }),
    });

    if (!upstreamRes.ok) {
      return {
        status: 502,
        payload: {
          configured: true,
          error: 'Contact delivery endpoint returned an error. Please try again later.',
        },
      };
    }

    return {
      status: 200,
      payload: {
        configured: true,
        delivered: true,
      },
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 504,
        payload: {
          configured: true,
          timedOut: true,
          error: 'Contact delivery service timed out. Please try again shortly.',
        },
      };
    }
    return {
      status: 502,
      payload: {
        configured: true,
        error: 'Unable to reach contact delivery service. Please try again later.',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed. Use POST.' });
  }

  const forwarded = req.headers?.['x-forwarded-for'];
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.socket?.remoteAddress ||
    'anonymous';

  let parsedBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body || '{}');
      parsedBody =
        parsed && typeof parsed === 'object' && !Array.isArray(parsed)
          ? (parsed as Record<string, unknown>)
          : {};
    } catch {
      return res.status(400).json({ configured: true, error: 'Invalid JSON request body.' });
    }
  } else if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    parsedBody = req.body as Record<string, unknown>;
  }

  const result = await handleContactRequest({ clientIp, body: parsedBody });
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  return res.status(result.status).json(result.payload);
}
