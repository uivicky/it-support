import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleTroubleshootRequest, isGeminiConfigured } from './api/ai/troubleshoot.ts';
import { handleInlineAiRequest } from './api/ai.ts';
import { handleContactRequest } from './api/contact.ts';
import { handleFeedbackInspectRequest, handleFeedbackRequest } from './api/feedback.ts';
import { handleIndexNowRequest } from './api/indexnow.ts';
import { ALL_ISSUES } from './src/data/issuesIndex.ts';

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
  '/interview-questions',
  '/roadmap',
  '/roadmap/help-desk-engineer',
  '/roadmap/windows-support',
  '/roadmap/networking',
  '/roadmap/linux',
  '/roadmap/active-directory',
  '/roadmap/system-administrator',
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
    const today = new Date().toISOString().split('T')[0];

    const staticEntries = STATIC_ROUTES.map((route) => {
      const priority = route === '/' ? '1.0' : route.includes('troubleshooting') || route === '/issues' ? '0.9' : '0.8';
      return `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    });

    const issueEntries = ALL_ISSUES.map(
      (issue) =>
        `  <url>\n    <loc>${baseUrl}/issues/${issue.slug}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
    );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
      ...staticEntries,
      ...issueEntries,
    ].join('\n')}\n</urlset>`;

    res.type('application/xml').send(xml);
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
