import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Terminal } from 'lucide-react';
import {
  INTERVIEW_QUESTIONS,
  INTERVIEW_TRACKS,
} from '../data/interviewAndRoadmapData';
import { DifficultyLevel, InterviewTrack } from '../types';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { buildFaqSchema, CANONICAL_SITE_ORIGIN, usePageSEO } from '../utils/seo';

export const InterviewPage: React.FC = () => {
  const [selectedTrack, setSelectedTrack] = useState<'All' | InterviewTrack>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [query, setQuery] = useState('');

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Interview Questions', item: '/interview-questions' },
  ];

  const interviewSchema = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'IT Support & SysAdmin Interview Questions',
        description:
          'Prepare for L1/L2 Helpdesk, Desktop Support, Networking, Active Directory, Windows Server, Microsoft 365, Linux, Azure, and System Administrator interviews with practical examples.',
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
    []
  );

  usePageSEO({
    title: 'IT Interview Questions & Answers (L1–SysAdmin)',
    description:
      'Prepare for L1/L2 Helpdesk, Desktop Support, Networking, Active Directory, Windows Server, Microsoft 365, Linux, Azure, and System Administrator interviews with practical examples.',
    canonicalPath: '/interview-questions',
    breadcrumbs,
    jsonLd: interviewSchema,
  });

  const filteredQuestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      if (selectedTrack !== 'All' && item.track !== selectedTrack) return false;
      if (selectedDifficulty !== 'All' && item.difficulty !== selectedDifficulty)
        return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.shortAnswer.toLowerCase().includes(q) ||
        item.practicalExample.toLowerCase().includes(q) ||
        item.track.toLowerCase().includes(q)
      );
    });
  }, [selectedTrack, selectedDifficulty, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BreadcrumbNav items={breadcrumbs} className="mb-4" />

      <header className="border-b border-slate-200 dark:border-[#181e31] pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
          Career &amp; Technical Hiring Prep
        </p>
        <h1 className="mt-2 font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          IT Support &amp; SysAdmin Interview Questions
        </h1>
        <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Concise technical answers and real production examples across 11 hiring tracks—from L1 Helpdesk to Azure Cloud &amp; Scenario-Based Troubleshooting.
        </p>
      </header>

      {/* Track Selector */}
      <div className="mt-8 space-y-4">
        <div
          role="group"
          aria-label="Filter interview questions by track"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setSelectedTrack('All')}
            className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              selectedTrack === 'All'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-[#8b6cff] dark:bg-[#8b6cff]/15 dark:text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            All 11 Tracks ({INTERVIEW_QUESTIONS.length})
          </button>
          {INTERVIEW_TRACKS.map((track) => (
            <button
              key={track}
              type="button"
              onClick={() => setSelectedTrack(track)}
              className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                selectedTrack === track
                  ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {track}
            </button>
          ))}
        </div>

        {/* Search & Difficulty */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div className="relative w-full sm:w-96">
            <label htmlFor="interview-search" className="sr-only">
              Search interview questions
            </label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="interview-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search DHCP DORA, FSMO, 169.254, SELinux, BEC..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#8b6cff]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter interview difficulty"
            className="flex items-center gap-2"
          >
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  selectedDifficulty === diff
                    ? 'border-indigo-600 bg-indigo-600 text-white dark:border-[#8b6cff] dark:bg-[#8b6cff] dark:text-[#06070d] font-semibold'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-600 dark:text-slate-400">
        Showing <strong className="text-slate-900 dark:text-white tabular-nums">{filteredQuestions.length}</strong>{' '}
        interview questions
      </p>

      {/* Questions List */}
      <div className="mt-5 space-y-5">
        {filteredQuestions.map((q, index) => {
          const diffColor =
            q.difficulty === 'Beginner'
              ? 'text-emerald-700 dark:text-emerald-400'
              : q.difficulty === 'Intermediate'
              ? 'text-sky-700 dark:text-[#27d3f0]'
              : 'text-indigo-700 dark:text-[#8b6cff]';

          return (
            <article
              key={q.id}
              className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-4 shadow-xs dark:shadow-none"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono text-slate-500">Q{index + 1}</span>
                <span>·</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{q.track}</span>
                <span>·</span>
                <span className={`font-semibold ${diffColor}`}>{q.difficulty}</span>
              </div>

              <h2 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {q.question}
              </h2>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 pt-1">
                <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Direct Technical Answer
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                    {q.shortAnswer}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                    <Terminal className="h-3.5 w-3.5" />
                    Real-World Production Example
                  </span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {q.practicalExample}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
