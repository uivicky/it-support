import crypto from 'node:crypto';
import {
  appendGoogleSheetRow,
  escapeHtml,
  extractClientIp,
  hasTriggeredHoneypot,
  isAllowedWebhookUrl,
  isGoogleSheetsConfigured,
  isResendConfigured,
  parseJsonBody,
  postJsonWebhook,
  readGoogleSheetRows,
  sendResendEmail,
  updateGoogleSheetRange,
} from './_lib/integrations';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const subscriberStateMap = new Map<string, { status: 'subscribed' | 'unsubscribed'; topic: string }>();

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const DEFAULT_TIMEOUT_MS = 10_000;
const EPHEMERAL_UNSUBSCRIBE_SECRET = crypto.randomBytes(32).toString('hex');

const VALID_TOPICS = new Set(['helpdesk', 'network', 'cloud', 'all']);

function getUnsubscribeSecret(): string {
  return process.env.NEWSLETTER_UNSUBSCRIBE_SECRET?.trim() || EPHEMERAL_UNSUBSCRIBE_SECRET;
}

export function signNewsletterUnsubscribeToken(email: string): string {
  const cleanEmail = email.trim().toLowerCase();
  return crypto
    .createHmac('sha256', getUnsubscribeSecret())
    .update(cleanEmail)
    .digest('hex');
}

export function verifyNewsletterUnsubscribeToken(email: string, token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const expected = signNewsletterUnsubscribeToken(email);
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(token.trim(), 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

function checkNewsletterRateLimit(clientIp: string): { allowed: boolean; retryAfterSec: number } {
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

export function resetNewsletterStateForTesting(): void {
  rateLimitMap.clear();
  subscriberStateMap.clear();
}

export function isNewsletterConfigured(): boolean {
  const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL?.trim() || '';
  return (
    isGoogleSheetsConfigured() ||
    isResendConfigured() ||
    isAllowedWebhookUrl(webhookUrl)
  );
}

async function syncResendAudienceContact(params: {
  email: string;
  unsubscribed: boolean;
  timeoutMs: number;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const audienceId = process.env.RESEND_AUDIENCE_ID?.trim();
  if (!apiKey || !audienceId) return false;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const res = await fetch(
      `https://api.resend.com/audiences/${encodeURIComponent(audienceId)}/contacts`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          email: params.email,
          unsubscribed: params.unsubscribed,
        }),
      }
    );
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Resend Audience contact sync failed (${res.status}): ${errText.slice(0, 180)}`);
    }
    return true;
  } finally {
    clearTimeout(timer);
  }
}

function getAppBaseUrl(): string {
  const raw = process.env.APP_URL?.trim();
  if (raw && raw !== 'MY_APP_URL') {
    return raw.replace(/\/+$/, '');
  }
  return 'https://it-support-engg.vercel.app';
}

export async function handleNewsletterUnsubscribe(params: {
  email: string;
  token?: string;
  requireToken?: boolean;
  timeoutMs?: number;
}): Promise<{ status: number; payload: Record<string, unknown> }> {
  const cleanEmail = params.email.trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    return {
      status: 400,
      payload: { unsubscribed: false, error: 'Please provide a valid email address.' },
    };
  }

  if (params.requireToken && !verifyNewsletterUnsubscribeToken(cleanEmail, params.token || '')) {
    return {
      status: 403,
      payload: { unsubscribed: false, error: 'Invalid or expired unsubscribe link token.' },
    };
  }

  if (!isNewsletterConfigured()) {
    return {
      status: 503,
      payload: {
        unsubscribed: false,
        configured: false,
        error: 'Newsletter storage is not configured on this server yet.',
      },
    };
  }

  const timeoutMs = params.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const tabName = process.env.GOOGLE_SHEETS_NEWSLETTER_TAB?.trim() || 'Newsletter';
  const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL?.trim() || '';
  const channels: string[] = [];
  const errors: string[] = [];

  if (isGoogleSheetsConfigured()) {
    try {
      const rows = await readGoogleSheetRows({ tabName, range: 'A1:F5000', timeoutMs });
      let foundRowNumber = -1;
      for (let i = 0; i < rows.length; i += 1) {
        if ((rows[i]?.[1] || '').trim().toLowerCase() === cleanEmail) {
          foundRowNumber = i + 1;
        }
      }
      if (foundRowNumber > 0) {
        await updateGoogleSheetRange({
          tabName,
          range: `E${foundRowNumber}:E${foundRowNumber}`,
          values: [['unsubscribed']],
          timeoutMs,
        });
      } else {
        await appendGoogleSheetRow({
          tabName,
          timeoutMs,
          values: [
            `NL-UNSUB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
            cleanEmail,
            'none',
            new Date().toISOString(),
            'unsubscribed',
            'unsubscribe_request',
          ],
        });
      }
      channels.push('google_sheets');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Google Sheets unsubscribe update failed.');
    }
  }

  if (isResendConfigured() && process.env.RESEND_AUDIENCE_ID?.trim()) {
    try {
      await syncResendAudienceContact({ email: cleanEmail, unsubscribed: true, timeoutMs });
      channels.push('resend_audience');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Resend audience unsubscribe sync failed.');
    }
  }

  if (isAllowedWebhookUrl(webhookUrl)) {
    try {
      await postJsonWebhook({
        url: webhookUrl,
        timeoutMs,
        payload: {
          action: 'unsubscribe',
          email: cleanEmail,
          updatedAt: new Date().toISOString(),
        },
      });
      channels.push('webhook');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Newsletter unsubscribe webhook failed.');
    }
  }

  if (channels.length === 0) {
    return {
      status: 502,
      payload: {
        unsubscribed: false,
        error:
          errors[0] || 'Unable to process unsubscribe request right now. Please try again shortly.',
      },
    };
  }

  subscriberStateMap.set(cleanEmail, { status: 'unsubscribed', topic: 'none' });

  return {
    status: 200,
    payload: {
      unsubscribed: true,
      email: cleanEmail,
      channels,
      message: 'You have been unsubscribed from IT SUPPORT email updates.',
    },
  };
}

export async function handleNewsletterRequest(params: {
  clientIp: string;
  body: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<{ status: number; headers?: Record<string, string>; payload: Record<string, unknown> }> {
  const rate = checkNewsletterRateLimit(params.clientIp || 'anonymous');
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      payload: {
        subscribed: false,
        error: 'Too many newsletter requests. Please wait a minute and try again.',
      },
    };
  }

  if (!params.body || typeof params.body !== 'object' || Array.isArray(params.body)) {
    return {
      status: 400,
      payload: { subscribed: false, error: 'Invalid newsletter request payload.' },
    };
  }

  if (hasTriggeredHoneypot(params.body)) {
    return {
      status: 400,
      payload: {
        subscribed: false,
        spamBlocked: true,
        error: 'Subscription rejected by spam protection.',
      },
    };
  }

  if (params.body.action === 'unsubscribe') {
    const email = typeof params.body.email === 'string' ? params.body.email : '';
    const token = typeof params.body.token === 'string' ? params.body.token : undefined;
    return handleNewsletterUnsubscribe({
      email,
      token,
      requireToken: Boolean(token),
      timeoutMs: params.timeoutMs,
    });
  }

  if (!isNewsletterConfigured()) {
    return {
      status: 503,
      payload: {
        subscribed: false,
        configured: false,
        error:
          'Email newsletter storage is not configured on this server yet. You can still save your study track locally.',
      },
    };
  }

  const rawEmail = typeof params.body.email === 'string' ? params.body.email.trim().toLowerCase() : '';
  const rawTopic = typeof params.body.topic === 'string' ? params.body.topic.trim().toLowerCase() : 'all';
  const cleanTopic = VALID_TOPICS.has(rawTopic) ? rawTopic : 'all';
  const cleanSource =
    typeof params.body.source === 'string' && params.body.source.trim()
      ? params.body.source.trim().slice(0, 80)
      : 'website';
  const consentAccepted = params.body.consentAccepted === true;

  if (!rawEmail || rawEmail.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rawEmail)) {
    return {
      status: 400,
      payload: {
        subscribed: false,
        error: 'Please enter a valid email address.',
      },
    };
  }

  if (!consentAccepted) {
    return {
      status: 400,
      payload: {
        subscribed: false,
        error: 'Please confirm email consent before subscribing.',
      },
    };
  }

  const cachedState = subscriberStateMap.get(rawEmail);
  if (cachedState?.status === 'subscribed') {
    return {
      status: 200,
      payload: {
        subscribed: true,
        alreadySubscribed: true,
        email: rawEmail,
        topic: cachedState.topic,
        message: 'You are already subscribed to IT SUPPORT weekly runbook updates.',
      },
    };
  }

  const timeoutMs = params.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const tabName = process.env.GOOGLE_SHEETS_NEWSLETTER_TAB?.trim() || 'Newsletter';
  const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL?.trim() || '';
  const subscriberId = `NL-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;
  const timestamp = new Date().toISOString();

  const channels: string[] = [];
  const errors: string[] = [];

  // Duplicate check in Google Sheets before appending
  if (isGoogleSheetsConfigured()) {
    try {
      const existingRows = await readGoogleSheetRows({ tabName, range: 'A1:F5000', timeoutMs });
      let existingRowIdx = -1;
      let existingStatus = '';
      for (let i = 0; i < existingRows.length; i += 1) {
        if ((existingRows[i]?.[1] || '').trim().toLowerCase() === rawEmail) {
          existingRowIdx = i + 1;
          existingStatus = (existingRows[i]?.[4] || '').trim().toLowerCase();
        }
      }

      if (existingRowIdx > 0 && existingStatus === 'subscribed') {
        subscriberStateMap.set(rawEmail, { status: 'subscribed', topic: cleanTopic });
        return {
          status: 200,
          payload: {
            subscribed: true,
            alreadySubscribed: true,
            email: rawEmail,
            topic: cleanTopic,
            message: 'You are already subscribed to IT SUPPORT weekly runbook updates.',
          },
        };
      }

      if (existingRowIdx > 0 && existingStatus === 'unsubscribed') {
        await updateGoogleSheetRange({
          tabName,
          range: `C${existingRowIdx}:E${existingRowIdx}`,
          values: [[cleanTopic, timestamp, 'subscribed']],
          timeoutMs,
        });
      } else {
        await appendGoogleSheetRow({
          tabName,
          timeoutMs,
          values: [subscriberId, rawEmail, cleanTopic, timestamp, 'subscribed', cleanSource],
        });
      }
      channels.push('google_sheets');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Google Sheets newsletter storage failed.');
    }
  }

  if (isResendConfigured()) {
    try {
      if (process.env.RESEND_AUDIENCE_ID?.trim()) {
        await syncResendAudienceContact({ email: rawEmail, unsubscribed: false, timeoutMs });
        channels.push('resend_audience');
      }

      const unsubToken = signNewsletterUnsubscribeToken(rawEmail);
      const unsubUrl = `${getAppBaseUrl()}/api/newsletter?action=unsubscribe&email=${encodeURIComponent(
        rawEmail
      )}&token=${encodeURIComponent(unsubToken)}`;
      const safeTopicLabel = escapeHtml(cleanTopic);

      await sendResendEmail({
        to: rawEmail,
        timeoutMs,
        subject: 'Welcome to IT SUPPORT Weekly Troubleshooting Updates',
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="margin:0 0 12px;color:#0f172a;">You are subscribed to IT SUPPORT</h2>
            <p style="color:#334155;line-height:1.6;">
              Thanks for joining IT SUPPORT! You selected the <strong>${safeTopicLabel}</strong> focus track. We share practical Windows, Networking, Linux, Active Directory, and Microsoft 365 troubleshooting runbooks without spam.
            </p>
            <p style="margin-top:20px;">
              <a href="${getAppBaseUrl()}/issues" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:8px;font-weight:600;">Browse 325+ IT Runbooks</a>
            </p>
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
            <p style="font-size:12px;color:#64748b;">
              You received this email because you opted in on IT SUPPORT. Need to stop emails?
              <a href="${unsubUrl}" style="color:#0284c7;">Unsubscribe in one click</a>.
            </p>
          </div>
        `,
        text: [
          'You are subscribed to IT SUPPORT!',
          `Selected track: ${cleanTopic}`,
          `Explore 325+ IT Runbooks: ${getAppBaseUrl()}/issues`,
          '',
          `Unsubscribe anytime: ${unsubUrl}`,
        ].join('\n'),
      });
      channels.push('resend_email');

      const notifyAdmin =
        process.env.NEWSLETTER_NOTIFY_EMAIL?.trim() || process.env.FEEDBACK_NOTIFY_EMAIL?.trim();
      if (notifyAdmin) {
        await sendResendEmail({
          to: notifyAdmin,
          timeoutMs,
          subject: `[IT SUPPORT Newsletter] New Subscriber (${cleanTopic})`,
          html: `<p>New subscriber: <strong>${escapeHtml(rawEmail)}</strong> (Track: ${safeTopicLabel}, Source: ${escapeHtml(
            cleanSource
          )})</p>`,
          text: `New subscriber: ${rawEmail} (Track: ${cleanTopic}, Source: ${cleanSource})`,
        }).catch(() => {
          // Non-fatal admin alert
        });
      }
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Resend newsletter delivery failed.');
    }
  }

  if (isAllowedWebhookUrl(webhookUrl)) {
    try {
      await postJsonWebhook({
        url: webhookUrl,
        timeoutMs,
        payload: {
          action: 'subscribe',
          subscriberId,
          email: rawEmail,
          topic: cleanTopic,
          source: cleanSource,
          subscribedAt: timestamp,
        },
      });
      channels.push('webhook');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Newsletter webhook failed.');
    }
  }

  if (channels.length === 0) {
    return {
      status: 502,
      payload: {
        subscribed: false,
        error:
          errors[0] ||
          'We could not complete your subscription right now. Please try again in a moment.',
      },
    };
  }

  subscriberStateMap.set(rawEmail, { status: 'subscribed', topic: cleanTopic });

  return {
    status: 200,
    payload: {
      subscribed: true,
      alreadySubscribed: false,
      subscriberId,
      email: rawEmail,
      topic: cleanTopic,
      channels,
      message: 'You are subscribed! Watch your inbox for practical IT troubleshooting updates.',
    },
  };
}

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    const action = typeof req.query?.action === 'string' ? req.query.action : '';
    if (action !== 'unsubscribe') {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ configured: isNewsletterConfigured() });
    }

    const email = typeof req.query?.email === 'string' ? req.query.email : '';
    const token = typeof req.query?.token === 'string' ? req.query.token : '';
    const result = await handleNewsletterUnsubscribe({
      email,
      token,
      requireToken: true,
    });

    const accept = String(req.headers?.accept || '');
    if (accept.includes('application/json')) {
      return res.status(result.status).json(result.payload);
    }

    const ok = result.status === 200;
    const message = escapeHtml(
      String(result.payload.message || result.payload.error || 'Unsubscribe processed.')
    );
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(result.status).send(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>Newsletter Preferences | IT SUPPORT</title></head>
<body style="font-family:Inter,Arial,sans-serif;background:#06070d;color:#e9ebf7;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;">
  <div style="max-width:460px;background:#0d101b;border:1px solid #242e4e;border-radius:16px;padding:28px;text-align:center;">
    <h1 style="margin:0 0 12px;font-size:20px;color:${ok ? '#27d3f0' : '#fbbf24'};">${
      ok ? 'Unsubscribed Successfully' : 'Unsubscribe Error'
    }</h1>
    <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#cbd5e1;">${message}</p>
    <a href="/" style="display:inline-block;background:#27d3f0;color:#06070d;font-weight:700;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px;">Return to IT SUPPORT</a>
  </div>
</body>
</html>`);
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ subscribed: false, error: 'Method Not Allowed. Use POST.' });
  }

  const clientIp = extractClientIp(req);
  const parsed = parseJsonBody(req);
  if (!parsed.ok) {
    return res.status(400).json({ subscribed: false, error: 'Invalid JSON request body.' });
  }

  const result = await handleNewsletterRequest({ clientIp, body: parsed.body });
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  return res.status(result.status).json(result.payload);
}
