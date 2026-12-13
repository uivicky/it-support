import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  FlaskConical,
  HelpCircle,
  Map,
  Square,
  Terminal,
  Trophy,
} from 'lucide-react';
import {
  CAREER_ROADMAPS,
  getCareerRoadmapBySlug,
} from '../data/careerRoadmapsData';
import { ALL_ISSUES } from '../data/issuesIndex';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { ShareBar } from '../components/ShareBar';
import { NewsletterForm } from '../components/NewsletterForm';
import { IssueCard } from '../components/IssueCard';
import {
  buildCourseSchema,
  buildFaqSchema,
  CANONICAL_SITE_ORIGIN,
  usePageSEO,
} from '../utils/seo';

export const CareerRoadmapDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const roadmap = getCareerRoadmapBySlug(slug);
  const { progress, toggleRoadmapStage } = useLearningProgress();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const completedStages = progress.completedRoadmapStageIds || [];

  const breadcrumbs = useMemo(
    () =>
      roadmap
        ? [
            { name: 'Home', item: '/' },
            { name: 'Roadmaps', item: '/roadmap' },
            { name: roadmap.title, item: roadmap.route },
          ]
        : [
            { name: 'Home', item: '/' },
            { name: 'Roadmaps', item: '/roadmap' },
          ],
    [roadmap]
  );

  const jsonLd = useMemo(() => {
    if (!roadmap) return undefined;
    const fullUrl = `${CANONICAL_SITE_ORIGIN}${roadmap.route}`;
    return [
      buildCourseSchema({
        name: roadmap.title,
        description: roadmap.metaDescription,
        url: fullUrl,
        courseCode: roadmap.certifications[0],
        educationalLevel: roadmap.difficultyRange,
        modules: roadmap.phases.map((p) => ({
          name: `Phase ${p.phaseNumber}: ${p.title}`,
          description: p.summary,
        })),
      }),
      buildFaqSchema(roadmap.faqs),
    ];
  }, [roadmap]);

  usePageSEO({
    title: roadmap
      ? `${roadmap.title} — Career Track`
      : 'IT Career Roadmap Not Found',
    description: roadmap
      ? roadmap.metaDescription
      : 'Explore structured IT Support Beginner, Helpdesk, Desktop Support, Windows, Networking, M365, Linux, Active Directory, and System Administrator roadmaps.',
    canonicalPath: roadmap ? roadmap.route : `/roadmap/${slug || ''}`,
    robots: !roadmap ? 'noindex, nofollow' : undefined,
    breadcrumbs,
    jsonLd,
  });

  if (!roadmap) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
        <h1 className="font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Career Roadmap Not Found
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Pick one of our {CAREER_ROADMAPS.length} specialized IT career roadmaps or open the 13-stage master curriculum below.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            to="/roadmap"
            className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d]"
          >
            View All IT Roadmaps
          </Link>
        </div>
      </div>
    );
  }

  const doneCount = roadmap.phases.filter((p) =>
    completedStages.includes(p.id)
  ).length;
  const pct = Math.round((doneCount / roadmap.phases.length) * 100);

  const relatedRunbooks = useMemo(() => {
    const cats = new Set(roadmap.phases.map((p) => p.linkedIssueCategory));
    return ALL_ISSUES.filter((i) => cats.has(i.category)).slice(0, 12);
  }, [roadmap]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Track Switcher Bar */}
      <nav
        aria-label="Switch career roadmap track"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-[#181e31] pb-4"
      >
        <Link
          to="/roadmap"
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-500 dark:border-[#232b45] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff] whitespace-nowrap"
        >
          13-Stage Overview
        </Link>
        {CAREER_ROADMAPS.map((track) => {
          const isCurrent = track.slug === roadmap.slug;
          return (
            <Link
              key={track.id}
              to={track.route}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isCurrent
                  ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-[#232b45] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff]'
              }`}
            >
              {track.shortTitle}
            </Link>
          );
        })}
      </nav>

      {/* Hero Header */}
      <header className="rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:border-[#222b49] dark:from-[#121629] dark:via-[#0d101b] dark:to-[#090c16] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              Career Track · {roadmap.courseLevel}
            </span>
            <span>·</span>
            <span>{roadmap.estimatedDuration}</span>
            <span>·</span>
            <span>{roadmap.difficultyRange}</span>
          </div>

          <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            {roadmap.title}
          </h1>

          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {roadmap.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400 pt-1">
            <span>
              <strong className="text-slate-900 dark:text-white">Target Roles:</strong>{' '}
              {roadmap.targetRoles.join(' · ')}
            </span>
            <span>
              <strong className="text-slate-900 dark:text-white">Certifications:</strong>{' '}
              {roadmap.certifications.join(' · ')}
            </span>
          </div>

          <div className="pt-2">
            <ShareBar
              title={roadmap.title}
              canonicalPath={roadmap.route}
              contentType="career_roadmap"
            />
          </div>
        </div>

        {/* Track Progress Card */}
        <div className="w-full lg:w-80 rounded-xl border border-slate-200 bg-white dark:border-[#242e4e] dark:bg-[#080b14] p-5 space-y-3 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Track Completion
            </span>
            <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
              {doneCount}/{roadmap.phases.length} Phases ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171e34]">
            <div
              className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-300"
              style={{ width: `${Math.max(pct, 4)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 text-xs">
            <Link
              to={roadmap.primaryGuideRoute.to}
              className="font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline truncate"
            >
              {roadmap.primaryGuideRoute.label} →
            </Link>
            <Link
              to="/profile"
              rel="nofollow"
              className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline shrink-0"
            >
              My Profile
            </Link>
          </div>
        </div>
      </header>

      {/* Step-by-Step Roadmap Phases */}
      <section aria-labelledby="roadmap-phases-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2
              id="roadmap-phases-heading"
              className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2"
            >
              <Map className="h-5 w-5 text-sky-700 dark:text-[#27d3f0]" />
              <span>Structured Career Curriculum ({roadmap.phases.length} Phases)</span>
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Check off each milestone as you complete the labs and commands to earn +20 XP in your browser profile.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/skill-assessment"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:border-sky-400 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0] whitespace-nowrap"
            >
              <span>6-Domain Skill Assessment</span>
            </Link>
            <Link
              to={`/challenges?mode=${roadmap.quizModeId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-800 hover:border-indigo-400 dark:border-[#8b6cff]/45 dark:bg-[#15122b] dark:text-[#27d3f0] whitespace-nowrap"
            >
              <Trophy className="h-4 w-4" />
              <span>Take Career Assessment Quiz</span>
            </Link>
          </div>
        </div>

        <div className="space-y-5">
          {roadmap.phases.map((phase) => {
            const isDone = completedStages.includes(phase.id);
            return (
              <article
                key={phase.id}
                className={`rounded-2xl border p-6 transition-colors space-y-5 ${
                  isDone
                    ? 'border-emerald-500/50 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-[#0c141d]'
                    : 'border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0]">
                        PHASE 0{phase.phaseNumber}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {phase.duration}
                      </span>
                    </div>
                    <h3 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      {phase.title}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                      {phase.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRoadmapStage(phase.id)}
                    aria-pressed={isDone}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isDone
                        ? 'border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-600 dark:border-[#283356] dark:bg-[#14192d] dark:text-slate-200 dark:hover:border-[#27d3f0]'
                    }`}
                  >
                    {isDone ? (
                      <CheckSquare className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Square className="h-4 w-4 text-sky-600 dark:text-[#27d3f0]" />
                    )}
                    <span>{isDone ? 'Phase Mastered' : 'Mark Phase Done (+20 XP)'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1d2540] dark:bg-[#080a12] p-4 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                      Core Skills to Master
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {phase.skills.map((skill, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                          <span>{skill}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1d2540] dark:bg-[#080a12] p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
                        <FlaskConical className="h-3.5 w-3.5" />
                        <span>Hands-On Practical Lab</span>
                      </p>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {phase.handsOnLab}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-900 dark:bg-[#05060b] px-3.5 py-2.5 font-mono text-xs text-[#27d3f0] overflow-x-auto flex items-center gap-2">
                      <Terminal className="h-3.5 w-3.5 shrink-0 text-[#8b6cff]" />
                      <span>{phase.commands.join('  |  ')}</span>
                    </div>
                  </div>
                </div>

                {/* Action Pathways */}
                <div className="pt-3 border-t border-slate-200 dark:border-[#181f36] flex flex-wrap items-center gap-3 text-xs">
                  <Link
                    to={`/issues?category=${encodeURIComponent(phase.linkedIssueCategory)}`}
                    rel="nofollow"
                    className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                  >
                    <span>Explore {phase.linkedIssueCategory} Runbooks</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <span className="text-slate-400">·</span>
                  <Link
                    to="/commands"
                    className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-[#8b6cff]"
                  >
                    <span>Practice Commands in Terminal</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  {phase.linkedLessonId && (
                    <>
                      <span className="text-slate-400">·</span>
                      <Link
                        to={`/beginners?lesson=${phase.linkedLessonId}`}
                        className="inline-flex items-center gap-1 font-medium text-indigo-700 dark:text-[#8b6cff] hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Beginner Concept Lesson</span>
                      </Link>
                    </>
                  )}
                  {phase.linkedLabId && (
                    <>
                      <span className="text-slate-400">·</span>
                      <Link
                        to={`/learning-lab?lab=${phase.linkedLabId}`}
                        className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        <span>Interactive Packet Lab</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  )}
                  {phase.linkedSimulatorId && (
                    <>
                      <span className="text-slate-400">·</span>
                      <Link
                        to={`/simulator?ticket=${phase.linkedSimulatorId}`}
                        className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-300 hover:underline"
                      >
                        <span>Solve Workplace Ticket</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  )}
                  {phase.linkedToolRoute && (
                    <>
                      <span className="text-slate-400">·</span>
                      <Link
                        to={phase.linkedToolRoute.to}
                        className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-[#27d3f0] hover:underline"
                      >
                        <span>{phase.linkedToolRoute.label}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Matched Runbooks for This Career Track */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
              Hands-On Production Practice
            </p>
            <h2 className="mt-1 font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Recommended Troubleshooting Articles for This Roadmap
            </h2>
          </div>
          <Link
            to="/profile"
            rel="nofollow"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
          >
            <Award className="h-4 w-4" />
            <span>View Bookmarks &amp; Profile Progress</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {relatedRunbooks.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>

      {/* FAQs (Visible + FAQPage Schema) */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 sm:p-7 space-y-4">
        <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-sky-700 dark:text-[#27d3f0]" />
          <span>{roadmap.title} — Frequently Asked Questions</span>
        </h2>
        <div className="space-y-2.5">
          {roadmap.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1f2742] dark:bg-[#080a13] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="font-['Sora',sans-serif] text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180 text-sky-700 dark:text-[#27d3f0]' : ''
                    }`}
                  />
                </button>
                <div
                  className={`border-t border-slate-200 dark:border-[#181f36] px-4 py-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed ${
                    isOpen ? 'block' : 'hidden'
                  }`}
                >
                  {faq.answer}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <NewsletterForm source={`roadmap_${roadmap.slug}`} />
    </div>
  );
};
