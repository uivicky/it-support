import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Headphones,
  RotateCcw,
  Terminal,
  User,
  XCircle,
} from 'lucide-react';
import { SIMULATOR_SCENARIOS, SimulatorScenario } from '../data/simulatorData';
import { ADVANCED_LAB_MODULES } from '../data/advancedLabsData';
import { AdvancedLabWorkbench } from '../components/AdvancedLabWorkbench';
import { CopyButton } from '../components/CopyButton';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { useLearningProgress } from '../hooks/useLearningProgress';
import { trackSimulationCompleted, trackSimulationStarted } from '../utils/analytics';
import {
  buildWebApplicationSchema,
  CANONICAL_SITE_ORIGIN,
  usePageSEO,
} from '../utils/seo';

type DiffFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

export const SimulatorPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { progress, solveScenario, completeAdvancedLab, badgeCatalog } = useLearningProgress();

  const urlMode = searchParams.get('mode');
  const urlLab = searchParams.get('lab');
  const initialMode: 'tickets' | 'labs' =
    urlMode === 'labs' || Boolean(urlLab) ? 'labs' : 'tickets';
  const [activeMode, setActiveMode] = useState<'tickets' | 'labs'>(initialMode);

  const [selectedLabId, setSelectedLabId] = useState<string>(() =>
    urlLab && ADVANCED_LAB_MODULES.some((m) => m.id === urlLab)
      ? urlLab
      : ADVANCED_LAB_MODULES[0].id
  );

  const initialTicket = searchParams.get('ticket') || SIMULATOR_SCENARIOS[0].id;
  const [difficultyFilter, setDifficultyFilter] = useState<DiffFilter>('All');
  const [selectedId, setSelectedId] = useState<string>(() =>
    SIMULATOR_SCENARIOS.some((s) => s.id === initialTicket)
      ? initialTicket
      : SIMULATOR_SCENARIOS[0].id
  );
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [triedOptionIds, setTriedOptionIds] = useState<string[]>([]);
  const [hadWrongAttempt, setHadWrongAttempt] = useState<boolean>(false);
  const [ticketSolvedBanner, setTicketSolvedBanner] = useState<{
    xpGained: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  useEffect(() => {
    const modeParam = searchParams.get('mode');
    const labParam = searchParams.get('lab');
    const ticketParam = searchParams.get('ticket');
    if (labParam && ADVANCED_LAB_MODULES.some((m) => m.id === labParam)) {
      setActiveMode('labs');
      setSelectedLabId(labParam);
    } else if (modeParam === 'labs') {
      setActiveMode('labs');
    } else if (ticketParam && SIMULATOR_SCENARIOS.some((s) => s.id === ticketParam)) {
      setActiveMode('tickets');
      setSelectedId(ticketParam);
    }
  }, [searchParams]);

  const visibleScenarios = useMemo(() => {
    if (difficultyFilter === 'All') return SIMULATOR_SCENARIOS;
    return SIMULATOR_SCENARIOS.filter((s) => s.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const scenario: SimulatorScenario =
    SIMULATOR_SCENARIOS.find((s) => s.id === selectedId) || SIMULATOR_SCENARIOS[0];
  const currentStep = scenario.steps[stepIdx];

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Ticket Simulator & Lab', item: '/simulator' },
    {
      name: activeMode === 'labs' ? 'Interactive Lab' : scenario.ticketNumber,
      item:
        activeMode === 'labs'
          ? `/simulator?mode=labs&lab=${selectedLabId}`
          : `/simulator?ticket=${scenario.id}`,
    },
  ];

  usePageSEO({
    title: `IT Troubleshooting Simulator & Interactive Lab (${SIMULATOR_SCENARIOS.length} Tickets · ${ADVANCED_LAB_MODULES.length} Labs)`,
    description:
      `Practice real IT incident triage across ${SIMULATOR_SCENARIOS.length} workplace tickets and ${ADVANCED_LAB_MODULES.length} interactive browser labs covering Windows, DNS, DHCP, AD 4740, M365, Linux CLI, VPN, Printers, and NTFS/SMB permissions.`,
    canonicalPath: '/simulator',
    breadcrumbs,
    jsonLd: buildWebApplicationSchema({
      name: 'IT SUPPORT Real-World Ticket Simulator & Advanced Interactive Lab',
      description:
        `Interactive ${SIMULATOR_SCENARIOS.length}-ticket triage simulator and ${ADVANCED_LAB_MODULES.length}-module simulated IT workbench with Event Viewer, nslookup, DHCP, ADUC, and virtual Linux shell.`,
      url: `${CANONICAL_SITE_ORIGIN}/simulator`,
      applicationCategory: 'EducationalApplication',
    }),
  });

  useEffect(() => {
    if (activeMode === 'tickets') {
      trackSimulationStarted(scenario.id, scenario.relatedCategory);
    }
  }, [activeMode, scenario.id, scenario.relatedCategory]);

  const switchMode = (nextMode: 'tickets' | 'labs') => {
    setActiveMode(nextMode);
    if (nextMode === 'labs') {
      setSearchParams({ mode: 'labs', lab: selectedLabId }, { replace: true });
    } else {
      setSearchParams({ ticket: selectedId }, { replace: true });
    }
  };

  const selectLab = (labId: string) => {
    setActiveMode('labs');
    setSelectedLabId(labId);
    setSearchParams({ mode: 'labs', lab: labId }, { replace: true });
  };

  const selectScenario = (id: string) => {
    setActiveMode('tickets');
    setSelectedId(id);
    setSearchParams({ ticket: id }, { replace: true });
    setStepIdx(0);
    setTriedOptionIds([]);
    setHadWrongAttempt(false);
    setTicketSolvedBanner(null);
  };

  const handleChooseOption = (optionId: string, isCorrect: boolean) => {
    if (!triedOptionIds.includes(optionId)) {
      setTriedOptionIds((prev) => [...prev, optionId]);
    }
    if (!isCorrect) {
      setHadWrongAttempt(true);
    }
  };

  const correctOptionChosenOnCurrentStep = currentStep.options.some(
    (o) => o.isCorrect && triedOptionIds.includes(o.id)
  );

  const handleAdvanceStep = () => {
    if (stepIdx + 1 < scenario.steps.length) {
      setStepIdx(stepIdx + 1);
      setTriedOptionIds([]);
    } else {
      const res = solveScenario(scenario.id, !hadWrongAttempt);
      trackSimulationCompleted(
        scenario.id,
        scenario.relatedCategory,
        !hadWrongAttempt ? 'solved_first_try' : 'solved'
      );
      setTicketSolvedBanner({
        xpGained: res.xpGained,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
      });
    }
  };

  const resetCurrentTicket = () => {
    setStepIdx(0);
    setTriedOptionIds([]);
    setHadWrongAttempt(false);
    setTicketSolvedBanner(null);
  };

  const nextUnsolvedScenario = SIMULATOR_SCENARIOS.find(
    (s) => s.id !== scenario.id && !progress.solvedScenarioIds.includes(s.id)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <BreadcrumbNav items={breadcrumbs} className="mb-4" />

      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-[#181e31] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            WORKPLACE TICKET SIMULATOR + ADVANCED INTERACTIVE IT SUPPORT LAB
          </p>
          <h1 className="mt-2 font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Real-World IT Troubleshooting Simulator &amp; Lab
          </h1>
          <p className="mt-2 max-w-3xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Train across {SIMULATOR_SCENARIOS.length} rapid workplace triage tickets and {ADVANCED_LAB_MODULES.length} interactive simulated labs featuring Event Viewer, DNS nslookup, DHCP lease pools, AD Event ID 4740, Microsoft 365 traces, a safe Linux shell, print spoolers, VPN MTU, and NTFS/SMB access control.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm shrink-0">
          <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {progress.solvedScenarioIds.length}/{SIMULATOR_SCENARIOS.length} Tickets ·{' '}
            {(progress.completedAdvancedLabIds || []).length}/{ADVANCED_LAB_MODULES.length} Labs
          </span>
        </div>
      </header>

      {/* Primary Mode Tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-slate-200 dark:border-[#181e31] pb-4" role="tablist" aria-label="Simulator Modes">
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'tickets'}
          onClick={() => switchMode('tickets')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeMode === 'tickets'
              ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-[#27d3f0] dark:bg-[#11192e] dark:text-[#27d3f0]'
              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-300'
          }`}
        >
          <Headphones className="h-4 w-4" />
          <span>Quick Triage Tickets ({SIMULATOR_SCENARIOS.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'labs'}
          onClick={() => switchMode('labs')}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeMode === 'labs'
              ? 'border-indigo-600 bg-indigo-50 text-indigo-900 dark:border-[#8b6cff] dark:bg-[#171333] dark:text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-sky-500 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-300'
          }`}
        >
          <Terminal className="h-4 w-4" />
          <span>Interactive Troubleshooting Labs ({ADVANCED_LAB_MODULES.length})</span>
        </button>
      </div>

      {activeMode === 'labs' ? (
        <div className="mt-6">
          <AdvancedLabWorkbench
            selectedLabId={selectedLabId}
            onSelectLab={selectLab}
            completedLabIds={progress.completedAdvancedLabIds || []}
            badgeCatalog={badgeCatalog}
            onCompleteLab={completeAdvancedLab}
          />
        </div>
      ) : (
        <>
          {/* Difficulty Filter */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as DiffFilter[]).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(diff)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  difficultyFilter === diff
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-[#8b6cff] dark:bg-[#8b6cff]/20 dark:text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Main Split Workspace */}
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Ticket Queue Sidebar */}
        <aside className="lg:col-span-4 space-y-2.5">
          {visibleScenarios.map((item) => {
            const active = item.id === scenario.id;
            const solved = progress.solvedScenarioIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectScenario(item.id)}
                className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-sky-500 bg-sky-50 dark:border-[#27d3f0] dark:bg-[#11192e] shadow-xs dark:shadow-[0_0_24px_rgba(39,211,240,0.12)]'
                    : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-[#1d2338] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    <strong className="font-mono text-sky-700 dark:text-[#27d3f0]">{item.ticketNumber}</strong> ·{' '}
                    {item.difficulty}
                  </span>
                  {solved && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Solved
                    </span>
                  )}
                </div>
                <p className="mt-1.5 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 truncate">
                  Caller: {item.callerName} ({item.callerRole})
                </p>
              </button>
            );
          })}
        </aside>

        {/* Active Ticket Console */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#222b49] dark:bg-[#0d101b] overflow-hidden shadow-xs dark:shadow-none">
            {/* Ticket Header */}
            <div className="border-b border-slate-200 bg-slate-50 dark:border-[#19213a] dark:bg-[#101528] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-mono text-sky-700 dark:text-[#27d3f0] font-semibold">
                  <Headphones className="h-3.5 w-3.5" />
                  TICKET {scenario.ticketNumber} · {scenario.difficulty.toUpperCase()}
                </span>
                <span>Category: {scenario.relatedCategory}</span>
              </div>

              <h2 className="mt-2 font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {scenario.title}
              </h2>

              {/* Caller Quote Box */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-white dark:border-[#232d4d] dark:bg-[#080a12] p-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <User className="h-3.5 w-3.5 text-indigo-600 dark:text-[#8b6cff]" />
                  <span>
                    <strong className="text-slate-900 dark:text-slate-200">{scenario.callerName}</strong> ·{' '}
                    {scenario.callerRole}
                  </span>
                </div>
                <p className="mt-2 text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                  “{scenario.problemReport}”
                </p>
                <p className="mt-2.5 text-xs font-mono text-sky-700 dark:text-[#27d3f0]">
                  Environment Clue: {scenario.environmentClue}
                </p>
              </div>
            </div>

            {/* Ticket Body: Resolution Summary OR Step Decision */}
            <div className="p-5 sm:p-6 space-y-6">
              {ticketSolvedBanner ? (
                <div className="space-y-6 py-2">
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/10 p-5 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-['Sora',sans-serif] text-lg font-bold">
                      <Award className="h-5 w-5" />
                      <span>
                        Ticket {scenario.ticketNumber} Resolved! (+{ticketSolvedBanner.xpGained} XP)
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {scenario.resolutionSummary}
                    </p>
                    {ticketSolvedBanner.newlyUnlockedBadges.length > 0 && (
                      <p className="pt-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                        Badge Unlocked:{' '}
                        {ticketSolvedBanner.newlyUnlockedBadges
                          .map((id) => badgeCatalog.find((b) => b.id === id)?.title || id)
                          .join(', ')}
                        !
                      </p>
                    )}
                  </div>

                  {/* Verification CLI */}
                  <div className="rounded-xl border border-slate-200 bg-slate-900 dark:border-[#1d2642] dark:bg-[#070911] p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                        <Terminal className="h-3.5 w-3.5 text-[#8b6cff]" />
                        Engineer Verification Command
                      </span>
                      <CopyButton text={scenario.verificationCommand} />
                    </div>
                    <code className="font-mono text-xs sm:text-sm text-[#27d3f0]">
                      {scenario.verificationCommand}
                    </code>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetCurrentTicket}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:border-indigo-500 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-200 dark:hover:border-[#8b6cff] cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Replay Ticket</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/issues?category=${encodeURIComponent(scenario.relatedCategory)}`}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:border-sky-600 dark:border-[#252f50] dark:bg-[#111629] dark:text-slate-200 dark:hover:border-[#27d3f0]"
                      >
                        Browse {scenario.relatedCategory} Runbooks
                      </Link>
                      {nextUnsolvedScenario && (
                        <button
                          type="button"
                          onClick={() => selectScenario(nextUnsolvedScenario.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer"
                        >
                          <span>Next Ticket ({nextUnsolvedScenario.ticketNumber})</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                      Diagnostic Step {currentStep.stepNumber} of {scenario.steps.length}
                    </span>
                    <span>Click an action to test your engineering instinct</span>
                  </div>

                  {currentStep.diagnosticOutput && (
                    <div className="rounded-xl border border-slate-300 bg-slate-900 dark:border-[#1d2540] dark:bg-[#060810] p-4">
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                        Live Terminal / System Output
                      </span>
                      <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs sm:text-sm text-[#27d3f0] leading-relaxed">
                        <code>{currentStep.diagnosticOutput}</code>
                      </pre>
                    </div>
                  )}

                  <h3 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {currentStep.prompt}
                  </h3>

                  <div className="space-y-3">
                    {currentStep.options.map((opt) => {
                      const tried = triedOptionIds.includes(opt.id);
                      let cardStyle =
                        'border-slate-300 bg-slate-50 hover:border-indigo-500 text-slate-800 dark:border-[#222b48] dark:bg-[#090c16] dark:hover:border-[#8b6cff] dark:text-slate-200';
                      if (tried) {
                        cardStyle = opt.isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/70 dark:bg-emerald-500/12 dark:text-white'
                          : 'border-amber-500 bg-amber-50 text-amber-950 dark:border-amber-500/60 dark:bg-amber-500/10 dark:text-amber-100';
                      }

                      return (
                        <div key={opt.id} className={`rounded-xl border transition-all ${cardStyle}`}>
                          <button
                            type="button"
                            onClick={() => handleChooseOption(opt.id, opt.isCorrect)}
                            className="w-full p-4 text-left flex items-start justify-between gap-3 cursor-pointer"
                          >
                            <span className="text-sm font-medium leading-relaxed">
                              {opt.label}
                            </span>
                            {tried &&
                              (opt.isCorrect ? (
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                              ) : (
                                <XCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                              ))}
                          </button>

                          {tried && (
                            <div className="border-t border-slate-200 dark:border-white/10 px-4 py-3 text-xs sm:text-sm leading-relaxed">
                              <strong
                                className={
                                  opt.isCorrect
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-amber-700 dark:text-amber-300'
                                }
                              >
                                {opt.isCorrect
                                  ? 'Why this is the right move: '
                                  : 'Why engineers avoid this choice: '}
                              </strong>
                              <span className="text-slate-700 dark:text-slate-200">{opt.feedback}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {correctOptionChosenOnCurrentStep && (
                    <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-[#182038]">
                      {/* Automatic breakdown of why other options were incorrect */}
                      <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#222c4a] dark:bg-[#080a12] p-4 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Why the Other Options Were Incorrect / Risky</span>
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          {currentStep.options
                            .filter((o) => !o.isCorrect)
                            .map((wrongOpt) => (
                              <li key={wrongOpt.id} className="leading-relaxed">
                                <strong className="text-slate-900 dark:text-slate-100">• {wrongOpt.label}:</strong>{' '}
                                <span className="text-slate-600 dark:text-slate-400">{wrongOpt.feedback}</span>
                              </li>
                            ))}
                        </ul>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={handleAdvanceStep}
                          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer"
                        >
                          <span>
                            {stepIdx + 1 < scenario.steps.length
                              ? `Proceed to Step ${stepIdx + 2}`
                              : 'Complete & Close Ticket'}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
        </>
      )}

      {/* 10 Interactive Lab Environments Summary Directory (Always visible & SSR-accessible) */}
      <section className="mt-10 rounded-2xl border border-slate-200 dark:border-[#1d2338] bg-white dark:bg-[#0d101b] p-6 sm:p-7 space-y-5 shadow-xs dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-[#181e31] pb-4">
          <div>
            <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              All {ADVANCED_LAB_MODULES.length} Interactive Real-World IT Support Lab Environments
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Hands-on browser sandboxes for Windows Event Viewer, DNS nslookup, DHCP APIPA, AD Lockout Event 4740, Microsoft 365, Linux Shell, Connectivity Probes, Print Spooler, VPN MTU, and File Permissions.
            </p>
          </div>
          <Link
            to="/my-learning"
            className="text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline shrink-0"
          >
            View My Progress →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {ADVANCED_LAB_MODULES.map((labItem) => (
            <div
              key={labItem.id}
              className="rounded-xl border border-slate-200 dark:border-[#1d2338] bg-slate-50 dark:bg-[#090c16] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-indigo-700 dark:text-[#8b6cff]">
                  {labItem.ticketNumber} · {labItem.difficulty} · {labItem.domain}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    selectLab(labItem.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline cursor-pointer"
                >
                  Launch Interactive Lab
                </button>
              </div>
              <h3 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                {labItem.shortTitle}: {labItem.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {labItem.ticket.problemReport}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* All 13 Ticket Scenarios Index (SSR-accessible summary + internal links) */}
      <section className="mt-10 rounded-2xl border border-slate-200 dark:border-[#1d2338] bg-white dark:bg-[#0d101b] p-6 sm:p-7 space-y-5 shadow-xs dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-[#181e31] pb-4">
          <div>
            <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              All {SIMULATOR_SCENARIOS.length} Real-World Helpdesk &amp; SysAdmin Ticket Scenarios
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Review all {SIMULATOR_SCENARIOS.length} simulated workplace cases covering password resets, account lockouts, Outlook connectivity, printer spools, DNS/DHCP failures, slow PCs, VPNs, SMB/NTFS folder permissions, and Windows updates.
            </p>
          </div>
          <Link
            to="/issues"
            className="text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline shrink-0"
          >
            Browse All 325 Runbooks →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {SIMULATOR_SCENARIOS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-[#1d2338] bg-slate-50 dark:bg-[#090c16] p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0]">
                  {item.ticketNumber} · {item.difficulty} · {item.relatedCategory}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    selectScenario(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline cursor-pointer"
                >
                  Open Ticket
                </button>
              </div>
              <h3 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.problemReport}
              </p>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Verification: {item.verificationCommand}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs pt-1">
          <Link to="/windows-troubleshooting" className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline">
            Windows Troubleshooting Guide →
          </Link>
          <span className="text-slate-400">·</span>
          <Link to="/networking-solutions" className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline">
            Networking &amp; DNS Solutions →
          </Link>
          <span className="text-slate-400">·</span>
          <Link to="/active-directory-guide" className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline">
            Active Directory Guide →
          </Link>
          <span className="text-slate-400">·</span>
          <Link to="/interview-questions" className="font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline">
            Helpdesk &amp; SysAdmin Interview Prep →
          </Link>
        </div>
      </section>
    </div>
  );
};
