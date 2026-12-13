import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import {
  ASSESSMENT_DOMAINS,
  evaluateSkillAssessment,
  loadSavedSkillAssessment,
  saveSkillAssessment,
  SKILL_ASSESSMENT_QUESTIONS,
  SkillAssessmentReport,
} from '../utils/skillAssessmentEngine';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { trackQuizCompleted, trackToolUsed } from '../utils/analytics';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import {
  buildQuizSchema,
  CANONICAL_SITE_ORIGIN,
  usePageSEO,
} from '../utils/seo';

export const SkillAssessmentPage: React.FC = () => {
  const { completeQuiz } = useLearningProgress();
  const [savedReport, setSavedReport] = useState<SkillAssessmentReport | null>(() =>
    loadSavedSkillAssessment()
  );
  const [viewState, setViewState] = useState<'active' | 'results'>(() =>
    loadSavedSkillAssessment() ? 'results' : 'active'
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showAnswerBreakdown, setShowAnswerBreakdown] = useState(false);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'IT Skill Assessment', item: '/skill-assessment' },
  ];

  usePageSEO({
    title: 'IT Skill Assessment — Evaluate 6 Core Support Domains',
    description:
      'Take a free 18-question IT Skill Assessment covering Windows, Networking, Hardware, Active Directory, Microsoft 365, and Troubleshooting with a custom roadmap.',
    canonicalPath: '/skill-assessment',
    breadcrumbs,
    jsonLd: buildQuizSchema({
      name: 'IT SUPPORT 6-Domain Career Skill Assessment',
      description:
        'Evaluates Windows, Networking, Hardware, Active Directory, Microsoft 365, and Troubleshooting skills and recommends personalized learning tracks.',
      url: `${CANONICAL_SITE_ORIGIN}/skill-assessment`,
      educationalLevel: 'Beginner to System Administrator',
      about: 'IT Support Engineering Competency Evaluation',
    }),
  });

  const currentQuestion = SKILL_ASSESSMENT_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const activeReport = useMemo(() => {
    if (savedReport) return savedReport;
    if (answeredCount === SKILL_ASSESSMENT_QUESTIONS.length) {
      return evaluateSkillAssessment(answers);
    }
    return null;
  }, [savedReport, answeredCount, answers]);

  const selectOption = (optionIdx: number) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIdx,
    }));
  };

  const handleFinish = () => {
    const report = evaluateSkillAssessment(answers);
    setSavedReport(report);
    saveSkillAssessment(report);
    setViewState('results');
    completeQuiz('skill-assessment', report.totalCorrect, report.totalQuestions);
    trackQuizCompleted('skill-assessment', report.totalCorrect, report.totalQuestions);
    trackToolUsed('skill_assessment', `completed_${report.overallPercent}pct`, 'career');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setShowAnswerBreakdown(false);
    setViewState('active');
    trackToolUsed('skill_assessment', 'retake_started', 'career');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Header */}
      <header className="border-b border-slate-200 dark:border-[#181e31] pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-[#27d3f0]">
            6 Core Domains · 18 Scenario Questions · Zero Login Required
          </p>
          <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            IT Support Skill Assessment
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Measure your practical readiness across Windows, Networking, Hardware, Active Directory, Microsoft 365, and Troubleshooting—then follow personalized lessons, simulations, and runbooks matched to your lowest-scoring areas.
          </p>
        </div>

        {savedReport && viewState === 'results' && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#263154] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#8b6cff] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retake Assessment</span>
            </button>
            <Link
              to="/resume-builder"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap"
            >
              <FileText className="h-4 w-4" />
              <span>Open IT Resume Builder</span>
            </Link>
          </div>
        )}
      </header>

      {/* ACTIVE ASSESSMENT RUNNER */}
      {viewState === 'active' && currentQuestion && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Question Stage */}
          <section className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-indigo-700 dark:text-[#8b6cff]">
                Domain: {currentQuestion.domain}
              </span>
              <span className="font-mono font-semibold tabular-nums text-sky-700 dark:text-[#27d3f0]">
                Question {currentIdx + 1} of {SKILL_ASSESSMENT_QUESTIONS.length}
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d32]">
              <div
                className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-200"
                style={{
                  width: `${Math.round(((currentIdx + 1) / SKILL_ASSESSMENT_QUESTIONS.length) * 100)}%`,
                }}
              />
            </div>

            <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
              {currentQuestion.prompt}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const selected = answers[currentQuestion.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectOption(idx)}
                    aria-pressed={selected}
                    className={`w-full rounded-xl border p-4 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      selected
                        ? 'border-sky-600 bg-sky-50 text-slate-950 dark:border-[#27d3f0] dark:bg-[#121c33] dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-400 dark:border-[#222b48] dark:bg-[#080a12] dark:text-slate-200 dark:hover:border-[#8b6cff]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                        selected
                          ? 'border-sky-600 bg-sky-600 text-white dark:border-[#27d3f0] dark:bg-[#27d3f0] dark:text-[#06070d]'
                          : 'border-slate-300 bg-white text-slate-600 dark:border-[#2b365a] dark:bg-[#0d101b] dark:text-slate-300'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm font-medium leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-[#181f36] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 disabled:opacity-40 hover:border-indigo-500 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-200 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                ← Previous
              </button>

              {currentIdx + 1 < SKILL_ASSESSMENT_QUESTIONS.length ? (
                <button
                  type="button"
                  onClick={() =>
                    setCurrentIdx((i) =>
                      Math.min(SKILL_ASSESSMENT_QUESTIONS.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer whitespace-nowrap"
                >
                  <span>Next Question</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={answeredCount < SKILL_ASSESSMENT_QUESTIONS.length}
                  onClick={handleFinish}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-sky-600 px-5 py-2 text-xs sm:text-sm font-bold text-white disabled:opacity-40 hover:opacity-95 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>
                    {answeredCount < SKILL_ASSESSMENT_QUESTIONS.length
                      ? `Answer All (${answeredCount}/${SKILL_ASSESSMENT_QUESTIONS.length})`
                      : 'Calculate Score & Plan'}
                  </span>
                </button>
              )}
            </div>
          </section>

          {/* Right: Domain & Question Map Deck */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                Assessment Coverage
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Completed{' '}
                <strong className="font-mono text-slate-900 dark:text-white tabular-nums">
                  {answeredCount}/{SKILL_ASSESSMENT_QUESTIONS.length}
                </strong>{' '}
                across 6 technical pillars:
              </p>
            </div>

            <div className="space-y-2.5">
              {ASSESSMENT_DOMAINS.map((domain) => {
                const qs = SKILL_ASSESSMENT_QUESTIONS.filter((q) => q.domain === domain);
                const done = qs.filter((q) => answers[q.id] !== undefined).length;
                return (
                  <div
                    key={domain}
                    className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-[#181f36] pb-2"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200">{domain}</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {done}/{qs.length}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Quick question jump grid */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Jump to Question
              </p>
              <div className="grid grid-cols-6 gap-1.5">
                {SKILL_ASSESSMENT_QUESTIONS.map((q, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isAnswered = answers[q.id] !== undefined;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      aria-label={`Question ${idx + 1} (${q.domain})`}
                      className={`h-9 rounded-md border font-mono text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                        isCurrent
                          ? 'border-sky-600 bg-sky-600 text-white dark:border-[#27d3f0] dark:bg-[#27d3f0] dark:text-[#06070d]'
                          : isAnswered
                          ? 'border-emerald-500/50 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#232b45] dark:bg-[#080a12] dark:text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            {savedReport && (
              <button
                type="button"
                onClick={() => setViewState('results')}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-600 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-300 cursor-pointer"
              >
                View Previous Report ({savedReport.overallPercent}%)
              </button>
            )}
          </aside>
        </div>
      )}

      {/* RESULTS & PERSONALIZED RECOMMENDATIONS */}
      {viewState === 'results' && activeReport && (
        <div className="space-y-8">
          {/* Overall Score & Recommended Primary Track */}
          <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:border-[#242e4e] dark:from-[#14172b] dark:via-[#0d101b] dark:to-[#080b14] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-sky-700 dark:text-[#27d3f0]">
                  Assessment Readiness: {activeReport.readinessTier}
                </span>
                <span>·</span>
                <span className="font-mono tabular-nums">
                  {activeReport.totalCorrect} / {activeReport.totalQuestions} Correct ({activeReport.overallPercent}%)
                </span>
              </div>

              <h2 className="font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Your Personalized IT Learning &amp; Career Plan
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                Based on your actual answers, your strongest next step is the{' '}
                <strong className="text-slate-900 dark:text-white">
                  {activeReport.recommendedRoadmapTitle}
                </strong>{' '}
                paired with targeted troubleshooting practice in your lowest-scoring areas.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to={activeReport.recommendedRoadmapRoute}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap"
                >
                  <Compass className="h-4 w-4" />
                  <span>Start {activeReport.recommendedRoadmapTitle}</span>
                </Link>
                <Link
                  to="/simulator"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#263154] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0] whitespace-nowrap"
                >
                  <span>Open Ticket Simulator</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* 6-Domain Score Summary Grid */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white dark:border-[#232c4c] dark:bg-[#080b14] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>Domain Breakdown</span>
                <span className="font-mono text-sky-700 dark:text-[#27d3f0] tabular-nums">
                  Overall {activeReport.overallPercent}%
                </span>
              </div>
              <div className="space-y-3">
                {activeReport.domainScores.map((ds) => {
                  const barTone =
                    ds.percent >= 75
                      ? 'from-emerald-500 to-sky-500'
                      : ds.percent >= 50
                      ? 'from-sky-500 to-indigo-500'
                      : 'from-amber-500 to-rose-500';
                  return (
                    <div key={ds.domain} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {ds.domain}
                        </span>
                        <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {ds.correct}/{ds.total} ({ds.percent}%) · {ds.band}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d32]">
                        <div
                          className={`h-full bg-gradient-to-r ${barTone}`}
                          style={{ width: `${Math.max(ds.percent, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Priority Recommendations Sorted Weakest First */}
          <section className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff] inline-flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5" />
                <span>Targeted Improvement Plan</span>
              </p>
              <h2 className="mt-1 font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Prioritized Focus Areas Based on Your Scores
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {activeReport.weakestDomains.map((ds) => (
                <article
                  key={ds.domain}
                  className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-amber-700 dark:text-amber-300">
                        {ds.band}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                        {ds.percent}% ({ds.correct}/{ds.total})
                      </span>
                    </div>

                    <h3 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                      {ds.domain}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ds.recommendation.focusAdvice}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-[#181f36] space-y-2 text-xs">
                    <Link
                      to={ds.recommendation.roadmapRoute}
                      className="flex items-center justify-between font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                    >
                      <span>{ds.recommendation.roadmapTitle}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                    <Link
                      to={ds.recommendation.practiceRoute}
                      className="flex items-center justify-between font-medium text-indigo-700 dark:text-[#8b6cff] hover:underline"
                    >
                      <span>{ds.recommendation.practiceLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                    <Link
                      to={ds.recommendation.guideRoute}
                      className="flex items-center justify-between font-medium text-slate-700 dark:text-slate-300 hover:underline"
                    >
                      <span>{ds.recommendation.guideLabel}</span>
                      <BookOpen className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Answer Review Toggle */}
          {Object.keys(answers).length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
                    <Award className="h-5 w-5 text-sky-700 dark:text-[#27d3f0]" />
                    <span>Detailed Question-by-Question Review</span>
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Inspect why each answer is technically right or wrong before retaking or jumping to your roadmap.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAnswerBreakdown((v) => !v)}
                  aria-expanded={showAnswerBreakdown}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#263154] dark:bg-[#090c16] dark:text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  {showAnswerBreakdown ? 'Hide Answer Explanations' : 'Review All 18 Answers'}
                </button>
              </div>

              {showAnswerBreakdown && (
                <div className="space-y-3 pt-2">
                  {SKILL_ASSESSMENT_QUESTIONS.map((q, idx) => {
                    const userChoice = answers[q.id];
                    const isRight = userChoice === q.correctIndex;
                    return (
                      <article
                        key={q.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080b14] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-600 dark:text-slate-400">
                            Q{idx + 1} · {q.domain}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isRight
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {isRight ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {isRight ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {q.prompt}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          <strong className="text-emerald-700 dark:text-emerald-400">
                            Correct Answer:
                          </strong>{' '}
                          {q.options[q.correctIndex]}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {q.explanation}
                        </p>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
