import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Lock,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  getQuestionsForMode,
  QUIZ_MODES,
  QuizItem,
  QuizModeConfig,
} from '../data/quizzesData';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { trackQuizCompleted, trackQuizStarted } from '../utils/analytics';
import {
  buildQuizSchema,
  CANONICAL_SITE_ORIGIN,
  usePageSEO,
} from '../utils/seo';

export const ChallengesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    progress,
    levelInfo,
    badgeCatalog,
    completeQuiz,
  } = useLearningProgress();

  const initialMode = searchParams.get('mode') || '';
  const [activeModeId, setActiveModeId] = useState<string>(() =>
    QUIZ_MODES.some((m) => m.id === initialMode) ? initialMode : ''
  );
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [finishedResult, setFinishedResult] = useState<{
    score: number;
    total: number;
    xpGained: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Challenges & Quizzes', item: '/challenges' },
  ];

  usePageSEO({
    title: 'IT Quizzes, Daily Challenge & Skill Badges',
    description:
      'Test your IT Support skills with Daily Challenges plus Networking, Windows, Hardware, Active Directory, Scenario, and Interview quizzes—no login.',
    canonicalPath: '/challenges',
    breadcrumbs,
    jsonLd: buildQuizSchema({
      name: 'IT SUPPORT Quizzes & Daily Challenges',
      description:
        'Interactive IT support, networking, Windows, Linux, Active Directory, and helpdesk scenario quizzes with instant feedback and XP.',
      url: `${CANONICAL_SITE_ORIGIN}/challenges`,
      educationalLevel: 'Beginner to Advanced',
      about: 'IT Support, Networking & System Administration',
    }),
  });

  const activeMode: QuizModeConfig | null = useMemo(
    () => QUIZ_MODES.find((m) => m.id === activeModeId) || null,
    [activeModeId]
  );

  const questions: QuizItem[] = useMemo(
    () => (activeMode ? getQuestionsForMode(activeMode.id) : []),
    [activeMode]
  );

  const startMode = (modeId: string) => {
    setActiveModeId(modeId);
    setSearchParams({ mode: modeId }, { replace: true });
    setQuestionIndex(0);
    setSelectedOption(null);
    setScore(0);
    setFinishedResult(null);
    trackQuizStarted(modeId, getQuestionsForMode(modeId).length);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitMode = () => {
    setActiveModeId('');
    setSearchParams({}, { replace: true });
    setFinishedResult(null);
  };

  const currentQuestion = questions[questionIndex];

  const handleSelectAnswer = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    if (idx === currentQuestion.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (!activeMode) return;
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((q) => q + 1);
      setSelectedOption(null);
    } else {
      const res = completeQuiz(activeMode.id, score, questions.length);
      trackQuizCompleted(activeMode.id, score, questions.length);
      setFinishedResult({
        score,
        total: questions.length,
        xpGained: res.xpGained,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Gamification Scoreboard Banner */}
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:border-[#222b49] dark:from-[#14182d] dark:via-[#0d101b] dark:to-[#080a12] p-6 sm:p-8 shadow-xs dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              GAMIFIED SKILL ARENA · SAVED AUTOMATICALLY IN YOUR BROWSER
            </p>
            <h1 className="mt-2 font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              IT Challenges, Quizzes &amp; Badges
            </h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Sharpen your instincts with daily challenges, topic quizzes, and interview drills. Every badge is strictly earned through real completions—zero login required.
            </p>
          </div>

          {/* XP, Level & Streak Stats */}
          <div className="grid grid-cols-3 gap-3 sm:gap-5 rounded-xl border border-slate-200 bg-white dark:border-[#252f50] dark:bg-[#080a12]/90 p-4">
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Current Level</span>
              <p className="mt-0.5 font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                Lv.{levelInfo.level}
              </p>
              <span className="text-[11px] text-sky-700 dark:text-[#27d3f0]">{levelInfo.title}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Total XP</span>
              <p className="mt-0.5 font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-indigo-700 dark:text-[#8b6cff] tabular-nums flex items-center gap-1">
                <Zap className="h-4 w-4" />
                {progress.xp}
              </p>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} next
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 dark:text-slate-400">Daily Streak</span>
              <p className="mt-0.5 font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-amber-600 dark:text-amber-300 tabular-nums flex items-center gap-1">
                <Flame className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                {progress.streakDays}d
              </p>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {progress.earnedBadgeIds.length}/{badgeCatalog.length} Badges
              </span>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-1.5">
            <span>
              Level {levelInfo.level} ({levelInfo.title})
            </span>
            <span className="tabular-nums">{levelInfo.progressPercent}% to Level {levelInfo.level + 1}</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-[#171e35] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-500"
              style={{ width: `${Math.max(levelInfo.progressPercent, 3)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Active Quiz Runner OR Quiz Mode Selector */}
      {activeMode ? (
        <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#242e4e] dark:bg-[#0d101b] p-6 sm:p-8 max-w-4xl mx-auto shadow-xs dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#182038] pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                {activeMode.title}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{activeMode.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={exitMode}
              className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-500 hover:text-slate-900 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-300 dark:hover:border-[#8b6cff] dark:hover:text-white cursor-pointer"
            >
              ← All Quiz Modes
            </button>
          </div>

          {finishedResult ? (
            <div className="py-8 text-center space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-sky-100 border border-sky-300 text-sky-700 dark:from-[#8b6cff]/30 dark:to-[#27d3f0]/30 dark:border-[#27d3f0]/50 dark:text-[#27d3f0]">
                <Trophy className="h-8 w-8" />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  Challenge Complete!
                </p>
                <h2 className="mt-1 font-['Sora',sans-serif] text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
                  You Scored {finishedResult.score} / {finishedResult.total}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300">
                  Earned <strong className="text-sky-700 dark:text-[#27d3f0]">+{finishedResult.xpGained} XP</strong> toward Level {levelInfo.level + 1}!
                </p>
              </div>

              {finishedResult.newlyUnlockedBadges.length > 0 && (
                <div className="mx-auto max-w-md rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    New Badge Unlocked!
                  </p>
                  <p className="mt-1 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                    {finishedResult.newlyUnlockedBadges
                      .map((id) => badgeCatalog.find((b) => b.id === id)?.title || id)
                      .join(', ')}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => startMode(activeMode.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:border-indigo-500 dark:border-[#263052] dark:bg-[#12172a] dark:text-white dark:hover:border-[#8b6cff] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Retry Quiz</span>
                </button>
                <button
                  type="button"
                  onClick={exitMode}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer"
                >
                  <span>Choose Another Challenge</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="mt-6 space-y-6">
              {/* Question Progress Bar */}
              <div>
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
                  <span>
                    Question {questionIndex + 1} of {questions.length} ·{' '}
                    <strong className="text-slate-900 dark:text-slate-200">{currentQuestion.category}</strong>
                  </span>
                  <span className="tabular-nums text-sky-700 dark:text-[#27d3f0]">Score: {score}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#161d33] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-300"
                    style={{
                      width: `${((questionIndex + 1) / questions.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                {currentQuestion.question}
              </h2>

              <div className="grid grid-cols-1 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const answered = selectedOption !== null;
                  const isRight = idx === currentQuestion.correctIndex;
                  const isChosen = idx === selectedOption;

                  let style =
                    'border-slate-300 bg-slate-50 text-slate-800 hover:border-indigo-500 dark:border-[#232c48] dark:bg-[#090c16] dark:text-slate-200 dark:hover:border-[#8b6cff]';
                  if (answered) {
                    if (isRight) {
                      style =
                        'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/70 dark:bg-emerald-500/15 dark:text-emerald-100';
                    } else if (isChosen && !isRight) {
                      style =
                        'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500/70 dark:bg-rose-500/15 dark:text-rose-100';
                    } else {
                      style =
                        'border-slate-200 bg-slate-50/50 text-slate-500 dark:border-[#181f35] dark:bg-[#090c16]/60 dark:text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full rounded-xl border p-4 text-left text-sm font-medium transition-colors flex items-center justify-between gap-3 ${
                        answered ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span>{opt}</span>
                      {answered && isRight && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#242e4e] dark:bg-[#080a12] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    <strong
                      className={
                        selectedOption === currentQuestion.correctIndex
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-300'
                      }
                    >
                      {selectedOption === currentQuestion.correctIndex
                        ? 'Correct! '
                        : 'Explanation: '}
                    </strong>
                    {currentQuestion.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer shrink-0"
                  >
                    <span>
                      {questionIndex + 1 < questions.length
                        ? 'Next Question'
                        : 'Finish & Claim XP'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </section>
      ) : (
        /* 8 Quiz Modes Grid */
        <section className="space-y-6">
          {Object.keys(progress.completedQuizModes).filter((id) => id !== 'daily-spot').length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2640] dark:bg-[#0d101b] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Your Recorded Quiz Results</span>
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {Object.keys(progress.completedQuizModes).filter((id) => id !== 'daily-spot').length} modes completed
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUIZ_MODES.map((m) => {
                  const rec = progress.completedQuizModes[m.id];
                  if (!rec) return null;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => startMode(m.id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:border-emerald-600 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-200 cursor-pointer"
                    >
                      <span>{m.title}</span>
                      <span className="font-mono tabular-nums">
                        {rec.bestScore}/{rec.total} · {rec.attempts}x
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Choose a Quiz or Challenge Mode
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold">
              <Link
                to="/skill-assessment"
                className="text-indigo-700 dark:text-[#8b6cff] hover:underline"
              >
                6-Domain Skill Assessment →
              </Link>
              <Link
                to="/simulator"
                className="text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                Try Ticket Simulator →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {QUIZ_MODES.map((mode) => {
              const record = progress.completedQuizModes[mode.id];
              return (
                <article
                  key={mode.id}
                  className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2640] dark:bg-[#0d101b] p-5 flex flex-col justify-between hover:border-indigo-400 dark:hover:border-[#8b6cff]/70 transition-colors shadow-xs dark:shadow-none"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-sky-700 dark:text-[#27d3f0]">5 Questions</span>
                      {record ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-mono font-semibold tabular-nums">
                          Best: {record.bestScore}/{record.total}
                        </span>
                      ) : (
                        <span>+60–80 XP</span>
                      )}
                    </div>

                    <h3 className="mt-2 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                      {mode.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {mode.subtitle}
                    </p>

                    {mode.badgeHint && (
                      <p className="mt-2.5 text-[11px] font-medium text-indigo-700 dark:text-[#8b6cff]">
                        {mode.badgeHint}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => startMode(mode.id)}
                    className="mt-5 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 border border-slate-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 hover:border-sky-600 hover:text-sky-700 dark:bg-[#151b30] dark:border-[#263154] dark:text-white dark:hover:border-[#27d3f0] dark:hover:text-[#27d3f0] transition-colors cursor-pointer"
                  >
                    <span>{record ? 'Play Again' : 'Start Challenge'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Earned-Only Skill Badges Showcase */}
      <section className="pt-2">
        <div className="mb-5">
          <h2 className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-indigo-600 dark:text-[#8b6cff]" />
            <span>Earned Skill Badges ({progress.earnedBadgeIds.length} / {badgeCatalog.length})</span>
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Badges start locked and only unlock when you complete real lessons, commands, quizzes, or simulator tickets.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badgeCatalog.map((badge) => {
            const unlocked = progress.earnedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-5 transition-all ${
                  unlocked
                    ? 'border-sky-400 bg-gradient-to-br from-sky-50 to-white dark:border-[#27d3f0]/60 dark:from-[#122036] dark:to-[#0d101b] shadow-sm dark:shadow-[0_0_24px_rgba(39,211,240,0.12)]'
                    : 'border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#0a0d16] opacity-85'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {unlocked ? (
                        <span className="text-emerald-700 dark:text-emerald-400">Unlocked Badge</span>
                      ) : (
                        <span>Locked</span>
                      )}
                    </p>
                    <h3 className="mt-1 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                      {badge.title}
                    </h3>
                  </div>

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      unlocked
                        ? 'bg-sky-100 text-sky-700 dark:bg-[#27d3f0]/20 dark:text-[#27d3f0]'
                        : 'bg-slate-200 text-slate-500 dark:bg-[#151a2c] dark:text-slate-500'
                    }`}
                  >
                    {unlocked ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                </div>

                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {badge.description}
                </p>

                <p className="mt-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                  Goal: {badge.requirementHint}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
