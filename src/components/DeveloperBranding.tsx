import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Layers,
  Loader2,
  MessageSquareHeart,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { DEVELOPER_BRANDING } from '../utils/developerBranding';
import {
  trackEvent,
  trackFeedbackOpened,
  trackFeedbackSubmitted,
} from '../utils/analytics';
import { CONSENT_BANNER_VISIBILITY_EVENT } from './ConsentBanner';

export const WhatsAppIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.968 0 1.758.459 3.474 1.332 4.988L2 22l5.18-1.359a9.927 9.927 0 0 0 4.847 1.258h.004c5.515 0 9.969-4.453 9.969-9.968A9.908 9.908 0 0 0 19.08 4.92 9.906 9.906 0 0 0 12.031 2Zm0 18.25h-.003a8.26 8.26 0 0 1-4.212-1.153l-.302-.179-3.133.822.836-3.054-.197-.313a8.252 8.252 0 0 1-1.271-4.405c0-4.568 3.717-8.285 8.286-8.285 2.212 0 4.292.862 5.856 2.427a8.228 8.228 0 0 1 2.425 5.859c0 4.569-3.717 8.281-8.285 8.281Zm4.545-6.204c-.249-.125-1.474-.728-1.703-.811-.228-.083-.394-.125-.56.125-.166.249-.644.811-.789.977-.145.166-.291.187-.54.062-.249-.125-1.052-.388-2.004-1.237-.741-.661-1.241-1.477-1.386-1.726-.145-.249-.015-.384.11-.508.112-.112.249-.291.374-.436.124-.146.166-.25.249-.416.083-.166.041-.312-.021-.436-.062-.125-.56-1.351-.768-1.85-.202-.485-.408-.419-.56-.427l-.478-.008c-.166 0-.436.062-.664.312-.229.249-.872.852-.872 2.078 0 1.226.893 2.411 1.017 2.577.125.166 1.758 2.684 4.259 3.763.595.257 1.059.41 1.421.525.597.19 1.141.163 1.571.099.479-.072 1.474-.603 1.682-1.185.208-.582.208-1.081.145-1.185-.062-.104-.228-.166-.477-.291Z" />
  </svg>
);

interface WhatsAppContactButtonProps {
  className?: string;
  compact?: boolean;
  location?: string;
}

export const WhatsAppContactButton: React.FC<WhatsAppContactButtonProps> = ({
  className = '',
  compact = false,
  location = 'developer_section',
}) => (
  <a
    href={DEVELOPER_BRANDING.whatsappUrl}
    target="_blank"
    rel="noopener noreferrer"
    onClick={() => {
      trackEvent('whatsapp_contact_click', { button_location: location });
    }}
    className={`inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-[#041b0c] font-bold whitespace-nowrap shrink-0 shadow-md transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] ${
      compact ? 'px-4 py-2.5 text-xs sm:text-sm' : 'px-5 py-3 text-sm'
    } ${className}`}
  >
    <WhatsAppIcon className={compact ? 'h-4 w-4 shrink-0' : 'h-5 w-5 shrink-0'} />
    <span>{DEVELOPER_BRANDING.ctaLabel}</span>
    <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
  </a>
);

export const AboutDeveloperSection: React.FC<{ className?: string }> = ({
  className = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8',
}) => (
  <section aria-labelledby="about-developer-heading" className={className}>
    <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#253052] dark:bg-gradient-to-br dark:from-[#14182b] dark:via-[#0d101b] dark:to-[#080b14] p-6 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left Story & Engineering Craft */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              About the Developer
            </p>
            <h2
              id="about-developer-heading"
              className="font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7] [text-wrap:balance]"
            >
              Crafted for Clarity, Speed &amp; Real-World IT Problem Solving
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              <strong className="text-slate-900 dark:text-white">IT SUPPORT</strong> was designed and engineered by{' '}
              <strong className="text-slate-900 dark:text-white">{DEVELOPER_BRANDING.name}</strong> under the{' '}
              <strong className="text-sky-700 dark:text-[#27d3f0]">{DEVELOPER_BRANDING.brandName}</strong> digital
              brand to make technical troubleshooting accessible to everyone—from complete
              beginners to production System &amp; Network Engineers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-slate-200 dark:border-[#1e2642]">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                <Code2 className="h-4 w-4 shrink-0" />
                <span>Full-Stack Engineering</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Responsive React &amp; TypeScript architecture with 325+ structured runbooks.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                <Layers className="h-4 w-4 shrink-0" />
                <span>Modern UI/UX Systems</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                High-contrast adaptive Light &amp; Dark interface built for mobile and desktop speed.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Direct Collaboration</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Connect directly on WhatsApp for custom websites, SaaS tools, and web apps.
              </p>
            </div>
          </div>
        </div>

        {/* Right Official Developer Credit Column */}
        <div className="lg:col-span-5 border-t border-slate-200 dark:border-[#1e2642] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {DEVELOPER_BRANDING.creditHeading}
            </p>
            <p className="font-['Sora',sans-serif] text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-[#6d4aff] via-[#2563eb] to-[#0284c7] dark:from-[#8b6cff] dark:via-[#6fa8ff] dark:to-[#27d3f0] bg-clip-text text-transparent">
              {DEVELOPER_BRANDING.fullCreditName}
            </p>
            <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-[#e9ebf7]">
              {DEVELOPER_BRANDING.role}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>Name: {DEVELOPER_BRANDING.name}</span>
              <span aria-hidden="true">·</span>
              <span>Brand: {DEVELOPER_BRANDING.brandName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">+{DEVELOPER_BRANDING.whatsappNumber}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <WhatsAppContactButton className="w-full sm:w-auto lg:w-full" />
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Instant connection via official WhatsApp link (opens in a new tab).
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export const FooterDeveloperBanner: React.FC = () => (
  <div className="mt-10 border-t border-slate-200 dark:border-[#181e31] pt-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
    <div className="space-y-1">
      <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
        {DEVELOPER_BRANDING.creditHeading}
      </p>
      <p className="font-['Sora',sans-serif] text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] bg-clip-text text-transparent">
        {DEVELOPER_BRANDING.fullCreditName}
      </p>
      <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
        {DEVELOPER_BRANDING.role}
      </p>
    </div>

    <div className="flex items-center">
      <WhatsAppContactButton compact />
    </div>
  </div>
);

export const OPEN_FEEDBACK_MODAL_EVENT = 'itsupport-open-feedback-modal';

export function openFeedbackModal(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_FEEDBACK_MODAL_EVENT));
  }
}

const EXPERIENCE_OPTIONS = [
  'General Feedback',
  'Helpful Guide',
  'Report Outdated Command',
  'Feature Suggestion',
] as const;

export const FloatingFeedbackWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [consentBannerVisible, setConsentBannerVisible] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorLocation, setVisitorLocation] = useState('');
  const [userExperience, setUserExperience] = useState<string>('General Feedback');
  const [suggestions, setSuggestions] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState('');

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onExternalOpen = () => {
      setIsOpen(true);
      trackFeedbackOpened('page_trigger');
    };
    const onConsentVisibility = (event: Event) => {
      const detail = (event as CustomEvent<{ visible?: boolean }>).detail;
      setConsentBannerVisible(Boolean(detail?.visible));
    };

    window.addEventListener(OPEN_FEEDBACK_MODAL_EVENT, onExternalOpen);
    window.addEventListener(CONSENT_BANNER_VISIBILITY_EVENT, onConsentVisibility);
    return () => {
      window.removeEventListener(OPEN_FEEDBACK_MODAL_EVENT, onExternalOpen);
      window.removeEventListener(CONSENT_BANNER_VISIBILITY_EVENT, onConsentVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const submitFeedback = async () => {
    if (submitting) return;

    const cleanName = visitorName.trim();
    const cleanLocation = visitorLocation.trim();
    const cleanDescription = suggestions.trim();

    if (!cleanName || !cleanLocation || !cleanDescription) {
      setSubmitError('Please complete Your Name, Your Location, and Description & Suggestions.');
      return;
    }

    if (cleanName.length < 2 || cleanLocation.length < 2 || cleanDescription.length < 5) {
      setSubmitError('Please enter a valid name, location, and at least 5 characters of feedback.');
      return;
    }

    setSubmitError('');
    setSubmitting(true);

    try {
      const pagePath =
        typeof window !== 'undefined' && window.location?.pathname
          ? window.location.pathname
          : '/';

      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          visitorName: cleanName,
          visitorLocation: cleanLocation,
          userExperience,
          suggestions: cleanDescription,
          pagePath,
          website: honeypot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        accepted?: boolean;
        submissionId?: string;
        destination?: string;
        error?: string;
      };

      if (!response.ok || data?.accepted !== true) {
        setSubmitError(
          typeof data?.error === 'string' && data.error.trim()
            ? data.error
            : "We couldn't submit your feedback right now. Please try again in a moment."
        );
        return;
      }

      setSubmissionId(typeof data.submissionId === 'string' ? data.submissionId : null);
      setSubmitted(true);
      setVisitorName('');
      setVisitorLocation('');
      setSuggestions('');
      setHoneypot('');
      trackFeedbackSubmitted(userExperience, data.destination || 'feedback_api');
    } catch {
      setSubmitError("We couldn't submit your feedback right now. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitFeedback();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          setIsOpen(true);
          trackFeedbackOpened('floating_feedback');
        }}
        aria-label="Open visitor feedback form"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        data-testid="floating-feedback-button"
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 items-center gap-2 rounded-xl border border-indigo-400/50 bg-[#0d101b] dark:border-[#27d3f0]/40 dark:bg-[#0d101b] px-3.5 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_28px_rgba(13,16,27,0.45)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#27d3f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27d3f0] cursor-pointer ${
          consentBannerVisible ? 'hidden sm:inline-flex' : 'inline-flex'
        }`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#8b6cff] to-[#27d3f0] text-[#06070d]">
          <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline whitespace-nowrap">Feedback</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="feedback-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white dark:border-[#263154] dark:bg-[#0d101b] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-[#1c233a] px-5 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d]">
                  <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2
                    id="feedback-modal-title"
                    className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
                  >
                    Share Feedback &amp; Suggestions
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    Help us improve IT SUPPORT runbooks and learning guides
                  </p>
                </div>
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={handleClose}
                aria-label="Close feedback modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-500 hover:text-slate-950 dark:border-[#253052] dark:bg-[#131829] dark:text-slate-300 dark:hover:border-[#27d3f0] dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {submitted ? (
                <div className="py-6 text-center space-y-4">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                    Thank You for Your Feedback
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Thank you for helping us improve IT SUPPORT! Your feedback has been successfully received.
                  </p>
                  {submissionId && (
                    <p className="inline-block rounded-lg border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 text-xs font-mono text-emerald-800 dark:text-emerald-300">
                      Reference ID: {submissionId}
                    </p>
                  )}
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setSubmissionId(null);
                      }}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-white dark:hover:border-[#27d3f0] cursor-pointer"
                    >
                      Submit Another
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-semibold text-white dark:text-[#06070d] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" data-testid="feedback-modal-form">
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

                  <div>
                    <label
                      htmlFor="feedback-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Your Name <span className="text-rose-600 dark:text-amber-400">*</span>
                    </label>
                    <input
                      id="feedback-name"
                      name="visitorName"
                      type="text"
                      required
                      maxLength={120}
                      value={visitorName}
                      onChange={(e) => setVisitorName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#27d3f0]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="feedback-location"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Your Location <span className="text-rose-600 dark:text-amber-400">*</span>
                    </label>
                    <input
                      id="feedback-location"
                      name="visitorLocation"
                      type="text"
                      required
                      maxLength={160}
                      value={visitorLocation}
                      onChange={(e) => setVisitorLocation(e.target.value)}
                      placeholder="City and Country"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#27d3f0]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="feedback-experience"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Feedback Category
                    </label>
                    <select
                      id="feedback-experience"
                      name="userExperience"
                      value={userExperience}
                      onChange={(e) => setUserExperience(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:focus:border-[#27d3f0]"
                    >
                      {EXPERIENCE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="feedback-description"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Description &amp; Suggestions <span className="text-rose-600 dark:text-amber-400">*</span>
                    </label>
                    <textarea
                      id="feedback-description"
                      name="suggestions"
                      required
                      rows={4}
                      maxLength={3000}
                      value={suggestions}
                      onChange={(e) => setSuggestions(e.target.value)}
                      placeholder="Share your feedback, issue details, or suggestions..."
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#27d3f0]"
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-500/30 bg-rose-50 dark:border-amber-500/30 dark:bg-amber-500/10 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <p className="text-xs font-medium text-rose-700 dark:text-amber-300">
                        {submitError}
                      </p>
                      <button
                        type="button"
                        onClick={() => void submitFeedback()}
                        disabled={submitting}
                        className="inline-flex items-center gap-1 self-start sm:self-center shrink-0 rounded-md border border-rose-500/40 dark:border-amber-400/40 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:text-amber-200 hover:bg-rose-100 dark:hover:bg-amber-500/20 cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Retry</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-3 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>{submitting ? 'Submitting...' : 'Submit Feedback'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
