import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  FileText,
  Layers,
  Loader2,
  Mail,
  MessageSquareHeart,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ALL_ISSUES } from '../data/issuesIndex';
import {
  AboutDeveloperSection,
  openFeedbackModal,
  WhatsAppContactButton,
  WhatsAppIcon,
} from '../components/DeveloperBranding';
import { openConsentSettings } from '../components/ConsentBanner';
import { DEVELOPER_BRANDING } from '../utils/developerBranding';
import { getConfiguredContactEmail } from '../utils/siteConfig';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { usePageSEO } from '../utils/seo';

export const AboutPage: React.FC = () => {
  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'About IT SUPPORT', item: '/about' },
  ];

  usePageSEO({
    title: 'About IT SUPPORT & Editorial Verification Policy',
    description:
      'Learn how IT SUPPORT empowers Helpdesk Engineers, Network Admins, and SysAdmins with transparent, open troubleshooting runbooks and editorial quality standards.',
    canonicalPath: '/about',
    breadcrumbs,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <BreadcrumbNav items={breadcrumbs} />

      <header className="border-b border-slate-200 dark:border-[#181e31] pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
          About Our Platform
        </p>
        <h1 className="mt-2 font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          IT SUPPORT — Open Engineering Runbooks for Real-World Ticket Resolution
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300">
          IT SUPPORT is an open, public-access technical runbook platform created to help L1/L2 Helpdesk Technicians, Desktop Support Engineers, Network Administrators, and Linux/Cloud SysAdmins diagnose real incidents clearly without login walls or paywalls.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 shadow-xs dark:shadow-none">
          <ShieldCheck className="h-6 w-6 text-sky-600 dark:text-[#27d3f0]" />
          <h2 className="mt-4 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            100% Open Public Access
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Zero accounts and zero paywalls across all {ALL_ISSUES.length} troubleshooting runbooks, 25 beginner lessons, CLI practice commands, and IPv4 subnetting calculators.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 shadow-xs dark:shadow-none">
          <Layers className="h-6 w-6 text-indigo-600 dark:text-[#8b6cff]" />
          <h2 className="mt-4 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            Structured Diagnostic Flow
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Every runbook follows a consistent diagnostic layout: Symptoms, Root Causes, Sequential Steps, Copyable Commands, Safety Warnings, Expected Results, and Prevention.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 shadow-xs dark:shadow-none">
          <Sparkles className="h-6 w-6 text-sky-600 dark:text-[#27d3f0]" />
          <h2 className="mt-4 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            Non-Destructive AI Triage
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            When configured, IT SUPPORT AI routes queries through a rate-limited server endpoint to Google Gemini with strict instructions to prioritize read-only verification before changes.
          </p>
        </div>
      </section>

      {/* Editorial & Technical Verification Policy */}
      <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#232b45] dark:bg-[#0d101b] p-7 sm:p-8 space-y-6 shadow-xs dark:shadow-none">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
          <BookOpenCheck className="h-4 w-4" />
          <span>Editorial Standards &amp; Technical Verification Policy</span>
        </div>
        <h2 className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
          How Runbooks Are Authored, Reviewed &amp; Corrected
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Operational IT troubleshooting involves privileged commands where unclear guidance can cause downtime or data loss. Every article on IT SUPPORT follows explicit editorial guardrails:
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              1. Read-Only Isolation Before Modification
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Runbooks begin with non-destructive inspection checks (<code className="font-mono text-xs">ipconfig</code>, <code className="font-mono text-xs">Get-WinEvent</code>, <code className="font-mono text-xs">journalctl</code>, <code className="font-mono text-xs">df -i</code>) and attach explicit warnings before elevated or service-restarting commands.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              2. Authoritative Vendor Cross-Checking
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Command syntax, error codes, and architectural explanations are cross-checked against official documentation from Microsoft Learn, Cisco, Ubuntu, Red Hat, and IANA standards.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              3. Transparent Ownership &amp; Sustainability
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              IT SUPPORT is independently built and maintained by {DEVELOPER_BRANDING.fullCreditName}. Core guides remain free to read, supported sustainably without deceptive popups or gated downloads.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-5">
            <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
              4. Rapid OS Update &amp; Community Corrections
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Operating system patches change commands and GUI paths over time. Engineers can flag outdated commands or report new error regressions through our Feedback drawer or Contact page.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d]"
          >
            <span>Report a Technical Correction</span>
          </Link>
          <button
            type="button"
            onClick={openFeedbackModal}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-white dark:hover:border-[#27d3f0] cursor-pointer"
          >
            <MessageSquareHeart className="h-4 w-4 text-sky-600 dark:text-[#27d3f0]" />
            <span>Open Quick Feedback</span>
          </button>
        </div>
      </section>

      {/* About the Developer Section */}
      <AboutDeveloperSection className="" />
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Suggest a New IT Issue / Fix');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [contactConfigured, setContactConfigured] = useState<boolean | null>(null);

  const configuredEmail = getConfiguredContactEmail();

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Contact Us', item: '/contact' },
  ];

  usePageSEO({
    title: 'Contact Us & Submit an IT Runbook',
    description:
      'Submit a real-world IT troubleshooting correction, suggest a new runbook topic, or reach the maintainer directly via verified contact channels.',
    canonicalPath: '/contact',
    breadcrumbs,
  });

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setContactConfigured(Boolean(data && data.contactConfigured));
      })
      .catch(() => {
        if (active) setContactConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactConfigured || submitting) return;

    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and technical message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
          website,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          data.error ||
            'Your message could not be delivered right now. Please try the Feedback modal or direct WhatsApp link.'
        );
        return;
      }
      setSubmitted(true);
    } catch {
      setError(
        'Network error while reaching /api/contact. Please use the Feedback modal or direct WhatsApp option.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
      <BreadcrumbNav items={breadcrumbs} />

      <header className="border-b border-slate-200 dark:border-[#181e31] pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
          Community &amp; Editorial Desk
        </p>
        <h1 className="mt-2 font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Contact Us &amp; Report Corrections
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Spotted an outdated command syntax, OS update regression, or broken link? Let us know using our live channels below.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-7 rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 shadow-xs dark:shadow-none">
          {contactConfigured === null ? (
            <div className="py-10 flex items-center justify-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-sky-600 dark:text-[#27d3f0]" />
              <span>Checking contact delivery configuration...</span>
            </div>
          ) : !contactConfigured ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-amber-400/50 bg-amber-50 dark:border-amber-500/35 dark:bg-amber-500/10 p-4">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-['Sora',sans-serif] text-sm font-bold text-amber-900 dark:text-amber-200">
                    Direct Web Form Inbox Pending Server Webhook Setup
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-900/85 dark:text-amber-100/85 leading-relaxed">
                    To avoid silently discarding visitor messages, this web form only activates when a server-side <code className="font-mono text-xs">CONTACT_WEBHOOK_URL</code> is configured. Reach us immediately through any verified live option below.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-1">
                <button
                  type="button"
                  onClick={openFeedbackModal}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-3 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <MessageSquareHeart className="h-4 w-4" />
                  <span>Open Visitor Feedback Form</span>
                </button>

                <WhatsAppContactButton className="w-full" location="contact_page" />

                {configuredEmail && (
                  <a
                    href={`mailto:${configuredEmail}?subject=${encodeURIComponent('IT SUPPORT Editorial / Runbook Feedback')}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white dark:hover:border-[#27d3f0]"
                  >
                    <Mail className="h-4 w-4 text-sky-600 dark:text-[#27d3f0]" />
                    <span>Email {configuredEmail}</span>
                  </a>
                )}
              </div>
            </div>
          ) : submitted ? (
            <div className="py-8 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                Message Delivered
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Thank you, {name}. Your message regarding <strong>{topic}</strong> has been forwarded to our editorial inbox.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                }}
                className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-white dark:hover:border-[#27d3f0] cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave this field blank</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Your Name or Role
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera — Network Engineer"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#8b6cff]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#8b6cff]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:focus:border-[#8b6cff]"
                >
                  <option>Suggest a New IT Issue / Fix</option>
                  <option>Report Command / OS Update Correction</option>
                  <option>General Feedback</option>
                  <option>Privacy or Content Inquiry</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Details (Include OS version, error code, or steps if reporting a fix)
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe the issue, command revision, or editorial note..."
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#8b6cff]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-amber-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d] cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="md:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#243254] dark:bg-[#0d101b] p-5 space-y-4 shadow-xs dark:shadow-none">
            <div className="flex items-center gap-2.5 text-emerald-700 dark:text-[#25D366]">
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                {DEVELOPER_BRANDING.creditHeading}
              </span>
            </div>
            <div>
              <h2 className="font-['Sora',sans-serif] text-lg font-bold bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] bg-clip-text text-transparent">
                {DEVELOPER_BRANDING.fullCreditName}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                {DEVELOPER_BRANDING.role}
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Reach out directly to {DEVELOPER_BRANDING.name} ({DEVELOPER_BRANDING.brandName}) on WhatsApp for website design, full-stack web development, or platform inquiries.
              </p>
            </div>
            <WhatsAppContactButton compact className="w-full" />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-5 shadow-xs dark:shadow-none">
            <Mail className="h-5 w-5 text-sky-600 dark:text-[#27d3f0]" />
            <h2 className="mt-3 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
              Self-Service Troubleshooting
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Need immediate troubleshooting help right now? Use{' '}
              <Link to="/ai-assistant" className="text-sky-700 dark:text-[#27d3f0] hover:underline">
                IT SUPPORT AI
              </Link>{' '}
              or search our{' '}
              <Link to="/issues" className="text-sky-700 dark:text-[#27d3f0] hover:underline">
                325+ IT Runbooks
              </Link>{' '}
              for step-by-step commands.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-5 shadow-xs dark:shadow-none">
            <FileText className="h-5 w-5 text-indigo-600 dark:text-[#8b6cff]" />
            <h2 className="mt-3 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
              Security &amp; Sanitization Reminder
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              When sharing sample logs or error outputs, always redact private customer domains, public static IPs, tenant GUIDs, and credentials.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  const configuredEmail = getConfiguredContactEmail();
  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Privacy Policy', item: '/privacy-policy' },
  ];

  usePageSEO({
    title: 'Privacy Policy — Cookies, Analytics, AdSense & Local Data',
    description:
      'Complete Privacy Policy for IT SUPPORT detailing local browser storage, Google Analytics 4, Google Tag Manager, Consent Mode v2, Google AdSense cookies, and AI prompt handling.',
    canonicalPath: '/privacy-policy',
    breadcrumbs,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <BreadcrumbNav items={breadcrumbs} />

      <header className="border-b border-slate-200 dark:border-[#181e31] pb-6 space-y-3">
        <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Effective Date: December 10, 2026 · Last Updated: December 13, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            1. Zero User Accounts &amp; Public Access Model
          </h2>
          <p>
            IT SUPPORT operates as a public technical reference website. We do not require user accounts, passwords, or OAuth sign-ins to read any of our {ALL_ISSUES.length} troubleshooting runbooks, beginner lessons, career roadmaps, networking calculators, or simulator scenarios.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            2. Local Browser Storage (Essential Functional State)
          </h2>
          <p>
            To remember your UI preferences without a user account, this site stores non-identifying settings locally inside your browser&apos;s <code className="font-mono text-xs text-sky-700 dark:text-[#27d3f0]">localStorage</code> under specific keys:
          </p>
          <ul className="list-disc pl-6 space-y-1 text-sm">
            <li>
              <code className="font-mono text-xs">itsupport_theme_v1</code> — Dark or Light visual theme choice.
            </li>
            <li>
              <code className="font-mono text-xs">itsupport_progress_v1</code> — Completed lessons, quizzes, XP points, streak dates, and bookmarked runbook IDs.
            </li>
            <li>
              <code className="font-mono text-xs">itsupport_consent_v1</code> — Your Analytics and Advertising cookie consent selection.
            </li>
            <li>
              <code className="font-mono text-xs">itsupport_learning_track_v1</code> — Your preferred study track focus when selected locally.
            </li>
          </ul>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            You can clear these keys anytime via your browser settings or Profile page.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            3. Google Tag Manager, Analytics &amp; Consent Mode v2
          </h2>
          <p>
            IT SUPPORT uses Google Tag Manager (<code className="font-mono text-xs">GTM-N8XQFGK3</code>) and supports Google Analytics 4 measurement to understand aggregate page readership and navigation flows. We implement Google Consent Mode v2: for visitors in the European Economic Area (EEA), the United Kingdom, and Switzerland, analytics and advertising storage (<code className="font-mono text-xs">ad_storage</code>, <code className="font-mono text-xs">ad_user_data</code>, <code className="font-mono text-xs">ad_personalization</code>, <code className="font-mono text-xs">analytics_storage</code>) default to <strong>denied</strong> until you choose to enable them.
          </p>
          <p>
            Our custom event pipeline automatically honors browser <strong>Do Not Track (DNT)</strong> signals (<code className="font-mono text-xs">navigator.doNotTrack === &apos;1&apos;</code>), strips search query strings from tracked page paths, and redacts email addresses or phone numbers before dispatching client events.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={openConsentSettings}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-600/40 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-[#27d3f0]/40 dark:bg-[#27d3f0]/10 dark:text-[#27d3f0] dark:hover:bg-[#27d3f0]/20 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Manage Cookie &amp; Privacy Preferences</span>
            </button>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            4. Google AdSense &amp; Third-Party Advertising Cookies
          </h2>
          <p>
            To keep our IT educational platform free, IT SUPPORT intends to participate in Google AdSense. When enabled, Google and third-party ad vendors may use cookies (including the DoubleClick cookie) to serve ads based on a visitor&apos;s prior visits to this website or other websites, subject to your regional consent settings.
          </p>
          <p>
            You may opt out of personalized advertising at any time by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 dark:text-[#27d3f0] underline"
            >
              Google Ads Settings
            </a>{' '}
            or the{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-700 dark:text-[#27d3f0] underline"
            >
              Digital Advertising Alliance opt-out portal
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            5. IT SUPPORT AI Processing &amp; Security Hygiene
          </h2>
          <p>
            Questions submitted to IT SUPPORT AI are sent over HTTPS to our server endpoint (<code className="font-mono text-xs">/api/ai/troubleshoot</code>) and processed via the Google Gemini API strictly to generate troubleshooting responses. Never include passwords, API tokens, private keys, or sensitive customer PII in prompts. Ephemeral in-memory IP counters are kept only temporarily on the server to enforce per-minute rate limits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            6. Visitor Feedback, Newsletter &amp; External Links
          </h2>
          <p>
            When you voluntarily submit the Visitor Feedback Form (<code className="font-mono text-xs">/api/feedback</code>) or subscribe to email updates (<code className="font-mono text-xs">/api/newsletter</code>), only the fields you enter (such as your name, city/country, suggestions, or newsletter email address) are processed over HTTPS to our configured Google Sheets storage, Resend transactional email service, or secure webhook destination solely to review feedback or deliver IT runbook digests.
          </p>
          <p>
            Every newsletter email and endpoint response supports instant one-click or self-service unsubscribe without creating a site account. IT SUPPORT also links to external sites including official Microsoft, Cisco, Ubuntu, and Red Hat documentation, YouTube tutorial searches, and direct WhatsApp links (<code className="font-mono text-xs">wa.me</code>), which are governed by each destination platform&apos;s own privacy policy.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            7. Contact for Privacy Inquiries
          </h2>
          <p>
            For questions about this policy or data handling, reach out via our{' '}
            <Link to="/contact" className="text-sky-700 dark:text-[#27d3f0] underline">
              Contact page
            </Link>
            , open the{' '}
            <button
              type="button"
              onClick={openFeedbackModal}
              className="text-sky-700 dark:text-[#27d3f0] underline cursor-pointer font-medium"
            >
              Visitor Feedback Form
            </button>
            {configuredEmail ? (
              <>
                , or email{' '}
                <a
                  href={`mailto:${configuredEmail}`}
                  className="text-sky-700 dark:text-[#27d3f0] underline"
                >
                  {configuredEmail}
                </a>
              </>
            ) : null}
            .
          </p>
        </section>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Terms & Conditions', item: '/terms' },
  ];

  usePageSEO({
    title: 'Terms & Conditions — Safe IT Troubleshooting Disclaimer',
    description:
      'Terms and Conditions for using IT SUPPORT runbooks, administrative CLI commands, networking calculators, and IT SUPPORT AI.',
    canonicalPath: '/terms',
    breadcrumbs,
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <BreadcrumbNav items={breadcrumbs} />

      <header className="border-b border-slate-200 dark:border-[#181e31] pb-6">
        <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Effective Date: December 10, 2026 · Last Updated: December 13, 2026
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            1. Administrative Command &amp; Production Change Responsibility
          </h2>
          <p>
            Commands and troubleshooting guides published on IT SUPPORT (including Windows CMD, PowerShell, Registry modifications, Active Directory operations, Linux root commands, and firewall/cloud settings) are provided for educational and technical reference. Always confirm valid backups, read included Safety Warnings, follow your organization&apos;s Change Management rules, and test in a non-production environment first.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            2. AI Diagnostic &amp; Reference Accuracy Disclaimer
          </h2>
          <p>
            Automated diagnostic suggestions generated by IT SUPPORT AI are probabilistic educational aids. You are solely responsible for reviewing and validating any command parameters, hostnames, paths, or permissions before running them on live systems.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            3. No Warranty
          </h2>
          <p>
            All content, calculators, and interactive simulators are provided &ldquo;AS IS&rdquo; without warranties of merchantability or fitness for a particular production environment. IT SUPPORT and its maintainer shall not be liable for service interruptions, data loss, or configuration drift resulting from command execution.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
            4. Acceptable Use &amp; Third-Party References
          </h2>
          <p>
            Automated scraping attacks, spam submissions, or attempts to bypass server rate limits on <code className="font-mono text-xs text-sky-700 dark:text-[#27d3f0]">/api/ai/troubleshoot</code>, <code className="font-mono text-xs text-sky-700 dark:text-[#27d3f0]">/api/feedback</code>, <code className="font-mono text-xs text-sky-700 dark:text-[#27d3f0]">/api/newsletter</code>, or <code className="font-mono text-xs text-sky-700 dark:text-[#27d3f0]">/api/contact</code> are prohibited. Trademarks and external documentation links belong to their respective platform vendors.
          </p>
        </section>
      </div>
    </div>
  );
};
