import React, { useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  ListChecks,
  Terminal,
  X,
} from 'lucide-react';
import { TroubleshootingVideoGuide } from '../utils/articleEnhancements';

interface RelatedVideosSectionProps {
  videos: TroubleshootingVideoGuide[];
  heading?: string;
  subheading?: string;
}

export const RelatedVideosSection: React.FC<RelatedVideosSectionProps> = ({
  videos,
  heading = 'Study Outlines & Community Video Search',
  subheading = 'Inspect step-by-step diagnostic study outlines or launch a targeted YouTube tutorial search.',
}) => {
  const [activeGuide, setActiveGuide] = useState<TroubleshootingVideoGuide | null>(null);

  if (!videos || videos.length === 0) return null;

  return (
    <section
      aria-labelledby="related-videos-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 sm:p-7 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Study Outlines &amp; External Tutorials</span>
          </p>
          <h2
            id="related-videos-heading"
            className="mt-1 font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
          >
            {heading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {subheading}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {videos.map((guide, idx) => (
          <article
            key={guide.id}
            className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1f2742] dark:bg-[#080a12] overflow-hidden flex flex-col justify-between transition-colors hover:border-indigo-400 dark:hover:border-[#8b6cff]/60"
          >
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="font-semibold text-sky-700 dark:text-[#27d3f0] truncate">
                  OUTLINE 0{idx + 1} · {guide.topicTag}
                </span>
                <span className="shrink-0 font-semibold text-indigo-700 dark:text-[#8b6cff]">
                  {guide.level}
                </span>
              </div>

              <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                {guide.title}
              </h3>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {guide.summary}
              </p>

              <p className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <Terminal className="h-3 w-3 text-indigo-600 dark:text-[#8b6cff]" />
                <span>{guide.chapters.length} Study Checkpoints</span>
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200/80 dark:border-[#181f36] bg-white/70 dark:bg-[#0b0e18] flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setActiveGuide(guide)}
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline cursor-pointer"
              >
                <ListChecks className="h-3.5 w-3.5" />
                <span>Inspect Outline</span>
              </button>
              <a
                href={guide.youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                <span>Search YouTube</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {activeGuide && (
        <div
          role="region"
          aria-label={`Diagnostic study outline for ${activeGuide.title}`}
          className="rounded-xl border border-sky-300 bg-sky-50/70 dark:border-[#27d3f0]/40 dark:bg-[#091220] p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                {activeGuide.channelLabel} · {activeGuide.level}
              </p>
              <h3 className="mt-1 font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {activeGuide.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {activeGuide.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveGuide(null)}
              aria-label="Close diagnostic study outline"
              className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:text-slate-900 dark:border-[#253052] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeGuide.chapters.map((ch, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-slate-200 bg-white dark:border-[#1d2745] dark:bg-[#0d111e] px-3.5 py-2.5 flex items-center gap-3 text-xs sm:text-sm"
              >
                <span className="font-mono text-xs font-semibold text-sky-700 dark:text-[#27d3f0] shrink-0 tabular-nums">
                  {ch.timestamp}
                </span>
                <span className="text-slate-800 dark:text-slate-200">{ch.label}</span>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Opens a live YouTube tutorial search query in a new browser tab.
            </span>
            <a
              href={activeGuide.youtubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d]"
            >
              <span>Search Tutorials on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
