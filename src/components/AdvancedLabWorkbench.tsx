import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  HardDrive,
  HelpCircle,
  KeyRound,
  Lock,
  Mail,
  Network,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Unlock,
  User,
  Wifi,
  XCircle,
} from 'lucide-react';
import {
  ADVANCED_LAB_MODULES,
  AdvancedLabModule,
} from '../data/advancedLabsData';
import {
  clearAdStaleCredSource,
  clearPrinterSpoolerState,
  createInitialAdSandbox,
  createInitialDhcpSandbox,
  createInitialDnsSandbox,
  createInitialLinuxSandbox,
  createInitialM365Sandbox,
  createInitialNetworkSandbox,
  createInitialPrinterSandbox,
  createInitialVpnSandbox,
  createInitialWindowsSandbox,
  evaluateEffectiveFilePermissions,
  executeVirtualLinuxCommand,
  LINUX_QUICK_COMMANDS,
  migratePrinterPortState,
  NtfsAccessLevel,
  rebuildWindowsUpdateCache,
  reclaimStaleDhcpLeases,
  repairWindowsDockDriver,
  runSimulatedNetworkProbe,
  runSimulatedNslookup,
  runVpnMtuTest,
  ShareAccessLevel,
  simulateDhcpRenew,
  unlockAdAccountSimulated,
} from '../utils/advancedLabEngine';
import { CopyButton } from './CopyButton';
import { BadgeDefinition } from '../utils/gamification';
import { trackSimulationCompleted, trackSimulationStarted } from '../utils/analytics';

interface AdvancedLabWorkbenchProps {
  selectedLabId: string;
  onSelectLab: (labId: string) => void;
  completedLabIds: string[];
  badgeCatalog: BadgeDefinition[];
  onCompleteLab: (
    labId: string,
    firstTryBonus: boolean
  ) => { xpGained: number; newlyUnlockedBadges: string[] };
}

type DiffFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

export const AdvancedLabWorkbench: React.FC<AdvancedLabWorkbenchProps> = ({
  selectedLabId,
  onSelectLab,
  completedLabIds,
  badgeCatalog,
  onCompleteLab,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<DiffFilter>('All');

  const lab: AdvancedLabModule =
    ADVANCED_LAB_MODULES.find((m) => m.id === selectedLabId) || ADVANCED_LAB_MODULES[0];

  const visibleLabs = useMemo(() => {
    if (difficultyFilter === 'All') return ADVANCED_LAB_MODULES;
    return ADVANCED_LAB_MODULES.filter((l) => l.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  // Step & knowledge check state
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [triedOptionIds, setTriedOptionIds] = useState<string[]>([]);
  const [hadWrongAttempt, setHadWrongAttempt] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [phase, setPhase] = useState<'diagnostics' | 'knowledge' | 'completed'>('diagnostics');
  const [kcAnswers, setKcAnswers] = useState<Record<string, number>>({});
  const [kcChecked, setKcChecked] = useState<boolean>(false);
  const [rewardBanner, setRewardBanner] = useState<{
    xpGained: number;
    newlyUnlockedBadges: string[];
  } | null>(null);

  // Interactive simulated consoles state (all 10 domains)
  const [winState, setWinState] = useState(() => createInitialWindowsSandbox());
  const [winTab, setWinTab] = useState<'events' | 'devices' | 'update'>('events');
  const [selectedWinEventId, setSelectedWinEventId] = useState<string>('ev-1');

  const [dnsState, setDnsState] = useState(() => createInitialDnsSandbox());
  const [dnsQueryHost, setDnsQueryHost] = useState<
    'intranet.northstar-lab.internal' | 'status.example.org'
  >('intranet.northstar-lab.internal');
  const [dnsResolver, setDnsResolver] = useState<'nic-auto' | '10.20.1.10' | '8.8.8.8'>('nic-auto');

  const [dhcpState, setDhcpState] = useState(() => createInitialDhcpSandbox());
  const [adState, setAdState] = useState(() => createInitialAdSandbox());
  const [m365State, setM365State] = useState(() => createInitialM365Sandbox());

  const [linuxState, setLinuxState] = useState(() => createInitialLinuxSandbox());
  const [linuxInput, setLinuxInput] = useState<string>('');
  const linuxScrollRef = useRef<HTMLDivElement | null>(null);

  const [netState, setNetState] = useState(() => createInitialNetworkSandbox());
  const [printerState, setPrinterState] = useState(() => createInitialPrinterSandbox());
  const [vpnState, setVpnState] = useState(() => createInitialVpnSandbox());

  const [sharePerm, setSharePerm] = useState<ShareAccessLevel>('Read');
  const [ntfsPerm, setNtfsPerm] = useState<NtfsAccessLevel>('Modify');
  const [hasExplicitDeny, setHasExplicitDeny] = useState<boolean>(true);
  const [kerberosFresh, setKerberosFresh] = useState<boolean>(false);

  const permResult = useMemo(
    () =>
      evaluateEffectiveFilePermissions({
        sharePermission: sharePerm,
        ntfsPermission: ntfsPerm,
        hasExplicitDenyWriteGroup: hasExplicitDeny,
        kerberosRefreshedAfterGroupChange: kerberosFresh,
      }),
    [sharePerm, ntfsPerm, hasExplicitDeny, kerberosFresh]
  );

  const resetLabSimulation = () => {
    setStepIdx(0);
    setTriedOptionIds([]);
    setHadWrongAttempt(false);
    setShowHint(false);
    setPhase('diagnostics');
    setKcAnswers({});
    setKcChecked(false);
    setRewardBanner(null);

    setWinState(createInitialWindowsSandbox());
    setWinTab('events');
    setSelectedWinEventId('ev-1');
    setDnsState(createInitialDnsSandbox());
    setDhcpState(createInitialDhcpSandbox());
    setAdState(createInitialAdSandbox());
    setM365State(createInitialM365Sandbox());
    setLinuxState(createInitialLinuxSandbox());
    setLinuxInput('');
    setNetState(createInitialNetworkSandbox());
    setPrinterState(createInitialPrinterSandbox());
    setVpnState(createInitialVpnSandbox());
    setSharePerm('Read');
    setNtfsPerm('Modify');
    setHasExplicitDeny(true);
    setKerberosFresh(false);
  };

  useEffect(() => {
    resetLabSimulation();
    trackSimulationStarted(`adv-${lab.id}`, lab.domain);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lab.id, lab.domain]);

  useEffect(() => {
    if (linuxScrollRef.current) {
      linuxScrollRef.current.scrollTop = linuxScrollRef.current.scrollHeight;
    }
  }, [linuxState.history]);

  const currentStep = lab.diagnosticSteps[stepIdx] || lab.diagnosticSteps[0];
  const correctOnCurrentStep = currentStep.options.some(
    (o) => o.isCorrect && triedOptionIds.includes(o.id)
  );

  const handleChooseDiagnosticOption = (optId: string, isCorrect: boolean) => {
    if (!triedOptionIds.includes(optId)) {
      setTriedOptionIds((prev) => [...prev, optId]);
    }
    if (!isCorrect) {
      setHadWrongAttempt(true);
    }
  };

  const handleAdvanceStep = () => {
    setShowHint(false);
    if (stepIdx + 1 < lab.diagnosticSteps.length) {
      setStepIdx((prev) => prev + 1);
      setTriedOptionIds([]);
    } else {
      setPhase('knowledge');
    }
  };

  const allKnowledgeAnswered = lab.knowledgeCheck.every(
    (q) => typeof kcAnswers[q.id] === 'number'
  );
  const allKnowledgeCorrect = lab.knowledgeCheck.every(
    (q) => kcAnswers[q.id] === q.correctIndex
  );

  const handleVerifyKnowledgeCheck = () => {
    setKcChecked(true);
    if (!allKnowledgeCorrect) {
      setHadWrongAttempt(true);
      return;
    }
    const res = onCompleteLab(lab.id, !hadWrongAttempt);
    trackSimulationCompleted(
      `adv-${lab.id}`,
      lab.domain,
      !hadWrongAttempt ? 'solved_first_try' : 'solved'
    );
    setRewardBanner({
      xpGained: res.xpGained,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
    });
    setPhase('completed');
  };

  const runLinuxShellCommand = (cmdText: string) => {
    const res = executeVirtualLinuxCommand(linuxState, cmdText);
    setLinuxState(res.nextState);
    setLinuxInput('');
  };

  const nextUnfinishedLab = ADVANCED_LAB_MODULES.find(
    (m) => m.id !== lab.id && !completedLabIds.includes(m.id)
  );

  const renderInteractiveConsole = () => {
    switch (lab.workbenchType) {
      case 'windows': {
        const activeEvent =
          winState.events.find((e) => e.id === selectedWinEventId) || winState.events[0];
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Windows Diagnostic Tools">
                {[
                  { id: 'events', label: 'Event Viewer' },
                  { id: 'devices', label: 'Device Manager' },
                  { id: 'update', label: 'Windows Update & SFC' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={winTab === tab.id}
                    onClick={() => setWinTab(tab.id as 'events' | 'devices' | 'update')}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      winTab === tab.id
                        ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-[#222b48] dark:bg-[#090c16] dark:text-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Host: {lab.ticket.deviceHostname}
              </span>
            </div>

            {winTab === 'events' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-7 rounded-xl border border-slate-200 dark:border-[#1f2847] bg-white dark:bg-[#070a12] overflow-hidden">
                  <div className="border-b border-slate-200 dark:border-[#1b233d] bg-slate-50 dark:bg-[#0d1222] px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Windows Logs -&gt; System / Application
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-[#151c32] max-h-52 overflow-y-auto">
                    {winState.events.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setSelectedWinEventId(ev.id)}
                        className={`w-full px-3 py-2.5 text-left text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          ev.id === activeEvent.id
                            ? 'bg-sky-50 dark:bg-[#131b32]'
                            : 'hover:bg-slate-50 dark:hover:bg-[#0b0f1d]'
                        }`}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span
                            className={`font-mono font-bold text-[10px] px-1.5 py-0.5 rounded ${
                              ev.level === 'Error'
                                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                : ev.level === 'Warning'
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {ev.level}
                          </span>
                          <span className="font-mono font-semibold text-slate-900 dark:text-white shrink-0">
                            ID {ev.eventId}
                          </span>
                          <span className="truncate text-slate-600 dark:text-slate-300">
                            {ev.source}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">{ev.timeAgo}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-5 rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-3.5 space-y-2 text-xs">
                  <p className="font-mono font-bold text-sky-700 dark:text-[#27d3f0]">
                    Event ID {activeEvent.eventId} · {activeEvent.log}
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Source: {activeEvent.source}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {activeEvent.message}
                  </p>
                </div>
              </div>
            )}

            {winTab === 'devices' && (
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Cpu className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Realtek USB GbE Family Controller
                      </p>
                      <p
                        className={
                          winState.dockDriverBroken
                            ? 'text-amber-700 dark:text-amber-300 font-mono'
                            : 'text-emerald-700 dark:text-emerald-400 font-mono'
                        }
                      >
                        {winState.dockDriverBroken
                          ? 'Warning (Code 43) — Driver outdated / link flapping'
                          : 'Healthy — Vendor Driver v1153.16.20 Active'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWinState((prev) => repairWindowsDockDriver(prev))}
                    disabled={!winState.dockDriverBroken}
                    className="rounded-lg border border-sky-600/40 bg-sky-500/10 px-3 py-1.5 font-semibold text-sky-800 dark:text-[#27d3f0] disabled:opacity-50 cursor-pointer"
                  >
                    {winState.dockDriverBroken ? 'Simulate Update Dock Driver' : 'Driver Updated'}
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-[#1b233d] pt-2.5">
                  Startup Impact Check: 5 third-party updaters marked <strong>High</strong> impact (adding ~2.5 min to boot).
                </p>
              </div>
            )}

            {winTab === 'update' && (
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono">
                  <div className="rounded-lg border border-slate-200 dark:border-[#1c2440] bg-white dark:bg-[#0b0e18] p-2.5">
                    <span className="text-slate-500 block">wuauserv Service</span>
                    <strong className={winState.wuauservRunning ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                      {winState.wuauservRunning ? 'RUNNING' : 'STOPPED (Err 0x80070005)'}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-[#1c2440] bg-white dark:bg-[#0b0e18] p-2.5">
                    <span className="text-slate-500 block">SoftwareDistribution</span>
                    <strong className={winState.cacheCorrupted ? 'text-amber-600 dark:text-amber-300' : 'text-emerald-600 dark:text-emerald-400'}>
                      {winState.cacheCorrupted ? 'CORRUPTED LOCK' : 'CLEAN CACHE'}
                    </strong>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-[#1c2440] bg-white dark:bg-[#0b0e18] p-2.5">
                    <span className="text-slate-500 block">DISM / SFC Integrity</span>
                    <strong className={winState.sfcVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-300'}>
                      {winState.sfcVerified ? 'VERIFIED CLEAN' : 'PENDING CHECK'}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWinState((prev) => rebuildWindowsUpdateCache(prev))}
                  disabled={!winState.cacheCorrupted}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>
                    {winState.cacheCorrupted
                      ? 'Stop Services -> Rename SoftwareDistribution -> Run DISM + SFC'
                      : 'Windows Update Cache Rebuilt & Verified'}
                  </span>
                </button>
              </div>
            )}
          </div>
        );
      }

      case 'dns':
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-3.5 space-y-2.5">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Network className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>HR-DESK-019 NIC &amp; Local Cache Controls</span>
                </p>
                <div className="space-y-2 font-mono">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300">
                      NIC DNS: {dnsState.publicDnsEnabledOnNic ? '10.20.1.10 + 8.8.8.8 (Broken)' : '10.20.1.10 only (Clean AD)'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDnsState((prev) => ({
                          ...prev,
                          publicDnsEnabledOnNic: !prev.publicDnsEnabledOnNic,
                        }))
                      }
                      className="rounded border border-sky-600/40 bg-sky-500/10 px-2 py-1 text-[11px] font-semibold text-sky-800 dark:text-[#27d3f0] cursor-pointer"
                    >
                      {dnsState.publicDnsEnabledOnNic ? 'Remove 8.8.8.8' : 'Restore 8.8.8.8'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300">
                      hosts file: {dnsState.staleHostsOverrideActive ? '10.20.9.99 override!' : 'Clean (No override)'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDnsState((prev) => ({
                          ...prev,
                          staleHostsOverrideActive: !prev.staleHostsOverrideActive,
                        }))
                      }
                      className="rounded border border-sky-600/40 bg-sky-500/10 px-2 py-1 text-[11px] font-semibold text-sky-800 dark:text-[#27d3f0] cursor-pointer"
                    >
                      {dnsState.staleHostsOverrideActive ? 'Clear hosts Entry' : 'Add Test Entry'}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDnsState((prev) => ({
                        ...prev,
                        localCacheStale: false,
                        lastLookupOutput: 'Successfully flushed the Windows DNS Resolver Cache (ipconfig /flushdns).',
                      }))
                    }
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-semibold text-indigo-800 dark:text-[#8b6cff] cursor-pointer"
                  >
                    Run ipconfig /flushdns
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-3.5 space-y-2.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Simulated nslookup Query Runner
                </p>
                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Target Hostname"
                    value={dnsQueryHost}
                    onChange={(e) =>
                      setDnsQueryHost(
                        e.target.value as 'intranet.northstar-lab.internal' | 'status.example.org'
                      )
                    }
                    className="rounded-lg border border-slate-300 dark:border-[#242e4d] bg-white dark:bg-[#0d101b] px-2.5 py-1.5 text-slate-900 dark:text-white"
                  >
                    <option value="intranet.northstar-lab.internal">
                      intranet.northstar-lab.internal
                    </option>
                    <option value="status.example.org">status.example.org</option>
                  </select>
                  <select
                    aria-label="DNS Server"
                    value={dnsResolver}
                    onChange={(e) =>
                      setDnsResolver(e.target.value as 'nic-auto' | '10.20.1.10' | '8.8.8.8')
                    }
                    className="rounded-lg border border-slate-300 dark:border-[#242e4d] bg-white dark:bg-[#0d101b] px-2.5 py-1.5 text-slate-900 dark:text-white"
                  >
                    <option value="nic-auto">Workstation Default NIC</option>
                    <option value="10.20.1.10">10.20.1.10 (Internal AD DNS)</option>
                    <option value="8.8.8.8">8.8.8.8 (Public Google DNS)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setDnsState((prev) => runSimulatedNslookup(prev, dnsQueryHost, dnsResolver))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-700 dark:bg-[#27d3f0] px-3 py-1.5 font-bold text-white dark:text-[#06070d] cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Run nslookup</span>
                  </button>
                </div>
              </div>
            </div>

            <pre className="rounded-xl border border-slate-300 bg-slate-900 dark:border-[#1d2540] dark:bg-[#060810] p-3.5 font-mono text-xs text-[#27d3f0] whitespace-pre-wrap overflow-x-auto">
              {dnsState.lastLookupOutput}
            </pre>
          </div>
        );

      case 'dhcp': {
        const pct = Math.round((dhcpState.poolUsed / dhcpState.poolCapacity) * 100);
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-900 dark:bg-[#060810] p-4 font-mono text-[#27d3f0] space-y-1.5">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Client ipconfig /all · {lab.ticket.deviceHostname}
                </p>
                <p>DHCP Enabled. . . . . . : Yes</p>
                <p
                  className={
                    dhcpState.clientIp.includes('169.254')
                      ? 'text-amber-300 font-bold'
                      : 'text-emerald-300 font-bold'
                  }
                >
                  IPv4 Address. . . . . . : {dhcpState.clientIp}
                </p>
                <p>Default Gateway . . . . : {dhcpState.gateway}</p>
                <p>DNS Servers . . . . . . : {dhcpState.dnsServer}</p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    DHCP Scope 10.20.40.0/24 Pool
                  </span>
                  <span className="font-mono font-bold tabular-nums text-sky-700 dark:text-[#27d3f0]">
                    {dhcpState.poolUsed} / {dhcpState.poolCapacity} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#1a223b] overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      pct >= 95 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-slate-600 dark:text-slate-300 font-mono">
                  Lease Timer: {dhcpState.leaseHours}h ({Math.round((dhcpState.leaseHours / 24) * 10) / 10} days)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDhcpState((prev) => reclaimStaleDhcpLeases(prev))}
                    disabled={dhcpState.poolUsed < dhcpState.poolCapacity}
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 font-semibold text-indigo-800 dark:text-[#8b6cff] disabled:opacity-50 cursor-pointer"
                  >
                    Reclaim Stale Leases &amp; Set 8h Timer
                  </button>
                  <button
                    type="button"
                    onClick={() => setDhcpState((prev) => simulateDhcpRenew(prev))}
                    className="rounded-lg bg-sky-700 dark:bg-[#27d3f0] px-3 py-1.5 font-bold text-white dark:text-[#06070d] cursor-pointer"
                  >
                    Run ipconfig /release &amp; /renew
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#090c16] px-4 py-2.5 font-mono text-slate-800 dark:text-slate-200">
              {dhcpState.statusLog}
            </div>
          </div>
        );
      }

      case 'active-directory':
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <User className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                    <span>ADUC Object: s.patel (Sneha Patel)</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono font-bold ${
                      adState.lockedOut
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {adState.lockedOut ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                    {adState.lockedOut ? 'LOCKED OUT' : 'UNLOCKED'}
                  </span>
                </div>
                <div className="font-mono space-y-1 text-slate-700 dark:text-slate-300">
                  <p>OU: {adState.ouPath}</p>
                  <p>BadPwdCount: <strong className="text-amber-600 dark:text-amber-300">{adState.badPwdCount}</strong></p>
                  <p>Groups: {adState.groups.join(', ')}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-2.5">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>PDC Emulator Security Log (Event ID 4740)</span>
                </p>
                <p className="font-mono text-slate-700 dark:text-slate-300">
                  Caller Computer Name: <strong className="text-rose-600 dark:text-rose-400">{adState.callerComputerName}</strong>
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAdState((prev) => clearAdStaleCredSource(prev))}
                    disabled={adState.staleSessionCleared}
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 font-semibold text-indigo-800 dark:text-[#8b6cff] disabled:opacity-50 cursor-pointer"
                  >
                    {adState.staleSessionCleared
                      ? 'FIN-CONF-04 Creds Cleared'
                      : 'Sign Out & Clear FIN-CONF-04 Creds'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdState((prev) => unlockAdAccountSimulated(prev))}
                    className="rounded-lg bg-sky-700 dark:bg-[#27d3f0] px-3 py-1.5 font-bold text-white dark:text-[#06070d] cursor-pointer"
                  >
                    Unlock s.patel in ADUC
                  </button>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-900 dark:bg-[#060810] px-4 py-3 font-mono text-[#27d3f0]">
              {adState.auditMessage}
            </div>
          </div>
        );

      case 'microsoft-365':
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-3.5 space-y-2">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                  <span>Entra ID Sign-In Log</span>
                </p>
                <p className="font-mono text-slate-600 dark:text-slate-300">
                  {m365State.mfaReRegistered
                    ? 'Status: Success (New Authenticator Enrolled)'
                    : 'Error: AADSTS50076 (Old iPhone MFA missing)'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setM365State((prev) => ({
                      ...prev,
                      mfaReRegistered: true,
                      statusNote: 'Triggered MFA Re-registration in Entra ID cleanly without disabling Conditional Access.',
                    }))
                  }
                  disabled={m365State.mfaReRegistered}
                  className="w-full rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 font-semibold text-indigo-800 dark:text-[#8b6cff] disabled:opacity-50 cursor-pointer"
                >
                  {m365State.mfaReRegistered ? 'MFA Re-Registered' : 'Require MFA Re-Register'}
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-3.5 space-y-2">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Exchange Message Trace</span>
                </p>
                <p className="font-mono text-slate-600 dark:text-slate-300">
                  {m365State.inboxRuleDisabled
                    ? 'Delivered -> Inbox (Rule cleaned)'
                    : 'Delivered -> Folder: Archive via Rule #2'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setM365State((prev) => ({
                      ...prev,
                      inboxRuleDisabled: true,
                      statusNote: 'Inspected Exchange Message Trace and disabled accidental Inbox Rule moving vendor invoices.',
                    }))
                  }
                  disabled={m365State.inboxRuleDisabled}
                  className="w-full rounded-lg border border-sky-600/40 bg-sky-500/10 px-2.5 py-1.5 font-semibold text-sky-800 dark:text-[#27d3f0] disabled:opacity-50 cursor-pointer"
                >
                  {m365State.inboxRuleDisabled ? 'Inbox Rule Cleaned' : 'Audit & Disable Inbox Rule'}
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-3.5 space-y-2">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Server className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Outlook Desktop / OWA</span>
                </p>
                <p className="font-mono text-slate-600 dark:text-slate-300">
                  {m365State.outlookProfileRebuilt
                    ? 'Outlook: Connected · OWA: Healthy'
                    : 'OWA: Healthy | Desktop: Disconnected'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setM365State((prev) => ({
                      ...prev,
                      outlookProfileRebuilt: true,
                      statusNote: 'Cleared WAM/Credential Manager Office16 tokens and rebuilt clean Outlook profile.',
                    }))
                  }
                  disabled={m365State.outlookProfileRebuilt}
                  className="w-full rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-2.5 py-1.5 font-semibold text-emerald-800 dark:text-emerald-300 disabled:opacity-50 cursor-pointer"
                >
                  {m365State.outlookProfileRebuilt ? 'Outlook Connected' : 'Clear Tokens & Rebuild Profile'}
                </button>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-900 dark:bg-[#060810] px-4 py-2.5 font-mono text-[#27d3f0]">
              {m365State.statusNote}
            </div>
          </div>
        );

      case 'linux':
        return (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono">
              <div className="rounded-lg border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] px-3 py-2">
                <span className="text-slate-500 block">healthcheck.sh Mode</span>
                <strong className={linuxState.healthcheckExecutable ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'}>
                  {linuxState.healthcheckExecutable ? '-rwxr-xr-x (755 OK)' : '-rw-r--r-- (644 No +x)'}
                </strong>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] px-3 py-2">
                <span className="text-slate-500 block">/var/log Disk</span>
                <strong className={linuxState.logsCleared ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {linuxState.logsCleared ? '31% Used (Clean)' : '96% Full (Alert)'}
                </strong>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] px-3 py-2">
                <span className="text-slate-500 block">nginx.service</span>
                <strong className={linuxState.nginxRunning ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {linuxState.nginxRunning ? 'active (running)' : 'failed (exit 1)'}
                </strong>
              </div>
            </div>

            {/* Interactive Virtual Terminal */}
            <div className="rounded-xl border border-slate-300 dark:border-[#232d4d] bg-[#060911] text-slate-100 overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#1b2440] bg-[#0b101d] px-3.5 py-2 text-[11px] font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-[#27d3f0]">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>labtech@ubuntu-web-01:/srv/webapp (Virtual Sandbox Bash)</span>
                </span>
                <button
                  type="button"
                  onClick={() => runLinuxShellCommand('clear')}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              </div>

              <div
                ref={linuxScrollRef}
                className="p-3.5 font-mono text-xs space-y-2.5 max-h-56 overflow-y-auto"
              >
                {linuxState.history.length === 0 ? (
                  <p className="text-slate-400">
                    Type <code className="text-[#27d3f0]">help</code> or click a command pill below to inspect file permissions, logs, and nginx state.
                  </p>
                ) : (
                  linuxState.history.map((item, idx) => (
                    <div key={idx} className="space-y-1">
                      <p className="text-emerald-400">
                        <span className="text-slate-400">$ </span>
                        {item.command}
                      </p>
                      <pre
                        className={`whitespace-pre-wrap leading-relaxed ${
                          item.isError ? 'text-amber-300' : 'text-slate-200'
                        }`}
                      >
                        {item.output}
                      </pre>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runLinuxShellCommand(linuxInput);
                }}
                className="flex items-center gap-2 border-t border-[#1b2440] bg-[#090d18] px-3.5 py-2"
              >
                <label htmlFor="linux-sandbox-input" className="sr-only">
                  Simulated Linux Command Input
                </label>
                <span className="font-mono text-[#27d3f0] font-bold">$</span>
                <input
                  id="linux-sandbox-input"
                  type="text"
                  value={linuxInput}
                  onChange={(e) => setLinuxInput(e.target.value)}
                  placeholder="Try: ls -la /srv/webapp or systemctl status nginx"
                  className="flex-1 bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-md bg-[#27d3f0] px-3 py-1 text-[11px] font-bold text-[#06070d] cursor-pointer"
                >
                  Run
                </button>
              </form>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {LINUX_QUICK_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => runLinuxShellCommand(cmd)}
                  className="rounded-md border border-slate-200 bg-slate-50 hover:border-sky-600 px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:border-[#232d4d] dark:bg-[#090c16] dark:text-slate-300 dark:hover:border-[#27d3f0] cursor-pointer"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>
        );

      case 'network':
        return (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'loopback', label: '1. ping 127.0.0.1' },
                  { id: 'gateway', label: '2. ping 10.20.30.1 (GW)' },
                  { id: 'erp-icmp', label: '3. ping 10.20.90.25 (ICMP)' },
                  { id: 'erp-443', label: '4. Test Port 443 (TCP)' },
                ].map((probe) => (
                  <button
                    key={probe.id}
                    type="button"
                    onClick={() =>
                      setNetState((prev) =>
                        runSimulatedNetworkProbe(
                          prev,
                          probe.id as 'loopback' | 'gateway' | 'erp-icmp' | 'erp-443'
                        )
                      )
                    }
                    className="rounded-lg border border-sky-600/40 bg-sky-500/10 px-3 py-1.5 font-mono font-semibold text-sky-800 dark:text-[#27d3f0] hover:bg-sky-500/20 cursor-pointer"
                  >
                    {probe.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setNetState((prev) => ({
                    ...prev,
                    firewallAclFixed: !prev.firewallAclFixed,
                  }))
                }
                className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 font-semibold text-indigo-800 dark:text-[#8b6cff] cursor-pointer"
              >
                {netState.firewallAclFixed
                  ? 'ACL #34: Port 443 Allowed'
                  : 'Approve Firewall ACL #34 (Allow 443)'}
              </button>
            </div>
            <pre className="rounded-xl border border-slate-300 bg-slate-900 dark:border-[#1d2540] dark:bg-[#060810] p-4 font-mono text-xs text-[#27d3f0] whitespace-pre-wrap">
              {netState.lastProbeOutput}
            </pre>
          </div>
        );

      case 'printer':
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-2.5">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Printer className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Windows Print Spooler Queue</span>
                </p>
                <p className="font-mono text-slate-700 dark:text-slate-300">
                  {printerState.spoolerHungJobPresent
                    ? 'Job #42: Contract-Scan.pdf — Status: Deleting (HUNG 00042.SPL)'
                    : 'Queue Empty (Spooler running cleanly)'}
                </p>
                <button
                  type="button"
                  onClick={() => setPrinterState((prev) => clearPrinterSpoolerState(prev))}
                  disabled={!printerState.spoolerHungJobPresent}
                  className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 font-semibold text-indigo-800 dark:text-[#8b6cff] disabled:opacity-50 cursor-pointer"
                >
                  {printerState.spoolerHungJobPresent
                    ? 'Stop Spooler -> Clear .SPL -> Start Spooler'
                    : 'Spooler Queue Cleared'}
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-2.5">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Printer Port &amp; Status
                </p>
                <p className="font-mono text-slate-700 dark:text-slate-300">
                  Port: <strong>{printerState.portType}</strong> · State:{' '}
                  <strong
                    className={
                      printerState.printerStatus === 'Ready'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {printerState.printerStatus}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={() => setPrinterState((prev) => migratePrinterPortState(prev))}
                  disabled={printerState.printerStatus === 'Ready'}
                  className="rounded-lg bg-sky-700 dark:bg-[#27d3f0] px-3 py-1.5 font-bold text-white dark:text-[#06070d] disabled:opacity-50 cursor-pointer"
                >
                  {printerState.printerStatus === 'Ready'
                    ? 'TCP/IP Port 9100 Active'
                    : 'Switch WSD -> Standard TCP/IP 10.20.15.220'}
                </button>
              </div>
            </div>
          </div>
        );

      case 'vpn':
        return (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Wifi className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>VPN Routing, Split-DNS &amp; Path MTU Inspector</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setVpnState((prev) => ({
                        ...prev,
                        subnetOverlapFixed: true,
                        lastMtuTestOutput:
                          'Moved corporate target off 192.168.1.0/24 -> 10.20.5.0/24! Traffic now enters tun0 cleanly.',
                      }))
                    }
                    disabled={vpnState.subnetOverlapFixed}
                    className="rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1.5 font-semibold text-indigo-800 dark:text-[#8b6cff] disabled:opacity-50 cursor-pointer"
                  >
                    {vpnState.subnetOverlapFixed ? 'Route Overlap Fixed' : '1. Fix Subnet Overlap'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setVpnState((prev) => ({
                        ...prev,
                        dnsSuffixConfigured: true,
                        mtuClampedTo1360: true,
                        lastMtuTestOutput:
                          'Applied DNS suffix `northstar-lab.internal` and clamped VPN MTU to 1360.',
                      }))
                    }
                    disabled={vpnState.mtuClampedTo1360}
                    className="rounded-lg border border-emerald-600/40 bg-emerald-500/10 px-2.5 py-1.5 font-semibold text-emerald-800 dark:text-emerald-300 disabled:opacity-50 cursor-pointer"
                  >
                    {vpnState.mtuClampedTo1360
                      ? 'DNS Suffix + MTU 1360 Active'
                      : '2. Push DNS Suffix & Set MTU 1360'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setVpnState((prev) => runVpnMtuTest(prev, 1400))}
                  className="rounded-lg bg-sky-700 dark:bg-[#27d3f0] px-3 py-1.5 font-mono font-bold text-white dark:text-[#06070d] cursor-pointer"
                >
                  Run ping -f -l 1400
                </button>
                <button
                  type="button"
                  onClick={() => setVpnState((prev) => runVpnMtuTest(prev, 1332))}
                  className="rounded-lg border border-slate-300 dark:border-[#242e4d] bg-white dark:bg-[#0d101b] px-3 py-1.5 font-mono font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  Run ping -f -l 1332
                </button>
              </div>
            </div>
            <pre className="rounded-xl border border-slate-300 bg-slate-900 dark:border-[#1d2540] dark:bg-[#060810] p-3.5 font-mono text-xs text-[#27d3f0] whitespace-pre-wrap">
              {vpnState.lastMtuTestOutput}
            </pre>
          </div>
        );

      case 'file-permissions':
        return (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#070a12] p-4 space-y-3">
                <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <HardDrive className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                  <span>\\fs01\Finance-Q4 ACL Controls</span>
                </p>

                <div className="space-y-2">
                  <label className="block">
                    <span className="text-slate-600 dark:text-slate-300 font-medium block mb-1">
                      SMB Share Permission (Authenticated Users / Everyone)
                    </span>
                    <select
                      value={sharePerm}
                      onChange={(e) => setSharePerm(e.target.value as ShareAccessLevel)}
                      className="w-full rounded-lg border border-slate-300 dark:border-[#242e4d] bg-white dark:bg-[#0d101b] px-2.5 py-1.5 text-slate-900 dark:text-white"
                    >
                      <option value="Read">Read</option>
                      <option value="Change">Change (Recommended Share Ceiling)</option>
                      <option value="Full Control">Full Control</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-slate-600 dark:text-slate-300 font-medium block mb-1">
                      NTFS Security ACL (Finance-Editors)
                    </span>
                    <select
                      value={ntfsPerm}
                      onChange={(e) => setNtfsPerm(e.target.value as NtfsAccessLevel)}
                      className="w-full rounded-lg border border-slate-300 dark:border-[#242e4d] bg-white dark:bg-[#0d101b] px-2.5 py-1.5 text-slate-900 dark:text-white"
                    >
                      <option value="Read & Execute">Read &amp; Execute</option>
                      <option value="Modify">Modify (Least-Privilege Edit)</option>
                      <option value="Full Control">Full Control</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={hasExplicitDeny}
                      onChange={(e) => setHasExplicitDeny(e.target.checked)}
                    />
                    <span>User is inside `Temp-Contractors-NoWrite` (Explicit Deny Write)</span>
                  </label>

                  <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kerberosFresh}
                      onChange={(e) => setKerberosFresh(e.target.checked)}
                    />
                    <span>User signed out/in (`klist purge`) to refresh Kerberos groups</span>
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-900 dark:bg-[#060810] p-4 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Computed Effective Access (Most Restrictive Wins)
                  </p>
                  <p
                    className={`font-['Sora',sans-serif] text-base font-bold ${
                      permResult.canWriteOverNetwork ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {permResult.effectiveAccess}
                  </p>
                  <p className="text-slate-200 leading-relaxed">{permResult.explanation}</p>
                </div>
                <p className="font-mono text-[11px] text-[#27d3f0] border-t border-[#1c2440] pt-2">
                  Share: {sharePerm} · NTFS: {ntfsPerm} · Deny: {hasExplicitDeny ? 'YES' : 'NO'}
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Safety Disclaimer + Filter Strip */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/70 dark:border-[#223254] dark:bg-[#0c1426] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          <ShieldCheck className="h-4 w-4 text-sky-700 dark:text-[#27d3f0] shrink-0 mt-0.5" />
          <p>{lab.safetyNotice}</p>
        </div>
        <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
          {completedLabIds.length} / {ADVANCED_LAB_MODULES.length} Labs Mastered
        </span>
      </div>

      {/* Difficulty Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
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

        <button
          type="button"
          onClick={resetLabSimulation}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-600 dark:border-[#242e4d] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Lab Console</span>
        </button>
      </div>

      {/* Split Workspace: 10 Lab Selector + Active Interactive Workbench */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-4 space-y-2.5">
          {visibleLabs.map((item) => {
            const active = item.id === lab.id;
            const mastered = completedLabIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLab(item.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-sky-500 bg-sky-50 dark:border-[#27d3f0] dark:bg-[#11192e]'
                    : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-[#1d2338] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    <strong className="font-mono text-sky-700 dark:text-[#27d3f0]">
                      {item.ticketNumber}
                    </strong>{' '}
                    · {item.difficulty} · ~{item.estimatedMinutes}m
                  </span>
                  {mastered && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mastered
                    </span>
                  )}
                </div>
                <p className="mt-1 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                  {item.shortTitle}
                </p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                  {item.ticket.deviceHostname} · {item.domain}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Main Interactive Lab Console */}
        <div className="lg:col-span-8 min-w-0 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#222b49] dark:bg-[#0d101b] overflow-hidden">
            {/* Ticket Header */}
            <div className="border-b border-slate-200 bg-slate-50 dark:border-[#19213a] dark:bg-[#101528] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-bold text-sky-700 dark:text-[#27d3f0]">
                  {lab.ticketNumber} · {lab.difficulty.toUpperCase()} · {lab.ticket.urgency.toUpperCase()} PRIORITY
                </span>
                <span>{lab.domain}</span>
              </div>

              <h2 className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {lab.title}
              </h2>

              <div className="rounded-xl border border-slate-200 bg-white dark:border-[#232d4d] dark:bg-[#080a12] p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    <strong className="text-slate-900 dark:text-slate-100">
                      {lab.ticket.callerName}
                    </strong>{' '}
                    · {lab.ticket.callerRole} ({lab.ticket.department})
                  </span>
                  <span className="font-mono text-indigo-700 dark:text-[#8b6cff]">
                    Device: {lab.ticket.deviceHostname}
                  </span>
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                  “{lab.ticket.problemReport}”
                </p>
                <p className="text-xs font-mono text-sky-700 dark:text-[#27d3f0]">
                  Environment: {lab.ticket.environmentSummary}
                </p>
              </div>
            </div>

            {/* Simulated Interactive Workbench */}
            <div className="border-b border-slate-200 dark:border-[#19213a] p-5 sm:p-6 space-y-3 bg-white dark:bg-[#0b0e18]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Simulated Workplace Environment ({lab.shortTitle})
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Interactive Sandbox Console
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {lab.workbenchInstructions}
              </p>
              {renderInteractiveConsole()}
            </div>

            {/* Diagnostic Steps / Knowledge Check / Completed Resolution */}
            <div className="p-5 sm:p-6 space-y-6">
              {phase === 'diagnostics' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                      Diagnostic Step {currentStep.stepNumber} of {lab.diagnosticSteps.length}: {currentStep.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
                    </button>
                  </div>

                  {showHint && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 dark:border-[#8b6cff]/40 dark:bg-[#8b6cff]/10 px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
                      <strong>Engineering Hint:</strong> {currentStep.hint}
                    </div>
                  )}

                  <h3 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {currentStep.prompt}
                  </h3>

                  <div className="space-y-3">
                    {currentStep.options.map((opt) => {
                      const tried = triedOptionIds.includes(opt.id);
                      let style =
                        'border-slate-300 bg-slate-50 hover:border-indigo-500 text-slate-800 dark:border-[#222b48] dark:bg-[#090c16] dark:hover:border-[#8b6cff] dark:text-slate-200';
                      if (tried) {
                        style = opt.isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/70 dark:bg-emerald-500/12 dark:text-white'
                          : 'border-amber-500 bg-amber-50 text-amber-950 dark:border-amber-500/60 dark:bg-amber-500/10 dark:text-amber-100';
                      }
                      return (
                        <div key={opt.id} className={`rounded-xl border transition-all ${style}`}>
                          <button
                            type="button"
                            onClick={() => handleChooseDiagnosticOption(opt.id, opt.isCorrect)}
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
                                {opt.isCorrect ? 'Why this works: ' : 'Why avoid this step: '}
                              </strong>
                              <span className="text-slate-700 dark:text-slate-200">
                                {opt.feedback}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {correctOnCurrentStep && (
                    <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-[#182038]">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#222c4a] dark:bg-[#080a12] p-4 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] flex items-center gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Why Alternative Shortcuts Fail</span>
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                          {currentStep.options
                            .filter((o) => !o.isCorrect)
                            .map((w) => (
                              <li key={w.id}>
                                <strong className="text-slate-900 dark:text-slate-100">• {w.label}:</strong>{' '}
                                {w.feedback}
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
                            {stepIdx + 1 < lab.diagnosticSteps.length
                              ? `Next Step (${stepIdx + 2}/${lab.diagnosticSteps.length})`
                              : 'Proceed to Knowledge Check'}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {phase === 'knowledge' && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                      Final Verification Step
                    </p>
                    <h3 className="mt-1 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                      Lab Knowledge Check ({lab.shortTitle})
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      Answer both questions accurately to verify root-cause understanding and close {lab.ticketNumber}.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {lab.knowledgeCheck.map((q, qIdx) => {
                      const chosen = kcAnswers[q.id];
                      const isRight = chosen === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#080a12] p-4 space-y-3"
                        >
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            Q{qIdx + 1}. {q.question}
                          </p>
                          <div className="space-y-2">
                            {q.options.map((optText, oIdx) => {
                              const selected = chosen === oIdx;
                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() => {
                                    setKcChecked(false);
                                    setKcAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                  }}
                                  className={`w-full rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                                    selected
                                      ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-white font-semibold'
                                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-[#212a47] dark:bg-[#0d101b] dark:text-slate-300'
                                  }`}
                                >
                                  {optText}
                                </button>
                              );
                            })}
                          </div>
                          {kcChecked && (
                            <p
                              className={`text-xs font-medium ${
                                isRight
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {isRight ? `Correct: ${q.explanation}` : 'Incorrect choice—review the console and try again.'}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!allKnowledgeAnswered}
                      onClick={handleVerifyKnowledgeCheck}
                      className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] disabled:opacity-50 cursor-pointer"
                    >
                      <span>Verify &amp; Complete {lab.ticketNumber}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {phase === 'completed' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-50 dark:bg-emerald-500/10 p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-['Sora',sans-serif] text-lg font-bold">
                      <Award className="h-5 w-5" />
                      <span>
                        {lab.ticketNumber} Mastered!
                        {rewardBanner ? ` (+${rewardBanner.xpGained} XP)` : ''}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                      <strong>Root Cause:</strong> {lab.finalResolution.rootCause}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {lab.finalResolution.summary}
                    </p>
                    {rewardBanner && rewardBanner.newlyUnlockedBadges.length > 0 && (
                      <p className="pt-1 text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                        Badge Unlocked:{' '}
                        {rewardBanner.newlyUnlockedBadges
                          .map((id) => badgeCatalog.find((b) => b.id === id)?.title || id)
                          .join(', ')}
                      </p>
                    )}
                  </div>

                  {/* Resolution Steps & Verification */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#080a12] p-4 space-y-2 text-xs">
                      <h4 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                        Applied Resolution Steps
                      </h4>
                      <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 list-disc pl-4">
                        {lab.finalResolution.stepsApplied.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-900 dark:bg-[#060810] p-4 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold uppercase tracking-wider text-slate-400">
                          Verification Command
                        </span>
                        <CopyButton text={lab.verificationProcedure.command} />
                      </div>
                      <code className="block font-mono text-[#27d3f0]">
                        {lab.verificationProcedure.command}
                      </code>
                      <pre className="whitespace-pre-wrap font-mono text-[11px] text-emerald-300 border-t border-[#1b2440] pt-2">
                        {lab.verificationProcedure.expectedOutput}
                      </pre>
                    </div>
                  </div>

                  {/* Next & Related Guides */}
                  <div className="rounded-xl border border-slate-200 dark:border-[#1f2847] bg-slate-50 dark:bg-[#080a12] p-4 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Continue Learning — Connected Runbooks, Roadmaps &amp; Interview Prep</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {lab.relatedLinks.map((lnk) => (
                        <Link
                          key={lnk.to}
                          to={lnk.to}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-sky-600 dark:border-[#242e4d] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0]"
                        >
                          {lnk.label} →
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={resetLabSimulation}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:border-indigo-500 dark:border-[#242e4d] dark:bg-[#0d101b] dark:text-slate-200 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Replay Lab</span>
                    </button>

                    {nextUnfinishedLab && (
                      <button
                        type="button"
                        onClick={() => onSelectLab(nextUnfinishedLab.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] cursor-pointer"
                      >
                        <span>
                          Next Lab ({nextUnfinishedLab.ticketNumber}: {nextUnfinishedLab.shortTitle})
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Connected Resources Bar even before completion */}
          <div className="rounded-xl border border-slate-200 dark:border-[#1d2338] bg-white dark:bg-[#0d101b] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Study Companions for {lab.shortTitle}:
            </span>
            <div className="flex flex-wrap gap-2">
              {lab.relatedLinks.map((lnk) => (
                <Link
                  key={lnk.to}
                  to={lnk.to}
                  className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                >
                  {lnk.label} ·
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
