/**
 * IT SUPPORT - AdSense Readiness, Ethical Monetization Roadmap & Deployment Readiness Audit
 */

import { ALL_ISSUES } from '../data/issuesIndex';
import { getAdSensePublisherId, getAdSenseSlotId } from './adsense';
import { CANONICAL_STATIC_ROUTES } from './routeSEO';

export type ReadinessStatus = 'Ready' | 'Action Needed' | 'Pending Approval';

export interface AdSenseReadinessCheck {
  id: string;
  pillar: string;
  status: ReadinessStatus;
  detail: string;
  nextAction: string;
}

export interface AdSenseReadinessReport {
  overallStatus: 'Pre-Approval Compliant (Ads Inactive)' | 'Configured & Active';
  publisherConfigured: boolean;
  slotsConfiguredCount: number;
  checks: AdSenseReadinessCheck[];
}

export interface RevenueOpportunityItem {
  id: string;
  stream: string;
  audienceFit: string;
  keepsCoreFree: boolean;
  implementationPath: string;
  complianceRequirement: string;
  estimatedMaturity: 'Now Ready to Prep' | 'After Traffic Milestone' | 'Optional Expansion';
}

export interface DeploymentChecklistGroup {
  id: string;
  groupTitle: string;
  items: {
    id: string;
    label: string;
    verificationNote: string;
  }[];
}

export function evaluateAdSenseReadiness(): AdSenseReadinessReport {
  const publisherId = getAdSensePublisherId();
  const homeSlot = getAdSenseSlotId('home');
  const articleSlot = getAdSenseSlotId('article');
  const guideSlot = getAdSenseSlotId('guide');
  const slotsConfiguredCount = [homeSlot, articleSlot, guideSlot].filter(Boolean).length;

  const hasBrowser = typeof document !== 'undefined';
  const viewportOk = hasBrowser
    ? Boolean(document.querySelector('meta[name="viewport"]'))
    : true;

  const checks: AdSenseReadinessCheck[] = [
    {
      id: 'content-depth',
      pillar: 'Content Quality & Depth',
      status: ALL_ISSUES.length >= 300 ? 'Ready' : 'Action Needed',
      detail: `${ALL_ISSUES.length} original troubleshooting runbooks across ${CANONICAL_STATIC_ROUTES.length} core platform & curriculum routes.`,
      nextAction: 'Resolve flagged overlapping/outdated items in the Content Quality tab before review.',
    },
    {
      id: 'privacy-consent',
      pillar: 'Privacy Policy, Disclosure & Consent',
      status: 'Ready',
      detail:
        'Public /privacy-policy, /terms, /about, /contact pages + Google Consent Mode v2 banner (/components/ConsentBanner.tsx).',
      nextAction:
        'Inside AdSense -> Privacy & Messaging, activate a Google-certified IAB TCF v2.2 CMP for EEA/UK/Switzerland visitors before enabling ads.',
    },
    {
      id: 'navigation-structure',
      pillar: 'Clean Navigation & Crawlability',
      status: 'Ready',
      detail:
        `Single-row 5-link header, HTML breadcrumbs, XML sitemap (${CANONICAL_STATIC_ROUTES.length + ALL_ISSUES.length} canonical URLs), and no dead or thin placeholder pages.`,
      nextAction: 'Keep internal growth/admin routes marked noindex so crawlers stay focused on educational pages.',
    },
    {
      id: 'mobile-cwv',
      pillar: 'Mobile Responsiveness & CLS Reserve',
      status: viewportOk ? 'Ready' : 'Action Needed',
      detail:
        'Responsive Tailwind v4 grid layouts paired with reserved min-h-[100px] AdSlot containers to protect CLS <= 0.1.',
      nextAction: 'Monitor real LCP/INP/CLS samples in the Performance section after deployment.',
    },
    {
      id: 'ad-positions',
      pillar: 'Non-Intrusive Advertising Positions',
      status: 'Ready',
      detail:
        'AdSlot only wraps Home footer showcase, below-solution Article end, and Domain Guide end—never inside headers, modals, or buttons.',
      nextAction: 'Verify ad density remains low (<30% viewport height) after live slots activate.',
    },
    {
      id: 'ads-txt-readiness',
      pillar: 'ads.txt Verification Endpoint',
      status: publisherId ? 'Ready' : 'Pending Approval',
      detail: publisherId
        ? `Publisher ${publisherId} configured; /ads.txt dynamically returns authorized seller line.`
        : 'Dynamic /ads.txt endpoint is wired (/api/ads-txt -> /ads.txt) and safely returns 404 until AdSense publisher approval.',
      nextAction:
        'After Google AdSense approval, set VITE_ADSENSE_PUBLISHER_ID and ADSENSE_PUBLISHER_ID in Vercel.',
    },
    {
      id: 'publisher-config',
      pillar: 'AdSense Account & Slot Activation',
      status: publisherId && slotsConfiguredCount === 3 ? 'Ready' : 'Pending Approval',
      detail: publisherId
        ? `Publisher ID valid (${slotsConfiguredCount}/3 slot IDs configured).`
        : 'Ad scripts & empty boxes remain 100% disabled until VITE_ADSENSE_PUBLISHER_ID and slot IDs are configured.',
      nextAction:
        'Submit site in Google AdSense after verifying steady Search Console organic traffic; configure VITE_ADSENSE_SLOT_HOME, ARTICLE, and GUIDE.',
    },
  ];

  return {
    overallStatus:
      publisherId && slotsConfiguredCount > 0
        ? 'Configured & Active'
        : 'Pre-Approval Compliant (Ads Inactive)',
    publisherConfigured: Boolean(publisherId),
    slotsConfiguredCount,
    checks,
  };
}

export const ETHICAL_REVENUE_OPPORTUNITIES: RevenueOpportunityItem[] = [
  {
    id: 'rev-adsense',
    stream: 'Google AdSense (Display & In-Article)',
    audienceFit: 'Global organic search visitors reading troubleshooting runbooks and using free IT utilities',
    keepsCoreFree: true,
    implementationPath:
      'Existing CLS-safe <AdSlot /> placements activate automatically once VITE_ADSENSE_PUBLISHER_ID + slot IDs are configured in Vercel.',
    complianceRequirement:
      'Active privacy policy, ads.txt verification, and Google-certified CMP for EEA/UK/CH visitors.',
    estimatedMaturity: 'After Traffic Milestone',
  },
  {
    id: 'rev-cert-affiliates',
    stream: 'IT Certification & Lab Partner Affiliates',
    audienceFit: 'Career switchers inside /roadmap/*, /skill-assessment, and /beginners tracks',
    keepsCoreFree: true,
    implementationPath:
      'Add a clearly disclosed "Recommended Paid Exam Prep Partners" box on Career Roadmap detail pages (e.g., CompTIA Official Store, Coursera, Udemy IT Ops, Boson practice exams).',
    complianceRequirement:
      'Include clear rel="sponsored nofollow" attributes and transparent FTC affiliate disclosure text.',
    estimatedMaturity: 'Now Ready to Prep',
  },
  {
    id: 'rev-cheatsheet-packs',
    stream: 'Optional Downloadable PDF Command & Triage Packs',
    audienceFit: 'Helpdesk & SysAdmin learners preparing offline study binders or desk quick-references',
    keepsCoreFree: true,
    implementationPath:
      'Keep all 325+ runbooks & CLI commands 100% free online; offer optional formatted multi-page PDF / Notion study workbooks via Gumroad or LemonSqueezy links.',
    complianceRequirement: 'Zero paywalls on existing website runbooks, lessons, simulator, or tools.',
    estimatedMaturity: 'Now Ready to Prep',
  },
  {
    id: 'rev-career-prep',
    stream: 'IT Career Resume Review & Interview Drill Packs',
    audienceFit: 'Job seekers completing /resume-builder and /interview-questions',
    keepsCoreFree: true,
    implementationPath:
      'Pair the free ATS Resume Builder with optional annotated interview answer decks or curated job-board partner links.',
    complianceRequirement: 'Clearly distinguish free built-in tools from optional third-party services.',
    estimatedMaturity: 'Optional Expansion',
  },
];

export const PRODUCTION_DEPLOYMENT_CHECKLIST: DeploymentChecklistGroup[] = [
  {
    id: 'deploy-vercel-env',
    groupTitle: '1. Vercel Environment Variables',
    items: [
      {
        id: 'env-gemini',
        label: 'Configure GEMINI_API_KEY in Vercel (Server-side only)',
        verificationNote: 'Powers /ai-assistant and Quick Desk inline troubleshooting without exposing keys.',
      },
      {
        id: 'env-app-url',
        label: 'Verify APP_URL=https://it-support-engg.vercel.app',
        verificationNote: 'Keeps canonical links, sitemap, robots.txt, and newsletter links consistent.',
      },
      {
        id: 'env-sheets-newsletter',
        label: 'Configure GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY & NEWSLETTER_UNSUBSCRIBE_SECRET',
        verificationNote: 'Enables real Google Sheets persistence for newsletter signups and one-click unsubscribe.',
      },
      {
        id: 'env-gsc',
        label: 'Configure GSC_SITE_URL + SEO_DASHBOARD_SECRET (optional service account override)',
        verificationNote: 'Unlocks live Google Search Console clicks, impressions, CTR, and indexed metrics in /growth-intelligence.',
      },
      {
        id: 'env-adsense',
        label: 'Leave VITE_ADSENSE_* blank until AdSense approves, then add ca-pub ID & 3 slot IDs',
        verificationNote: 'Automatically enables /ads.txt and consent-gated <AdSlot /> components.',
      },
    ],
  },
  {
    id: 'deploy-google-search',
    groupTitle: '2. Google Search Console, GA4 & Indexing',
    items: [
      {
        id: 'gsc-verify',
        label: 'Verify domain/URL-prefix property in Google Search Console & submit /sitemap.xml',
        verificationNote: `Confirms all ${CANONICAL_STATIC_ROUTES.length + ALL_ISSUES.length} canonical URLs are discovered cleanly with zero 404/soft-404 blocks.`,
      },
      {
        id: 'gsc-sa-role',
        label: 'Add your Google Service Account email as a Restricted user in Search Console Settings',
        verificationNote: 'Required before the Google Search Console API returns query & landing page telemetry.',
      },
      {
        id: 'ga4-gtm',
        label: 'Verify GA4 tag fires once inside GTM-N8XQFGK3 (keep VITE_GA_MEASUREMENT_ID blank if managed in GTM)',
        verificationNote: 'Inspect Realtime & DebugView on https://it-support-engg.vercel.app/?internal_traffic=1 before testing.',
      },
      {
        id: 'indexnow-check',
        label: 'Optional: Configure INDEXNOW_API_KEY + matching <key>.txt + INDEXNOW_ADMIN_SECRET',
        verificationNote: 'Allows authenticated POST pings to Bing/Yandex whenever runbooks are updated.',
      },
    ],
  },
  {
    id: 'deploy-feedback-qa',
    groupTitle: '3. Manual Build, Feedback & Pre-Push Verification',
    items: [
      {
        id: 'build-test',
        label: 'Run npm test && npm run build locally before pushing to GitHub',
        verificationNote: `Generates public/sitemap.xml (${CANONICAL_STATIC_ROUTES.length + ALL_ISSUES.length} canonical URLs) and prerenders ${CANONICAL_STATIC_ROUTES.length + ALL_ISSUES.length + 5} routes in dist/.`,
      },
      {
        id: 'forms-test',
        label: 'Test the 3-field embedded Google Form modal -> verify row lands in Google Forms Responses',
        verificationNote: 'Confirms https://forms.gle/Tnj7n93u5vfphVoC7 accepts public visitor feedback without sign-in.',
      },
      {
        id: 'mobile-cwv',
        label: 'Run PageSpeed Insights / Lighthouse Mobile on /, /issues, and a /issues/<slug> runbook',
        verificationNote: 'Confirm LCP <= 2.5s, CLS <= 0.1, INP <= 200ms, and responsive navigation on mobile viewports.',
      },
    ],
  },
];
