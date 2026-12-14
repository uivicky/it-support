import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  TerminalSquare,
  X,
} from 'lucide-react';
import {
  FloatingFeedbackWidget,
  FooterDeveloperBanner,
} from './DeveloperBranding';
import { ConsentBanner, openConsentSettings } from './ConsentBanner';
import { DEVELOPER_BRANDING } from '../utils/developerBranding';
import { useTheme } from '../hooks/useTheme';
import { trackInternalNavClicked } from '../utils/analytics';

const GUIDE_LINKS = [
  { label: 'Windows Troubleshooting', to: '/windows-troubleshooting' },
  { label: 'Networking Solutions', to: '/networking-solutions' },
  { label: 'Active Directory Guide', to: '/active-directory-guide' },
  { label: 'Microsoft 365 Guide', to: '/microsoft-365-guide' },
  { label: 'Windows Server Guide', to: '/windows-server-guide' },
  { label: 'Linux Troubleshooting', to: '/linux-troubleshooting' },
  { label: 'Azure & Cloud Guide', to: '/azure-cloud-guide' },
];

const PRIMARY_NAV = [
  { label: 'Learn Basics', to: '/beginners' },
  { label: 'Visual Lab', to: '/learning-lab' },
  { label: 'Challenges', to: '/challenges' },
  { label: 'Roadmap', to: '/roadmap' },
  { label: 'IT Issues', to: '/issues' },
];

const SECONDARY_TOOLS = [
  { label: 'My Learning Dashboard', to: '/my-learning' },
  { label: 'IT Skill Assessment', to: '/skill-assessment' },
  { label: 'IT Resume Builder', to: '/resume-builder' },
  { label: 'Free IT Tools Hub', to: '/tools' },
  { label: 'My Profile & Bookmarks', to: '/profile' },
  { label: 'Google Forms Studio', to: '/google-forms' },
  { label: 'Real-World Simulator', to: '/simulator' },
  { label: '3D Quick Desk', to: '/quick-desk' },
  { label: 'Commands Trainer', to: '/commands' },
  { label: 'Networking Tools', to: '/networking-tools' },
  { label: 'Job Preparation Center', to: '/job-preparation' },
  { label: 'Interview Prep', to: '/interview-questions' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#06070d] dark:text-[#e9ebf7] print:bg-white print:text-slate-900 selection:bg-[#8b6cff]/25 selection:text-slate-900 dark:selection:text-white transition-colors duration-200">
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200 bg-white/95 dark:border-[#191f34] dark:bg-[#06070d]/92 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Clean Single-Element Brand Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6d4aff] dark:focus-visible:outline-[#27d3f0]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d] shadow-sm">
              <TerminalSquare className="h-5 w-5 stroke-[2.2]" />
            </div>
            <span className="font-['Sora',sans-serif] text-base font-bold tracking-tight text-slate-900 dark:text-white">
              IT SUPPORT
            </span>
          </Link>

          {/* Zone 2: 5 Concise Single-Line Primary Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1.5"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => trackInternalNavClicked(item.to, item.label, 'header_nav')}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-slate-100 text-sky-700 dark:bg-[#151827] dark:text-[#27d3f0]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-[#111525] dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Theme Switcher + Single Primary Action + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-500 hover:text-indigo-700 dark:border-[#232b45] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0] dark:hover:text-[#27d3f0] transition-colors cursor-pointer shrink-0"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#06070d] whitespace-nowrap shrink-0 transition-opacity hover:opacity-95"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>IT SUPPORT AI</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-indigo-500 dark:border-[#232b45] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#8b6cff] cursor-pointer shrink-0"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-slate-200 bg-white dark:border-[#232b45] dark:bg-[#0a0d17] px-4 pt-3 pb-6 shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <nav aria-label="Mobile Navigation" className="space-y-4">
              <div className="grid grid-cols-1 gap-1">
                <Link
                  to="/"
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#14192b]"
                >
                  Home
                </Link>
                {PRIMARY_NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#14192b]"
                  >
                    {item.label}
                  </Link>
                ))}
                {SECONDARY_TOOLS.map((tool) => (
                  <Link
                    key={tool.to}
                    to={tool.to}
                    rel={
                      tool.to === '/profile' ||
                      tool.to === '/my-learning' ||
                      tool.to === '/google-forms'
                        ? 'nofollow'
                        : undefined
                    }
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-[#14192b]"
                  >
                    {tool.label}
                  </Link>
                ))}
              </div>

              <div className="border-t border-slate-200 dark:border-[#1b2238] pt-3">
                <p className="px-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Platform Troubleshooting Guides
                </p>
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {GUIDE_LINKS.map((guide) => (
                    <Link
                      key={guide.to}
                      to={guide.to}
                      className="rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-sky-700 dark:text-slate-300 dark:hover:bg-[#14192b] dark:hover:text-[#27d3f0]"
                    >
                      {guide.label}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-200 bg-white dark:border-[#181e31] dark:bg-[#080a12] mt-20 print:hidden">
        <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 sm:pb-16 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d]">
                  <TerminalSquare className="h-4 w-4 stroke-[2.2]" />
                </div>
                <span className="font-['Sora',sans-serif] text-lg font-bold text-slate-900 dark:text-white">
                  IT SUPPORT
                </span>
              </Link>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
                Your Complete IT Troubleshooting Guide
              </p>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Interactive beginner lessons, animated packet labs, real-world ticket simulations, 325+ verified IT troubleshooting runbooks, and AI tutoring—100% open public access with zero login walls.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 text-sky-700 dark:text-[#27d3f0]" />
                <span>Public IT Learning &amp; Troubleshooting Platform</span>
              </div>
            </div>

            <div>
              <h2 className="font-['Sora',sans-serif] text-sm font-semibold text-slate-900 dark:text-white">
                Interactive Learning
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/beginners" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    IT For Absolute Beginners (25)
                  </Link>
                </li>
                <li>
                  <Link to="/learning-lab" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Visual IT Learning Lab (8)
                  </Link>
                </li>
                <li>
                  <Link to="/simulator" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Real-World IT Simulator (13)
                  </Link>
                </li>
                <li>
                  <Link to="/challenges" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Quizzes &amp; Daily Challenge
                  </Link>
                </li>
                <li>
                  <Link to="/skill-assessment" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    IT Skill Assessment (6 Domains)
                  </Link>
                </li>
                <li>
                  <Link to="/roadmap" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    All IT Career Roadmaps (9)
                  </Link>
                </li>
                <li>
                  <Link to="/roadmap/help-desk-engineer" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Help Desk Engineer Roadmap
                  </Link>
                </li>
                <li>
                  <Link to="/roadmap/networking" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Networking &amp; Linux Roadmaps
                  </Link>
                </li>
                <li>
                  <Link to="/job-preparation" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Job Preparation Center
                  </Link>
                </li>
                <li>
                  <Link to="/interview-questions" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    IT Interview Questions
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-['Sora',sans-serif] text-sm font-semibold text-slate-900 dark:text-white">
                Platform Guides
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                {GUIDE_LINKS.map((g) => (
                  <li key={g.to}>
                    <Link
                      to={g.to}
                      onClick={() => trackInternalNavClicked(g.to, g.label, 'footer_guides')}
                      className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors"
                    >
                      {g.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-['Sora',sans-serif] text-sm font-semibold text-slate-900 dark:text-white">
                Engineer Toolkit
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/my-learning" rel="nofollow" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    My Learning Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/profile" rel="nofollow" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    My Profile &amp; Bookmarks
                  </Link>
                </li>
                <li>
                  <Link to="/issues" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    All IT Issues &amp; 3D Quick Desk
                  </Link>
                </li>
                <li>
                  <Link to="/ai-assistant" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    IT SUPPORT AI Tutor
                  </Link>
                </li>
                <li>
                  <Link to="/commands" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    CLI Commands &amp; Terminal
                  </Link>
                </li>
                <li>
                  <Link to="/tools" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Free IT Tools Hub (7)
                  </Link>
                </li>
                <li>
                  <Link to="/resume-builder" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    IT Resume Builder (ATS)
                  </Link>
                </li>
                <li>
                  <Link to="/networking-tools" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Subnet &amp; Networking Tools
                  </Link>
                </li>
                <li>
                  <Link to="/google-forms" rel="nofollow" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Google Forms Studio
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-['Sora',sans-serif] text-sm font-semibold text-slate-900 dark:text-white">
                Resources &amp; Legal
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>
                  <Link to="/about" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Contact &amp; Submit Issue
                  </Link>
                </li>
                <li>
                  <Link to="/privacy-policy" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors">
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openConsentSettings}
                    className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors cursor-pointer text-left"
                  >
                    Cookie &amp; Privacy Settings
                  </button>
                </li>
                <li>
                  <Link
                    to="/growth-intelligence"
                    rel="nofollow"
                    className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors"
                  >
                    Growth &amp; SEO Audit
                  </Link>
                </li>
                <li>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-sky-700 dark:hover:text-[#27d3f0] transition-colors"
                  >
                    XML Sitemap
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <FooterDeveloperBanner />

          <div className="mt-8 border-t border-slate-200 dark:border-[#181e31] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
            <p className="font-medium text-slate-700 dark:text-slate-300">
              {DEVELOPER_BRANDING.finalSiteTitle}
            </p>
            <p className="font-semibold text-slate-900 dark:text-[#e9ebf7]">
              {DEVELOPER_BRANDING.finalDeveloperCredit}
            </p>
          </div>
        </div>
      </footer>

      <div className="print:hidden">
        <ConsentBanner />
        <FloatingFeedbackWidget />
      </div>
    </div>
  );
};
