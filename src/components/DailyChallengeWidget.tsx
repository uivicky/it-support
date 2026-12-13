import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, Trophy } from 'lucide-react';
import { getQuestionsForMode } from '../data/quizzesData';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { trackEvent } from '../utils/analytics';

const DAILY_SPOT_STORAGE_KEY = 'itsupport_daily_spot_v1';

function getTodayLocalIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DailyChallengeWidget: React.FC = () => {
  const { progress, completeQuiz } = useLearningProgress();
  const dailyQuestions = useMemo(() => getQuestionsForMode('daily'), []);
  const question = dailyQuestions[0];
  const todayIso = useMemo(() => getTodayLocalIso(), []);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(DAILY_SPOT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        dateIso?: string;
        questionId?: string;
        selectedIdx?: number;
      };
      if (parsed.dateIso === todayIso && parsed.questionId === question?.id && typeof parsed.selectedIdx === 'number') {
        return parsed.selectedIdx;
      }
      return null;
    } catch {
      return null;
    }
  });
  const [xpAwarded, setXpAwarded] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(DAILY_SPOT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        dateIso?: string;
        questionId?: string;
        xpAwarded?: number;
      };
      if (parsed.dateIso === todayIso && parsed.questionId === question?.id && typeof parsed.xpAwarded === 'number') {
        return parsed.xpAwarded;
      }
      return null;
    } catch {
      return null;
    }
  });

  if (!question) return null;

  const isAnswered = selectedIdx !== null;
  const isCorrect = selectedIdx === question.correctIndex;

  const handleChoose = (idx: number) => {
    if (isAnswered) return;
    setSelectedIdx(idx);
    const won = idx === question.correctIndex;
    const res = completeQuiz('daily-spot', won ? 1 : 0, 1);
    setXpAwarded(res.xpGained);
    try {
      window.localStorage.setItem(
        DAILY_SPOT_STORAGE_KEY,
        JSON.stringify({
          dateIso: todayIso,
          questionId: question.id,
          selectedIdx: idx,
          xpAwarded: res.xpGained,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
    trackEvent('daily_challenge_spot_answer', {
      category: question.category,
      correct: won,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#252f50] dark:bg-[#0d101b] flex flex-col justify-between space-y-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
            <Trophy className="h-4 w-4" />
            <span>Daily IT Challenge · {question.category}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            {progress.streakDays}d streak
          </span>
        </div>

        <h3 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
          {question.question}
        </h3>

        <div className="space-y-2 pt-1">
          {question.options.map((option, idx) => {
            const rightOpt = idx === question.correctIndex;
            const chosen = idx === selectedIdx;

            let optionClasses =
              'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-500 dark:border-[#212a48] dark:bg-[#080a12] dark:text-slate-200 dark:hover:border-[#8b6cff]';

            if (isAnswered) {
              if (rightOpt) {
                optionClasses =
                  'border-emerald-500/70 bg-emerald-50 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-100';
              } else if (chosen && !rightOpt) {
                optionClasses =
                  'border-rose-500/70 bg-rose-50 text-rose-950 dark:bg-rose-500/15 dark:text-rose-100';
              } else {
                optionClasses =
                  'border-slate-200 bg-slate-50/60 text-slate-400 dark:border-[#181f35] dark:bg-[#080a12]/50 dark:text-slate-500';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(idx)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors flex items-center justify-between gap-2 ${
                  isAnswered ? 'cursor-default' : 'cursor-pointer'
                } ${optionClasses}`}
              >
                <span>{option}</span>
                {isAnswered && rightOpt && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-700 dark:border-[#242e4e] dark:bg-[#080a12] dark:text-slate-200 leading-relaxed">
            <strong
              className={
                isCorrect
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-300'
              }
            >
              {isCorrect ? `Correct (+${xpAwarded ?? 0} XP): ` : 'Takeaway: '}
            </strong>
            {question.explanation}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-[#181e31] pt-4 text-xs">
        <span className="text-slate-600 dark:text-slate-400">
          5-question timed daily challenge available
        </span>
        <Link
          to="/challenges?mode=daily"
          className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
        >
          <span>Full Daily Challenge</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};
