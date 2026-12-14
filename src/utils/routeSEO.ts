import { BEGINNER_LESSONS } from '../data/beginnerLessonsData';
import { CAREER_ROADMAPS, getCareerRoadmapBySlug } from '../data/careerRoadmapsData';
import { HOME_FAQS } from '../data/certificationRoadmapData';
import { INTERVIEW_QUESTIONS } from '../data/interviewAndRoadmapData';
import { ALL_ISSUES, DOMAIN_GUIDES } from '../data/issuesIndex';
import { VISUAL_LEARNING_LABS } from '../data/learningLabData';
import { SIMULATOR_SCENARIOS } from '../data/simulatorData';
import { extractAutoInternalLinks, calculateIssueReadingTime } from './articleEnhancements';
import { DEVELOPER_BRANDING } from './developerBranding';
import { enrichRunbookSEO } from './runbookSEO';
import {
  BreadcrumbItem,
  buildBreadcrumbSchema,
  buildCourseSchema,
  buildDefaultWebPageSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildOrganizationSchema,
  buildQuizSchema,
  buildWebApplicationSchema,
  CANONICAL_SITE_ORIGIN,
  CONTENT_LAST_MODIFIED,
  CONTENT_LAST_MODIFIED_ISO,
  getCanonicalUrl,
} from './seoSchemas';

export const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const CANONICAL_STATIC_ROUTES: string[] = [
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

export const UTILITY_ALIAS_ROUTES: string[] = [
  '/profile',
  '/my-learning',
  '/quick-desk',
  '/google-forms',
  '/growth-intelligence',
];

export interface ResolvedRouteSEO {
  title: string;
  fullTitle: string;
  description: string;
  canonicalPath: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  breadcrumbs?: BreadcrumbItem[];
  jsonLdSchemas: Record<string, unknown>[];
  isNotFound: boolean;
}

function finalizeSEO(params: {
  title: string;
  description: string;
  canonicalPath: string;
  robots?: string;
  ogType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
  isNotFound?: boolean;
}): ResolvedRouteSEO {
  const fullTitle = params.title.includes('IT SUPPORT')
    ? params.title
    : `${params.title} | IT SUPPORT`;
  const canonicalUrl = getCanonicalUrl(params.canonicalPath);
  const schemas: Record<string, unknown>[] = [];

  if (Array.isArray(params.jsonLd)) {
    schemas.push(...params.jsonLd);
  } else if (params.jsonLd) {
    schemas.push(params.jsonLd);
  } else {
    schemas.push(buildDefaultWebPageSchema(fullTitle, params.description, canonicalUrl));
  }

  if (params.breadcrumbs && params.breadcrumbs.length > 0) {
    schemas.push(buildBreadcrumbSchema(params.breadcrumbs));
  }

  return {
    title: params.title,
    fullTitle,
    description: params.description,
    canonicalPath: params.canonicalPath,
    canonicalUrl,
    robots: params.robots || DEFAULT_ROBOTS,
    ogType: params.ogType || 'website',
    publishedTime: params.publishedTime,
    modifiedTime: params.modifiedTime,
    breadcrumbs: params.breadcrumbs,
    jsonLdSchemas: schemas,
    isNotFound: Boolean(params.isNotFound),
  };
}

function getGuideRouteForCategory(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('dns') || lower.includes('dhcp')) return '/networking-solutions';
  if (lower.includes('network') || lower.includes('wifi') || lower.includes('vpn')) {
    return '/networking-solutions';
  }
  if (lower.includes('active directory') || lower.includes('group policy') || lower.includes('login')) {
    return '/active-directory-guide';
  }
  if (lower.includes('microsoft 365') || lower.includes('outlook') || lower.includes('email')) {
    return '/microsoft-365-guide';
  }
  if (lower.includes('linux')) return '/linux-troubleshooting';
  if (lower.includes('azure') || lower.includes('cloud')) return '/azure-cloud-guide';
  if (lower.includes('security') || lower.includes('antivirus') || lower.includes('firewall')) {
    return '/networking-solutions';
  }
  return '/windows-troubleshooting';
}

export function normalizePathname(rawPathname: string): string {
  const withoutQuery = rawPathname.split('?')[0].split('#')[0] || '/';
  if (withoutQuery === '/') return '/';
  return withoutQuery.replace(/\/+$/, '') || '/';
}

export function resolveStaticRouteSEO(rawPathname: string): ResolvedRouteSEO {
  const pathname = normalizePathname(rawPathname);

  if (pathname === '/') {
    return finalizeSEO({
      title: 'IT SUPPORT — IT Troubleshooting Guide, Labs & Roadmaps',
      description:
        'Solve 325+ real-world Windows, Networking, Active Directory, M365, Linux, and Azure issues with step-by-step fixes, challenges, and IT SUPPORT AI.',
      canonicalPath: '/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'IT SUPPORT',
          alternateName: 'Your Complete IT Troubleshooting Guide',
          url: `${CANONICAL_SITE_ORIGIN}/`,
          description:
            'Public IT troubleshooting knowledge base with 325+ real-world step-by-step solutions, Windows/Linux/AD/M365 guides, IT commands library, subnet calculators, interview prep, certification roadmap, and IT SUPPORT AI.',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${CANONICAL_SITE_ORIGIN}/issues?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
        buildOrganizationSchema(),
        buildFaqSchema(HOME_FAQS),
      ],
    });
  }

  if (pathname === '/beginners') {
    const lesson = BEGINNER_LESSONS[0];
    return finalizeSEO({
      title: 'IT For Absolute Beginners — 25 Visual Lessons',
      description:
        'Learn computer hardware, IP addresses, DNS, DHCP, WiFi, and Active Directory from zero with 25 visual lessons, everyday analogies, and quizzes.',
      canonicalPath: '/beginners',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Beginner Lessons', item: '/beginners' },
        { name: `Lesson ${lesson.number}: ${lesson.title}`, item: `/beginners?lesson=${lesson.id}` },
      ],
      jsonLd: buildCourseSchema({
        name: 'IT For Absolute Beginners — 25 Visual Lessons',
        description:
          'Step-by-step foundational IT course covering computer hardware, operating systems, IP addresses, DNS, DHCP, WiFi, Active Directory, and cybersecurity with zero jargon.',
        url: `${CANONICAL_SITE_ORIGIN}/beginners`,
        courseCode: 'IT-101',
        educationalLevel: 'Beginner',
        modules: BEGINNER_LESSONS.slice(0, 8).map((l) => ({
          name: `Lesson ${l.number}: ${l.title}`,
          description: l.simpleExplanation,
        })),
      }),
    });
  }

  if (pathname === '/learning-lab') {
    const lab = VISUAL_LEARNING_LABS[0];
    return finalizeSEO({
      title: 'Visual IT Learning Lab — 8 System Simulations',
      description:
        'Step through 8 interactive packet, DNS, DHCP DORA, UEFI boot, Kerberos, and VPN simulations and inject faults to watch how IT systems recover.',
      canonicalPath: '/learning-lab',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Visual IT Lab', item: '/learning-lab' },
        { name: lab.shortTitle, item: `/learning-lab?lab=${lab.id}` },
      ],
      jsonLd: buildCourseSchema({
        name: 'Visual IT Learning Lab — 8 Interactive Packet & System Simulations',
        description:
          'Hands-on visual simulations of packet routing, DNS resolution, DHCP DORA, UEFI bootloaders, Active Directory Kerberos authentication, and VPN tunnels.',
        url: `${CANONICAL_SITE_ORIGIN}/learning-lab`,
        courseCode: 'IT-LAB-08',
        educationalLevel: 'Beginner to Intermediate',
        modules: VISUAL_LEARNING_LABS.map((l) => ({
          name: l.title,
          description: l.subtitle,
        })),
      }),
    });
  }

  if (pathname === '/challenges') {
    return finalizeSEO({
      title: 'IT Quizzes, Daily Challenge & Skill Badges',
      description:
        'Test your IT Support skills with Daily Challenges plus Networking, Windows, Hardware, Active Directory, Scenario, and Interview quizzes—no login.',
      canonicalPath: '/challenges',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Challenges & Quizzes', item: '/challenges' },
      ],
      jsonLd: buildQuizSchema({
        name: 'IT SUPPORT Quizzes & Daily Challenges',
        description:
          'Interactive IT support, networking, Windows, Linux, Active Directory, and helpdesk scenario quizzes with instant feedback and XP.',
        url: `${CANONICAL_SITE_ORIGIN}/challenges`,
        educationalLevel: 'Beginner to Advanced',
        about: 'IT Support, Networking & System Administration',
      }),
    });
  }

  if (pathname === '/simulator') {
    const scenario = SIMULATOR_SCENARIOS[0];
    return finalizeSEO({
      title: `Helpdesk Ticket Simulator & Interactive IT Lab (${SIMULATOR_SCENARIOS.length} Tickets · 10 Labs)`,
      description: `Practice real IT incident triage across ${SIMULATOR_SCENARIOS.length} helpdesk tickets and 10 interactive labs (Windows, DNS, DHCP, AD 4740, M365, Linux Shell, VPN, Printers, Permissions).`,
      canonicalPath: '/simulator',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Ticket Simulator & Lab', item: '/simulator' },
        { name: scenario.ticketNumber, item: `/simulator?ticket=${scenario.id}` },
      ],
      jsonLd: buildWebApplicationSchema({
        name: 'IT SUPPORT Real-World Ticket Simulator & Interactive IT Lab',
        description: `Interactive ${SIMULATOR_SCENARIOS.length}-scenario IT helpdesk simulator and 10-module hands-on browser sandbox workbench.`,
        url: `${CANONICAL_SITE_ORIGIN}/simulator`,
        applicationCategory: 'EducationalApplication',
      }),
    });
  }

  if (pathname === '/issues' || pathname === '/quick-desk') {
    return finalizeSEO({
      title: 'IT Troubleshooting Issues & 3D Quick Desk',
      description:
        'Explore 325+ real-world IT troubleshooting solutions in our interactive 3D Split-Pane Quick Desk with inline AI search or filterable card grid.',
      canonicalPath: '/issues',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'All IT Issues', item: '/issues' },
      ],
    });
  }

  if (pathname === '/ai-assistant') {
    return finalizeSEO({
      title: 'IT SUPPORT AI — Troubleshooting & Learning Tutor',
      description:
        'Switch between MODE 1: IT TROUBLESHOOTING and MODE 2: IT LEARNING TEACHER with adaptive beginner/student/engineer explanations and safe CLI guardrails.',
      canonicalPath: '/ai-assistant',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'IT SUPPORT AI', item: '/ai-assistant' },
      ],
      jsonLd: buildWebApplicationSchema({
        name: 'IT SUPPORT AI — Troubleshooting & Personal IT Tutor',
        description:
          'Dual-mode AI IT troubleshooting diagnostic engine and beginner-friendly IT teacher with non-destructive CLI command guardrails.',
        url: `${CANONICAL_SITE_ORIGIN}/ai-assistant`,
        applicationCategory: 'EducationalApplication',
      }),
    });
  }

  const matchedGuide = Object.values(DOMAIN_GUIDES).find((g) => g.route === pathname);
  if (matchedGuide) {
    return finalizeSEO({
      title: matchedGuide.title,
      description: matchedGuide.metaDescription,
      canonicalPath: matchedGuide.route,
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Guides', item: '/issues' },
        { name: matchedGuide.title, item: matchedGuide.route },
      ],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: matchedGuide.title,
        description: matchedGuide.metaDescription,
        url: `${CANONICAL_SITE_ORIGIN}${matchedGuide.route}`,
        inLanguage: 'en',
      },
    });
  }

  if (pathname === '/commands') {
    return finalizeSEO({
      title: 'Visual IT Commands Trainer & CLI Terminal',
      description:
        'Practice Windows CMD, Networking, PowerShell, Active Directory, and Linux troubleshooting commands in a safe simulated browser CLI terminal.',
      canonicalPath: '/commands',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Commands Trainer', item: '/commands' },
      ],
      jsonLd: buildWebApplicationSchema({
        name: 'IT SUPPORT Visual Commands Trainer & Simulated Terminal',
        description:
          'Safe browser-sandboxed Windows CMD, PowerShell, Active Directory, and Linux terminal simulator with field-by-field output breakdown.',
        url: `${CANONICAL_SITE_ORIGIN}/commands`,
        applicationCategory: 'EducationalApplication',
      }),
    });
  }

  if (pathname === '/networking-tools') {
    return finalizeSEO({
      title: 'Networking Studio & IPv4 Subnet Calculator',
      description:
        'Learn 13 core networking concepts visually with an interactive IPv4 Subnet & CIDR Calculator, clickable OSI layers, DNS guide, and ports table.',
      canonicalPath: '/networking-tools',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Networking Studio & IPv4 Tools', item: '/networking-tools' },
      ],
      jsonLd: buildWebApplicationSchema({
        name: 'IT SUPPORT IPv4 Subnet Calculator & Visual Networking Studio',
        description:
          'Interactive IPv4 CIDR/Subnet Mask calculator, clickable 7-layer OSI Explorer, DNS record lookup visualizer, and common TCP/UDP ports reference.',
        url: `${CANONICAL_SITE_ORIGIN}/networking-tools`,
        applicationCategory: 'UtilitiesApplication',
      }),
    });
  }

  if (pathname === '/tools') {
    return finalizeSEO({
      title: 'Free IT Tools Hub — Network Checklist, Subnet, DNS & Password Lab',
      description:
        'Use 7 free client-side IT tools: Interactive Network Troubleshooting Checklist, IPv4 Subnet Calculator, DNS Simulator, Windows Commands, and Password Strength Lab.',
      canonicalPath: '/tools',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Free IT Tools Hub', item: '/tools' },
      ],
      jsonLd: buildWebApplicationSchema({
        name: 'IT SUPPORT Free Interactive IT Engineering Tools Hub',
        description:
          'Browser-local IT toolkit featuring an OSI Network Troubleshooting Checklist, Educational Password Strength Checker, IPv4 Subnet Calculator, DNS Lookup Simulator, CLI Trainer, and Interview Practice.',
        url: `${CANONICAL_SITE_ORIGIN}/tools`,
        applicationCategory: 'UtilitiesApplication',
      }),
    });
  }

  if (pathname === '/interview-questions') {
    return finalizeSEO({
      title: 'IT Interview Questions & Answers (L1–SysAdmin)',
      description:
        'Prepare for L1/L2 Helpdesk, Networking, Active Directory, Windows Server, M365, Linux, Azure, and SysAdmin interviews with real-world answers.',
      canonicalPath: '/interview-questions',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Interview Questions', item: '/interview-questions' },
      ],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'IT Support & SysAdmin Interview Questions',
          description:
            'Prepare for L1/L2 Helpdesk, Networking, Active Directory, Windows Server, M365, Linux, Azure, and SysAdmin interviews with real-world answers.',
          url: `${CANONICAL_SITE_ORIGIN}/interview-questions`,
          inLanguage: 'en',
        },
        buildFaqSchema(
          INTERVIEW_QUESTIONS.slice(0, 12).map((q) => ({
            question: q.question,
            answer: `${q.shortAnswer} Example: ${q.practicalExample}`,
          }))
        ),
      ],
    });
  }

  if (pathname === '/job-preparation') {
    return finalizeSEO({
      title: 'IT Support Job Preparation Center — Interview Practice & Guides',
      description:
        'Practice Helpdesk, Desktop Support, Networking, Active Directory, Microsoft 365, and HR STAR interview answers step-by-step with ATS resume checklists and portfolio labs.',
      canonicalPath: '/job-preparation',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Career Roadmaps', item: '/roadmap' },
        { name: 'Job Preparation Center', item: '/job-preparation' },
      ],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'IT Support Job Preparation Center',
          description:
            'Structured interactive interview practice, ATS resume improvement guide, home lab portfolio templates, and sample ticket documentation for aspiring IT Support Engineers.',
          url: `${CANONICAL_SITE_ORIGIN}/job-preparation`,
          inLanguage: 'en',
        },
        buildFaqSchema(
          INTERVIEW_QUESTIONS.slice(0, 6).map((q) => ({
            question: q.question,
            answer: q.shortAnswer,
          }))
        ),
      ],
    });
  }

  if (pathname === '/roadmap') {
    return finalizeSEO({
      title: 'IT Career Roadmaps & 13-Stage Learning Path',
      description: `Follow ${CAREER_ROADMAPS.length} specialized IT career roadmaps (Beginner, Helpdesk, Desktop, Network, M365, Active Directory, Linux, SysAdmin) plus a 13-stage visual learning path.`,
      canonicalPath: '/roadmap',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'IT Learning Roadmap', item: '/roadmap' },
      ],
      jsonLd: buildCourseSchema({
        name: 'Complete IT Support & Infrastructure Engineering Roadmap',
        description: `Free 13-stage IT curriculum and ${CAREER_ROADMAPS.length} role-based career roadmaps covering Beginner IT Support, Helpdesk, Desktop Support, Windows, Networking, M365, Linux, Active Directory, and System Administration.`,
        url: `${CANONICAL_SITE_ORIGIN}/roadmap`,
        courseCode: 'IT-CAREER-TRACKS',
        educationalLevel: 'Beginner to Senior Engineer',
        modules: CAREER_ROADMAPS.map((r) => ({
          name: r.title,
          description: r.subtitle,
        })),
      }),
    });
  }

  if (pathname === '/skill-assessment') {
    return finalizeSEO({
      title: 'IT Support Skill Assessment — 6-Domain Evaluation',
      description:
        'Evaluate your IT Support readiness across Windows, Networking, Hardware, Active Directory, Microsoft 365, and Troubleshooting with a personalized study plan.',
      canonicalPath: '/skill-assessment',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'IT Career Roadmaps', item: '/roadmap' },
        { name: 'IT Skill Assessment', item: '/skill-assessment' },
      ],
      jsonLd: buildQuizSchema({
        name: 'IT Support 6-Domain Skill Assessment',
        description:
          '18-question diagnostic evaluation across Windows, Networking, Hardware, Active Directory, Microsoft 365, and Troubleshooting with tailored roadmap recommendations.',
        url: `${CANONICAL_SITE_ORIGIN}/skill-assessment`,
        educationalLevel: 'Beginner to L2 Engineer',
        about: 'IT Support Readiness & Career Pathing',
      }),
    });
  }

  if (pathname === '/resume-builder') {
    return finalizeSEO({
      title: 'ATS-Friendly IT Resume Builder & Role Templates',
      description:
        'Create a clean, recruiter-ready IT Support, Helpdesk, Desktop Support, or Junior SysAdmin resume with editable templates, action bullets, and PDF/Text export.',
      canonicalPath: '/resume-builder',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'IT Tools Hub', item: '/tools' },
        { name: 'IT Resume Builder', item: '/resume-builder' },
      ],
      jsonLd: buildWebApplicationSchema({
        name: 'IT SUPPORT ATS-Friendly IT Resume Builder',
        description:
          'Client-side IT resume generator featuring editable Helpdesk, Beginner, Desktop Support, and SysAdmin templates with skills, labs, certifications, and clean PDF print.',
        url: `${CANONICAL_SITE_ORIGIN}/resume-builder`,
        applicationCategory: 'BusinessApplication',
      }),
    });
  }

  if (pathname.startsWith('/roadmap/')) {
    const slug = pathname.slice('/roadmap/'.length);
    const roadmap = getCareerRoadmapBySlug(slug);
    if (roadmap) {
      return finalizeSEO({
        title: `${roadmap.title} — Career Track`,
        description: roadmap.metaDescription,
        canonicalPath: roadmap.route,
        breadcrumbs: [
          { name: 'Home', item: '/' },
          { name: 'Roadmaps', item: '/roadmap' },
          { name: roadmap.title, item: roadmap.route },
        ],
        jsonLd: [
          buildCourseSchema({
            name: roadmap.title,
            description: roadmap.metaDescription,
            url: `${CANONICAL_SITE_ORIGIN}${roadmap.route}`,
            courseCode: roadmap.certifications[0],
            educationalLevel: roadmap.difficultyRange,
            modules: roadmap.phases.map((p) => ({
              name: `Phase ${p.phaseNumber}: ${p.title}`,
              description: p.summary,
            })),
          }),
          buildFaqSchema(roadmap.faqs),
        ],
      });
    }
  }

  if (pathname.startsWith('/issues/')) {
    const slug = pathname.slice('/issues/'.length);
    const issue = ALL_ISSUES.find(
      (item) => item.slug === slug || item.id.toLowerCase() === slug.toLowerCase()
    );
    if (issue) {
      const enrichedSEO = enrichRunbookSEO(issue);
      const readingTime = calculateIssueReadingTime(issue);
      const canonicalUrl = `${CANONICAL_SITE_ORIGIN}/issues/${issue.slug}`;

      // Ensure auto-internal links calculation runs deterministically without side effects
      extractAutoInternalLinks(issue);

      return finalizeSEO({
        title: enrichedSEO.searchIntentTitle,
        description: enrichedSEO.metaDescription,
        canonicalPath: `/issues/${issue.slug}`,
        ogType: 'article',
        publishedTime: '2025-01-01T00:00:00Z',
        modifiedTime: CONTENT_LAST_MODIFIED_ISO,
        breadcrumbs: [
          { name: 'Home', item: '/' },
          { name: 'IT Issues', item: '/issues' },
          { name: issue.category, item: getGuideRouteForCategory(issue.category) },
          { name: issue.title, item: `/issues/${issue.slug}` },
        ],
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': ['TechArticle', 'Article'],
            headline: enrichedSEO.searchIntentTitle,
            alternativeHeadline: issue.title,
            description: enrichedSEO.metaDescription,
            proficiencyLevel: issue.difficulty,
            articleSection: issue.category,
            wordCount: readingTime.wordCount,
            timeRequired: readingTime.isoDuration,
            keywords: issue.keywords.join(', '),
            inLanguage: 'en',
            url: canonicalUrl,
            image: `${CANONICAL_SITE_ORIGIN}/og-cover.jpg`,
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
            author: {
              '@type': 'Person',
              name: DEVELOPER_BRANDING.fullCreditName,
              jobTitle: DEVELOPER_BRANDING.role,
              url: CANONICAL_SITE_ORIGIN,
            },
            publisher: {
              '@type': 'Organization',
              name: 'IT SUPPORT',
              url: CANONICAL_SITE_ORIGIN,
              logo: {
                '@type': 'ImageObject',
                url: `${CANONICAL_SITE_ORIGIN}/apple-touch-icon.png`,
              },
            },
            datePublished: '2025-01-01T00:00:00Z',
            dateModified: CONTENT_LAST_MODIFIED,
          },
          buildHowToSchema({
            name: enrichedSEO.primaryH1,
            description: enrichedSEO.metaDescription,
            steps: issue.solutionSteps,
            estimatedTime: issue.estimatedTime,
            url: canonicalUrl,
          }),
          buildFaqSchema(enrichedSEO.faqs),
        ],
      });
    }
  }

  if (pathname === '/profile') {
    return finalizeSEO({
      title: 'Profile, Bookmarks & Learning Progress',
      description:
        'View your saved troubleshooting bookmarks, earned engineering badges, XP level, daily streak, and IT career roadmap progress—saved locally with zero login.',
      canonicalPath: '/profile',
      robots: 'noindex, follow',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Profile & Bookmarks Dashboard', item: '/profile' },
      ],
    });
  }

  if (pathname === '/my-learning') {
    return finalizeSEO({
      title: 'My Learning Dashboard — Progress, Bookmarks & Recommendations',
      description:
        'Resume IT troubleshooting runbooks, track completed beginner lessons, review quiz and 6-domain skill assessment scores, manage bookmarks, and follow your next practical step locally.',
      canonicalPath: '/my-learning',
      robots: 'noindex, nofollow',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'My Learning Dashboard', item: '/my-learning' },
      ],
    });
  }

  if (pathname === '/google-forms') {
    return finalizeSEO({
      title: 'Google Forms & Drive Workspace',
      description:
        'Connect Google Forms and Google Drive to browse forms, inspect questions and submissions, create a 3-field IT feedback form, and manage responses.',
      canonicalPath: '/google-forms',
      robots: 'noindex, follow',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Google Forms Studio', item: '/google-forms' },
      ],
    });
  }

  if (pathname === '/growth-intelligence') {
    return finalizeSEO({
      title: 'SEO, Content Quality & Monetization Intelligence',
      description: `Internal SEO monitoring, ${CANONICAL_STATIC_ROUTES.length + ALL_ISSUES.length}-URL content quality audit, Google AdSense readiness, Core Web Vitals telemetry, and production deployment checklist.`,
      canonicalPath: '/growth-intelligence',
      robots: 'noindex, nofollow',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Growth & SEO Intelligence', item: '/growth-intelligence' },
      ],
    });
  }

  if (pathname === '/about') {
    return finalizeSEO({
      title: 'About IT SUPPORT & Editorial Verification Policy',
      description:
        'Learn how IT SUPPORT empowers learners, Helpdesk Engineers, and SysAdmins with open troubleshooting runbooks and transparent editorial standards.',
      canonicalPath: '/about',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'About IT SUPPORT', item: '/about' },
      ],
    });
  }

  if (pathname === '/contact') {
    return finalizeSEO({
      title: 'Contact Us & Submit an IT Runbook',
      description:
        'Submit a new real-world IT troubleshooting scenario, report a command update, or inquire about IT SUPPORT enterprise knowledge services.',
      canonicalPath: '/contact',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Contact Us', item: '/contact' },
      ],
    });
  }

  if (pathname === '/privacy-policy') {
    return finalizeSEO({
      title: 'Privacy Policy — Zero-Account Public IT Knowledge Base',
      description:
        'Privacy Policy for IT SUPPORT detailing our zero-login public access model, local browser storage, and server-side AI troubleshooting data handling.',
      canonicalPath: '/privacy-policy',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Privacy Policy', item: '/privacy-policy' },
      ],
    });
  }

  if (pathname === '/terms') {
    return finalizeSEO({
      title: 'Terms & Conditions — Safe IT Troubleshooting Disclaimer',
      description:
        'Terms and Conditions for using IT SUPPORT runbooks, administrative CLI commands, networking calculators, and IT SUPPORT AI.',
      canonicalPath: '/terms',
      breadcrumbs: [
        { name: 'Home', item: '/' },
        { name: 'Terms & Conditions', item: '/terms' },
      ],
    });
  }

  return finalizeSEO({
    title: '404 Page Not Found',
    description:
      'The requested page does not exist on IT SUPPORT. Browse our 325+ IT troubleshooting runbooks, beginner lessons, or interactive learning labs.',
    canonicalPath: pathname || '/404',
    robots: 'noindex, nofollow',
    isNotFound: true,
  });
}

export function getAllPrerenderPaths(): string[] {
  const issuePaths = ALL_ISSUES.map((issue) => `/issues/${issue.slug}`);
  return Array.from(
    new Set([...CANONICAL_STATIC_ROUTES, ...UTILITY_ALIAS_ROUTES, ...issuePaths])
  );
}
