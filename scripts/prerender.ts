/**
 * Build-time Static HTML Prerenderer for IT SUPPORT
 * Renders all 353 canonical routes, /profile, /quick-desk, and /404 into dist/
 * with full route-specific metadata, canonical tags, JSON-LD schemas, and semantic HTML
 * while preserving Bing verification, Google Tag Manager, and Vite client assets.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DEVELOPER_BRANDING } from '../src/utils/developerBranding.ts';
import type { ResolvedRouteSEO } from '../src/utils/routeSEO.ts';

// Ensure React and ReactDOM/server resolve consistently in production mode
// across Vite's SSR build and the Node prerender runtime (e.g. when CI/Vercel leaves NODE_ENV unset).
process.env.NODE_ENV = 'production';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteIntoTemplate(
  templateHtml: string,
  seo: ResolvedRouteSEO,
  appHtml: string
): string {
  const safeTitle = escapeHtmlText(seo.fullTitle);
  const safeTitleAttr = escapeHtmlAttr(seo.fullTitle);
  const safeDescAttr = escapeHtmlAttr(seo.description);
  const safeCanonical = escapeHtmlAttr(seo.canonicalUrl);
  const safeRobots = escapeHtmlAttr(seo.robots);
  const safeOgType = escapeHtmlAttr(seo.ogType);

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${safeDescAttr}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[^>]*\/?>/i,
    () => `<link rel="canonical" href="${safeCanonical}" id="canonical-link" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:type" content="${safeOgType}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${safeCanonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${safeTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${safeDescAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${safeTitleAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${safeDescAttr}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="robots" content="${safeRobots}" />`
  );

  if (seo.ogType === 'article') {
    const articleTags = [
      `<meta property="article:published_time" content="${escapeHtmlAttr(seo.publishedTime || '2025-01-01T00:00:00Z')}" />`,
      `<meta property="article:modified_time" content="${escapeHtmlAttr(seo.modifiedTime || new Date().toISOString())}" />`,
      `<meta property="article:author" content="${escapeHtmlAttr(DEVELOPER_BRANDING.fullCreditName)}" />`,
    ].join('\n    ');
    html = html.replace('</head>', () => `    ${articleTags}\n  </head>`);
  }

  const jsonLdPayload =
    seo.jsonLdSchemas.length === 1 ? seo.jsonLdSchemas[0] : seo.jsonLdSchemas;
  const serializedJsonLd = JSON.stringify(jsonLdPayload).replace(/</g, '\\u003c');

  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+id="schema-jsonld">[\s\S]*?<\/script>/i,
    () => `<script type="application/ld+json" id="schema-jsonld">${serializedJsonLd}</script>`
  );

  html = html.replace(
    /<div\s+id="root"><\/div>/i,
    () => `<div id="root">${appHtml}</div>`
  );

  return html;
}

function resolveOutputPath(routePath: string): string {
  if (routePath === '/') {
    return path.join(DIST_DIR, 'index.html');
  }
  if (routePath === '/404') {
    return path.join(DIST_DIR, '404.html');
  }
  const clean = routePath.replace(/^\/+|\/+$/g, '');
  return path.join(DIST_DIR, `${clean}.html`);
}

async function runPrerender() {
  process.env.NODE_ENV = 'production';

  const [{ build }, { getAllPrerenderPaths, resolveStaticRouteSEO }] = await Promise.all([
    import('vite'),
    import('../src/utils/routeSEO.ts'),
  ]);

  const clientTemplatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(clientTemplatePath)) {
    throw new Error('dist/index.html not found. Run vite build before prerendering.');
  }

  const templateHtml = fs.readFileSync(clientTemplatePath, 'utf8');

  console.log('Building SSR bundle for static prerendering...');
  await build({
    root: ROOT_DIR,
    logLevel: 'silent',
    mode: 'production',
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: 'dist-ssr',
      emptyOutDir: true,
    },
  });

  const ssrEntryPath = path.join(SSR_DIR, 'entry-server.js');
  const ssrModule = (await import(pathToFileURL(ssrEntryPath).href)) as {
    renderRoute: (url: string) => string;
  };

  const routesToRender = [...getAllPrerenderPaths(), '/404'];
  let renderedCount = 0;

  for (const routePath of routesToRender) {
    const appHtml = ssrModule.renderRoute(routePath);
    const seo = resolveStaticRouteSEO(routePath);
    const fullHtml = injectRouteIntoTemplate(templateHtml, seo, appHtml);
    const outFile = resolveOutputPath(routePath);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf8');
    renderedCount += 1;
  }

  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.log(`Prerendered ${renderedCount} static HTML pages into dist/`);
}

runPrerender().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
