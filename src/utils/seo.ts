import { useEffect } from 'react';
import { DEVELOPER_BRANDING } from './developerBranding';

export interface BreadcrumbItem {
  name: string;
  item: string;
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

export const CANONICAL_SITE_ORIGIN = 'https://it-support-engg.vercel.app';

export function getCanonicalUrl(canonicalPath: string): string {
  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  // Prefer the production canonical site URL for search engines
  return `${CANONICAL_SITE_ORIGIN}${cleanPath}`;
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'IT SUPPORT',
    url: `${CANONICAL_SITE_ORIGIN}/`,
    logo: `${CANONICAL_SITE_ORIGIN}/favicon.ico`,
    founder: {
      '@type': 'Person',
      name: DEVELOPER_BRANDING.fullCreditName,
      jobTitle: DEVELOPER_BRANDING.role,
    },
  };
}

export function buildWebApplicationSchema(params: {
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: params.name,
    description: params.description,
    url: params.url,
    applicationCategory: params.applicationCategory || 'EducationalApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: 'en',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    provider: {
      '@type': 'Organization',
      name: 'IT SUPPORT',
      url: `${CANONICAL_SITE_ORIGIN}/`,
    },
  };
}

export function buildQuizSchema(params: {
  name: string;
  description: string;
  url: string;
  educationalLevel?: string;
  about?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Quiz',
    name: params.name,
    description: params.description,
    url: params.url,
    inLanguage: 'en',
    isAccessibleForFree: true,
    educationalAlignment: {
      '@type': 'AlignmentObject',
      alignmentType: 'educationalSubject',
      targetName: params.about || 'IT Support & Systems Administration',
    },
    ...(params.educationalLevel ? { typicalAgeRange: '16-', educationalLevel: params.educationalLevel } : {}),
    provider: {
      '@type': 'Organization',
      name: 'IT SUPPORT',
      url: `${CANONICAL_SITE_ORIGIN}/`,
    },
  };
}

export function buildDefaultWebPageSchema(fullTitle: string, description: string, fullUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: fullTitle,
    description,
    url: fullUrl,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'WebSite',
      name: 'IT SUPPORT',
      alternateName: 'Your Complete IT Troubleshooting Guide',
      url: `${CANONICAL_SITE_ORIGIN}/`,
      description: 'Public IT troubleshooting knowledge base with 325+ real-world step-by-step solutions, Windows/Linux/AD/M365 guides, IT commands library, subnet calculators, interview prep, learning roadmap, and IT SUPPORT AI.',
      author: {
        '@type': 'Person',
        name: DEVELOPER_BRANDING.fullCreditName,
        jobTitle: DEVELOPER_BRANDING.role,
        url: CANONICAL_SITE_ORIGIN,
      },
    },
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((crumb, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: crumb.name,
      item: crumb.item.startsWith('http') ? crumb.item : `${CANONICAL_SITE_ORIGIN}${crumb.item}`,
    })),
  };
}

export function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildHowToSchema(params: {
  name: string;
  description: string;
  steps: string[];
  estimatedTime?: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: params.name,
    description: params.description,
    url: params.url,
    step: params.steps.map((text, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: `Step ${index + 1}`,
      text,
    })),
  };
}

export function buildCourseSchema(params: {
  name: string;
  description: string;
  url: string;
  courseCode?: string;
  educationalLevel?: string;
  modules?: { name: string; description: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: params.name,
    description: params.description,
    url: params.url,
    inLanguage: 'en',
    isAccessibleForFree: true,
    ...(params.courseCode ? { courseCode: params.courseCode } : {}),
    ...(params.educationalLevel ? { educationalLevel: params.educationalLevel } : {}),
    provider: {
      '@type': 'Organization',
      name: 'IT SUPPORT',
      sameAs: `${CANONICAL_SITE_ORIGIN}/`,
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
      category: 'Free Public IT Education',
    },
    ...(params.modules && params.modules.length > 0
      ? {
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'online',
            courseWorkload: 'PT12H',
          },
          syllabusSections: params.modules.map((m) => ({
            '@type': 'Syllabus',
            name: m.name,
            description: m.description,
          })),
        }
      : {}),
  };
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

    // Update canonical link element
    let canonicalEl = document.getElementById('canonical-link') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.querySelector('link[rel="canonical"]');
    }
    if (canonicalEl) {
      canonicalEl.href = fullUrl;
    }

    // Article published / modified times
    if (ogType === 'article') {
      const pubDate = publishedTime || '2025-01-01T00:00:00Z';
      const modDate = modifiedTime || new Date().toISOString();
      ensureMetaTag('property', 'article:published_time', pubDate);
      ensureMetaTag('property', 'article:modified_time', modDate);
      ensureMetaTag('property', 'article:author', DEVELOPER_BRANDING.fullCreditName);
    }

    // JSON-LD structured data injection
    const schemaEl = document.getElementById('schema-jsonld');
    if (schemaEl) {
      const schemas: Record<string, unknown>[] = [];

      // Primary page / article schema
      if (Array.isArray(jsonLd)) {
        schemas.push(...jsonLd);
      } else if (jsonLd) {
        schemas.push(jsonLd);
      } else {
        schemas.push(buildDefaultWebPageSchema(fullTitle, description, fullUrl));
      }

      // BreadcrumbList schema if breadcrumbs provided
      if (breadcrumbs && breadcrumbs.length > 0) {
        schemas.push(buildBreadcrumbSchema(breadcrumbs));
      }

      schemaEl.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
    }
  }, [title, description, canonicalPath, robots, jsonLd, breadcrumbs, ogType, publishedTime, modifiedTime]);
}
