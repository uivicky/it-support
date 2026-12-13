import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { trackEvent, trackNewsletterSubscribed } from '../utils/analytics';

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
  const [email, setEmail] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [newsletterConfigured, setNewsletterConfigured] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState<string | null>(null);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);
  const [showUnsubscribe, setShowUnsubscribe] = useState(false);
  const [unsubEmail, setUnsubEmail] = useState('');
  const [unsubStatus, setUnsubStatus] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/newsletter')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { configured?: boolean } | null) => {
        if (active && typeof data?.configured === 'boolean') {
          setNewsletterConfigured(data.configured);
        }
      })
      .catch(() => {
        if (active) setNewsletterConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeTrack =
    STUDY_TRACKS.find((item) => item.id === (savedTrackId || topic)) || STUDY_TRACKS[0];

  const handleSaveTrackLocal = () => {
    try {
      window.localStorage.setItem(
        LEARNING_TRACK_STORAGE_KEY,
        JSON.stringify({ topic, savedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage errors
    }
    setSavedTrackId(topic);
    trackEvent('study_track_selected', { topic_track: topic, form_source: source });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      handleSaveTrackLocal();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setSubscribeError('Please enter a valid email address.');
      return;
    }

    if (!consentAccepted) {
      setSubscribeError('Please check the consent box to receive weekly IT runbook updates.');
      return;
    }

    setSubscribeError(null);
    setSubscribeMessage(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          topic,
          source,
          consentAccepted: true,
          website: honeypot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        subscribed?: boolean;
        alreadySubscribed?: boolean;
        configured?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || data?.subscribed !== true) {
        if (data?.configured === false) {
          setNewsletterConfigured(false);
        }
        setSubscribeError(
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : 'Unable to complete subscription right now. Please try again in a moment.'
        );
        return;
      }

      handleSaveTrackLocal();
      setSubscribeMessage(
        data.message || 'You are subscribed! Watch your inbox for practical IT troubleshooting updates.'
      );
      setEmail('');
      setConsentAccepted(false);
      setHoneypot('');
      if (!data.alreadySubscribed) {
        trackNewsletterSubscribed(topic, source);
      }
    } catch {
      setSubscribeError('Unable to reach the newsletter service right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanEmail = unsubEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setUnsubStatus('Please enter a valid email address to unsubscribe.');
      return;
    }

    setSubmitting(true);
    setUnsubStatus(null);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unsubscribe', email: cleanEmail }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        unsubscribed?: boolean;
        message?: string;
        error?: string;
      };
      if (!response.ok || !data?.unsubscribed) {
        setUnsubStatus(data?.error || 'Could not process unsubscribe request right now.');
        return;
      }
      setUnsubStatus(data.message || 'You have been unsubscribed.');
      setUnsubEmail('');
    } catch {
      setUnsubStatus('Unable to reach the server right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby={`study-track-heading-${source}`}
      className={`rounded-2xl border border-slate-200 bg-white dark:border-[#242e4e] dark:bg-[#0d101b] ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-10'
      }`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" />
            <span>Study Track &amp; Weekly IT Digest</span>
          </p>
          <h2
            id={`study-track-heading-${source}`}
            className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
          >
            Get Practical Runbooks &amp; Save Your IT Skill Focus
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Subscribe by email for weekly troubleshooting guides and lab challenges, or simply save your focus locally with no email required.
          </p>
          {newsletterConfigured === false && (
            <p className="text-xs rounded-lg border border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-3 py-2 text-amber-800 dark:text-amber-300">
              Email delivery is not enabled on this deployment yet. You can still save your local study track below.
            </p>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          {subscribeMessage ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>{subscribeMessage}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={activeTrack.roadmapTo}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d]"
                >
                  <span>Open {activeTrack.roadmapLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSubscribeMessage(null)}
                  className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
                >
                  Manage preferences
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-3.5">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                className="hidden"
              />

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

              {newsletterConfigured !== false && (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <label htmlFor={`newsletter-email-${source}`} className="sr-only">
                      Email address for weekly IT runbook updates
                    </label>
                    <div className="relative flex-1">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        id={`newsletter-email-${source}`}
                        type="email"
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com (optional for email updates)"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:focus:border-[#27d3f0]"
                      />
                    </div>
                    {email.trim() ? (
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        {submitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        <span>{submitting ? 'Subscribing...' : 'Subscribe'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSaveTrackLocal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <BookmarkCheck className="h-4 w-4" />
                        <span>Save Local Focus</span>
                      </button>
                    )}
                  </div>

                  {email.trim().length > 0 && (
                    <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => setConsentAccepted(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>
                        Yes, email me practical IT troubleshooting guides &amp; updates (unsubscribe in one click anytime).
                      </span>
                    </label>
                  )}
                </div>
              )}

              {newsletterConfigured === false && (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSaveTrackLocal}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <BookmarkCheck className="h-4 w-4" />
                    <span>Save Focus &amp; Open Track</span>
                  </button>
                </div>
              )}

              {subscribeError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-amber-400">
                  {subscribeError}
                </p>
              )}

              {savedTrackId && !email.trim() && (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  Saved local track: <strong>{activeTrack.label}</strong> —{' '}
                  <Link to={activeTrack.roadmapTo} className="underline">
                    Open {activeTrack.roadmapLabel} →
                  </Link>
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  No spam. Read our{' '}
                  <Link to="/privacy-policy" className="text-sky-700 dark:text-[#27d3f0] hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
                <button
                  type="button"
                  onClick={() => setShowUnsubscribe((v) => !v)}
                  className="text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
                >
                  {showUnsubscribe ? 'Hide unsubscribe' : 'Unsubscribe an email'}
                </button>
              </div>
            </form>
          )}

          {showUnsubscribe && (
            <form
              onSubmit={handleUnsubscribe}
              className="rounded-xl border border-slate-200 dark:border-[#1c233a] bg-slate-50 dark:bg-[#080a12] p-3.5 space-y-2"
            >
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Unsubscribe from IT SUPPORT emails
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  required
                  value={unsubEmail}
                  onChange={(e) => setUnsubEmail(e.target.value)}
                  placeholder="Enter subscribed email"
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg border border-slate-300 dark:border-[#242c46] bg-white dark:bg-[#131829] px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-sky-600 cursor-pointer"
                >
                  Unsubscribe
                </button>
              </div>
              {unsubStatus && (
                <p className="text-xs text-slate-600 dark:text-slate-300">{unsubStatus}</p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
