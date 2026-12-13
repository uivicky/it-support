import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  KeyRound,
  Network,
  RotateCcw,
  ShieldCheck,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  analyzePasswordEducation,
  ChecklistStepStatus,
  diagnoseNetworkChecklist,
  NETWORK_CHECKLIST_STEPS,
} from '../utils/itToolsEngine';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { CopyButton } from '../components/CopyButton';
import { trackToolUsed } from '../utils/analytics';
import {
  buildWebApplicationSchema,
  CANONICAL_SITE_ORIGIN,
  usePageSEO,
} from '../utils/seo';

type HubPanel = 'checklist' | 'password';

const TOOL_DIRECTORY_CARDS = [
  {
    id: 'ip-subnet',
    title: 'IP Address & Subnet Calculator',
    meta: 'IPv4 · CIDR /0–/32 · Binary Bits',
    desc: 'Inspect 32-bit network vs. host boundaries, wildcard masks, broadcast addresses, usable IP ranges, and APIPA blocks.',
    to: '/networking-tools?tab=calculators',
    cta: 'Open Subnet Calculator',
    icon: Calculator,
  },
  {
    id: 'dns-learning',
    title: 'DNS Learning & Resolver Simulator',
    meta: 'A · MX · TXT · SRV · NXDOMAIN',
    desc: 'Walk step-by-step through Client Cache -> Recursive -> Root/TLD -> Authoritative lookups and generate live dig/PowerShell queries.',
    to: '/networking-tools?tab=dns',
    cta: 'Open DNS Learning Tool',
    icon: Globe,
  },
  {
    id: 'commands-ref',
    title: 'Windows & Linux CLI Trainer',
    meta: 'CMD · PowerShell · AD · Linux',
    desc: 'Search verified troubleshooting commands and run non-destructive CLI diagnostics inside a safe browser terminal sandbox.',
    to: '/commands',
    cta: 'Open Commands Library',
    icon: Terminal,
  },
  {
    id: 'interview-prep',
    title: 'IT Interview Practice & Quiz',
    meta: 'L1–SysAdmin · Timed Drills',
    desc: 'Review structured real-world answers for Helpdesk, Networking, Active Directory, M365, and Linux interviews or test with quizzes.',
    to: '/interview-questions',
    cta: 'Practice Interview Q&A',
    icon: HelpCircle,
  },
];

export const ToolsHubPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTool = searchParams.get('tool') === 'password' ? 'password' : 'checklist';
  const [activePanel, setActivePanel] = useState<HubPanel>(initialTool);

  // Interactive Network Checklist state
  const [checklistStatuses, setChecklistStatuses] = useState<Record<string, ChecklistStepStatus>>({});
  const checklistSummary = useMemo(
    () => diagnoseNetworkChecklist(checklistStatuses),
    [checklistStatuses]
  );

  // Password Educational Analyzer state (strictly local memory, never persisted or logged)
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const passwordAnalysis = useMemo(
    () => analyzePasswordEducation(passwordInput),
    [passwordInput]
  );

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Free IT Tools Hub', item: '/tools' },
  ];

  usePageSEO({
    title: 'Free IT Tools Hub — Network Checklist, Subnet, DNS & Password Lab',
    description:
      'Use 7 free client-side IT tools: Interactive Network Troubleshooting Checklist, IPv4 Subnet Calculator, DNS Simulator, Windows Commands, and Password Strength Lab.',
    canonicalPath: '/tools',
    breadcrumbs,
    jsonLd: buildWebApplicationSchema({
      name: 'IT SUPPORT Free Interactive IT Engineering Tools Hub',
      description:
        'Browser-local IT toolkit featuring an OSI Network Troubleshooting Checklist, Educational Password Strength Checker, IPv4 Subnet Calculator, DNS Lookup Simulator, CLI Trainer, and Interview Practice.',
      url: `${CANONICAL_SITE_ORIGIN}/tools`,
      applicationCategory: 'UtilitiesApplication',
    }),
  });

  const switchPanel = (panel: HubPanel) => {
    setActivePanel(panel);
    setSearchParams(panel === 'password' ? { tool: 'password' } : {}, { replace: true });
    trackToolUsed('tools_hub', `switch_${panel}`, 'tools');
  };

  const setStepStatus = (stepId: string, nextStatus: ChecklistStepStatus) => {
    setChecklistStatuses((prev) => ({
      ...prev,
      [stepId]: prev[stepId] === nextStatus ? 'pending' : nextStatus,
    }));
    trackToolUsed('network_checklist', `${stepId}_${nextStatus}`, 'networking');
  };

  const tierTone =
    passwordAnalysis.tier === 'Very Strong' || passwordAnalysis.tier === 'Strong'
      ? 'text-emerald-700 dark:text-emerald-400'
      : passwordAnalysis.tier === 'Fair'
      ? 'text-sky-700 dark:text-[#27d3f0]'
      : passwordAnalysis.tier === 'Empty'
      ? 'text-slate-500 dark:text-slate-400'
      : 'text-amber-700 dark:text-amber-400';

  const meterColor =
    passwordAnalysis.tier === 'Very Strong' || passwordAnalysis.tier === 'Strong'
      ? 'from-emerald-500 to-sky-500'
      : passwordAnalysis.tier === 'Fair'
      ? 'from-sky-500 to-indigo-500'
      : 'from-rose-500 to-amber-500';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Hub Header */}
      <header className="border-b border-slate-200 dark:border-[#181e31] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            100% Client-Side · Zero Login · Privacy-First Engineer Toolkit
          </p>
          <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            Free Interactive IT Tools Hub
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Isolate network outages layer by layer, practice NIST-aligned password entropy diagnostics locally in your browser, calculate IPv4 CIDR subnets, trace DNS lookups, and drill CLI commands.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/skill-assessment"
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-sky-800 hover:border-sky-600 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0] whitespace-nowrap"
          >
            <span>IT Skill Assessment</span>
          </Link>
          <Link
            to="/resume-builder"
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-300 bg-indigo-50 px-3.5 py-2 text-xs sm:text-sm font-semibold text-indigo-800 hover:border-indigo-500 dark:border-[#8b6cff]/40 dark:bg-[#15122b] dark:text-[#e9ebf7] whitespace-nowrap"
          >
            <span>ATS Resume Builder</span>
          </Link>
          <Link
            to="/issues"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#263154] dark:bg-[#151827] dark:text-white dark:hover:border-[#27d3f0] whitespace-nowrap"
          >
            <span>Browse 325+ Runbooks</span>
            <ArrowRight className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
          </Link>
        </div>
      </header>

      {/* Primary In-Hub Interactive Diagnostics Switcher */}
      <section className="space-y-6">
        <div
          role="tablist"
          aria-label="In-page diagnostic utilities"
          className="flex flex-wrap items-center gap-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activePanel === 'checklist'}
            onClick={() => switchPanel('checklist')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activePanel === 'checklist'
                ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-300'
            }`}
          >
            <Network className="h-4 w-4 shrink-0" />
            <span>Network Troubleshooting Checklist (OSI L1–L7)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activePanel === 'password'}
            onClick={() => switchPanel('password')}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              activePanel === 'password'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-[#8b6cff] dark:bg-[#8b6cff]/15 dark:text-[#e9ebf7]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-sky-500 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-300'
            }`}
          >
            <KeyRound className="h-4 w-4 shrink-0" />
            <span>Password Strength Educational Checker</span>
          </button>
        </div>

        {/* PANEL 1: INTERACTIVE OSI LAYER 1-7 NETWORK TROUBLESHOOTING CHECKLIST */}
        {activePanel === 'checklist' && (
          <div className="space-y-6">
            {/* Live Diagnosis Banner */}
            <div
              className={`rounded-2xl border p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 ${
                checklistSummary.lowestFailedStep
                  ? 'border-amber-400/60 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10'
                  : checklistSummary.passedCount === NETWORK_CHECKLIST_STEPS.length
                  ? 'border-emerald-500/50 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                  : 'border-slate-200 bg-white dark:border-[#212b4a] dark:bg-[#0d101b]'
              }`}
            >
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold tabular-nums text-sky-700 dark:text-[#27d3f0]">
                  <span>
                    Verified {checklistSummary.completedCount}/{NETWORK_CHECKLIST_STEPS.length} Layers
                  </span>
                  <span>·</span>
                  <span className="text-emerald-700 dark:text-emerald-400">
                    {checklistSummary.passedCount} Passed
                  </span>
                  <span>·</span>
                  <span className="text-rose-700 dark:text-rose-400">
                    {checklistSummary.failedCount} Failed
                  </span>
                </div>
                <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {checklistSummary.lowestFailedStep
                    ? `Isolated Bottleneck: ${checklistSummary.lowestFailedStep.title}`
                    : checklistSummary.passedCount === NETWORK_CHECKLIST_STEPS.length
                    ? 'End-to-End Network Path Verified Healthy'
                    : 'Bottom-Up Network Fault Isolator'}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {checklistSummary.lowestFailedStep
                    ? `${checklistSummary.lowestFailedStep.failDiagnosis} Recommended fix: ${checklistSummary.lowestFailedStep.fixSummary}`
                    : checklistSummary.statusMessage}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {checklistSummary.lowestFailedStep && (
                  <Link
                    to={`/issues/${checklistSummary.lowestFailedStep.relatedIssueSlug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap"
                  >
                    <span>{checklistSummary.lowestFailedStep.relatedIssueLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {checklistSummary.completedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setChecklistStatuses({})}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-indigo-500 dark:border-[#263154] dark:bg-[#090c16] dark:text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Checklist</span>
                  </button>
                )}
              </div>
            </div>

            {/* 7 Ordered Check Cards */}
            <div className="space-y-3.5">
              {NETWORK_CHECKLIST_STEPS.map((step, idx) => {
                const status = checklistStatuses[step.id] || 'pending';
                const isLowestFailure = checklistSummary.lowestFailedStep?.id === step.id;
                return (
                  <article
                    key={step.id}
                    className={`rounded-xl border p-5 transition-colors ${
                      status === 'fail'
                        ? isLowestFailure
                          ? 'border-amber-500 bg-amber-50/40 dark:border-amber-400/70 dark:bg-amber-500/10'
                          : 'border-rose-400/60 bg-rose-50/30 dark:border-rose-500/40 dark:bg-rose-500/5'
                        : status === 'pass'
                        ? 'border-emerald-500/50 bg-emerald-50/30 dark:border-emerald-500/35 dark:bg-emerald-500/5'
                        : 'border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b]'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                            STEP 0{idx + 1}
                          </span>
                          <span>·</span>
                          <span className="font-semibold text-indigo-700 dark:text-[#8b6cff]">
                            {step.osiLayer}
                          </span>
                        </div>
                        <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          {step.checkQuestion}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                          <div className="rounded-lg border border-slate-800 dark:border-[#1b233d] bg-slate-900 dark:bg-[#070911] px-3 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="block text-[10px] uppercase text-slate-400">
                                Windows CLI Check
                              </span>
                              <code className="block truncate font-mono text-xs text-[#27d3f0]">
                                {step.commandWindows}
                              </code>
                            </div>
                            <CopyButton text={step.commandWindows} label="Copy" />
                          </div>

                          <div className="rounded-lg border border-slate-800 dark:border-[#1b233d] bg-slate-900 dark:bg-[#070911] px-3 py-2 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <span className="block text-[10px] uppercase text-slate-400">
                                Linux / macOS CLI Check
                              </span>
                              <code className="block truncate font-mono text-xs text-slate-100">
                                {step.commandLinux}
                              </code>
                            </div>
                            <CopyButton text={step.commandLinux} label="Copy" />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setStepStatus(step.id, 'pass')}
                            aria-pressed={status === 'pass'}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              status === 'pass'
                                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-emerald-500 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Pass</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setStepStatus(step.id, 'fail')}
                            aria-pressed={status === 'fail'}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                              status === 'fail'
                                ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-300'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-rose-500 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-300'
                            }`}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Fail</span>
                          </button>
                        </div>

                        <Link
                          to={`/issues/${step.relatedIssueSlug}`}
                          className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
                        >
                          {step.relatedIssueLabel} →
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* PANEL 2: 100% LOCAL PASSWORD STRENGTH EDUCATIONAL CHECKER */}
        {activePanel === 'password' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10 p-3.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" />
                <div className="text-xs leading-relaxed text-emerald-950 dark:text-emerald-100">
                  <strong className="block text-emerald-800 dark:text-emerald-300">
                    100% Local Browser Evaluation — Never Sent or Logged
                  </strong>
                  Do not enter real production credentials anywhere online. Use this lab with sample patterns or synthetic passphrases—all entropy calculations run locally inside JavaScript memory and are never transmitted or stored.
                </div>
              </div>

              <div>
                <label
                  htmlFor="educational-password-input"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Enter Sample Pattern or Test Passphrase
                </label>
                <div className="relative">
                  <input
                    id="educational-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Try typing e.g. 'Summer2026!' vs 'correct-horse-staple-lamp'"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 pl-3.5 pr-20 py-3 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#070911] dark:text-white dark:focus:border-[#27d3f0]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide sample input' : 'Show sample input'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-500 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-slate-300 cursor-pointer inline-flex items-center gap-1"
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
              </div>

              {/* Educational Example Presets */}
              <div className="space-y-2 pt-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Load educational comparison examples (synthetic only):
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Weak Default (Admin123)', value: 'Admin123', action: 'demo_weak' },
                    { label: 'Predictable Year (Winter2026!)', value: 'Winter2026!', action: 'demo_year' },
                    {
                      label: '4-Word Passphrase',
                      value: 'copper-lantern-orbit-94',
                      action: 'demo_passphrase',
                    },
                  ].map((demo) => (
                    <button
                      key={demo.action}
                      type="button"
                      onClick={() => {
                        setPasswordInput(demo.value);
                        setShowPassword(true);
                        trackToolUsed('password_checker', demo.action, 'cybersecurity');
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-500 dark:border-[#242c46] dark:bg-[#090c17] dark:text-slate-300 dark:hover:border-[#8b6cff] cursor-pointer"
                    >
                      {demo.label}
                    </button>
                  ))}
                  {passwordInput && (
                    <button
                      type="button"
                      onClick={() => setPasswordInput('')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-400 dark:border-[#242c46] dark:bg-[#090c17] dark:text-slate-400 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Character Class Checklist */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-200 dark:border-[#181e31]">
                {[
                  { label: 'Lowercase a-z', active: passwordAnalysis.hasLower },
                  { label: 'Uppercase A-Z', active: passwordAnalysis.hasUpper },
                  { label: 'Digits 0-9', active: passwordAnalysis.hasDigits },
                  { label: 'Symbols / Space', active: passwordAnalysis.hasSymbols || passwordAnalysis.hasSpaces },
                ].map((cls) => (
                  <div
                    key={cls.label}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium flex items-center gap-1.5 ${
                      cls.active
                        ? 'border-emerald-500/50 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300'
                        : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-[#1b2238] dark:bg-[#080a12] dark:text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{cls.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Right Metrics & NIST Educational Feedback */}
            <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#181e31] pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Educational Entropy Assessment
                  </span>
                  <h2 className={`font-['Sora',sans-serif] text-2xl font-bold ${tierTone}`}>
                    {passwordAnalysis.tier}
                    {passwordAnalysis.isPassphraseLike ? ' (Passphrase Pattern)' : ''}
                  </h2>
                </div>
                <span className="font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                  {passwordAnalysis.effectiveEntropyBits} bits · {passwordAnalysis.length} chars
                </span>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#161c30]">
                <div
                  className={`h-full bg-gradient-to-r ${meterColor} transition-all duration-200`}
                  style={{ width: `${Math.max(passwordAnalysis.scorePercent, 3)}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-3.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Character Pool</span>
                  <p className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white tabular-nums">
                    {passwordAnalysis.poolSize} symbols
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-3.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Raw vs Effective</span>
                  <p className="mt-1 font-mono text-base font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                    {passwordAnalysis.rawEntropyBits} → {passwordAnalysis.effectiveEntropyBits} b
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-3.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400">Offline Brute-Force*</span>
                  <p className="mt-1 font-mono text-sm font-bold text-indigo-700 dark:text-[#8b6cff]">
                    {passwordAnalysis.estimatedOfflineCrackTime}
                  </p>
                </div>
              </div>

              {passwordAnalysis.warnings.length > 0 && (
                <div className="rounded-xl border border-amber-400/50 bg-amber-50 dark:border-amber-500/35 dark:bg-amber-500/10 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Detected Weaknesses</span>
                  </p>
                  <ul className="space-y-1 text-xs text-amber-900/90 dark:text-amber-100/90">
                    {passwordAnalysis.warnings.map((w, idx) => (
                      <li key={idx}>• {w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  NIST SP 800-63B &amp; Enterprise Security Guidance
                </h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {passwordAnalysis.recommendations.map((rec, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="font-mono text-sky-700 dark:text-[#27d3f0]">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}
      </section>

      {/* Complete 7-Tool Directory (Deep Links Without Duplicate Static Guides) */}
      <section className="space-y-5 pt-4 border-t border-slate-200 dark:border-[#181e31]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
              All 7 Interactive IT Support Utilities
            </p>
            <h2 className="mt-1 font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Connected Calculators, Simulators &amp; Trainers
            </h2>
          </div>
          <Link
            to="/simulator"
            className="text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
          >
            Try Real-World Helpdesk Ticket Simulator →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TOOL_DIRECTORY_CARDS.map((tool) => {
            const Icon = tool.icon;
            return (
              <article
                key={tool.id}
                className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-5 flex flex-col justify-between space-y-4 hover:border-sky-600 dark:hover:border-[#27d3f0] transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-sky-700 dark:border-[#242c46] dark:bg-[#080a12] dark:text-[#27d3f0]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="font-mono text-[11px] font-semibold text-indigo-700 dark:text-[#8b6cff]">
                    {tool.meta}
                  </p>
                  <h3 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                    {tool.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tool.desc}
                  </p>
                </div>

                <Link
                  to={tool.to}
                  onClick={() => trackToolUsed(tool.id, 'launch_from_hub', 'tools')}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                >
                  <span>{tool.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
