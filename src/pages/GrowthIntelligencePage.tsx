import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  Download,
  ExternalLink,
  FileSearch,
  KeyRound,
  Lock,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Square,
  Wallet,
} from 'lucide-react';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { usePageSEO } from '../utils/seo';
import {
  AuditFlagType,
  AuditPriority,
  formatSeoAuditMarkdown,
  runCanonicalContentAudit,
} from '../utils/seoAuditEngine';
import { EDITORIAL_CALENDAR_90_DAY } from '../data/editorialCalendarData';
import {
  ETHICAL_REVENUE_OPPORTUNITIES,
  evaluateAdSenseReadiness,
  PRODUCTION_DEPLOYMENT_CHECKLIST,
} from '../utils/growthReadinessAudit';
import {
  getRecordedWebVitals,
  startWebVitalsMonitor,
  WEB_VITALS_UPDATED_EVENT,
  WebVitalSample,
} from '../utils/webVitalsMonitor';

type ConsoleTab = 'seo' | 'content' | 'monetization' | 'performance';

interface SearchConsoleResponsePayload {
  configured?: boolean;
  secretConfigured?: boolean;
  reason?: string;
  error?: string;
  setupSteps?: string[];
  siteUrl?: string;
  dateRange?: { startDate: string; endDate: string; windowDays: number };
  summary?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
    submittedUrls: number | null;
    indexedUrls: number | null;
  };
  topLandingPages?: Array<{
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
  pagesNeedingImprovement?: Array<{
    page: string;
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
  }>;
}

const DEPLOY_CHECKLIST_STORAGE_KEY = 'itsupport_deploy_checklist_v1';

export const GrowthIntelligencePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('seo');
  const [gscDays, setGscDays] = useState<7 | 28 | 90>(28);
  const [adminToken, setAdminToken] = useState('');
  const [gscLoading, setGscLoading] = useState(false);
  const [gscData, setGscData] = useState<SearchConsoleResponsePayload | null>(null);

  const [flagFilter, setFlagFilter] = useState<'All' | 'Action Needed' | AuditFlagType>('Action Needed');
  const [priorityFilter, setPriorityFilter] = useState<'All' | AuditPriority>('All');
  const [searchFilter, setSearchFilter] = useState('');
  const [auditRowLimit, setAuditRowLimit] = useState(30);
  const [editorialCategoryFilter, setEditorialCategoryFilter] = useState<string>('All');

  const [vitals, setVitals] = useState<WebVitalSample[]>(() => getRecordedWebVitals());
  const [checkedDeployItems, setCheckedDeployItems] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(DEPLOY_CHECKLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const contentAudit = useMemo(() => runCanonicalContentAudit(), []);
  const adsenseReport = useMemo(() => evaluateAdSenseReadiness(), []);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Growth & SEO Intelligence', item: '/growth-intelligence' },
  ];

  usePageSEO({
    title: 'SEO, Content Quality & Monetization Intelligence',
    description:
      `Internal SEO monitoring, ${contentAudit.auditedCanonicalUrls}-URL content quality audit, Google AdSense readiness, Core Web Vitals telemetry, and production deployment checklist.`,
    canonicalPath: '/growth-intelligence',
    robots: 'noindex, nofollow',
    breadcrumbs,
  });

  const fetchSearchConsole = useCallback(async () => {
    setGscLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (adminToken.trim()) {
        headers['Authorization'] = `Bearer ${adminToken.trim()}`;
      }
      const res = await fetch(`/api/search-console?days=${gscDays}`, { headers });
      const payload = (await res.json().catch(() => ({}))) as SearchConsoleResponsePayload;
      if (!res.ok && !payload.error) {
        setGscData({
          configured: payload.configured ?? false,
          error: `Search Console request failed (HTTP ${res.status}).`,
        });
      } else {
        setGscData(payload);
      }
    } catch (err: unknown) {
      setGscData({
        configured: false,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach /api/search-console endpoint.',
      });
    } finally {
      setGscLoading(false);
    }
  }, [adminToken, gscDays]);

  useEffect(() => {
    fetchSearchConsole();
  }, [fetchSearchConsole]);

  useEffect(() => {
    startWebVitalsMonitor();
    setVitals(getRecordedWebVitals());
    const refresh = () => setVitals(getRecordedWebVitals());
    window.addEventListener(WEB_VITALS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(WEB_VITALS_UPDATED_EVENT, refresh);
  }, []);

  const filteredAuditRows = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    return contentAudit.findings.filter((row) => {
      if (flagFilter === 'Action Needed' && row.flags.length === 0) return false;
      if (
        flagFilter !== 'All' &&
        flagFilter !== 'Action Needed' &&
        !row.flags.includes(flagFilter)
      ) {
        return false;
      }
      if (priorityFilter !== 'All' && row.priority !== priorityFilter) return false;
      if (
        q &&
        !row.url.toLowerCase().includes(q) &&
        !row.title.toLowerCase().includes(q) &&
        !row.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [contentAudit.findings, flagFilter, priorityFilter, searchFilter]);

  const handleDownloadAuditReport = () => {
    const md = formatSeoAuditMarkdown(contentAudit);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `itsupport-${contentAudit.auditedCanonicalUrls}-url-seo-audit.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleDeployItem = (id: string) => {
    setCheckedDeployItems((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(DEPLOY_CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const totalDeployCount = PRODUCTION_DEPLOYMENT_CHECKLIST.reduce(
    (sum, g) => sum + g.items.length,
    0
  );
  const doneDeployCount = PRODUCTION_DEPLOYMENT_CHECKLIST.reduce(
    (sum, g) => sum + g.items.filter((i) => Boolean(checkedDeployItems[i.id])).length,
    0
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Header */}
      <header className="border-b border-slate-200 dark:border-[#181e31] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" />
            <span>Internal Owner Workspace · Marked noindex, nofollow</span>
          </p>
          <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            Growth, SEO &amp; Monetization Intelligence
          </h1>
          <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-400">
            Monitor real Google Search Console performance (when configured), audit all {contentAudit.auditedCanonicalUrls} canonical URLs for quality and intent overlap, verify Google AdSense compliance, and track Core Web Vitals.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAuditReport}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
          <span>Export {contentAudit.auditedCanonicalUrls}-URL Audit (.md)</span>
        </button>
      </header>

      {/* Top Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Growth Intelligence Modules"
        className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-[#181e31] pb-4"
      >
        {[
          { id: 'seo' as const, label: 'Search Console SEO', icon: BarChart3 },
          {
            id: 'content' as const,
            label: `${contentAudit.auditedCanonicalUrls}-URL Content Audit`,
            icon: FileSearch,
          },
          { id: 'monetization' as const, label: 'AdSense & Revenue', icon: Wallet },
          { id: 'performance' as const, label: 'Core Web Vitals & Deploy', icon: Rocket },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white dark:border-[#27d3f0] dark:bg-[#27d3f0] dark:text-[#06070d]'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-[#232b45] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SEARCH CONSOLE INTELLIGENCE */}
      {activeTab === 'seo' && (
        <section className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="seo-dashboard-secret-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Server Admin Secret (SEO_DASHBOARD_SECRET)
                </label>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    id="seo-dashboard-secret-input"
                    type="password"
                    value={adminToken}
                    onChange={(e) => setAdminToken(e.target.value)}
                    placeholder="Enter server bearer secret when configured..."
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="gsc-window-select"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Search Analytics Window
                </label>
                <select
                  id="gsc-window-select"
                  value={gscDays}
                  onChange={(e) => setGscDays(Number(e.target.value) as 7 | 28 | 90)}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
                >
                  <option value={7}>Last 7 Days</option>
                  <option value={28}>Last 28 Days</option>
                  <option value={90}>Last 90 Days</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={fetchSearchConsole}
              disabled={gscLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`h-4 w-4 ${gscLoading ? 'animate-spin' : ''}`} />
              <span>{gscLoading ? 'Querying GSC...' : 'Fetch Live Search Console'}</span>
            </button>
          </div>

          {!gscData?.configured || gscData?.error ? (
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                    {gscData?.configured
                      ? 'Google Search Console Authorization / Connection Required'
                      : 'Google Search Console API Not Configured Yet (Zero Fabricated Metrics)'}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {gscData?.error ||
                      gscData?.reason ||
                      'Live impressions, clicks, CTR, and average position only appear once real Search Console Service Account credentials are configured on Vercel.'}
                  </p>
                </div>
              </div>

              {gscData?.setupSteps && (
                <ol className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1a223b] dark:bg-[#080a12] p-4 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {gscData.setupSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              )}

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Canonical Sitemap URLs Ready:{' '}
                  <strong className="text-slate-900 dark:text-white tabular-nums">
                    {contentAudit.auditedCanonicalUrls}
                  </strong>
                </span>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
                >
                  <span>Inspect /sitemap.xml</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            gscData.summary && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                  <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Indexed / Submitted</p>
                    <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {gscData.summary.indexedUrls ?? '—'} / {gscData.summary.submittedUrls ?? contentAudit.auditedCanonicalUrls}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Organic Impressions</p>
                    <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                      {gscData.summary.impressions.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Organic Clicks</p>
                    <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                      {gscData.summary.clicks.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Average CTR</p>
                    <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {(gscData.summary.ctr * 100).toFixed(2)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Average Position</p>
                    <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-indigo-700 dark:text-[#8b6cff] tabular-nums">
                      {gscData.summary.position.toFixed(1)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 min-w-0">
                  <div className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] overflow-hidden">
                    <div className="border-b border-slate-200 dark:border-[#1a223b] px-5 py-3.5">
                      <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                        High-Performing Landing Pages
                      </h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 dark:border-[#1a223b] text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-2.5">Page URL</th>
                            <th className="px-4 py-2.5 text-right">Clicks</th>
                            <th className="px-4 py-2.5 text-right">Impr.</th>
                            <th className="px-4 py-2.5 text-right">Pos.</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#161c30]">
                          {(gscData.topLandingPages || []).map((row) => (
                            <tr key={row.page}>
                              <td className="px-4 py-2.5 font-mono text-slate-800 dark:text-slate-200 truncate max-w-[240px]">
                                {row.page.replace(/^https?:\/\/[^/]+/, '') || '/'}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-sky-700 dark:text-[#27d3f0]">
                                {row.clicks}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                                {row.impressions}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                                {row.position.toFixed(1)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] overflow-hidden">
                    <div className="border-b border-slate-200 dark:border-[#1a223b] px-5 py-3.5">
                      <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                        Pages Needing Content / CTR Improvement
                      </h2>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 dark:border-[#1a223b] text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-2.5">Page URL</th>
                            <th className="px-4 py-2.5 text-right">Impr.</th>
                            <th className="px-4 py-2.5 text-right">CTR</th>
                            <th className="px-4 py-2.5 text-right">Pos.</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-[#161c30]">
                          {(gscData.pagesNeedingImprovement || []).map((row) => (
                            <tr key={row.page}>
                              <td className="px-4 py-2.5 font-mono text-slate-800 dark:text-slate-200 truncate max-w-[240px]">
                                {row.page.replace(/^https?:\/\/[^/]+/, '') || '/'}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                                {row.impressions}
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-amber-700 dark:text-amber-300">
                                {(row.ctr * 100).toFixed(2)}%
                              </td>
                              <td className="px-4 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300">
                                {row.position.toFixed(1)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )
          )}
          {/* 90-Day Editorial Plan (Planning Roadmap Only — No Automated Publishing) */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] overflow-hidden">
            <div className="border-b border-slate-200 dark:border-[#1a223b] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  Phase 8 Authority Roadmap · 12 Weeks (2 Guides / Week)
                </p>
                <h2 className="mt-0.5 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                  90-Day Editorial Content Calendar ({EDITORIAL_CALENDAR_90_DAY.length} Verified Knowledge Gaps)
                </h2>
              </div>
              <select
                aria-label="Filter 90-day editorial plan by category"
                value={editorialCategoryFilter}
                onChange={(e) => setEditorialCategoryFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
              >
                <option value="All">All Categories (24 Articles)</option>
                {Array.from(new Set(EDITORIAL_CALENDAR_90_DAY.map((i) => i.category))).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-[#1a223b] text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Week</th>
                    <th className="px-4 py-2.5">Pri</th>
                    <th className="px-4 py-2.5">Topic &amp; Search Intent</th>
                    <th className="px-4 py-2.5">Identified Gap &amp; Verification</th>
                    <th className="px-4 py-2.5">Related Runbook</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#161c30]">
                  {EDITORIAL_CALENDAR_90_DAY.filter(
                    (row) => editorialCategoryFilter === 'All' || row.category === editorialCategoryFilter
                  ).map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="px-4 py-3 font-mono whitespace-nowrap text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">W{row.week}</span>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.targetWindow}</p>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold whitespace-nowrap">
                        <span
                          className={
                            row.priority === 'P1'
                              ? 'text-rose-700 dark:text-rose-400'
                              : row.priority === 'P2'
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-sky-700 dark:text-[#27d3f0]'
                          }
                        >
                          {row.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[300px]">
                        <p className="font-semibold text-slate-900 dark:text-white">{row.topic}</p>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          {row.category} · {row.targetAudience}
                        </p>
                      </td>
                      <td className="px-4 py-3 max-w-[340px] text-slate-600 dark:text-slate-300">
                        <p>{row.contentGap}</p>
                        <p className="mt-1 text-[11px] text-sky-700 dark:text-[#27d3f0]">
                          Verify: {row.technicalVerificationRequirements}
                        </p>
                      </td>
                      <td className="px-4 py-3 max-w-[200px]">
                        {row.existingRelatedSlugs[0] && (
                          <Link
                            to={`/issues/${row.existingRelatedSlugs[0]}`}
                            className="font-mono text-[11px] text-indigo-700 dark:text-[#8b6cff] hover:underline break-all"
                          >
                            /issues/{row.existingRelatedSlugs[0]}
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: 359-URL CONTENT QUALITY AUDIT */}
      {activeTab === 'content' && (
        <section className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Audited URLs</p>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {contentAudit.auditedCanonicalUrls}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Clean / Passing</p>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {contentAudit.healthyUrlsCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">High Priority</p>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                {contentAudit.highPriorityCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Outdated Signals</p>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-rose-700 dark:text-rose-400 tabular-nums">
                {contentAudit.outdatedSignalCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Intent Overlaps</p>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                {contentAudit.overlappingIntentCount}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Avg. Base Words</p>
              <p className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-indigo-700 dark:text-[#8b6cff] tabular-nums">
                {contentAudit.averageRunbookWordCount}
              </p>
            </div>
          </div>

          {/* Audit Filters */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-4 grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="audit-search" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Filter by URL, Title, or Category
              </label>
              <input
                id="audit-search"
                type="search"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="e.g., dns, bitlocker, msol, /issues/..."
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="audit-flag-filter" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Editorial Finding Type
              </label>
              <select
                id="audit-flag-filter"
                value={flagFilter}
                onChange={(e) => setFlagFilter(e.target.value as typeof flagFilter)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
              >
                <option value="Action Needed">All Flagged URLs</option>
                <option value="All">All {contentAudit.auditedCanonicalUrls} Canonical URLs</option>
                <option value="Outdated Instruction Signal">Outdated Technical Signal</option>
                <option value="Needs Safety Warning">Missing Safety Warning</option>
                <option value="Needs Command Pairing">Single-Command Runbook (Needs Pairing)</option>
                <option value="Overlapping Search Intent">Overlapping Search Intent</option>
                <option value="Thin Content">Thin Content (&lt;130 words)</option>
                <option value="Needs Screenshot / Example">Needs Example / Visual</option>
                <option value="FAQ Opportunity">FAQ / Extra Diagnostic Opportunity</option>
                <option value="Meta Length Warning">Meta Description Length</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label htmlFor="audit-priority-filter" className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                Priority Level
              </label>
              <select
                id="audit-priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority Only</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
          </div>

          {/* Findings Table */}
          <div className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] overflow-hidden">
            <div className="border-b border-slate-200 dark:border-[#1a223b] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                Manual Editorial Improvement Queue ({filteredAuditRows.length} matching URLs)
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Read-only diagnostics — no automated rewrites or unreviewed publishing
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-[#1a223b] text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Priority</th>
                    <th className="px-4 py-2.5">Canonical URL &amp; Title</th>
                    <th className="px-4 py-2.5">Detected Flags</th>
                    <th className="px-4 py-2.5 text-right">Words</th>
                    <th className="px-4 py-2.5">Recommended Manual Improvement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#161c30]">
                  {filteredAuditRows.slice(0, auditRowLimit).map((item) => (
                    <tr key={item.url} className="align-top">
                      <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                        <span
                          className={
                            item.priority === 'High'
                              ? 'text-rose-700 dark:text-rose-400'
                              : item.priority === 'Medium'
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }
                        >
                          {item.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3 max-w-[260px]">
                        <Link
                          to={item.url}
                          className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline break-all"
                        >
                          {item.url}
                        </Link>
                        <p className="mt-0.5 text-slate-700 dark:text-slate-300 line-clamp-1">
                          {item.title}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300 max-w-[220px]">
                        {item.flags.length > 0 ? item.flags.join(' · ') : 'All checks passing'}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        {item.wordCount}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-[360px]">
                        {item.recommendations.length > 0
                          ? item.recommendations.join(' ')
                          : 'Healthy structure, meta lengths, and internal links.'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {auditRowLimit < filteredAuditRows.length && (
              <div className="border-t border-slate-200 dark:border-[#1a223b] p-4 text-center">
                <button
                  type="button"
                  onClick={() => setAuditRowLimit((prev) => prev + 40)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white cursor-pointer"
                >
                  Show 40 More ({filteredAuditRows.length - auditRowLimit} remaining)
                </button>
              </div>
            )}
          </div>

          {contentAudit.overlapPairs.length > 0 && (
            <div className="min-w-0 rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] overflow-hidden">
              <div className="border-b border-slate-200 dark:border-[#1a223b] px-5 py-3.5">
                <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                  Detected Search Intent Overlap Pairs ({contentAudit.overlapPairs.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 dark:border-[#1a223b] text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">Primary URL</th>
                      <th className="px-4 py-2.5">Peer URL</th>
                      <th className="px-4 py-2.5 text-right">Overlap</th>
                      <th className="px-4 py-2.5">Editorial Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#161c30]">
                    {contentAudit.overlapPairs.slice(0, 15).map((pair) => (
                      <tr key={`${pair.urlA}-${pair.urlB}`} className="align-top">
                        <td className="px-4 py-2.5 font-mono text-sky-700 dark:text-[#27d3f0]">
                          <Link to={pair.urlA} className="hover:underline">
                            {pair.urlA}
                          </Link>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-indigo-700 dark:text-[#8b6cff]">
                          <Link to={pair.urlB} className="hover:underline">
                            {pair.urlB}
                          </Link>
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-semibold">
                          {pair.similarityPercent}%
                        </td>
                        <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">
                          {pair.editorialAction}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: ADSENSE READINESS & ETHICAL REVENUE */}
      {activeTab === 'monetization' && (
        <section className="space-y-8">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#1a223b] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  Google AdSense Policy &amp; Technical Audit
                </p>
                <h2 className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                  {adsenseReport.overallStatus}
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
                {adsenseReport.slotsConfiguredCount}/3 Ad Slots Configured
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {adsenseReport.checks.map((chk) => (
                <div
                  key={chk.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1a223b] dark:bg-[#080a12] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                      {chk.pillar}
                    </h3>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        chk.status === 'Ready'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : chk.status === 'Pending Approval'
                          ? 'text-sky-700 dark:text-[#27d3f0]'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {chk.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {chk.detail}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Next: {chk.nextAction}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Ethical Monetization Matrix */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                Sustainable Monetization Architecture (Core Learning Remains 100% Free)
              </p>
              <h2 className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                Legitimate Revenue Opportunities Beyond Display Ads
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-[#1a223b] text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Revenue Stream</th>
                    <th className="px-4 py-2.5">Audience Fit</th>
                    <th className="px-4 py-2.5">Implementation Path</th>
                    <th className="px-4 py-2.5">Compliance &amp; Free Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#161c30]">
                  {ETHICAL_REVENUE_OPPORTUNITIES.map((item) => (
                    <tr key={item.id} className="align-top">
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white min-w-[180px]">
                        {item.stream}
                        <p className="mt-0.5 font-mono text-[11px] font-normal text-sky-700 dark:text-[#27d3f0]">
                          {item.estimatedMaturity}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {item.audienceFit}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {item.implementationPath}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Core Free
                        </span>
                        <p className="mt-0.5">{item.complianceRequirement}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: LIVE CORE WEB VITALS & DEPLOYMENT CHECKLIST */}
      {activeTab === 'performance' && (
        <section className="space-y-8">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0] inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" />
                  <span>Real Browser PerformanceObserver Telemetry</span>
                </p>
                <h2 className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                  Live Core Web Vitals (Current Session)
                </h2>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Measured directly in-browser (no synthetic estimates)
              </span>
            </div>

            {vitals.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {vitals.map((v) => (
                  <div
                    key={v.name}
                    className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1a223b] dark:bg-[#080a12] p-4 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {v.name}
                      </span>
                      <span
                        className={`font-mono font-semibold ${
                          v.rating === 'good'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : v.rating === 'needs-improvement'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {v.rating}
                      </span>
                    </div>
                    <p className="font-['Sora',sans-serif] text-xl font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                      {v.unit === 'ms' ? `${v.value} ms` : v.value.toFixed(3)}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Target: {v.target}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Interact with the page (click or scroll) to trigger browser PerformanceObserver LCP, INP, and CLS samples.
              </p>
            )}
          </div>

          {/* Interactive Deployment Readiness Checklist */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1e2642] dark:bg-[#0d101b] p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-[#1a223b] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
                  Manual Pre-Push &amp; Production Verification
                </p>
                <h2 className="mt-1 font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                  Vercel &amp; Google Ecosystem Deployment Checklist
                </h2>
              </div>
              <span className="font-mono text-sm font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                {doneDeployCount}/{totalDeployCount} Verified
              </span>
            </div>

            <div className="space-y-6">
              {PRODUCTION_DEPLOYMENT_CHECKLIST.map((group) => (
                <div key={group.id} className="space-y-2.5">
                  <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {group.groupTitle}
                  </h3>
                  <ul className="space-y-2">
                    {group.items.map((item) => {
                      const done = Boolean(checkedDeployItems[item.id]);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => toggleDeployItem(item.id)}
                            aria-pressed={done}
                            className={`w-full rounded-lg border p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                              done
                                ? 'border-emerald-500/60 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                                : 'border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1a223b] dark:bg-[#080a12] dark:hover:border-[#27d3f0]'
                            }`}
                          >
                            {done ? (
                              <CheckSquare className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                            ) : (
                              <Square className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                            )}
                            <div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                                {item.label}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                                {item.verificationNote}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
