import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Mail, Send } from 'lucide-react';
import { trackEvent } from '../utils/analytics';

const NEWSLETTER_STORAGE_KEY = 'itsupport_newsletter_pref_v1';

interface NewsletterFormProps {
  compact?: boolean;
  source?: string;
}

const DIGEST_TOPICS = [
  { id: 'helpdesk', label: 'Helpdesk & Windows' },
  { id: 'network', label: 'Networking & Linux' },
  { id: 'cloud', label: 'M365, Azure & Certs' },
] as const;

export const NewsletterForm: React.FC<NewsletterFormProps> = ({
  compact = false,
  source = 'homepage',
}) => {
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>('helpdesk');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(window.localStorage.getItem(NEWSLETTER_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    try {
      window.localStorage.setItem(
        NEWSLETTER_STORAGE_KEY,
        JSON.stringify({ topic, subscribedAt: new Date().toISOString() })
      );
    } catch {
      // Ignore storage quota errors
    }
    setSubscribed(true);
    setEmail('');
    trackEvent('newsletter_signup', { topic_track: topic, form_source: source });
  };

  return (
    <section
      aria-labelledby={`newsletter-heading-${source}`}
      className={`rounded-2xl border border-slate-200 bg-white dark:border-[#242e4e] dark:bg-[#0d101b] ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-10'
      }`}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            Weekly Engineering Digest
          </p>
          <h2
            id={`newsletter-heading-${source}`}
            className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white"
          >
            Get New IT Troubleshooting Runbooks &amp; Certification Guides
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Receive one concise weekly dispatch covering Windows cumulative update bugs, networking fixes, PowerShell one-liners, and interview prep. Zero spam, unsubscribe anytime.
          </p>
        </div>

        <div className="lg:col-span-6">
          {subscribed ? (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-500/10 p-5 space-y-2">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>You&apos;re subscribed to the IT SUPPORT Weekly Digest</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                Your preference has been saved locally. Explore today&apos;s{' '}
                <Link
                  to="/challenges?mode=daily"
                  className="font-semibold text-sky-700 dark:text-[#27d3f0] underline"
                >
                  Daily IT Challenge
                </Link>{' '}
                or browse our{' '}
                <Link
                  to="/issues"
                  className="font-semibold text-sky-700 dark:text-[#27d3f0] underline"
                >
                  325+ runbooks
                </Link>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.removeItem(NEWSLETTER_STORAGE_KEY);
                  } catch {
                    // Ignore
                  }
                  setSubscribed(false);
                }}
                className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:underline cursor-pointer"
              >
                Update subscription preference
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3" noValidate>
              {/* Topic selector */}
              <div
                role="group"
                aria-label="Choose digest focus"
                className="flex flex-wrap gap-1.5"
              >
                {DIGEST_TOPICS.map((item) => {
                  const active = topic === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTopic(item.id)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-[#8b6cff] dark:bg-[#8b6cff]/20 dark:text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-[#202945] dark:bg-[#080a12] dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <label htmlFor={`newsletter-email-${source}`} className="sr-only">
                    Email address
                  </label>
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id={`newsletter-email-${source}`}
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="engineer@company.com"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-10 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-600 focus:outline-none dark:border-[#263154] dark:bg-[#080a12] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#27d3f0]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-3 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" />
                  <span>Subscribe Free</span>
                </button>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}

              <p className="text-xs text-slate-500 dark:text-slate-400">
                No account required. Read our{' '}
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
