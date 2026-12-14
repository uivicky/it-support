import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CATEGORIES, ALL_ISSUES } from '../data/issuesIndex';
import { COMMANDS_LIBRARY } from '../data/commandsData';
import {
  INTERVIEW_QUESTIONS,
  INTERVIEW_TRACKS,
  LEARNING_ROADMAP,
} from '../data/interviewAndRoadmapData';
import { BEGINNER_LESSONS } from '../data/beginnerLessonsData';
import { VISUAL_LEARNING_LABS } from '../data/learningLabData';
import { getQuestionsForMode, QUIZ_MODES } from '../data/quizzesData';
import { SIMULATOR_SCENARIOS } from '../data/simulatorData';
import {
  calculateSubnet,
  cidrToSubnetMask,
  isValidIpv4,
  subnetMaskToCidr,
} from './networkCalc';
import { getRelatedIssues, getSearchSuggestions, searchIssues } from './searchEngine';
import {
  BADGE_CATALOG,
  createInitialProgressState,
  getLevelInfo,
  recordBookmarkToggled,
  recordCommandPracticed,
  recordLessonCompleted,
  recordProfileUpdated,
  recordQuizCompleted,
  recordScenarioSolved,
  updateStreakForDate,
} from './gamification';
import { executeSimulatedCommand } from './terminalSimulator';

describe('IT SUPPORT Knowledge Base Integrity', () => {
  it('contains 300+ unique IT troubleshooting issues across all 25 categories', () => {
    assert.ok(
      ALL_ISSUES.length >= 300,
      `Expected >= 300 issues, found ${ALL_ISSUES.length}`
    );
    assert.equal(ALL_CATEGORIES.length, 25);

    const ids = new Set<string>();
    const slugs = new Set<string>();
    const titles = new Set<string>();
    const categoryCounts = new Map<string, number>();

    for (const issue of ALL_ISSUES) {
      assert.ok(!ids.has(issue.id), `Duplicate issue ID: ${issue.id}`);
      assert.ok(!slugs.has(issue.slug), `Duplicate issue slug: ${issue.slug}`);
      assert.ok(
        !titles.has(issue.title.toLowerCase()),
        `Duplicate issue title: ${issue.title}`
      );

      ids.add(issue.id);
      slugs.add(issue.slug);
      titles.add(issue.title.toLowerCase());
      categoryCounts.set(issue.category, (categoryCounts.get(issue.category) || 0) + 1);

      assert.ok(issue.title.length > 5, `Short title on ${issue.id}`);
      assert.ok(issue.shortDescription.length > 10, `Short description on ${issue.id}`);
      assert.ok(issue.symptoms.length >= 2, `Insufficient symptoms on ${issue.id}`);
      assert.ok(issue.possibleCauses.length >= 2, `Insufficient causes on ${issue.id}`);
      assert.ok(issue.solutionSteps.length >= 3, `Insufficient steps on ${issue.id}`);
      assert.ok(issue.commands.length >= 1, `Missing CLI commands on ${issue.id}`);
      assert.ok(issue.expectedResult.length > 5, `Missing expected result on ${issue.id}`);
      assert.ok(issue.preventionTips.length >= 1, `Missing prevention tips on ${issue.id}`);
      assert.ok(['Beginner', 'Intermediate', 'Advanced'].includes(issue.difficulty));
      assert.ok(issue.estimatedTime.length > 2, `Missing estimated time on ${issue.id}`);
    }

    for (const cat of ALL_CATEGORIES) {
      const count = categoryCounts.get(cat) || 0;
      assert.ok(count >= 12, `Category "${cat}" has only ${count} issues (expected >= 12)`);
    }
  });

  it('covers all 11 interview tracks, commands library, and 3 roadmap levels', () => {
    assert.ok(COMMANDS_LIBRARY.length >= 25);
    assert.equal(INTERVIEW_TRACKS.length, 11);
    for (const track of INTERVIEW_TRACKS) {
      const count = INTERVIEW_QUESTIONS.filter((q) => q.track === track).length;
      assert.ok(count >= 4, `Interview track "${track}" has only ${count} questions`);
    }
    assert.equal(LEARNING_ROADMAP.length, 3);
  });
});

describe('Interactive Learning Upgrade Datasets & Engines', () => {
  it('provides all 25 Beginner Lessons with flow diagrams, Hinglish, and 3-question mini quizzes', () => {
    assert.equal(BEGINNER_LESSONS.length, 25);
    const ids = new Set<string>();
    BEGINNER_LESSONS.forEach((lesson, idx) => {
      assert.equal(lesson.number, idx + 1);
      assert.ok(!ids.has(lesson.id), `Duplicate lesson ID ${lesson.id}`);
      ids.add(lesson.id);
      assert.ok(lesson.simpleExplanation.length > 20);
      assert.ok(lesson.hinglishExplanation.length > 15);
      assert.ok(lesson.flowNodes.length >= 3);
      assert.equal(lesson.miniQuiz.length, 3);
    });
  });

  it('provides all 8 Visual IT Learning Lab simulations and 13 Real-World IT Simulator scenarios', () => {
    assert.equal(VISUAL_LEARNING_LABS.length, 8);
    for (const lab of VISUAL_LEARNING_LABS) {
      assert.ok(lab.stages.length >= 4, `Lab ${lab.id} should have >= 4 stages`);
    }

    assert.equal(SIMULATOR_SCENARIOS.length, 13);
    for (const sc of SIMULATOR_SCENARIOS) {
      assert.equal(sc.steps.length, 2);
      for (const st of sc.steps) {
        assert.ok(st.options.some((o) => o.isCorrect));
        assert.ok(st.options.some((o) => !o.isCorrect));
      }
    }
  });

  it('supports all 8 Quiz Modes including deterministic Daily IT Challenge', () => {
    assert.equal(QUIZ_MODES.length, 8);
    for (const mode of QUIZ_MODES) {
      const qs = getQuestionsForMode(mode.id, '2026-10-31');
      assert.equal(qs.length, 5, `Quiz mode ${mode.id} should return 5 questions`);
    }
    const dailyA = getQuestionsForMode('daily', '2026-10-31').map((q) => q.id);
    const dailyB = getQuestionsForMode('daily', '2026-10-31').map((q) => q.id);
    assert.deepEqual(dailyA, dailyB);
  });

  it('enforces strictly earned-only badges, XP levels, and daily streaks', () => {
    let state = createInitialProgressState();
    assert.equal(state.xp, 0);
    assert.equal(state.earnedBadgeIds.length, 0, 'Zero badges may be pre-awarded at start');
    assert.equal(BADGE_CATALOG.length, 8);

    // First lesson unlocks First Step
    const step1 = recordLessonCompleted(state, 'what-is-a-computer', '2026-10-30');
    state = step1.nextState;
    assert.equal(state.xp, 30);
    assert.equal(state.streakDays, 1);
    assert.ok(state.earnedBadgeIds.includes('first-step'));

    // Next consecutive day increments streak
    const streakCheck = updateStreakForDate(state, '2026-10-31');
    assert.equal(streakCheck.streakDays, 2);

    // Practicing 5 unique CLI commands unlocks Command Master
    for (const cmd of ['ipconfig', 'ping', 'nslookup', 'tracert', 'df -h']) {
      state = recordCommandPracticed(state, cmd, '2026-10-31').nextState;
    }
    assert.ok(state.earnedBadgeIds.includes('command-master'));

    // Solving 3 simulator tickets unlocks IT Problem Solver
    for (const ticket of ['no-internet', 'dns-failure', 'printer-offline']) {
      state = recordScenarioSolved(state, ticket, true, '2026-10-31').nextState;
    }
    assert.ok(state.earnedBadgeIds.includes('it-problem-solver'));

    // Passing Networking Quiz (5/5) unlocks Networking Explorer
    state = recordQuizCompleted(state, 'networking', 5, 5, '2026-10-31').nextState;
    assert.ok(state.earnedBadgeIds.includes('networking-explorer'));

    const lvl = getLevelInfo(state.xp);
    assert.ok(lvl.level >= 2);

    // Verify 3 networking beginner lessons also unlock Networking Explorer independently
    let lessonNetState = createInitialProgressState();
    for (const lid of ['what-is-an-ip-address', 'what-is-dns', 'what-is-dhcp']) {
      lessonNetState = recordLessonCompleted(lessonNetState, lid, '2026-10-31').nextState;
    }
    assert.ok(lessonNetState.earnedBadgeIds.includes('networking-explorer'));
  });

  it('provides all 13 Networking Visual Lessons and 13 Connected Roadmap Stages with XP toggle', async () => {
    const { NETWORKING_VISUAL_LESSONS, ROADMAP_13_STAGES } = await import(
      '../data/networkingLessonsAndRoadmap13'
    );
    const { recordRoadmapStageToggled } = await import('./gamification');

    assert.equal(NETWORKING_VISUAL_LESSONS.length, 13);
    for (const nl of NETWORKING_VISUAL_LESSONS) {
      assert.equal(nl.packetFlow.length, 4);
      assert.ok(nl.simpleExplanation.length > 20);
    }

    assert.equal(ROADMAP_13_STAGES.length, 13);
    ROADMAP_13_STAGES.forEach((st, idx) => {
      assert.equal(st.stageNumber, idx + 1);
      assert.ok(st.lessonLink.to.startsWith('/'));
      assert.ok(st.quizLink.to.startsWith('/'));
      assert.ok(st.practiceLink.to.startsWith('/'));
    });

    let stState = createInitialProgressState();
    const toggledOn = recordRoadmapStageToggled(
      stState,
      'stage-01-computer-basics',
      '2026-10-31'
    );
    assert.equal(toggledOn.xpGained, 20);
    assert.ok(
      toggledOn.nextState.completedRoadmapStageIds.includes('stage-01-computer-basics')
    );
    assert.ok(toggledOn.nextState.earnedBadgeIds.includes('first-step'));

    const toggledOff = recordRoadmapStageToggled(
      toggledOn.nextState,
      'stage-01-computer-basics',
      '2026-10-31'
    );
    assert.equal(toggledOff.nextState.completedRoadmapStageIds.length, 0);
  });

  it('simulates Windows, PowerShell, and Linux commands safely in Practice Terminal', () => {
    const ipRes = executeSimulatedCommand('ipconfig');
    assert.equal(ipRes.recognized, true);
    assert.match(ipRes.output, /192\.168\.10\.45/);
    assert.ok(ipRes.meaningBreakdown.length >= 2);

    const linuxRes = executeSimulatedCommand('df -h');
    assert.equal(linuxRes.recognized, true);
    assert.equal(linuxRes.shellLabel, 'Linux Bash');

    const clearRes = executeSimulatedCommand('clear');
    assert.equal(clearRes.clearScreen, true);

    const unknownRes = executeSimulatedCommand('rm -rf /');
    assert.equal(unknownRes.recognized, false);
  });
});

describe('Smart Search Engine', () => {
  it('matches issues by hex error code (0x80070005)', () => {
    const results = searchIssues(ALL_ISSUES, { query: '0x80070005' });
    assert.ok(results.length >= 1, 'Expected at least 1 match for 0x80070005');
    const topMatch = results[0];
    assert.ok(
      (topMatch.errorCode || '').toLowerCase().includes('0x80070005') ||
        topMatch.title.toLowerCase().includes('0x80070005')
    );
  });

  it('matches issues by symptom phrase and command strings', () => {
    const wifiResults = searchIssues(ALL_ISSUES, { query: 'WiFi connected no internet' });
    assert.ok(wifiResults.length >= 1);

    const cmdResults = searchIssues(ALL_ISSUES, { query: 'ipconfig /flushdns' });
    assert.ok(cmdResults.length >= 1);
  });

  it('filters accurately by category and difficulty level', () => {
    const linuxAdvanced = searchIssues(ALL_ISSUES, {
      category: 'Linux',
      difficulty: 'Advanced',
    });
    assert.ok(linuxAdvanced.length >= 1);
    for (const item of linuxAdvanced) {
      assert.equal(item.category, 'Linux');
      assert.equal(item.difficulty, 'Advanced');
    }
  });

  it('returns live suggestions and related issues excluding current issue', () => {
    const suggestions = getSearchSuggestions(ALL_ISSUES, 'printer offline', 5);
    assert.ok(suggestions.length >= 1 && suggestions.length <= 5);

    const sample = ALL_ISSUES[0];
    const related = getRelatedIssues(ALL_ISSUES, sample, 4);
    assert.equal(related.length, 4);
    assert.ok(related.every((r) => r.id !== sample.id));
  });
});

describe('IPv4 Subnet & CIDR Calculator', () => {
  it('accurately computes /26 subnet parameters', () => {
    const res = calculateSubnet('192.168.10.45', 26);
    assert.equal(res.valid, true);
    assert.equal(res.subnetMask, '255.255.255.192');
    assert.equal(res.wildcardMask, '0.0.0.63');
    assert.equal(res.networkAddress, '192.168.10.0');
    assert.equal(res.broadcastAddress, '192.168.10.63');
    assert.equal(res.firstUsableHost, '192.168.10.1');
    assert.equal(res.lastUsableHost, '192.168.10.62');
    assert.equal(res.totalAddresses, 64);
    assert.equal(res.usableHosts, 62);
    assert.equal(res.isPrivate, true);
  });

  it('accurately computes /30, /31 RFC 3021 point-to-point, and /32 host routes', () => {
    const slash30 = calculateSubnet('172.16.5.10', 30);
    assert.equal(slash30.networkAddress, '172.16.5.8');
    assert.equal(slash30.firstUsableHost, '172.16.5.9');
    assert.equal(slash30.lastUsableHost, '172.16.5.10');
    assert.equal(slash30.broadcastAddress, '172.16.5.11');
    assert.equal(slash30.usableHosts, 2);

    const slash31 = calculateSubnet('10.255.0.4', 31);
    assert.equal(slash31.usableHosts, 2);
    assert.equal(slash31.firstUsableHost, '10.255.0.4');
    assert.equal(slash31.lastUsableHost, '10.255.0.5');

    const slash32 = calculateSubnet('8.8.8.8', 32);
    assert.equal(slash32.usableHosts, 1);
    assert.equal(slash32.isPrivate, false);
    assert.match(slash32.scopeType, /Public/i);
  });

  it('converts subnet masks to CIDR prefixes and rejects non-contiguous or invalid IPs', () => {
    assert.equal(cidrToSubnetMask(24), '255.255.255.0');
    assert.equal(subnetMaskToCidr('255.255.254.0'), 23);
    assert.equal(subnetMaskToCidr('255.255.0.255'), null);
    assert.equal(isValidIpv4('999.1.1.1'), false);
    assert.equal(isValidIpv4('192.168.01.1'), false);
    assert.equal(calculateSubnet('169.254.10.25', 16).scopeType.includes('APIPA'), true);
  });
});

describe('3D Quick Desk & Inline /api/ai Helpers', () => {
  it('maps all 25 IT categories and AI Assistant to valid 3D stage presets', async () => {
    const {
      STAGE_PRESETS,
      formatDiagnosticAsPlainAnswer,
      getStagePresetForCategory,
      groupIssuesByCategory,
    } = await import('./quickDeskHelpers');

    for (const cat of ALL_CATEGORIES) {
      const preset = getStagePresetForCategory(cat);
      assert.ok(preset && STAGE_PRESETS[preset.id], `Missing 3D preset for ${cat}`);
      assert.ok(preset.label.length > 3);
    }

    assert.equal(getStagePresetForCategory('AI Assistant').id, 'ai');
    assert.equal(getStagePresetForCategory('DNS & DHCP').id, 'network');
    assert.equal(getStagePresetForCategory('Printer & Scanner').id, 'printer');
    assert.equal(getStagePresetForCategory('Laptop & Desktop Hardware').id, 'hardware');
    assert.equal(getStagePresetForCategory('Windows 10 & Windows 11').id, 'windows');

    const grouped = groupIssuesByCategory(ALL_ISSUES);
    assert.equal(grouped.length, 25);
    const totalGrouped = grouped.reduce((acc, g) => acc + g.issues.length, 0);
    assert.equal(totalGrouped, ALL_ISSUES.length);

    const formatted = formatDiagnosticAsPlainAnswer({
      problemSummary: 'DNS resolver cache contains stale records.',
      severity: 'Medium',
      possibleCauses: ['Stale DNS cache', 'ISP resolver outage'],
      steps: ['Flush local DNS cache', 'Test nslookup against 1.1.1.1'],
      commands: [
        {
          command: 'ipconfig /flushdns',
          shell: 'CMD (Admin)',
          description: 'Clears Windows DNS resolver cache',
          safetyWarning: 'Run in elevated Command Prompt',
        },
      ],
      expectedResult: 'Domain names resolve immediately.',
      furtherTroubleshooting: ['Check firewall UDP port 53'],
      followUpQuestions: ['How do I set 8.8.8.8 on Windows 11?'],
    });

    assert.match(formatted, /Summary \(Medium Severity\):/);
    assert.match(formatted, /1\. Flush local DNS cache/);
    assert.match(formatted, /ipconfig \/flushdns/);
    assert.match(formatted, /Expected Result: Domain names resolve immediately\./);
  });
});

describe('Developer Branding & Official WhatsApp Configuration', () => {
  it('exposes exact VICKY VICTORIX branding and single configured WhatsApp URL', async () => {
    const { DEVELOPER_BRANDING, buildWhatsAppUrl } = await import('./developerBranding');

    assert.equal(DEVELOPER_BRANDING.name, 'VICKY');
    assert.equal(DEVELOPER_BRANDING.brandName, 'VICTORIX');
    assert.equal(DEVELOPER_BRANDING.fullCreditName, 'VICKY VICTORIX');
    assert.equal(DEVELOPER_BRANDING.role, 'Website Designer & Developer');
    assert.equal(DEVELOPER_BRANDING.whatsappNumber, '916387661594');
    assert.equal(DEVELOPER_BRANDING.creditHeading, 'Website Designed & Developed By');
    assert.equal(DEVELOPER_BRANDING.ctaLabel, 'Contact Developer on WhatsApp');
    assert.equal(
      DEVELOPER_BRANDING.finalSiteTitle,
      'IT SUPPORT – Your Complete IT Troubleshooting Guide.'
    );
    assert.equal(
      DEVELOPER_BRANDING.finalDeveloperCredit,
      'Designed & Developed By VICKY (VICTORIX).'
    );
    assert.equal(
      DEVELOPER_BRANDING.whatsappUrl,
      'https://wa.me/916387661594?text=Hello%20Vicky%2C%20I%20visited%20your%20IT%20SUPPORT%20website%20and%20would%20like%20to%20connect%20with%20you.'
    );
    assert.equal(
      buildWhatsAppUrl('+91 63876 61594', DEVELOPER_BRANDING.whatsappMessage),
      DEVELOPER_BRANDING.whatsappUrl
    );
  });
});

describe('Global SEO & Runbook Enrichment Integrity', () => {
  it('enriches all 325+ runbooks with search-intent titles, word-boundary meta descriptions, examples, mistakes, FAQs, and vendor references', async () => {
    const { enrichRunbookSEO } = await import('./runbookSEO');

    assert.equal(ALL_ISSUES.length, 325);

    for (const issue of ALL_ISSUES) {
      const enriched = enrichRunbookSEO(issue);
      assert.ok(enriched.searchIntentTitle.length > 10, `Short SEO title on ${issue.id}`);
      assert.ok(
        enriched.metaDescription.length >= 100 && enriched.metaDescription.length <= 160,
        `Meta description length invalid on ${issue.id}: ${enriched.metaDescription.length} ("${enriched.metaDescription}")`
      );
      assert.ok(enriched.realWorldExample.length > 40, `Missing realWorldExample on ${issue.id}`);
      assert.equal(enriched.commonMistakes.length, 3, `Expected 3 common mistakes on ${issue.id}`);
      assert.ok(enriched.conclusionSummary.length > 30, `Missing conclusionSummary on ${issue.id}`);
      assert.ok(enriched.faqs.length >= 3, `Missing FAQs on ${issue.id}`);
      assert.ok(enriched.verificationProcedure.length >= 3, `Missing verification on ${issue.id}`);
      assert.ok(enriched.officialReferences.length >= 2, `Missing vendor refs on ${issue.id}`);
      for (const ref of enriched.officialReferences) {
        assert.ok(ref.url.startsWith('https://'), `Insecure or invalid ref URL on ${issue.id}: ${ref.url}`);
      }
    }
  });

  it('generates canonical sitemap covering 360 canonical indexable URLs and excludes noindex/alias pages', async () => {
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');
    const xml = buildSitemapXml('https://it-support-engg.vercel.app');

    assert.ok(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    assert.ok(xml.includes('<loc>https://it-support-engg.vercel.app/</loc>'));
    assert.ok(xml.includes('<loc>https://it-support-engg.vercel.app/tools</loc>'));
    assert.ok(xml.includes('<loc>https://it-support-engg.vercel.app/job-preparation</loc>'));
    assert.ok(xml.includes('<loc>https://it-support-engg.vercel.app/windows-troubleshooting</loc>'));
    assert.ok(xml.includes('<loc>https://it-support-engg.vercel.app/issues/windows-update-failed-with-error-0x80070005-access-denied</loc>'));
    assert.ok(xml.includes('<loc>https://it-support-engg.vercel.app/roadmap/help-desk-engineer</loc>'));

    // Non-canonical / noindex routes must be excluded from XML sitemap
    assert.ok(!xml.includes('<loc>https://it-support-engg.vercel.app/profile</loc>'));
    assert.ok(!xml.includes('<loc>https://it-support-engg.vercel.app/quick-desk</loc>'));

    // Count URLs in sitemap (35 canonical static routes + 325 issues = 360)
    const urlMatches = xml.match(/<loc>/g);
    assert.equal(urlMatches?.length, 360, `Expected 360 URLs in sitemap, found ${urlMatches?.length}`);
  });

  it('validates user bookmarks, 9 dedicated career roadmaps, reading time, auto-internal linking, and video guides', async () => {
    const { CAREER_ROADMAPS } = await import('../data/careerRoadmapsData');
    const {
      calculateIssueReadingTime,
      extractAutoInternalLinks,
      getRelatedTroubleshootingVideos,
    } = await import('./articleEnhancements');

    assert.equal(CAREER_ROADMAPS.length, 9);
    for (const track of CAREER_ROADMAPS) {
      assert.ok(track.phases.length >= 4, `Roadmap ${track.id} needs >= 4 phases`);
      assert.ok(track.faqs.length >= 2, `Roadmap ${track.id} needs >= 2 FAQs`);
    }

    // Bookmarks & local profile updates
    let bmState = createInitialProgressState();
    for (let i = 0; i < 5; i++) {
      bmState = recordBookmarkToggled(bmState, ALL_ISSUES[i].id, '2026-11-23').nextState;
    }
    assert.equal(bmState.bookmarkedIssueIds?.length, 5);
    assert.ok(bmState.earnedBadgeIds.includes('bookmark-curator'));

    const renamed = recordProfileUpdated(bmState, {
      profileName: 'Alex Support',
      targetRoadmapId: 'networking',
    });
    assert.equal(renamed.profileName, 'Alex Support');
    assert.equal(renamed.targetRoadmapId, 'networking');

    // Reading time, internal links, and related videos on sample issue
    const sample = ALL_ISSUES[0];
    const rt = calculateIssueReadingTime(sample);
    assert.ok(rt.wordCount > 40);
    assert.ok(rt.minutes >= 2 && rt.minutes <= 12);
    assert.match(rt.label, /\d+ min read/);

    const links = extractAutoInternalLinks(sample);
    assert.ok(links.length >= 3);

    const videos = getRelatedTroubleshootingVideos(sample);
    assert.equal(videos.length, 3);
    assert.ok(videos[0].chapters.length >= 3);
  });

  it('safely handles GA4 analytics initialization without crashing and redacts PII', async () => {
    const { getMeasurementId, trackEvent } = await import('./analytics');
    // Without VITE_GA_MEASUREMENT_ID, getMeasurementId returns undefined gracefully
    assert.equal(getMeasurementId(), undefined);
    // Calling trackEvent before initialization does not throw
    assert.doesNotThrow(() => {
      trackEvent('test_event', { user_email: 'test@example.com', count: 1 });
    });
  });

  it('verifies that public/google4b0bbeb71306411b.html exists with exact original Google content', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const filePath = path.resolve(process.cwd(), 'public/google4b0bbeb71306411b.html');
    assert.ok(fs.existsSync(filePath), 'public/google4b0bbeb71306411b.html must exist');
    const content = fs.readFileSync(filePath, 'utf8').trim();
    assert.equal(content, 'google-site-verification: google4b0bbeb71306411b.html');
  });

  it('verifies that index.html contains the exact Bing Webmaster Tools verification meta tag in head before scripts and body', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const indexPath = path.resolve(process.cwd(), 'index.html');
    const content = fs.readFileSync(indexPath, 'utf8');
    const matches = content.match(/<meta\s+name=["']msvalidate\.01["']\s+content=["']E3F2A39BE75B4A5D324D94657EF11B03["']\s*\/>/g);
    assert.ok(matches && matches.length === 1, 'Bing meta tag must exist exactly once in index.html');

    const metaIndex = content.indexOf('<meta name="msvalidate.01" content="E3F2A39BE75B4A5D324D94657EF11B03" />');
    const headCloseIndex = content.indexOf('</head>');
    const bodyOpenIndex = content.indexOf('<body');
    const firstScriptIndex = content.indexOf('<script');

    assert.ok(metaIndex !== -1, 'Bing meta tag must exist');
    assert.ok(headCloseIndex !== -1 && metaIndex < headCloseIndex, 'Bing meta tag must be inside <head>');
    assert.ok(bodyOpenIndex !== -1 && metaIndex < bodyOpenIndex, 'Bing meta tag must appear before <body>');
    assert.ok(firstScriptIndex !== -1 && metaIndex < firstScriptIndex, 'Bing meta tag must appear before any <script> tag to avoid parser stream timeouts');
  });

  it('verifies that public/BingSiteAuth.xml exists with exact Bing verification key', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const filePath = path.resolve(process.cwd(), 'public/BingSiteAuth.xml');
    assert.ok(fs.existsSync(filePath), 'public/BingSiteAuth.xml must exist');
    const content = fs.readFileSync(filePath, 'utf8');
    assert.ok(content.includes('<user>E3F2A39BE75B4A5D324D94657EF11B03</user>'));
  });

  it('verifies Google Tag Manager container GTM-N8XQFGK3 installation in head and body without duplicates', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const indexPath = path.resolve(process.cwd(), 'index.html');
    const content = fs.readFileSync(indexPath, 'utf8');

    // 1. Script in head
    const headGtmMatches = content.match(/googletagmanager\.com\/gtm\.js\?id=/g);
    assert.ok(headGtmMatches && headGtmMatches.length === 1, 'GTM head script must exist exactly once');
    assert.ok(content.includes("'GTM-N8XQFGK3'"), 'GTM container ID GTM-N8XQFGK3 must be specified in head snippet');

    // Check script is inside <head>
    const headCloseIndex = content.indexOf('</head>');
    const gtmScriptIndex = content.indexOf("'GTM-N8XQFGK3'");
    assert.ok(gtmScriptIndex !== -1 && gtmScriptIndex < headCloseIndex, 'GTM script must be inside <head>');

    // 2. Noscript iframe immediately after opening body
    const bodyOpenIndex = content.indexOf('<body');
    const noscriptIndex = content.indexOf('https://www.googletagmanager.com/ns.html?id=GTM-N8XQFGK3');
    assert.ok(noscriptIndex !== -1, 'GTM noscript iframe must exist');
    assert.ok(noscriptIndex > bodyOpenIndex, 'GTM noscript iframe must be placed inside <body>');
    
    // Ensure noscript occurs before root div
    const rootDivIndex = content.indexOf('<div id="root"></div>');
    assert.ok(noscriptIndex < rootDivIndex, 'GTM noscript must be placed immediately after <body> before #root');

    // 3. No duplicate containers
    const allGtmIdOccurrences = content.match(/GTM-N8XQFGK3/g);
    assert.equal(allGtmIdOccurrences?.length, 2, 'GTM-N8XQFGK3 must appear exactly twice (once in head script, once in body noscript)');
  });

  it('enforces GTM container ID cannot be used as GA4 Measurement ID and validates deduplication logic', async () => {
    const {
      GTM_CONTAINER_ID,
      getMeasurementId,
      pushToDataLayer,
      trackPageView,
      resetAnalyticsForTesting,
    } = await import('./analytics');

    assert.equal(GTM_CONTAINER_ID, 'GTM-N8XQFGK3');

    // Simulate accidentally setting VITE_GA_MEASUREMENT_ID to GTM container ID
    const origEnv = process.env.VITE_GA_MEASUREMENT_ID;
    try {
      process.env.VITE_GA_MEASUREMENT_ID = 'GTM-N8XQFGK3';
      assert.equal(getMeasurementId(), undefined, 'GTM container ID must be rejected as a GA4 Measurement ID');

      process.env.VITE_GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
      assert.equal(getMeasurementId(), undefined, 'Placeholder G-XXXXXXXXXX must be rejected');

      process.env.VITE_GA_MEASUREMENT_ID = 'G-VALID12345';
      assert.equal(getMeasurementId(), 'G-VALID12345', 'Valid G- prefixed Measurement ID must be accepted');
    } finally {
      process.env.VITE_GA_MEASUREMENT_ID = origEnv;
    }

    // Test pushToDataLayer and trackPageView deduplication
    const mockWindow = {
      dataLayer: [] as unknown[],
      location: { href: 'https://it-support-engg.vercel.app/windows-troubleshooting' },
      document: { title: 'Windows Troubleshooting' },
      navigator: { doNotTrack: '0' },
    };
    (globalThis as unknown as { window: typeof mockWindow }).window = mockWindow;

    resetAnalyticsForTesting();

    // Push test object to dataLayer
    pushToDataLayer({ event: 'test_event', test_val: 123 });
    assert.equal(mockWindow.dataLayer.length, 1);
    assert.deepEqual(mockWindow.dataLayer[0], { event: 'test_event', test_val: 123 });

    // Track initial page view
    trackPageView('/windows-troubleshooting', 'Windows Troubleshooting');
    assert.equal(mockWindow.dataLayer.length, 2);
    const pvEvent = mockWindow.dataLayer[1] as Record<string, unknown>;
    assert.equal(pvEvent.event, 'virtual_page_view');
    assert.equal(pvEvent.page_path, '/windows-troubleshooting');

    // Consecutive identical page view should be deduplicated (no duplicate push)
    trackPageView('/windows-troubleshooting', 'Windows Troubleshooting');
    assert.equal(mockWindow.dataLayer.length, 2, 'Duplicate consecutive page view should be ignored');

    // Navigating to a new route should track correctly
    trackPageView('/networking-tools', 'Networking Tools');
    assert.equal(mockWindow.dataLayer.length, 3, 'New route navigation must be tracked');
  });

  it('enforces concise runbook titles, 100% category guide coverage, zero generic fallback boilerplate, and static routeSEO parity', async () => {
    const { DOMAIN_GUIDES } = await import('../data/issuesIndex');
    const { enrichRunbookSEO } = await import('./runbookSEO');
    const { getAllPrerenderPaths, resolveStaticRouteSEO } = await import('./routeSEO');

    // 1. All 25 categories must be mapped into DOMAIN_GUIDES
    const coveredCategories = new Set(
      Object.values(DOMAIN_GUIDES).flatMap((guide) => guide.categories)
    );
    for (const cat of ALL_CATEGORIES) {
      assert.ok(
        coveredCategories.has(cat),
        `Category "${cat}" is missing from DOMAIN_GUIDES`
      );
    }

    // 2. Concise search-intent titles (<= 60 chars) & zero legacy generic fallbacks
    const bannedGeneric = [
      'Users or monitoring alerts report failures',
      'Recent configuration drift',
    ];
    for (const issue of ALL_ISSUES) {
      const enriched = enrichRunbookSEO(issue);
      assert.ok(
        enriched.searchIntentTitle.length <= 60,
        `SEO title too long on ${issue.id}: (${enriched.searchIntentTitle.length}) "${enriched.searchIntentTitle}"`
      );
      assert.ok(enriched.faqs.length >= 4, `Expected >= 4 FAQs on ${issue.id}`);

      const combined = `${issue.symptoms.join(' ')} ${issue.possibleCauses.join(' ')} ${issue.solutionSteps.join(' ')}`;
      for (const phrase of bannedGeneric) {
        assert.ok(
          !combined.includes(phrase),
          `Legacy boilerplate "${phrase}" found in ${issue.id}`
        );
      }
    }

    // 3. Static route SEO resolver covers all 365 concrete paths (360 canonical + 5 utility/alias)
    assert.equal(getAllPrerenderPaths().length, 365);

    const homeSeo = resolveStaticRouteSEO('/');
    assert.equal(homeSeo.canonicalUrl, 'https://it-support-engg.vercel.app/');
    assert.equal(homeSeo.isNotFound, false);

    const issueSeo = resolveStaticRouteSEO(`/issues/${ALL_ISSUES[0].slug}`);
    assert.equal(issueSeo.ogType, 'article');
    assert.equal(
      issueSeo.canonicalUrl,
      `https://it-support-engg.vercel.app/issues/${ALL_ISSUES[0].slug}`
    );

    const profileSeo = resolveStaticRouteSEO('/profile');
    assert.equal(profileSeo.robots, 'noindex, follow');

    const googleFormsSeo = resolveStaticRouteSEO('/google-forms');
    assert.equal(googleFormsSeo.robots, 'noindex, follow');

    const quickDeskSeo = resolveStaticRouteSEO('/quick-desk');
    assert.equal(quickDeskSeo.canonicalPath, '/issues');
    assert.ok(!quickDeskSeo.robots.includes('noindex'));

    const missingSeo = resolveStaticRouteSEO('/non-existent-it-route-xyz');
    assert.equal(missingSeo.isNotFound, true);
    assert.equal(missingSeo.robots, 'noindex, nofollow');
  });

  it('verifies production assets, Consent Mode v2 head config, API routes, sitemap static lastmod, and GA4 privacy/bot filters', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');

    // 1. Prototype deleted & brand assets exist
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), 'public/assets/aistudio/index_84beecad.html')),
      false,
      'Legacy AI Studio prototype file must remain deleted'
    );
    for (const asset of [
      'public/favicon.ico',
      'public/favicon.svg',
      'public/apple-touch-icon.png',
      'public/og-cover.jpg',
    ]) {
      const fullPath = path.resolve(process.cwd(), asset);
      assert.ok(fs.existsSync(fullPath), `${asset} must exist`);
      assert.ok(fs.statSync(fullPath).size > 100, `${asset} must be non-empty`);
    }

    // 2. Vercel API endpoints exist
    for (const apiFile of ['api/health.ts', 'api/indexnow.ts', 'api/contact.ts', 'api/sitemap.ts']) {
      assert.ok(fs.existsSync(path.resolve(process.cwd(), apiFile)), `${apiFile} must exist`);
    }

    // 3. Consent Mode v2 initialized before GTM in index.html
    const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const consentIdx = indexHtml.indexOf("gtag('consent', 'default'");
    const gtmIdx = indexHtml.indexOf("'GTM-N8XQFGK3'");
    assert.ok(consentIdx !== -1 && gtmIdx !== -1 && consentIdx < gtmIdx, 'Consent Mode v2 default must load before GTM');

    // 4. Google Form URL normalization & placeholder rejection
    const {
      getConfiguredContactEmail,
      normalizeGoogleFormEmbedUrl,
    } = await import('./siteConfig');
    assert.equal(
      normalizeGoogleFormEmbedUrl('https://docs.google.com/forms/d/e/1FAIpQLSeSampleId123/viewform?usp=sf_link'),
      'https://docs.google.com/forms/d/e/1FAIpQLSeSampleId123/viewform?usp=sf_link&embedded=true'
    );
    assert.equal(normalizeGoogleFormEmbedUrl('https://evil.example.com/forms/d/e/123'), undefined);
    assert.equal(normalizeGoogleFormEmbedUrl('https://docs.google.com/forms/d/e/YOUR_FORM_ID/viewform'), undefined);
    assert.equal(getConfiguredContactEmail('support@example.com'), undefined);
    assert.equal(getConfiguredContactEmail('desk@vickyvictorix.in'), 'desk@vickyvictorix.in');

    // 5. Static lastmod and legal priority 0.3 in sitemap.xml
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');
    const xml = buildSitemapXml('https://it-support-engg.vercel.app');
    assert.ok(xml.includes('<lastmod>2026-12-10</lastmod>'));
    assert.match(xml, /<loc>https:\/\/it-support-engg\.vercel\.app\/privacy-policy<\/loc>\s*<lastmod>2026-12-10<\/lastmod>\s*<changefreq>weekly<\/changefreq>\s*<priority>0\.3<\/priority>/);

    // 6. GA4 URL query scrubbing & localhost/webdriver suppression
    const {
      resetAnalyticsForTesting,
      sanitizeLocationUrl,
      sanitizeTrackedPath,
      trackPageView,
    } = await import('./analytics');

    assert.equal(
      sanitizeTrackedPath('/issues?q=secret+password+john@acme.com&category=DNS'),
      '/issues?category=DNS'
    );
    assert.equal(
      sanitizeLocationUrl('https://it-support-engg.vercel.app/ai-assistant?mode=tutor&q=my+email@test.com'),
      'https://it-support-engg.vercel.app/ai-assistant?mode=tutor'
    );

    const localWin = {
      dataLayer: [] as unknown[],
      location: { href: 'http://localhost:3000/issues', hostname: 'localhost' },
      document: { title: 'Issues' },
      navigator: { doNotTrack: '0', webdriver: false },
    };
    (globalThis as unknown as { window: typeof localWin }).window = localWin;
    resetAnalyticsForTesting();
    trackPageView('/issues', 'Issues');
    assert.equal(localWin.dataLayer.length, 0, 'localhost page views must be suppressed');

    const botWin = {
      dataLayer: [] as unknown[],
      location: { href: 'https://it-support-engg.vercel.app/issues', hostname: 'it-support-engg.vercel.app' },
      document: { title: 'Issues' },
      navigator: { doNotTrack: '0', webdriver: true },
    };
    (globalThis as unknown as { window: typeof botWin }).window = botWin;
    resetAnalyticsForTesting();
    trackPageView('/issues', 'Issues');
    assert.equal(botWin.dataLayer.length, 0, 'automated webdriver page views must be suppressed');
  });
});

describe('Pre-Deployment Security & Reliability Fixes', () => {
  it('enforces IndexNow server authentication, canonical host validation, external URL rejection, and rate limiting', async () => {
    const {
      handleIndexNowRequest,
      isValidCanonicalIndexNowUrl,
      resetIndexNowRateLimitForTesting,
    } = await import('../../api/indexnow');

    assert.equal(isValidCanonicalIndexNowUrl('https://it-support-engg.vercel.app/issues'), true);
    assert.equal(isValidCanonicalIndexNowUrl('https://evil.com/it-support-engg.vercel.app'), false);
    assert.equal(isValidCanonicalIndexNowUrl('http://it-support-engg.vercel.app/issues'), false);
    assert.equal(isValidCanonicalIndexNowUrl('https://it-support-engg.vercel.app:8443/issues'), false);

    const origAdmin = process.env.INDEXNOW_ADMIN_SECRET;
    const origKey = process.env.INDEXNOW_API_KEY;
    const origFetch = globalThis.fetch;

    try {
      resetIndexNowRateLimitForTesting();

      // GET method blocked
      const getRes = await handleIndexNowRequest({ method: 'GET' });
      assert.equal(getRes.status, 405);

      // Fail closed when INDEXNOW_ADMIN_SECRET is unset even if API key exists
      delete process.env.INDEXNOW_ADMIN_SECRET;
      process.env.INDEXNOW_API_KEY = 'sample-indexnow-key-1234';
      const missingSecretRes = await handleIndexNowRequest({
        method: 'POST',
        headers: { authorization: 'Bearer anything' },
        body: { urlList: ['https://it-support-engg.vercel.app/'] },
      });
      assert.equal(missingSecretRes.status, 503);

      // Reject unauthorized / wrong Bearer secret
      process.env.INDEXNOW_ADMIN_SECRET = 'super-private-admin-token-999';
      const noAuthRes = await handleIndexNowRequest({
        method: 'POST',
        clientIp: '203.0.113.10',
        body: { urlList: ['https://it-support-engg.vercel.app/'] },
      });
      assert.equal(noAuthRes.status, 401);

      const wrongAuthRes = await handleIndexNowRequest({
        method: 'POST',
        clientIp: '203.0.113.10',
        headers: { authorization: 'Bearer wrong-token' },
        body: { urlList: ['https://it-support-engg.vercel.app/'] },
      });
      assert.equal(wrongAuthRes.status, 401);

      // Reject external URLs without calling upstream fetch
      let fetchCalled = false;
      globalThis.fetch = (async () => {
        fetchCalled = true;
        return new Response(null, { status: 200, statusText: 'OK' });
      }) as typeof fetch;

      const externalUrlRes = await handleIndexNowRequest({
        method: 'POST',
        clientIp: '203.0.113.11',
        headers: { authorization: 'Bearer super-private-admin-token-999' },
        body: {
          urlList: [
            'https://it-support-engg.vercel.app/',
            'https://attacker.example/phishing',
          ],
        },
      });
      assert.equal(externalUrlRes.status, 400);
      assert.equal(fetchCalled, false, 'External URLs must be rejected before calling IndexNow');

      // Accept valid authenticated canonical submission and deduplicate URLs
      const okRes = await handleIndexNowRequest({
        method: 'POST',
        clientIp: '203.0.113.12',
        headers: { authorization: 'Bearer super-private-admin-token-999' },
        body: {
          urlList: [
            'https://it-support-engg.vercel.app/',
            'https://it-support-engg.vercel.app/',
            'https://it-support-engg.vercel.app/issues',
          ],
        },
      });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.payload.submittedUrls, 2);
      assert.equal(fetchCalled, true);

      // Rate limit check (10 requests/min allowed, 11th rejected with 429)
      resetIndexNowRateLimitForTesting();
      for (let i = 0; i < 10; i++) {
        const res = await handleIndexNowRequest({
          method: 'POST',
          clientIp: '203.0.113.13',
          headers: { 'x-indexnow-admin-secret': 'super-private-admin-token-999' },
          body: { urlList: ['https://it-support-engg.vercel.app/'] },
        });
        assert.equal(res.status, 200);
      }
      const rateLimitedRes = await handleIndexNowRequest({
        method: 'POST',
        clientIp: '203.0.113.13',
        headers: { 'x-indexnow-admin-secret': 'super-private-admin-token-999' },
        body: { urlList: ['https://it-support-engg.vercel.app/'] },
      });
      assert.equal(rateLimitedRes.status, 429);
    } finally {
      globalThis.fetch = origFetch;
      if (origAdmin === undefined) delete process.env.INDEXNOW_ADMIN_SECRET;
      else process.env.INDEXNOW_ADMIN_SECRET = origAdmin;
      if (origKey === undefined) delete process.env.INDEXNOW_API_KEY;
      else process.env.INDEXNOW_API_KEY = origKey;
      resetIndexNowRateLimitForTesting();
    }
  });

  it('enforces Contact API honeypot blocking, AbortController timeout, IP filtering, and rate limiting', async () => {
    const {
      handleContactRequest,
      isAllowedWebhookUrl,
      resetContactRateLimitForTesting,
    } = await import('../../api/contact');

    assert.equal(isAllowedWebhookUrl('https://hooks.slack.com/services/T00/B00/XXX'), true);
    assert.equal(isAllowedWebhookUrl('http://hooks.slack.com/services/T00/B00/XXX'), false);
    assert.equal(isAllowedWebhookUrl('https://127.0.0.1/hook'), false);
    assert.equal(isAllowedWebhookUrl('https://169.254.169.254/latest/meta-data'), false);
    assert.equal(isAllowedWebhookUrl('https://192.168.1.10/webhook'), false);
    assert.equal(isAllowedWebhookUrl('https://10.0.0.5/webhook'), false);

    const origWebhook = process.env.CONTACT_WEBHOOK_URL;
    const origFetch = globalThis.fetch;

    try {
      process.env.CONTACT_WEBHOOK_URL = 'https://webhook.example.org/contact';
      resetContactRateLimitForTesting();

      // Honeypot blocks spam before any webhook fetch
      let webhookCalled = false;
      globalThis.fetch = (async () => {
        webhookCalled = true;
        return new Response(null, { status: 200 });
      }) as typeof fetch;

      const spamRes = await handleContactRequest({
        clientIp: '198.51.100.1',
        body: {
          name: 'Spam Bot',
          email: 'bot@spam.example.org',
          message: 'Buy backlinks now',
          website: 'https://spam.example.org',
        },
      });
      assert.equal(spamRes.status, 400);
      assert.equal(spamRes.payload.spamBlocked, true);
      assert.equal(webhookCalled, false, 'Honeypot spam must not forward to webhook');

      // AbortController timeout returns 504
      globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            const abortErr = new Error('The operation was aborted');
            abortErr.name = 'AbortError';
            reject(abortErr);
          });
        })) as typeof fetch;

      const timeoutRes = await handleContactRequest({
        clientIp: '198.51.100.2',
        timeoutMs: 25,
        body: {
          name: 'Alex Engineer',
          email: 'alex@company.org',
          topic: 'Runbook Fix',
          message: 'Please check step 3 syntax on Windows 11 24H2.',
          website: '',
        },
      });
      assert.equal(timeoutRes.status, 504);
      assert.equal(timeoutRes.payload.timedOut, true);

      // Valid submission succeeds when webhook responds 200
      globalThis.fetch = (async () => new Response(null, { status: 200 })) as typeof fetch;
      const okRes = await handleContactRequest({
        clientIp: '198.51.100.3',
        body: {
          name: 'Alex Engineer',
          email: 'alex@company.org',
          topic: 'Runbook Fix',
          message: 'Please check step 3 syntax on Windows 11 24H2.',
          website: '',
        },
      });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.payload.delivered, true);
    } finally {
      globalThis.fetch = origFetch;
      if (origWebhook === undefined) delete process.env.CONTACT_WEBHOOK_URL;
      else process.env.CONTACT_WEBHOOK_URL = origWebhook;
      resetContactRateLimitForTesting();
    }
  });

  it('tracks SPA pageviews only after lazy route title updates and eliminates 60ms setTimeout', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const {
      createSpaPageViewCoordinator,
      resetAnalyticsForTesting,
      trackPageView,
    } = await import('./analytics');

    // Confirm arbitrary 60ms timeout was removed from App.tsx
    const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    assert.equal(/setTimeout\s*\(/.test(appSource), false, 'App.tsx must not rely on setTimeout for GA4 tracking');

    const tracked: Array<{ path: string; title: string }> = [];
    const mockWin = {
      dataLayer: [] as unknown[],
      location: { href: 'https://it-support-engg.vercel.app/' },
      document: { title: 'IT SUPPORT' },
      navigator: { doNotTrack: '0' },
    };
    (globalThis as unknown as { window: typeof mockWin }).window = mockWin;
    resetAnalyticsForTesting();

    const coordinator = createSpaPageViewCoordinator((fullPath, pageTitle) => {
      tracked.push({ path: fullPath, title: pageTitle });
      trackPageView(fullPath, pageTitle);
    });

    // 1. Navigating to a lazy route must wait until SEO updates document.title
    coordinator.onRouteChange({
      pathname: '/issues/fix-dns-server-not-responding',
      fullPath: '/issues/fix-dns-server-not-responding',
      appliedSeo: {
        pathname: '/',
        canonicalPath: '/',
        title: 'IT SUPPORT — Home',
      },
    });
    assert.equal(tracked.length, 0, 'Must not track while lazy route still has old title');
    assert.equal(coordinator.hasPendingRoute(), true);

    // 2. Lazy chunk mounts and dispatches updated title
    coordinator.onSeoUpdated({
      pathname: '/issues/fix-dns-server-not-responding',
      canonicalPath: '/issues/fix-dns-server-not-responding',
      title: 'Fix DNS Server Not Responding | IT SUPPORT',
    });
    assert.equal(tracked.length, 1);
    assert.deepEqual(tracked[0], {
      path: '/issues/fix-dns-server-not-responding',
      title: 'Fix DNS Server Not Responding | IT SUPPORT',
    });
    assert.equal(coordinator.hasPendingRoute(), false);

    // 3. Re-emitting SEO update for the same route does not create duplicate pageviews
    coordinator.onSeoUpdated({
      pathname: '/issues/fix-dns-server-not-responding',
      canonicalPath: '/issues/fix-dns-server-not-responding',
      title: 'Fix DNS Server Not Responding | IT SUPPORT',
    });
    assert.equal(tracked.length, 1);
    assert.equal(mockWin.dataLayer.length, 1);

    // 4. Rapid route change cancels stale lazy route
    coordinator.onRouteChange({
      pathname: '/linux-troubleshooting',
      fullPath: '/linux-troubleshooting',
      appliedSeo: {
        pathname: '/issues/fix-dns-server-not-responding',
        canonicalPath: '/issues/fix-dns-server-not-responding',
        title: 'Fix DNS Server Not Responding | IT SUPPORT',
      },
    });
    coordinator.onRouteChange({
      pathname: '/about',
      fullPath: '/about',
      appliedSeo: {
        pathname: '/issues/fix-dns-server-not-responding',
        canonicalPath: '/issues/fix-dns-server-not-responding',
        title: 'Fix DNS Server Not Responding | IT SUPPORT',
      },
    });
    // Late stale update ignored
    coordinator.onSeoUpdated({
      pathname: '/linux-troubleshooting',
      canonicalPath: '/linux-troubleshooting',
      title: 'Linux Troubleshooting | IT SUPPORT',
    });
    assert.equal(tracked.length, 1);

    coordinator.onSeoUpdated({
      pathname: '/about',
      canonicalPath: '/about',
      title: 'About IT SUPPORT | IT SUPPORT',
    });
    assert.equal(tracked.length, 2);
    assert.equal(tracked[1].title, 'About IT SUPPORT | IT SUPPORT');
  });

  it('aligns ConsentBanner defaults with regional Consent Mode and embeds official Google Form in feedback modal', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const {
      DEFAULT_FEEDBACK_FORM_SHORT_URL,
      DEFAULT_PUBLIC_GOOGLE_FORM_EMBED_URL,
      DEFAULT_PUBLIC_GOOGLE_FORM_URL,
      getDefaultConsentPreferences,
      getFeedbackFormEmbedConfig,
      getGoogleFormSubmissionConfig,
      normalizeGoogleFormEmbedUrl,
      normalizeGoogleFormResponseUrl,
    } = await import('./siteConfig');

    // Regional Consent defaults align with index.html
    assert.deepEqual(getDefaultConsentPreferences('Europe/Berlin', 'de-DE'), {
      analytics: false,
      ads: false,
    });
    assert.deepEqual(getDefaultConsentPreferences('Europe/London', 'en-GB'), {
      analytics: false,
      ads: false,
    });
    assert.deepEqual(getDefaultConsentPreferences('America/New_York', 'en-US'), {
      analytics: true,
      ads: true,
    });
    assert.deepEqual(getDefaultConsentPreferences('Asia/Kolkata', 'en-IN'), {
      analytics: true,
      ads: true,
    });

    // Official feedback Google Form URL mapping (no invented entry IDs)
    assert.equal(DEFAULT_FEEDBACK_FORM_SHORT_URL, 'https://forms.gle/Tnj7n93u5vfphVoC7');
    assert.equal(
      normalizeGoogleFormEmbedUrl('https://forms.gle/Tnj7n93u5vfphVoC7'),
      DEFAULT_PUBLIC_GOOGLE_FORM_EMBED_URL
    );
    assert.deepEqual(getFeedbackFormEmbedConfig(), {
      embedUrl: DEFAULT_PUBLIC_GOOGLE_FORM_EMBED_URL,
      directUrl: DEFAULT_FEEDBACK_FORM_SHORT_URL,
    });
    assert.ok(DEFAULT_PUBLIC_GOOGLE_FORM_URL.startsWith('https://docs.google.com/forms/d/e/1FAIpQLSerRswKTNEumCYJPclhP_PzO6u_UMy_dB0rZFgUzlzSzr6MVA/viewform'));

    // Google Form response URL + entry ID validation never invents values
    assert.equal(getGoogleFormSubmissionConfig(), null);
    assert.equal(
      normalizeGoogleFormResponseUrl('https://docs.google.com/forms/d/e/1FAIpQLSeSample123/viewform?usp=sf_link'),
      'https://docs.google.com/forms/d/e/1FAIpQLSeSample123/formResponse'
    );
    assert.deepEqual(
      getGoogleFormSubmissionConfig({
        formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSeSample123/viewform',
        nameEntry: 'entry.111222333',
        locationEntry: 'entry.444555666',
        descriptionEntry: 'entry.777888999',
      }),
      {
        actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSeSample123/formResponse',
        nameEntry: 'entry.111222333',
        locationEntry: 'entry.444555666',
        descriptionEntry: 'entry.777888999',
      }
    );

    // Feedback modal embeds official Google Form iframe and removed custom API / WhatsApp / Contact fallbacks
    const devBrandingSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/DeveloperBranding.tsx'),
      'utf8'
    );
    const modalSlice = devBrandingSrc.slice(devBrandingSrc.indexOf('export const FloatingFeedbackWidget'));
    assert.ok(modalSlice.includes('<iframe'));
    assert.ok(modalSlice.includes('getFeedbackFormEmbedConfig()'));
    assert.ok(modalSlice.includes('google-form-embed-iframe'));
    assert.equal(modalSlice.includes("fetch('/api/feedback'"), false);
    assert.equal(modalSlice.includes('Feedback Category'), false);
    assert.equal(modalSlice.includes('Google Form Embed Not Configured Yet'), false);
    assert.equal(modalSlice.includes('WhatsAppContactButton'), false);
    assert.equal(modalSlice.includes('Contact Page'), false);
  });

  it('configures Google Forms & Drive OAuth scopes with in-memory token caching and sanitized form URLs', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { SCOPES } = await import('./googleWorkspaceAuth');
    const { buildDriveFileApiUrl, buildFormsApiUrl } = await import('./googleFormsApi');

    assert.deepEqual([...SCOPES], [
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/drive.file',
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/forms.body',
      'https://www.googleapis.com/auth/forms.body.readonly',
      'https://www.googleapis.com/auth/forms.responses.readonly',
    ]);

    const authSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/utils/googleWorkspaceAuth.ts'),
      'utf8'
    );
    assert.equal(/\blocalStorage\s*\./.test(authSrc), false, 'Access token must never use localStorage');
    assert.equal(/\bsessionStorage\s*\./.test(authSrc), false, 'Access token must never use sessionStorage');

    assert.equal(
      buildFormsApiUrl(' 1FAIpQLSc/test?id ', '/responses'),
      'https://forms.googleapis.com/v1/forms/1FAIpQLSc%2Ftest%3Fid/responses'
    );
    assert.equal(
      buildDriveFileApiUrl(' file/123 '),
      'https://www.googleapis.com/drive/v3/files/file%2F123'
    );
  });

  it('verifies /api/feedback inspects public Google Forms, enforces 3-field modal, rejects closed/login forms, and only succeeds on genuine acceptance', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const {
      extractGoogleFormInspection,
      handleFeedbackRequest,
      resetFeedbackRateLimitForTesting,
    } = await import('../../api/feedback');

    // Feedback modal uses responsive official Google Form embed without custom POST API or fallback form state
    const devBrandingSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/DeveloperBranding.tsx'),
      'utf8'
    );
    const modalSlice = devBrandingSrc.slice(
      devBrandingSrc.indexOf('export const FloatingFeedbackWidget')
    );
    assert.equal(
      modalSlice.includes('Google Forms submission is not configured yet'),
      false
    );
    assert.equal(modalSlice.includes("mode: 'no-cors'"), false);
    assert.equal(modalSlice.includes("fetch('/api/feedback'"), false);
    assert.equal(modalSlice.includes('Feedback Category'), false);
    assert.equal(modalSlice.includes('userExperience'), false);
    assert.equal(modalSlice.includes('EXPERIENCE_OPTIONS'), false);
    assert.ok(modalSlice.includes('src={embedUrl}'));
    assert.ok(modalSlice.includes('Open directly in Google Forms'));

    // Parse real FB_PUBLIC_LOAD_DATA_ format for exact 3 required fields (Name, Location, Suggestion / Idea)
    const sampleHtml = `
      <html><body>
      <input type="hidden" name="fbzx" value="9876543210">
      <script>var FB_PUBLIC_LOAD_DATA_ = [null,["Feedback",[[101,"Name",null,0,[[111222333,null,1]]],[102,"Location (City, Country)",null,0,[[444555666,null,1]]],[103,"Suggestion / Idea",null,1,[[777888999,null,1]]]]],null,null];</script>
      </body></html>
    `;
    const openInspection = extractGoogleFormInspection({
      formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/viewform',
      actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/formResponse',
      status: 200,
      html: sampleHtml,
    });
    assert.equal(openInspection.acceptingResponses, true);
    assert.equal(openInspection.fbzx, '9876543210');
    assert.deepEqual(openInspection.matchedEntries, {
      nameEntry: 'entry.111222333',
      locationEntry: 'entry.444555666',
      descriptionEntry: 'entry.777888999',
    });

    // Closed form detection
    const closedInspection = extractGoogleFormInspection({
      formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/viewform',
      actionUrl: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/formResponse',
      status: 302,
      locationHeader: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/closedform',
      html: '',
    });
    assert.equal(closedInspection.acceptingResponses, false);

    // End-to-end handleFeedbackRequest tests with mocked fetch
    const origFetch = globalThis.fetch;
    try {
      resetFeedbackRateLimitForTesting();

      // 1. Closed form must fail (never report accepted: true)
      globalThis.fetch = (async () =>
        new Response('no longer accepting responses', {
          status: 302,
          headers: {
            location: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/closedform',
          },
        })) as typeof fetch;

      const closedRes = await handleFeedbackRequest({
        clientIp: '198.51.100.51',
        body: {
          visitorName: 'Aarav',
          visitorLocation: 'Delhi, India',
          suggestions: 'Great DNS guide.',
        },
      });
      assert.equal(closedRes.status, 503);
      assert.equal(closedRes.payload.accepted, false);

      // 2. Open form + Google Forms HTTP 400 rejection must fail and allow retry with same content
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        if (!init?.method || init.method === 'GET') {
          return new Response(sampleHtml, { status: 200 });
        }
        return new Response('Bad Request', { status: 400 });
      }) as typeof fetch;

      const rejectedRes = await handleFeedbackRequest({
        clientIp: '198.51.100.52',
        body: {
          visitorName: 'Aarav',
          visitorLocation: 'Delhi, India',
          suggestions: 'Add BitLocker TPM recovery steps.',
        },
      });
      assert.equal(rejectedRes.status, 400);
      assert.equal(rejectedRes.payload.accepted, false);

      // 3. Retry with identical payload succeeds once Google Forms accepts
      let submittedFormBody = '';
      globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
        if (!init?.method || init.method === 'GET') {
          return new Response(sampleHtml, { status: 200 });
        }
        submittedFormBody = String(init.body || '');
        return new Response(
          '<div class="freebirdFormviewerViewResponseConfirmationMessage">Your response has been recorded.</div>',
          { status: 200 }
        );
      }) as typeof fetch;

      const okRes = await handleFeedbackRequest({
        clientIp: '198.51.100.53',
        body: {
          visitorName: 'Aarav',
          visitorLocation: 'Delhi, India',
          suggestions: 'Add BitLocker TPM recovery steps.',
        },
      });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.payload.accepted, true);
      assert.equal(okRes.payload.destination, 'google_forms');
      assert.ok(submittedFormBody.includes('entry.111222333=Aarav'));
      assert.ok(submittedFormBody.includes('entry.444555666=Delhi'));
      assert.ok(submittedFormBody.includes('entry.777888999=Add+BitLocker'));
    } finally {
      globalThis.fetch = origFetch;
      resetFeedbackRateLimitForTesting();
    }
  });
});

describe('Master Production Systems: Feedback Primary Google Forms, Newsletter, Engagement, Analytics & AdSense', () => {
  it('enforces Google Forms as primary feedback destination with optional secondary mirrors, dedup, and honeypot protection', async () => {
    const crypto = await import('node:crypto');
    const { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
    const pemKey = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();

    const { handleFeedbackRequest, resetFeedbackRateLimitForTesting } = await import(
      '../../api/feedback'
    );
    const { resetGoogleTokenCacheForTesting } = await import('../../api/_lib/integrations');

    const origEnv = {
      GOOGLE_SHEETS_SPREADSHEET_ID: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
      GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY,
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      FEEDBACK_NOTIFY_EMAIL: process.env.FEEDBACK_NOTIFY_EMAIL,
      FEEDBACK_WEBHOOK_URL: process.env.FEEDBACK_WEBHOOK_URL,
    };
    const origFetch = globalThis.fetch;

    const sampleFormHtml = `
      <html><body>
      <input type="hidden" name="fbzx" value="123456789">
      <script>var FB_PUBLIC_LOAD_DATA_ = [null,["Feedback",[[101,"Name",null,0,[[111222333,null,1]]],[102,"Location (City, Country)",null,0,[[444555666,null,1]]],[103,"Suggestion / Idea",null,1,[[777888999,null,1]]]]],null,null];</script>
      </body></html>
    `;

    try {
      resetFeedbackRateLimitForTesting();
      resetGoogleTokenCacheForTesting();

      process.env.GOOGLE_SHEETS_SPREADSHEET_ID = 'sheet-test-id-123';
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL = 'svc@test-project.iam.gserviceaccount.com';
      process.env.GOOGLE_PRIVATE_KEY = pemKey;
      process.env.RESEND_API_KEY = 're_test_key_123';
      process.env.FEEDBACK_NOTIFY_EMAIL = 'admin@example.org';
      process.env.FEEDBACK_WEBHOOK_URL = 'https://hooks.example.org/feedback';

      const calledUrls: string[] = [];
      let simulateClosedGoogleForm = false;
      globalThis.fetch = (async (url: unknown, init?: RequestInit) => {
        const u = String(url);
        calledUrls.push(u);
        if (u.includes('docs.google.com/forms')) {
          if (simulateClosedGoogleForm) {
            return new Response('no longer accepting responses', {
              status: 302,
              headers: { location: 'https://docs.google.com/forms/d/e/1FAIpQLScTest/closedform' },
            });
          }
          if (!init?.method || init.method === 'GET') {
            return new Response(sampleFormHtml, { status: 200 });
          }
          return new Response(
            '<div class="freebirdFormviewerViewResponseConfirmationMessage">Your response has been recorded.</div>',
            { status: 200 }
          );
        }
        if (u.includes('oauth2.googleapis.com/token')) {
          return new Response(JSON.stringify({ access_token: 'mock-token', expires_in: 3600 }), {
            status: 200,
          });
        }
        return new Response(JSON.stringify({ ok: true, id: 'msg_123' }), { status: 200 });
      }) as typeof fetch;

      // 1. Honeypot rejection before any external API calls
      const spamRes = await handleFeedbackRequest({
        clientIp: '198.51.100.60',
        body: {
          visitorName: 'Spammer',
          visitorLocation: 'Unknown',
          suggestions: 'Click here for cheap SEO links',
          website: 'https://spam.invalid',
        },
      });
      assert.equal(spamRes.status, 400);
      assert.equal(spamRes.payload.spamBlocked, true);
      assert.equal(calledUrls.length, 0);

      // 2. If primary Google Form fails/is closed, fail strictly without silently falling back to Sheets/Email
      simulateClosedGoogleForm = true;
      const failPrimary = await handleFeedbackRequest({
        clientIp: '198.51.100.60',
        body: {
          visitorName: 'Rohan Sharma',
          visitorLocation: 'Bengaluru, India',
          suggestions: 'Add Windows 11 24H2 Kerberos PKINIT event ID 19 troubleshooting.',
        },
      });
      assert.equal(failPrimary.status, 503);
      assert.equal(failPrimary.payload.accepted, false);
      assert.equal(calledUrls.some((u) => u.includes('sheets.googleapis.com')), false);

      // 3. Valid Google Forms submission succeeds as primary destination + mirrors to Sheets/Webhook/Resend
      simulateClosedGoogleForm = false;
      const okRes = await handleFeedbackRequest({
        clientIp: '198.51.100.61',
        body: {
          visitorName: 'Rohan Sharma',
          visitorLocation: 'Bengaluru, India',
          suggestions: 'Add Windows 11 24H2 Kerberos PKINIT event ID 19 troubleshooting.',
        },
      });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.payload.accepted, true);
      assert.equal(okRes.payload.destination, 'google_forms');
      assert.match(String(okRes.payload.submissionId), /^FB-\d{8}-[A-F0-9]{6}$/);
      assert.deepEqual(okRes.payload.channels, ['google_forms', 'google_sheets', 'webhook', 'email']);
      assert.ok(calledUrls.some((u) => u.includes('docs.google.com/forms')));
      assert.ok(calledUrls.some((u) => u.includes('sheets.googleapis.com')));
      assert.ok(calledUrls.some((u) => u.includes('api.resend.com/emails')));
      assert.ok(calledUrls.some((u) => u.includes('hooks.example.org/feedback')));

      // 4. Immediate duplicate submission returns 409
      const dupRes = await handleFeedbackRequest({
        clientIp: '198.51.100.62',
        body: {
          visitorName: 'Rohan Sharma',
          visitorLocation: 'Bengaluru, India',
          suggestions: 'Add Windows 11 24H2 Kerberos PKINIT event ID 19 troubleshooting.',
        },
      });
      assert.equal(dupRes.status, 409);
      assert.equal(dupRes.payload.duplicate, true);
    } finally {
      globalThis.fetch = origFetch;
      resetFeedbackRateLimitForTesting();
      resetGoogleTokenCacheForTesting();
      for (const [k, v] of Object.entries(origEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  it('validates Newsletter API fail-closed 503, consent enforcement, duplicate protection, and HMAC unsubscribe', async () => {
    const {
      handleNewsletterRequest,
      handleNewsletterUnsubscribe,
      resetNewsletterStateForTesting,
      signNewsletterUnsubscribeToken,
      verifyNewsletterUnsubscribeToken,
    } = await import('../../api/newsletter');

    const origEnv = {
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      RESEND_AUDIENCE_ID: process.env.RESEND_AUDIENCE_ID,
      GOOGLE_SHEETS_SPREADSHEET_ID: process.env.GOOGLE_SHEETS_SPREADSHEET_ID,
      GOOGLE_SERVICE_ACCOUNT_EMAIL: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      GOOGLE_PRIVATE_KEY: process.env.GOOGLE_PRIVATE_KEY,
      NEWSLETTER_WEBHOOK_URL: process.env.NEWSLETTER_WEBHOOK_URL,
      NEWSLETTER_UNSUBSCRIBE_SECRET: process.env.NEWSLETTER_UNSUBSCRIBE_SECRET,
    };
    const origFetch = globalThis.fetch;

    try {
      resetNewsletterStateForTesting();
      delete process.env.RESEND_API_KEY;
      delete process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
      delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
      delete process.env.GOOGLE_PRIVATE_KEY;
      delete process.env.NEWSLETTER_WEBHOOK_URL;
      process.env.NEWSLETTER_UNSUBSCRIBE_SECRET = 'test-newsletter-hmac-secret-2026';

      // 1. Fails closed with 503 when unconfigured
      const unconfigured = await handleNewsletterRequest({
        clientIp: '203.0.113.70',
        body: { email: 'reader@example.org', topic: 'network', consentAccepted: true },
      });
      assert.equal(unconfigured.status, 503);
      assert.equal(unconfigured.payload.configured, false);

      // 2. Requires email + consent when webhook/Resend is configured
      process.env.NEWSLETTER_WEBHOOK_URL = 'https://hooks.example.org/newsletter';
      process.env.RESEND_API_KEY = 're_test_newsletter_key';

      const noConsent = await handleNewsletterRequest({
        clientIp: '203.0.113.71',
        body: { email: 'reader@example.org', topic: 'network', consentAccepted: false },
      });
      assert.equal(noConsent.status, 400);

      // 3. Valid subscription succeeds and triggers Resend + webhook
      const targets: string[] = [];
      globalThis.fetch = (async (url: unknown) => {
        targets.push(String(url));
        return new Response(JSON.stringify({ id: 'email_1' }), { status: 200 });
      }) as typeof fetch;

      const subRes = await handleNewsletterRequest({
        clientIp: '203.0.113.72',
        body: {
          email: 'reader@example.org',
          topic: 'network',
          source: 'home_section',
          consentAccepted: true,
        },
      });
      assert.equal(subRes.status, 200);
      assert.equal(subRes.payload.subscribed, true);
      assert.equal(subRes.payload.alreadySubscribed, false);
      assert.ok(targets.some((u) => u.includes('api.resend.com/emails')));
      assert.ok(targets.some((u) => u.includes('hooks.example.org/newsletter')));

      // 4. Repeat subscription detects duplicate gracefully
      const dupRes = await handleNewsletterRequest({
        clientIp: '203.0.113.73',
        body: { email: 'reader@example.org', topic: 'network', consentAccepted: true },
      });
      assert.equal(dupRes.status, 200);
      assert.equal(dupRes.payload.alreadySubscribed, true);

      // 5. HMAC unsubscribe verification rejects forged tokens and accepts signed tokens
      const validToken = signNewsletterUnsubscribeToken('reader@example.org');
      assert.equal(verifyNewsletterUnsubscribeToken('reader@example.org', validToken), true);
      assert.equal(verifyNewsletterUnsubscribeToken('reader@example.org', 'forged-token'), false);

      const badUnsub = await handleNewsletterUnsubscribe({
        email: 'reader@example.org',
        token: 'forged-token',
        requireToken: true,
      });
      assert.equal(badUnsub.status, 403);

      const goodUnsub = await handleNewsletterUnsubscribe({
        email: 'reader@example.org',
        token: validToken,
        requireToken: true,
      });
      assert.equal(goodUnsub.status, 200);
      assert.equal(goodUnsub.payload.unsubscribed, true);
    } finally {
      globalThis.fetch = origFetch;
      resetNewsletterStateForTesting();
      for (const [k, v] of Object.entries(origEnv)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  });

  it('validates internal traffic exclusion, standardized GA4 helpers, engagement state, and inert AdSense defaults', async () => {
    const {
      inferContentCategory,
      resetAnalyticsForTesting,
      syncInternalTrafficFlagFromUrl,
      trackFeedbackSubmitted,
      trackNewsletterSubscribed,
      trackScrollDepth,
      trackSearchUsed,
    } = await import('./analytics');
    const {
      getWeeklyActivityCount,
      recordArticleHelpfulVote,
      recordIssueRead,
      recordIssueViewed,
      recordWeeklyGoalTarget,
    } = await import('./gamification');
    const { isAdPlacementEnabled } = await import('./adsense');
    const { CONSENT_STORAGE_KEY } = await import('./siteConfig');

    // 1. AdSense remains disabled when unconfigured
    assert.deepEqual(isAdPlacementEnabled('home'), { enabled: false });
    assert.deepEqual(isAdPlacementEnabled('article'), { enabled: false });
    assert.deepEqual(isAdPlacementEnabled('guide'), { enabled: false });

    // 1b. When configured, AdSense honors itsupport_consent_v1 opt-out vs opt-in
    const origPub = process.env.VITE_ADSENSE_PUBLISHER_ID;
    const origSlot = process.env.VITE_ADSENSE_SLOT_HOME;
    const origWin = (globalThis as unknown as { window?: unknown }).window;
    try {
      process.env.VITE_ADSENSE_PUBLISHER_ID = 'ca-pub-1234567890123456';
      process.env.VITE_ADSENSE_SLOT_HOME = '1234567890';
      const consentStore = new Map<string, string>();
      (globalThis as unknown as { window: unknown }).window = {
        navigator: { language: 'en-US' },
        localStorage: {
          getItem: (k: string) => consentStore.get(k) ?? null,
        },
      };

      consentStore.set(CONSENT_STORAGE_KEY, JSON.stringify({ analytics: false, ads: false }));
      assert.deepEqual(isAdPlacementEnabled('home'), { enabled: false });

      consentStore.set(CONSENT_STORAGE_KEY, JSON.stringify({ analytics: true, ads: true }));
      assert.deepEqual(isAdPlacementEnabled('home'), {
        enabled: true,
        publisherId: 'ca-pub-1234567890123456',
        slotId: '1234567890',
      });
    } finally {
      if (origPub === undefined) delete process.env.VITE_ADSENSE_PUBLISHER_ID;
      else process.env.VITE_ADSENSE_PUBLISHER_ID = origPub;
      if (origSlot === undefined) delete process.env.VITE_ADSENSE_SLOT_HOME;
      else process.env.VITE_ADSENSE_SLOT_HOME = origSlot;
      if (origWin === undefined) delete (globalThis as unknown as { window?: unknown }).window;
      else (globalThis as unknown as { window?: unknown }).window = origWin;
    }

    // 2. Weekly goals, helpful voting, and recently viewed runbooks
    let prog = createInitialProgressState();
    prog = recordIssueViewed(prog, 'iss-1');
    prog = recordIssueViewed(prog, 'iss-2');
    prog = recordIssueViewed(prog, 'iss-1');
    assert.deepEqual(prog.recentIssueIds, ['iss-1', 'iss-2']);

    prog = recordIssueRead(prog, 'iss-1', '2026-12-13').nextState;
    prog = recordIssueRead(prog, 'iss-2', '2026-12-13').nextState;
    prog = recordWeeklyGoalTarget(prog, 10);
    assert.equal(prog.weeklyGoalTarget, 10);
    assert.equal(getWeeklyActivityCount(prog, '2026-12-13'), 2);

    prog = recordArticleHelpfulVote(prog, 'iss-1', 'helpful');
    assert.equal(prog.articleFeedback?.['iss-1'], 'helpful');

    // 3. Analytics standardized events and ?internal_traffic=1 exclusion
    const store = new Map<string, string>();
    const mockWin = {
      dataLayer: [] as Array<Record<string, unknown>>,
      location: {
        href: 'https://it-support-engg.vercel.app/issues/dns-fix',
        hostname: 'it-support-engg.vercel.app',
        pathname: '/issues/dns-fix',
        search: '',
      },
      document: { title: 'DNS Fix | IT SUPPORT' },
      navigator: { doNotTrack: '0', webdriver: false },
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      },
    };
    (globalThis as unknown as { window: typeof mockWin }).window = mockWin;
    resetAnalyticsForTesting();

    assert.equal(inferContentCategory('/issues/test-slug'), 'runbook');
    assert.equal(inferContentCategory('/windows-troubleshooting'), 'windows');

    trackScrollDepth(75, '/issues/dns-fix');
    trackSearchUsed(12, 4, 'home_hero', 'Networking');
    trackFeedbackSubmitted('Helpful Runbook', 'google_sheets');
    trackNewsletterSubscribed('network', 'home_section');

    assert.equal(mockWin.dataLayer.length, 4);
    assert.equal(mockWin.dataLayer[0].event, 'scroll_depth');
    assert.equal(mockWin.dataLayer[0].percent_scrolled, 75);
    assert.equal(mockWin.dataLayer[1].event, 'search_used');
    assert.equal(mockWin.dataLayer[2].event, 'feedback_submitted');
    assert.equal(mockWin.dataLayer[3].event, 'newsletter_subscribed');

    // Enabling ?internal_traffic=1 suppresses subsequent GA4 events
    mockWin.location.search = '?internal_traffic=1';
    syncInternalTrafficFlagFromUrl();
    trackSearchUsed(5, 1, 'issues_grid');
    assert.equal(mockWin.dataLayer.length, 4, 'Internal traffic opt-out must suppress analytics');
  });
});

describe('Organic Growth, Free IT Tools Hub, DNS Simulator & Runbook Snippets', () => {
  it('verifies /tools SEO metadata, api/sitemap.ts parity with scripts/generate-sitemap.ts, and tool analytics', async () => {
    const { resolveStaticRouteSEO } = await import('./routeSEO');
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');
    const sitemapHandler = (await import('../../api/sitemap')).default;
    const { inferContentCategory, resetAnalyticsForTesting, trackToolUsed } = await import('./analytics');

    const toolsSeo = resolveStaticRouteSEO('/tools');
    assert.equal(toolsSeo.canonicalPath, '/tools');
    assert.equal(toolsSeo.isNotFound, false);
    assert.ok(toolsSeo.jsonLdSchemas.some((s) => s['@type'] === 'WebApplication'));

    let apiBody = '';
    let apiStatus = 0;
    const mockRes = {
      setHeader: () => mockRes,
      status: (code: number) => {
        apiStatus = code;
        return mockRes;
      },
      send: (body: string) => {
        apiBody = body;
        return mockRes;
      },
    };
    sitemapHandler({}, mockRes);
    assert.equal(apiStatus, 200);
    assert.equal(apiBody, buildSitemapXml('https://it-support-engg.vercel.app'));

    const mockWin = {
      dataLayer: [] as Array<Record<string, unknown>>,
      location: {
        href: 'https://it-support-engg.vercel.app/tools',
        hostname: 'it-support-engg.vercel.app',
        pathname: '/tools',
        search: '',
      },
      document: { title: 'Free IT Tools Hub | IT SUPPORT' },
      navigator: { doNotTrack: '0', webdriver: false },
    };
    (globalThis as unknown as { window: typeof mockWin }).window = mockWin;
    resetAnalyticsForTesting();

    assert.equal(inferContentCategory('/tools'), 'tools');
    trackToolUsed('password_checker', 'demo_passphrase', 'cybersecurity');
    assert.equal(mockWin.dataLayer.length, 1);
    assert.equal(mockWin.dataLayer[0].event, 'it_tool_used');
    assert.equal(mockWin.dataLayer[0].content_id, 'password_checker');
  });

  it('validates client-side Password Strength Analyzer, Network Checklist Isolator, and DNS Scenarios', async () => {
    const {
      analyzePasswordEducation,
      diagnoseNetworkChecklist,
      DNS_RESOLUTION_SCENARIOS,
      NETWORK_CHECKLIST_STEPS,
    } = await import('./itToolsEngine');

    // Password analyzer educational behavior
    const emptyRes = analyzePasswordEducation('');
    assert.equal(emptyRes.tier, 'Empty');
    assert.equal(emptyRes.effectiveEntropyBits, 0);

    const weakRes = analyzePasswordEducation('password123');
    assert.equal(weakRes.tier, 'Very Weak');
    assert.ok(weakRes.warnings.length > 0);

    const walkRes = analyzePasswordEducation('qwerty12345');
    assert.ok(walkRes.warnings.some((w) => w.includes('sequences')));

    const strongPhrase = analyzePasswordEducation('copper-lantern-orbit-94');
    assert.equal(strongPhrase.isPassphraseLike, true);
    assert.ok(strongPhrase.tier === 'Strong' || strongPhrase.tier === 'Very Strong');
    assert.ok(strongPhrase.effectiveEntropyBits > weakRes.effectiveEntropyBits);

    // Network checklist maps every step to a valid existing runbook slug & isolates lowest failure
    const validSlugs = new Set(ALL_ISSUES.map((i) => i.slug));
    for (const step of NETWORK_CHECKLIST_STEPS) {
      assert.ok(validSlugs.has(step.relatedIssueSlug), `Invalid slug in checklist: ${step.relatedIssueSlug}`);
    }

    const isolated = diagnoseNetworkChecklist({
      'l1-physical': 'pass',
      'l2-dhcp-ip': 'fail',
      'l7-dns': 'fail',
    });
    assert.equal(isolated.lowestFailedStep?.id, 'l2-dhcp-ip');
    assert.equal(isolated.passedCount, 1);
    assert.equal(isolated.failedCount, 2);

    const allPassMap = Object.fromEntries(NETWORK_CHECKLIST_STEPS.map((s) => [s.id, 'pass' as const]));
    const allGood = diagnoseNetworkChecklist(allPassMap);
    assert.equal(allGood.lowestFailedStep, null);
    assert.equal(allGood.passedCount, NETWORK_CHECKLIST_STEPS.length);

    assert.equal(DNS_RESOLUTION_SCENARIOS.length, 5);
  });

  it('guarantees Quick Answer snippets, fallback Safety Guidance, Alternatives, and Command Explanations across all 325 runbooks', async () => {
    const { enrichRunbookSEO, explainIssueCommand } = await import('./runbookSEO');
    for (const issue of ALL_ISSUES) {
      const enriched = enrichRunbookSEO(issue);
      assert.ok(enriched.quickAnswerSnippet.length >= 40, `Missing TL;DR on ${issue.id}`);
      assert.ok(enriched.safetyGuidance.length >= 30, `Missing safetyGuidance on ${issue.id}`);
      assert.equal(enriched.troubleshootingAlternatives.length, 3, `Expected 3 alternatives on ${issue.id}`);
      if (issue.commands[0]) {
        const exp = explainIssueCommand(issue.commands[0], issue.category);
        assert.ok(exp.length > 20, `Missing command explanation on ${issue.id}`);
      }
    }
  });
});

describe('Phase 3: Career Roadmaps, Workplace Simulator, Skill Assessment & ATS Resume Builder', () => {
  it('verifies all 8 requested career roadmaps and validates linked lessons, labs, and simulator IDs', async () => {
    const { CAREER_ROADMAPS } = await import('../data/careerRoadmapsData');
    const validLessonIds = new Set(BEGINNER_LESSONS.map((l) => l.id));
    const validLabIds = new Set(VISUAL_LEARNING_LABS.map((l) => l.id));
    const validSimulatorIds = new Set(SIMULATOR_SCENARIOS.map((s) => s.id));

    const expectedRolePrefixes = [
      'IT Support Beginner',
      'Helpdesk Engineer',
      'Desktop Support Engineer',
      'Network Support Engineer',
      'Microsoft 365 Administrator',
      'Active Directory Administrator',
      'Linux Administrator',
      'System Administrator',
    ];

    for (const role of expectedRolePrefixes) {
      assert.ok(
        CAREER_ROADMAPS.some((r) => r.title.includes(role)),
        `Missing required career roadmap: ${role}`
      );
    }

    for (const track of CAREER_ROADMAPS) {
      for (const phase of track.phases) {
        assert.ok(phase.skills.length >= 3, `Phase ${phase.id} must list skills`);
        if (phase.linkedLessonId) {
          assert.ok(
            validLessonIds.has(phase.linkedLessonId),
            `Invalid linkedLessonId ${phase.linkedLessonId} in ${phase.id}`
          );
        }
        if (phase.linkedLabId) {
          assert.ok(
            validLabIds.has(phase.linkedLabId),
            `Invalid linkedLabId ${phase.linkedLabId} in ${phase.id}`
          );
        }
        if (phase.linkedSimulatorId) {
          assert.ok(
            validSimulatorIds.has(phase.linkedSimulatorId),
            `Invalid linkedSimulatorId ${phase.linkedSimulatorId} in ${phase.id}`
          );
        }
      }
    }
  });

  it('covers all 10 required workplace support ticket scenarios in Simulator', () => {
    const ids = new Set(SIMULATOR_SCENARIOS.map((s) => s.id));
    for (const requiredId of [
      'password-reset-request',
      'domain-login-failure',
      'outlook-not-opening',
      'printer-offline',
      'dns-failure',
      'no-internet',
      'slow-computer',
      'vpn-not-connecting',
      'shared-folder-permissions',
      'windows-update-failure',
    ]) {
      assert.ok(ids.has(requiredId), `Missing required workplace simulator scenario: ${requiredId}`);
    }
  });

  it('evaluates all 6 Skill Assessment domains, sorts weakest first, and tailors recommendations', async () => {
    const {
      ASSESSMENT_DOMAINS,
      evaluateSkillAssessment,
      SKILL_ASSESSMENT_QUESTIONS,
    } = await import('./skillAssessmentEngine');

    assert.equal(ASSESSMENT_DOMAINS.length, 6);
    assert.equal(SKILL_ASSESSMENT_QUESTIONS.length, 18);

    // Scenario A: Score 100% everywhere EXCEPT Networking (0/3) -> Networking must rank weakest & guide recommendation
    const netWeakAnswers: Record<string, number> = {};
    for (const q of SKILL_ASSESSMENT_QUESTIONS) {
      if (q.domain === 'Networking') {
        netWeakAnswers[q.id] = (q.correctIndex + 1) % 4;
      } else {
        netWeakAnswers[q.id] = q.correctIndex;
      }
    }
    const netReport = evaluateSkillAssessment(netWeakAnswers, '2026-12-13T00:00:00Z');
    assert.equal(netReport.totalCorrect, 15);
    assert.equal(netReport.totalQuestions, 18);
    assert.equal(netReport.overallPercent, 83);
    assert.equal(netReport.readinessTier, 'L2 / Junior SysAdmin Ready');
    assert.equal(netReport.weakestDomains[0].domain, 'Networking');
    assert.equal(netReport.weakestDomains[0].percent, 0);
    assert.equal(netReport.recommendedRoadmapRoute, '/roadmap/networking');

    // Scenario B: Low overall score (< 55%) routes to IT Support Beginner Roadmap
    const lowAnswers: Record<string, number> = {};
    for (const q of SKILL_ASSESSMENT_QUESTIONS) {
      lowAnswers[q.id] = (q.correctIndex + 1) % 4;
    }
    const lowReport = evaluateSkillAssessment(lowAnswers, '2026-12-13T00:00:00Z');
    assert.equal(lowReport.totalCorrect, 0);
    assert.equal(lowReport.readinessTier, 'IT Support Foundation');
    assert.equal(lowReport.recommendedRoadmapRoute, '/roadmap/it-support-beginner');
  });

  it('generates clean ATS Plain Text and Markdown resumes from editable role templates', async () => {
    const {
      cloneTemplateDraft,
      formatResumeAsMarkdown,
      formatResumeAsPlainText,
      IT_RESUME_ACTION_BULLETS,
      RESUME_ROLE_TEMPLATES,
    } = await import('./resumeBuilderEngine');

    assert.equal(RESUME_ROLE_TEMPLATES.length, 4);
    assert.ok(IT_RESUME_ACTION_BULLETS.length >= 6);

    const draft = cloneTemplateDraft('desktop-support-engineer');
    draft.fullName = 'Alex Morgan';
    draft.targetRole = 'Desktop Support Engineer';

    const plain = formatResumeAsPlainText(draft);
    assert.match(plain, /Alex Morgan/);
    assert.match(plain, /TECHNICAL SKILLS/);
    assert.match(plain, /EXPERIENCE/);
    assert.match(plain, /IT PROJECTS & HOME LABS/);
    assert.match(plain, /CERTIFICATIONS/);
    assert.match(plain, /EDUCATION/);

    const md = formatResumeAsMarkdown(draft);
    assert.match(md, /^# Alex Morgan/m);
    assert.match(md, /^## Technical Skills/m);
  });

  it('verifies /skill-assessment, /resume-builder, and new roadmap SEO + exact sitemap parity', async () => {
    const { resolveStaticRouteSEO } = await import('./routeSEO');
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');
    const sitemapHandler = (await import('../../api/sitemap')).default;
    const { inferContentCategory } = await import('./analytics');

    const skillSeo = resolveStaticRouteSEO('/skill-assessment');
    assert.equal(skillSeo.canonicalPath, '/skill-assessment');
    assert.equal(skillSeo.isNotFound, false);
    assert.ok(skillSeo.jsonLdSchemas.some((s) => s['@type'] === 'Quiz'));

    const resumeSeo = resolveStaticRouteSEO('/resume-builder');
    assert.equal(resumeSeo.canonicalPath, '/resume-builder');
    assert.equal(resumeSeo.isNotFound, false);
    assert.ok(resumeSeo.jsonLdSchemas.some((s) => s['@type'] === 'WebApplication'));

    for (const slug of [
      '/roadmap/it-support-beginner',
      '/roadmap/desktop-support-engineer',
      '/roadmap/microsoft-365-administrator',
    ]) {
      const seo = resolveStaticRouteSEO(slug);
      assert.equal(seo.canonicalPath, slug);
      assert.equal(seo.isNotFound, false);
    }

    assert.equal(inferContentCategory('/skill-assessment'), 'skill_assessment');
    assert.equal(inferContentCategory('/resume-builder'), 'resume_builder');

    let apiBody = '';
    const mockRes = {
      setHeader: () => mockRes,
      status: () => mockRes,
      send: (body: string) => {
        apiBody = body;
        return mockRes;
      },
    };
    sitemapHandler({}, mockRes);
    assert.equal(apiBody, buildSitemapXml('https://it-support-engg.vercel.app'));
  });
});

describe('Phase 4: Growth, Retention, Smart Discovery, CWV & Monetization Intelligence', () => {
  it('enforces honest unconfigured fallback and strict secret auth on /api/search-console', async () => {
    const {
      handleSearchConsoleRequest,
      resetGscRateLimitForTesting,
    } = await import('../../api/search-console');

    const keys = [
      'GSC_SITE_URL',
      'GSC_SERVICE_ACCOUNT_EMAIL',
      'GOOGLE_SERVICE_ACCOUNT_EMAIL',
      'GSC_PRIVATE_KEY',
      'GOOGLE_PRIVATE_KEY',
      'SEO_DASHBOARD_SECRET',
    ] as const;
    const backup = Object.fromEntries(keys.map((k) => [k, process.env[k]]));

    try {
      resetGscRateLimitForTesting();
      for (const k of keys) delete process.env[k];

      // Unconfigured returns honest setup guidance with zero fabricated telemetry
      const unconf = await handleSearchConsoleRequest({ method: 'GET' });
      assert.equal(unconf.status, 200);
      assert.equal(unconf.payload.configured, false);
      assert.ok(Array.isArray(unconf.payload.setupSteps));
      assert.equal(unconf.payload.summary, undefined);

      // Configured GSC without SEO_DASHBOARD_SECRET fails closed with 503
      process.env.GSC_SITE_URL = 'https://it-support-engg.vercel.app/';
      process.env.GSC_SERVICE_ACCOUNT_EMAIL = 'seo-reader@project.iam.gserviceaccount.com';
      process.env.GSC_PRIVATE_KEY = '-----BEGIN PRIVATE KEY-----\\nTEST\\n-----END PRIVATE KEY-----';

      const noSecret = await handleSearchConsoleRequest({ method: 'GET' });
      assert.equal(noSecret.status, 503);
      assert.equal(noSecret.payload.secretConfigured, false);

      // Missing or wrong Bearer token returns 401 when SEO_DASHBOARD_SECRET is active
      process.env.SEO_DASHBOARD_SECRET = 'phase4-seo-secret-token';
      const missingAuth = await handleSearchConsoleRequest({
        method: 'GET',
        clientIp: '198.51.100.55',
      });
      assert.equal(missingAuth.status, 401);

      const wrongAuth = await handleSearchConsoleRequest({
        method: 'GET',
        clientIp: '198.51.100.55',
        headers: { authorization: 'Bearer wrong-token' },
      });
      assert.equal(wrongAuth.status, 401);
    } finally {
      resetGscRateLimitForTesting();
      for (const k of keys) {
        if (backup[k] === undefined) delete process.env[k];
        else process.env[k] = backup[k];
      }
    }
  });

  it('serves dynamic policy-compliant /api/ads-txt only for valid approved publisher IDs', async () => {
    const { resolveAdsTxtResponse } = await import('../../api/ads-txt');

    const inactive = resolveAdsTxtResponse('');
    assert.equal(inactive.status, 404);
    assert.match(inactive.body, /inactive until AdSense is approved/i);

    const invalid = resolveAdsTxtResponse('pub-invalid-123');
    assert.equal(invalid.status, 404);

    const valid = resolveAdsTxtResponse('ca-pub-1234567890123456');
    assert.equal(valid.status, 200);
    assert.equal(
      valid.body.trim(),
      'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0'
    );
  });

  it('audits all 360 canonical URLs deterministically and exports prioritized Markdown action queue', async () => {
    const { formatSeoAuditMarkdown, runCanonicalContentAudit } = await import('./seoAuditEngine');

    const audit = runCanonicalContentAudit();
    assert.equal(audit.auditedCanonicalUrls, 360);
    assert.equal(audit.runbookCount, 325);
    assert.equal(audit.staticRouteCount, 35);
    assert.ok(audit.averageRunbookWordCount >= 120);
    assert.equal(audit.findings.length, 360);

    const md = formatSeoAuditMarkdown(audit);
    assert.match(md, /Canonical 360-URL Content Quality & SEO Audit Report/);
    assert.match(md, /\*\*Audited Canonical URLs\*\*: 360/);
  });

  it('adapts 5-step smart discovery pathway by topic, learner level, and saved assessment', async () => {
    const { buildSmartDiscoveryPathway } = await import('./contentDiscovery');

    const dnsIssue =
      ALL_ISSUES.find((i) => i.slug === 'fix-dns-server-not-responding') ||
      ALL_ISSUES.find((i) => i.category === 'DNS & DHCP') ||
      ALL_ISSUES[0];

    const emptyProgress = createInitialProgressState();
    const beginnerPath = buildSmartDiscoveryPathway({
      issue: dnsIssue,
      progress: emptyProgress,
      explanationMode: 'beginner',
    });
    assert.equal(beginnerPath.learnerLevel, 'Beginner');
    assert.equal(beginnerPath.steps.length, 5);
    assert.equal(beginnerPath.steps[1].to, '/beginners?lesson=what-is-dns');
    assert.equal(beginnerPath.steps[2].to, '/networking-tools');
    assert.equal(beginnerPath.steps[3].to, '/simulator?ticket=dns-failure');
    assert.equal(beginnerPath.steps[4].to, '/roadmap/networking');

    let advancedProgress = recordLessonCompleted(emptyProgress, 'what-is-dns', '2026-12-14').nextState;
    advancedProgress = recordScenarioSolved(advancedProgress, 'dns-failure', true, '2026-12-14').nextState;

    const engineerPath = buildSmartDiscoveryPathway({
      issue: dnsIssue,
      progress: advancedProgress,
      explanationMode: 'engineer',
      savedAssessment: {
        overallPercent: 78,
        weakestDomains: [{ domain: 'Networking', percent: 33 }],
      },
    });
    assert.equal(engineerPath.learnerLevel, 'Engineer');
    assert.equal(engineerPath.steps.length, 5);
    assert.equal(engineerPath.steps[3].completed, true);
    assert.equal(engineerPath.steps[4].to, '/skill-assessment');
    assert.equal(engineerPath.steps[4].completed, true);
    assert.match(engineerPath.steps[4].subtitle, /Networking \(33%\)/);
  });

  it('verifies AdSense pre-approval safety, CWV threshold rating, and /growth-intelligence noindex isolation', async () => {
    const {
      ETHICAL_REVENUE_OPPORTUNITIES,
      PRODUCTION_DEPLOYMENT_CHECKLIST,
      evaluateAdSenseReadiness,
    } = await import('./growthReadinessAudit');
    const { rateWebVital } = await import('./webVitalsMonitor');
    const { resolveStaticRouteSEO } = await import('./routeSEO');
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');

    const readiness = evaluateAdSenseReadiness();
    assert.equal(readiness.overallStatus, 'Pre-Approval Compliant (Ads Inactive)');
    assert.equal(readiness.checks.length, 7);
    assert.ok(ETHICAL_REVENUE_OPPORTUNITIES.every((r) => r.keepsCoreFree));
    assert.equal(PRODUCTION_DEPLOYMENT_CHECKLIST.length, 3);

    assert.equal(rateWebVital('LCP', 2400), 'good');
    assert.equal(rateWebVital('LCP', 3200), 'needs-improvement');
    assert.equal(rateWebVital('LCP', 4500), 'poor');
    assert.equal(rateWebVital('INP', 180), 'good');
    assert.equal(rateWebVital('CLS', 0.08), 'good');
    assert.equal(rateWebVital('CLS', 0.3), 'poor');

    const growthSeo = resolveStaticRouteSEO('/growth-intelligence');
    assert.equal(growthSeo.robots, 'noindex, nofollow');
    assert.equal(growthSeo.isNotFound, false);

    const xml = buildSitemapXml('https://it-support-engg.vercel.app');
    assert.ok(!xml.includes('/growth-intelligence'));
  });
});

describe('Phase 5: Audit Fixes & Personal Learning Dashboard (/my-learning)', () => {
  function installMockStorageWindow(initial: Record<string, string> = {}) {
    const store = new Map<string, string>(Object.entries(initial));
    const events: string[] = [];
    const mockWin = {
      localStorage: {
        getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
        setItem: (key: string, val: string) => {
          store.set(key, String(val));
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
      },
      dispatchEvent: (evt: { type?: string }) => {
        if (evt?.type) events.push(evt.type);
        return true;
      },
    };
    (globalThis as unknown as { window: typeof mockWin; CustomEvent: unknown }).window = mockWin;
    (globalThis as unknown as { CustomEvent: unknown }).CustomEvent = class MockCustomEvent {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    };
    return { store, events };
  }

  it('recovers safely from corrupted or unavailable localStorage in progress & skill assessment loaders', async () => {
    const {
      GAMIFICATION_STORAGE_KEY,
      loadProgressFromStorage,
      sanitizeLearningProgressState,
    } = await import('./gamification');
    const {
      loadSavedSkillAssessment,
      SKILL_ASSESSMENT_STORAGE_KEY,
    } = await import('./skillAssessmentEngine');

    const origWindow = (globalThis as { window?: unknown }).window;
    try {
      // 1. Corrupt JSON syntax
      installMockStorageWindow({
        [GAMIFICATION_STORAGE_KEY]: '{broken-json',
        [SKILL_ASSESSMENT_STORAGE_KEY]: '[bad-json',
      });
      const fromBroken = loadProgressFromStorage();
      assert.equal(fromBroken.xp, 0);
      assert.deepEqual(fromBroken.completedLessonIds, []);
      assert.equal(loadSavedSkillAssessment(), null);

      // 2. Valid JSON with invalid shapes / types (array, null, mismatched field types)
      installMockStorageWindow({
        [GAMIFICATION_STORAGE_KEY]: JSON.stringify({
          xp: 'NaN',
          streakDays: -9,
          completedLessonIds: 'not-an-array',
          bookmarkedIssueIds: [123, null, 'valid-id', 'valid-id'],
          completedQuizModes: ['wrong-array-shape'],
          recentIssueIds: { invalid: true },
          weeklyGoalTarget: 999,
          profileName: '   ',
        }),
        [SKILL_ASSESSMENT_STORAGE_KEY]: JSON.stringify({
          completedAt: '2026-12-14T00:00:00Z',
          domainScores: [1, 2, 3, 4, 5, 6],
        }),
      });
      const sanitized = loadProgressFromStorage();
      assert.equal(sanitized.xp, 0);
      assert.equal(sanitized.streakDays, 0);
      assert.deepEqual(sanitized.completedLessonIds, []);
      assert.deepEqual(sanitized.bookmarkedIssueIds, ['valid-id']);
      assert.deepEqual(sanitized.completedQuizModes, {});
      assert.deepEqual(sanitized.recentIssueIds, []);
      assert.equal(sanitized.weeklyGoalTarget, 25);
      assert.equal(sanitized.profileName, 'IT Learner');
      assert.equal(loadSavedSkillAssessment(), null);

      // Direct primitive sanitize check
      const fromPrimitive = sanitizeLearningProgressState('broken');
      assert.deepEqual(fromPrimitive.solvedScenarioIds, []);

      // 3. Throwing localStorage (e.g., private mode restriction)
      (globalThis as unknown as { window: unknown }).window = {
        get localStorage() {
          throw new Error('SecurityError');
        },
      };
      const fromBlocked = loadProgressFromStorage();
      assert.equal(fromBlocked.weeklyGoalTarget, 5);
      assert.equal(loadSavedSkillAssessment(), null);
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
  });

  it('persists dashboard data across simulated refreshes and clears completely on reset', async () => {
    const {
      clearProgressFromStorage,
      GAMIFICATION_STORAGE_KEY,
      loadProgressFromStorage,
      recordBookmarkToggled,
      recordIssueViewed,
      recordLessonCompleted,
      recordQuizCompleted,
      recordRoadmapStageToggled,
      recordScenarioSolved,
      recordWeeklyGoalTarget,
      saveProgressToStorage,
    } = await import('./gamification');
    const {
      clearSavedSkillAssessment,
      evaluateSkillAssessment,
      loadSavedSkillAssessment,
      saveSkillAssessment,
      SKILL_ASSESSMENT_STORAGE_KEY,
      SKILL_ASSESSMENT_QUESTIONS,
    } = await import('./skillAssessmentEngine');

    const origWindow = (globalThis as { window?: unknown }).window;
    try {
      const { store, events } = installMockStorageWindow();

      let state = loadProgressFromStorage();
      state = recordLessonCompleted(state, 'what-is-dns', '2026-12-14').nextState;
      state = recordIssueViewed(state, ALL_ISSUES[0].id);
      state = recordBookmarkToggled(state, ALL_ISSUES[1].id, '2026-12-14').nextState;
      state = recordQuizCompleted(state, 'networking', 4, 5, '2026-12-14').nextState;
      state = recordScenarioSolved(state, 'dns-failure', true, '2026-12-14').nextState;
      state = recordRoadmapStageToggled(state, 'hd-phase-1', '2026-12-14').nextState;
      state = recordWeeklyGoalTarget(state, 10);
      saveProgressToStorage(state);

      const answers: Record<string, number> = {};
      for (const q of SKILL_ASSESSMENT_QUESTIONS) {
        answers[q.id] = q.correctIndex;
      }
      const report = evaluateSkillAssessment(answers, '2026-12-14T10:00:00Z');
      saveSkillAssessment(report);

      // Simulate browser reload -> fresh reads from mock store
      const reloadedProgress = loadProgressFromStorage();
      assert.deepEqual(reloadedProgress.completedLessonIds, ['what-is-dns']);
      assert.deepEqual(reloadedProgress.recentIssueIds, [ALL_ISSUES[0].id]);
      assert.deepEqual(reloadedProgress.bookmarkedIssueIds, [ALL_ISSUES[1].id]);
      assert.equal(reloadedProgress.completedQuizModes['networking'].bestScore, 4);
      assert.deepEqual(reloadedProgress.solvedScenarioIds, ['dns-failure']);
      assert.deepEqual(reloadedProgress.completedRoadmapStageIds, ['hd-phase-1']);
      assert.equal(reloadedProgress.weeklyGoalTarget, 10);

      const reloadedAssessment = loadSavedSkillAssessment();
      assert.equal(reloadedAssessment?.overallPercent, 100);

      // Reset removes both progress and assessment keys cleanly
      clearProgressFromStorage();
      clearSavedSkillAssessment();
      assert.equal(store.has(GAMIFICATION_STORAGE_KEY), false);
      assert.equal(store.has(SKILL_ASSESSMENT_STORAGE_KEY), false);
      assert.ok(events.includes('itsupport-progress-updated'));
      assert.ok(events.includes('itsupport-assessment-updated'));

      const postReset = loadProgressFromStorage();
      assert.equal(postReset.completedLessonIds.length, 0);
      assert.equal(postReset.bookmarkedIssueIds?.length || 0, 0);
      assert.equal(Object.keys(postReset.completedQuizModes).length, 0);
      assert.equal(loadSavedSkillAssessment(), null);
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
  });

  it('builds practical personalized recommendations backed by real runbooks, lessons, simulator tickets, and roadmaps', async () => {
    const {
      buildPersonalLearningRecommendations,
      computePersonalLearningSummary,
    } = await import('./personalLearningEngine');
    const { recordIssueViewed } = await import('./gamification');
    const { evaluateSkillAssessment, SKILL_ASSESSMENT_QUESTIONS } = await import(
      './skillAssessmentEngine'
    );

    // Empty state produces clean zero counts + helpful starter routes
    const empty = createInitialProgressState();
    const emptySummary = computePersonalLearningSummary(empty, null);
    assert.equal(emptySummary.hasAnyLearningHistory, false);
    assert.equal(emptySummary.completedLessons.length, 0);
    assert.equal(emptySummary.quizResults.length, 0);
    const starterRecs = buildPersonalLearningRecommendations({
      progress: empty,
      savedAssessment: null,
    });
    assert.ok(starterRecs.some((r) => r.to.startsWith('/beginners')));
    assert.ok(starterRecs.some((r) => r.to === '/skill-assessment'));

    // DNS runbook viewed + networking lessons completed + Networking weak on assessment + 1 ticket solved
    const dnsIssue =
      ALL_ISSUES.find((i) => i.slug === 'fix-dns-server-not-responding') ||
      ALL_ISSUES.find((i) => i.category === 'DNS & DHCP')!;

    let active = recordIssueViewed(empty, dnsIssue.id);
    active = recordLessonCompleted(active, 'what-is-an-ip-address', '2026-12-14').nextState;
    active = recordScenarioSolved(active, 'no-internet', true, '2026-12-14').nextState;

    const netWeakAnswers: Record<string, number> = {};
    for (const q of SKILL_ASSESSMENT_QUESTIONS) {
      netWeakAnswers[q.id] = q.domain === 'Networking' ? (q.correctIndex + 1) % 4 : q.correctIndex;
    }
    const netWeakReport = evaluateSkillAssessment(netWeakAnswers, '2026-12-14T10:00:00Z');

    const activeRecs = buildPersonalLearningRecommendations({
      progress: active,
      savedAssessment: netWeakReport,
    });
    assert.ok(
      activeRecs.some((r) => r.to === '/simulator?ticket=dns-failure'),
      'Recently viewed DNS runbook must recommend the dns-failure simulator ticket'
    );
    assert.ok(
      activeRecs.some((r) => r.to === '/roadmap/networking'),
      'Completed networking lesson must recommend the Network Support Engineer Roadmap'
    );
    assert.ok(
      activeRecs.some((r) => r.to === '/beginners?lesson=what-is-dns'),
      'Weakest Networking assessment domain must recommend the DNS concept lesson'
    );
  });

  it('caches Google service account OAuth tokens per scope so Sheets and Search Console do not evict each other', async () => {
    const crypto = await import('node:crypto');
    const {
      getGoogleServiceAccountToken,
      resetGoogleTokenCacheForTesting,
    } = await import('../../api/_lib/integrations');

    const { privateKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
      publicKeyEncoding: { type: 'spki', format: 'pem' },
    });

    const origFetch = globalThis.fetch;
    let callCount = 0;
    try {
      resetGoogleTokenCacheForTesting();
      globalThis.fetch = (async () => {
        callCount += 1;
        return new Response(
          JSON.stringify({ access_token: `token-${callCount}`, expires_in: 3600 }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }) as typeof fetch;

      const tSheets1 = await getGoogleServiceAccountToken({
        serviceAccountEmail: 'svc@project.iam.gserviceaccount.com',
        privateKey,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        cacheSuffix: 'sheet-1',
      });
      const tGsc1 = await getGoogleServiceAccountToken({
        serviceAccountEmail: 'svc@project.iam.gserviceaccount.com',
        privateKey,
        scope: 'https://www.googleapis.com/auth/webmasters.readonly',
        cacheSuffix: 'https://it-support-engg.vercel.app/',
      });
      const tSheets2 = await getGoogleServiceAccountToken({
        serviceAccountEmail: 'svc@project.iam.gserviceaccount.com',
        privateKey,
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        cacheSuffix: 'sheet-1',
      });
      const tGsc2 = await getGoogleServiceAccountToken({
        serviceAccountEmail: 'svc@project.iam.gserviceaccount.com',
        privateKey,
        scope: 'https://www.googleapis.com/auth/webmasters.readonly',
        cacheSuffix: 'https://it-support-engg.vercel.app/',
      });

      assert.equal(tSheets1, 'token-1');
      assert.equal(tGsc1, 'token-2');
      assert.equal(tSheets2, 'token-1');
      assert.equal(tGsc2, 'token-2');
      assert.equal(callCount, 2, 'Distinct scopes must remain independently cached');
    } finally {
      globalThis.fetch = origFetch;
      resetGoogleTokenCacheForTesting();
    }
  });

  it('isolates /my-learning as noindex utility route excluded from 359-URL sitemap and guards responsive table wrappers', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const { resolveStaticRouteSEO } = await import('./routeSEO');
    const { inferContentCategory } = await import('./analytics');
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');

    const myLearningSeo = resolveStaticRouteSEO('/my-learning');
    assert.equal(myLearningSeo.canonicalPath, '/my-learning');
    assert.equal(myLearningSeo.robots, 'noindex, nofollow');
    assert.equal(myLearningSeo.isNotFound, false);
    assert.equal(inferContentCategory('/my-learning'), 'personal_dashboard');

    const xml = buildSitemapXml('https://it-support-engg.vercel.app');
    assert.ok(!xml.includes('/my-learning'));

    const growthSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/GrowthIntelligencePage.tsx'),
      'utf8'
    );
    assert.match(growthSrc, /min-w-0 rounded-xl border/);
  });
});

describe('Phase 6: Professional IT Support Job Preparation Center', () => {
  it('covers all 10 required learning modules, rich structured answers, and 100% verified internal cross-links', async () => {
    const {
      ATS_RESUME_CHECKLIST,
      JOB_PREP_MODULES,
      JOB_PREP_QUESTIONS,
      PORTFOLIO_PROJECT_GUIDE,
      RESUME_BULLET_COMPARISONS,
      SAMPLE_TICKET_DOCUMENTS,
      STAR_INTERVIEW_TEMPLATES,
    } = await import('../data/jobPrepData');
    const { SIMULATOR_SCENARIOS } = await import('../data/simulatorData');
    const { BEGINNER_LESSONS } = await import('../data/beginnerLessonsData');
    const { CAREER_ROADMAPS } = await import('../data/careerRoadmapsData');

    assert.equal(JOB_PREP_MODULES.length, 10);
    assert.ok(JOB_PREP_QUESTIONS.length >= 30);
    assert.ok(ATS_RESUME_CHECKLIST.length >= 8);
    assert.ok(RESUME_BULLET_COMPARISONS.length >= 4);
    assert.ok(PORTFOLIO_PROJECT_GUIDE.length >= 3);
    assert.ok(SAMPLE_TICKET_DOCUMENTS.length >= 2);
    assert.ok(STAR_INTERVIEW_TEMPLATES.length >= 2);

    const issueSlugSet = new Set(ALL_ISSUES.map((i) => i.slug));
    const simIdSet = new Set(SIMULATOR_SCENARIOS.map((s) => s.id));
    const lessonIdSet = new Set(BEGINNER_LESSONS.map((l) => l.id));
    const roadmapSlugSet = new Set(CAREER_ROADMAPS.map((r) => r.slug));

    for (const q of JOB_PREP_QUESTIONS) {
      assert.ok(q.question.length > 15);
      assert.ok(q.beginnerExplanation.length > 30, `Missing beginnerExplanation on ${q.id}`);
      assert.ok(q.technicalAnswer.length > 40, `Missing technicalAnswer on ${q.id}`);
      assert.ok(q.practicalExample.length > 30, `Missing practicalExample on ${q.id}`);
      assert.ok(q.troubleshootingProcedure.length >= 3, `Missing procedure steps on ${q.id}`);
      assert.ok(q.commonMistakes.length >= 2, `Missing commonMistakes on ${q.id}`);
      assert.ok(q.followUpQuestions.length >= 2, `Missing followUpQuestions on ${q.id}`);

      for (const link of q.relatedLinks) {
        if (link.to.startsWith('/issues/')) {
          const slug = link.to.slice('/issues/'.length);
          assert.ok(issueSlugSet.has(slug), `Broken issue cross-link "${link.to}" in ${q.id}`);
        } else if (link.to.startsWith('/simulator?ticket=')) {
          const ticketId = link.to.slice('/simulator?ticket='.length);
          assert.ok(simIdSet.has(ticketId), `Broken simulator ticket "${link.to}" in ${q.id}`);
        } else if (link.to.startsWith('/beginners?lesson=')) {
          const lessonId = link.to.slice('/beginners?lesson='.length);
          assert.ok(lessonIdSet.has(lessonId), `Broken lesson link "${link.to}" in ${q.id}`);
        } else if (link.to.startsWith('/roadmap/')) {
          const rmSlug = link.to.slice('/roadmap/'.length);
          assert.ok(roadmapSlugSet.has(rmSlug), `Broken roadmap link "${link.to}" in ${q.id}`);
        }
      }
    }
  });

  it('persists practiced questions, bookmarks, and ATS checklist in localStorage with corruption recovery and reset cleanup', async () => {
    const {
      clearJobPrepStorage,
      JOB_PREP_STORAGE_KEY,
      loadJobPrepProgress,
      sanitizeJobPrepState,
      toggleAtsChecklistItem,
      toggleJobPrepBookmark,
      toggleJobPrepReviewed,
    } = await import('./jobPrepEngine');

    const storageMap = new Map<string, string>();
    const origWindow = (globalThis as Record<string, unknown>).window;
    (globalThis as Record<string, unknown>).window = {
      localStorage: {
        getItem: (k: string) => storageMap.get(k) ?? null,
        setItem: (k: string, v: string) => storageMap.set(k, v),
        removeItem: (k: string) => storageMap.delete(k),
      },
      dispatchEvent: () => true,
    };
    (globalThis as Record<string, unknown>).CustomEvent = class {
      type: string;
      constructor(type: string) {
        this.type = type;
      }
    };

    try {
      // Corruption resilience
      storageMap.set(JOB_PREP_STORAGE_KEY, '{corrupt-json');
      const recovered = loadJobPrepProgress();
      assert.deepEqual(recovered.reviewedQuestionIds, []);

      // Sanitizes invalid IDs
      const sanitized = sanitizeJobPrepState({
        reviewedQuestionIds: ['jp-win-boot', 'not-a-real-id', 'jp-win-boot'],
        checkedAtsIds: ['ats-single-column', 'bad-ats'],
        lastModuleId: 'nonexistent-module',
      });
      assert.deepEqual(sanitized.reviewedQuestionIds, ['jp-win-boot']);
      assert.deepEqual(sanitized.checkedAtsIds, ['ats-single-column']);
      assert.equal(sanitized.lastModuleId, 'all');

      // Stateful toggles persist to localStorage
      let state = loadJobPrepProgress();
      state = toggleJobPrepReviewed(state, 'jp-net-dns');
      state = toggleJobPrepBookmark(state, 'jp-ad-lockout');
      state = toggleAtsChecklistItem(state, 'ats-core-keywords');

      const reloaded = loadJobPrepProgress();
      assert.deepEqual(reloaded.reviewedQuestionIds, ['jp-net-dns']);
      assert.deepEqual(reloaded.bookmarkedQuestionIds, ['jp-ad-lockout']);
      assert.deepEqual(reloaded.checkedAtsIds, ['ats-core-keywords']);

      clearJobPrepStorage();
      assert.deepEqual(loadJobPrepProgress().reviewedQuestionIds, []);
    } finally {
      (globalThis as Record<string, unknown>).window = origWindow;
    }
  });

  it('builds personalized job prep recommendations from saved Skill Assessment, Roadmap, Runbooks, and Simulator history', async () => {
    const { buildJobPrepRecommendations, createInitialJobPrepState } = await import('./jobPrepEngine');
    const { evaluateSkillAssessment, SKILL_ASSESSMENT_QUESTIONS } = await import('./skillAssessmentEngine');

    // Construct low score specifically in Networking & Active Directory
    const answers: Record<string, number> = {};
    for (const q of SKILL_ASSESSMENT_QUESTIONS) {
      if (q.domain === 'Networking' || q.domain === 'Active Directory') {
        answers[q.id] = (q.correctIndex + 1) % 4;
      } else {
        answers[q.id] = q.correctIndex;
      }
    }
    const assessment = evaluateSkillAssessment(answers);
    const progress = createInitialProgressState();
    progress.targetRoadmapId = 'microsoft-365-administrator';
    progress.recentIssueIds = [ALL_ISSUES[0].id];

    const recs = buildJobPrepRecommendations({
      progress,
      savedAssessment: assessment,
      jobPrepState: createInitialJobPrepState(),
    });

    assert.ok(recs.length >= 3);
    assert.ok(recs.some((r) => r.source === 'Skill Assessment' && r.moduleId === 'networking'));
    assert.ok(recs.some((r) => r.source === 'Career Roadmap' && r.moduleId === 'microsoft-365'));
    assert.ok(recs.some((r) => r.source === 'Workplace Simulator'));
  });

  it('registers /job-preparation cleanly across SEO, analytics, api/sitemap, and static sitemap parity', async () => {
    const { CANONICAL_STATIC_ROUTES, resolveStaticRouteSEO } = await import('./routeSEO');
    const { inferContentCategory } = await import('./analytics');
    const { buildSitemapXml } = await import('../../scripts/generate-sitemap');
    const fs = await import('node:fs');
    const path = await import('node:path');

    assert.ok(CANONICAL_STATIC_ROUTES.includes('/job-preparation'));
    const seo = resolveStaticRouteSEO('/job-preparation');
    assert.equal(seo.canonicalUrl, 'https://it-support-engg.vercel.app/job-preparation');
    assert.match(seo.robots, /index, follow/);
    assert.equal(seo.isNotFound, false);
    assert.equal(inferContentCategory('/job-preparation'), 'job_preparation');

    const staticXml = buildSitemapXml('https://it-support-engg.vercel.app');
    assert.ok(staticXml.includes('<loc>https://it-support-engg.vercel.app/job-preparation</loc>'));

    const apiSitemapSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'api/sitemap.ts'),
      'utf8'
    );
    assert.ok(apiSitemapSrc.includes("'/job-preparation'"));
  });
});

describe('Phase 7: Advanced Real-World IT Support Lab', () => {
  it('provides all 10 required interactive simulation modules with complete workflows, safety notices, and verified cross-links', async () => {
    const { ADVANCED_LAB_MODULES } = await import('../data/advancedLabsData');
    const { CAREER_ROADMAPS } = await import('../data/careerRoadmapsData');

    assert.equal(ADVANCED_LAB_MODULES.length, 10);
    const expectedIds = [
      'windows-troubleshooting',
      'dns-resolution',
      'dhcp-ip-addressing',
      'active-directory-account',
      'microsoft-365-support',
      'linux-command-line',
      'network-connectivity',
      'printer-troubleshooting',
      'vpn-connectivity',
      'file-permissions',
    ];
    assert.deepEqual(
      ADVANCED_LAB_MODULES.map((m) => m.id),
      expectedIds
    );

    const issueSlugSet = new Set(ALL_ISSUES.map((i) => i.slug));
    const simIdSet = new Set(SIMULATOR_SCENARIOS.map((s) => s.id));
    const lessonIdSet = new Set(BEGINNER_LESSONS.map((l) => l.id));
    const roadmapSlugSet = new Set(CAREER_ROADMAPS.map((r) => r.slug));

    for (const lab of ADVANCED_LAB_MODULES) {
      assert.ok(lab.ticket.callerName.length > 2);
      assert.ok(lab.ticket.problemReport.length > 20);
      assert.match(lab.safetyNotice, /sandbox|fictional|browser/i);
      assert.ok(lab.diagnosticSteps.length >= 2, `Expected >=2 steps on ${lab.id}`);
      for (const st of lab.diagnosticSteps) {
        assert.ok(st.options.some((o) => o.isCorrect), `Missing correct option on ${lab.id}`);
        assert.ok(st.options.some((o) => !o.isCorrect), `Missing incorrect option feedback on ${lab.id}`);
        for (const opt of st.options) {
          assert.ok(opt.feedback.length > 20, `Feedback too short on ${lab.id}:${opt.id}`);
        }
      }
      assert.ok(lab.finalResolution.rootCause.length > 20);
      assert.ok(lab.verificationProcedure.command.length > 5);
      assert.equal(lab.knowledgeCheck.length, 2, `Expected 2 knowledge questions on ${lab.id}`);
      assert.ok(lab.relatedLinks.length >= 3, `Expected >=3 cross-links on ${lab.id}`);

      for (const lnk of lab.relatedLinks) {
        if (lnk.to.startsWith('/issues/')) {
          const slug = lnk.to.slice('/issues/'.length);
          assert.ok(issueSlugSet.has(slug), `Broken issue slug "${lnk.to}" in lab ${lab.id}`);
        } else if (lnk.to.startsWith('/simulator?ticket=')) {
          const tid = lnk.to.slice('/simulator?ticket='.length);
          assert.ok(simIdSet.has(tid), `Broken ticket "${lnk.to}" in lab ${lab.id}`);
        } else if (lnk.to.startsWith('/beginners?lesson=')) {
          const lid = lnk.to.slice('/beginners?lesson='.length);
          assert.ok(lessonIdSet.has(lid), `Broken lesson "${lnk.to}" in lab ${lab.id}`);
        } else if (lnk.to.startsWith('/roadmap/')) {
          const rslug = lnk.to.slice('/roadmap/'.length);
          assert.ok(roadmapSlugSet.has(rslug), `Broken roadmap "${lnk.to}" in lab ${lab.id}`);
        }
      }
    }
  });

  it('executes safe deterministic client-side sandboxes across Linux Shell, DNS, DHCP, AD 4740, Windows, Network, Printer, VPN, and NTFS/SMB', async () => {
    const {
      clearAdStaleCredSource,
      clearPrinterSpoolerState,
      createInitialAdSandbox,
      createInitialDhcpSandbox,
      createInitialDnsSandbox,
      createInitialLinuxSandbox,
      createInitialNetworkSandbox,
      createInitialPrinterSandbox,
      createInitialVpnSandbox,
      createInitialWindowsSandbox,
      evaluateEffectiveFilePermissions,
      executeVirtualLinuxCommand,
      migratePrinterPortState,
      rebuildWindowsUpdateCache,
      reclaimStaleDhcpLeases,
      repairWindowsDockDriver,
      runSimulatedNetworkProbe,
      runSimulatedNslookup,
      runVpnMtuTest,
      simulateDhcpRenew,
      unlockAdAccountSimulated,
    } = await import('./advancedLabEngine');

    // 1. Safe Linux Virtual Shell
    let lin = createInitialLinuxSandbox();
    const blocked = executeVirtualLinuxCommand(lin, 'rm -rf /');
    assert.equal(blocked.isError, true);
    assert.match(blocked.output, /Sandbox Security Policy/i);

    const lsBefore = executeVirtualLinuxCommand(lin, 'ls -la /srv/webapp');
    assert.match(lsBefore.output, /-rw-r--r--.*healthcheck\.sh/);

    lin = executeVirtualLinuxCommand(lin, 'chmod +x /srv/webapp/healthcheck.sh').nextState;
    assert.equal(lin.healthcheckExecutable, true);

    const lsAfter = executeVirtualLinuxCommand(lin, 'ls -la /srv/webapp');
    assert.match(lsAfter.output, /-rwxr-xr-x.*healthcheck\.sh/);

    lin = executeVirtualLinuxCommand(lin, 'nginx -t').nextState;
    lin = executeVirtualLinuxCommand(lin, 'systemctl restart nginx').nextState;
    assert.equal(lin.nginxRunning, true);
    assert.equal(lin.logsCleared, true);

    // 2. DNS Sandbox
    let dns = createInitialDnsSandbox();
    dns = runSimulatedNslookup(dns, 'intranet.northstar-lab.internal', '8.8.8.8');
    assert.match(dns.lastLookupOutput, /NXDOMAIN/);
    dns = runSimulatedNslookup(dns, 'intranet.northstar-lab.internal', '10.20.1.10');
    assert.match(dns.lastLookupOutput, /10\.20\.5\.40/);
    assert.match(dns.lastLookupOutput, /hosts/i);

    // 3. DHCP APIPA -> Reclaim -> Renew
    let dhcp = createInitialDhcpSandbox();
    assert.match(dhcp.clientIp, /^169\.254\./);
    dhcp = simulateDhcpRenew(dhcp); // Still exhausted
    assert.match(dhcp.clientIp, /^169\.254\./);
    dhcp = reclaimStaleDhcpLeases(dhcp);
    dhcp = simulateDhcpRenew(dhcp);
    assert.equal(dhcp.clientIp, '10.20.40.42 (Preferred)');
    assert.equal(dhcp.gateway, '10.20.40.1');

    // 4. AD 4740 Lockout
    let ad = createInitialAdSandbox();
    const prematureUnlock = unlockAdAccountSimulated(ad);
    assert.ok(prematureUnlock.badPwdCount > 0);
    ad = clearAdStaleCredSource(ad);
    ad = unlockAdAccountSimulated(ad);
    assert.equal(ad.lockedOut, false);
    assert.equal(ad.badPwdCount, 0);

    // 5. Windows Update & Dock Driver
    let win = createInitialWindowsSandbox();
    win = rebuildWindowsUpdateCache(win);
    win = repairWindowsDockDriver(win);
    assert.equal(win.wuauservRunning, true);
    assert.equal(win.dockDriverBroken, false);

    // 6. Network ACL Probe
    let net = createInitialNetworkSandbox();
    net = runSimulatedNetworkProbe(net, 'erp-443');
    assert.match(net.lastProbeOutput, /TcpTestSucceeded\s*:\s*False/);
    net = { ...net, firewallAclFixed: true };
    net = runSimulatedNetworkProbe(net, 'erp-443');
    assert.match(net.lastProbeOutput, /TcpTestSucceeded:\s*True/);

    // 7. Printer Spooler & Port
    let prt = createInitialPrinterSandbox();
    prt = clearPrinterSpoolerState(prt);
    prt = migratePrinterPortState(prt);
    assert.equal(prt.spoolerHungJobPresent, false);
    assert.equal(prt.printerStatus, 'Ready');

    // 8. VPN Overlap & Path MTU
    let vpn = createInitialVpnSandbox();
    vpn = runVpnMtuTest(vpn, 1400);
    assert.match(vpn.lastMtuTestOutput, /Route Collision/i);
    vpn = { ...vpn, subnetOverlapFixed: true };
    vpn = runVpnMtuTest(vpn, 1400);
    assert.match(vpn.lastMtuTestOutput, /MTU Blackhole/i);
    vpn = { ...vpn, mtuClampedTo1360: true };
    vpn = runVpnMtuTest(vpn, 1332);
    assert.match(vpn.lastMtuTestOutput, /Clean path MTU/i);

    // 9. NTFS vs SMB Effective Permissions
    const deniedByExplicit = evaluateEffectiveFilePermissions({
      sharePermission: 'Change',
      ntfsPermission: 'Modify',
      hasExplicitDenyWriteGroup: true,
      kerberosRefreshedAfterGroupChange: true,
    });
    assert.equal(deniedByExplicit.canWriteOverNetwork, false);

    const cappedByShare = evaluateEffectiveFilePermissions({
      sharePermission: 'Read',
      ntfsPermission: 'Full Control',
      hasExplicitDenyWriteGroup: false,
      kerberosRefreshedAfterGroupChange: true,
    });
    assert.equal(cappedByShare.canWriteOverNetwork, false);
    assert.equal(cappedByShare.effectiveAccess, 'Read-Only');

    const healthyPerm = evaluateEffectiveFilePermissions({
      sharePermission: 'Change',
      ntfsPermission: 'Modify',
      hasExplicitDenyWriteGroup: false,
      kerberosRefreshedAfterGroupChange: true,
    });
    assert.equal(healthyPerm.canWriteOverNetwork, true);
  });

  it('records advanced lab completion cleanly inside existing GAMIFICATION_STORAGE_KEY store and dashboard summary', async () => {
    const {
      recordAdvancedLabCompleted,
      sanitizeLearningProgressState,
    } = await import('./gamification');
    const {
      buildPersonalLearningRecommendations,
      computePersonalLearningSummary,
    } = await import('./personalLearningEngine');

    let state = createInitialProgressState();
    const first = recordAdvancedLabCompleted(state, 'linux-command-line', true, '2026-12-14');
    state = first.nextState;
    assert.equal(first.xpGained, 60);
    assert.deepEqual(state.completedAdvancedLabIds, ['linux-command-line']);
    assert.ok(state.earnedBadgeIds.includes('first-step'));

    // Replaying earns replay XP without duplicating lab ID
    const replay = recordAdvancedLabCompleted(state, 'linux-command-line', false, '2026-12-14');
    assert.equal(replay.xpGained, 15);
    assert.deepEqual(replay.nextState.completedAdvancedLabIds, ['linux-command-line']);

    // Sanitizer handles invalid/duplicate entries cleanly
    const sanitized = sanitizeLearningProgressState({
      completedAdvancedLabIds: ['linux-command-line', 123, '', 'linux-command-line', 'dns-resolution'],
    });
    assert.deepEqual(sanitized.completedAdvancedLabIds, ['linux-command-line', 'dns-resolution']);

    // Dashboard summary & recommendations surface remaining interactive labs cleanly
    const summary = computePersonalLearningSummary(state, null);
    assert.equal(summary.hasAnyLearningHistory, true);
    assert.equal(summary.completedAdvancedLabs.length, 1);
    assert.equal(summary.remainingAdvancedLabs.length, 9);

    const recs = buildPersonalLearningRecommendations({ progress: state, savedAssessment: null });
    assert.ok(recs.some((r) => r.to.startsWith('/simulator?mode=labs&lab=')));
  });
});

describe('Phase 8: Knowledge Base Authority, Search, Command Safety & Link Integrity', () => {
  it('validates 100% cross-link integrity across all 325 issues (Labs, Lessons, Roadmaps, Advanced Labs, Job Prep)', async () => {
    const { resolveTopicMapping } = await import('./contentDiscovery');
    const { extractAutoInternalLinks } = await import('./articleEnhancements');
    const { CAREER_ROADMAPS } = await import('../data/careerRoadmapsData');
    const { ADVANCED_LAB_MODULES } = await import('../data/advancedLabsData');
    const { JOB_PREP_MODULES } = await import('../data/jobPrepData');

    const labIdSet = new Set(VISUAL_LEARNING_LABS.map((l) => l.id));
    const lessonIdSet = new Set(BEGINNER_LESSONS.map((l) => l.id));
    const roadmapSlugSet = new Set(CAREER_ROADMAPS.map((r) => r.slug));
    const advLabIdSet = new Set(ADVANCED_LAB_MODULES.map((m) => m.id));
    const jobPrepIdSet = new Set(JOB_PREP_MODULES.map((m) => m.id));

    const simIdSet = new Set(SIMULATOR_SCENARIOS.map((s) => s.id));

    for (const issue of ALL_ISSUES) {
      const mapping = resolveTopicMapping(issue);
      const validLabTo =
        mapping.labTo === '/tools' ||
        mapping.labTo === '/commands' ||
        mapping.labTo === '/networking-tools' ||
        (mapping.labTo.startsWith('/learning-lab?lab=') &&
          labIdSet.has(mapping.labTo.slice('/learning-lab?lab='.length)));
      assert.ok(validLabTo, `Broken labTo "${mapping.labTo}" on issue ${issue.id}`);
      assert.ok(
        mapping.beginnerLessonTo.startsWith('/beginners?lesson=') &&
          lessonIdSet.has(mapping.beginnerLessonTo.slice('/beginners?lesson='.length)),
        `Broken beginnerLessonTo "${mapping.beginnerLessonTo}" on issue ${issue.id}`
      );
      assert.ok(
        mapping.roadmapTo.startsWith('/roadmap/') &&
          roadmapSlugSet.has(mapping.roadmapTo.slice('/roadmap/'.length)),
        `Broken roadmapTo "${mapping.roadmapTo}" on issue ${issue.id}`
      );
      assert.ok(
        mapping.advancedLabTo.startsWith('/simulator?mode=labs&lab=') &&
          advLabIdSet.has(mapping.advancedLabTo.slice('/simulator?mode=labs&lab='.length)),
        `Broken advancedLabTo "${mapping.advancedLabTo}" on issue ${issue.id}`
      );
      assert.ok(
        mapping.jobPrepTo.startsWith('/job-preparation?module=') &&
          jobPrepIdSet.has(mapping.jobPrepTo.slice('/job-preparation?module='.length)),
        `Broken jobPrepTo "${mapping.jobPrepTo}" on issue ${issue.id}`
      );
      assert.ok(
        mapping.ticketTo.startsWith('/simulator?ticket=') &&
          simIdSet.has(mapping.ticketTo.slice('/simulator?ticket='.length)),
        `Broken ticketTo "${mapping.ticketTo}" on issue ${issue.id}`
      );
      const autoLinks = extractAutoInternalLinks(issue, 4);
      assert.ok(autoLinks.length >= 1, `Expected >= 1 contextual auto-link on ${issue.id}`);
    }

    const allAutoLinks = ALL_ISSUES.flatMap((i) => extractAutoInternalLinks(i, 6));
    assert.ok(
      allAutoLinks.some((e) => e.to.startsWith('/simulator?mode=labs&lab=')),
      'Auto internal linking must surface Phase 7 Interactive Labs'
    );
    assert.ok(
      allAutoLinks.some((e) => e.to.startsWith('/job-preparation')),
      'Auto internal linking must surface Phase 6 Job Preparation Center'
    );
  });

  it('enforces zero deprecated wmic commands, zero meta length warnings, explicit safety warnings on risky fixes, and command classification', async () => {
    const { classifyIssueCommand } = await import('./runbookSEO');
    const { runCanonicalContentAudit } = await import('./seoAuditEngine');

    // 1. No deprecated wmic commands remain anywhere in ALL_ISSUES
    for (const issue of ALL_ISSUES) {
      for (const cmd of issue.commands) {
        assert.equal(
          /\bwmic\b/i.test(cmd.command),
          false,
          `Deprecated wmic command found on ${issue.id}: ${cmd.command}`
        );
      }
    }

    // 2. Canonical audit passes with zero meta warnings and zero missing safety warnings on risky runbooks
    const audit = runCanonicalContentAudit();
    assert.equal(audit.auditedCanonicalUrls, 360);
    assert.equal(audit.metaWarningCount, 0, 'All canonical URLs must pass SEO title/description bounds');
    assert.equal(audit.missingSafetyWarningCount, 0, 'Risky runbooks must include explicit safety warnings');
    assert.ok(audit.singleCommandCount < audit.runbookCount);

    for (const upgradedId of ['AD-004', 'AD-010', 'AD-011', 'M365-001', 'LNX-003', 'STO-004', 'STO-012']) {
      const found = ALL_ISSUES.find((i) => i.id === upgradedId);
      assert.ok(found && found.commands.length >= 2, `Expected >=2 paired commands on ${upgradedId}`);
    }

    // 3. Command safety classification separates Read-Only Diagnostic, Verification, and Repair
    const readOnly = classifyIssueCommand({ command: 'ipconfig /all', shell: 'CMD' });
    assert.equal(readOnly.mode, 'Read-Only Diagnostic');
    assert.equal(readOnly.privilege, 'Standard User');
    assert.equal(readOnly.isSafeReadOnly, true);

    const cimDiag = classifyIssueCommand({
      command: 'Get-CimInstance -Namespace "root\\microsoftdfs" -ClassName DfsrReplicatedFolderInfo',
      shell: 'PowerShell (Admin)',
      note: 'Read-only check: inspect DFSR folder status',
    });
    assert.equal(cimDiag.mode, 'Read-Only Diagnostic');
    assert.equal(cimDiag.privilege, 'Elevated (Admin / sudo)');
    assert.equal(cimDiag.isSafeReadOnly, true);

    const verify = classifyIssueCommand({
      command: 'Test-NetConnection -ComputerName dc01 -Port 445',
      shell: 'PowerShell',
    });
    assert.equal(verify.mode, 'Verification / Test');
    assert.equal(verify.isSafeReadOnly, true);

    const repair = classifyIssueCommand({
      command: 'Stop-Service -Name Spooler -Force',
      shell: 'PowerShell (Admin)',
    });
    assert.equal(repair.mode, 'Configuration / Repair');
    assert.equal(repair.privilege, 'Elevated (Admin / sudo)');
    assert.equal(repair.isSafeReadOnly, false);

    const linuxRepair = classifyIssueCommand({
      command: 'sudo chmod +x /srv/webapp/healthcheck.sh',
      shell: 'Bash (sudo)',
    });
    assert.equal(linuxRepair.mode, 'Configuration / Repair');
    assert.equal(linuxRepair.privilege, 'Elevated (Admin / sudo)');
    assert.equal(linuxRepair.isSafeReadOnly, false);
  });

  it('improves search ranking for error codes, CLI commands, and natural-language troubleshooting queries', () => {
    const hexHits = searchIssues(ALL_ISSUES, { query: '0x80070005' });
    assert.ok(hexHits.length >= 1);
    assert.equal(hexHits[0].id, 'WIN-001');

    const cmdHits = searchIssues(ALL_ISSUES, { query: 'ipconfig /flushdns' });
    assert.ok(cmdHits.length >= 1);
    assert.equal(cmdHits[0].id, 'DNS-001');

    const bsodNatural = searchIssues(ALL_ISSUES, {
      query: 'my windows pc shows blue screen after update',
    });
    assert.ok(bsodNatural.length >= 1);
    assert.equal(bsodNatural[0].id, 'WIN-003');

    const apipaNatural = searchIssues(ALL_ISSUES, {
      query: 'laptop gets 169.254 ip address',
    });
    assert.ok(apipaNatural.length >= 1);
    assert.equal(apipaNatural[0].id, 'NET-001');

    const lockoutNatural = searchIssues(ALL_ISSUES, {
      query: 'user keeps getting locked out after password change',
    });
    assert.ok(lockoutNatural.length >= 1);
    assert.equal(lockoutNatural[0].id, 'AD-002');

    const spoolerNatural = searchIssues(ALL_ISSUES, {
      query: 'printer stuck deleting job',
    });
    assert.ok(spoolerNatural.length >= 1);
    assert.equal(spoolerNatural[0].id, 'PRT-002');

    const systemdHits = searchIssues(ALL_ISSUES, { query: 'status=203/EXEC' });
    assert.ok(systemdHits.length >= 1);
    assert.equal(systemdHits[0].id, 'LNX-003');
  });

  it('validates the 90-Day Editorial Content Calendar (24 non-overlapping guides across Weeks 1-12 with real internal links)', async () => {
    const { EDITORIAL_CALENDAR_90_DAY } = await import('../data/editorialCalendarData');
    const issueSlugSet = new Set(ALL_ISSUES.map((i) => i.slug));
    const existingTitleSet = new Set(ALL_ISSUES.map((i) => i.title.toLowerCase()));

    assert.equal(EDITORIAL_CALENDAR_90_DAY.length, 24);
    const weeks = new Set(EDITORIAL_CALENDAR_90_DAY.map((item) => item.week));
    assert.equal(weeks.size, 12);

    const plannedIds = new Set<string>();
    const plannedTopics = new Set<string>();
    for (const item of EDITORIAL_CALENDAR_90_DAY) {
      assert.equal(plannedIds.has(item.id), false, `Duplicate calendar id ${item.id}`);
      plannedIds.add(item.id);
      assert.equal(
        existingTitleSet.has(item.topic.toLowerCase()),
        false,
        `Planned guide "${item.topic}" duplicates existing issue title`
      );
      assert.equal(plannedTopics.has(item.topic.toLowerCase()), false, `Duplicate topic "${item.topic}"`);
      plannedTopics.add(item.topic.toLowerCase());

      assert.ok(item.proposedOutline.length >= 4);
      assert.ok(item.existingRelatedSlugs.length >= 1);
      for (const rel of item.existingRelatedSlugs) {
        assert.ok(issueSlugSet.has(rel), `Editorial calendar references missing issue slug "${rel}"`);
      }
      assert.ok(item.existingHubRoutes.length >= 1);
      assert.ok(item.technicalVerificationRequirements.length > 20);
    }
  });
});











