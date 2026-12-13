import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Clock,
  Compass,
  FlaskConical,
  Layers,
  Map,
  Square,
  Terminal,
  Trophy,
  Wrench,
} from 'lucide-react';
import { LEARNING_ROADMAP } from '../data/interviewAndRoadmapData';
import { ROADMAP_13_STAGES } from '../data/networkingLessonsAndRoadmap13';
import { CAREER_ROADMAPS } from '../data/careerRoadmapsData';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { buildCourseSchema, CANONICAL_SITE_ORIGIN, usePageSEO } from '../utils/seo';

const STORAGE_KEY = 'itsupport_roadmap_completed_v1';

export const RoadmapPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'journey-13' | 'career-modules'>('journey-13');
  const { progress, toggleRoadmapStage } = useLearningProgress();

  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedModuleIds));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [completedModuleIds]);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'IT Learning Roadmap', item: '/roadmap' },
  ];

  usePageSEO({
    title: 'IT Career Roadmaps & 13-Stage Learning Path',
    description: `Follow ${CAREER_ROADMAPS.length} specialized IT career roadmaps (Beginner, Helpdesk, Desktop, Network, M365, Active Directory, Linux, SysAdmin) plus a 13-stage visual learning path.`,
    canonicalPath: '/roadmap',
    breadcrumbs,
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

  const completedStages = progress.completedRoadmapStageIds || [];
  const stagePct = Math.round((completedStages.length / ROADMAP_13_STAGES.length) * 100);

  const totalTopics = LEARNING_ROADMAP.reduce(
    (acc, phase) => acc + phase.topics.length,
    0
  );
  const completedModuleCount = completedModuleIds.length;
  const modulePct =
    totalTopics > 0 ? Math.round((completedModuleCount / totalTopics) * 100) : 0;

  const toggleModuleTopic = (id: string) => {
    setCompletedModuleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BreadcrumbNav items={breadcrumbs} className="mb-4" />

      <header className="border-b border-slate-200 dark:border-[#181e31] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-[#27d3f0]">
            Connected Career Journey · Saved Automatically in Browser (+20 XP per Stage)
          </p>
          <h1 className="mt-2 font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            13-Stage Interactive IT Learning Roadmap
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Follow the connected step-by-step path from Computer Basics to Cloud, Cybersecurity, and Real-World IT Support Scenarios—each stage pairs visual lessons, quizzes, hands-on practice, and runbooks.
          </p>
        </div>

        {/* Local Progress Summary */}
        <div className="w-full lg:w-80 rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-4 shadow-xs dark:shadow-none">
          {viewMode === 'journey-13' ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  13-Stage Journey Progress
                </span>
                <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                  {completedStages.length}/{ROADMAP_13_STAGES.length} ({stagePct}%)
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d30]">
                <div
                  className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-300"
                  style={{ width: `${stagePct}%` }}
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Deep-Dive Modules Done
                </span>
                <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                  {completedModuleCount}/{totalTopics} ({modulePct}%)
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d30]">
                <div
                  className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-300"
                  style={{ width: `${modulePct}%` }}
                />
              </div>
            </>
          )}
        </div>
      </header>

      {/* ROLE-BASED CAREER ROADMAPS */}
      <section aria-labelledby="role-roadmaps-heading" className="mt-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff] inline-flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" />
              <span>{CAREER_ROADMAPS.length} Specialized Career Tracks · Full Course Curriculum</span>
            </p>
            <h2
              id="role-roadmaps-heading"
              className="mt-1 font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
            >
              Choose Your Role-Focused Career Roadmap
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold whitespace-nowrap">
            <Link
              to="/skill-assessment"
              className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-sky-800 hover:border-sky-600 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0]"
            >
              Not sure where to start? Take Skill Assessment →
            </Link>
            <Link
              to="/resume-builder"
              className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-indigo-800 hover:border-indigo-500 dark:border-[#8b6cff]/40 dark:bg-[#15122b] dark:text-[#e9ebf7]"
            >
              Build ATS IT Resume →
            </Link>
            <Link
              to="/profile"
              rel="nofollow"
              className="text-sky-700 dark:text-[#27d3f0] hover:underline"
            >
              My Profile →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAREER_ROADMAPS.map((track) => {
            const done = track.phases.filter((p) =>
              completedStages.includes(p.id)
            ).length;
            const pct = Math.round((done / track.phases.length) * 100);
            return (
              <Link
                key={track.id}
                to={track.route}
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#0d101b] dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{track.estimatedDuration}</span>
                    <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                      {done}/{track.phases.length} Phases ({pct}%)
                    </span>
                  </div>
                  <h3 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] transition-colors">
                    {track.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {track.subtitle}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#171d32]">
                    <div
                      className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0]"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                    <span>{track.certifications[0]}</span>
                    <span className="inline-flex items-center gap-1 text-sky-700 dark:text-[#27d3f0]">
                      Open Track
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* View Mode Switcher */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Roadmap view mode"
          className="inline-flex rounded-xl border border-slate-200 bg-white dark:border-[#222b49] dark:bg-[#0b0e1a] p-1 shadow-xs dark:shadow-none"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'journey-13'}
            onClick={() => setViewMode('journey-13')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'journey-13'
                ? 'bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d]'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Map className="h-4 w-4 shrink-0" />
            <span>13-Stage Visual Journey</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'career-modules'}
            onClick={() => setViewMode('career-modules')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              viewMode === 'career-modules'
                ? 'bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d]'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span>3-Tier Home Lab Modules ({totalTopics})</span>
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          Zero login required · Mark any stage complete to earn +20 XP
        </p>
      </div>

      {/* VIEW 1: 13-STAGE CONNECTED VISUAL LEARNING JOURNEY */}
      {viewMode === 'journey-13' && (
        <div className="mt-8 relative">
          {/* Vertical Connecting Path Spine on Desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-7 top-6 bottom-6 w-0.5 bg-gradient-to-b from-sky-500 via-indigo-500 to-slate-200 dark:from-[#27d3f0] dark:via-[#8b6cff] dark:to-[#1e2746]"
          />

          <div className="space-y-5">
            {ROADMAP_13_STAGES.map((stage) => {
              const isDone = completedStages.includes(stage.id);
              const tierAccent =
                stage.tier === 'Foundation'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : stage.tier === 'Core IT Support'
                  ? 'text-sky-700 dark:text-[#27d3f0]'
                  : 'text-indigo-700 dark:text-[#8b6cff]';

              return (
                <article
                  key={stage.id}
                  className="relative md:pl-20"
                >
                  {/* Connected Node Marker */}
                  <div
                    className={`hidden md:flex absolute left-2 top-6 h-10 w-10 items-center justify-center rounded-xl border font-mono text-xs font-bold tabular-nums transition-colors ${
                      isDone
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : 'border-slate-300 bg-white text-sky-700 dark:border-[#2c375c] dark:bg-[#101528] dark:text-[#27d3f0]'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      String(stage.stageNumber).padStart(2, '0')
                    )}
                  </div>

                  <div
                    className={`rounded-2xl border p-5 sm:p-6 transition-colors shadow-xs dark:shadow-none ${
                      isDone
                        ? 'border-emerald-500/50 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-[#0c141d]'
                        : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-[#1e2642] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]/50'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                          <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                            Stage {stage.stageNumber} of 13
                          </span>
                          <span>·</span>
                          <span className={`font-semibold ${tierAccent}`}>
                            {stage.tier}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                          Stage {stage.stageNumber}: {stage.title}
                        </h2>
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                          {stage.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleRoadmapStage(stage.id)}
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
                        <span>{isDone ? 'Stage Completed' : 'Mark Stage Done (+20 XP)'}</span>
                      </button>
                    </div>

                    {/* 4 Interactive Action Links: Lesson, Quiz, Practical Exercise, Real Runbooks */}
                    <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#181f36] grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      <Link
                        to={stage.lessonLink.to}
                        className="group rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-sky-500 dark:border-[#212a46] dark:bg-[#080b14] dark:hover:border-[#27d3f0] transition-colors flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-700 dark:text-[#27d3f0]">
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            <span>1. Visual Lesson</span>
                          </span>
                          <p className="mt-1 truncate text-xs font-medium text-slate-900 dark:text-white">
                            {stage.lessonLink.label}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-sky-600 dark:text-slate-500 dark:group-hover:text-[#27d3f0]" />
                      </Link>

                      <Link
                        to={stage.quizLink.to}
                        className="group rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-indigo-500 dark:border-[#212a46] dark:bg-[#080b14] dark:hover:border-[#8b6cff] transition-colors flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-700 dark:text-[#8b6cff]">
                            <Trophy className="h-3.5 w-3.5 shrink-0" />
                            <span>2. Skill Quiz</span>
                          </span>
                          <p className="mt-1 truncate text-xs font-medium text-slate-900 dark:text-white">
                            {stage.quizLink.label}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-600 dark:text-slate-500 dark:group-hover:text-[#8b6cff]" />
                      </Link>

                      <Link
                        to={stage.practiceLink.to}
                        className="group rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-emerald-500 dark:border-[#212a46] dark:bg-[#080b14] dark:hover:border-emerald-400/70 transition-colors flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            <Wrench className="h-3.5 w-3.5 shrink-0" />
                            <span>3. Practical Exercise</span>
                          </span>
                          <p className="mt-1 truncate text-xs font-medium text-slate-900 dark:text-white">
                            {stage.practiceLink.label}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-emerald-600 dark:text-slate-500 dark:group-hover:text-emerald-400" />
                      </Link>

                      <Link
                        to={`/issues?category=${encodeURIComponent(stage.issuesCategory)}`}
                        className="group rounded-xl border border-slate-200 bg-slate-50 p-3 hover:border-sky-500 dark:border-[#212a46] dark:bg-[#080b14] dark:hover:border-[#27d3f0] transition-colors flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                            <Terminal className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-[#27d3f0]" />
                            <span>4. Real IT Runbooks</span>
                          </span>
                          <p className="mt-1 truncate text-xs font-medium text-slate-900 dark:text-white">
                            {stage.issuesCategory}
                          </p>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-sky-600 dark:text-slate-500 dark:group-hover:text-[#27d3f0]" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: ORIGINAL 3-TIER HOME LAB COMPETENCY MODULES */}
      {viewMode === 'career-modules' && (
        <div className="mt-8 space-y-12">
          {LEARNING_ROADMAP.map((phase, phaseIndex) => {
            const accent =
              phase.level === 'Beginner'
                ? 'text-emerald-700 dark:text-emerald-400'
                : phase.level === 'Intermediate'
                ? 'text-sky-700 dark:text-[#27d3f0]'
                : 'text-indigo-700 dark:text-[#8b6cff]';

            return (
              <section
                key={phase.level}
                className="rounded-2xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0a0d17] p-6 sm:p-8 shadow-xs dark:shadow-none"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-[#181e31] pb-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span className={`font-semibold ${accent}`}>
                        Tier {phaseIndex + 1} · {phase.level}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-sky-600 dark:text-[#27d3f0]" />
                        {phase.estimatedDuration}
                      </span>
                    </div>
                    <h2 className="mt-2 font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                      {phase.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{phase.subtitle}</p>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400 md:text-right">
                    <span className="block font-semibold text-slate-900 dark:text-slate-200">
                      Target Roles:
                    </span>
                    <span className="mt-1 block">{phase.targetRoles.join(' · ')}</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
                  {phase.topics.map((topic) => {
                    const done = completedModuleIds.includes(topic.id);
                    return (
                      <article
                        key={topic.id}
                        className={`rounded-xl border p-5 transition-colors flex flex-col justify-between ${
                          done
                            ? 'border-emerald-500/50 bg-emerald-50/40 dark:border-emerald-500/40 dark:bg-[#0d141b]'
                            : 'border-slate-200 bg-slate-50/60 dark:border-[#1d2338] dark:bg-[#0d101b]'
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                              {topic.title}
                            </h3>
                            <button
                              type="button"
                              onClick={() => toggleModuleTopic(topic.id)}
                              aria-pressed={done}
                              className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer whitespace-nowrap ${
                                done
                                  ? 'border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                  : 'border-slate-300 bg-white text-slate-700 hover:border-sky-600 dark:border-[#252e4a] dark:bg-[#14192b] dark:text-slate-300 dark:hover:border-[#27d3f0]'
                              }`}
                            >
                              {done ? (
                                <CheckSquare className="h-3.5 w-3.5" />
                              ) : (
                                <Square className="h-3.5 w-3.5" />
                              )}
                              <span>{done ? 'Completed' : 'Mark Done'}</span>
                            </button>
                          </div>

                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {topic.summary}
                          </p>

                          <div>
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              Core Competencies:
                            </span>
                            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                              {topic.skills.join(' · ')}
                            </p>
                          </div>

                          <div className="rounded-lg border border-slate-200 bg-white dark:border-[#1a2238] dark:bg-[#080a12] p-3.5 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700 dark:text-[#27d3f0]">
                              <FlaskConical className="h-3.5 w-3.5" />
                              Hands-On Home Lab
                            </span>
                            <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                              {topic.handsOnLab}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
                            <Terminal className="h-3.5 w-3.5 text-indigo-600 dark:text-[#8b6cff] shrink-0" />
                            <span>{topic.keyCommands.join(' · ')}</span>
                          </div>
                        </div>

                        <div className="mt-5 pt-3 border-t border-slate-200 dark:border-[#181e31] flex items-center justify-between text-xs">
                          <span className="text-slate-600 dark:text-slate-400">Practice Real Tickets:</span>
                          <Link
                            to={`/issues?category=${encodeURIComponent(topic.relatedCategory)}`}
                            className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-[#27d3f0] hover:underline"
                          >
                            <span>{topic.relatedCategory} Runbooks</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
