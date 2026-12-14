import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  Copy,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  HelpCircle,
  Keyboard,
  Layers,
  ListChecks,
  MessageSquare,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import {
  ATS_RESUME_CHECKLIST,
  JOB_PREP_MODULES,
  JOB_PREP_QUESTIONS,
  JobPrepModuleId,
  JobPrepQuestion,
  PORTFOLIO_PROJECT_GUIDE,
  RESUME_BULLET_COMPARISONS,
  SAMPLE_TICKET_DOCUMENTS,
  STAR_INTERVIEW_TEMPLATES,
  TECHNICAL_COMMUNICATION_TIPS,
} from '../data/jobPrepData';
import {
  useLearningProgress,
  useSavedSkillAssessment,
} from '../hooks/useLearningProgress';
import { trackToolUsed } from '../utils/analytics';
import {
  buildJobPrepRecommendations,
  filterJobPrepQuestions,
  JOB_PREP_UPDATED_EVENT,
  JobPrepProgressState,
  loadJobPrepProgress,
  saveJobPrepProgress,
  toggleAtsChecklistItem,
  toggleJobPrepBookmark,
  toggleJobPrepReviewed,
} from '../utils/jobPrepEngine';
import { buildFaqSchema, CANONICAL_SITE_ORIGIN, usePageSEO } from '../utils/seo';

type WorkspaceView = 'practice' | 'library' | 'resume-guide' | 'portfolio-guide';

export const JobPreparationPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progress } = useLearningProgress();
  const savedAssessment = useSavedSkillAssessment();

  const [jobPrepState, setJobPrepState] = useState<JobPrepProgressState>(() =>
    loadJobPrepProgress()
  );

  // Determine initial module/view from URL query if provided
  const paramModule = searchParams.get('module') as JobPrepModuleId | null;
  const paramMode = searchParams.get('mode') as WorkspaceView | null;

  const [selectedModule, setSelectedModule] = useState<JobPrepModuleId>(() => {
    if (
      paramModule &&
      (paramModule === 'all' || JOB_PREP_MODULES.some((m) => m.id === paramModule))
    ) {
      return paramModule;
    }
    return 'all';
  });

  const [activeView, setActiveView] = useState<WorkspaceView>(() => {
    if (paramModule === 'resume-guide' || paramMode === 'resume-guide') return 'resume-guide';
    if (paramModule === 'portfolio-guide' || paramMode === 'portfolio-guide')
      return 'portfolio-guide';
    if (paramMode === 'library') return 'library';
    return 'practice';
  });

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Entry-Level' | 'Intermediate'>(
    'All'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  // Interactive Practice Mode states
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [userDraftNotes, setUserDraftNotes] = useState<Record<string, string>>({});
  const [expandedLibraryIds, setExpandedLibraryIds] = useState<Record<string, boolean>>({});
  const [copiedTicketId, setCopiedTicketId] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setJobPrepState(loadJobPrepProgress());
    window.addEventListener(JOB_PREP_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(JOB_PREP_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Sync URL ?module=... updates cleanly
  useEffect(() => {
    if (!paramModule) return;
    if (paramModule === 'resume-guide') {
      setSelectedModule('resume-guide');
      setActiveView('resume-guide');
    } else if (paramModule === 'portfolio-guide') {
      setSelectedModule('portfolio-guide');
      setActiveView('portfolio-guide');
    } else if (paramModule === 'all' || JOB_PREP_MODULES.some((m) => m.id === paramModule)) {
      setSelectedModule(paramModule);
      if (activeView === 'resume-guide' || activeView === 'portfolio-guide') {
        setActiveView('practice');
      }
    }
  }, [paramModule]);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Career Roadmaps', item: '/roadmap' },
    { name: 'Job Preparation Center', item: '/job-preparation' },
  ];

  const seoSchemas = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'IT Support Job Preparation Center — Interview Practice, ATS Resume & Portfolio Guide',
        description:
          'Prepare for Helpdesk, Desktop Support, Networking, Active Directory, Microsoft 365, and Windows troubleshooting interviews with interactive step-by-step practice, STAR templates, and home lab portfolios.',
        url: `${CANONICAL_SITE_ORIGIN}/job-preparation`,
        inLanguage: 'en',
      },
      buildFaqSchema(
        JOB_PREP_QUESTIONS.slice(0, 10).map((q) => ({
          question: q.question,
          answer: `${q.beginnerExplanation} ${q.technicalAnswer}`,
        }))
      ),
    ],
    []
  );

  usePageSEO({
    title: 'IT Support Job Preparation Center — Interview Practice & Guides',
    description:
      'Practice Windows, Networking, Active Directory, Microsoft 365, and HR IT Support interviews step-by-step with practical workplace examples, ATS checklists, and sample ticket docs.',
    canonicalPath: '/job-preparation',
    breadcrumbs,
    jsonLd: seoSchemas,
  });

  const filteredQuestions = useMemo(
    () =>
      filterJobPrepQuestions({
        moduleId: selectedModule,
        difficulty: difficultyFilter,
        searchQuery,
        bookmarkedOnly,
        bookmarkedIds: jobPrepState.bookmarkedQuestionIds,
      }),
    [selectedModule, difficultyFilter, searchQuery, bookmarkedOnly, jobPrepState.bookmarkedQuestionIds]
  );

  // Clamp practiceIndex whenever filtered list changes
  useEffect(() => {
    setPracticeIndex(0);
    setIsAnswerRevealed(false);
  }, [selectedModule, difficultyFilter, searchQuery, bookmarkedOnly]);

  const safePracticeIndex =
    filteredQuestions.length > 0 ? Math.min(practiceIndex, filteredQuestions.length - 1) : 0;
  const activePracticeQuestion: JobPrepQuestion | undefined = filteredQuestions[safePracticeIndex];

  const recommendations = useMemo(
    () =>
      buildJobPrepRecommendations({
        progress,
        savedAssessment,
        jobPrepState,
      }),
    [progress, savedAssessment, jobPrepState]
  );

  const handleSelectModule = (moduleId: JobPrepModuleId) => {
    setSelectedModule(moduleId);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (moduleId === 'all') {
        next.delete('module');
      } else {
        next.set('module', moduleId);
      }
      return next;
    });

    if (moduleId === 'resume-guide') {
      setActiveView('resume-guide');
    } else if (moduleId === 'portfolio-guide') {
      setActiveView('portfolio-guide');
    } else if (activeView === 'resume-guide' || activeView === 'portfolio-guide') {
      setActiveView('practice');
    }

    saveJobPrepProgress({
      ...jobPrepState,
      lastModuleId: moduleId,
    });
    trackToolUsed('job_preparation', `module_${moduleId}`, 'career');
  };

  const handleSwitchView = (view: WorkspaceView) => {
    setActiveView(view);
    if (view === 'resume-guide') {
      setSelectedModule('resume-guide');
    } else if (view === 'portfolio-guide') {
      setSelectedModule('portfolio-guide');
    } else if (selectedModule === 'resume-guide' || selectedModule === 'portfolio-guide') {
      setSelectedModule('all');
    }
  };

  const goToPreviousQuestion = () => {
    if (filteredQuestions.length <= 1) return;
    setPracticeIndex((prev) => (prev - 1 + filteredQuestions.length) % filteredQuestions.length);
    setIsAnswerRevealed(false);
  };

  const goToNextQuestion = () => {
    if (filteredQuestions.length <= 1) return;
    setPracticeIndex((prev) => (prev + 1) % filteredQuestions.length);
    setIsAnswerRevealed(false);
  };

  const handlePracticeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPreviousQuestion();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNextQuestion();
    }
  };

  const handleToggleReviewed = (questionId: string) => {
    const next = toggleJobPrepReviewed(jobPrepState, questionId);
    setJobPrepState(next);
    trackToolUsed('job_preparation', `reviewed_${questionId}`, 'career');
  };

  const handleToggleBookmark = (questionId: string) => {
    const next = toggleJobPrepBookmark(jobPrepState, questionId);
    setJobPrepState(next);
  };

  const handleToggleAtsItem = (atsId: string) => {
    const next = toggleAtsChecklistItem(jobPrepState, atsId);
    setJobPrepState(next);
  };

  const handleCopyTicket = async (ticketId: string) => {
    const ticket = SAMPLE_TICKET_DOCUMENTS.find((t) => t.id === ticketId);
    if (!ticket) return;
    const text = [
      `[${ticket.ticketNumber}] ${ticket.title} (${ticket.priority})`,
      '',
      `Symptom:\n${ticket.symptom}`,
      '',
      `Isolation & Checks Run:\n${ticket.isolationChecks.map((s) => `- ${s}`).join('\n')}`,
      '',
      `Root Cause:\n${ticket.rootCause}`,
      '',
      `Resolution Action:\n${ticket.resolutionAction.map((s) => `- ${s}`).join('\n')}`,
      '',
      `Verification:\n${ticket.verification}`,
      '',
      `Escalation / Follow-Up Note:\n${ticket.escalationNote}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedTicketId(ticketId);
      trackToolUsed('job_preparation', `copy_ticket_${ticket.ticketNumber}`, 'career');
      window.setTimeout(() => setCopiedTicketId(null), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const reviewedCount = jobPrepState.reviewedQuestionIds.length;
  const totalQuestions = JOB_PREP_QUESTIONS.length;
  const atsCompletedCount = jobPrepState.checkedAtsIds.length;
  const totalAtsCount = ATS_RESUME_CHECKLIST.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Workspace Hero Header */}
      <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:border-[#242e4e] dark:from-[#121629] dark:via-[#0d101b] dark:to-[#080b14] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 min-w-0 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 shrink-0" />
              <span>Helpdesk · Desktop Support · Entry to L2 Career Prep</span>
            </p>
            <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
              IT Support Job Preparation Center
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Practice real technical troubleshooting and HR interview answers step-by-step in plain English, drill follow-up questions, upgrade your ATS resume, and document hands-on IT lab projects—100% open with progress saved locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/resume-builder"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap"
            >
              <FileText className="h-4 w-4 shrink-0" />
              <span>ATS Resume Builder</span>
            </Link>
            <Link
              to="/skill-assessment"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0] whitespace-nowrap"
            >
              <ClipboardCheck className="h-4 w-4 text-sky-700 dark:text-[#27d3f0] shrink-0" />
              <span>Skill Assessment</span>
            </Link>
            <Link
              to="/interview-questions"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#8b6cff] whitespace-nowrap"
            >
              <span>Quick 55-Q&amp;A Reference</span>
            </Link>
          </div>
        </div>

        {/* Honest Practice Progress Strip (No Fake Readiness Claims) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200/80 dark:border-[#1d2540]">
          <div className="rounded-xl border border-slate-200 bg-white/80 dark:border-[#1e2642] dark:bg-[#080a12]/90 px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Questions Practiced
            </p>
            <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {reviewedCount} / {totalQuestions}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 dark:border-[#1e2642] dark:bg-[#080a12]/90 px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Saved for Review
            </p>
            <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
              {jobPrepState.bookmarkedQuestionIds.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 dark:border-[#1e2642] dark:bg-[#080a12]/90 px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              ATS Resume Checks
            </p>
            <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {atsCompletedCount} / {totalAtsCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white/80 dark:border-[#1e2642] dark:bg-[#080a12]/90 px-4 py-3">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Tickets Solved (Sim)
            </p>
            <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-indigo-700 dark:text-[#8b6cff] tabular-nums">
              {progress.solvedScenarioIds.length} / 13
            </p>
          </div>
        </div>
      </header>

      {/* Personalized Prep Focus (Connected to Real Learning History) */}
      <section
        aria-labelledby="personalized-prep-heading"
        className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff] inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" />
              <span>Personalized From Your Study History</span>
            </p>
            <h2
              id="personalized-prep-heading"
              className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
            >
              Suggested Next Preparation Focus
            </h2>
          </div>
          <Link
            to="/my-learning"
            rel="nofollow"
            className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap shrink-0"
          >
            View My Learning Dashboard →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  Based on {rec.source}
                </p>
                <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {rec.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {rec.reason}
                </p>
              </div>
              <div>
                {rec.actionRoute.startsWith('/job-preparation?module=') ? (
                  <button
                    type="button"
                    onClick={() => handleSelectModule(rec.moduleId)}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline cursor-pointer"
                  >
                    <span>{rec.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <Link
                    to={rec.actionRoute}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                  >
                    <span>{rec.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* All 10 Career Preparation Modules Selector */}
      <section aria-labelledby="modules-directory-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="modules-directory-heading"
              className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
            >
              10 Practical Job Preparation Modules
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Select a technical topic track, HR STAR practice, resume checklist, or home-lab portfolio guide.
            </p>
          </div>

          {/* Primary Workspace Mode Switcher */}
          <div
            role="tablist"
            aria-label="Job Preparation Workspace Views"
            className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-1 gap-1"
          >
            {[
              { id: 'practice' as const, label: 'Practice Mode', icon: Sparkles },
              { id: 'library' as const, label: 'All Q&As List', icon: Layers },
              { id: 'resume-guide' as const, label: 'Resume & ATS', icon: FileText },
              { id: 'portfolio-guide' as const, label: 'Portfolio & Tickets', icon: FolderKanban },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSwitchView(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-indigo-600 text-white dark:bg-[#27d3f0] dark:text-[#06070d]'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 10 Module Directory Grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {JOB_PREP_MODULES.map((mod) => {
            const count =
              mod.kind === 'interview-category'
                ? JOB_PREP_QUESTIONS.filter((q) => q.moduleId === mod.id).length
                : mod.id === 'resume-guide'
                ? ATS_RESUME_CHECKLIST.length
                : PORTFOLIO_PROJECT_GUIDE.length;
            const active = selectedModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleSelectModule(mod.id)}
                className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer min-w-0 flex flex-col justify-between gap-2 ${
                  active
                    ? 'border-sky-600 bg-sky-50/80 dark:border-[#27d3f0] dark:bg-[#0e1829]'
                    : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-[#1e2642] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>{mod.kind === 'interview-category' ? 'Interview' : 'Guide'}</span>
                    <span className="tabular-nums">
                      {count} {mod.kind === 'interview-category' ? 'Q&As' : 'items'}
                    </span>
                  </div>
                  <p className="font-['Sora',sans-serif] text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {mod.title}
                  </p>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                  {mod.targetRoles}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ==================== VIEW 1 & 2: INTERACTIVE PRACTICE OR LIBRARY ==================== */}
      {(activeView === 'practice' || activeView === 'library') && (
        <section className="space-y-6">
          {/* Filter Controls Bar */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectModule('all')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedModule === 'all'
                    ? 'border-indigo-600 bg-indigo-600 text-white dark:border-[#8b6cff] dark:bg-[#8b6cff] dark:text-[#06070d]'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                }`}
              >
                All Categories ({JOB_PREP_QUESTIONS.length})
              </button>

              {(['All', 'Entry-Level', 'Intermediate'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficultyFilter(diff)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    difficultyFilter === diff
                      ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0] font-semibold'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-400'
                  }`}
                >
                  {diff === 'All' ? 'All Levels' : diff}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setBookmarkedOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  bookmarkedOnly
                    ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-400 dark:bg-amber-500/15 dark:text-amber-300 font-semibold'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-400'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>Saved Only ({jobPrepState.bookmarkedQuestionIds.length})</span>
              </button>
            </div>

            <div className="relative w-full lg:w-80">
              <label htmlFor="job-prep-search" className="sr-only">
                Search interview topics, commands, or answers
              </label>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                id="job-prep-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search DNS, 4740, BSOD, DISM, MFA, STAR..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-500 focus:border-sky-600 focus:outline-none dark:border-[#242c46] dark:bg-[#080a12] dark:text-white dark:focus:border-[#27d3f0]"
              />
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No interview questions match your active filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedModule('all');
                  setDifficultyFilter('All');
                  setSearchQuery('');
                  setBookmarkedOnly(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : activeView === 'practice' && activePracticeQuestion ? (
            /* ==================== INTERACTIVE PRACTICE MODE ==================== */
            <div
              tabIndex={0}
              onKeyDown={handlePracticeKeyDown}
              aria-label="Interactive Interview Practice Workspace"
              className="rounded-2xl border border-slate-200 bg-white dark:border-[#232c48] dark:bg-[#0d101b] p-6 sm:p-8 space-y-6 focus:outline-2 focus:outline-sky-500"
            >
              {/* Practice Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                    Question {safePracticeIndex + 1} of {filteredQuestions.length}
                  </span>
                  <span>·</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {activePracticeQuestion.category}
                  </span>
                  <span>·</span>
                  <span>{activePracticeQuestion.topicTag}</span>
                  <span>·</span>
                  <span className="font-medium text-indigo-700 dark:text-[#8b6cff]">
                    {activePracticeQuestion.difficulty}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(activePracticeQuestion.id)}
                    aria-pressed={jobPrepState.bookmarkedQuestionIds.includes(
                      activePracticeQuestion.id
                    )}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      jobPrepState.bookmarkedQuestionIds.includes(activePracticeQuestion.id)
                        ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-400 dark:bg-amber-500/15 dark:text-amber-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-500 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>
                      {jobPrepState.bookmarkedQuestionIds.includes(activePracticeQuestion.id)
                        ? 'Saved'
                        : 'Save'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleReviewed(activePracticeQuestion.id)}
                    aria-pressed={jobPrepState.reviewedQuestionIds.includes(
                      activePracticeQuestion.id
                    )}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      jobPrepState.reviewedQuestionIds.includes(activePracticeQuestion.id)
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {jobPrepState.reviewedQuestionIds.includes(activePracticeQuestion.id)
                        ? 'Practiced'
                        : 'Mark Practiced'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Prompt */}
              <div className="space-y-4">
                <h2 className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                  {activePracticeQuestion.question}
                </h2>

                {/* Active Recall / Think First Box */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-4 space-y-2.5">
                  <label
                    htmlFor="practice-self-draft"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    Step 1 — Pause &amp; draft or say your answer out loud before revealing (optional scratchpad):
                  </label>
                  <textarea
                    id="practice-self-draft"
                    rows={3}
                    value={userDraftNotes[activePracticeQuestion.id] || ''}
                    onChange={(e) =>
                      setUserDraftNotes((prev) => ({
                        ...prev,
                        [activePracticeQuestion.id]: e.target.value,
                      }))
                    }
                    placeholder="Jot down your first check, commands, or STAR outline before revealing the guide..."
                    className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-sky-600 focus:outline-none dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white"
                  />
                </div>

                {/* Reveal Toggle + Next/Prev Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAnswerRevealed((prev) => !prev);
                      if (!isAnswerRevealed) {
                        trackToolUsed(
                          'job_preparation',
                          `reveal_${activePracticeQuestion.id}`,
                          'career'
                        );
                      }
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer"
                  >
                    {isAnswerRevealed ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        <span>Hide Suggested Answer</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        <span>Reveal Suggested Answer &amp; Breakdown</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 mr-1">
                      <Keyboard className="h-3.5 w-3.5" />
                      <span>Use Left / Right arrows</span>
                    </span>
                    <button
                      type="button"
                      onClick={goToPreviousQuestion}
                      disabled={filteredQuestions.length <= 1}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 disabled:opacity-45 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white dark:hover:border-[#27d3f0] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      onClick={goToNextQuestion}
                      disabled={filteredQuestions.length <= 1}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 disabled:opacity-45 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white dark:hover:border-[#27d3f0] cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Revealed Full Breakdown */}
              {isAnswerRevealed && <QuestionBreakdownCard question={activePracticeQuestion} />}
            </div>
          ) : (
            /* ==================== QUESTION LIBRARY VIEW ==================== */
            <div className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                Showing <strong>{filteredQuestions.length}</strong> interview questions. Click any question to inspect the full explanation, procedure, mistakes, and follow-ups.
              </p>

              {filteredQuestions.map((q, idx) => {
                const expanded = Boolean(expandedLibraryIds[q.id]);
                const reviewed = jobPrepState.reviewedQuestionIds.includes(q.id);
                const bookmarked = jobPrepState.bookmarkedQuestionIds.includes(q.id);

                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono">Q{idx + 1}</span>
                          <span>·</span>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {q.category}
                          </span>
                          <span>·</span>
                          <span>{q.topicTag}</span>
                          <span>·</span>
                          <span className="text-indigo-700 dark:text-[#8b6cff] font-medium">
                            {q.difficulty}
                          </span>
                        </div>
                        <h3 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                          {q.question}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleBookmark(q.id)}
                          aria-label={bookmarked ? 'Remove bookmark' : 'Save question'}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                            bookmarked
                              ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-400 dark:bg-amber-500/15 dark:text-amber-300'
                              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                          }`}
                        >
                          <Bookmark className="h-3.5 w-3.5" />
                          <span>{bookmarked ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleReviewed(q.id)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                            reviewed
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-300'
                              : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{reviewed ? 'Practiced' : 'Mark Practiced'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedLibraryIds((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          aria-expanded={expanded}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-600/40 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0] cursor-pointer"
                        >
                          <span>{expanded ? 'Collapse Answer' : 'View Breakdown'}</span>
                          {expanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {expanded && <QuestionBreakdownCard question={q} />}
                  </article>
                );
              })}
            </div>
          )}

          {/* Extra HR & Communication Tips Panel when viewing HR Behavioral or All */}
          {(selectedModule === 'hr-behavioral' || selectedModule === 'all') && (
            <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 sm:p-7 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  HR &amp; Technical Communication Framework
                </p>
                <h2 className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                  STAR Method Examples &amp; Spoken Communication Habits
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {TECHNICAL_COMMUNICATION_TIPS.map((tip) => (
                  <div
                    key={tip.title}
                    className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-4 space-y-1.5"
                  >
                    <h3 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                      {tip.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {tip.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {STAR_INTERVIEW_TEMPLATES.map((story) => (
                  <div
                    key={story.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-5 space-y-3"
                  >
                    <div className="space-y-1">
                      <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                        “{story.prompt}”
                      </h3>
                      <p className="text-xs text-indigo-700 dark:text-[#8b6cff] font-medium">
                        What interviewers listen for: {story.whatInterviewersLookFor}
                      </p>
                    </div>
                    <dl className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <div>
                        <dt className="font-bold text-slate-900 dark:text-white inline">
                          Situation:{' '}
                        </dt>
                        <dd className="inline">{story.situation}</dd>
                      </div>
                      <div>
                        <dt className="font-bold text-slate-900 dark:text-white inline">
                          Task:{' '}
                        </dt>
                        <dd className="inline">{story.task}</dd>
                      </div>
                      <div>
                        <dt className="font-bold text-slate-900 dark:text-white inline">
                          Action:{' '}
                        </dt>
                        <dd className="inline">{story.action}</dd>
                      </div>
                      <div>
                        <dt className="font-bold text-slate-900 dark:text-white inline">
                          Result:{' '}
                        </dt>
                        <dd className="inline">{story.result}</dd>
                      </div>
                    </dl>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 pt-1">
                      Tip: {story.communicationTip}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </section>
      )}

      {/* ==================== VIEW 3: IT RESUME IMPROVEMENT & ATS CHECKLIST ==================== */}
      {activeView === 'resume-guide' && (
        <section className="space-y-8">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                Module 09 · Resume &amp; Applicant Tracking Systems
              </p>
              <h2 className="font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white">
                IT Support Resume Improvement Guide &amp; ATS Checklist
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Check off each formatting and keyword rule below (progress saves locally), then build or export your clean single-column resume inside our existing ATS Resume Builder.
              </p>
            </div>
            <Link
              to="/resume-builder"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4" />
              <span>Open ATS Resume Builder</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Interactive ATS Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
              <div className="flex items-center gap-2">
                <ListChecks className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                <h3 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                  Interactive ATS Resume Checklist ({atsCompletedCount}/{totalAtsCount})
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Saved automatically in your browser
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {ATS_RESUME_CHECKLIST.map((item) => {
                const checked = jobPrepState.checkedAtsIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleAtsItem(item.id)}
                    aria-pressed={checked}
                    className={`text-left rounded-xl border p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                      checked
                        ? 'border-emerald-500/45 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a12] dark:hover:border-[#27d3f0]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-[#06070d]'
                          : 'border-slate-300 bg-white dark:border-[#2c3758] dark:bg-[#0d101b]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.section}
                      </p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Before vs After Bullet Upgrades */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-5">
            <h3 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
              Weak vs. Recruiter-Ready Resume Bullets
            </h3>
            <div className="space-y-4">
              {RESUME_BULLET_COMPARISONS.map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-5 space-y-3"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                    {row.focusArea}
                  </p>
                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3.5 space-y-1">
                      <p className="text-xs font-bold text-rose-700 dark:text-rose-400">
                        Avoid (Too Vague)
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        “{row.weakBullet}”
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        Better (Tools + Action + Outcome)
                      </p>
                      <p className="text-sm text-slate-900 dark:text-white font-medium">
                        “{row.strongBullet}”
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Why it passes interviews: {row.whyItWorks}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ==================== VIEW 4: PORTFOLIO PROJECTS & TICKET DOCUMENTATION ==================== */}
      {activeView === 'portfolio-guide' && (
        <section className="space-y-8">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 sm:p-8 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              Module 10 · Home Labs &amp; Enterprise Documentation
            </p>
            <h2 className="font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white">
              Practical IT Project Portfolio &amp; Ticket Documentation Guide
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              No prior Helpdesk job title yet? Build these three zero-cost virtual labs and sample ticket write-ups to demonstrate real troubleshooting discipline on your resume and GitHub.
            </p>
          </div>

          {/* 3 Portfolio Projects */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PORTFOLIO_PROJECT_GUIDE.map((proj) => (
              <article
                key={proj.id}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-sky-700 dark:text-[#27d3f0]">
                      {proj.targetRole} · {proj.estimatedTime}
                    </p>
                    <h3 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {proj.title}
                    </h3>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Skills You Demonstrate
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {proj.skillsDemonstrated.map((sk) => (
                        <li key={sk} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                          <span>{sk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                      Build Steps
                    </p>
                    <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-decimal pl-4">
                      {proj.stepsToBuild.map((st) => (
                        <li key={st}>{st}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-3.5 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                      Resume Project Summary Copy
                    </p>
                    <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                      {proj.resumeReadyDescription}
                    </p>
                  </div>
                </div>

                <Link
                  to={proj.relatedPracticeLink.to}
                  className="inline-flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-sky-700 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-[#27d3f0] dark:hover:border-[#27d3f0]"
                >
                  <span>{proj.relatedPracticeLink.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>

          {/* Sample Helpdesk Ticket Documentation */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-5">
            <div>
              <h3 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                Sample Helpdesk Ticket Documentation (Copy-Ready Structure)
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Use the standard Symptom → Isolation → Root Cause → Action → Verification format so L2 engineers and audits always have complete evidence.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {SAMPLE_TICKET_DOCUMENTS.map((ticket) => (
                <div
                  key={ticket.id}
                  className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 dark:border-[#1a223b] pb-3">
                    <div className="space-y-1">
                      <p className="font-mono text-xs font-bold text-sky-700 dark:text-[#27d3f0]">
                        {ticket.ticketNumber} · {ticket.priority}
                      </p>
                      <h4 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                        {ticket.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyTicket(ticket.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white cursor-pointer shrink-0"
                    >
                      {copiedTicketId === ticket.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy Ticket</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Symptom</p>
                      <p>{ticket.symptom}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        Isolation &amp; Checks Run
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                        {ticket.isolationChecks.map((chk) => (
                          <li key={chk}>{chk}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Root Cause</p>
                      <p>{ticket.rootCause}</p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        Resolution Action
                      </p>
                      <ul className="list-disc pl-4 space-y-1">
                        {ticket.resolutionAction.map((act) => (
                          <li key={act}>{act}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-bold text-emerald-700 dark:text-emerald-400">
                        Verification
                      </p>
                      <p>{ticket.verification}</p>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Follow-Up: {ticket.escalationNote}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Cross-Platform Ecosystem Links */}
      <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
        <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
          Connect Interview Prep With Hands-On IT SUPPORT Tools
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          {[
            { label: 'ATS Resume Builder', to: '/resume-builder', sub: '4 Role Templates + PDF Export' },
            { label: 'Workplace Simulator', to: '/simulator', sub: '13 Multi-Step Support Tickets' },
            { label: 'IT Career Roadmaps', to: '/roadmap', sub: '9 Role-Based Curriculum Tracks' },
            { label: '325+ IT Runbooks', to: '/issues', sub: 'Command & Error Reference' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-4 hover:border-sky-600 dark:hover:border-[#27d3f0] transition-colors flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]">
                  {item.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

const QuestionBreakdownCard: React.FC<{ question: JobPrepQuestion }> = ({ question }) => {
  return (
    <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-[#1a223b]">
      {/* Beginner Explanation & Correct Technical Answer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Beginner-Friendly Explanation (Plain English)</span>
          </p>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {question.beginnerExplanation}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
            <Terminal className="h-3.5 w-3.5" />
            <span>Correct Technical Answer</span>
          </p>
          <p className="text-sm leading-relaxed text-slate-900 dark:text-slate-100">
            {question.technicalAnswer}
          </p>
        </div>
      </div>

      {/* Practical Workplace Example */}
      <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 dark:border-[#242e4e] dark:bg-[#101528] p-4 space-y-1.5">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
          <Briefcase className="h-3.5 w-3.5" />
          <span>Practical Workplace Example</span>
        </p>
        <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {question.practicalExample}
        </p>
      </div>

      {/* Troubleshooting Procedure + Common Mistakes + Follow-Up Questions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
            <ListChecks className="h-3.5 w-3.5" />
            <span>Step-by-Step Procedure</span>
          </p>
          <ol className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-decimal pl-4">
            {question.troubleshootingProcedure.map((step) => (
              <li key={step} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Common Interview Mistakes</span>
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {question.commonMistakes.map((mistake) => (
              <li key={mistake} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                <span className="leading-relaxed">{mistake}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4 space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Likely Follow-Up Questions</span>
          </p>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {question.followUpQuestions.map((fu) => (
              <li key={fu} className="flex items-start gap-2">
                <HelpCircle className="h-3.5 w-3.5 text-indigo-600 dark:text-[#8b6cff] shrink-0 mt-1" />
                <span className="leading-relaxed">{fu}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Verified Related Runbooks & Labs */}
      {question.relatedLinks.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="font-semibold text-slate-500 dark:text-slate-400">
            Related Practice &amp; Runbooks:
          </span>
          {question.relatedLinks.map((lnk) => (
            <Link
              key={lnk.to + lnk.label}
              to={lnk.to}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-sky-700 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-[#27d3f0] dark:hover:border-[#27d3f0]"
            >
              <span>{lnk.label}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
