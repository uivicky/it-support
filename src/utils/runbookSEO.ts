/**
 * IT SUPPORT - Technical Runbook SEO Enrichment Engine
 * Generates search-intent-optimized metadata, FAQs, verification procedures,
 * and official vendor references for all 325+ IT troubleshooting runbooks.
 */

import { ITIssue } from '../types';

export interface EnrichedSEOData {
  searchIntentTitle: string;
  metaDescription: string;
  primaryH1: string;
  realWorldExample: string;
  commonMistakes: string[];
  conclusionSummary: string;
  faqs: { question: string; answer: string }[];
  verificationProcedure: string[];
  advancedDiagnostics: string[];
  officialReferences: { name: string; url: string; note: string }[];
}

export function trimAtWordBoundary(text: string, maxLen: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  return cut.replace(/[,:;.\-–—]+$/g, '').trim();
}

export function formatSearchIntentTitle(issue: ITIssue): string {
  const cleanTitle = issue.title.trim();
  const errorCodePart =
    issue.errorCode && !cleanTitle.toLowerCase().includes(issue.errorCode.toLowerCase())
      ? ` (${issue.errorCode})`
      : '';

  if (/^(how to|fix|troubleshoot|resolve)/i.test(cleanTitle)) {
    return `${cleanTitle}${errorCodePart}`;
  }
  return `How to Fix ${cleanTitle}${errorCodePart}`;
}

export function buildRunbookMetaDescription(issue: ITIssue): string {
  const baseDesc = issue.shortDescription.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  const primaryCmd = issue.commands[0]?.command?.split('\n')[0]?.trim();
  const suffixWithCmd = primaryCmd
    ? ` Fix ${issue.category} step-by-step using ${primaryCmd} with root causes & verification.`
    : ` Step-by-step ${issue.category} troubleshooting, root causes, commands & prevention.`;
  const shortSuffix = ` Step-by-step ${issue.category} fix, commands & root causes.`;

  // Try combining full description + rich suffix within 160 chars
  const fullCandidate = `${baseDesc}.${suffixWithCmd}`;
  if (fullCandidate.length >= 120 && fullCandidate.length <= 160) {
    return fullCandidate;
  }

  const compactCandidate = `${baseDesc}.${shortSuffix}`;
  if (compactCandidate.length >= 120 && compactCandidate.length <= 160) {
    return compactCandidate;
  }

  // Fit base description at word boundary so suffix lands cleanly inside 125-158 chars
  const maxBaseLen = Math.max(60, 158 - shortSuffix.length - 1);
  const trimmedBase = trimAtWordBoundary(baseDesc, maxBaseLen);
  const assembled = `${trimmedBase}.${shortSuffix}`;

  if (assembled.length >= 115 && assembled.length <= 160) {
    return assembled;
  }

  if (assembled.length > 160) {
    const cleanCut = trimAtWordBoundary(assembled, 157);
    return cleanCut.endsWith('.') ? cleanCut : `${cleanCut}.`;
  }

  return `${assembled} (${issue.difficulty} runbook)`;
}

export function buildOfficialReferences(category: string): { name: string; url: string; note: string }[] {
  const cat = category.toLowerCase();

  if (cat.includes('azure') || cat.includes('cloud')) {
    return [
      {
        name: 'Microsoft Learn: Azure Architecture & Troubleshooting',
        url: 'https://learn.microsoft.com/en-us/azure/architecture/',
        note: 'Official Microsoft cloud architecture and diagnostic runbooks.',
      },
      {
        name: 'Azure Status & Service Health',
        url: 'https://azure.status.microsoft/status',
        note: 'Global Azure infrastructure status and active incident tracking.',
      },
    ];
  }

  if (cat.includes('active directory') || cat.includes('group policy')) {
    return [
      {
        name: 'Microsoft Learn: Active Directory Domain Services',
        url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/active-directory-domain-services',
        note: 'Domain Controller health, replication, Kerberos, and GPO precedence specifications.',
      },
      {
        name: 'Microsoft Learn: Group Policy Administrative Reference',
        url: 'https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/hh831791(v=ws.11)',
        note: 'Group Policy processing, WMI filters, and registry CSE documentation.',
      },
    ];
  }

  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    return [
      {
        name: 'Microsoft 365 Admin Center Documentation',
        url: 'https://learn.microsoft.com/en-us/microsoft-365/admin/',
        note: 'Exchange Online mail flow, tenant security, and account management.',
      },
      {
        name: 'Microsoft Community & Diagnostics Support',
        url: 'https://support.microsoft.com/',
        note: 'Client Outlook, Teams, and Entra ID authentication fixes.',
      },
    ];
  }

  if (cat.includes('network') || cat.includes('dns') || cat.includes('dhcp') || cat.includes('wifi') || cat.includes('vpn')) {
    return [
      {
        name: 'Cisco Networking Documentation & Best Practices',
        url: 'https://www.cisco.com/c/en/us/support/index.html',
        note: 'Enterprise switching, VLAN routing, MTU boundaries, and TCP/IP standards.',
      },
      {
        name: 'IANA Root Zone & RFC Standards',
        url: 'https://www.iana.org/domains/root',
        note: 'Authoritative DNS specifications and RFC standards.',
      },
    ];
  }

  if (cat.includes('linux')) {
    return [
      {
        name: 'Ubuntu & Debian System Administration Guides',
        url: 'https://help.ubuntu.com/',
        note: 'Official systemd daemon handling, storage, and networking configuration.',
      },
      {
        name: 'Red Hat Enterprise Linux Documentation',
        url: 'https://access.redhat.com/documentation/en-us/red_hat_enterprise_linux',
        note: 'Enterprise kernel diagnostics, SELinux, LVM, and firewall policies.',
      },
    ];
  }

  if (cat.includes('server') || cat.includes('storage') || cat.includes('backup') || cat.includes('virtualization')) {
    return [
      {
        name: 'Microsoft Learn: Windows Server Administration',
        url: 'https://learn.microsoft.com/en-us/windows-server/',
        note: 'Failover Clustering, VSS Writers, Storage Spaces, and Hyper-V guides.',
      },
      {
        name: 'VMware Documentation by Broadcom',
        url: 'https://docs.vmware.com/',
        note: 'vSphere ESXi virtualization and storage multipathing documentation.',
      },
    ];
  }

  // Windows / General Endpoint fallback
  return [
    {
      name: 'Microsoft Learn: Windows Client Management',
      url: 'https://learn.microsoft.com/en-us/windows/client-management/',
      note: 'Official Windows 10 & 11 deployment, servicing, and driver architecture.',
    },
    {
      name: 'Microsoft Support Knowledge Base',
      url: 'https://support.microsoft.com/windows',
      note: 'Verified Windows client troubleshooting and update recovery procedures.',
    },
  ];
}

export function generateRealWorldExample(issue: ITIssue): string {
  const firstSymptom = issue.symptoms[0] || issue.shortDescription;
  const primaryCmd = issue.commands[0]?.command?.split('\n')[0] || 'system diagnostics';
  const codeText = issue.errorCode ? ` showing ${issue.errorCode}` : '';
  return `Helpdesk Ticket Scenario (${issue.category}): A staff member escalates "${issue.title}"${codeText} while reporting "${firstSymptom.replace(/\.$/, '')}". Instead of immediately reimaging or rebooting blindly, the technician inspects logs, applies step 1 ("${(issue.solutionSteps[0] || '').replace(/\.$/, '')}"), validates state via "${primaryCmd}", and confirms: ${issue.expectedResult}`;
}

export function generateCommonMistakes(issue: ITIssue): string[] {
  const safeTip = issue.preventionTips[0] || 'Keep backups and change logs before editing configuration.';
  return [
    `Skipping symptom verification and applying registry, firewall, or service resets before checking Event Viewer or system logs.`,
    `Running administrative ${issue.category} commands in a standard non-elevated shell or without verifying target hostnames and scopes.`,
    `Closing the ticket once an error disappears temporarily instead of addressing the long-term root cause (${safeTip.replace(/\.$/, '')}).`,
  ];
}

export function generateConclusionSummary(issue: ITIssue): string {
  return `Resolving "${issue.title}" cleanly requires isolating which ${issue.category} layer failed, executing safe remediation commands in order, and verifying system stability against baseline monitoring—typically completed within ${issue.estimatedTime}.`;
}

export function generateRunbookFAQs(issue: ITIssue): { question: string; answer: string }[] {
  const codeSuffix = issue.errorCode ? ` (Error ${issue.errorCode})` : '';

  return [
    {
      question: `What is the fastest way to fix "${issue.title}"${codeSuffix}?`,
      answer: `Start by verifying: ${issue.solutionSteps[0] || 'rebooting the affected service'}. If the error persists, execute the recommended command: "${issue.commands[0]?.command || 'ipconfig /flushdns'}" in an elevated prompt and verify that ${issue.expectedResult.toLowerCase()}`,
    },
    {
      question: `What causes "${issue.title}" in enterprise environments?`,
      answer: `The most common root causes include: ${issue.possibleCauses.slice(0, 3).join('; ')}. Checking Event Viewer or system logs before altering settings prevents configuration drift.`,
    },
    {
      question: `How can IT teams prevent this ${issue.category} problem from recurring?`,
      answer: `Recommended best practices: ${issue.preventionTips.slice(0, 2).join(' and ')}. Maintain automated backups and adhere to standard change control protocols.`,
    },
  ];
}

export function generateVerificationProcedure(issue: ITIssue): string[] {
  return [
    `Confirm that ${issue.expectedResult.replace(/\.$/, '')}.`,
    `Review System and Application Event logs or syslog to ensure no secondary warning events fired.`,
    `Have the end user or monitoring prober repeat the previous failed action to validate complete remediation.`,
    `Document the verified root cause and applied commands in the helpdesk ticketing record before closing the incident.`,
  ];
}

export function generateAdvancedDiagnostics(issue: ITIssue): string[] {
  const baseCmd = issue.commands[0]?.command || 'netstat -ano';
  return [
    `Run elevated health audit: "${baseCmd}" to inspect real-time subsystem state.`,
    `Trace network and firewall sockets if communication drops across boundaries.`,
    `Review security filter permissions and credential validity across domain controllers or identity providers.`,
  ];
}

export function enrichRunbookSEO(issue: ITIssue): EnrichedSEOData {
  const searchIntentTitle = formatSearchIntentTitle(issue);
  const metaDescription = buildRunbookMetaDescription(issue);
  const primaryH1 = searchIntentTitle;
  const realWorldExample = generateRealWorldExample(issue);
  const commonMistakes = generateCommonMistakes(issue);
  const conclusionSummary = generateConclusionSummary(issue);
  const faqs = generateRunbookFAQs(issue);
  const verificationProcedure = generateVerificationProcedure(issue);
  const advancedDiagnostics = generateAdvancedDiagnostics(issue);
  const officialReferences = buildOfficialReferences(issue.category);

  return {
    searchIntentTitle,
    metaDescription,
    primaryH1,
    realWorldExample,
    commonMistakes,
    conclusionSummary,
    faqs,
    verificationProcedure,
    advancedDiagnostics,
    officialReferences,
  };
}
