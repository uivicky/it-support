# Technical SEO & Search Console Checklist (`IT SUPPORT`)

## 1. Architecture Verified in Build
- **353 Canonical Indexable URLs**: 28 static core/guide/roadmap pages + 325 unique troubleshooting runbooks in `public/sitemap.xml` and `api/sitemap.ts`.
- **357 Prerendered Static HTML Files**: `scripts/prerender.ts` renders static HTML into `dist/` (every canonical URL + `/profile`, `/google-forms`, `/quick-desk`, and `dist/404.html`).
- **Proper Noindex / Canonical Isolation**:
  - `/profile` and `/google-forms` render `<meta name="robots" content="noindex, follow">` and stay out of `sitemap.xml`.
  - `/quick-desk` emits canonical `https://it-support-engg.vercel.app/issues` and redirects/aliases cleanly without creating duplicate sitemap entries.
  - Filtered search views (`/issues?q=...`, `/ai-assistant?q=...`) emit `noindex, follow`.
  - Unknown paths render HTTP `404` (`dist/404.html` + `vercel.json` fallback) with `noindex, nofollow`.
- **Search Verification Files Intact**:
  - `public/google4b0bbeb71306411b.html` (`google-site-verification: google4b0bbeb71306411b.html`)
  - `public/BingSiteAuth.xml` & `<meta name="msvalidate.01" content="E3F2A39BE75B4A5D324D94657EF11B03" />` in `index.html`.
- **Structured Data**: JSON-LD schemas (`TechArticle`, `Course`, `Quiz`, `WebApplication`, `FAQPage`, `BreadcrumbList`) verified across runbooks and hubs.

## 2. Google Search Console Post-Deploy Actions
1. Submit `https://it-support-engg.vercel.app/sitemap.xml` in Google Search Console → **Sitemaps**.
2. Use **URL Inspection** on key hubs (`/`, `/issues`, `/windows-troubleshooting`, `/networking-solutions`, and top runbooks) to verify live rendered HTML matches prerendered output.
3. Monitor **Pages → Why pages aren't indexed**: ensure any remaining `"Discovered - currently not indexed"` entries shrink naturally as internal links from `DomainGuidePage` and `/issues` directory are recrawled (never spam forced re-indexing).
4. Keep `INDEXNOW_API_KEY` disabled until `INDEXNOW_ADMIN_SECRET` is configured on Vercel; submit updated canonical URLs only via authenticated `POST /api/indexnow`.
