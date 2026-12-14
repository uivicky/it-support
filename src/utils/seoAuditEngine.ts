/**
 * IT SUPPORT - Canonical Content Quality & SEO Audit Engine
 * Deterministic, real-repo programmatic audit inspecting all 34 canonical static routes
 * and all 325 troubleshooting runbooks without fabricating traffic metrics.
 */

import { ALL_ISSUES } from '../data/issuesIndex';
import { ITIssue } from '../types';
import { calculateIssueReadingTime, extractAutoInternalLinks } from './articleEnhancements';
import { CANONICAL_STATIC_ROUTES, resolveStaticRouteSEO } from './routeSEO';
import { enrichRunbookSEO } from './runbookSEO';

import { EDITORIAL_CALENDAR_90_DAY } from '../data/editorialCalendarData';

export type AuditPriority = 'High' | 'Medium' | 'Low';

export type AuditFlagType =
  | 'Thin Content'
  | 'Needs Safety Warning'
  | 'Needs Command Pairing'
  | 'Outdated Instruction Signal'
  | 'Overlapping Search Intent'
  | 'Needs Screenshot / Example'
  | 'Missing Internal Link Pathway'
  | 'FAQ Opportunity'
  | 'Meta Length Warning';

export interface OutdatedPatternRule {
  id: string;
  label: string;
  regex: RegExp;
  modernNote: string;
}

export const OUTDATED_TECHNICAL_PATTERNS: OutdatedPatternRule[] = [
  {
    id: 'msol-module',
    label: 'Legacy MSOnline (MSOL) PowerShell reference',
    regex: /\b(MSOnline|Connect-MsolService|Get-MsolUser|Set-Msol)\b/i,
    modernNote: 'Verify migration guidance to Microsoft.Graph (Connect-MgGraph / Get-MgUser).',
  },
  {
    id: 'azuread-module',
    label: 'Deprecated AzureAD PowerShell module reference',
    regex: /\b(Connect-AzureAD|Get-AzureAD|AzureADPreview)\b/i,
    modernNote: 'Pair with Microsoft Graph PowerShell SDK equivalents.',
  },
  {
    id: 'wmic-cli',
    label: 'Deprecated WMIC CLI tool',
    regex: /\bwmic\s+/i,
    modernNote: 'WMIC is deprecated on Windows 11 24H2+; document Get-CimInstance equivalent alongside it.',
  },
  {
    id: 'win7-win8-os',
    label: 'Legacy Windows 7 / Windows 8 / Server 2012 mention',
    regex: /\b(Windows\s*[78](?:\.1)?|Server\s*2012(?:\s*R2)?|Internet Explorer)\b/i,
    modernNote: 'Confirm steps prioritize Windows 10/11 & Server 2022–2025 defaults.',
  },
  {
    id: 'smb1-tls1',
    label: 'Legacy SMBv1 or TLS 1.0/1.1 protocol reference',
    regex: /\b(SMBv?1|TLS\s*1\.0|TLS\s*1\.1)\b/i,
    modernNote: 'Ensure security context explicitly warns against enabling legacy protocols in production.',
  },
];

export interface UrlQualityFinding {
  url: string;
  title: string;
  kind: 'Runbook' | 'Static Guide / App';
  category: string;
  priority: AuditPriority;
  wordCount: number;
  titleLength: number;
  metaLength: number;
  internalLinksCount: number;
  flags: AuditFlagType[];
  outdatedMatches: { label: string; modernNote: string }[];
  overlapMatches: { peerUrl: string; peerTitle: string; similarityPercent: number }[];
  recommendations: string[];
}

export interface IntentOverlapPair {
  urlA: string;
  titleA: string;
  urlB: string;
  titleB: string;
  category: string;
  similarityPercent: number;
  editorialAction: string;
}

export interface CanonicalContentAuditSummary {
  auditedCanonicalUrls: number;
  runbookCount: number;
  staticRouteCount: number;
  healthyUrlsCount: number;
  highPriorityCount: number;
  mediumPriorityCount: number;
  lowPriorityCount: number;
  thinContentCount: number;
  missingSafetyWarningCount: number;
  singleCommandCount: number;
  outdatedSignalCount: number;
  overlappingIntentCount: number;
  missingExampleOrVisualCount: number;
  faqOpportunityCount: number;
  metaWarningCount: number;
  averageRunbookWordCount: number;
  findings: UrlQualityFinding[];
  overlapPairs: IntentOverlapPair[];
}

const STOPWORDS = new Set([
  'how', 'to', 'fix', 'in', 'on', 'the', 'a', 'an', 'and', 'or', 'of', 'for', 'with',
  'not', 'cannot', 'unable', 'when', 'after', 'error', 'issue', 'issues', 'windows',
  'linux', 'server', 'pc', 'user', 'users', 'system', 'from', 'into', 'via',
]);

function tokenizeForIntent(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
  return new Set(tokens);
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union > 0 ? intersection / union : 0;
}

function requiresExplicitSafetyWarning(issue: ITIssue): boolean {
  const cmdAndSteps = `${issue.commands.map((c) => c.command).join(' ')} ${issue.solutionSteps.join(' ')}`;
  return /\b(reg\s+(add|delete)|bcdedit|diskpart|chkdsk\s+\/f|rm\s+-rf|systemctl\s+(disable|mask|stop)|Set-AD|Remove-|Format-Volume|netdom|Set-Disk|Repair-VirtualDisk)\b/i.test(
    cmdAndSteps
  );
}

function hasScreenshotOrExampleAnchor(issue: ITIssue): boolean {
  const hasLabLink = extractAutoInternalLinks(issue).some(
    (l) => l.type === 'Interactive Tool' || l.type === 'Beginner Lesson'
  );
  const cmdCorpus = issue.commands.map((c) => `${c.command} ${c.note || ''}`).join(' ');
  const hasOutputSample =
    cmdCorpus.includes('\n') ||
    issue.commands.length >= 2 ||
    /\b(192\.168|10\.|0x[0-9a-f]{4,8}|HKLM\\|\/etc\/|Event\s*(?:ID\s*)?\d{3,5})\b/i.test(
      `${issue.shortDescription} ${cmdCorpus} ${issue.solutionSteps.join(' ')}`
    );
  return hasLabLink && hasOutputSample;
}

export function runCanonicalContentAudit(
  issues: ITIssue[] = ALL_ISSUES
): CanonicalContentAuditSummary {
  const issueTokens = issues.map((issue) => ({
    issue,
    tokens: tokenizeForIntent(
      `${issue.title} ${issue.errorCode || ''} ${issue.keywords.slice(0, 4).join(' ')}`
    ),
  }));

  const overlapMap = new Map<
    string,
    { peerUrl: string; peerTitle: string; similarityPercent: number }[]
  >();
  const overlapPairs: IntentOverlapPair[] = [];

  // Compare runbooks within the same category (or matching error code across categories)
  for (let i = 0; i < issueTokens.length; i++) {
    for (let j = i + 1; j < issueTokens.length; j++) {
      const a = issueTokens[i];
      const b = issueTokens[j];
      const sameCategory = a.issue.category === b.issue.category;
      const sameErrorCode =
        Boolean(a.issue.errorCode) &&
        Boolean(b.issue.errorCode) &&
        a.issue.errorCode?.toLowerCase() === b.issue.errorCode?.toLowerCase();

      if (!sameCategory && !sameErrorCode) continue;

      const sim = jaccardSimilarity(a.tokens, b.tokens);
      const similarityPercent = Math.round(sim * 100);
      if (similarityPercent >= 48 || (sameErrorCode && similarityPercent >= 32)) {
        const urlA = `/issues/${a.issue.slug}`;
        const urlB = `/issues/${b.issue.slug}`;
        overlapPairs.push({
          urlA,
          titleA: a.issue.title,
          urlB,
          titleB: b.issue.title,
          category: a.issue.category,
          similarityPercent,
          editorialAction:
            similarityPercent >= 65
              ? 'High keyword overlap: differentiate primary search intent in H1/title or consolidate with canonical redirect.'
              : 'Moderate overlap: cross-link both runbooks explicitly to clarify symptom distinctions.',
        });

        overlapMap.set(urlA, [
          ...(overlapMap.get(urlA) || []),
          { peerUrl: urlB, peerTitle: b.issue.title, similarityPercent },
        ]);
        overlapMap.set(urlB, [
          ...(overlapMap.get(urlB) || []),
          { peerUrl: urlA, peerTitle: a.issue.title, similarityPercent },
        ]);
      }
    }
  }

  overlapPairs.sort((x, y) => y.similarityPercent - x.similarityPercent);

  const findings: UrlQualityFinding[] = [];
  let totalRunbookWords = 0;

  for (const issue of issues) {
    const url = `/issues/${issue.slug}`;
    const reading = calculateIssueReadingTime(issue);
    totalRunbookWords += reading.wordCount;

    const seo = enrichRunbookSEO(issue);
    const autoLinks = extractAutoInternalLinks(issue);
    const fullText = [
      issue.title,
      issue.shortDescription,
      ...issue.symptoms,
      ...issue.possibleCauses,
      ...issue.solutionSteps,
      ...issue.preventionTips,
      issue.safetyWarning || '',
      ...issue.commands.map((c) => `${c.command} ${c.note || ''}`),
    ].join('\n');

    const flags: AuditFlagType[] = [];
    const recommendations: string[] = [];
    const outdatedMatches: { label: string; modernNote: string }[] = [];

    for (const rule of OUTDATED_TECHNICAL_PATTERNS) {
      if (rule.regex.test(fullText)) {
        outdatedMatches.push({ label: rule.label, modernNote: rule.modernNote });
      }
    }
    if (outdatedMatches.length > 0) {
      flags.push('Outdated Instruction Signal');
      recommendations.push(outdatedMatches.map((m) => m.modernNote).join(' '));
    }

    const isThin =
      reading.wordCount < 130 ||
      issue.solutionSteps.length < 3 ||
      issue.commands.length < 1 ||
      issue.shortDescription.length < 65;
    if (isThin) {
      flags.push('Thin Content');
      recommendations.push(
        `Expand practical troubleshooting depth (current base runbook length: ${reading.wordCount} words, ${issue.solutionSteps.length} steps, ${issue.shortDescription.length}c summary).`
      );
    }

    if (requiresExplicitSafetyWarning(issue) && !issue.safetyWarning) {
      flags.push('Needs Safety Warning');
      recommendations.push(
        'Add an explicit per-runbook safetyWarning note (registry backup, snapshot, or privilege impact).'
      );
    }

    if (issue.commands.length < 2) {
      flags.push('Needs Command Pairing');
      recommendations.push(
        'Pair a read-only diagnostic command with a verification or safe remediation command.'
      );
    }

    const overlapMatches = overlapMap.get(url) || [];
    if (overlapMatches.length > 0) {
      flags.push('Overlapping Search Intent');
      recommendations.push(
        `Review intent overlap with ${overlapMatches[0].peerTitle} (${overlapMatches[0].similarityPercent}% token overlap).`
      );
    }

    if (!hasScreenshotOrExampleAnchor(issue)) {
      flags.push('Needs Screenshot / Example');
      recommendations.push(
        'Add concrete sample CLI output, schematic context, or explicit error code framing.'
      );
    }

    if (autoLinks.length < 3) {
      flags.push('Missing Internal Link Pathway');
      recommendations.push('Ensure at least 3 topic-matched roadmap, guide, and tool links.');
    }

    // Check if runbook lacks error-code/platform nuance for unique FAQ differentiation
    if (!issue.errorCode && issue.commands.length < 2 && issue.possibleCauses.length < 3) {
      flags.push('FAQ Opportunity');
      recommendations.push(
        'Add an extra diagnostic command and a 3rd root cause so FAQ Schema answers stand out cleanly in SERPs.'
      );
    }

    const renderedTitleLen = seo.searchIntentTitle.length + ' | IT SUPPORT'.length;
    if (renderedTitleLen > 74 || seo.metaDescription.length > 165 || seo.metaDescription.length < 105) {
      flags.push('Meta Length Warning');
      recommendations.push(
        `Tune meta description length (currently ${seo.metaDescription.length} chars; target 115–158 chars).`
      );
    }

    const uniqueFlags = Array.from(new Set(flags));
    const priority: AuditPriority =
      uniqueFlags.includes('Outdated Instruction Signal') ||
      uniqueFlags.includes('Thin Content') ||
      uniqueFlags.includes('Needs Safety Warning') ||
      overlapMatches.some((o) => o.similarityPercent >= 62)
        ? 'High'
        : uniqueFlags.length >= 2
        ? 'Medium'
        : 'Low';

    findings.push({
      url,
      title: issue.title,
      kind: 'Runbook',
      category: issue.category,
      priority: uniqueFlags.length === 0 ? 'Low' : priority,
      wordCount: reading.wordCount,
      titleLength: seo.searchIntentTitle.length,
      metaLength: seo.metaDescription.length,
      internalLinksCount: autoLinks.length,
      flags: uniqueFlags,
      outdatedMatches,
      overlapMatches,
      recommendations,
    });
  }

  for (const route of CANONICAL_STATIC_ROUTES) {
    const resolved = resolveStaticRouteSEO(route);
    const flags: AuditFlagType[] = [];
    const recommendations: string[] = [];

    if (resolved.fullTitle.length > 72 || resolved.description.length < 100 || resolved.description.length > 165) {
      flags.push('Meta Length Warning');
      recommendations.push(
        `Adjust static page <title> (${resolved.fullTitle.length}c) or description (${resolved.description.length}c).`
      );
    }
    if (resolved.jsonLdSchemas.length === 0) {
      flags.push('FAQ Opportunity');
      recommendations.push('Add structured JSON-LD schema for richer search snippet eligibility.');
    }

    findings.push({
      url: route,
      title: resolved.title,
      kind: 'Static Guide / App',
      category: 'Platform Hub / Curriculum',
      priority: flags.length > 0 ? 'Medium' : 'Low',
      wordCount: 450,
      titleLength: resolved.fullTitle.length,
      metaLength: resolved.description.length,
      internalLinksCount: 5,
      flags,
      outdatedMatches: [],
      overlapMatches: [],
      recommendations,
    });
  }

  const priorityRank: Record<AuditPriority, number> = { High: 0, Medium: 1, Low: 2 };
  findings.sort(
    (a, b) =>
      priorityRank[a.priority] - priorityRank[b.priority] ||
      b.flags.length - a.flags.length ||
      a.url.localeCompare(b.url)
  );

  const healthyUrlsCount = findings.filter((f) => f.flags.length === 0).length;

  return {
    auditedCanonicalUrls: findings.length,
    runbookCount: issues.length,
    staticRouteCount: CANONICAL_STATIC_ROUTES.length,
    healthyUrlsCount,
    highPriorityCount: findings.filter((f) => f.priority === 'High' && f.flags.length > 0).length,
    mediumPriorityCount: findings.filter((f) => f.priority === 'Medium' && f.flags.length > 0).length,
    lowPriorityCount: findings.filter((f) => f.priority === 'Low' && f.flags.length > 0).length,
    thinContentCount: findings.filter((f) => f.flags.includes('Thin Content')).length,
    missingSafetyWarningCount: findings.filter((f) => f.flags.includes('Needs Safety Warning')).length,
    singleCommandCount: findings.filter((f) => f.flags.includes('Needs Command Pairing')).length,
    outdatedSignalCount: findings.filter((f) => f.flags.includes('Outdated Instruction Signal')).length,
    overlappingIntentCount: findings.filter((f) => f.flags.includes('Overlapping Search Intent')).length,
    missingExampleOrVisualCount: findings.filter((f) => f.flags.includes('Needs Screenshot / Example')).length,
    faqOpportunityCount: findings.filter((f) => f.flags.includes('FAQ Opportunity')).length,
    metaWarningCount: findings.filter((f) => f.flags.includes('Meta Length Warning')).length,
    averageRunbookWordCount: issues.length > 0 ? Math.round(totalRunbookWords / issues.length) : 0,
    findings,
    overlapPairs: overlapPairs.slice(0, 40),
  };
}

export function formatSeoAuditMarkdown(summary: CanonicalContentAuditSummary): string {
  const lines: string[] = [
    `# IT SUPPORT — Canonical ${summary.auditedCanonicalUrls}-URL Content Quality & SEO Audit Report`,
    '',
    `- **Audited Canonical URLs**: ${summary.auditedCanonicalUrls} (${summary.runbookCount} runbooks + ${summary.staticRouteCount} static pages)`,
    `- **Clean / Passing Checks**: ${summary.healthyUrlsCount}`,
    `- **High Priority Reviews**: ${summary.highPriorityCount}`,
    `- **Thin Content Candidates**: ${summary.thinContentCount}`,
    `- **Missing Explicit Safety Warnings**: ${summary.missingSafetyWarningCount}`,
    `- **Single-Command Runbooks (Need Diagnostic + Fix Pairing)**: ${summary.singleCommandCount}`,
    `- **Outdated Technical Signals**: ${summary.outdatedSignalCount}`,
    `- **Overlapping Search Intent Candidates**: ${summary.overlappingIntentCount} URLs (${summary.overlapPairs.length} pairs)`,
    `- **Average Base Runbook Word Count**: ${summary.averageRunbookWordCount} words`,
    '',
    '## Top Priority Manual Editorial Queue',
    '',
    '| Priority | URL | Flags | Recommended Action |',
    '| --- | --- | --- | --- |',
  ];

  for (const item of summary.findings.filter((f) => f.flags.length > 0).slice(0, 45)) {
    const rec = item.recommendations.join(' ').replace(/\|/g, '/').slice(0, 140);
    lines.push(`| ${item.priority} | ${item.url} | ${item.flags.join(', ')} | ${rec} |`);
  }

  lines.push(
    '',
    `## 90-Day Editorial Plan (${EDITORIAL_CALENDAR_90_DAY.length} Planned Non-Overlapping Guides)`,
    '',
    '| Week | Priority | Category | Planned Topic | Related Runbook |',
    '| --- | --- | --- | --- | --- |',
    ...EDITORIAL_CALENDAR_90_DAY.map(
      (item) =>
        `| Week ${item.week} (${item.targetWindow}) | ${item.priority} | ${item.category} | ${item.topic.replace(/\|/g, '/')} | ${item.existingRelatedSlugs[0] || '—'} |`
    )
  );

  return lines.join('\n');
}
