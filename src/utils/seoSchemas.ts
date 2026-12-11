import { DEVELOPER_BRANDING } from './developerBranding';

export interface BreadcrumbItem {
  name: string;
  item: string;
}

export const CANONICAL_SITE_ORIGIN = 'https://it-support-engg.vercel.app';
export const CONTENT_LAST_MODIFIED = '2026-12-10';
export const CONTENT_LAST_MODIFIED_ISO = '2026-12-10T00:00:00Z';

export function getCanonicalUrl(canonicalPath: string): string {
  const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  return `${CANONICAL_SITE_ORIGIN}${cleanPath}`;
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'IT SUPPORT',
    url: `${CANONICAL_SITE_ORIGIN}/`,
    logo: `${CANONICAL_SITE_ORIGIN}/apple-touch-icon.png`,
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
    ...(params.educationalLevel
      ? { typicalAgeRange: '16-', educationalLevel: params.educationalLevel }
      : {}),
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
      description:
        'Public IT troubleshooting knowledge base with 325+ real-world step-by-step solutions, Windows/Linux/AD/M365 guides, IT commands library, subnet calculators, interview prep, learning roadmap, and IT SUPPORT AI.',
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
