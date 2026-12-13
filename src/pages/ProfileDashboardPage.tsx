import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Compass,
  Edit3,
  Flame,
  GraduationCap,
  Headphones,
  Lock,
  RotateCcw,
  Save,
  Terminal,
  Trash2,
  UserCheck,
  Zap,
} from 'lucide-react';
import { ALL_ISSUES } from '../data/issuesIndex';
import { BEGINNER_LESSONS } from '../data/beginnerLessonsData';
import { VISUAL_LEARNING_LABS } from '../data/learningLabData';
import { SIMULATOR_SCENARIOS } from '../data/simulatorData';
import { CAREER_ROADMAPS } from '../data/careerRoadmapsData';
import { ROADMAP_13_STAGES } from '../data/networkingLessonsAndRoadmap13';
import { QUIZ_MODES } from '../data/quizzesData';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { IssueCard } from '../components/IssueCard';
import { NewsletterForm } from '../components/NewsletterForm';
import { usePageSEO } from '../utils/seo';
import { loadSavedSkillAssessment } from '../utils/skillAssessmentEngine';

export const ProfileDashboardPage: React.FC = () => {
  const {
    progress,
    levelInfo,
    badgeCatalog,
    bookmarkedIds,
    weeklyCompletedCount,
    toggleBookmark,
    setWeeklyGoal,
    updateProfile,
    resetProgress,
  } = useLearningProgress();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.profileName || 'IT Learner');
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'badges' | 'roadmaps' | 'history'>(
    'bookmarks'
  );

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Profile & Bookmarks Dashboard', item: '/profile' },
  ];

  usePageSEO({
    title: 'Profile, Bookmarks & Learning Progress',
    description:
      'View your saved troubleshooting bookmarks, earned engineering badges, XP level, daily streak, and IT career roadmap progress—saved locally with zero login.',
    canonicalPath: '/profile',
    robots: 'noindex, follow',
    breadcrumbs,
  });

  const bookmarkedIssues = useMemo(
    () =>
      bookmarkedIds
        .map((id) => ALL_ISSUES.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [bookmarkedIds]
  );

  const solvedIssues = useMemo(
    () =>
      (progress.readIssueIds || [])
        .map((id) => ALL_ISSUES.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [progress.readIssueIds]
  );

  const recentIssues = useMemo(
    () =>
      (progress.recentIssueIds || [])
        .map((id) => ALL_ISSUES.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [progress.recentIssueIds]
  );

  const weeklyTarget = progress.weeklyGoalTarget || 5;
  const weeklyPct = Math.min(100, Math.round((weeklyCompletedCount / weeklyTarget) * 100));

  const completedStages = progress.completedRoadmapStageIds || [];
  const targetTrack =
    CAREER_ROADMAPS.find((r) => r.id === progress.targetRoadmapId) ||
    CAREER_ROADMAPS[0];
  const savedAssessment = useMemo(() => loadSavedSkillAssessment(), []);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ profileName: nameDraft });
    setIsEditingName(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Public Zero-Login Profile Banner */}
      <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:border-[#242e4e] dark:from-[#14172b] dark:via-[#0e1222] dark:to-[#080b14] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5" />
              <span>Public Browser Workspace · Zero Login Required</span>
            </p>

            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
                <label htmlFor="profile-display-name" className="sr-only">
                  Learner Display Name
                </label>
                <input
                  id="profile-display-name"
                  type="text"
                  maxLength={40}
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="rounded-lg border border-indigo-400 bg-white px-3.5 py-2 text-base font-bold text-slate-900 focus:outline-none dark:border-[#8b6cff] dark:bg-[#080a12] dark:text-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-3.5 py-2 text-xs font-bold text-white dark:text-[#06070d] cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Name</span>
                </button>
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                  {progress.profileName || 'IT Learner'}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(progress.profileName || 'IT Learner');
                    setIsEditingName(true);
                  }}
                  aria-label="Edit display name"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-500 dark:border-[#273255] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff] cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Edit Name</span>
                </button>
              </div>
            )}

            <p className="text-sm text-slate-600 dark:text-slate-300">
              Level {levelInfo.level}:{' '}
              <strong className="text-slate-900 dark:text-white">{levelInfo.title}</strong> ·
              Target Track:{' '}
              <Link
                to={targetTrack.route}
                className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                {targetTrack.title}
              </Link>
            </p>
          </div>

          {/* Target Career Selector */}
          <div className="w-full lg:w-80 rounded-xl border border-slate-200 bg-white dark:border-[#242d4c] dark:bg-[#090c16] p-4 space-y-2.5 shrink-0">
            <label
              htmlFor="target-career-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
            >
              Active Career Goal
            </label>
            <select
              id="target-career-select"
              value={targetTrack.id}
              onChange={(e) => updateProfile({ targetRoadmapId: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#263154] dark:bg-[#0d1120] dark:text-white dark:focus:border-[#27d3f0]"
            >
              {CAREER_ROADMAPS.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.title}
                </option>
              ))}
            </select>
            <Link
              to={targetTrack.route}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
            >
              <span>Continue {targetTrack.shortTitle} Track</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* XP Bar + Core Metrics */}
        <div className="space-y-4 pt-2 border-t border-slate-200/80 dark:border-[#1c233d]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5">
              <span>
                Level {levelInfo.level} → Level {levelInfo.level + 1}
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d32]">
              <div
                className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-300"
                style={{ width: `${Math.max(levelInfo.progressPercent, 4)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Zap className="h-3.5 w-3.5 text-indigo-600 dark:text-[#8b6cff]" />
                <span>Total XP</span>
              </div>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {progress.xp}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                <span>Day Streak</span>
              </div>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                {progress.streakDays}d
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Bookmark className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
                <span>Bookmarks</span>
              </div>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                {bookmarkedIssues.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Award className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Badges</span>
              </div>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {progress.earnedBadgeIds.length}/{badgeCatalog.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <GraduationCap className="h-3.5 w-3.5 text-indigo-600 dark:text-[#8b6cff]" />
                <span>Lessons</span>
              </div>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {progress.completedLessonIds.length}/{BEGINNER_LESSONS.length}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-3.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
                <span>Runbooks</span>
              </div>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {solvedIssues.length}
              </p>
            </div>
          </div>

          {/* Weekly Learning Goal Tracker */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0b0e19] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Weekly Learning Goal (Last 7 Days)
                </span>
                <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                  {weeklyCompletedCount} / {weeklyTarget} activities ({weeklyPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d32]">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
                  style={{ width: `${Math.max(weeklyPct, 3)}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Target:</span>
              {[3, 5, 10].map((targetOption) => (
                <button
                  key={targetOption}
                  type="button"
                  onClick={() => setWeeklyGoal(targetOption)}
                  aria-pressed={weeklyTarget === targetOption}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    weeklyTarget === targetOption
                      ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                  }`}
                >
                  {targetOption}/wk
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-[#181e31] pb-4">
        <div
          role="tablist"
          aria-label="Profile dashboard sections"
          className="flex flex-wrap gap-2"
        >
          {[
            {
              id: 'bookmarks' as const,
              label: `Saved Bookmarks (${bookmarkedIssues.length})`,
              icon: Bookmark,
            },
            {
              id: 'badges' as const,
              label: `Achievement Badges (${progress.earnedBadgeIds.length}/${badgeCatalog.length})`,
              icon: Award,
            },
            {
              id: 'roadmaps' as const,
              label: `Career Roadmaps (${CAREER_ROADMAPS.length})`,
              icon: Compass,
            },
            {
              id: 'history' as const,
              label: `Solved & Activity (${solvedIssues.length})`,
              icon: CheckCircle2,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white dark:border-[#27d3f0] dark:bg-[#27d3f0] dark:text-[#06070d]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-[#232b45] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Local Reset Confirmation */}
        <div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-400 hover:text-rose-700 dark:border-[#222b45] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:border-rose-500 dark:hover:text-rose-300 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Local Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 dark:border-rose-500/40 dark:bg-rose-500/10 text-xs">
              <span className="text-rose-900 dark:text-rose-200 font-medium">
                Clear all saved XP &amp; bookmarks?
              </span>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 dark:border-[#273152] dark:bg-[#0d101b] dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: SAVED BOOKMARKS */}
      {activeTab === 'bookmarks' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                Your Bookmarked Troubleshooting Runbooks
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Save any troubleshooting guide while working tickets for instant one-click access later. Bookmark 5+ guides to unlock the <strong>Knowledge Curator</strong> badge.
              </p>
            </div>
            <Link
              to="/issues?view=grid"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
            >
              <span>Browse {ALL_ISSUES.length}+ Issues</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {bookmarkedIssues.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {bookmarkedIssues.map((issue) => (
                <div key={issue.id} className="space-y-2">
                  <IssueCard issue={issue} />
                  <div className="flex justify-end px-1">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(issue.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Remove from bookmarks</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white dark:border-[#263154] dark:bg-[#0d101b] p-10 text-center space-y-4">
              <Bookmark className="mx-auto h-10 w-10 text-sky-700 dark:text-[#27d3f0]" />
              <div className="max-w-md mx-auto space-y-1.5">
                <h3 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                  No Bookmarked Articles Yet
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Click the bookmark icon on any issue card or runbook detail page to save fixes you reference frequently.
                </p>
              </div>
              <Link
                to="/issues?view=grid"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Explore 325+ Runbooks</span>
              </Link>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: ACHIEVEMENT BADGES */}
      {activeTab === 'badges' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
              IT Engineering Achievement Badges
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Complete beginner lessons, practice CLI commands, solve simulator tickets, bookmark runbooks, and advance roadmaps to unlock every badge.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {badgeCatalog.map((badge) => {
              const unlocked = progress.earnedBadgeIds.includes(badge.id);
              return (
                <article
                  key={badge.id}
                  className={`rounded-xl border p-5 flex flex-col justify-between space-y-3 transition-colors ${
                    unlocked
                      ? 'border-sky-500/60 bg-sky-50/50 dark:border-[#27d3f0]/50 dark:bg-[#0c1626]'
                      : 'border-slate-200 bg-white opacity-85 dark:border-[#1e2642] dark:bg-[#0d101b]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-mono font-bold uppercase ${
                          unlocked
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {unlocked ? 'UNLOCKED' : 'LOCKED'}
                      </span>
                      {unlocked ? (
                        <Award className="h-5 w-5 text-sky-700 dark:text-[#27d3f0]" />
                      ) : (
                        <Lock className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                    <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <p className="pt-2 border-t border-slate-200/70 dark:border-[#1a223b] text-[11px] font-medium text-indigo-700 dark:text-[#8b6cff]">
                    Goal: {badge.requirementHint}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: CAREER ROADMAPS */}
      {activeTab === 'roadmaps' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                Career Roadmaps Progress ({CAREER_ROADMAPS.length} Role Tracks + 13-Stage Master Path)
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                13-Stage Master Progress: {completedStages.length}/{ROADMAP_13_STAGES.length} stages completed.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
              <Link
                to="/skill-assessment"
                className="text-indigo-700 dark:text-[#8b6cff] hover:underline"
              >
                Skill Assessment →
              </Link>
              <Link
                to="/resume-builder"
                className="text-emerald-700 dark:text-emerald-400 hover:underline"
              >
                ATS Resume Builder →
              </Link>
              <Link
                to="/roadmap"
                className="text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                Open 13-Stage Visual Journey →
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0d101b] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {savedAssessment ? (
              <>
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                    Saved 6-Domain Skill Assessment
                  </p>
                  <p className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                    {savedAssessment.readinessTier} · {savedAssessment.overallPercent}% ({savedAssessment.totalCorrect}/{savedAssessment.totalQuestions})
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Top focus: {savedAssessment.weakestDomains.map((d) => `${d.domain} (${d.percent}%)`).join(', ')}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Link
                    to={savedAssessment.recommendedRoadmapRoute}
                    className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-3.5 py-2 text-xs font-bold text-white dark:text-[#06070d]"
                  >
                    Open Recommended Track
                  </Link>
                  <Link
                    to="/skill-assessment"
                    className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:border-[#263154] dark:bg-[#090c16] dark:text-slate-200"
                  >
                    Retake Assessment
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                    Find Your Weakest IT Domains in 5 Minutes
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Evaluate Windows, Networking, Hardware, Active Directory, M365, and Troubleshooting to get a personalized roadmap.
                  </p>
                </div>
                <Link
                  to="/skill-assessment"
                  className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d] shrink-0"
                >
                  Start 6-Domain Skill Assessment →
                </Link>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CAREER_ROADMAPS.map((track) => {
              const done = track.phases.filter((p) =>
                completedStages.includes(p.id)
              ).length;
              const pct = Math.round((done / track.phases.length) * 100);
              return (
                <article
                  key={track.id}
                  className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0d101b] p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>{track.estimatedDuration}</span>
                      <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                        {done}/{track.phases.length} Phases ({pct}%)
                      </span>
                    </div>
                    <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                      {track.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {track.subtitle}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#161c30]">
                      <div
                        className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0]"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                    <Link
                      to={track.route}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                    >
                      <span>Open {track.shortTitle} Roadmap</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: SOLVED RUNBOOKS & LAB ACTIVITY */}
      {activeTab === 'history' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link
              to="/learning-lab"
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-600 dark:border-[#1f2742] dark:bg-[#0d101b] dark:hover:border-[#27d3f0]"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">Visual IT Labs Explored</p>
              <p className="mt-1 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {progress.exploredLabIds.length} / {VISUAL_LEARNING_LABS.length} Simulations
              </p>
            </Link>

            <Link
              to="/simulator"
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-500 dark:border-[#1f2742] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <Headphones className="h-3.5 w-3.5" />
                <span>Real Ticket Scenarios</span>
              </p>
              <p className="mt-1 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {progress.solvedScenarioIds.length} / {SIMULATOR_SCENARIOS.length} Tickets Solved
              </p>
            </Link>

            <Link
              to="/commands"
              className="rounded-xl border border-slate-200 bg-white p-4 hover:border-emerald-500 dark:border-[#1f2742] dark:bg-[#0d101b] dark:hover:border-emerald-400"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <Terminal className="h-3.5 w-3.5" />
                <span>CLI Commands Practiced</span>
              </p>
              <p className="mt-1 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {progress.practicedCommands.length} Unique Commands
              </p>
            </Link>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                Completed Quiz Scores ({Object.keys(progress.completedQuizModes).filter((id) => id !== 'daily-spot').length})
              </h2>
              <Link
                to="/challenges"
                className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                Open Quizzes Arena →
              </Link>
            </div>
            {Object.keys(progress.completedQuizModes).filter((id) => id !== 'daily-spot').length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {QUIZ_MODES.map((m) => {
                  const rec = progress.completedQuizModes[m.id];
                  if (!rec) return null;
                  return (
                    <Link
                      key={m.id}
                      to={`/challenges?mode=${m.id}`}
                      className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0d101b] p-4 hover:border-emerald-500 transition-colors"
                    >
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {m.title}
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        Best: {rec.bestScore}/{rec.total} · {rec.attempts} attempt(s)
                      </p>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Complete any topic quiz on the Challenges page to record your scores here.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
              Recently Viewed Runbooks ({recentIssues.length})
            </h2>
            {recentIssues.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {recentIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Runbooks you open will automatically appear here for quick continuation.
              </p>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
              Solved Troubleshooting Runbooks ({solvedIssues.length})
            </h2>
            {solvedIssues.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {solvedIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0d101b] p-6 text-sm text-slate-600 dark:text-slate-400">
                Open any troubleshooting article and click{' '}
                <strong className="text-slate-900 dark:text-white">Mark Runbook Solved (+10 XP)</strong>{' '}
                to build your verified troubleshooting history.
              </div>
            )}
          </div>
        </section>
      )}

      <NewsletterForm compact source="profile_dashboard" />
    </div>
  );
};
