import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  GraduationCap,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Square,
  Terminal,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  Wrench,
} from 'lucide-react';
import { ALL_ISSUES } from '../data/issuesIndex';
import { BEGINNER_LESSONS } from '../data/beginnerLessonsData';
import { QUIZ_MODES } from '../data/quizzesData';
import { getRelatedIssues } from '../utils/searchEngine';
import { CopyButton } from '../components/CopyButton';
import { IssueCard } from '../components/IssueCard';
import { IssueCategorySchematic } from '../components/TechVisuals';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { ShareBar } from '../components/ShareBar';
import { NewsletterForm } from '../components/NewsletterForm';
import { AdSlot } from '../components/AdSlot';
import { AutoLinkedText } from '../components/AutoLinkedText';
import { RelatedVideosSection } from '../components/RelatedVideosSection';
import {
  useLearningProgress,
  useSavedSkillAssessment,
} from '../hooks/useLearningProgress';
import {
  buildFaqSchema,
  buildHowToSchema,
  CANONICAL_SITE_ORIGIN,
  CONTENT_LAST_MODIFIED,
  CONTENT_LAST_MODIFIED_ISO,
  usePageSEO,
} from '../utils/seo';
import {
  calculateIssueReadingTime,
  extractAutoInternalLinks,
  getRelatedTroubleshootingVideos,
} from '../utils/articleEnhancements';
import { buildSmartDiscoveryPathway, resolveTopicMapping } from '../utils/contentDiscovery';
import {
  classifyIssueCommand,
  enrichRunbookSEO,
  explainIssueCommand,
} from '../utils/runbookSEO';
import { DEVELOPER_BRANDING } from '../utils/developerBranding';
import { openFeedbackModal } from '../components/DeveloperBranding';
import {
  trackEvent,
  trackRunbookOpened,
  trackTroubleshootingCompleted,
} from '../utils/analytics';

function getBeginnerContextForCategory(category: string): {
  analogy: string;
  quizModeId: string;
  lessonKeywords: string[];
  guideRoute: { label: string; to: string };
} {
  const lower = category.toLowerCase();
  if (lower.includes('dns') || lower.includes('dhcp')) {
    return {
      analogy:
        'Think of DHCP as the hotel front desk handing your computer a room number (IP address), and DNS as the phonebook translating website names into IP numbers. When either breaks, WiFi looks connected while websites refuse to open.',
      quizModeId: 'networking',
      lessonKeywords: ['dns', 'dhcp', 'ip'],
      guideRoute: { label: 'Networking & DNS Guide', to: '/networking-solutions' },
    };
  }
  if (lower.includes('network') || lower.includes('wifi') || lower.includes('vpn')) {
    return {
      analogy:
        'Picture network data like delivery vans driving from your laptop through your router door (Default Gateway) onto internet highways. We test local lanes first, then external highways, so we pinpoint the exact roadblock.',
      quizModeId: 'networking',
      lessonKeywords: ['wifi', 'router', 'network', 'vpn'],
      guideRoute: { label: 'Networking Solutions Guide', to: '/networking-solutions' },
    };
  }
  if (lower.includes('active directory') || lower.includes('group policy') || lower.includes('login')) {
    return {
      analogy:
        'Active Directory is your company’s central security reception desk (Domain Controller). If an employee’s ID badge (password/Kerberos ticket) or office rulebook (Group Policy) gets out of sync, we refresh and unlock it centrally.',
      quizModeId: 'active-directory',
      lessonKeywords: ['active directory', 'windows', 'server'],
      guideRoute: { label: 'Active Directory Guide', to: '/active-directory-guide' },
    };
  }
  if (lower.includes('microsoft 365') || lower.includes('outlook') || lower.includes('email')) {
    return {
      analogy:
        'Cloud email relies on healthy identity tokens, DNS MX/Autodiscover records, and a clean local Outlook profile cache. Checking each link in order fixes stubborn login loops fast.',
      quizModeId: 'windows',
      lessonKeywords: ['email', 'cloud', 'internet'],
      guideRoute: { label: 'Microsoft 365 Guide', to: '/microsoft-365-guide' },
    };
  }
  if (lower.includes('linux')) {
    return {
      analogy:
        'Linux systems run cleanly via modular systemd services, explicit file permissions, and mounted filesystems. Checking journalctl logs and disk usage reveals almost any service outage immediately.',
      quizModeId: 'scenario',
      lessonKeywords: ['operating system', 'server'],
      guideRoute: { label: 'Linux Troubleshooting Guide', to: '/linux-troubleshooting' },
    };
  }
  if (lower.includes('azure') || lower.includes('cloud')) {
    return {
      analogy:
        'Cloud resources obey virtual network boundaries (VNets, NSGs, Private Endpoints) and role-based identity rules. Inspecting effective security rules and routes finds blocked traffic cleanly.',
      quizModeId: 'scenario',
      lessonKeywords: ['cloud', 'server', 'network'],
      guideRoute: { label: 'Azure & Cloud Guide', to: '/azure-cloud-guide' },
    };
  }
  if (lower.includes('hardware') || lower.includes('printer') || lower.includes('storage')) {
    return {
      analogy:
        'Hardware components (CPU, RAM, SSD, and printers) need clean power, cool airflow, free disk breathing room, and healthy driver translators so Windows can talk to the physical device.',
      quizModeId: 'hardware',
      lessonKeywords: ['ram', 'ssd', 'cpu', 'hardware'],
      guideRoute: { label: 'Windows & Hardware Guide', to: '/windows-troubleshooting' },
    };
  }
  if (lower.includes('security') || lower.includes('antivirus') || lower.includes('firewall')) {
    return {
      analogy:
        'Firewalls and endpoint security act like smart security guards checking every door (port) and package. Our goal is to block threats while keeping legitimate work apps flowing safely.',
      quizModeId: 'scenario',
      lessonKeywords: ['cybersecurity', 'firewall', 'vpn'],
      guideRoute: { label: 'Networking & Security Guide', to: '/networking-solutions' },
    };
  }
  return {
    analogy:
      'Even complex computer glitches follow cause-and-effect! Instead of guessing or reinstalling everything, we verify what symptoms match, check system health safely, and apply one targeted fix at a time.',
    quizModeId: 'windows',
    lessonKeywords: ['windows', 'operating system', 'computer'],
    guideRoute: { label: 'Windows Troubleshooting Guide', to: '/windows-troubleshooting' },
  };
}

export const IssueDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [explanationMode, setExplanationMode] = useState<'beginner' | 'engineer'>('beginner');
  const [checkedSymptoms, setCheckedSymptoms] = useState<number[]>([]);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const {
    progress,
    bookmarkedIds,
    markIssueRead,
    viewIssue,
    toggleBookmark,
    voteArticleHelpful,
  } = useLearningProgress();

  const issue = useMemo(
    () =>
      ALL_ISSUES.find(
        (item) => item.slug === slug || item.id.toLowerCase() === slug?.toLowerCase()
      ),
    [slug]
  );

  useEffect(() => {
    setCheckedSymptoms([]);
    setCompletedSteps([]);
    setOpenFaqIdx(0);
    if (issue) {
      viewIssue(issue.id);
      trackRunbookOpened(issue.slug, issue.category, issue.difficulty);
    }
  }, [issue?.id]);

  const relatedIssues = useMemo(
    () => (issue ? getRelatedIssues(ALL_ISSUES, issue, 4) : []),
    [issue]
  );

  // Sequential Previous / Next articles in the same category for deep internal linking
  const { prevInCategory, nextInCategory } = useMemo(() => {
    if (!issue) return { prevInCategory: null, nextInCategory: null };
    const sameCat = ALL_ISSUES.filter((i) => i.category === issue.category);
    const idx = sameCat.findIndex((i) => i.id === issue.id);
    return {
      prevInCategory: idx > 0 ? sameCat[idx - 1] : null,
      nextInCategory: idx >= 0 && idx < sameCat.length - 1 ? sameCat[idx + 1] : null,
    };
  }, [issue]);

  const beginnerContext = useMemo(
    () => getBeginnerContextForCategory(issue?.category || ''),
    [issue?.category]
  );

  const relatedLessons = useMemo(() => {
    if (!issue) return BEGINNER_LESSONS.slice(0, 2);
    const matched = BEGINNER_LESSONS.filter((lesson) =>
      beginnerContext.lessonKeywords.some(
        (kw) =>
          lesson.title.toLowerCase().includes(kw) ||
          lesson.chapter.toLowerCase().includes(kw)
      )
    );
    return (matched.length >= 2 ? matched : BEGINNER_LESSONS).slice(0, 3);
  }, [issue, beginnerContext]);

  const relatedQuizMode = useMemo(
    () =>
      QUIZ_MODES.find((q) => q.id === beginnerContext.quizModeId) || QUIZ_MODES[0],
    [beginnerContext.quizModeId]
  );

  const enrichedSEO = useMemo(
    () => (issue ? enrichRunbookSEO(issue) : null),
    [issue]
  );

  const readingTime = useMemo(
    () => (issue ? calculateIssueReadingTime(issue) : null),
    [issue]
  );

  const autoInternalLinks = useMemo(
    () => (issue ? extractAutoInternalLinks(issue) : []),
    [issue]
  );

  const savedAssessment = useSavedSkillAssessment();

  const topicMapping = useMemo(
    () => (issue ? resolveTopicMapping(issue) : null),
    [issue]
  );

  const discoveryPathway = useMemo(
    () =>
      issue
        ? buildSmartDiscoveryPathway({
            issue,
            progress,
            explanationMode,
            savedAssessment,
          })
        : null,
    [issue, progress, explanationMode, savedAssessment]
  );

  const relatedVideos = useMemo(
    () => (issue ? getRelatedTroubleshootingVideos(issue) : []),
    [issue]
  );

  const jsonLdPayload = useMemo(() => {
    if (!issue || !enrichedSEO || !readingTime) return undefined;
    const canonicalUrl = `${CANONICAL_SITE_ORIGIN}/issues/${issue.slug}`;

    return [
      {
        '@context': 'https://schema.org',
        '@type': ['TechArticle', 'Article'],
        headline: enrichedSEO.searchIntentTitle,
        alternativeHeadline: issue.title,
        description: enrichedSEO.metaDescription,
        proficiencyLevel: issue.difficulty,
        articleSection: issue.category,
        wordCount: readingTime.wordCount,
        timeRequired: readingTime.isoDuration,
        keywords: issue.keywords.join(', '),
        inLanguage: 'en',
          url: canonicalUrl,
          image: `${CANONICAL_SITE_ORIGIN}/og-cover.jpg`,
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
          },
          author: {
            '@type': 'Person',
            name: DEVELOPER_BRANDING.fullCreditName,
            jobTitle: DEVELOPER_BRANDING.role,
            url: CANONICAL_SITE_ORIGIN,
          },
          publisher: {
            '@type': 'Organization',
            name: 'IT SUPPORT',
            url: CANONICAL_SITE_ORIGIN,
            logo: {
              '@type': 'ImageObject',
              url: `${CANONICAL_SITE_ORIGIN}/apple-touch-icon.png`,
            },
          },
          datePublished: '2025-01-01T00:00:00Z',
          dateModified: CONTENT_LAST_MODIFIED,
        },
        buildHowToSchema({
          name: enrichedSEO.primaryH1,
          description: enrichedSEO.metaDescription,
          steps: issue.solutionSteps,
          estimatedTime: issue.estimatedTime,
          url: canonicalUrl,
        }),
        buildFaqSchema(enrichedSEO.faqs),
      ];
    }, [issue, enrichedSEO, readingTime]);

  const breadcrumbs = useMemo(
    () =>
      issue
        ? [
            { name: 'Home', item: '/' },
            { name: 'IT Issues', item: '/issues' },
            {
              name: issue.category,
              item: beginnerContext.guideRoute.to,
            },
            { name: issue.title, item: `/issues/${issue.slug}` },
          ]
        : undefined,
    [issue, beginnerContext.guideRoute.to]
  );

  usePageSEO({
    title: enrichedSEO ? enrichedSEO.searchIntentTitle : 'Troubleshooting Runbook Not Found',
    description: enrichedSEO
      ? enrichedSEO.metaDescription
      : 'The requested troubleshooting runbook could not be found. Browse 325+ verified IT troubleshooting guides on IT SUPPORT.',
    canonicalPath: issue ? `/issues/${issue.slug}` : `/issues/${slug || ''}`,
    robots: !issue ? 'noindex, nofollow' : undefined,
    ogType: issue ? 'article' : 'website',
    publishedTime: issue ? '2025-01-01T00:00:00Z' : undefined,
    modifiedTime: issue ? CONTENT_LAST_MODIFIED_ISO : undefined,
    breadcrumbs,
    jsonLd: jsonLdPayload,
  });

  if (!issue) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Troubleshooting Runbook Not Found
        </h1>
        <p className="mt-3 text-slate-600 dark:text-slate-400">
          The requested issue URL could not be found. Search all {ALL_ISSUES.length} runbooks below.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/issues"
            className="rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#06070d]"
          >
            Browse All IT Issues
          </Link>
        </div>
      </div>
    );
  }

  const isMarkedSolved = (progress.readIssueIds || []).includes(issue.id);
  const isBookmarked = bookmarkedIds.includes(issue.id);

  const difficultyColor =
    issue.difficulty === 'Beginner'
      ? 'text-emerald-700 dark:text-emerald-400'
      : issue.difficulty === 'Intermediate'
      ? 'text-sky-700 dark:text-[#27d3f0]'
      : 'text-indigo-700 dark:text-[#8b6cff]';

  const toggleSymptom = (idx: number) => {
    setCheckedSymptoms((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) => {
      const next = prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx];
      if (next.length === issue.solutionSteps.length && !isMarkedSolved) {
        markIssueRead(issue.id);
        trackTroubleshootingCompleted(issue.slug, issue.category);
        trackEvent('runbook_solved', {
          issue_id: issue.id,
          category: issue.category,
          source: 'step_checklist',
        });
      }
      return next;
    });
  };

  const stepProgressPct =
    issue.solutionSteps.length > 0
      ? Math.round((completedSteps.length / issue.solutionSteps.length) * 100)
      : 0;

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {breadcrumbs && <BreadcrumbNav items={breadcrumbs} />}

      {/* Header + Explanation Mode Switcher */}
      <header className="mt-5 border-b border-slate-200 dark:border-[#181e31] pb-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <Link
              to={beginnerContext.guideRoute.to}
              className="font-semibold text-slate-800 dark:text-slate-200 hover:text-sky-700 dark:hover:text-[#27d3f0]"
            >
              {issue.category}
            </Link>
            <span>·</span>
            <span className={`font-semibold ${difficultyColor}`}>
              {issue.difficulty}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
              <Clock className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
              {readingTime ? `${readingTime.label} · Fix: ${issue.estimatedTime}` : `Est. ${issue.estimatedTime}`}
            </span>
            <span>·</span>
            <span className="text-slate-600 dark:text-slate-400">Reviewed Dec 2026</span>
            {issue.errorCode && (
              <>
                <span>·</span>
                <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0]">
                  Error: {issue.errorCode}
                </span>
              </>
            )}
          </div>

          {/* BEGINNER MODE vs ENGINEER MODE Switcher */}
          <div
            role="group"
            aria-label="Explanation mode switcher"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-[#242e4e] dark:bg-[#0a0d18]"
          >
            <button
              type="button"
              onClick={() => setExplanationMode('beginner')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                explanationMode === 'beginner'
                  ? 'bg-sky-600 text-white dark:bg-[#27d3f0] dark:text-[#06070d]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" />
              <span>Beginner Mode</span>
            </button>
            <button
              type="button"
              onClick={() => setExplanationMode('engineer')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                explanationMode === 'engineer'
                  ? 'bg-indigo-600 text-white dark:bg-[#8b6cff] dark:text-[#06070d]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" />
              <span>Engineer Mode</span>
            </button>
          </div>
        </div>

        <div>
          <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight [text-wrap:balance]">
            {enrichedSEO ? enrichedSEO.primaryH1 : issue.title}
          </h1>

          <p className="mt-3 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            {issue.shortDescription}
          </p>

          {enrichedSEO && (
            <div
              aria-label="Quick Fix Summary"
              className="mt-4 rounded-xl border border-sky-200 bg-sky-50/60 dark:border-[#223055] dark:bg-[#0b1020] px-4 py-3.5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                Quick Resolution Summary (TL;DR)
              </p>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {enrichedSEO.quickAnswerSnippet}
              </p>
            </div>
          )}
        </div>

        {/* Share + Progress Action Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <ShareBar
            title={enrichedSEO ? enrichedSEO.searchIntentTitle : issue.title}
            canonicalPath={`/issues/${issue.slug}`}
          />

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                toggleBookmark(issue.id);
                trackEvent('bookmark_toggled', {
                  issue_id: issue.id,
                  action: isBookmarked ? 'removed' : 'added',
                  source: 'issue_detail',
                });
              }}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'border-sky-600 bg-sky-50 text-sky-800 dark:border-[#27d3f0]/60 dark:bg-[#27d3f0]/15 dark:text-[#27d3f0]'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-sky-600 dark:border-[#253052] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0]'
              }`}
            >
              {isBookmarked ? (
                <BookmarkCheck className="h-4 w-4 shrink-0" />
              ) : (
                <Bookmark className="h-4 w-4 shrink-0" />
              )}
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Guide'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                markIssueRead(issue.id);
                trackTroubleshootingCompleted(issue.slug, issue.category);
                trackEvent('runbook_solved', {
                  issue_id: issue.id,
                  category: issue.category,
                  source: 'manual_button',
                });
              }}
              disabled={isMarkedSolved}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isMarkedSolved
                  ? 'border-emerald-500/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 cursor-default'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-600 hover:text-emerald-700 dark:border-[#253052] dark:bg-[#0d101b] dark:text-white dark:hover:border-emerald-400 cursor-pointer'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {isMarkedSolved ? 'Solved & Saved (+10 XP)' : 'Mark Runbook Solved (+10 XP)'}
              </span>
            </button>
          </div>
        </div>

        {/* Illustrated Issue Overview Banner */}
        <IssueCategorySchematic
          category={issue.category}
          difficulty={issue.difficulty}
          mode={explanationMode}
        />

        {/* Beginner Plain-English Analogy Card */}
        {explanationMode === 'beginner' && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 dark:border-[#233256] dark:bg-[#0e1428] p-4 sm:p-5 space-y-1.5">
            <span className="text-xs font-semibold text-sky-800 dark:text-[#27d3f0]">
              Plain-English Context for {issue.title}
            </span>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {beginnerContext.analogy}{' '}
              {issue.commands[0]
                ? `In this ${issue.category} scenario${issue.errorCode ? ` (${issue.errorCode})` : ''}, start by inspecting live state with \`${issue.commands[0].command.split('\n')[0]}\` before modifying configuration.`
                : `In this ${issue.category} case${issue.errorCode ? ` (${issue.errorCode})` : ''}, verify the first matching symptom below before applying changes.`}
            </p>
          </div>
        )}
      </header>

      {/* Main Content Grid */}
      <div className="mt-8 space-y-8">
        {/* Interactive Checkable Symptoms & Possible Causes */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                <span>Interactive Symptoms Checklist</span>
              </h2>
              <span className="font-mono text-xs text-sky-700 dark:text-[#27d3f0] tabular-nums">
                {checkedSymptoms.length}/{issue.symptoms.length} matched
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Click the symptoms you see in your environment to confirm diagnosis:
            </p>

            <ul className="mt-3.5 space-y-2 text-sm leading-relaxed">
              {issue.symptoms.map((sym, idx) => {
                const isChecked = checkedSymptoms.includes(idx);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleSymptom(idx)}
                      aria-pressed={isChecked}
                      className={`w-full rounded-lg border px-3 py-2 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                        isChecked
                          ? 'border-sky-500 bg-sky-50 text-slate-900 dark:border-[#27d3f0]/50 dark:bg-[#101c30] dark:text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400 dark:border-[#1a2138] dark:bg-[#080a12] dark:text-slate-300 dark:hover:border-[#2a3558]'
                      }`}
                    >
                      {isChecked ? (
                        <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-[#27d3f0]" />
                      ) : (
                        <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                      )}
                      <span>{sym}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
            <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
              <span>
                {explanationMode === 'beginner'
                  ? 'Why Does This Problem Happen?'
                  : 'Possible Root Causes'}
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {explanationMode === 'beginner'
                ? 'Most common everyday reasons behind this glitch:'
                : 'Technical failure vectors ranked by likelihood:'}
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {issue.possibleCauses.map((cause, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1a2138] dark:bg-[#080a12] px-3 py-2 flex items-start gap-2.5"
                >
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-[#8b6cff] mt-0.5 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>
                    <AutoLinkedText text={cause} maxLinks={2} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Guaranteed System Safety Guidance Banner */}
        {(issue.safetyWarning || enrichedSEO?.safetyGuidance) && (
          <div
            role="alert"
            className="rounded-xl border border-amber-400/60 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10 p-4 sm:p-5 flex items-start gap-3.5"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                {issue.safetyWarning ? 'System Safety Warning' : 'Operational Safety Guidance'}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-amber-900/90 dark:text-amber-100/90">
                {issue.safetyWarning || enrichedSEO?.safetyGuidance}
              </p>
            </div>
          </div>
        )}

        {/* Interactive Step-by-Step Troubleshooting Tracker */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Interactive Step-by-Step Troubleshooting Tracker
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Click each step as you complete it to track your live remediation progress.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
              {completedSteps.length} / {issue.solutionSteps.length} Steps Completed ({stepProgressPct}%)
            </span>
          </div>

          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#161c30]">
            <div
              className="h-full bg-gradient-to-r from-[#0284c7] to-[#6d4aff] dark:from-[#27d3f0] dark:to-[#8b6cff] transition-all duration-200"
              style={{ width: `${stepProgressPct}%` }}
            />
          </div>

          <ol className="mt-5 space-y-3">
            {issue.solutionSteps.map((step, index) => {
              const done = completedSteps.includes(index);
              return (
                <li key={index}>
                  <button
                    type="button"
                    onClick={() => toggleStep(index)}
                    aria-pressed={done}
                    className={`w-full rounded-xl border p-4 text-left flex items-start gap-3.5 transition-colors cursor-pointer ${
                      done
                        ? 'border-emerald-500/60 bg-emerald-50 dark:border-emerald-500/45 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-slate-50 hover:border-indigo-400 dark:border-[#1d2540] dark:bg-[#080a12] dark:hover:border-[#8b6cff]/50'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums ${
                        done
                          ? 'border-emerald-600 bg-emerald-100 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'border-slate-300 bg-white text-sky-700 dark:border-[#2a3454] dark:bg-[#14192b] dark:text-[#27d3f0]'
                      }`}
                    >
                      {done ? '✓' : index + 1}
                    </span>
                    <div className="flex-1">
                      <p
                        className={`text-sm sm:text-base leading-relaxed ${
                          done
                            ? 'text-emerald-950 dark:text-emerald-100'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {step}
                      </p>
                      {explanationMode === 'beginner' && index === 0 && (
                        <span className="mt-1.5 block text-xs text-sky-700 dark:text-[#27d3f0]">
                          Beginner Tip: Start here first—this quick check solves a huge share of tickets without changing system settings.
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        {/* CMD / PowerShell / Linux Commands */}
        <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Terminal className="h-5 w-5 text-indigo-600 dark:text-[#8b6cff]" />
                <span>Verified Diagnostic &amp; Remediation Commands</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Always run <span className="font-semibold text-emerald-700 dark:text-emerald-400">Read-Only Diagnostic</span> commands first to gather evidence before executing configuration changes.
              </p>
            </div>
            <Link
              to="/commands"
              className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
            >
              Practice Safely in Simulated Terminal →
            </Link>
          </div>

          {explanationMode === 'beginner' && (
            <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 dark:border-[#222d4e] dark:bg-[#090d19] px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-sky-700 dark:text-[#27d3f0]">How to open the terminal safely:</strong> On Windows, press the <strong>Start</strong> button, type <strong>cmd</strong> or <strong>PowerShell</strong>, right-click it, and choose <strong>Run as administrator</strong> when elevated permissions are noted below.
            </p>
          )}

          <div className="mt-5 space-y-4">
            {issue.commands.map((cmd, idx) => {
              const classification = classifyIssueCommand(cmd);
              return (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 bg-slate-900 dark:border-[#1e2640] dark:bg-[#070911] overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 dark:border-[#181f35] bg-slate-800 dark:bg-[#0b0e1a] px-4 py-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                      <span className="font-mono font-semibold text-[#27d3f0]">
                        {cmd.shell}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                          classification.mode === 'Read-Only Diagnostic'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : classification.mode === 'Verification / Test'
                            ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {classification.mode}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {classification.privilege}
                      </span>
                      {cmd.note && (
                        <>
                          <span>·</span>
                          <span>{cmd.note}</span>
                        </>
                      )}
                    </div>
                    <CopyButton text={cmd.command} label="Copy Command" />
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs sm:text-sm leading-relaxed text-slate-100">
                    <code>{cmd.command}</code>
                  </pre>
                  <div className="border-t border-slate-800 dark:border-[#181f35] bg-slate-950/60 dark:bg-[#090c17] px-4 py-2 text-xs text-slate-300 leading-relaxed">
                    <span className="font-semibold text-[#27d3f0]">Plain-English Explanation: </span>
                    {explainIssueCommand(cmd, issue.category)}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Expected Result & Prevention Tips */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
            <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Expected Result</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {issue.expectedResult}
            </p>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
            <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
              <span>Prevention Tips</span>
            </h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {issue.preventionTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    •
                  </span>
                  <span>
                    <AutoLinkedText text={tip} maxLinks={1} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Consent-Gated Ad Slot */}
        <AdSlot placement="article" />

        {/* Interactive Article Helpfulness Check */}
        <section
          aria-label="Runbook helpfulness feedback"
          className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="font-['Sora',sans-serif] text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Did this troubleshooting runbook help resolve your issue?
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {progress.articleFeedback?.[issue.id] === 'helpful'
                ? 'Thanks for confirming! Glad this runbook solved your ticket.'
                : progress.articleFeedback?.[issue.id] === 'not_helpful'
                ? 'Thanks for letting us know—click Suggest Update to tell us which step needs improvement.'
                : 'Your feedback helps prioritize technical command reviews and step updates.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                voteArticleHelpful(issue.id, 'helpful');
                trackEvent('article_helpful_feedback', {
                  content_id: issue.slug,
                  content_category: issue.category,
                  helpful: true,
                });
              }}
              aria-pressed={progress.articleFeedback?.[issue.id] === 'helpful'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                progress.articleFeedback?.[issue.id] === 'helpful'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-emerald-500 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-200'
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>Yes, helpful</span>
            </button>
            <button
              type="button"
              onClick={() => {
                voteArticleHelpful(issue.id, 'not_helpful');
                trackEvent('article_helpful_feedback', {
                  content_id: issue.slug,
                  content_category: issue.category,
                  helpful: false,
                });
              }}
              aria-pressed={progress.articleFeedback?.[issue.id] === 'not_helpful'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                progress.articleFeedback?.[issue.id] === 'not_helpful'
                  ? 'border-amber-600 bg-amber-50 text-amber-800 dark:border-amber-400 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-amber-500 dark:border-[#242c46] dark:bg-[#080a12] dark:text-slate-200'
              }`}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
              <span>Needs improvement</span>
            </button>
            {progress.articleFeedback?.[issue.id] === 'not_helpful' && (
              <button
                type="button"
                onClick={openFeedbackModal}
                className="rounded-lg bg-indigo-600 dark:bg-[#8b6cff] px-3 py-2 text-xs font-semibold text-white dark:text-[#06070d] cursor-pointer"
              >
                Suggest Update
              </button>
            )}
          </div>
        </section>

        {/* Verification Procedure & Advanced Diagnostics */}
        {enrichedSEO && (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
                <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Verification &amp; Remediation Validation</span>
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {enrichedSEO.verificationProcedure.map((vStep, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-sky-700 dark:text-[#27d3f0] mt-0.5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{vStep}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
                <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                  <span>Advanced Enterprise Isolation</span>
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {enrichedSEO.advancedDiagnostics.map((diag, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-[#8b6cff] mt-0.5">
                        •
                      </span>
                      <span>{diag}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {enrichedSEO.troubleshootingAlternatives.length > 0 && (
              <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6">
                <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Troubleshooting Alternatives &amp; Escalation Options</span>
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {enrichedSEO.troubleshootingAlternatives.map((alt, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-sky-700 dark:text-[#27d3f0] mt-0.5 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span>{alt}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Real-World Example, Common Mistakes & Engineering Conclusion */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-2.5">
                <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Real-World Ticket Example</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {enrichedSEO.realWorldExample}
                </p>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-2.5">
                <h2 className="font-['Sora',sans-serif] text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>Common Mistakes to Avoid</span>
                </h2>
                <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {enrichedSEO.commonMistakes.map((mistake, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                        !
                      </span>
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#0a0d18] p-5">
              <h2 className="font-['Sora',sans-serif] text-sm font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                Runbook Summary
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {enrichedSEO.conclusionSummary}
              </p>
            </section>
          </>
        )}

        {/* Frequently Asked Questions (Interactive Accordion + Schema) */}
        {enrichedSEO && enrichedSEO.faqs.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-sky-700 dark:text-[#27d3f0]" />
              <h2 className="font-['Sora',sans-serif] text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Frequently Asked Questions — {issue.title}
              </h2>
            </div>
            <div className="space-y-2.5 pt-1">
              {enrichedSEO.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-slate-50 dark:border-[#1f2742] dark:bg-[#080a13] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-semibold text-slate-900 dark:text-[#e9ebf7]">
                        {faq.question}
                      </h3>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-sky-700 dark:text-[#27d3f0]' : ''
                        }`}
                      />
                    </button>
                    <div
                      className={`border-t border-slate-200 dark:border-[#192038] px-4 py-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed ${
                        isOpen ? 'block' : 'hidden'
                      }`}
                    >
                      {faq.answer}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Study Outlines & External Video Searches */}
        <RelatedVideosSection
          videos={relatedVideos}
          heading={`Study Outlines & Related Tutorials — ${issue.category}`}
          subheading="Inspect step-by-step diagnostic study outlines or launch external YouTube tutorial searches."
        />

        {/* Smart Topic- & Level-Aware Next-Step Learning Pathway */}
        {discoveryPathway && (
          <section
            aria-label="Smart Next-Step Learning Path"
            className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  Guided Learning Progression · {discoveryPathway.learnerLevel} View
                </p>
                <h2 className="mt-0.5 font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Next Steps for {discoveryPathway.topicLabel}</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {discoveryPathway.adaptationReason}
                </p>
              </div>
              <Link
                to="/my-learning"
                rel="nofollow"
                className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline whitespace-nowrap shrink-0"
              >
                Open My Learning Dashboard →
              </Link>
            </div>

            <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {discoveryPathway.steps.map((step) => (
                <li key={step.id} className="flex">
                  <Link
                    to={step.to}
                    className={`w-full rounded-lg border p-3.5 flex flex-col justify-between transition-colors ${
                      step.isCurrent
                        ? 'border-sky-600 bg-sky-50/70 dark:border-[#27d3f0]/60 dark:bg-[#0e192c]'
                        : step.completed
                        ? 'border-emerald-500/50 bg-emerald-50/60 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a13] dark:hover:border-[#27d3f0]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 text-[11px] font-mono">
                        <span
                          className={`font-semibold ${
                            step.completed
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-indigo-700 dark:text-[#8b6cff]'
                          }`}
                        >
                          0{step.stepNumber} · {step.stageLabel}
                        </span>
                        {step.completed && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                        {step.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {step.subtitle}
                      </p>
                    </div>
                    {!step.isCurrent && (
                      <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-[#27d3f0]">
                        <span>{step.completed ? 'Review' : 'Continue'}</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Automatic Internal Linking: Matched Career Roadmaps, Guides & Interactive Tools */}
        {autoInternalLinks.length > 0 && (
          <section
            aria-label="Automatically linked career roadmaps and tools"
            className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                <span>Connected Career Roadmaps, Guides &amp; Interactive Labs</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {autoInternalLinks.map((link) => (
                <Link
                  key={link.id}
                  to={link.to}
                  className="group rounded-lg border border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a13] p-3.5 dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-mono font-semibold text-indigo-700 dark:text-[#8b6cff]">
                      {link.type}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]">
                      {link.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {link.reason}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Official Vendor Documentation References */}
        {enrichedSEO && enrichedSEO.officialReferences.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                <span>Official Technical References &amp; Standards</span>
              </h2>
              <button
                type="button"
                onClick={openFeedbackModal}
                className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline cursor-pointer"
              >
                Report Correction or Suggest Improvement
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified documentation from official platform vendors and technical standards:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {enrichedSEO.officialReferences.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1e2642] dark:bg-[#080a13] p-3.5 dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-[#27d3f0] group-hover:underline">
                      <span className="truncate">{ref.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 ml-1.5 opacity-80" />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {ref.note}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Internal Category Sequential Navigation + Hub Link */}
        <section
          aria-label="Category runbook navigation"
          className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-400">
              Continue exploring {issue.category}
            </span>
            <Link
              to={beginnerContext.guideRoute.to}
              className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline"
            >
              Open {beginnerContext.guideRoute.label} →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {prevInCategory ? (
              <Link
                to={`/issues/${prevInCategory.slug}`}
                className="group rounded-lg border border-slate-200 bg-slate-50 p-3.5 hover:border-indigo-500 dark:border-[#1d2540] dark:bg-[#080a12] dark:hover:border-[#8b6cff] transition-colors"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <ArrowLeft className="h-3 w-3" />
                  Previous in {issue.category}
                </span>
                <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-[#8b6cff]">
                  {prevInCategory.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextInCategory && (
              <Link
                to={`/issues/${nextInCategory.slug}`}
                className="group rounded-lg border border-slate-200 bg-slate-50 p-3.5 hover:border-sky-600 dark:border-[#1d2540] dark:bg-[#080a12] dark:hover:border-[#27d3f0] transition-colors sm:text-right"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Next in {issue.category}
                  <ArrowRight className="h-3 w-3" />
                </span>
                <p className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]">
                  {nextInCategory.title}
                </p>
              </Link>
            )}
          </div>
        </section>

        {/* Ask AI About This Issue */}
        <section className="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-sky-50 dark:border-[#8b6cff]/40 dark:bg-gradient-to-r dark:from-[#131127] dark:to-[#0c1824] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-['Sora',sans-serif] text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
              Need Custom Help or Want This Issue Explained Step by Step?
            </h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Launch IT SUPPORT AI with <strong>{issue.title}</strong> pre-loaded for deeper log triage or beginner Q&amp;A.
            </p>
          </div>
          <Link
            to={`/ai-assistant?mode=${explanationMode === 'beginner' ? 'tutor' : 'troubleshoot'}&q=${encodeURIComponent(
              explanationMode === 'beginner'
                ? `Explain "${issue.title}" (${issue.category}) in simple beginner terms and walk me through fixing it safely.`
                : `I am troubleshooting "${issue.title}" (${issue.category}), tried the initial steps, and need deeper isolation.`
            )}`}
            rel="nofollow"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2.5 text-sm font-semibold text-white dark:text-[#06070d] whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            <span>Ask AI About This Issue</span>
          </Link>
        </section>

        {/* Related Lessons & Related Quizzes */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 space-y-4">
            <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
              <span>Related Beginner Lessons</span>
            </h2>
            <div className="space-y-2.5">
              {relatedLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  to={`/beginners?lesson=${lesson.id}`}
                  className="group rounded-lg border border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#1c243d] dark:bg-[#080a12] p-3 flex items-center justify-between gap-3 dark:hover:border-[#27d3f0] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-sky-700 dark:text-[#27d3f0] tabular-nums">
                      Lesson {lesson.number} · {lesson.chapter}
                    </span>
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {lesson.title}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]" />
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                <span>Related Interactive Quizzes &amp; Simulator</span>
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Test your understanding of <strong>{issue.category}</strong> with instant feedback, XP rewards, and live ticket scenarios:
              </p>
            </div>

            <div className="space-y-2.5">
              <Link
                to={`/challenges?mode=${relatedQuizMode.id}`}
                className="group rounded-lg border border-slate-200 bg-slate-50 hover:border-indigo-500 dark:border-[#242e4e] dark:bg-[#080a12] p-3.5 flex items-center justify-between gap-3 dark:hover:border-[#8b6cff] transition-colors"
              >
                <div>
                  <span className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff]">
                    Recommended Quiz Mode
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {relatedQuizMode.title} (+XP)
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-indigo-600 dark:text-[#8b6cff]" />
              </Link>

              <Link
                to={topicMapping ? topicMapping.advancedLabTo : '/simulator?mode=labs'}
                className="group rounded-lg border border-slate-200 bg-slate-50 hover:border-sky-600 dark:border-[#242e4e] dark:bg-[#080a12] p-3.5 flex items-center justify-between gap-3 dark:hover:border-[#27d3f0] transition-colors"
              >
                <div>
                  <span className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                    Interactive Technical Sandbox
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {topicMapping ? topicMapping.advancedLabLabel : '10 Real-World IT Support Labs'}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-sky-700 dark:text-[#27d3f0]" />
              </Link>

              <Link
                to={topicMapping ? topicMapping.jobPrepTo : '/job-preparation'}
                className="group rounded-lg border border-slate-200 bg-slate-50 hover:border-emerald-600 dark:border-[#242e4e] dark:bg-[#080a12] p-3.5 flex items-center justify-between gap-3 dark:hover:border-emerald-400 transition-colors"
              >
                <div>
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Career &amp; Interview Readiness
                  </span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {topicMapping ? topicMapping.jobPrepLabel : 'Job Preparation Center'}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
              </Link>
            </div>
          </div>
        </section>

        {/* Related Issues */}
        <section className="pt-6 border-t border-slate-200 dark:border-[#181e31]">
          <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
            Related Troubleshooting Runbooks
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {relatedIssues.map((rel) => (
              <IssueCard key={rel.id} issue={rel} />
            ))}
          </div>
        </section>

        {/* Newsletter Digest Capture */}
        <NewsletterForm compact source="issue_detail" />
      </div>
    </article>
  );
};
