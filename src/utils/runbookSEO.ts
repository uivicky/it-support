/**
 * IT SUPPORT - Technical Runbook SEO Enrichment Engine
 * Generates concise search-intent titles, unique domain-tailored technical content,
 * FAQs, verification steps, and official vendor references across all 325+ runbooks.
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
  let cut = lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  // Remove dangling unclosed parenthetical fragment if cut mid-parenthesis
  const lastOpenParen = cut.lastIndexOf('(');
  const lastCloseParen = cut.lastIndexOf(')');
  if (lastOpenParen > lastCloseParen && lastOpenParen > Math.floor(maxLen * 0.45)) {
    cut = cut.slice(0, lastOpenParen);
  }
  return cut.replace(/[,:;.\-–—(\s]+$/g, '').trim();
}

export function formatPrimaryH1(issue: ITIssue): string {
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

/**
 * Generates an SEO-ready title (<= 60 chars before " | IT SUPPORT" suffix)
 * so full <title> never exceeds ~73 chars while retaining error codes & search intent.
 */
export function formatSearchIntentTitle(issue: ITIssue): string {
  const cleanTitle = issue.title.trim();
  const errorCodePart =
    issue.errorCode && !cleanTitle.toLowerCase().includes(issue.errorCode.toLowerCase())
      ? ` (${issue.errorCode})`
      : '';

  const fullHowTo = /^(how to|fix|troubleshoot|resolve)/i.test(cleanTitle)
    ? `${cleanTitle}${errorCodePart}`
    : `How to Fix ${cleanTitle}${errorCodePart}`;

  if (fullHowTo.length <= 58) {
    return fullHowTo;
  }

  const compactFix = /^(how to|fix|troubleshoot|resolve)/i.test(cleanTitle)
    ? `${cleanTitle}${errorCodePart}`
    : `Fix ${cleanTitle}${errorCodePart}`;

  if (compactFix.length <= 60) {
    return compactFix;
  }

  // Keep error code intact if present, trim title body cleanly at word boundary
  if (errorCodePart && errorCodePart.length <= 22) {
    const budget = Math.max(28, 60 - errorCodePart.length - 4);
    const shortBody = trimAtWordBoundary(cleanTitle, budget);
    return `Fix ${shortBody}${errorCodePart}`;
  }

  return trimAtWordBoundary(compactFix, 60);
}

export function buildRunbookMetaDescription(issue: ITIssue): string {
  const baseDesc = issue.shortDescription.replace(/\s+/g, ' ').trim().replace(/\.$/, '');
  const primaryCmd = issue.commands[0]?.command?.split('\n')[0]?.trim();
  const suffixWithCmd = primaryCmd
    ? ` Fix ${issue.category} step-by-step using ${primaryCmd} with root causes & verification.`
    : ` Step-by-step ${issue.category} troubleshooting, root causes, commands & prevention.`;
  const shortSuffix = ` Step-by-step ${issue.category} fix, commands & root causes.`;

  const fullCandidate = `${baseDesc}.${suffixWithCmd}`;
  if (fullCandidate.length >= 120 && fullCandidate.length <= 160) {
    return fullCandidate;
  }

  const compactCandidate = `${baseDesc}.${shortSuffix}`;
  if (compactCandidate.length >= 120 && compactCandidate.length <= 160) {
    return compactCandidate;
  }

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

interface DomainProfile {
  actor: string;
  telemetryTool: string;
  escalationLayer: string;
  antiPattern: string;
}

function getDomainProfile(category: string): DomainProfile {
  const cat = category.toLowerCase();
  if (cat.includes('linux')) {
    return {
      actor: 'production Linux engineer',
      telemetryTool: 'journalctl, dmesg, and unit/socket inspection',
      escalationLayer: 'daemon permissions, mount table, or SELinux enforcement',
      antiPattern: 'disabling SELinux permanently or running chmod 777 across system directories',
    };
  }
  if (cat.includes('active directory') || cat.includes('group policy')) {
    return {
      actor: 'identity & directory administrator',
      telemetryTool: 'Event Viewer Security logs, repadmin, and gpresult telemetry',
      escalationLayer: 'PDC Emulator replication, Kerberos tickets, or GPO security filtering',
      antiPattern: 'unjoining/rejoining domain hosts or deleting GPOs before checking LSDOU precedence',
    };
  }
  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    return {
      actor: 'M365 Messaging & Identity admin',
      telemetryTool: 'Message Trace, Entra sign-in logs, and dsregcmd /status',
      escalationLayer: 'Conditional Access tokens, Exchange transport rules, or OST cache sync',
      antiPattern: 'rebuilding the entire Outlook mailbox profile blindly before checking sign-in or mail trace logs',
    };
  }
  if (cat.includes('dns') || cat.includes('dhcp')) {
    return {
      actor: 'network infrastructure engineer',
      telemetryTool: 'ipconfig/dig/nslookup output and DHCP lease tables',
      escalationLayer: 'UDP/TCP port 53 forwarding, DHCP scope availability, or VLAN helper relays',
      antiPattern: 'hardcoding public DNS 8.8.8.8 on domain-joined adapters instead of fixing local resolvers',
    };
  }
  if (cat.includes('network') || cat.includes('wifi') || cat.includes('vpn')) {
    return {
      actor: 'NOC / network support engineer',
      telemetryTool: 'link negotiation speed, gateway latency, and Test-NetConnection socket traces',
      escalationLayer: 'Layer 1 cabling/RF channels, VLAN tagging, or tunnel MTU clamping',
      antiPattern: 'relying solely on ICMP ping results while ignoring asymmetric firewall drops or MTU fragmentation',
    };
  }
  if (cat.includes('azure') || cat.includes('cloud')) {
    return {
      actor: 'cloud platform engineer',
      telemetryTool: 'Azure Network Watcher effective routes, NSG flow logs, and RBAC assignments',
      escalationLayer: 'VNet peering transitivity, Private Link DNS zones, or control vs data-plane RBAC',
      antiPattern: 'assigning static IPs inside the Azure guest OS instead of on the Azure virtual NIC',
    };
  }
  if (cat.includes('printer') || cat.includes('hardware')) {
    return {
      actor: 'desktop hardware & peripherals specialist',
      telemetryTool: 'Device Manager status codes, SMART/thermal counters, and spooler queues',
      escalationLayer: 'driver compatibility, port monitor settings, or physical power/PCIe rails',
      antiPattern: 'replacing physical hardware or deleting shared queues before clearing stuck jobs and resetting drivers',
    };
  }
  if (cat.includes('server') || cat.includes('storage') || cat.includes('backup') || cat.includes('virtualization')) {
    return {
      actor: 'systems & infrastructure administrator',
      telemetryTool: 'Server Manager alerts, VSS writer state, and hypervisor/RAID metrics',
      escalationLayer: 'VSS snapshot writers, storage queue latency, or cluster quorum votes',
      antiPattern: 'rebooting production hosts or deleting snapshot chains mid-backup without checking writer health',
    };
  }
  if (cat.includes('cybersecurity') || cat.includes('antivirus') || cat.includes('firewall')) {
    return {
      actor: 'security operations & endpoint engineer',
      telemetryTool: 'EDR quarantine logs, firewall packet drops, and signed process hashes',
      escalationLayer: 'false-positive behavioral heuristics, certificate inspection, or rule ordering',
      antiPattern: 'disabling firewall or EDR protection globally instead of scoping a hash-verified exception',
    };
  }
  if (cat.includes('helpdesk') || cat.includes('ticketing') || cat.includes('remote desktop')) {
    return {
      actor: 'senior service desk engineer',
      telemetryTool: 'ITSM escalation artifacts, session event logs, and access-control audits',
      escalationLayer: 'RBAC workflow state, session broker handshakes, or SLA pause triggers',
      antiPattern: 'escalating tickets with missing hostnames, timestamps, or error details ("ping-pong triage")',
    };
  }
  return {
    actor: 'desktop support engineer',
    telemetryTool: 'Windows Event Viewer, Task Manager/Resource Monitor, and servicing logs',
    escalationLayer: 'protected OS components, user profile permissions, or background services',
    antiPattern: 'reimaging a user workstation prematurely before inspecting event logs and running safe repairs',
  };
}

export function generateRealWorldExample(issue: ITIssue): string {
  const profile = getDomainProfile(issue.category);
  const firstSymptom = (issue.symptoms[0] || issue.shortDescription).replace(/\.$/, '');
  const primaryCause = (issue.possibleCauses[0] || issue.category).replace(/\.$/, '');
  const cmd1 = issue.commands[0];
  const cmdText = cmd1 ? `\`${cmd1.command.split('\n')[0]}\` (${cmd1.note || cmd1.shell})` : profile.telemetryTool;
  const stepOne = (issue.solutionSteps[0] || '').replace(/\.$/, '');
  const codeText = issue.errorCode ? ` alongside ${issue.errorCode}` : '';

  return `Field Escalation (${issue.id} · ${issue.category}): A ${profile.actor} receives an incident for "${issue.title}"${codeText} after a user/monitor reports "${firstSymptom}". Reviewing ${profile.telemetryTool} points to ${primaryCause}. Rather than ${profile.antiPattern}, the technician starts with "${stepOne}", inspects live state via ${cmdText}, and confirms remediation once ${issue.expectedResult.replace(/\.$/, '')}.`;
}

export function generateCommonMistakes(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const primaryCmd = issue.commands[0];
  const shellName = primaryCmd?.shell || 'administrative CLI';
  const cmdLabel = primaryCmd?.command?.split('\n')[0] || issue.category;
  const safetyNote = issue.safetyWarning
    ? issue.safetyWarning.replace(/\.$/, '')
    : (issue.preventionTips[0] || `Document baseline ${issue.category} configuration before editing`).replace(/\.$/, '');

  return [
    `Defaulting to destructive workarounds—such as ${profile.antiPattern}—before verifying symptoms against ${profile.telemetryTool}.`,
    `Executing \`${cmdLabel}\` in the wrong context (such as missing ${shellName} elevation or targeting the wrong host/scope) and misreading clean exit output.`,
    `Closing the ticket immediately after a temporary symptom clears without addressing ${profile.escalationLayer} (${safetyNote}).`,
  ];
}

export function generateConclusionSummary(issue: ITIssue): string {
  const profile = getDomainProfile(issue.category);
  const primaryCause = (issue.possibleCauses[0] || issue.category).replace(/\.$/, '');
  const primaryCmd = issue.commands[0]?.command?.split('\n')[0];
  const cmdClause = primaryCmd ? ` using \`${primaryCmd}\`` : '';

  return `Resolving "${issue.title}" (${issue.difficulty}, est. ${issue.estimatedTime}) centers on isolating ${profile.escalationLayer}—most commonly ${primaryCause}—validating telemetry${cmdClause}, and confirming "${issue.expectedResult.replace(/\.$/, '')}" before closure.`;
}

export function generateRunbookFAQs(issue: ITIssue): { question: string; answer: string }[] {
  const profile = getDomainProfile(issue.category);
  const codeSuffix = issue.errorCode ? ` (${issue.errorCode})` : '';
  const cmd1 = issue.commands[0];
  const cmdStr = cmd1 ? `${cmd1.shell}: \`${cmd1.command.split('\n')[0]}\`` : profile.telemetryTool;
  const preventionCombined = issue.preventionTips.slice(0, 2).join('; ').replace(/\.$/, '');

  return [
    {
      question: `How do you troubleshoot "${issue.title}"${codeSuffix} without losing data?`,
      answer: `Begin with non-destructive triage: ${(issue.solutionSteps[0] || 'inspect service health').replace(/\.$/, '')}. Capture baseline output using ${cmdStr} before making configuration edits, and confirm: ${issue.expectedResult}`,
    },
    {
      question: `What are the top root causes behind "${issue.title}" in ${issue.category}?`,
      answer: `Primary root causes verified in production tickets include: ${issue.possibleCauses.slice(0, 3).join('; ')}. Checking ${profile.telemetryTool} helps pinpoint the active failure layer quickly.`,
    },
    {
      question: `What diagnostic command helps verify "${issue.title}"?`,
      answer: cmd1
        ? `Run \`${cmd1.command.split('\n')[0]}\` in ${cmd1.shell} (${cmd1.note || `inspect ${issue.category} status`}). ${issue.safetyWarning ? `Caution: ${issue.safetyWarning}` : `Estimated fix time for this ${issue.difficulty.toLowerCase()} runbook is ${issue.estimatedTime}.`}`
        : `Use ${profile.telemetryTool} to inspect ${profile.escalationLayer}. Estimated fix time is ${issue.estimatedTime}.`,
    },
    {
      question: `How can IT teams prevent "${issue.title}" from coming back?`,
      answer: `Operational safeguards: ${preventionCombined || `standardize ${issue.category} baselines and audit recent changes`}. Avoid ${profile.antiPattern}.`,
    },
  ];
}

export function generateVerificationProcedure(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const cmd1 = issue.commands[0]?.command?.split('\n')[0];
  const cmd2 = issue.commands[1]?.command?.split('\n')[0];
  const primarySymptom = (issue.symptoms[0] || issue.shortDescription).replace(/\.$/, '');
  const keywordHint = issue.keywords.slice(0, 2).join(', ');

  return [
    `Primary Outcome Check: Confirm ${issue.expectedResult.replace(/\.$/, '')}.`,
    cmd2
      ? `Re-run secondary validation (\`${cmd2}\`) and confirm "${primarySymptom}" no longer reproduces.`
      : `Re-test the original failing workflow ("${primarySymptom}") from the affected endpoint or session.`,
    `Telemetry & Log Audit: Verify via ${profile.telemetryTool} that no recurring alerts for ${keywordHint || issue.category} appear after remediation.`,
    cmd1
      ? `Change Record: Attach cleaned output from \`${cmd1}\` and root cause ("${(issue.possibleCauses[0] || issue.category).replace(/\.$/, '')}") to the ticket.`
      : `Change Record: Document confirmed root cause and applied remediation steps in the ITSM ticket before resolution.`,
  ];
}

export function generateAdvancedDiagnostics(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const cmd1 = issue.commands[0];
  const cmd2 = issue.commands[1];
  const cause2 = (issue.possibleCauses[1] || issue.possibleCauses[0] || issue.category).replace(/\.$/, '');

  return [
    cmd1
      ? `Baseline Capture (${cmd1.shell}): Execute \`${cmd1.command.split('\n')[0]}\` (${cmd1.note || 'inspect live health'}) before changing settings.`
      : `Baseline Capture: Audit ${profile.telemetryTool} across affected endpoints and compare against a known-good system.`,
    cmd2
      ? `Secondary Probe (${cmd2.shell}): Run \`${cmd2.command.split('\n')[0]}\` (${cmd2.note || 'verify remediation target'}) to rule out ${cause2}.`
      : `Isolate Secondary Layer: Rule out ${cause2} by checking ${profile.escalationLayer} on an unaffected peer host.`,
    issue.safetyWarning
      ? `Safety Guardrail: ${issue.safetyWarning}`
      : `Blast-Radius Check: Confirm whether "${issue.title}" affects a single workstation/user or shares ${profile.escalationLayer} across the site.`,
  ];
}

export function enrichRunbookSEO(issue: ITIssue): EnrichedSEOData {
  const searchIntentTitle = formatSearchIntentTitle(issue);
  const primaryH1 = formatPrimaryH1(issue);
  const metaDescription = buildRunbookMetaDescription(issue);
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
