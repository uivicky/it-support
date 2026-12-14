import React, { Suspense, lazy, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  createSpaPageViewCoordinator,
  initGA,
  SeoUpdateDetail,
  trackPageView,
  trackScrollDepth,
} from './utils/analytics';
import { startWebVitalsMonitor } from './utils/webVitalsMonitor';
import {
  getLastAppliedSeoState,
  SEO_UPDATED_EVENT,
  usePageSEO,
} from './utils/seo';
import { DOMAIN_GUIDES } from './data/issuesIndex';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';

const IssuesListPage = lazy(() =>
  import('./pages/IssuesListPage').then((m) => ({ default: m.IssuesListPage }))
);
const IssueDetailPage = lazy(() =>
  import('./pages/IssueDetailPage').then((m) => ({ default: m.IssueDetailPage }))
);
const DomainGuidePage = lazy(() =>
  import('./pages/DomainGuidePage').then((m) => ({ default: m.DomainGuidePage }))
);
const AIAssistantPage = lazy(() =>
  import('./pages/AIAssistantPage').then((m) => ({ default: m.AIAssistantPage }))
);
const CommandsPage = lazy(() =>
  import('./pages/CommandsPage').then((m) => ({ default: m.CommandsPage }))
);
const NetworkingToolsPage = lazy(() =>
  import('./pages/NetworkingToolsPage').then((m) => ({ default: m.NetworkingToolsPage }))
);
const ToolsHubPage = lazy(() =>
  import('./pages/ToolsHubPage').then((m) => ({ default: m.ToolsHubPage }))
);
const InterviewPage = lazy(() =>
  import('./pages/InterviewPage').then((m) => ({ default: m.InterviewPage }))
);
const RoadmapPage = lazy(() =>
  import('./pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage }))
);
const BeginnersPage = lazy(() =>
  import('./pages/BeginnersPage').then((m) => ({ default: m.BeginnersPage }))
);
const LearningLabPage = lazy(() =>
  import('./pages/LearningLabPage').then((m) => ({ default: m.LearningLabPage }))
);
const ChallengesPage = lazy(() =>
  import('./pages/ChallengesPage').then((m) => ({ default: m.ChallengesPage }))
);
const SimulatorPage = lazy(() =>
  import('./pages/SimulatorPage').then((m) => ({ default: m.SimulatorPage }))
);
const AboutPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.TermsPage }))
);
const ProfileDashboardPage = lazy(() =>
  import('./pages/ProfileDashboardPage').then((m) => ({
    default: m.ProfileDashboardPage,
  }))
);
const MyLearningDashboardPage = lazy(() =>
  import('./pages/MyLearningDashboardPage').then((m) => ({
    default: m.MyLearningDashboardPage,
  }))
);
const CareerRoadmapDetailPage = lazy(() =>
  import('./pages/CareerRoadmapDetailPage').then((m) => ({
    default: m.CareerRoadmapDetailPage,
  }))
);
const GoogleFormsPage = lazy(() =>
  import('./pages/GoogleFormsPage').then((m) => ({
    default: m.GoogleFormsPage,
  }))
);
const SkillAssessmentPage = lazy(() =>
  import('./pages/SkillAssessmentPage').then((m) => ({
    default: m.SkillAssessmentPage,
  }))
);
const ResumeBuilderPage = lazy(() =>
  import('./pages/ResumeBuilderPage').then((m) => ({
    default: m.ResumeBuilderPage,
  }))
);
const GrowthIntelligencePage = lazy(() =>
  import('./pages/GrowthIntelligencePage').then((m) => ({
    default: m.GrowthIntelligencePage,
  }))
);
const JobPreparationPage = lazy(() =>
  import('./pages/JobPreparationPage').then((m) => ({
    default: m.JobPreparationPage,
  }))
);

function RouteLoadingFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-600 dark:text-slate-400">
      Loading IT SUPPORT workspace...
    </div>
  );
}

const SCROLL_MILESTONES: ReadonlyArray<25 | 50 | 75 | 90> = [25, 50, 75, 90];

function AnalyticsTracker() {
  const { pathname, search } = useLocation();
  const coordinatorRef = useRef<ReturnType<typeof createSpaPageViewCoordinator> | null>(null);
  const firedDepthsRef = useRef<Set<number>>(new Set());

  if (!coordinatorRef.current) {
    coordinatorRef.current = createSpaPageViewCoordinator(trackPageView);
  }

  useEffect(() => {
    initGA();
    startWebVitalsMonitor();
  }, []);

  useEffect(() => {
    const coordinator = coordinatorRef.current!;
    const handleSeoUpdated = (event: Event) => {
      const detail = (event as CustomEvent<SeoUpdateDetail>).detail;
      if (detail) {
        coordinator.onSeoUpdated(detail);
      }
    };

    window.addEventListener(SEO_UPDATED_EVENT, handleSeoUpdated);
    return () => window.removeEventListener(SEO_UPDATED_EVENT, handleSeoUpdated);
  }, []);

  useEffect(() => {
    const fullPath = `${pathname}${search}`;
    firedDepthsRef.current = new Set();
    coordinatorRef.current!.onRouteChange({
      pathname,
      fullPath,
      appliedSeo: getLastAppliedSeoState(),
    });
  }, [pathname, search]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const scrollHeight = doc.scrollHeight - window.innerHeight;
      if (scrollHeight <= 100) return;
      const percent = Math.min(100, Math.round((scrollTop / scrollHeight) * 100));

      for (const milestone of SCROLL_MILESTONES) {
        if (percent >= milestone && !firedDepthsRef.current.has(milestone)) {
          firedDepthsRef.current.add(milestone);
          trackScrollDepth(milestone, pathname);
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  const location = useLocation();

  usePageSEO({
    title: '404 Page Not Found',
    description:
      'The requested page does not exist on IT SUPPORT. Browse our 325+ IT troubleshooting runbooks, beginner lessons, or interactive learning labs.',
    canonicalPath: location.pathname || '/404',
    robots: 'noindex, nofollow',
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <p className="font-mono text-sm font-semibold text-sky-700 dark:text-[#27d3f0]">HTTP 404</p>
      <h1 className="mt-2 font-['Sora',sans-serif] text-3xl font-bold text-slate-900 dark:text-white">
        Page Not Found
      </h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        The page you requested does not exist. Jump back to Beginner Lessons, Visual Lab, or the 325+ IT Knowledge Base.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d]"
        >
          Go to Home
        </Link>
        <Link
          to="/beginners"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0]"
        >
          Start Beginner Lessons
        </Link>
        <Link
          to="/issues"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 hover:border-indigo-500 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#8b6cff]"
        >
          Browse All 325+ Issues
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AnalyticsTracker />
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/beginners" element={<BeginnersPage />} />
            <Route path="/learning-lab" element={<LearningLabPage />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/issues" element={<IssuesListPage />} />
            <Route path="/quick-desk" element={<IssuesListPage defaultView="desk" />} />
            <Route path="/issues/:slug" element={<IssueDetailPage />} />
            <Route path="/ai-assistant" element={<AIAssistantPage />} />

            {/* 7 Dedicated Platform Troubleshooting Guides */}
            <Route
              path="/windows-troubleshooting"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.windows} />}
            />
            <Route
              path="/networking-solutions"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.networking} />}
            />
            <Route
              path="/active-directory-guide"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.activeDirectory} />}
            />
            <Route
              path="/microsoft-365-guide"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.microsoft365} />}
            />
            <Route
              path="/windows-server-guide"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.windowsServer} />}
            />
            <Route
              path="/linux-troubleshooting"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.linux} />}
            />
            <Route
              path="/azure-cloud-guide"
              element={<DomainGuidePage guide={DOMAIN_GUIDES.azureCloud} />}
            />

            {/* Interactive Tools, CLI Library, Interview Prep & Career Roadmap */}
            <Route path="/commands" element={<CommandsPage />} />
            <Route path="/networking-tools" element={<NetworkingToolsPage />} />
            <Route path="/tools" element={<ToolsHubPage />} />
            <Route path="/interview-questions" element={<InterviewPage />} />
            <Route path="/job-preparation" element={<JobPreparationPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            <Route path="/roadmap/:slug" element={<CareerRoadmapDetailPage />} />
            <Route path="/skill-assessment" element={<SkillAssessmentPage />} />
            <Route path="/resume-builder" element={<ResumeBuilderPage />} />
            <Route path="/profile" element={<ProfileDashboardPage />} />
            <Route path="/my-learning" element={<MyLearningDashboardPage />} />
            <Route path="/google-forms" element={<GoogleFormsPage />} />
            <Route path="/growth-intelligence" element={<GrowthIntelligencePage />} />

            {/* Informational & Legal Pages */}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms" element={<TermsPage />} />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
