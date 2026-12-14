import { ALL_ISSUES } from '../src/data/issuesIndex';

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

const CANONICAL_ORIGIN = 'https://it-support-engg.vercel.app';
const CONTENT_LAST_MODIFIED = '2026-12-10';
const LOW_PRIORITY_INFO_ROUTES = new Set(['/about', '/contact', '/privacy-policy', '/terms']);

export default function handler(_req: any, res: any) {
  const baseUrl = CANONICAL_ORIGIN;

  const staticEntries = STATIC_ROUTES.map((route) => {
    const priority =
      route === '/'
        ? '1.0'
        : route.includes('troubleshooting') || route === '/issues'
        ? '0.9'
        : LOW_PRIORITY_INFO_ROUTES.has(route)
        ? '0.3'
        : '0.8';
    return `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <lastmod>${CONTENT_LAST_MODIFIED}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });

  const issueEntries = ALL_ISSUES.map(
    (issue) =>
      `  <url>\n    <loc>${baseUrl}/issues/${issue.slug}</loc>\n    <lastmod>${CONTENT_LAST_MODIFIED}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
    ...staticEntries,
    ...issueEntries,
  ].join('\n')}\n</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  return res.status(200).send(xml);
}
