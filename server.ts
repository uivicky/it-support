import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleTroubleshootRequest, isGeminiConfigured } from './api/ai/troubleshoot.ts';
import { handleInlineAiRequest } from './api/ai.ts';
import { handleContactRequest } from './api/contact.ts';
import {
  handleFeedbackInspectRequest,
  handleFeedbackRequest,
  isFeedbackStorageConfigured,
} from './api/feedback.ts';
import { handleIndexNowRequest } from './api/indexnow.ts';
import {
  handleNewsletterRequest,
  handleNewsletterUnsubscribe,
  isNewsletterConfigured,
} from './api/newsletter.ts';
import { handleSearchConsoleRequest } from './api/search-console.ts';
import { resolveAdsTxtResponse } from './api/ads-txt.ts';
import { isGoogleSearchConsoleConfigured } from './api/_lib/integrations.ts';
import { ALL_ISSUES } from './src/data/issuesIndex.ts';
import { CONTENT_LAST_MODIFIED } from './src/utils/seoSchemas.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const STATIC_ROUTES = [
  '/',
  '/beginners',
  '/learning-lab',
  '/challenges',
  '/simulator',
  '/issues',
  '/ai-assistant',
  '/windows-troubleshooting',
  '/networking-solutions',
  '/active-directory-guide',
  '/microsoft-365-guide',
  '/windows-server-guide',
  '/linux-troubleshooting',
  '/azure-cloud-guide',
  '/commands',
  '/networking-tools',
  '/tools',
  '/interview-questions',
  '/job-preparation',
  '/roadmap',
  '/roadmap/it-support-beginner',
  '/roadmap/help-desk-engineer',
  '/roadmap/desktop-support-engineer',
  '/roadmap/windows-support',
  '/roadmap/networking',
  '/roadmap/microsoft-365-administrator',
  '/roadmap/active-directory',
  '/roadmap/linux',
  '/roadmap/system-administrator',
  '/skill-assessment',
  '/resume-builder',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
];

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: isGeminiConfigured(),
      contactConfigured: Boolean(process.env.CONTACT_WEBHOOK_URL?.trim()),
      feedbackConfigured: isFeedbackStorageConfigured(),
      newsletterConfigured: isNewsletterConfigured(),
      searchConsoleConfigured: isGoogleSearchConsoleConfigured(),
      adsenseConfigured: Boolean(
        (process.env.ADSENSE_PUBLISHER_ID || process.env.VITE_ADSENSE_PUBLISHER_ID || '').match(
          /^ca-pub-\d{10,20}$/
        )
      ),
      issueCount: ALL_ISSUES.length,
    });
  });

  app.post('/api/contact', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';
    const result = await handleContactRequest({
      clientIp,
      body: req.body || {},
    });
    res.status(result.status).json(result.payload);
  });

  app.get('/api/feedback', async (req, res) => {
    const formUrl = typeof req.query?.formUrl === 'string' ? req.query.formUrl : undefined;
    const result = await handleFeedbackInspectRequest({ formUrl });
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.payload);
  });

  app.post('/api/feedback', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';
    const result = await handleFeedbackRequest({
      clientIp,
      body: req.body || {},
    });
    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.payload);
  });

  app.get('/api/newsletter', async (req, res) => {
    const action = typeof req.query?.action === 'string' ? req.query.action : '';
    if (action !== 'unsubscribe') {
      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({ configured: isNewsletterConfigured() });
      return;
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
      res.status(result.status).json(result.payload);
      return;
    }

    const ok = result.status === 200;
    const message = String(result.payload.message || result.payload.error || 'Unsubscribe processed.')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    res.status(result.status).type('text/html').send(`<!doctype html>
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
  });

  app.post('/api/newsletter', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';
    const result = await handleNewsletterRequest({
      clientIp,
      body: req.body || {},
    });
    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.payload);
  });

  app.post('/api/ai', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';

    const result = await handleInlineAiRequest({
      clientIp,
      body: req.body || {},
    });

    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.payload);
  });

  app.post('/api/ai/troubleshoot', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';

    const result = await handleTroubleshootRequest({
      clientIp,
      body: req.body || {},
    });

    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.payload);
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL
        : 'https://it-support-engg.vercel.app').replace(/\/$/, '');
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl =
      (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
        ? process.env.APP_URL
        : 'https://it-support-engg.vercel.app').replace(/\/$/, '');
    const lastMod = CONTENT_LAST_MODIFIED;

    const staticEntries = STATIC_ROUTES.map((route) => {
      const priority = route === '/' ? '1.0' : route.includes('troubleshooting') || route === '/issues' ? '0.9' : '0.8';
      return `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    });

    const issueEntries = ALL_ISSUES.map(
      (issue) =>
        `  <url>\n    <loc>${baseUrl}/issues/${issue.slug}</loc>\n    <lastmod>${lastMod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
      ...staticEntries,
      ...issueEntries,
    ].join('\n')}\n</urlset>`;

    res.type('application/xml').send(xml);
  });

  app.get('/ads.txt', (_req, res) => {
    const result = resolveAdsTxtResponse();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).send(result.body);
  });

  app.all('/api/search-console', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';
    const rawDays = Number(req.query?.days ?? req.body?.days);

    const result = await handleSearchConsoleRequest({
      method: req.method,
      headers: req.headers as Record<string, string | string[] | undefined>,
      clientIp,
      days: Number.isFinite(rawDays) ? rawDays : 28,
    });

    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.payload);
  });

  // Authenticated Server-Side IndexNow API route for Bing & Yandex instant indexing
  app.all('/api/indexnow', async (req, res) => {
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
      req.ip ||
      'anonymous';

    const result = await handleIndexNowRequest({
      method: req.method,
      headers: req.headers as Record<string, string | string[] | undefined>,
      clientIp,
      body: req.body,
    });

    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.payload);
  });

  const publicPath = path.join(__dirname, 'public');
  app.use(express.static(publicPath));

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use((req, res, next) => {
      if (req.path.length > 1 && req.path.endsWith('/')) {
        const queryIdx = req.originalUrl.indexOf('?');
        const query = queryIdx >= 0 ? req.originalUrl.slice(queryIdx) : '';
        const clean = req.path.replace(/\/+$/, '') || '/';
        res.redirect(301, `${clean}${query}`);
        return;
      }
      next();
    });
    app.use(express.static(distPath, { index: false, redirect: false }));
    app.get('*', (req, res) => {
      const cleanRoute = req.path.replace(/^\/+|\/+$/g, '');
      const candidatePath =
        cleanRoute === ''
          ? path.join(distPath, 'index.html')
          : path.join(distPath, `${cleanRoute}.html`);
      const resolvedCandidate = path.resolve(candidatePath);

      if (
        (resolvedCandidate === path.join(distPath, 'index.html') ||
          resolvedCandidate.startsWith(distPath + path.sep)) &&
        fs.existsSync(resolvedCandidate)
      ) {
        res.sendFile(resolvedCandidate);
        return;
      }

      const notFoundPath = path.join(distPath, '404.html');
      if (fs.existsSync(notFoundPath)) {
        res.status(404).sendFile(notFoundPath);
        return;
      }
      res.status(404).send('Page Not Found');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IT SUPPORT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
