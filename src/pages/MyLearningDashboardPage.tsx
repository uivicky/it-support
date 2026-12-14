import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Edit3,
  GraduationCap,
  Headphones,
  History,
  Map as MapIcon,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BEGINNER_LESSONS } from '../data/beginnerLessonsData';
import { CAREER_ROADMAPS } from '../data/careerRoadmapsData';
import { SIMULATOR_SCENARIOS } from '../data/simulatorData';
import { ADVANCED_LAB_MODULES } from '../data/advancedLabsData';
import {
  useLearningProgress,
  useSavedSkillAssessment,
} from '../hooks/useLearningProgress';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import {
  buildPersonalLearningRecommendations,
  computePersonalLearningSummary,
} from '../utils/personalLearningEngine';
import { usePageSEO } from '../utils/seo';

const WEEKLY_GOAL_OPTIONS = [3, 5, 10, 15] as const;

export const MyLearningDashboardPage: React.FC = () => {
  const {
    progress,
    toggleBookmark,
    setWeeklyGoal,
    updateProfile,
    resetAllLearningHistory,
  } = useLearningProgress();
  const savedAssessment = useSavedSkillAssessment();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.profileName || 'IT Learner');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetSuccessNotice, setResetSuccessNotice] = useState(false);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'My Learning Dashboard', item: '/my-learning' },
  ];

  usePageSEO({
    title: 'My Learning Dashboard — Progress, Bookmarks & Recommendations',
    description:
      'Resume IT troubleshooting runbooks, track completed beginner lessons, review quiz and 6-domain skill assessment scores, manage bookmarks, and follow your next practical step locally.',
    canonicalPath: '/my-learning',
    robots: 'noindex, nofollow',
    breadcrumbs,
  });

  const summary = useMemo(
    () => computePersonalLearningSummary(progress, savedAssessment),
    [progress, savedAssessment]
  );

  const recommendations = useMemo(
    () =>
      buildPersonalLearningRecommendations({
        progress,
        savedAssessment,
      }),
    [progress, savedAssessment]
  );

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ profileName: nameDraft });
    setIsEditingName(false);
  };

  const handleConfirmReset = () => {
    resetAllLearningHistory();
    setNameDraft('IT Learner');
    setIsEditingName(false);
    setConfirmingReset(false);
    setResetSuccessNotice(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Workspace Header */}
      <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:border-[#242e4e] dark:from-[#121629] dark:via-[#0d101b] dark:to-[#080b14] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>Personal Learning Dashboard · Saved Locally in Your Browser</span>
            </p>

            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
                <label htmlFor="my-learning-display-name" className="sr-only">
                  Learner Display Name
                </label>
                <input
                  id="my-learning-display-name"
                  type="text"
                  maxLength={40}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="rounded-lg border border-indigo-400 bg-white px-3.5 py-2 text-base font-bold text-slate-900 focus:outline-none dark:border-[#8b6cff] dark:bg-[#080a12] dark:text-white"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d] cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(progress.profileName || 'IT Learner');
                    setIsEditingName(false);
                  }}
                  className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white break-words">
                  {progress.profileName || 'IT Learner'} — My Learning
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(progress.profileName || 'IT Learner');
                    setIsEditingName(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white/90 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-600 dark:border-[#252e4d] dark:bg-[#0b0e18] dark:text-slate-300 dark:hover:border-[#27d3f0] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Rename</span>
                </button>
              </div>
            )}

            <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Pick up right where you left off across troubleshooting runbooks, beginner lessons, simulator tickets, career roadmaps, and your 6-domain skill assessment—with zero login required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/issues"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0b0e18] dark:text-white dark:hover:border-[#27d3f0]"
            >
              <BookOpen className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
              <span>Browse 325+ Runbooks</span>
            </Link>

            {!confirmingReset && (
              <button
                type="button"
                onClick={() => {
                  setResetSuccessNotice(false);
                  setConfirmingReset(true);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs sm:text-sm font-semibold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Learning History</span>
              </button>
            )}
          </div>
        </div>

        {/* Explicit Inline Reset Confirmation */}
        {confirmingReset && (
          <div
            role="alertdialog"
            aria-labelledby="reset-confirm-heading"
            className="rounded-xl border border-rose-500/50 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-950/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2
                  id="reset-confirm-heading"
                  className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white"
                >
                  Confirm Reset of Local Learning History
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  This permanently deletes your saved bookmarks, recently viewed guides, completed lessons, quiz scores, simulator tickets, roadmap phases, and Skill Assessment results from this browser.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-rose-700 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Yes, Clear All Data</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {resetSuccessNotice && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Your local learning history and Skill Assessment results have been reset cleanly.</span>
          </div>
        )}

        {/* Real Summary Strip (Tabular Numbers Only) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white/95 dark:border-[#1e2642] dark:bg-[#0d101b] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <CalendarCheck className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
                Weekly Learning Goal
              </span>
              <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                {summary.weeklyGoalPercent}%
              </span>
            </div>
            <p className="font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {summary.weeklyCompletedCount} / {summary.weeklyGoalTarget}
              <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                activities this week
              </span>
            </p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#192038]">
              <div
                className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all"
                style={{ width: `${summary.weeklyGoalPercent}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5 pt-1">
              {WEEKLY_GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setWeeklyGoal(goal)}
                  aria-pressed={summary.weeklyGoalTarget === goal}
                  className={`flex-1 rounded-md border py-1 text-[11px] font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                    summary.weeklyGoalTarget === goal
                      ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-400 dark:border-[#1e2642] dark:bg-[#080a12] dark:text-slate-400'
                  }`}
                >
                  {goal}/wk
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-slate-200 bg-white/95 dark:border-[#1e2642] dark:bg-[#0d101b] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <GraduationCap className="h-3.5 w-3.5 text-indigo-700 dark:text-[#8b6cff]" />
                Beginner Lessons
              </span>
              <span className="font-mono tabular-nums">
                {Math.round((summary.completedLessons.length / BEGINNER_LESSONS.length) * 100)}%
              </span>
            </div>
            <p className="mt-2 font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {summary.completedLessons.length} / {BEGINNER_LESSONS.length}
            </p>
            <Link
              to={`/beginners?lesson=${summary.nextLesson.id}`}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline"
            >
              <span>
                {summary.isResumingLesson
                  ? `Resume Lesson ${summary.nextLesson.number}`
                  : `Open Lesson ${summary.nextLesson.number}`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="min-w-0 rounded-xl border border-slate-200 bg-white/95 dark:border-[#1e2642] dark:bg-[#0d101b] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Headphones className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                Workplace Simulator
              </span>
              <span className="font-mono tabular-nums">
                {Math.round((summary.solvedScenarios.length / SIMULATOR_SCENARIOS.length) * 100)}%
              </span>
            </div>
            <p className="mt-2 font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {summary.solvedScenarios.length} / {SIMULATOR_SCENARIOS.length}
              <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                tickets · {summary.completedAdvancedLabs.length}/{ADVANCED_LAB_MODULES.length} labs
              </span>
            </p>
            <Link
              to={
                summary.nextUnsolvedScenario
                  ? `/simulator?ticket=${summary.nextUnsolvedScenario.id}`
                  : summary.nextUnsolvedAdvancedLab
                    ? `/simulator?mode=labs&lab=${summary.nextUnsolvedAdvancedLab.id}`
                    : '/simulator?mode=labs'
              }
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>
                {summary.nextUnsolvedScenario
                  ? `Next: ${summary.nextUnsolvedScenario.ticketNumber}`
                  : summary.nextUnsolvedAdvancedLab
                    ? `Next Lab: ${summary.nextUnsolvedAdvancedLab.ticketNumber}`
                    : 'Review Simulator & Labs'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="min-w-0 rounded-xl border border-slate-200 bg-white/95 dark:border-[#1e2642] dark:bg-[#0d101b] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <ClipboardCheck className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
                Skill Assessment
              </span>
              {savedAssessment && (
                <span className="font-mono text-sky-700 dark:text-[#27d3f0] tabular-nums">
                  {savedAssessment.totalCorrect}/{savedAssessment.totalQuestions}
                </span>
              )}
            </div>
            <p className="mt-2 font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {savedAssessment ? `${savedAssessment.overallPercent}%` : 'Not Taken'}
            </p>
            <Link
              to="/skill-assessment"
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
            >
              <span>
                {savedAssessment
                  ? savedAssessment.readinessTier
                  : 'Run 6-Domain Assessment'}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Graceful Empty State Guide when No Local History Yet */}
      {!summary.hasAnyLearningHistory && (
        <section className="rounded-2xl border border-sky-200 bg-sky-50/70 dark:border-[#243254] dark:bg-[#0e1526] p-6 sm:p-7 space-y-4">
          <div className="space-y-1.5">
            <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
              Welcome to Your Personal Study Workspace
            </h2>
            <p className="max-w-3xl text-sm text-slate-700 dark:text-slate-300">
              No lessons, bookmarks, quiz attempts, or tickets have been recorded yet—we never generate fake progress. Start with any real study module below and your dashboard will track everything automatically in this browser:
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/beginners?lesson=what-is-a-computer"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d]"
            >
              <Play className="h-4 w-4" />
              <span>Start Lesson 1: Computer Basics</span>
            </Link>
            <Link
              to="/skill-assessment"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0]"
            >
              <ClipboardCheck className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
              <span>Take 6-Domain Skill Assessment</span>
            </Link>
            <Link
              to="/simulator?ticket=no-internet"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-emerald-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:hover:border-emerald-400"
            >
              <Headphones className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>Solve Ticket INC-1041</span>
            </Link>
          </div>
        </section>
      )}

      {/* Section 1: Continue Learning & Recommended Next Activity */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Personalized Study Continuity</span>
            </p>
            <h2 className="mt-1 font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white">
              Continue Learning &amp; Recommended Next Activity
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tailored from your viewed runbooks, lessons, simulator &amp; skill assessment
          </span>
        </div>

        {/* Continue Learning Strip */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to={`/beginners?lesson=${summary.nextLesson.id}`}
            className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-5 hover:border-sky-600 dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                {summary.isResumingLesson ? 'Resume Current Lesson' : 'Next Foundation Lesson'}
              </span>
              <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                Lesson {summary.nextLesson.number}: {summary.nextLesson.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {summary.nextLesson.chapter} · Lesson {summary.nextLesson.number} of {BEGINNER_LESSONS.length}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
              <span>Open Lesson</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {summary.recentIssues[0] ? (
            <Link
              to={`/issues/${summary.recentIssues[0].slug}`}
              className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-5 hover:border-sky-600 dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                  Last Viewed Runbook
                </span>
                <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                  {summary.recentIssues[0].title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {summary.recentIssues[0].category} · {summary.recentIssues[0].estimatedTime}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                <span>Reopen Guide</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ) : (
            <Link
              to="/issues"
              className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-5 hover:border-sky-600 dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                  Troubleshooting Library
                </span>
                <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                  325+ Real IT Runbooks
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Windows, DNS/DHCP, Active Directory, Microsoft 365 &amp; Linux guides.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                <span>Browse Runbooks</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          )}

          <Link
            to={summary.targetTrack.route}
            className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-5 hover:border-indigo-500 dark:hover:border-[#8b6cff] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Active Career Roadmap ({summary.targetTrack.percent}%)
              </span>
              <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                {summary.targetTrack.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                {summary.targetTrack.nextPhaseTitle
                  ? `Next: ${summary.targetTrack.nextPhaseTitle}`
                  : 'All roadmap phases checked off'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
              <span>Continue Track</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>

        {/* Personalized Next Activity Recommendations */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((rec) => (
            <Link
              key={rec.id}
              to={rec.to}
              className="group min-w-0 rounded-xl border border-slate-200 bg-slate-50/90 dark:border-[#1c233d] dark:bg-[#090c16] p-5 hover:border-sky-600 dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="font-bold uppercase tracking-wide text-indigo-700 dark:text-[#8b6cff]">
                    {rec.category}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 truncate">
                    {rec.badgeLabel}
                  </span>
                </div>
                <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] transition-colors">
                  {rec.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rec.reason}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                <span>{rec.ctaLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 2: Recently Viewed Runbooks & Saved Bookmarks */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recently Viewed Runbooks */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <History className="h-4 w-4 text-sky-700 dark:text-[#27d3f0] shrink-0" />
              <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white truncate">
                Recently Viewed Runbooks ({summary.recentIssues.length})
              </h2>
            </div>
            <Link
              to="/issues"
              className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap shrink-0"
            >
              All 325+ Guides
            </Link>
          </div>

          {summary.recentIssues.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-[#171e35]">
              {summary.recentIssues.map((issue) => (
                <li key={issue.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/issues/${issue.slug}`}
                    className="group flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] transition-colors line-clamp-1">
                        {issue.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {issue.category} · {issue.difficulty} · {issue.estimatedTime}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] shrink-0 mt-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No troubleshooting runbooks opened yet. Open any guide from the{' '}
              <Link to="/issues" className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline">
                325+ Runbooks Directory
              </Link>{' '}
              and it will appear here automatically.
            </p>
          )}
        </div>

        {/* Saved Bookmarks */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <Bookmark className="h-4 w-4 text-indigo-700 dark:text-[#8b6cff] shrink-0" />
              <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white truncate">
                Saved Bookmarks ({summary.bookmarkedIssues.length})
              </h2>
            </div>
            <Link
              to="/issues"
              className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline whitespace-nowrap shrink-0"
            >
              Find Runbooks to Save
            </Link>
          </div>

          {summary.bookmarkedIssues.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-[#171e35]">
              {summary.bookmarkedIssues.map((issue) => (
                <li
                  key={issue.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                >
                  <Link
                    to={`/issues/${issue.slug}`}
                    className="min-w-0 flex-1 group"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] transition-colors line-clamp-1">
                      {issue.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {issue.category} · {issue.estimatedTime}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(issue.id)}
                    aria-label={`Remove bookmark for ${issue.title}`}
                    title="Remove bookmark"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:border-rose-500/50 hover:text-rose-600 dark:border-[#232b45] dark:bg-[#080a12] dark:text-slate-400 dark:hover:text-rose-400 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No saved runbooks yet. Click the{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">Bookmark</span> button on any troubleshooting guide to build your personal quick-reference list.
            </p>
          )}
        </div>
      </section>

      {/* Section 3: Completed Lessons & Workplace Simulator Progress */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Completed Lessons */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <GraduationCap className="h-4 w-4 text-sky-700 dark:text-[#27d3f0] shrink-0" />
              <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white truncate tabular-nums">
                Completed Lessons ({summary.completedLessons.length}/{BEGINNER_LESSONS.length})
              </h2>
            </div>
            <Link
              to={`/beginners?lesson=${summary.nextLesson.id}`}
              className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap shrink-0"
            >
              Open Lessons
            </Link>
          </div>

          {summary.completedLessons.length > 0 ? (
            <div className="space-y-3">
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {summary.completedLessons.slice(0, 8).map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      to={`/beginners?lesson=${lesson.id}`}
                      className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs font-medium text-slate-800 hover:border-emerald-500 dark:text-slate-200"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span className="truncate">
                        {lesson.number}. {lesson.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {summary.completedLessons.length > 8 && (
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  + {summary.completedLessons.length - 8} more completed lessons in the Beginner Curriculum.
                </p>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Zero lessons completed yet. Begin with{' '}
              <Link
                to="/beginners?lesson=what-is-a-computer"
                className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                Lesson 1: What Is a Computer?
              </Link>{' '}
              and mark each lesson complete after finishing its mini-quiz.
            </p>
          )}
        </div>

        {/* Workplace Simulator & Interactive Labs Progress */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
            <div className="flex items-center gap-2 min-w-0">
              <Headphones className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white truncate tabular-nums">
                Simulator ({summary.solvedScenarios.length}/{SIMULATOR_SCENARIOS.length}) &amp; Labs ({summary.completedAdvancedLabs.length}/{ADVANCED_LAB_MODULES.length})
              </h2>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/simulator?mode=labs"
                className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
              >
                Open 10 Interactive Labs
              </Link>
              <Link
                to="/simulator"
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
              >
                Tickets
              </Link>
            </div>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {ADVANCED_LAB_MODULES.map((lab) => {
              const done = summary.completedAdvancedLabs.some((c) => c.id === lab.id);
              return (
                <Link
                  key={lab.id}
                  to={`/simulator?mode=labs&lab=${lab.id}`}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                    done
                      ? 'border-sky-500/35 bg-sky-500/5 text-slate-800 dark:text-slate-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a12] dark:text-slate-300 dark:hover:border-[#27d3f0]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        done
                          ? 'text-sky-700 dark:text-[#27d3f0]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {lab.ticketNumber}
                    </span>
                    <span className="truncate font-medium">Lab: {lab.shortTitle}</span>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-semibold shrink-0 ${
                      done
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-sky-700 dark:text-[#27d3f0]'
                    }`}
                  >
                    {done ? 'Mastered' : 'Launch'}
                  </span>
                </Link>
              );
            })}
            {SIMULATOR_SCENARIOS.map((ticket) => {
              const solved = summary.solvedScenarios.some((s) => s.id === ticket.id);
              return (
                <Link
                  key={ticket.id}
                  to={`/simulator?ticket=${ticket.id}`}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                    solved
                      ? 'border-emerald-500/35 bg-emerald-500/5 text-slate-800 dark:text-slate-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a12] dark:text-slate-300 dark:hover:border-[#27d3f0]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono font-bold shrink-0 ${
                        solved
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {ticket.ticketNumber}
                    </span>
                    <span className="truncate font-medium">{ticket.title}</span>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-semibold shrink-0 ${
                      solved
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-sky-700 dark:text-[#27d3f0]'
                    }`}
                  >
                    {solved ? 'Resolved' : 'Practice'}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Career Roadmap Progress */}
      <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#1a223b] pb-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff] inline-flex items-center gap-1.5">
              <MapIcon className="h-3.5 w-3.5" />
              <span>Career Track Completion</span>
            </p>
            <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
              IT Career Roadmap Progress
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="my-learning-target-track"
              className="text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Primary Focus Track:
            </label>
            <select
              id="my-learning-target-track"
              value={progress.targetRoadmapId || 'help-desk-engineer'}
              onChange={(e) => updateProfile({ targetRoadmapId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
            >
              {CAREER_ROADMAPS.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.title}
                </option>
              ))}
            </select>
            <Link
              to="/job-preparation"
              className="rounded-lg border border-sky-600/40 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:border-sky-600 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0] whitespace-nowrap"
            >
              Job Prep Center →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summary.careerTracks.map((track) => (
            <Link
              key={track.id}
              to={track.route}
              className={`min-w-0 rounded-xl border p-4 transition-colors space-y-2.5 ${
                track.isTarget
                  ? 'border-indigo-500/70 bg-indigo-50/50 dark:border-[#8b6cff] dark:bg-[#8b6cff]/10'
                  : 'border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a12] dark:hover:border-[#27d3f0]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                  {track.title}
                </h3>
                <span className="font-mono text-xs font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums shrink-0">
                  {track.completedPhases}/{track.totalPhases}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#192038]">
                <div
                  className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0]"
                  style={{ width: `${track.percent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{track.isTarget ? 'Target Track' : track.estimatedDuration}</span>
                <span className="font-mono tabular-nums">{track.percent}% complete</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
          <span className="text-slate-700 dark:text-slate-300 tabular-nums">
            13-Stage Master Curriculum Progress:{' '}
            <strong className="text-slate-900 dark:text-white">
              {summary.roadmap13CompletedCount} / {summary.roadmap13TotalCount}
            </strong>{' '}
            stages checked off
          </span>
          <Link
            to="/roadmap"
            className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline shrink-0"
          >
            <span>Open 13-Stage Overview</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Section 5: Quiz Scores & 6-Domain Skill Assessment Results */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Quiz Scores */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
            <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
              Quiz Scores ({summary.quizResults.length})
            </h2>
            <Link
              to="/challenges"
              className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap shrink-0"
            >
              Take a Quiz
            </Link>
          </div>

          {summary.quizResults.length > 0 ? (
            <div className="space-y-2.5">
              {summary.quizResults.map((q) => (
                <Link
                  key={q.modeId}
                  to={`/challenges?mode=${q.modeId}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a12] dark:hover:border-[#27d3f0] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {q.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      Attempts recorded: {q.attempts}
                    </p>
                  </div>
                  <div className="text-right font-mono shrink-0 tabular-nums">
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {q.bestScore}/{q.total}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Best {q.percent}%
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No completed quiz modes recorded yet. Complete any Networking, Windows, Active Directory, or Scenario quiz on{' '}
              <Link to="/challenges" className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline">
                Challenges &amp; Quizzes
              </Link>{' '}
              to see your real best scores here.
            </p>
          )}
        </div>

        {/* 6-Domain Skill Assessment Results */}
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-3.5">
            <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
              Skill Assessment Results
            </h2>
            <Link
              to="/skill-assessment"
              className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline whitespace-nowrap shrink-0"
            >
              {savedAssessment ? 'Retake Assessment' : 'Start Assessment'}
            </Link>
          </div>

          {savedAssessment ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-50/50 dark:border-[#8b6cff]/30 dark:bg-[#8b6cff]/10 p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                    {savedAssessment.readinessTier}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                    Recommended Path: {savedAssessment.recommendedRoadmapTitle}
                  </p>
                </div>
                <span className="font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white tabular-nums shrink-0">
                  {savedAssessment.overallPercent}%
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {savedAssessment.domainScores.map((dom) => (
                  <div
                    key={dom.domain}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-[#1e2642] dark:bg-[#080a12]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {dom.domain}
                      </span>
                      <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                        {dom.percent}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {dom.band} ({dom.correct}/{dom.total})
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              You haven&apos;t completed the 18-question 6-domain assessment yet. Run the{' '}
              <Link
                to="/skill-assessment"
                className="font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline"
              >
                IT Skill Assessment
              </Link>{' '}
              to pinpoint your weakest topics across Windows, Networking, Hardware, Active Directory, and Microsoft 365.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
