import { ALL_ISSUES } from '../src/data/issuesIndex';
import { isGeminiConfigured } from './ai/troubleshoot';
import { isFeedbackStorageConfigured } from './feedback';
import { isNewsletterConfigured } from './newsletter';

export default function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method Not Allowed. Use GET.' });
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    status: 'ok',
    aiConfigured: isGeminiConfigured(),
    contactConfigured: Boolean(process.env.CONTACT_WEBHOOK_URL?.trim()),
    feedbackConfigured: isFeedbackStorageConfigured(),
    newsletterConfigured: isNewsletterConfigured(),
    issueCount: ALL_ISSUES.length,
  });
}
