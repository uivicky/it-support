import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookmarkCheck, CheckCircle2, Compass } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

const LEARNING_TRACK_STORAGE_KEY = 'itsupport_learning_track_v1';

interface NewsletterFormProps {
  compact?: boolean;
  source?: string;
}

const STUDY_TRACKS = [
  {
    id: 'helpdesk',
    label: 'Helpdesk & Windows',
    roadmapTo: '/roadmap/windows-support',
    roadmapLabel: 'Windows Support Roadmap',
  },
  {
    id: 'network',
    label: 'Networking & Linux',
    roadmapTo: '/roadmap/networking',
    roadmapLabel: 'Networking Career Roadmap',
  },
  {
    id: 'cloud',
    label: 'M365, Azure & Certs',
    roadmapTo: '/roadmap/system-administrator',
    roadmapLabel: 'System Administrator Roadmap',
  },
] as const;

function readSavedTrack(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LEARNING_TRACK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { topic?: string };
    return typeof parsed.topic === 'string' ? parsed.topic : null;
  } catch {
    return null;
  }
}

export const NewsletterForm: React.FC<NewsletterFormProps> = ({
  compact = false,
  source = 'homepage',
}) => {
  const [savedTrackId, setSavedTrackId] = useState<string | null>(() => readSavedTrack());
  const [topic, setTopic] = useState<string>(() => readSavedTrack() || 'helpdesk');

  const activeTrack =
    STUDY_TRACKS.find((item) => item.id === (savedTrackId || topic)) || STUDY_TRACKS[0];

  const handleSaveTrack = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(
        LEARNING_TRACK_STORAGE_KEY,
        JSON.stringify({ topic, savedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage quota errors
    }
    setSavedTrackId(topic);
    trackEvent('study_track_selected', { topic_track: topic, form_source: source });
  };

  return (
    <section
      aria-labelledby={`study-track-heading-${source}`}
      className={`rounded-2xl border border-slate-200 bg-white dark:border-[#242e4e] dark:bg-[#0d101b] ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-10'
      }`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" />
            <span>Personalized Study Path</span>
          </p>
          <h2
            id={`study-track-heading-${source}`}
            className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
          >
            Choose Your Primary IT Skill Track (No Email Needed)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Pick your current career focus to save your track preference locally in your browser and jump straight into matching roadmaps, daily challenges, and CLI drills—zero signup required.
          </p>
        </div>

        <div className="lg:col-span-6">
          {savedTrackId ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>Saved Local Study Focus: {activeTrack.label}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                Saved directly inside your browser (no email stored on any server). Jump into your track below:
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={activeTrack.roadmapTo}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d]"
                >
                  <span>{activeTrack.roadmapLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/challenges?mode=daily"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0]"
                >
                  <span>Today&apos;s Daily Challenge</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setSavedTrackId(null)}
                  className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
                >
                  Change focus
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveTrack} className="space-y-3">
              <div
                role="group"
                aria-label="Choose IT learning track focus"
                className="flex flex-wrap gap-2"
              >
                {STUDY_TRACKS.map((item) => {
                  const active = topic === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopic(item.id)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-[#8b6cff] dark:bg-[#8b6cff]/20 dark:text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900 dark:border-[#202945] dark:bg-[#080a12] dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookmarkCheck className="h-4 w-4" />
                  <span>Save Focus &amp; Open Track</span>
                </button>
                <Link
                  to={activeTrack.roadmapTo}
                  className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                >
                  Preview {activeTrack.roadmapLabel} →
                </Link>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                100% browser-local preference. No email collection. See our{' '}
                <Link
                  to="/privacy-policy"
                  className="text-sky-700 dark:text-[#27d3f0] hover:underline"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
