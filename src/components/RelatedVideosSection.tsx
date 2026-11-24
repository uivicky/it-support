import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  ListVideo,
  Play,
  Terminal,
  Video,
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
  heading = 'Related Troubleshooting Video Walkthroughs',
  subheading = 'Inspect step-by-step chapter breakdowns or open matching community video tutorials.',
}) => {
  const [activeVideo, setActiveVideo] = useState<TroubleshootingVideoGuide | null>(null);

  if (!videos || videos.length === 0) return null;

  return (
    <section
      aria-labelledby="related-videos-heading"
      className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 sm:p-7 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
            <Video className="h-3.5 w-3.5" />
            <span>Visual Video Guides &amp; Chapters</span>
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
        {videos.map((vid, idx) => (
          <article
            key={vid.id}
            className="group rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1f2742] dark:bg-[#080a12] overflow-hidden flex flex-col justify-between transition-colors hover:border-indigo-400 dark:hover:border-[#8b6cff]/60"
          >
            <div>
              {/* Crisp 16:9 Interactive Storyboard Frame (zero broken external thumbnails) */}
              <button
                type="button"
                onClick={() => setActiveVideo(vid)}
                aria-label={`Preview video chapter guide for ${vid.title}`}
                className="relative w-full aspect-video bg-gradient-to-br from-[#0f172a] via-[#131b35] to-[#0b1324] border-b border-slate-200 dark:border-[#1c2542] p-4 flex flex-col justify-between text-left cursor-pointer overflow-hidden"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                  <span className="text-[#27d3f0] font-semibold truncate pr-2">
                    GUIDE 0{idx + 1} · {vid.topicTag}
                  </span>
                  <span className="shrink-0 tabular-nums text-white bg-black/50 px-1.5 py-0.5 rounded">
                    {vid.duration}
                  </span>
                </div>

                <div className="my-auto flex items-center justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d] shadow-lg transition-transform duration-200 group-hover:scale-105">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-300 font-mono">
                  <span className="inline-flex items-center gap-1 truncate">
                    <Terminal className="h-3 w-3 text-[#8b6cff]" />
                    <span>{vid.chapters.length} Chapters</span>
                  </span>
                  <span className="text-[#27d3f0]">{vid.level}</span>
                </div>
              </button>

              <div className="p-4 space-y-2">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {vid.channelLabel} · {vid.duration}
                </p>
                <h3 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                  {vid.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {vid.summary}
                </p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 border-t border-slate-200/70 dark:border-[#181f36] flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setActiveVideo(vid)}
                className="inline-flex items-center gap-1 font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline cursor-pointer"
              >
                <ListVideo className="h-3.5 w-3.5" />
                <span>View Chapters</span>
              </button>
              <a
                href={vid.youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
              >
                <span>YouTube</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* Interactive Chapter Walkthrough Preview Drawer */}
      {activeVideo && (
        <div
          role="region"
          aria-label={`Chapter breakdown for ${activeVideo.title}`}
          className="rounded-xl border border-sky-300 bg-sky-50/70 dark:border-[#27d3f0]/40 dark:bg-[#091220] p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                Video Walkthrough Outline · {activeVideo.duration}
              </p>
              <h3 className="mt-1 font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {activeVideo.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {activeVideo.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video chapter outline"
              className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:text-slate-900 dark:border-[#253052] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:text-white cursor-pointer shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeVideo.chapters.map((ch, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-slate-200 bg-white dark:border-[#1d2745] dark:bg-[#0d111e] px-3.5 py-2.5 flex items-center gap-3 text-xs sm:text-sm"
              >
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-sky-700 dark:text-[#27d3f0] shrink-0 tabular-nums">
                  <Clock className="h-3 w-3" />
                  {ch.timestamp}
                </span>
                <span className="text-slate-800 dark:text-slate-200">{ch.label}</span>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Opens curated tutorial videos for this exact issue on YouTube in a new tab.
            </span>
            <a
              href={activeVideo.youtubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Watch Video Tutorials on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
};
