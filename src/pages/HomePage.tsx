import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Cloud,
  Cpu,
  Flame,
  GraduationCap,
  HardDrive,
  Headphones,
  Layers,
  Lock,
  Network,
  Play,
  Search,
  Shield,
  Sparkles,
  Terminal,
  TrendingUp,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import beginnerImg from '../assets/images/level_complete_beginner_1793481764840.jpg';
import learnerImg from '../assets/images/level_it_learner_1793481765578.jpg';
import proImg from '../assets/images/level_it_professional_1793481765438.jpg';
import { ALL_CATEGORIES, ALL_ISSUES } from '../data/issuesIndex';
import { BEGINNER_LESSONS } from '../data/beginnerLessonsData';
import { SIMULATOR_SCENARIOS } from '../data/simulatorData';
import { VISUAL_LEARNING_LABS } from '../data/learningLabData';
import { CAREER_ROADMAPS } from '../data/careerRoadmapsData';
import { QUIZ_MODES } from '../data/quizzesData';
import {
  CERTIFICATION_ROADMAP,
  HOME_FAQS,
  POPULAR_ISSUE_IDS,
  TRENDING_ISSUE_IDS,
} from '../data/certificationRoadmapData';
import {
  getSearchSuggestions,
  POPULAR_SEARCH_EXAMPLES,
} from '../utils/searchEngine';
import { getRelatedTroubleshootingVideos } from '../utils/articleEnhancements';
import {
  trackSearchResultClicked,
  trackSearchUsed,
} from '../utils/analytics';
import { IssueCard } from '../components/IssueCard';
import { AboutDeveloperSection } from '../components/DeveloperBranding';
import { DailyChallengeWidget } from '../components/DailyChallengeWidget';
import { NewsletterForm } from '../components/NewsletterForm';
import { RelatedVideosSection } from '../components/RelatedVideosSection';
import { AdSlot } from '../components/AdSlot';
import {
  useLearningProgress,
  useSavedSkillAssessment,
} from '../hooks/useLearningProgress';
import {
  buildFaqSchema,
  buildOrganizationSchema,
  usePageSEO,
} from '../utils/seo';
import { ITCategory } from '../types';

const HERO_FLOW_NODES = [
  {
    step: '01',
    title: 'Your Laptop',
    subtitle: 'IP: 192.168.1.25',
    detail: 'Browser prepares an HTTPS request & checks local WiFi IP lease.',
    icon: Cpu,
  },
  {
    step: '02',
    title: 'WiFi Router',
    subtitle: 'Gateway: 192.168.1.1',
    detail: 'Translates private LAN IP to Public WAN IP via NAT.',
    icon: Wifi,
  },
  {
    step: '03',
    title: 'DNS Server',
    subtitle: 'Resolver: 1.1.1.1',
    detail: 'Looks up the website domain name and returns the server IP.',
    icon: Network,
  },
  {
    step: '04',
    title: 'Cloud Server',
    subtitle: 'HTTPS Port 443',
    detail: 'Completes TLS encryption and streams the webpage in 40ms!',
    icon: Cloud,
  },
];

const QUICK_CATEGORY_TABS: ('All' | ITCategory)[] = [
  'All',
  'Windows 10 & Windows 11',
  'Networking & TCP/IP',
  'DNS & DHCP',
  'Active Directory',
  'Microsoft 365',
  'Linux',
  'Azure & Cloud',
  'VPN & Remote Access',
];

const EXPLORE_TECH_DOMAINS = [
  {
    title: 'Windows 10 & 11',
    desc: 'Boot repairs, BSOD codes, Registry, BitLocker & Windows Update fixes.',
    to: '/windows-troubleshooting',
    icon: Cpu,
  },
  {
    title: 'Networking & WiFi',
    desc: 'IPv4 subnetting, DNS, DHCP DORA, VLAN trunks, routing & packet loss.',
    to: '/networking-solutions',
    icon: Network,
  },
  {
    title: 'Hardware & Printers',
    desc: 'CPU thermals, RAM/NVMe diagnostics, docking stations & Print Spooler.',
    to: '/windows-troubleshooting',
    icon: HardDrive,
  },
  {
    title: 'Active Directory',
    desc: 'Domain Controllers, Kerberos tickets, Event ID 4740 lockouts & GPOs.',
    to: '/active-directory-guide',
    icon: Shield,
  },
  {
    title: 'Microsoft 365',
    desc: 'Entra ID MFA, Exchange Online mail flow, Teams & Outlook profiles.',
    to: '/microsoft-365-guide',
    icon: Layers,
  },
  {
    title: 'Linux Systems',
    desc: 'Systemd services, disk space / inode rescue, permissions & SSH.',
    to: '/linux-troubleshooting',
    icon: Terminal,
  },
  {
    title: 'Azure & Cloud',
    desc: 'VNets, NSGs, Private Endpoints, hybrid sync & Windows Server.',
    to: '/azure-cloud-guide',
    icon: Cloud,
  },
  {
    title: 'Windows Server & Backups',
    desc: 'Failover clusters, Hyper-V/VMware, VSS writers, RAID storage & RDP.',
    to: '/windows-server-guide',
    icon: Lock,
  },
];

export const HomePage: React.FC = () => {
  const [searchInput, setSearchInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [heroNodeIdx, setHeroNodeIdx] = useState(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<'All' | ITCategory>('All');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  const { progress, levelInfo, badgeCatalog, bookmarkedIds, weeklyCompletedCount } =
    useLearningProgress();

  const recentViewedIssues = useMemo(
    () =>
      (progress.recentIssueIds || [])
        .map((id) => ALL_ISSUES.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
        .slice(0, 4),
    [progress.recentIssueIds]
  );

  const bookmarkedIssuesPreview = useMemo(
    () =>
      bookmarkedIds
        .map((id) => ALL_ISSUES.find((item) => item.id === id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
        .slice(0, 3),
    [bookmarkedIds]
  );

  const recordedQuizEntries = useMemo(
    () =>
      Object.entries(progress.completedQuizModes || {})
        .filter(([modeId]) => modeId !== 'daily-spot')
        .slice(0, 3)
        .map(([modeId, rec]) => ({
          modeId,
          title: QUIZ_MODES.find((m) => m.id === modeId)?.title || modeId,
          bestScore: rec.bestScore,
          total: rec.total,
        })),
    [progress.completedQuizModes]
  );

  const weeklyTarget = progress.weeklyGoalTarget || 5;
  const weeklyPct = Math.min(100, Math.round((weeklyCompletedCount / weeklyTarget) * 100));

  const homeVideos = useMemo(
    () => getRelatedTroubleshootingVideos(ALL_ISSUES[0]),
    []
  );

  const homeJsonLd = useMemo(
    () => [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'IT SUPPORT',
        alternateName: 'Your Complete IT Troubleshooting Guide',
        url: 'https://it-support-engg.vercel.app/',
        description:
          'Public IT troubleshooting knowledge base with 325+ real-world step-by-step solutions, Windows/Linux/AD/M365 guides, IT commands library, subnet calculators, interview prep, certification roadmap, and IT SUPPORT AI.',
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://it-support-engg.vercel.app/issues?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      buildOrganizationSchema(),
      buildFaqSchema(HOME_FAQS),
    ],
    []
  );

  usePageSEO({
    title: 'IT SUPPORT — IT Troubleshooting Guide, Labs & Roadmaps',
    description:
      'Solve 325+ real-world Windows, Networking, Active Directory, M365, Linux, and Azure issues with step-by-step fixes, challenges, and IT SUPPORT AI.',
    canonicalPath: '/',
    jsonLd: homeJsonLd,
  });

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setHeroNodeIdx((prev) => (prev + 1) % HERO_FLOW_NODES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const liveSuggestions = useMemo(
    () => getSearchSuggestions(ALL_ISSUES, searchInput, 6),
    [searchInput]
  );

  const trendingIssues = useMemo(() => {
    const picked = TRENDING_ISSUE_IDS.map((id) =>
      ALL_ISSUES.find((i) => i.id === id)
    ).filter((i): i is NonNullable<typeof i> => Boolean(i));
    return picked.length >= 6 ? picked.slice(0, 6) : ALL_ISSUES.slice(0, 6);
  }, []);

  const filteredPopularIssues = useMemo(() => {
    if (activeCategoryTab === 'All') {
      const picked = POPULAR_ISSUE_IDS.map((id) =>
        ALL_ISSUES.find((i) => i.id === id)
      ).filter((i): i is NonNullable<typeof i> => Boolean(i));
      return (picked.length >= 6 ? picked : ALL_ISSUES).slice(0, 6);
    }
    return ALL_ISSUES.filter((i) => i.category === activeCategoryTab).slice(0, 6);
  }, [activeCategoryTab]);

  const resumeLesson = useMemo(() => {
    if (progress.lastVisitedLessonId) {
      return (
        BEGINNER_LESSONS.find((l) => l.id === progress.lastVisitedLessonId) ||
        BEGINNER_LESSONS[0]
      );
    }
    const nextUnfinished = BEGINNER_LESSONS.find(
      (l) => !progress.completedLessonIds.includes(l.id)
    );
    return nextUnfinished || BEGINNER_LESSONS[0];
  }, [progress.lastVisitedLessonId, progress.completedLessonIds]);

  const savedAssessment = useSavedSkillAssessment();

  const targetCareerTrack = useMemo(
    () =>
      CAREER_ROADMAPS.find((r) => r.id === progress.targetRoadmapId) ||
      CAREER_ROADMAPS[1] ||
      CAREER_ROADMAPS[0],
    [progress.targetRoadmapId]
  );

  const isReturningVisitor =
    recentViewedIssues.length > 0 ||
    bookmarkedIds.length > 0 ||
    progress.completedLessonIds.length > 0 ||
    progress.solvedScenarioIds.length > 0 ||
    progress.exploredLabIds.length > 0 ||
    Boolean(savedAssessment);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (q) {
      trackSearchUsed(q.length, liveSuggestions.length, 'home_hero');
    }
    navigate(q ? `/issues?q=${encodeURIComponent(q)}` : '/issues');
  };

  const learningLevels = [
    {
      id: 'beginner',
      badge: 'Level 01 · Zero Prior Knowledge',
      title: 'Complete Beginner',
      quote: '“I don’t know much about computers.”',
      desc: 'Learn computer basics, Windows, internet, hardware, WiFi, and simple everyday troubleshooting with visual diagrams and analogies.',
      img: beginnerImg,
      ctaLabel: 'Start Beginner Path',
      to: '/beginners',
      secondaryLabel: 'Visual Lab',
      secondaryTo: '/learning-lab',
    },
    {
      id: 'learner',
      badge: 'Level 02 · Career Builder',
      title: 'IT Learner',
      quote: '“I want to become an IT Support Engineer.”',
      desc: 'Master networking, DNS/DHCP, Active Directory, Windows 11, Microsoft 365, and solve realistic helpdesk tickets step by step.',
      img: learnerImg,
      ctaLabel: 'Launch Simulator',
      to: '/simulator',
      secondaryLabel: 'IT Quizzes',
      secondaryTo: '/challenges',
    },
    {
      id: 'pro',
      badge: 'Level 03 · Engineer & SysAdmin',
      title: 'IT Professional',
      quote: '“I want to improve my technical skills.”',
      desc: 'Explore advanced commands, server administration, cloud, cybersecurity, and real-world scenarios across 325+ verified enterprise runbooks.',
      img: proImg,
      ctaLabel: '325+ Runbooks',
      to: '/issues',
      secondaryLabel: 'CLI Trainer',
      secondaryTo: '/commands',
    },
  ];

  const completedStages = progress.completedRoadmapStageIds || [];
  const readIssuesCount = progress.readIssueIds?.length || 0;

  return (
    <div className="space-y-16 sm:space-y-20 pb-8">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100/70 dark:border-[#181f36] dark:bg-[radial-gradient(ellipse_at_top,#181d3a_0%,#080b16_58%,#06070d_100%)] pt-10 pb-14 sm:pt-14 sm:pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden dark:block absolute -top-28 left-1/2 -translate-x-1/2 h-72 w-[42rem] rounded-full bg-gradient-to-r from-[#8b6cff]/20 via-[#27d3f0]/15 to-transparent blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
            {/* Hero Left Copy + Search + CTAs */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                IT SUPPORT · Knowledge Base &amp; Interactive Career Academy
              </p>

              <h1 className="font-['Sora',sans-serif] text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-slate-900 dark:text-[#e9ebf7] leading-[1.12] [text-wrap:balance]">
                Solve Real IT Problems.{' '}
                <span className="bg-gradient-to-r from-[#6d4aff] via-[#2563eb] to-[#0284c7] dark:from-[#8b6cff] dark:via-[#6fa8ff] dark:to-[#27d3f0] bg-clip-text text-transparent">
                  Master Every Ticket.
                </span>
              </h1>

              <p className="max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                Search {ALL_ISSUES.length}+ step-by-step troubleshooting runbooks, inspect interactive network flows, pass daily challenges, and build job-ready skills—100% free with zero login walls.
              </p>

              {/* Main Search Bar */}
              <div className="relative max-w-2xl pt-1">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <label htmlFor="hero-it-search" className="sr-only">
                    Search troubleshooting articles, error codes, or commands
                  </label>
                  <Search className="pointer-events-none absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-sky-700 dark:text-[#27d3f0]" />
                  <input
                    id="hero-it-search"
                    type="search"
                    value={searchInput}
                    onFocus={() => setFocused(true)}
                    onBlur={() => window.setTimeout(() => setFocused(false), 180)}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search error codes (0x80070005), symptoms, or commands..."
                    className="w-full rounded-xl border border-slate-300 bg-white pl-10 sm:pl-12 pr-24 sm:pr-28 py-3.5 sm:py-4 text-xs sm:text-base text-slate-900 placeholder:text-slate-500 shadow-sm focus:border-indigo-600 focus:outline-none dark:border-[#283252] dark:bg-[#0c1020]/95 dark:text-white dark:placeholder:text-slate-400 dark:shadow-xl dark:focus:border-[#8b6cff]"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer"
                  >
                    Search
                  </button>
                </form>

                {/* Live Autocomplete Suggestions */}
                {focused && liveSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 z-30 mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-[#263154] dark:bg-[#0d1120]">
                    {liveSuggestions.map((item) => (
                      <Link
                        key={item.id}
                        to={`/issues/${item.slug}`}
                        onClick={() =>
                          trackSearchResultClicked(item.slug, item.category, 'home_hero_autocomplete')
                        }
                        className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-800 hover:bg-slate-100 hover:text-sky-700 dark:text-slate-200 dark:hover:bg-[#161d35] dark:hover:text-[#27d3f0]"
                      >
                        <span className="truncate font-medium">{item.title}</span>
                        <span className="shrink-0 text-xs font-mono text-slate-500 dark:text-slate-400">
                          {item.errorCode || item.category}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Primary Hero CTAs (Single Dominant Action + Clean Secondary) */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/issues"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-3 text-sm font-bold text-white dark:text-[#06070d] shadow-md hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Explore {ALL_ISSUES.length}+ Runbooks</span>
                </Link>

                <Link
                  to="/beginners"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#2a3558] dark:bg-[#151827] dark:text-[#e9ebf7] dark:hover:border-[#27d3f0] transition-colors whitespace-nowrap"
                >
                  <Play className="h-4 w-4 shrink-0 text-sky-700 dark:text-[#27d3f0]" />
                  <span>Start Beginner Path</span>
                </Link>

                <Link
                  to="/ai-assistant"
                  className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-900 hover:border-indigo-500 dark:border-[#8b6cff]/50 dark:bg-[#171330] dark:text-[#e9ebf7] dark:hover:border-[#8b6cff] transition-colors whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-indigo-600 dark:text-[#8b6cff]" />
                  <span>Ask IT SUPPORT AI</span>
                </Link>
              </div>
            </div>

            {/* Hero Right: Interactive Live Packet & Concept Visualizer */}
            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-[#253052] dark:bg-[#0e1222]/95 dark:shadow-2xl flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#1c243f] pb-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                      Interactive Concept Preview
                    </span>
                    <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                      How Your Laptop Opens a Website
                    </h2>
                  </div>
                  <Link
                    to="/learning-lab"
                    className="text-xs font-semibold text-indigo-700 hover:text-sky-700 dark:text-[#8b6cff] dark:hover:text-[#27d3f0] whitespace-nowrap shrink-0"
                  >
                    Full Lab →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {HERO_FLOW_NODES.map((node, idx) => {
                    const Icon = node.icon;
                    const active = idx === heroNodeIdx;
                    return (
                      <button
                        key={node.step}
                        type="button"
                        onClick={() => setHeroNodeIdx(idx)}
                        className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-sky-600 bg-sky-50 dark:border-[#27d3f0] dark:bg-gradient-to-br dark:from-[#14223d] dark:to-[#101528] dark:shadow-[0_0_22px_rgba(39,211,240,0.16)]'
                            : 'border-slate-200 bg-slate-50 hover:border-indigo-400 dark:border-[#1d2540] dark:bg-[#090c17] dark:hover:border-[#8b6cff]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              active
                                ? 'text-sky-700 dark:text-[#27d3f0]'
                                : 'text-slate-500'
                            }`}
                          >
                            STEP {node.step}
                          </span>
                          <Icon
                            className={`h-4 w-4 ${
                              active
                                ? 'text-sky-700 dark:text-[#27d3f0]'
                                : 'text-indigo-600 dark:text-[#8b6cff]'
                            }`}
                          />
                        </div>
                        <p className="mt-2 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                          {node.title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {node.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-700 dark:border-[#202a49] dark:bg-[#080b15] dark:text-slate-200 leading-relaxed">
                  <strong className="text-sky-700 dark:text-[#27d3f0]">
                    Step {HERO_FLOW_NODES[heroNodeIdx].step} ({HERO_FLOW_NODES[heroNodeIdx].title}):{' '}
                  </strong>
                  {HERO_FLOW_NODES[heroNodeIdx].detail}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                  <span>Click any node to inspect the network hop</span>
                  <Link
                    to="/simulator"
                    className="font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
                  >
                    Fix a Broken Network →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Platform Trust & Coverage Strip */}
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 border-t border-slate-200 dark:border-[#1a223b] pt-8">
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#1e2642] dark:bg-[#0d101b]">
              <p className="font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {ALL_ISSUES.length}+
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Verified IT Runbooks
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#1e2642] dark:bg-[#0d101b]">
              <p className="font-['Sora',sans-serif] text-2xl font-bold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                {ALL_CATEGORIES.length}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Infrastructure Categories
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#1e2642] dark:bg-[#0d101b]">
              <p className="font-['Sora',sans-serif] text-2xl font-bold text-indigo-700 dark:text-[#8b6cff] tabular-nums">
                {BEGINNER_LESSONS.length + VISUAL_LEARNING_LABS.length + SIMULATOR_SCENARIOS.length}
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Interactive Lessons, Labs &amp; Tickets
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-[#1e2642] dark:bg-[#0d101b]">
              <p className="font-['Sora',sans-serif] text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                100% Free
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Public Access · Zero Login Walls
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. PERSONALIZED RETURNING VISITOR CONTINUATION (Shown only when local learning history exists) */}
      {isReturningVisitor && (
        <section
          aria-label="Welcome back continuation panel"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
        >
          <div className="rounded-2xl border border-sky-200 bg-white dark:border-[#243054] dark:bg-[#0d101b] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1a223b] pb-3.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                  Welcome Back{progress.profileName && progress.profileName !== 'IT Learner' ? `, ${progress.profileName}` : ''} · Local Study History
                </p>
                <h2 className="mt-0.5 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                  Continue Where You Left Off
                </h2>
              </div>
              <Link
                to="/my-learning"
                rel="nofollow"
                className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline whitespace-nowrap"
              >
                Open My Learning Dashboard →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recentViewedIssues[0] ? (
                <Link
                  to={`/issues/${recentViewedIssues[0].slug}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-sky-600 dark:border-[#1f2742] dark:bg-[#080a12] dark:hover:border-[#27d3f0] transition-colors"
                >
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Last Opened Runbook
                  </span>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    {recentViewedIssues[0].title}
                  </p>
                  <span className="mt-1 inline-block text-[11px] font-semibold text-sky-700 dark:text-[#27d3f0]">
                    Resume troubleshooting →
                  </span>
                </Link>
              ) : (
                <Link
                  to={`/beginners?lesson=${resumeLesson.id}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-sky-600 dark:border-[#1f2742] dark:bg-[#080a12] dark:hover:border-[#27d3f0] transition-colors"
                >
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Next Beginner Lesson
                  </span>
                  <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    Lesson {resumeLesson.number}: {resumeLesson.title}
                  </p>
                  <span className="mt-1 inline-block text-[11px] font-semibold text-sky-700 dark:text-[#27d3f0]">
                    Open lesson →
                  </span>
                </Link>
              )}

              <Link
                to="/my-learning"
                rel="nofollow"
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-sky-600 dark:border-[#1f2742] dark:bg-[#080a12] dark:hover:border-[#27d3f0] transition-colors"
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Saved Bookmarks
                </span>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-1 tabular-nums">
                  {bookmarkedIssuesPreview[0]
                    ? bookmarkedIssuesPreview[0].title
                    : `${bookmarkedIds.length} Bookmarked Guides`}
                </p>
                <span className="mt-1 inline-block text-[11px] font-semibold text-sky-700 dark:text-[#27d3f0]">
                  {bookmarkedIds.length} saved locally →
                </span>
              </Link>

              <Link
                to={savedAssessment ? savedAssessment.recommendedRoadmapRoute : targetCareerTrack.route}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-indigo-500 dark:border-[#1f2742] dark:bg-[#080a12] dark:hover:border-[#8b6cff] transition-colors"
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {savedAssessment ? 'Assessment Recommended Path' : 'Target Career Roadmap'}
                </span>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                  {savedAssessment
                    ? `${savedAssessment.weakestDomains[0]?.domain || 'Core'} Focus Track`
                    : targetCareerTrack.title}
                </p>
                <span className="mt-1 inline-block text-[11px] font-semibold text-indigo-700 dark:text-[#8b6cff]">
                  Continue roadmap →
                </span>
              </Link>

              <Link
                to="/simulator"
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 hover:border-emerald-600 dark:border-[#1f2742] dark:bg-[#080a12] dark:hover:border-emerald-400 transition-colors"
              >
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Workplace Practice
                </span>
                <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                  {progress.solvedScenarioIds.length}/{SIMULATOR_SCENARIOS.length} Tickets Resolved
                </p>
                <span className="mt-1 inline-block text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  Open ticket simulator →
                </span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 2. TRENDING ISSUES SECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff] inline-flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Most Searched Incidents</span>
            </p>
            <h2 className="mt-1 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7]">
              Trending IT Issues Right Now
            </h2>
          </div>
          <Link
            to="/issues"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap shrink-0"
          >
            <span>View Full Directory</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trendingIssues.map((issue, index) => (
            <Link
              key={issue.id}
              to={`/issues/${issue.slug}`}
              className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-sky-600 dark:border-[#1d2338] dark:bg-[#0d101b] dark:hover:border-[#27d3f0]/70 transition-colors flex items-start gap-4"
            >
              <span className="font-mono text-xl font-bold text-slate-300 group-hover:text-sky-700 dark:text-slate-600 dark:group-hover:text-[#27d3f0] tabular-nums shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {issue.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{issue.estimatedTime}</span>
                  {issue.errorCode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-sky-700 dark:text-[#27d3f0]">
                        {issue.errorCode}
                      </span>
                    </>
                  )}
                </div>
                <h3 className="font-['Sora',sans-serif] text-sm sm:text-base font-semibold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] transition-colors line-clamp-2">
                  {issue.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. POPULAR ARTICLES + CATEGORY FILTERS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              Instant Step-by-Step Fixes
            </p>
            <h2 className="mt-1.5 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7]">
              Popular Troubleshooting Articles
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Filter by technology domain or jump straight to verified runbooks with copy-ready CLI commands.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/issues"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#8b6cff]/50 dark:bg-[#151827] dark:text-white dark:hover:border-[#27d3f0] transition-colors whitespace-nowrap"
            >
              <span>Open 3D Quick Desk</span>
              <ArrowRight className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
            </Link>
            <Link
              to="/issues?view=grid"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
            >
              <span>Browse All {ALL_ISSUES.length} Issues</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter popular articles by category"
          className="mt-5 flex flex-wrap items-center gap-2"
        >
          {QUICK_CATEGORY_TABS.map((cat) => {
            const active = activeCategoryTab === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategoryTab(cat)}
                className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white dark:border-[#27d3f0] dark:bg-[#27d3f0] dark:text-[#06070d] font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:text-slate-900 dark:border-[#1f2742] dark:bg-[#0d101b] dark:text-slate-300 dark:hover:border-[#8b6cff] dark:hover:text-white'
                }`}
              >
                {cat === 'All' ? 'All Popular' : cat}
              </button>
            );
          })}
        </div>

        {/* Common Search Symptom Shortcuts */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Quick lookups:
          </span>
          {POPULAR_SEARCH_EXAMPLES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => navigate(`/issues?q=${encodeURIComponent(term)}`)}
              className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-500 hover:text-slate-950 dark:border-[#232c48] dark:bg-[#0e1222] dark:text-slate-300 dark:hover:border-[#8b6cff] dark:hover:text-white transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPopularIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>

      {/* 4. USER PROGRESS TRACKING + INTERACTIVE DAILY IT CHALLENGE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* Left: User Progress Dashboard */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-[#252f50] dark:bg-gradient-to-br dark:from-[#151827] dark:via-[#0e1222] dark:to-[#090c16] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                    Your Learning Progress · Saved Locally
                  </p>
                  <h2 className="mt-1 font-['Sora',sans-serif] text-2xl font-bold text-slate-900 dark:text-white">
                    Level {levelInfo.level}: {levelInfo.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Track XP, daily streaks, solved runbooks, and earned badges with zero account setup.
                  </p>
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
                    <strong className="font-['Sora',sans-serif] text-slate-900 dark:text-white tabular-nums">
                      {progress.xp} XP
                    </strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Flame className="h-4 w-4 text-amber-500" />
                    <strong className="font-['Sora',sans-serif] text-amber-700 dark:text-amber-300 tabular-nums">
                      {progress.streakDays}d
                    </strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                    <strong className="font-['Sora',sans-serif] text-sky-700 dark:text-[#27d3f0] tabular-nums">
                      {progress.earnedBadgeIds.length}/{badgeCatalog.length}
                    </strong>
                  </div>
                </div>
              </div>

              {/* XP Progress Bar */}
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>Level {levelInfo.level} Progress</span>
                  <span className="font-mono tabular-nums">
                    {levelInfo.currentLevelXp}/{levelInfo.nextLevelXp} XP
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#161c30]">
                  <div
                    className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] transition-all duration-300"
                    style={{ width: `${Math.max(levelInfo.progressPercent, 4)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 4 Quick Resume Tracks */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Link
                to={`/beginners?lesson=${resumeLesson.id}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-sky-600 dark:border-[#242e4e] dark:bg-[#0a0d18] dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Beginner Lessons</span>
                  <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                    {progress.completedLessonIds.length}/{BEGINNER_LESSONS.length}
                  </span>
                </div>
                <p className="mt-1.5 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white truncate">
                  Lesson {resumeLesson.number}: {resumeLesson.title}
                </p>
              </Link>

              <Link
                to="/learning-lab"
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-indigo-500 dark:border-[#242e4e] dark:bg-[#0a0d18] dark:hover:border-[#8b6cff] transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Visual Packet Labs</span>
                  <span className="font-mono font-semibold text-indigo-700 dark:text-[#8b6cff] tabular-nums">
                    {progress.exploredLabIds.length}/{VISUAL_LEARNING_LABS.length}
                  </span>
                </div>
                <p className="mt-1.5 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white truncate">
                  DNS, DHCP, Boot &amp; VPN Flows
                </p>
              </Link>

              <Link
                to="/simulator"
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-emerald-600 dark:border-[#242e4e] dark:bg-[#0a0d18] dark:hover:border-emerald-400 transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Helpdesk Simulator</span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {progress.solvedScenarioIds.length}/{SIMULATOR_SCENARIOS.length}
                  </span>
                </div>
                <p className="mt-1.5 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white truncate">
                  Real-World Ticket Diagnostics
                </p>
              </Link>

              <Link
                to="/my-learning"
                rel="nofollow"
                className="rounded-xl border border-slate-200 bg-slate-50 p-5 hover:border-sky-600 dark:border-[#242e4e] dark:bg-[#0a0d18] dark:hover:border-[#27d3f0] transition-colors flex flex-col justify-between"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Bookmark className="h-3.5 w-3.5 text-sky-700 dark:text-[#27d3f0]" />
                    <span>Weekly Goal &amp; Bookmarks</span>
                  </span>
                  <span className="font-mono font-semibold text-sky-700 dark:text-[#27d3f0] tabular-nums">
                    {weeklyCompletedCount}/{weeklyTarget} ({weeklyPct}%) · {bookmarkedIds.length} saved
                  </span>
                </div>
                <p className="mt-1.5 font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white truncate">
                  Open My Learning Dashboard →
                </p>
              </Link>
            </div>

            {(recentViewedIssues.length > 0 ||
              bookmarkedIssuesPreview.length > 0 ||
              recordedQuizEntries.length > 0) && (
              <div className="pt-3 border-t border-slate-200/80 dark:border-[#1c233d] space-y-3">
                {recentViewedIssues.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Recently Viewed Runbooks
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {recentViewedIssues.map((recent) => (
                        <Link
                          key={recent.id}
                          to={`/issues/${recent.slug}`}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700 dark:border-[#232b45] dark:bg-[#090c16] dark:text-slate-300 dark:hover:border-[#27d3f0] truncate max-w-[240px]"
                        >
                          {recent.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {bookmarkedIssuesPreview.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Saved Bookmarks ({bookmarkedIds.length})
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {bookmarkedIssuesPreview.map((bm) => (
                        <Link
                          key={bm.id}
                          to={`/issues/${bm.slug}`}
                          className="rounded-lg border border-sky-200 bg-sky-50/70 px-2.5 py-1 text-xs font-medium text-sky-800 hover:border-sky-600 dark:border-[#243254] dark:bg-[#0e1526] dark:text-[#27d3f0] truncate max-w-[240px]"
                        >
                          {bm.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {recordedQuizEntries.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      Your Best Quiz Scores
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {recordedQuizEntries.map((q) => (
                        <Link
                          key={q.modeId}
                          to={`/challenges?mode=${q.modeId}`}
                          className="rounded-lg border border-emerald-500/30 bg-emerald-50/60 px-2.5 py-1 text-xs font-mono font-semibold text-emerald-800 hover:border-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                        >
                          {q.title}: {q.bestScore}/{q.total}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Live Daily IT Challenge Widget */}
          <div className="lg:col-span-5 flex">
            <DailyChallengeWidget />
          </div>
        </div>
      </section>

      {/* 5. CHOOSE YOUR LEARNING LEVEL */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            Structured Learning Paths
          </p>
          <h2 className="mt-1.5 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7]">
            Choose Your Entry Level
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Whether you are touching a computer for the first time or managing production Active Directory and Linux servers, start right at your comfort level.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {learningLevels.map((lvl) => (
            <article
              key={lvl.id}
              className="group rounded-2xl border border-slate-200 bg-white dark:border-[#222a46] dark:bg-[#151827] overflow-hidden flex flex-col justify-between transition-colors hover:border-indigo-500 dark:hover:border-[#27d3f0]"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-[#0e1222] border-b border-slate-200 dark:border-[#1f2742]">
                  {!brokenImages[lvl.id] ? (
                    <img
                      src={lvl.img}
                      alt={lvl.title}
                      width={800}
                      height={597}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [lvl.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <GraduationCap className="h-12 w-12 text-sky-700 dark:text-[#27d3f0]" />
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-3">
                  <p className="font-mono text-xs font-semibold tracking-wide text-sky-700 dark:text-[#27d3f0]">
                    {lvl.badge}
                  </p>
                  <h3 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
                    {lvl.title}
                  </h3>
                  <p className="text-sm font-semibold text-indigo-700 dark:text-[#8b6cff]">
                    {lvl.quote}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lvl.desc}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 flex items-center gap-2.5">
                <Link
                  to={lvl.to}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2.5 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] whitespace-nowrap hover:opacity-95"
                >
                  <span>{lvl.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  to={lvl.secondaryTo}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap hover:border-sky-600 dark:border-[#2a3456] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0]"
                >
                  {lvl.secondaryLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. IT CERTIFICATION & CAREER ROADMAP */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]">
              Career &amp; Exam Alignment
            </p>
            <h2 className="mt-1.5 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7]">
              IT Support Certification Roadmap
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Map our 13 interactive learning stages directly to industry-recognized certifications and L1–L3 engineering interviews.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/roadmap"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#263154] dark:bg-[#151827] dark:text-white dark:hover:border-[#8b6cff] whitespace-nowrap"
            >
              13-Stage Roadmap
            </Link>
            <Link
              to="/job-preparation"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-sky-700 hover:border-sky-600 dark:border-[#263154] dark:bg-[#151827] dark:text-[#27d3f0] dark:hover:border-[#27d3f0] whitespace-nowrap"
            >
              Job Prep Center
            </Link>
            <Link
              to="/interview-questions"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#263154] dark:bg-[#151827] dark:text-white dark:hover:border-[#8b6cff] whitespace-nowrap"
            >
              Interview Q&amp;As
            </Link>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {CERTIFICATION_ROADMAP.map((cert) => {
            const doneCount = cert.roadmapStageIds.filter((id) =>
              completedStages.includes(id)
            ).length;
            const totalCount = cert.roadmapStageIds.length;
            const pct = Math.round((doneCount / totalCount) * 100);

            return (
              <article
                key={cert.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#202844] dark:bg-[#0d101b] flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-indigo-700 dark:text-[#8b6cff]">
                      {cert.tier}
                    </span>
                    <span className="font-mono tabular-nums">
                      {cert.duration} · {doneCount}/{totalCount} stages ({pct}%)
                    </span>
                  </div>

                  <div>
                    <p className="font-mono text-xs font-semibold text-sky-700 dark:text-[#27d3f0]">
                      {cert.code}
                    </p>
                    <h3 className="mt-1 font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                      {cert.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      Target Role: <strong className="text-slate-800 dark:text-slate-200">{cert.targetRole}</strong>
                    </p>
                  </div>

                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {cert.focusSkills.map((skill, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-[#181e31] flex items-center justify-between gap-3">
                  <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-[#161c30] overflow-hidden max-w-[160px]">
                    <div
                      className="h-full bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0]"
                      style={{ width: `${Math.max(pct, 5)}%` }}
                    />
                  </div>
                  <Link
                    to={cert.linkedRoute}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
                  >
                    <span>{cert.linkedLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Role-Focused Career Roadmaps Strip */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#202844] dark:bg-[#0d101b] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-['Sora',sans-serif] text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                {CAREER_ROADMAPS.length} Role-Specific IT Career Roadmaps
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Jump directly into your target job track with structured phases, workplace tickets, labs, and assessments:
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to="/skill-assessment"
                className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:border-sky-600 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0] whitespace-nowrap"
              >
                6-Domain Skill Assessment
              </Link>
              <Link
                to="/resume-builder"
                className="rounded-lg border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:border-indigo-500 dark:border-[#8b6cff]/40 dark:bg-[#15122b] dark:text-[#e9ebf7] whitespace-nowrap"
              >
                ATS Resume Builder
              </Link>
              <Link
                to="/job-preparation"
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:border-emerald-600 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-300 whitespace-nowrap"
              >
                Job Prep &amp; Interview Practice
              </Link>
              <Link
                to="/roadmap"
                className="text-xs sm:text-sm font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline whitespace-nowrap"
              >
                Compare All Roadmaps →
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CAREER_ROADMAPS.map((track) => (
              <Link
                key={track.id}
                to={track.route}
                className="group rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-indigo-500 dark:border-[#1d2540] dark:bg-[#080a12] dark:hover:border-[#27d3f0] transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] truncate">
                    {track.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {track.estimatedDuration} · {track.phases.length} Phases
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. EXPLORE 25 IT DOMAINS & HANDS-ON TOOLS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              {ALL_CATEGORIES.length} IT Categories &amp; Engineer Toolkit
            </p>
            <h2 className="mt-1.5 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7]">
              Explore Technology Domains
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap"
            >
              <Wrench className="h-4 w-4" />
              <span>Free IT Tools Hub (7)</span>
            </Link>
            <Link
              to="/networking-tools?tab=calculators"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-sky-700 hover:border-sky-600 dark:border-[#263154] dark:bg-[#151827] dark:text-[#27d3f0] dark:hover:border-[#27d3f0] whitespace-nowrap"
            >
              <Calculator className="h-4 w-4" />
              <span>Subnet &amp; CIDR Calculator</span>
            </Link>
            <Link
              to="/commands"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#263154] dark:bg-[#151827] dark:text-white dark:hover:border-[#8b6cff] whitespace-nowrap"
            >
              <Terminal className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
              <span>Practice CLI Terminal</span>
            </Link>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE_TECH_DOMAINS.map((dom) => {
            const Icon = dom.icon;
            return (
              <Link
                key={dom.title}
                to={dom.to}
                className="group rounded-xl border border-slate-200 bg-white p-5 hover:border-indigo-500 dark:border-[#1f2742] dark:bg-[#151827] dark:hover:border-[#8b6cff] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 border border-slate-200 text-sky-700 group-hover:text-indigo-700 dark:bg-[#0d101b] dark:border-[#252f50] dark:text-[#27d3f0] dark:group-hover:text-[#8b6cff] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-[#27d3f0] transition-colors">
                    {dom.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {dom.desc}
                  </p>
                </div>
                <span className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-300 group-hover:text-sky-700 dark:group-hover:text-[#27d3f0]">
                  Explore Domain →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 8. ASK IT SUPPORT AI + INTERACTIVE SIMULATOR CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-sky-50 dark:border-[#8b6cff]/40 dark:bg-gradient-to-r dark:from-[#181336] dark:via-[#11172e] dark:to-[#0c1a2e] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
              Personal IT Tutor + Senior Diagnostic Assistant
            </p>
            <h2 className="font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Stuck on an Error or Confused by a Concept? Ask IT SUPPORT AI
            </h2>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              Switch between <strong>Fix IT Problem Mode</strong> (structured root causes &amp; safe CLI commands) and <strong>Personal IT Tutor Mode</strong> (plain-English + optional Hinglish explanations from zero).
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/ai-assistant?mode=tutor"
              rel="nofollow"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-3 text-sm font-bold text-white dark:text-[#06070d] hover:opacity-95 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" />
              <span>Launch Personal IT Tutor</span>
            </Link>
            <Link
              to="/simulator"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-sky-600 dark:border-[#2d3a63] dark:bg-[#0d101b] dark:text-white dark:hover:border-[#27d3f0] whitespace-nowrap"
            >
              <Headphones className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
              <span>Try Ticket Simulator</span>
            </Link>
            <Link
              to="/simulator?mode=labs"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-900 hover:border-indigo-500 dark:border-[#8b6cff]/50 dark:bg-[#151230] dark:text-white dark:hover:border-[#27d3f0] whitespace-nowrap"
            >
              <Terminal className="h-4 w-4 text-indigo-600 dark:text-[#8b6cff]" />
              <span>10 Interactive Labs</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8B. FEATURED DIAGNOSTIC STUDY OUTLINES & EXTERNAL TUTORIAL SEARCHES */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RelatedVideosSection
          videos={homeVideos}
          heading="Study Outlines & Related Troubleshooting Tutorials"
          subheading="Inspect structured step-by-step troubleshooting outlines or launch external YouTube tutorial searches."
        />
      </div>

      {/* 9. FREQUENTLY ASKED QUESTIONS (SEO + ADSENSE CONTENT RICHNESS) */}
      <section aria-labelledby="home-faq-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            Platform Questions
          </p>
          <h2
            id="home-faq-heading"
            className="mt-1.5 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#e9ebf7]"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-6 space-y-3">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white dark:border-[#1f2742] dark:bg-[#0d101b] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-[#121728] transition-colors"
                >
                  <span className="font-['Sora',sans-serif] text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-sky-700 dark:text-[#27d3f0]' : ''
                    }`}
                  />
                </button>
                <div
                  className={`border-t border-slate-100 dark:border-[#181f36] px-5 py-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed ${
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

      {/* 9B. CONSENT-GATED AD PLACEMENT */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdSlot placement="home" />
      </div>

      {/* 10. NEWSLETTER SUBSCRIPTION */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <NewsletterForm source="homepage" />
      </div>

      {/* 11. ABOUT THE DEVELOPER */}
      <AboutDeveloperSection />
    </div>
  );
};
