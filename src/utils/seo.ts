import { useEffect } from 'react';
import { DEVELOPER_BRANDING } from './developerBranding';
import {
  BreadcrumbItem,
  buildBreadcrumbSchema,
  buildDefaultWebPageSchema,
  CONTENT_LAST_MODIFIED_ISO,
  getCanonicalUrl,
} from './seoSchemas';

export * from './seoSchemas';

export const SEO_UPDATED_EVENT = 'itsupport:seo-updated';

export interface AppliedSeoState {
  pathname: string;
  canonicalPath: string;
  title: string;
}

let lastAppliedSeoState: AppliedSeoState | null = null;

export function getLastAppliedSeoState(): AppliedSeoState | null {
  return lastAppliedSeoState;
}

export function resetSeoStateForTesting(): void {
  lastAppliedSeoState = null;
}

export interface PageSEOConfig {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  breadcrumbs?: BreadcrumbItem[];
  ogType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
}

const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.setAttribute('content', content);
  }
}

function ensureMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageSEO({
  title,
  description,
  canonicalPath,
  robots = DEFAULT_ROBOTS,
  jsonLd,
  breadcrumbs,
  ogType = 'website',
  publishedTime,
  modifiedTime,
}: PageSEOConfig): void {
  useEffect(() => {
    const fullTitle = title.includes('IT SUPPORT') ? title : `${title} | IT SUPPORT`;
    document.title = fullTitle;

    ensureMetaTag('name', 'robots', robots);
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:title"]', fullTitle);
    setMetaContent('meta[property="og:description"]', description);
    setMetaContent('meta[property="og:type"]', ogType);
    setMetaContent('meta[name="twitter:title"]', fullTitle);
    setMetaContent('meta[name="twitter:description"]', description);

    const fullUrl = getCanonicalUrl(canonicalPath);

    setMetaContent('meta[property="og:url"]', fullUrl);

    let canonicalEl = document.getElementById('canonical-link') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.querySelector('link[rel="canonical"]');
    }
    if (canonicalEl) {
      canonicalEl.href = fullUrl;
    }

    if (ogType === 'article') {
      const pubDate = publishedTime || '2025-01-01T00:00:00Z';
      const modDate = modifiedTime || CONTENT_LAST_MODIFIED_ISO;
      ensureMetaTag('property', 'article:published_time', pubDate);
      ensureMetaTag('property', 'article:modified_time', modDate);
      ensureMetaTag('property', 'article:author', DEVELOPER_BRANDING.fullCreditName);
    }

    const schemaEl = document.getElementById('schema-jsonld');
    if (schemaEl) {
      const schemas: Record<string, unknown>[] = [];

      if (Array.isArray(jsonLd)) {
        schemas.push(...jsonLd);
      } else if (jsonLd) {
        schemas.push(jsonLd);
      } else {
        schemas.push(buildDefaultWebPageSchema(fullTitle, description, fullUrl));
      }

      if (breadcrumbs && breadcrumbs.length > 0) {
        schemas.push(buildBreadcrumbSchema(breadcrumbs));
      }

      schemaEl.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
    }

    if (typeof window !== 'undefined') {
      const nextState: AppliedSeoState = {
        pathname: window.location?.pathname || canonicalPath,
        canonicalPath,
        title: fullTitle,
      };
      lastAppliedSeoState = nextState;
      window.dispatchEvent(new CustomEvent<AppliedSeoState>(SEO_UPDATED_EVENT, { detail: nextState }));
    }
  }, [title, description, canonicalPath, robots, jsonLd, breadcrumbs, ogType, publishedTime, modifiedTime]);
}
