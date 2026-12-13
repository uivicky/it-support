import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Search, Sparkles, Terminal } from 'lucide-react';
import { ALL_ISSUES, DOMAIN_GUIDES, DomainGuideConfig } from '../data/issuesIndex';
import { ITCategory } from '../types';
import { searchIssues } from '../utils/searchEngine';
import { CopyButton } from '../components/CopyButton';
import { IssueCard } from '../components/IssueCard';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { ShareBar } from '../components/ShareBar';
import { NewsletterForm } from '../components/NewsletterForm';
import { AdSlot } from '../components/AdSlot';
import { usePageSEO } from '../utils/seo';

interface DomainGuidePageProps {
  guide: DomainGuideConfig;
}

export const DomainGuidePage: React.FC<DomainGuidePageProps> = ({ guide }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ITCategory | 'All'>('All');

  useEffect(() => {
    setSearchQuery('');
    setActiveCategory('All');
  }, [guide.slug]);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Guides', item: '/issues' },
    { name: guide.title, item: guide.route },
  ];

  usePageSEO({
    title: guide.title,
    description: guide.metaDescription,
    canonicalPath: guide.route,
    breadcrumbs,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: guide.title,
      description: guide.metaDescription,
      url: `https://it-support-engg.vercel.app${guide.route}`,
      inLanguage: 'en',
    },
  });

  const domainIssues = useMemo(() => {
    const base = ALL_ISSUES.filter((issue) =>
      guide.categories.includes(issue.category)
    );
    return searchIssues(base, {
      query: searchQuery,
      category: activeCategory,
    });
  }, [guide, searchQuery, activeCategory]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <BreadcrumbNav items={breadcrumbs} />

      {/* Header */}
      <header className="border-b border-slate-200 dark:border-[#181e31] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            Enterprise Domain Playbook
          </p>
          <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
            {guide.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {guide.subtitle}
          </p>
          <div className="pt-2">
            <ShareBar
              title={guide.title}
              canonicalPath={guide.route}
              contentType="domain_guide"
            />
          </div>
        </div>

        <Link
          to={`/ai-assistant?q=${encodeURIComponent(
            `Help me diagnose an issue in ${guide.title}`
          )}`}
          rel="nofollow"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#06070d]"
        >
          <Sparkles className="h-4 w-4" />
          <span>Launch AI Diagnostics</span>
        </Link>
      </header>

      {/* Golden Diagnostic Workflow + Pro Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 shadow-xs dark:shadow-none">
          <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="h-5 w-5 text-indigo-600 dark:text-[#8b6cff]" />
            Golden Diagnostic Sequence
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Run these non-destructive baseline checks first before applying invasive changes.
          </p>

          <div className="mt-5 space-y-4">
            {guide.goldenWorkflow.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1b2238] dark:bg-[#080a12] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {item.stepTitle}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                  <CopyButton text={item.command} />
                </div>
                <pre className="mt-3 overflow-x-auto rounded-md bg-slate-900 dark:bg-[#05060b] px-3 py-2 font-mono text-xs text-[#27d3f0]">
                  <code>{item.command}</code>
                </pre>
              </div>
            ))}
          </div>
        </section>

        <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 flex flex-col justify-between shadow-xs dark:shadow-none">
          <div>
            <h2 className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
              Senior Engineer Rules
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Critical operational guardrails that prevent recurring outages.
            </p>

            <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {guide.proChecklist.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-1" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 border-t border-slate-200 dark:border-[#181e31] pt-5">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Need subnetting math or port numbers while working this ticket?
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                to="/networking-tools"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#121728] dark:text-slate-200 dark:hover:border-[#27d3f0]"
              >
                Networking Calculators
              </Link>
              <Link
                to="/commands"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-500 dark:border-[#242c46] dark:bg-[#121728] dark:text-slate-200 dark:hover:border-[#8b6cff]"
              >
                CLI Commands Library
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Quick Symptom-to-Command Triage Table (Featured Snippet & Fast Scan) */}
      {domainIssues.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] overflow-hidden shadow-xs dark:shadow-none">
          <div className="border-b border-slate-200 dark:border-[#181e31] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {guide.title}: Quick Symptom &amp; First Command Matrix
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Compare top {guide.title.toLowerCase()} symptoms with primary root causes and first verification commands.
              </p>
            </div>
            <Link
              to="/tools"
              className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
            >
              Open Free IT Tools Hub →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 dark:border-[#181e31] bg-slate-50 dark:bg-[#090c16] text-xs uppercase text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">Issue / Symptom</th>
                  <th className="px-5 py-3">Primary Cause</th>
                  <th className="px-5 py-3">First Check Command</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-[#161c2e]">
                {domainIssues.slice(0, 6).map((item) => {
                  const firstCmd = item.commands[0]?.command?.split('\n')[0] || 'Inspect Event / Service Logs';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-[#111627]">
                      <td className="px-5 py-3 font-medium">
                        <Link
                          to={`/issues/${item.slug}`}
                          className="text-sky-700 dark:text-[#27d3f0] hover:underline"
                        >
                          {item.title}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                        {item.possibleCauses[0] || item.category}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-slate-800 dark:text-slate-200">
                        {firstCmd}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Consent-Gated Ad Slot */}
      <AdSlot placement="guide" />

      {/* Domain Runbooks Directory */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-['Sora',sans-serif] text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Step-by-Step Troubleshooting Runbooks ({domainIssues.length})
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <label htmlFor="domain-guide-search" className="sr-only">
              Search within {guide.title}
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              id="domain-guide-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter issues, error codes, commands..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#8b6cff]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter guide categories"
          className="mt-5 flex flex-wrap gap-2"
        >
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeCategory === 'All'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-[#8b6cff] dark:bg-[#8b6cff]/15 dark:text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            All Related Categories
          </button>
          {guide.categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-[#1d2338] dark:bg-[#0d101b] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {domainIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>

      {/* Cross-Platform Playbook Navigation */}
      <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Explore All Platform Playbooks &amp; Full Runbook Directory
          </h2>
          <Link
            to="/issues"
            className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
          >
            Browse All {ALL_ISSUES.length} Issues →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(DOMAIN_GUIDES).map((item) => (
            <Link
              key={item.slug}
              to={item.route}
              className={`rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                item.route === guide.route
                  ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0] dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-500 dark:border-[#1d2540] dark:bg-[#080a12] dark:text-slate-300 dark:hover:border-[#8b6cff]'
              }`}
            >
              {item.title}
            </Link>
          ))}
        </div>
      </section>

      <NewsletterForm compact source={`guide-${guide.slug}`} />
    </div>
  );
};
