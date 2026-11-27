import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, BookmarkCheck, Terminal } from 'lucide-react';
import { ITIssue } from '../types';
import { calculateIssueReadingTime } from '../utils/articleEnhancements';
import { trackEvent } from '../utils/analytics';
import { useLearningProgress } from '../hooks/useLearningProgress';

interface IssueCardProps {
  issue: ITIssue;
}

export const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  const { bookmarkedIds, toggleBookmark } = useLearningProgress();
  const isSaved = bookmarkedIds.includes(issue.id);

  const readingTime = useMemo(() => calculateIssueReadingTime(issue), [issue]);

  const difficultyColor =
    issue.difficulty === 'Beginner'
      ? 'text-emerald-700 dark:text-emerald-400'
      : issue.difficulty === 'Intermediate'
      ? 'text-sky-700 dark:text-[#27d3f0]'
      : 'text-indigo-700 dark:text-[#8b6cff]';

  const primaryCmd = issue.commands[0]?.command;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-indigo-400 hover:shadow-sm dark:border-[#1d2338] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]/60 dark:hover:bg-[#111524]">
      <div>
        <div className="flex items-start justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {issue.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className={`font-medium ${difficultyColor}`}>{issue.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>{readingTime.label}</span>
            {issue.errorCode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono font-medium text-sky-700 dark:text-[#27d3f0]">
                  {issue.errorCode}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              toggleBookmark(issue.id);
              trackEvent('bookmark_toggled', {
                issue_id: issue.id,
                action: isSaved ? 'removed' : 'added',
                source: 'issue_card',
              });
            }}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove bookmark for ${issue.title}` : `Bookmark ${issue.title}`}
            title={isSaved ? 'Saved to Bookmarks' : 'Bookmark Runbook'}
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
              isSaved
                ? 'border-sky-600 bg-sky-50 text-sky-700 dark:border-[#27d3f0]/60 dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-indigo-400 hover:text-indigo-700 dark:border-[#222a44] dark:bg-[#090c16] dark:text-slate-400 dark:hover:border-[#8b6cff] dark:hover:text-[#27d3f0]'
            }`}
          >
            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
          </button>
        </div>

        <Link to={`/issues/${issue.slug}`} className="block mt-2.5 focus:outline-none">
          <h3 className="font-['Sora',sans-serif] text-base font-semibold leading-snug text-slate-900 dark:text-slate-100 transition-colors group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]">
            {issue.title}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {issue.shortDescription}
          </p>
        </Link>
      </div>

      <Link
        to={`/issues/${issue.slug}`}
        className="mt-4 pt-3 border-t border-slate-100 dark:border-[#181e31] flex items-center justify-between gap-3"
      >
        {primaryCmd ? (
          <div className="flex min-w-0 items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono">
            <Terminal className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-[#8b6cff]" />
            <span className="truncate">{primaryCmd.split('\n')[0]}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-500">Fix Est. {issue.estimatedTime}</span>
        )}
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors group-hover:text-slate-950 dark:group-hover:text-white">
          Solution
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </Link>
    </article>
  );
};
