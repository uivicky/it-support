import crypto from 'node:crypto';

const DEFAULT_TIMEOUT_MS = 10_000;

const cachedTokens = new Map<string, { accessToken: string; expiresAtMs: number }>();

export function resetGoogleTokenCacheForTesting(): void {
  cachedTokens.clear();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeSheetCell(value: string): string {
  const clean = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (!clean) return '';
  // Guard against spreadsheet formula injection (=, +, -, @, leading tab/CR)
  if (/^[=+@\t\r]/.test(clean) || (/^-/.test(clean) && !/^-\d+(\.\d+)?$/.test(clean))) {
    return `'${clean}`;
  }
  return clean;
}

export function isAllowedWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username !== '' || parsed.password !== '') return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('10.') ||
      host.startsWith('127.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      host.startsWith('fe80:') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function hasTriggeredHoneypot(body: Record<string, unknown>): boolean {
  const trapKeys = ['website', 'honeypot', 'company_website', 'hp_field'];
  return trapKeys.some((key) => {
    const val = body[key];
    if (val === undefined || val === null) return false;
    if (typeof val !== 'string') return true;
    return val.trim().length > 0;
  });
}

export function extractClientIp(req: any): string {
  const forwarded = req?.headers?.['x-forwarded-for'];
  return (
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req?.ip ||
    req?.socket?.remoteAddress ||
    'anonymous'
  );
}

export function parseJsonBody(req: any): { ok: true; body: Record<string, unknown> } | { ok: false } {
  if (typeof req?.body === 'string') {
    try {
      const parsed = JSON.parse(req.body || '{}');
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return { ok: true, body: parsed as Record<string, unknown> };
      }
      return { ok: false };
    } catch {
      return { ok: false };
    }
  }
  if (req?.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return { ok: true, body: req.body as Record<string, unknown> };
  }
  return { ok: true, body: {} };
}

export function getGoogleSheetsCredentials(): {
  spreadsheetId: string;
  serviceAccountEmail: string;
  privateKey: string;
} | null {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim() || '';
  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() || '';
  const rawKey = process.env.GOOGLE_PRIVATE_KEY?.trim() || '';
  const privateKey = rawKey.replace(/\\n/g, '\n');

  if (!spreadsheetId || !serviceAccountEmail || !privateKey) {
    return null;
  }
  return { spreadsheetId, serviceAccountEmail, privateKey };
}

export function isGoogleSheetsConfigured(): boolean {
  return getGoogleSheetsCredentials() !== null;
}

export function getGoogleSearchConsoleCredentials(): {
  siteUrl: string;
  serviceAccountEmail: string;
  privateKey: string;
} | null {
  const siteUrl = process.env.GSC_SITE_URL?.trim() || '';
  const serviceAccountEmail =
    process.env.GSC_SERVICE_ACCOUNT_EMAIL?.trim() ||
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() ||
    '';
  const rawKey =
    process.env.GSC_PRIVATE_KEY?.trim() || process.env.GOOGLE_PRIVATE_KEY?.trim() || '';
  const privateKey = rawKey.replace(/\\n/g, '\n');

  if (!siteUrl || !serviceAccountEmail || !privateKey) {
    return null;
  }
  return { siteUrl, serviceAccountEmail, privateKey };
}

export function isGoogleSearchConsoleConfigured(): boolean {
  return getGoogleSearchConsoleCredentials() !== null;
}

export async function getGoogleServiceAccountToken(params: {
  serviceAccountEmail: string;
  privateKey: string;
  scope: string;
  cacheSuffix?: string;
  timeoutMs?: number;
}): Promise<string> {
  const cacheKey = `${params.serviceAccountEmail}:${params.scope}:${params.cacheSuffix || ''}`;
  const now = Date.now();
  const cached = cachedTokens.get(cacheKey);
  if (cached && cached.expiresAtMs - 60_000 > now) {
    return cached.accessToken;
  }

  const nowSec = Math.floor(now / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claims = Buffer.from(
    JSON.stringify({
      iss: params.serviceAccountEmail,
      scope: params.scope,
      aud: 'https://oauth2.googleapis.com/token',
      exp: nowSec + 3600,
      iat: nowSec,
    })
  ).toString('base64url');

  const signingInput = `${header}.${claims}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(params.privateKey, 'base64url');
  const assertion = `${signingInput}.${signature}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: controller.signal,
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    });

    const data = (await tokenRes.json().catch(() => ({}))) as {
      access_token?: string;
      expires_in?: number;
      error_description?: string;
      error?: string;
    };

    if (!tokenRes.ok || !data.access_token) {
      throw new Error(
        data.error_description || data.error || `Google OAuth token exchange failed (${tokenRes.status}).`
      );
    }

    const expiresInSec = typeof data.expires_in === 'number' ? data.expires_in : 3600;
    cachedTokens.set(cacheKey, {
      accessToken: data.access_token,
      expiresAtMs: Date.now() + expiresInSec * 1000,
    });
    return data.access_token;
  } finally {
    clearTimeout(timer);
  }
}

export async function getGoogleAccessToken(timeoutMs = DEFAULT_TIMEOUT_MS): Promise<string> {
  const creds = getGoogleSheetsCredentials();
  if (!creds) {
    throw new Error('Google Sheets credentials are not configured.');
  }

  return getGoogleServiceAccountToken({
    serviceAccountEmail: creds.serviceAccountEmail,
    privateKey: creds.privateKey,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    cacheSuffix: creds.spreadsheetId,
    timeoutMs,
  });
}

export async function appendGoogleSheetRow(params: {
  tabName: string;
  values: string[];
  timeoutMs?: number;
}): Promise<void> {
  const creds = getGoogleSheetsCredentials();
  if (!creds) {
    throw new Error('Google Sheets credentials are not configured.');
  }

  const timeoutMs = params.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const accessToken = await getGoogleAccessToken(timeoutMs);
  const safeTab = params.tabName.replace(/[^\w\s-]/g, '').trim() || 'Feedback';
  const range = `'${safeTab}'!A1`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    creds.spreadsheetId
  )}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        majorDimension: 'ROWS',
        values: [params.values.map((v) => sanitizeSheetCell(v))],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw new Error(`Google Sheets append failed (${res.status}): ${errBody.slice(0, 200)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export async function readGoogleSheetRows(params: {
  tabName: string;
  range?: string;
  timeoutMs?: number;
}): Promise<string[][]> {
  const creds = getGoogleSheetsCredentials();
  if (!creds) return [];

  const timeoutMs = params.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const accessToken = await getGoogleAccessToken(timeoutMs);
  const safeTab = params.tabName.replace(/[^\w\s-]/g, '').trim() || 'Newsletter';
  const cellRange = params.range || 'A1:F5000';
  const fullRange = `'${safeTab}'!${cellRange}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    creds.spreadsheetId
  )}/values/${encodeURIComponent(fullRange)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const data = (await res.json().catch(() => ({}))) as { values?: unknown };
    if (!Array.isArray(data.values)) return [];
    return data.values.map((row) =>
      Array.isArray(row) ? row.map((cell) => String(cell ?? '')) : []
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function updateGoogleSheetRange(params: {
  tabName: string;
  range: string;
  values: string[][];
  timeoutMs?: number;
}): Promise<void> {
  const creds = getGoogleSheetsCredentials();
  if (!creds) return;

  const timeoutMs = params.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const accessToken = await getGoogleAccessToken(timeoutMs);
  const safeTab = params.tabName.replace(/[^\w\s-]/g, '').trim() || 'Newsletter';
  const fullRange = `'${safeTab}'!${params.range}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    creds.spreadsheetId
  )}/values/${encodeURIComponent(fullRange)}?valueInputOption=USER_ENTERED`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        majorDimension: 'ROWS',
        values: params.values.map((row) => row.map((v) => sanitizeSheetCell(v))),
      }),
    });
    if (!res.ok) {
      throw new Error(`Google Sheets update failed (${res.status}).`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export function isResendConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export async function sendResendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  timeoutMs?: number;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured.');
  }
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() || 'IT SUPPORT <onboarding@resend.dev>';
  const toList = Array.isArray(params.to) ? params.to : [params.to];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        from,
        to: toList,
        subject: params.subject,
        html: params.html,
        text: params.text,
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Resend email delivery failed (${res.status}): ${errText.slice(0, 200)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export async function postJsonWebhook(params: {
  url: string;
  payload: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<void> {
  if (!isAllowedWebhookUrl(params.url)) {
    throw new Error('Webhook URL is not an allowed HTTPS endpoint.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  try {
    const res = await fetch(params.url.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(params.payload),
    });

    if (!res.ok) {
      throw new Error(`Webhook responded with HTTP ${res.status}.`);
    }
  } finally {
    clearTimeout(timer);
  }
}
