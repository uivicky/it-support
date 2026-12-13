import crypto from 'node:crypto';
import {
  DEFAULT_PUBLIC_GOOGLE_FORM_URL,
  normalizeGoogleFormEntryId,
  normalizeGoogleFormResponseUrl,
} from '../src/utils/siteConfig';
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
  sendResendEmail,
} from './_lib/integrations';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const recentSubmissionHashes = new Map<string, number>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const DEDUP_WINDOW_MS = 120_000;
const DEFAULT_GOOGLE_TIMEOUT_MS = 10_000;

export interface ParsedGoogleFormField {
  title: string;
  entryId: string;
  questionType: number;
  required: boolean;
}

export interface GoogleFormInspectionResult {
  configured: boolean;
  formUrl: string;
  actionUrl: string;
  acceptingResponses: boolean;
  requiresSignIn: boolean;
  collectsEmail: boolean;
  fbzx?: string;
  fields: ParsedGoogleFormField[];
  matchedEntries: {
    nameEntry?: string;
    locationEntry?: string;
    descriptionEntry?: string;
  };
  statusReason?: string;
}

function checkFeedbackRateLimit(clientIp: string): { allowed: boolean; retryAfterSec: number } {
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

function computeSubmissionDigest(name: string, location: string, description: string): string {
  return crypto
    .createHash('sha256')
    .update(
      `${name.toLowerCase().trim()}|${location.toLowerCase().trim()}|${description.toLowerCase().trim()}`
    )
    .digest('hex');
}

function isDuplicateSubmission(name: string, location: string, description: string): boolean {
  const now = Date.now();
  for (const [key, expiresAt] of recentSubmissionHashes.entries()) {
    if (expiresAt <= now) {
      recentSubmissionHashes.delete(key);
    }
  }
  const digest = computeSubmissionDigest(name, location, description);
  const existingExpiry = recentSubmissionHashes.get(digest);
  return Boolean(existingExpiry && existingExpiry > now);
}

function markSubmissionDelivered(name: string, location: string, description: string): void {
  const digest = computeSubmissionDigest(name, location, description);
  recentSubmissionHashes.set(digest, Date.now() + DEDUP_WINDOW_MS);
}

function generateSubmissionId(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `FB-${datePart}-${randPart}`;
}

export function resetFeedbackRateLimitForTesting(): void {
  rateLimitMap.clear();
  recentSubmissionHashes.clear();
}

export function isFeedbackStorageConfigured(): boolean {
  const notifyEmail = process.env.FEEDBACK_NOTIFY_EMAIL?.trim();
  const webhookUrl = process.env.FEEDBACK_WEBHOOK_URL?.trim() || '';
  return (
    isGoogleSheetsConfigured() ||
    (isResendConfigured() && Boolean(notifyEmail)) ||
    isAllowedWebhookUrl(webhookUrl)
  );
}

export function getConfiguredFeedbackFormUrls(): {
  viewFormUrl: string;
  actionUrl: string;
} {
  const raw =
    process.env.GOOGLE_FEEDBACK_FORM_URL?.trim() ||
    process.env.VITE_GOOGLE_FEEDBACK_FORM_URL?.trim() ||
    DEFAULT_PUBLIC_GOOGLE_FORM_URL;

  const actionUrl =
    normalizeGoogleFormResponseUrl(raw) ||
    normalizeGoogleFormResponseUrl(DEFAULT_PUBLIC_GOOGLE_FORM_URL)!;

  const viewFormUrl = actionUrl.replace(/\/formResponse$/, '/viewform');
  return { viewFormUrl, actionUrl };
}

export function isAllowedGoogleFormsInspectionUrl(rawUrl: string): string | undefined {
  const responseUrl = normalizeGoogleFormResponseUrl(rawUrl);
  if (!responseUrl) return undefined;
  return responseUrl.replace(/\/formResponse$/, '/viewform');
}

function readConfiguredEntryIdsFromEnv(): {
  nameEntry?: string;
  locationEntry?: string;
  descriptionEntry?: string;
} {
  return {
    nameEntry: normalizeGoogleFormEntryId(
      process.env.GOOGLE_FORM_ENTRY_NAME || process.env.VITE_GOOGLE_FORM_ENTRY_NAME
    ),
    locationEntry: normalizeGoogleFormEntryId(
      process.env.GOOGLE_FORM_ENTRY_LOCATION || process.env.VITE_GOOGLE_FORM_ENTRY_LOCATION
    ),
    descriptionEntry: normalizeGoogleFormEntryId(
      process.env.GOOGLE_FORM_ENTRY_DESCRIPTION || process.env.VITE_GOOGLE_FORM_ENTRY_DESCRIPTION
    ),
  };
}

function extractBalancedJsonArray(source: string, startBracketIdx: number): string | undefined {
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startBracketIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '[') {
      depth += 1;
    } else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(startBracketIdx, i + 1);
      }
    }
  }
  return undefined;
}

export function matchThreeFeedbackEntryIds(fields: ParsedGoogleFormField[]): {
  nameEntry?: string;
  locationEntry?: string;
  descriptionEntry?: string;
} {
  let nameEntry: string | undefined;
  let locationEntry: string | undefined;
  let descriptionEntry: string | undefined;

  for (const field of fields) {
    const title = field.title.toLowerCase().trim();
    if (!nameEntry && (title === 'your name' || /\bname\b/.test(title))) {
      nameEntry = field.entryId;
      continue;
    }
    if (
      !locationEntry &&
      (title.includes('location') || title.includes('city') || title.includes('country'))
    ) {
      locationEntry = field.entryId;
      continue;
    }
    if (
      !descriptionEntry &&
      (title.includes('description') ||
        title.includes('suggestion') ||
        title.includes('feedback') ||
        title.includes('message') ||
        title.includes('comment'))
    ) {
      descriptionEntry = field.entryId;
    }
  }

  if ((!nameEntry || !locationEntry || !descriptionEntry) && fields.length === 3) {
    const allText = fields.every((f) => f.questionType === 0 || f.questionType === 1);
    if (allText) {
      nameEntry = nameEntry || fields[0]?.entryId;
      locationEntry = locationEntry || fields[1]?.entryId;
      descriptionEntry = descriptionEntry || fields[2]?.entryId;
    }
  }

  return { nameEntry, locationEntry, descriptionEntry };
}

export function extractGoogleFormInspection(params: {
  formUrl: string;
  actionUrl: string;
  status: number;
  locationHeader?: string;
  html: string;
}): GoogleFormInspectionResult {
  const { formUrl, actionUrl, status, locationHeader = '', html } = params;
  const lowerLocation = locationHeader.toLowerCase();
  const lowerHtml = html.toLowerCase();

  if (
    lowerLocation.includes('accounts.google.com') ||
    lowerLocation.includes('servicelogin') ||
    lowerHtml.includes('accounts.google.com/servicelogin')
  ) {
    return {
      configured: true,
      formUrl,
      actionUrl,
      acceptingResponses: false,
      requiresSignIn: true,
      collectsEmail: true,
      fields: [],
      matchedEntries: {},
      statusReason:
        'This Google Form currently requires visitors to sign in to Google. Disable sign-in restrictions ("Limit to 1 response" and "Verified email collection") in Google Form Settings.',
    };
  }

  if (
    lowerLocation.includes('/closedform') ||
    lowerHtml.includes('/closedform') ||
    lowerHtml.includes('no longer accepting responses')
  ) {
    return {
      configured: true,
      formUrl,
      actionUrl,
      acceptingResponses: false,
      requiresSignIn: false,
      collectsEmail: false,
      fields: [],
      matchedEntries: {},
      statusReason:
        'This Google Form is currently closed and not accepting responses. Enable "Accepting responses" in the Google Form Responses tab.',
    };
  }

  if (status >= 400) {
    return {
      configured: true,
      formUrl,
      actionUrl,
      acceptingResponses: false,
      requiresSignIn: false,
      collectsEmail: false,
      fields: [],
      matchedEntries: {},
      statusReason: `Google Forms returned HTTP ${status} when loading the public form.`,
    };
  }

  const fbzxMatch = html.match(/name="fbzx"\s+value="([^"]+)"/i);
  const fbzx = fbzxMatch?.[1];

  const collectsEmailInput =
    /name="emailAddress"/i.test(html) ||
    /type="email"[^>]*name="emailAddress"/i.test(html);

  const marker = 'var FB_PUBLIC_LOAD_DATA_';
  const markerIdx = html.indexOf(marker);
  const fields: ParsedGoogleFormField[] = [];

  if (markerIdx !== -1) {
    const eqIdx = html.indexOf('=', markerIdx);
    const arrStart = eqIdx !== -1 ? html.indexOf('[', eqIdx) : -1;
    if (arrStart !== -1) {
      const jsonText = extractBalancedJsonArray(html, arrStart);
      if (jsonText) {
        try {
          const parsed = JSON.parse(jsonText) as unknown[];
          const formMeta = Array.isArray(parsed?.[1]) ? (parsed[1] as unknown[]) : [];
          const items = Array.isArray(formMeta?.[1]) ? (formMeta[1] as unknown[]) : [];

          for (const rawItem of items) {
            if (!Array.isArray(rawItem)) continue;
            const title = typeof rawItem[1] === 'string' ? rawItem[1].trim() : '';
            const questionType = typeof rawItem[3] === 'number' ? rawItem[3] : -1;
            const inputs = Array.isArray(rawItem[4]) ? (rawItem[4] as unknown[]) : [];
            const firstInput = Array.isArray(inputs[0]) ? (inputs[0] as unknown[]) : [];
            const numericEntryId = firstInput[0];
            const required = firstInput[2] === 1;

            if (
              (typeof numericEntryId === 'number' || typeof numericEntryId === 'string') &&
              /^\d{3,20}$/.test(String(numericEntryId))
            ) {
              fields.push({
                title: title || `Question ${numericEntryId}`,
                entryId: `entry.${numericEntryId}`,
                questionType,
                required,
              });
            }
          }
        } catch {
          // Leave fields empty if Google payload cannot be parsed
        }
      }
    }
  }

  const matchedEntries = matchThreeFeedbackEntryIds(fields);

  let statusReason: string | undefined;
  if (collectsEmailInput) {
    statusReason =
      'This Google Form collects respondent email addresses. Turn off "Collect email addresses" in Google Form Settings so visitors can submit anonymously.';
  } else if (fields.length === 0) {
    statusReason =
      'The form responded without readable question metadata. Ensure it is open and published as a standard public Google Form.';
  } else if (
    !matchedEntries.nameEntry ||
    !matchedEntries.locationEntry ||
    !matchedEntries.descriptionEntry
  ) {
    statusReason =
      'Found open Google Form, but could not match all 3 required questions (Your Name, Your Location, Description & Suggestions).';
  }

  return {
    configured: true,
    formUrl,
    actionUrl,
    acceptingResponses: !collectsEmailInput,
    requiresSignIn: false,
    collectsEmail: collectsEmailInput,
    fbzx,
    fields,
    matchedEntries,
    statusReason,
  };
}

export async function inspectPublicGoogleForm(
  viewFormUrl: string,
  timeoutMs = DEFAULT_GOOGLE_TIMEOUT_MS
): Promise<GoogleFormInspectionResult> {
  const actionUrl = normalizeGoogleFormResponseUrl(viewFormUrl);
  if (!actionUrl) {
    throw new Error('Invalid Google Form URL.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(viewFormUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': 'IT-SUPPORT-Feedback-Verifier/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    const locationHeader = res.headers.get('location') || '';
    const html = await res.text();
    return extractGoogleFormInspection({
      formUrl: viewFormUrl,
      actionUrl,
      status: res.status,
      locationHeader,
      html,
    });
  } finally {
    clearTimeout(timer);
  }
}

export function isGoogleFormSubmissionAccepted(params: {
  status: number;
  locationHeader?: string;
  html: string;
}): { accepted: boolean; reason?: string } {
  const { status, locationHeader = '', html } = params;
  const lowerLocation = locationHeader.toLowerCase();
  const lowerHtml = html.toLowerCase();

  if (
    lowerLocation.includes('/closedform') ||
    lowerHtml.includes('/closedform') ||
    lowerHtml.includes('no longer accepting responses')
  ) {
    return {
      accepted: false,
      reason:
        'This Google Form is currently closed and not accepting responses. Please ask the site owner to enable "Accepting responses" in Google Forms.',
    };
  }

  if (
    lowerLocation.includes('accounts.google.com') ||
    lowerLocation.includes('servicelogin') ||
    lowerHtml.includes('accounts.google.com/servicelogin')
  ) {
    return {
      accepted: false,
      reason:
        'This Google Form requires Google sign-in. Public anonymous submissions are blocked by the form settings.',
    };
  }

  if (status >= 300 && status < 400) {
    return {
      accepted: false,
      reason: 'Google Forms redirected the submission instead of recording it.',
    };
  }

  if (status !== 200) {
    return {
      accepted: false,
      reason: `Google Forms rejected the submission (HTTP ${status}).`,
    };
  }

  if (
    lowerHtml.includes('freebirdformviewerviewitemsitemerrormessage') ||
    lowerHtml.includes('this is a required question')
  ) {
    return {
      accepted: false,
      reason: 'Google Forms reported missing or invalid required question fields.',
    };
  }

  const hasConfirmationMarker =
    lowerHtml.includes('your response has been recorded') ||
    lowerHtml.includes('freebirdformviewerviewresponseconfirmationmessage') ||
    lowerHtml.includes('freebirdformviewerviewresponselinkscontainer') ||
    lowerHtml.includes('submit another response') ||
    (lowerHtml.includes('/formresponse"') && !lowerHtml.includes('var fb_public_load_data_'));

  if (!hasConfirmationMarker) {
    return {
      accepted: false,
      reason: 'Google Forms did not confirm that the response was recorded.',
    };
  }

  return { accepted: true };
}

export async function handleFeedbackInspectRequest(params: {
  formUrl?: string;
  timeoutMs?: number;
}): Promise<{ status: number; payload: Record<string, unknown> }> {
  const requestedUrl = params.formUrl?.trim();
  const targetViewUrl = requestedUrl
    ? isAllowedGoogleFormsInspectionUrl(requestedUrl)
    : getConfiguredFeedbackFormUrls().viewFormUrl;

  if (!targetViewUrl) {
    return {
      status: 400,
      payload: {
        error: 'Only valid https://docs.google.com/forms/d/... URLs can be inspected.',
      },
    };
  }

  try {
    const inspection = await inspectPublicGoogleForm(targetViewUrl, params.timeoutMs);
    return {
      status: 200,
      payload: inspection as unknown as Record<string, unknown>,
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 504,
        payload: { error: 'Timed out while inspecting the Google Form.' },
      };
    }
    return {
      status: 502,
      payload: { error: 'Unable to reach Google Forms to inspect form fields.' },
    };
  }
}

async function submitViaPublicGoogleForm(params: {
  visitorName: string;
  visitorLocation: string;
  suggestions: string;
  submissionId: string;
  timeoutMs: number;
}): Promise<{ status: number; payload: Record<string, unknown> }> {
  const { viewFormUrl, actionUrl } = getConfiguredFeedbackFormUrls();
  const envEntries = readConfiguredEntryIdsFromEnv();

  let nameEntry = envEntries.nameEntry;
  let locationEntry = envEntries.locationEntry;
  let descriptionEntry = envEntries.descriptionEntry;
  let fbzx: string | undefined;

  try {
    const inspection = await inspectPublicGoogleForm(viewFormUrl, params.timeoutMs);

    if (inspection.requiresSignIn) {
      return {
        status: 503,
        payload: {
          accepted: false,
          code: 'GOOGLE_FORM_REQUIRES_SIGNIN',
          error:
            inspection.statusReason ||
            'The connected Google Form currently requires Google sign-in. Please disable sign-in restrictions so public visitors can submit.',
        },
      };
    }

    if (!inspection.acceptingResponses && inspection.collectsEmail) {
      return {
        status: 503,
        payload: {
          accepted: false,
          code: 'GOOGLE_FORM_COLLECTS_EMAIL',
          error:
            inspection.statusReason ||
            'The connected Google Form is configured to collect email addresses. Disable email collection in Google Form Settings.',
        },
      };
    }

    if (!inspection.acceptingResponses) {
      return {
        status: 503,
        payload: {
          accepted: false,
          code: 'GOOGLE_FORM_CLOSED',
          error:
            inspection.statusReason ||
            'Feedback storage is not configured yet and the fallback Google Form is closed.',
        },
      };
    }

    nameEntry = nameEntry || inspection.matchedEntries.nameEntry;
    locationEntry = locationEntry || inspection.matchedEntries.locationEntry;
    descriptionEntry = descriptionEntry || inspection.matchedEntries.descriptionEntry;
    fbzx = inspection.fbzx;
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 504,
        payload: {
          accepted: false,
          error: 'Timed out while connecting to the feedback destination. Please try again shortly.',
        },
      };
    }
    return {
      status: 502,
      payload: {
        accepted: false,
        error: 'Unable to reach feedback storage right now. Please try again later.',
      },
    };
  }

  if (!nameEntry || !locationEntry || !descriptionEntry) {
    return {
      status: 503,
      payload: {
        accepted: false,
        code: 'GOOGLE_FORM_ENTRY_IDS_MISSING',
        error:
          'Unable to match the 3 Google Form question entry IDs (Your Name, Your Location, Description & Suggestions).',
      },
    };
  }

  const formBody = new URLSearchParams();
  formBody.set(nameEntry, params.visitorName);
  formBody.set(locationEntry, params.visitorLocation);
  formBody.set(descriptionEntry, params.suggestions);
  if (fbzx) {
    formBody.set('fbzx', fbzx);
    formBody.set('fvv', '1');
    formBody.set('pageHistory', '0');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    const submitRes = await fetch(actionUrl, {
      method: 'POST',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': 'IT-SUPPORT-Feedback-Verifier/1.0',
      },
      body: formBody.toString(),
    });

    const locationHeader = submitRes.headers.get('location') || '';
    const html = await submitRes.text();
    const verification = isGoogleFormSubmissionAccepted({
      status: submitRes.status,
      locationHeader,
      html,
    });

    if (!verification.accepted) {
      return {
        status: submitRes.status === 400 ? 400 : 502,
        payload: {
          accepted: false,
          error:
            verification.reason ||
            'Google Forms did not accept this submission. Please verify the form settings.',
        },
      };
    }

    markSubmissionDelivered(params.visitorName, params.visitorLocation, params.suggestions);

    return {
      status: 200,
      payload: {
        accepted: true,
        submissionId: params.submissionId,
        destination: 'google_forms',
        channels: ['google_forms'],
      },
    };
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        status: 504,
        payload: {
          accepted: false,
          error: 'Feedback submission timed out. Please try again.',
        },
      };
    }
    return {
      status: 502,
      payload: {
        accepted: false,
        error: 'Unable to submit feedback right now. Please try again later.',
      },
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function handleFeedbackRequest(params: {
  clientIp: string;
  body: Record<string, unknown>;
  timeoutMs?: number;
}): Promise<{ status: number; headers?: Record<string, string>; payload: Record<string, unknown> }> {
  const rate = checkFeedbackRateLimit(params.clientIp || 'anonymous');
  if (!rate.allowed) {
    return {
      status: 429,
      headers: { 'Retry-After': String(rate.retryAfterSec) },
      payload: {
        accepted: false,
        error: 'Too many feedback submissions. Please wait a minute before trying again.',
      },
    };
  }

  if (!params.body || typeof params.body !== 'object' || Array.isArray(params.body)) {
    return {
      status: 400,
      payload: {
        accepted: false,
        error: 'Invalid feedback payload.',
      },
    };
  }

  if (hasTriggeredHoneypot(params.body)) {
    return {
      status: 400,
      payload: {
        accepted: false,
        spamBlocked: true,
        error: 'Submission rejected by spam protection.',
      },
    };
  }

  const visitorName =
    typeof params.body.visitorName === 'string' ? params.body.visitorName.trim() : '';
  const visitorLocation =
    typeof params.body.visitorLocation === 'string' ? params.body.visitorLocation.trim() : '';
  const suggestions =
    typeof params.body.suggestions === 'string' ? params.body.suggestions.trim() : '';
  const userExperience =
    typeof params.body.userExperience === 'string' && params.body.userExperience.trim()
      ? params.body.userExperience.trim().slice(0, 60)
      : 'General Feedback';
  const pagePath =
    typeof params.body.pagePath === 'string' && params.body.pagePath.trim()
      ? params.body.pagePath.trim().slice(0, 200)
      : '/';

  if (!visitorName || !visitorLocation || !suggestions) {
    return {
      status: 400,
      payload: {
        accepted: false,
        error: 'Please complete Your Name, Your Location, and Description & Suggestions.',
      },
    };
  }

  if (visitorName.length < 2 || visitorLocation.length < 2 || suggestions.length < 5) {
    return {
      status: 400,
      payload: {
        accepted: false,
        error: 'Please enter a valid name, location, and at least 5 characters of feedback.',
      },
    };
  }

  if (visitorName.length > 120 || visitorLocation.length > 160 || suggestions.length > 3000) {
    return {
      status: 400,
      payload: {
        accepted: false,
        error: 'Feedback fields exceed maximum allowed length.',
      },
    };
  }

  if (isDuplicateSubmission(visitorName, visitorLocation, suggestions)) {
    return {
      status: 409,
      payload: {
        accepted: false,
        duplicate: true,
        error: 'We already received this exact feedback moments ago. Thank you!',
      },
    };
  }

  const submissionId = generateSubmissionId();
  const timestamp = new Date().toISOString();
  const timeoutMs = params.timeoutMs ?? DEFAULT_GOOGLE_TIMEOUT_MS;

  const sheetsReady = isGoogleSheetsConfigured();
  const notifyEmail = process.env.FEEDBACK_NOTIFY_EMAIL?.trim() || '';
  const resendReady = isResendConfigured() && Boolean(notifyEmail);
  const webhookUrl = process.env.FEEDBACK_WEBHOOK_URL?.trim() || '';
  const webhookReady = isAllowedWebhookUrl(webhookUrl);

  // If no structured storage or email notification backend is configured, fall back cleanly to Google Form verification
  if (!sheetsReady && !resendReady && !webhookReady) {
    return submitViaPublicGoogleForm({
      visitorName,
      visitorLocation,
      suggestions,
      submissionId,
      timeoutMs,
    });
  }

  const deliveredChannels: string[] = [];
  const errors: string[] = [];

  if (sheetsReady) {
    try {
      const feedbackTab = process.env.GOOGLE_SHEETS_FEEDBACK_TAB?.trim() || 'Feedback';
      await appendGoogleSheetRow({
        tabName: feedbackTab,
        timeoutMs,
        values: [
          submissionId,
          timestamp,
          visitorName,
          visitorLocation,
          suggestions,
          'Received',
          userExperience,
          pagePath,
        ],
      });
      deliveredChannels.push('google_sheets');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Google Sheets storage failed.');
    }
  }

  if (webhookReady) {
    try {
      await postJsonWebhook({
        url: webhookUrl,
        timeoutMs,
        payload: {
          source: 'it-support-feedback',
          submissionId,
          timestamp,
          name: visitorName,
          location: visitorLocation,
          description: suggestions,
          status: 'Received',
          userExperience,
          pagePath,
        },
      });
      deliveredChannels.push('webhook');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Feedback webhook delivery failed.');
    }
  }

  if (resendReady) {
    try {
      const safeName = escapeHtml(visitorName);
      const safeLocation = escapeHtml(visitorLocation);
      const safeExperience = escapeHtml(userExperience);
      const safePage = escapeHtml(pagePath);
      const safeDesc = escapeHtml(suggestions).replace(/\n/g, '<br />');

      await sendResendEmail({
        to: notifyEmail,
        timeoutMs,
        subject: `[IT SUPPORT Feedback] ${submissionId} · ${visitorLocation} (${userExperience})`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="margin:0 0 12px;color:#0f172a;">New IT SUPPORT Visitor Feedback</h2>
            <p style="margin:4px 0;color:#334155;"><strong>Submission ID:</strong> ${submissionId}</p>
            <p style="margin:4px 0;color:#334155;"><strong>Timestamp (UTC):</strong> ${timestamp}</p>
            <p style="margin:4px 0;color:#334155;"><strong>Name:</strong> ${safeName}</p>
            <p style="margin:4px 0;color:#334155;"><strong>Location:</strong> ${safeLocation}</p>
            <p style="margin:4px 0;color:#334155;"><strong>Experience / Category:</strong> ${safeExperience}</p>
            <p style="margin:4px 0;color:#334155;"><strong>Page:</strong> ${safePage}</p>
            <hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />
            <p style="margin:0 0 6px;font-weight:600;color:#0f172a;">Description &amp; Suggestions:</p>
            <div style="background:#f8fafc;padding:12px 14px;border-radius:8px;color:#1e293b;line-height:1.5;">${safeDesc}</div>
          </div>
        `,
        text: [
          `New IT SUPPORT Visitor Feedback`,
          `Submission ID: ${submissionId}`,
          `Timestamp: ${timestamp}`,
          `Name: ${visitorName}`,
          `Location: ${visitorLocation}`,
          `User Experience: ${userExperience}`,
          `Page: ${pagePath}`,
          ``,
          `Description & Suggestions:`,
          suggestions,
        ].join('\n'),
      });
      deliveredChannels.push('email');
    } catch (err: unknown) {
      errors.push(err instanceof Error ? err.message : 'Email notification delivery failed.');
    }
  }

  if (deliveredChannels.length === 0) {
    return {
      status: 502,
      payload: {
        accepted: false,
        error:
          errors[0] ||
          "We couldn't submit your feedback right now. Please try again in a moment.",
      },
    };
  }

  markSubmissionDelivered(visitorName, visitorLocation, suggestions);

  return {
    status: 200,
    payload: {
      accepted: true,
      submissionId,
      timestamp,
      destination: deliveredChannels[0],
      channels: deliveredChannels,
    },
  };
}

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    const formUrl =
      typeof req.query?.formUrl === 'string' ? req.query.formUrl : undefined;
    const result = await handleFeedbackInspectRequest({ formUrl });
    res.setHeader('Cache-Control', 'no-store');
    return res.status(result.status).json(result.payload);
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ accepted: false, error: 'Method Not Allowed. Use POST.' });
  }

  const clientIp = extractClientIp(req);
  const parsed = parseJsonBody(req);
  if (!parsed.ok) {
    return res.status(400).json({ accepted: false, error: 'Invalid JSON request body.' });
  }

  const result = await handleFeedbackRequest({ clientIp, body: parsed.body });
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  return res.status(result.status).json(result.payload);
}
