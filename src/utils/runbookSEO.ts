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
  quickAnswerSnippet: string;
  safetyGuidance: string;
  troubleshootingAlternatives: string[];
  realWorldExample: string;
  commonMistakes: string[];
  conclusionSummary: string;
  faqs: { question: string; answer: string }[];
  verificationProcedure: string[];
  advancedDiagnostics: string[];
  officialReferences: { name: string; url: string; note: string }[];
}

const DANGLING_STOPWORDS = new Set([
  'and', 'or', 'to', 'with', 'for', 'of', 'in', 'on', 'at', 'by', 'from',
  'the', 'a', 'an', 'due', 'when', 'after', 'before', 'via', 'into',
  'instead', 'as', 'is', 'are', 'that', 'than', 'without', 'through',
  'remote', 'right-click',
]);

export function stripPlainTextFormatting(text: string): string {
  return text.replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

export function trimAtWordBoundary(text: string, maxLen: number): string {
  const normalized = stripPlainTextFormatting(text);
  if (normalized.length <= maxLen) return normalized;
  const sliced = normalized.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  let cut = lastSpace > Math.floor(maxLen * 0.5) ? sliced.slice(0, lastSpace) : sliced;

  // Remove dangling unclosed parenthetical fragment if cut mid-parenthesis
  const lastOpenParen = cut.lastIndexOf('(');
  const lastCloseParen = cut.lastIndexOf(')');
  if (lastOpenParen > lastCloseParen && lastOpenParen > Math.floor(maxLen * 0.4)) {
    cut = cut.slice(0, lastOpenParen);
  }

  cut = cut.replace(/[,:;.\-–—(\/&+\s]+$/g, '').trim();

  // Strip trailing prepositions/conjunctions/articles so shortened titles & descriptions read completely
  let words = cut.split(/\s+/);
  while (words.length > 4) {
    const tail = words[words.length - 1].replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();
    if (DANGLING_STOPWORDS.has(tail)) {
      words.pop();
    } else {
      break;
    }
  }
  return words.join(' ').replace(/[,:;.\-–—(\/&+\s]+$/g, '').trim();
}

export function formatPrimaryH1(issue: ITIssue): string {
  const cleanTitle = stripPlainTextFormatting(issue.title);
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
 * Generates an SEO-ready title (<= 59 chars before " | IT SUPPORT" suffix)
 * so full <title> stays concise (~72 chars max) while retaining error codes & complete phrasing.
 */
export function formatSearchIntentTitle(issue: ITIssue): string {
  const cleanTitle = stripPlainTextFormatting(issue.title);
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

  if (compactFix.length <= 59) {
    return compactFix;
  }

  // Keep error code intact if present, trim title body cleanly at word boundary without trailing stopwords
  if (errorCodePart && errorCodePart.length <= 22) {
    const budget = Math.max(28, 59 - errorCodePart.length - 4);
    const shortBody = trimAtWordBoundary(cleanTitle, budget);
    return `Fix ${shortBody}${errorCodePart}`;
  }

  return trimAtWordBoundary(compactFix, 59);
}

export function buildRunbookMetaDescription(issue: ITIssue): string {
  const baseDesc = stripPlainTextFormatting(issue.shortDescription).replace(/\.$/, '');
  const primaryCmd = stripPlainTextFormatting(issue.commands[0]?.command?.split('\n')[0] || '');
  const suffixWithCmd = primaryCmd
    ? ` Fix ${issue.category} via ${primaryCmd} with root causes & checks.`
    : ` Step-by-step ${issue.category} fix, commands & root causes.`;
  const shortSuffix = ` Step-by-step ${issue.category} fix, commands & root causes.`;
  const minimalSuffix = ` Fix steps, commands & root causes.`;

  const htmlEscapedLen = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').length;

  const candidates = [
    `${baseDesc}.${suffixWithCmd}`,
    `${baseDesc}.${shortSuffix}`,
    `${baseDesc}.${minimalSuffix}`,
  ];

  for (const candidate of candidates) {
    if (candidate.length >= 115 && candidate.length <= 158 && htmlEscapedLen(candidate) <= 160) {
      return candidate;
    }
  }

  const chosenSuffix =
    baseDesc.length + minimalSuffix.length + 1 <= 156 ? minimalSuffix : shortSuffix;
  const maxBaseLen = Math.max(58, 154 - chosenSuffix.length - 1);
  const trimmedBase = trimAtWordBoundary(baseDesc, maxBaseLen);
  let assembled = `${trimmedBase}.${chosenSuffix}`;

  if (htmlEscapedLen(assembled) > 160) {
    const tighterBase = trimAtWordBoundary(baseDesc, Math.max(50, 148 - minimalSuffix.length - 1));
    assembled = `${tighterBase}.${minimalSuffix}`;
  }

  if (assembled.length >= 105 && assembled.length <= 160) {
    return assembled;
  }

  return `${assembled} (${issue.difficulty})`;
}

export function buildOfficialReferences(
  category: string,
  issue?: ITIssue
): { name: string; url: string; note: string }[] {
  const cat = category.toLowerCase();
  const context = issue
    ? `${issue.title} ${issue.errorCode || ''} ${issue.keywords.join(' ')}`.toLowerCase()
    : '';

  if (cat.includes('azure') || cat.includes('cloud')) {
    if (context.includes('nsg') || context.includes('vnet') || context.includes('peering') || context.includes('private endpoint')) {
      return [
        {
          name: 'Microsoft Learn: Azure Virtual Network Troubleshooting',
          url: 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-network-troubleshoot-connectivity',
          note: 'Official effective routes, NSG flow diagnostics, and peering validation steps.',
        },
        {
          name: 'Microsoft Learn: Azure Private Link & DNS Integration',
          url: 'https://learn.microsoft.com/en-us/azure/private-link/private-endpoint-dns',
          note: 'Private Endpoint DNS zones and split-horizon hybrid cloud resolution architecture.',
        },
      ];
    }
    return [
      {
        name: 'Microsoft Learn: Azure Architecture & Troubleshooting',
        url: 'https://learn.microsoft.com/en-us/azure/architecture/',
        note: 'Official Microsoft cloud architecture, identity, and diagnostic runbooks.',
      },
      {
        name: 'Azure Status & Service Health',
        url: 'https://azure.status.microsoft/status',
        note: 'Global Azure infrastructure status and active service incident tracking.',
      },
    ];
  }

  if (cat.includes('active directory') || cat.includes('group policy')) {
    if (cat.includes('group policy') || context.includes('gpo') || context.includes('gpresult')) {
      return [
        {
          name: 'Microsoft Learn: Group Policy Overview & Processing',
          url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-policy/group-policy-overview',
          note: 'Authoritative GPO LSDOU precedence, security filtering, and WMI scope documentation.',
        },
        {
          name: 'Microsoft Learn: gpresult Command Reference',
          url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/gpresult',
          note: 'Official syntax for inspecting Resultant Set of Policy (RSoP) HTML reports.',
        },
      ];
    }
    return [
      {
        name: 'Microsoft Learn: Active Directory Domain Services',
        url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/active-directory-domain-services',
        note: 'Domain Controller health, AD replication, Kerberos, and FSMO documentation.',
      },
      {
        name: 'Microsoft Learn: AD Replication & DCDiag Reference',
        url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/dcdiag',
        note: 'Official dcdiag tests for DNS, NetLogon, SysVol, and Domain Controller trust channels.',
      },
    ];
  }

  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    if (context.includes('entra') || context.includes('mfa') || context.includes('dsregcmd') || context.includes('sso')) {
      return [
        {
          name: 'Microsoft Learn: Hybrid Identity & dsregcmd Reference',
          url: 'https://learn.microsoft.com/en-us/entra/identity/devices/troubleshoot-device-dsregcmd',
          note: 'Official guide to interpreting dsregcmd /status, PRT tokens, and device join health.',
        },
        {
          name: 'Microsoft 365 Admin Center Documentation',
          url: 'https://learn.microsoft.com/en-us/microsoft-365/admin/',
          note: 'Exchange Online mail flow, Conditional Access, and tenant troubleshooting.',
        },
      ];
    }
    return [
      {
        name: 'Microsoft Learn: Exchange Online & Mail Flow Diagnostics',
        url: 'https://learn.microsoft.com/en-us/exchange/monitoring/mail-flow-reports/mail-flow-reports',
        note: 'Message trace, SPF/DKIM/DMARC records, and Outlook client connectivity guides.',
      },
      {
        name: 'Microsoft Support: Classic & New Outlook Troubleshooting',
        url: 'https://support.microsoft.com/outlook',
        note: 'Official OST/PST cache repair, Autodiscover, and authentication fixes.',
      },
    ];
  }

  if (cat.includes('dns') || cat.includes('dhcp')) {
    if (context.includes('dhcp') || context.includes('scope') || context.includes('failover') || context.includes('relay')) {
      return [
        {
          name: 'Microsoft Learn: DHCP Server & Failover Reference',
          url: 'https://learn.microsoft.com/en-us/windows-server/networking/technologies/dhcp/dhcp-top',
          note: 'Official Windows DHCP scopes, relay agents, MCLT failover, and scope reconciliation.',
        },
        {
          name: 'RFC 2131: Dynamic Host Configuration Protocol',
          url: 'https://www.rfc-editor.org/rfc/rfc2131',
          note: 'Core IETF DORA discovery, lease renewal, and DHCP option standards.',
        },
      ];
    }
    return [
      {
        name: 'Microsoft Learn: DNS Server Troubleshooting & Aging',
        url: 'https://learn.microsoft.com/en-us/windows-server/networking/dns/dns-top',
        note: 'Authoritative AD-integrated DNS forwarders, pinpoint zones, scavenging, and DNSSEC.',
      },
      {
        name: 'IANA Root Zone & DNS Standards',
        url: 'https://www.iana.org/domains/root',
        note: 'Authoritative root hints, TLD delegation, and DNSSEC trust anchor specifications.',
      },
    ];
  }

  if (cat.includes('network') || cat.includes('wifi') || cat.includes('vpn')) {
    if (context.includes('wifi') || context.includes('wlan') || context.includes('wpa') || context.includes('dfs')) {
      return [
        {
          name: 'Microsoft Learn: Netsh WLAN & Wireless Troubleshooting',
          url: 'https://learn.microsoft.com/en-us/windows-server/networking/technologies/netsh/netsh-wlan',
          note: 'Official Windows wireless profile management, BSSID inspection, and driver trace tools.',
        },
        {
          name: 'Cisco Enterprise Wireless LAN Design & Roaming Guide',
          url: 'https://www.cisco.com/c/en/us/support/wireless/index.html',
          note: 'RF channel width, 802.11k/v roaming, DFS channels, and WPA3 transition best practices.',
        },
      ];
    }
    return [
      {
        name: 'Microsoft Learn: TCP/IP & PowerShell NetTCPIP Reference',
        url: 'https://learn.microsoft.com/en-us/powershell/module/nettcpip/',
        note: 'Official Test-NetConnection, Get-NetAdapter, and routing table diagnostics.',
      },
      {
        name: 'Cisco Enterprise Routing & Switching Documentation',
        url: 'https://www.cisco.com/c/en/us/support/index.html',
        note: 'VLAN switching, Spanning Tree BPDU Guard, MTU clamping, and PoE standards.',
      },
    ];
  }

  if (cat.includes('linux')) {
    if (context.includes('systemd') || context.includes('journalctl') || context.includes('selinux')) {
      return [
        {
          name: 'Red Hat Enterprise Linux: Systemd & SELinux Guides',
          url: 'https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/',
          note: 'Authoritative systemd unit management, journalctl querying, and SELinux policy booleans.',
        },
        {
          name: 'systemd.service Manual (freedesktop.org)',
          url: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html',
          note: 'Official service unit definitions, exit codes, and socket activation reference.',
        },
      ];
    }
    return [
      {
        name: 'Ubuntu Server Documentation',
        url: 'https://ubuntu.com/server/docs',
        note: 'Official Ubuntu storage, Netplan networking, filesystem mounts, and package management.',
      },
      {
        name: 'Red Hat Enterprise Linux Documentation',
        url: 'https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/',
        note: 'Enterprise LVM, fstab, kernel tuning, and firewalld operational documentation.',
      },
    ];
  }

  if (cat.includes('server') || cat.includes('storage') || cat.includes('backup') || cat.includes('virtualization')) {
    return [
      {
        name: 'Microsoft Learn: Windows Server Storage, VSS & Hyper-V',
        url: 'https://learn.microsoft.com/en-us/windows-server/',
        note: 'Failover Clustering, VSS Writer health, Storage Spaces, and Hyper-V guides.',
      },
      {
        name: 'Broadcom VMware vSphere Documentation',
        url: 'https://techdocs.broadcom.com/us/en/vmware-cis/vsphere.html',
        note: 'Official ESXi virtualization, snapshot consolidation, and storage multipathing docs.',
      },
    ];
  }

  if (context.includes('bitlocker') || context.includes('tpm')) {
    return [
      {
        name: 'Microsoft Learn: BitLocker Overview & Recovery Troubleshooting',
        url: 'https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/',
        note: 'Official TPM PCR sealing behavior, manage-bde commands, and Entra/AD key recovery.',
      },
      {
        name: 'Microsoft Support: Find Your BitLocker Recovery Key',
        url: 'https://support.microsoft.com/windows/finding-your-bitlocker-recovery-key-in-windows-6b71ad27-0b89-ea08-f143-056f5ab347d6',
        note: 'End-user and enterprise guidance for locating 48-digit BitLocker recovery keys.',
      },
    ];
  }

  if (context.includes('update') || context.includes('0x800') || context.includes('dism') || context.includes('sfc')) {
    return [
      {
        name: 'Microsoft Learn: Troubleshoot Windows Update Errors',
        url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-client/installing-updates-features-roles/common-windows-update-errors',
        note: 'Official reference for 0x80070005, 0x800f0922, SoftwareDistribution reset, and servicing logs.',
      },
      {
        name: 'Microsoft Learn: Repair a Windows Image (DISM & SFC)',
        url: 'https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/repair-a-windows-image',
        note: 'Official execution order and flags for DISM /RestoreHealth and sfc /scannow.',
      },
    ];
  }

  return [
    {
      name: 'Microsoft Learn: Windows Client Troubleshooting',
      url: 'https://learn.microsoft.com/en-us/troubleshoot/windows-client/',
      note: 'Official Windows 10 & 11 boot, shell, activation, driver, and storage troubleshooting guides.',
    },
    {
      name: 'Microsoft Support: Windows Help & Learning',
      url: 'https://support.microsoft.com/windows',
      note: 'Verified Windows client servicing, security, and recovery procedures.',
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
      antiPattern: 'unjoining domain hosts or deleting GPOs before checking LSDOU precedence',
    };
  }
  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    return {
      actor: 'M365 messaging administrator',
      telemetryTool: 'Message Trace, Entra sign-in logs, and dsregcmd /status',
      escalationLayer: 'Conditional Access tokens, Exchange transport rules, or OST cache sync',
      antiPattern: 'rebuilding Outlook profiles blindly before inspecting sign-in or mail trace logs',
    };
  }
  if (cat.includes('dns') || cat.includes('dhcp')) {
    return {
      actor: 'network infrastructure engineer',
      telemetryTool: 'ipconfig/dig/nslookup output and DHCP lease statistics',
      escalationLayer: 'UDP/TCP port 53 forwarding, DHCP scope health, or VLAN relays',
      antiPattern: 'hardcoding public DNS 8.8.8.8 on domain-joined adapters instead of fixing internal resolvers',
    };
  }
  if (cat.includes('network') || cat.includes('wifi') || cat.includes('vpn')) {
    return {
      actor: 'network support engineer',
      telemetryTool: 'link speed negotiation, gateway latency, and Test-NetConnection socket traces',
      escalationLayer: 'Layer 1 cabling/RF channels, VLAN tagging, or tunnel MTU clamping',
      antiPattern: 'relying solely on ICMP ping results while ignoring asymmetric drops or MTU fragmentation',
    };
  }
  if (cat.includes('azure') || cat.includes('cloud')) {
    return {
      actor: 'cloud platform engineer',
      telemetryTool: 'Azure Network Watcher effective routes, NSG rules, and RBAC assignments',
      escalationLayer: 'VNet peering transitivity, Private Link DNS zones, or control/data-plane RBAC',
      antiPattern: 'assigning static IPs inside the Azure guest OS instead of on the Azure virtual NIC',
    };
  }
  if (cat.includes('printer') || cat.includes('hardware')) {
    return {
      actor: 'desktop hardware technician',
      telemetryTool: 'Device Manager status codes, SMART counters, and print spooler queues',
      escalationLayer: 'driver compatibility, port monitor settings, or physical power/PCIe rails',
      antiPattern: 'swapping hardware prematurely before clearing hung queues and testing OEM drivers',
    };
  }
  if (cat.includes('server') || cat.includes('storage') || cat.includes('backup') || cat.includes('virtualization')) {
    return {
      actor: 'systems administrator',
      telemetryTool: 'Server Manager alerts, VSS writer state, and hypervisor/RAID metrics',
      escalationLayer: 'VSS snapshot writers, storage queue latency, or cluster quorum votes',
      antiPattern: 'rebooting production hosts or pruning snapshot chains before inspecting writer health',
    };
  }
  if (cat.includes('cybersecurity') || cat.includes('antivirus') || cat.includes('firewall')) {
    return {
      actor: 'security operations engineer',
      telemetryTool: 'EDR quarantine logs, firewall packet drops, and signed process hashes',
      escalationLayer: 'behavioral heuristics, TLS inspection, or rule ordering',
      antiPattern: 'disabling firewall or EDR protection globally instead of scoping verified exceptions',
    };
  }
  if (cat.includes('helpdesk') || cat.includes('ticketing') || cat.includes('remote desktop')) {
    return {
      actor: 'senior service desk engineer',
      telemetryTool: 'ticket reproduction steps, session event logs, and access audits',
      escalationLayer: 'RBAC workflow state, session broker handshakes, or SLA triggers',
      antiPattern: 'escalating tickets without hostnames, timestamps, or error codes',
    };
  }
  return {
    actor: 'desktop support engineer',
    telemetryTool: 'Event Viewer, Task Manager/Resource Monitor, and servicing logs',
    escalationLayer: 'protected OS components, user profile state, or background services',
    antiPattern: 'reimaging a workstation before checking event logs and running safe repairs',
  };
}

export function generateRealWorldExample(issue: ITIssue): string {
  const profile = getDomainProfile(issue.category);
  const firstSymptom = (issue.symptoms[0] || issue.shortDescription).replace(/\.$/, '');
  const primaryCause = (issue.possibleCauses[0] || issue.category).replace(/\.$/, '');
  const cmd1 = issue.commands[0];
  const cmdText = cmd1 ? `\`${cmd1.command.split('\n')[0]}\`` : profile.telemetryTool;
  const stepOne = (issue.solutionSteps[0] || '').replace(/\.$/, '');
  const codeText = issue.errorCode ? ` (${issue.errorCode})` : '';
  const expectedClean = issue.expectedResult.replace(/\.$/, '');

  return `Ticket Context (${issue.id}): When "${firstSymptom}" appears${codeText}, a ${profile.actor} avoids ${profile.antiPattern} and first checks ${cmdText} to isolate ${primaryCause}. Applying "${stepOne}" and confirming ${expectedClean} closes the incident cleanly.`;
}

export function generateCommonMistakes(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const primaryCmd = issue.commands[0];
  const shellName = primaryCmd?.shell || 'elevated CLI';
  const primaryCause = (issue.possibleCauses[0] || profile.escalationLayer).replace(/\.$/, '');
  const safetyNote = issue.safetyWarning
    ? issue.safetyWarning.replace(/\.$/, '')
    : (issue.preventionTips[0] || `Verify ${issue.category} baseline before editing`).replace(/\.$/, '');

  return [
    `Jumping straight to ${profile.antiPattern} instead of checking ${profile.telemetryTool} to confirm ${primaryCause}.`,
    `Executing commands in a standard session without required ${shellName} permissions or backup verification.`,
    `Closing the ticket after a temporary restart while ignoring ${profile.escalationLayer} (${safetyNote}).`,
  ];
}

export function generateConclusionSummary(issue: ITIssue): string {
  const primaryCause = (issue.possibleCauses[0] || issue.category).replace(/\.$/, '');
  const primaryCmd = issue.commands[0]?.command?.split('\n')[0];
  const cmdClause = primaryCmd ? ` using \`${primaryCmd}\`` : '';

  return `Fixing "${issue.title}" (${issue.difficulty}, ~${issue.estimatedTime}) focuses on confirming ${primaryCause}${cmdClause}, executing non-destructive steps first, and verifying: ${issue.expectedResult.replace(/\.$/, '')}.`;
}

export function generateRunbookFAQs(issue: ITIssue): { question: string; answer: string }[] {
  const profile = getDomainProfile(issue.category);
  const codeSuffix = issue.errorCode ? ` (${issue.errorCode})` : '';
  const cmd1 = issue.commands[0];
  const cmdStr = cmd1 ? `${cmd1.shell}: \`${cmd1.command.split('\n')[0]}\`` : profile.telemetryTool;
  const preventionCombined = issue.preventionTips.slice(0, 2).join('; ').replace(/\.$/, '');

  return [
    {
      question: `How do you troubleshoot "${issue.title}"${codeSuffix} safely?`,
      answer: `Start with read-only triage: ${(issue.solutionSteps[0] || 'check service and log status').replace(/\.$/, '')}. Capture baseline telemetry via ${cmdStr} before applying system edits, and verify: ${issue.expectedResult}`,
    },
    {
      question: `What commonly causes "${issue.title}" in ${issue.category}?`,
      answer: `Frequent root causes include: ${issue.possibleCauses.slice(0, 3).join('; ')}. Reviewing ${profile.telemetryTool} isolates which layer is failing.`,
    },
    {
      question: `Which command helps diagnose "${issue.title}" first?`,
      answer: cmd1
        ? `Run \`${cmd1.command.split('\n')[0]}\` in ${cmd1.shell} (${cmd1.note || `inspect ${issue.category} health`}). ${issue.safetyWarning ? `Caution: ${issue.safetyWarning}` : `Estimated fix time is ${issue.estimatedTime}.`}`
        : `Inspect ${profile.telemetryTool} targeting ${profile.escalationLayer}. Estimated fix time is ${issue.estimatedTime}.`,
    },
    {
      question: `How can teams prevent "${issue.title}" from recurring?`,
      answer: `${preventionCombined || `Audit ${issue.category} baselines after updates`}. Avoid ${profile.antiPattern}.`,
    },
  ];
}

export function generateVerificationProcedure(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const cmd1 = issue.commands[0]?.command?.split('\n')[0];
  const cmd2 = issue.commands[1]?.command?.split('\n')[0];
  const primarySymptom = (issue.symptoms[0] || issue.shortDescription).replace(/\.$/, '');
  const primaryCause = (issue.possibleCauses[0] || issue.category).replace(/\.$/, '');

  return [
    `Target Outcome: Verify ${issue.expectedResult.replace(/\.$/, '')}.`,
    cmd2
      ? `Follow-Up Verification: Re-run \`${cmd2}\` and confirm "${primarySymptom}" no longer occurs.`
      : `Reproduction Retest: Repeat the failing workflow ("${primarySymptom}") inside the affected user or system context.`,
    `Log Cleanliness: Check ${profile.telemetryTool} to ensure no repeat warnings remain tied to ${primaryCause}${cmd1 ? ` (validated with \`${cmd1}\`)` : ''}.`,
  ];
}

export function generateAdvancedDiagnostics(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const cmd1 = issue.commands[0];
  const cmd2 = issue.commands[1];
  const cause2 = (issue.possibleCauses[1] || issue.possibleCauses[0] || issue.category).replace(/\.$/, '');

  return [
    cmd1
      ? `Baseline Check (${cmd1.shell}): Run \`${cmd1.command.split('\n')[0]}\` (${cmd1.note || 'capture initial state'}) before altering configuration.`
      : `Baseline Check: Inspect ${profile.telemetryTool} and compare against an unaffected peer host.`,
    cmd2
      ? `Secondary Isolation (${cmd2.shell}): Validate \`${cmd2.command.split('\n')[0]}\` to rule out ${cause2}.`
      : `Secondary Isolation: Rule out ${cause2} across ${profile.escalationLayer}.`,
    issue.safetyWarning
      ? `Operational Guardrail: ${issue.safetyWarning}`
      : `Scope Verification: Confirm whether "${issue.title}" is isolated to one host or impacts multiple devices sharing ${profile.escalationLayer}.`,
  ];
}

export function generateQuickAnswerSnippet(issue: ITIssue): string {
  const stepOne = stripPlainTextFormatting(issue.solutionSteps[0] || '').replace(/\.$/, '');
  const primaryCmd = stripPlainTextFormatting(issue.commands[0]?.command?.split('\n')[0] || '');
  const primaryCause = stripPlainTextFormatting(issue.possibleCauses[0] || issue.category).replace(/\.$/, '');
  const expected = stripPlainTextFormatting(issue.expectedResult).replace(/\.$/, '');
  const cmdPart = primaryCmd ? ` Run \`${primaryCmd}\` first to confirm baseline state.` : '';
  const composed = `To resolve ${stripPlainTextFormatting(issue.title)}, first ${stepOne.charAt(0).toLowerCase()}${stepOne.slice(1)}.${cmdPart} This addresses ${primaryCause} and verifies ${expected}.`;
  return trimAtWordBoundary(composed, 320);
}

export function generateSafetyGuidance(issue: ITIssue): string {
  if (issue.safetyWarning && issue.safetyWarning.trim().length > 0) {
    return issue.safetyWarning.trim();
  }
  const profile = getDomainProfile(issue.category);
  const cmdShell = issue.commands[0]?.shell || 'administrative CLI';
  return `Start with read-only checks (${profile.telemetryTool}) before altering system files, policies, or ${cmdShell} state. Avoid ${profile.antiPattern}, and capture a restore point, backup, or baseline output before applying changes in production.`;
}

export function generateTroubleshootingAlternatives(issue: ITIssue): string[] {
  const profile = getDomainProfile(issue.category);
  const altCause = (issue.possibleCauses[1] || issue.possibleCauses[0] || profile.escalationLayer).replace(/\.$/, '');
  const altStep = (issue.solutionSteps[issue.solutionSteps.length - 1] || `Verify ${profile.escalationLayer}`).replace(/\.$/, '');
  const cat = issue.category.toLowerCase();
  const hubTip =
    cat.includes('network') || cat.includes('dns') || cat.includes('wifi') || cat.includes('vpn')
      ? 'Cross-check subnet masks, DHCP leases, and layer-by-layer reachability using the Network Troubleshooting Checklist (/tools) or Subnet Calculator (/networking-tools).'
      : cat.includes('linux')
      ? 'Compare unit logs against an unaffected peer host via journalctl -xe and verify disk/inode headroom (df -h && df -i) before service restarts.'
      : cat.includes('active directory') || cat.includes('group policy')
      ? 'Test authentication and policy inheritance from a known-good OU/workstation and confirm Domain Controller time sync (w32tm /query /status) before resetting computer accounts.'
      : 'Test in Clean Boot or an alternate local profile to isolate third-party driver, extension, or cached profile corruption before escalating to OS repair.';

  return [
    `Alternate Root Vector: If initial steps leave the error unresolved, inspect ${altCause} via ${profile.telemetryTool}.`,
    `Secondary Remediation Path: ${altStep} and re-verify in an elevated session or maintenance window.`,
    hubTip,
  ];
}

export function explainIssueCommand(
  cmd: { command: string; shell: string; note?: string },
  category: string
): string {
  const raw = cmd.command.trim().toLowerCase();
  const shellLower = cmd.shell.toLowerCase();
  const elevationNote =
    shellLower.includes('admin') || shellLower.includes('root') || shellLower.includes('sudo')
      ? 'Requires elevated/administrative privileges to inspect protected system state or apply changes.'
      : 'Safe to run in a standard terminal session to capture live diagnostic telemetry.';

  if (raw.startsWith('ipconfig') || raw.includes('get-netip')) {
    return `Inspects local IPv4/IPv6 leases, subnet mask, default gateway, and DNS server assignments (${elevationNote})`;
  }
  if (raw.startsWith('nslookup') || raw.startsWith('dig') || raw.includes('resolve-dnsname')) {
    return `Queries the active DNS resolver directly to verify record responses, TTL, and authoritative lookups (${elevationNote})`;
  }
  if (raw.startsWith('test-netconnection') || raw.startsWith('ping') || raw.startsWith('tracert') || raw.startsWith('traceroute')) {
    return `Measures network path reachability, round-trip latency, or TCP port handshake status across hops (${elevationNote})`;
  }
  if (raw.includes('sfc') || raw.includes('dism')) {
    return `Scans protected Windows OS image and system files against component store hashes to repair corruption (${elevationNote})`;
  }
  if (raw.includes('gpupdate') || raw.includes('gpresult') || raw.includes('dcdiag') || raw.includes('repadmin')) {
    return `Audits Active Directory replication, Domain Controller health, or Group Policy application order (${elevationNote})`;
  }
  if (raw.includes('journalctl') || raw.includes('systemctl')) {
    return `Reads Linux systemd unit status and structured service logs to pinpoint startup or crash exit codes (${elevationNote})`;
  }
  if (cmd.note) {
    return `${cmd.note.replace(/\.$/, '')}. ${elevationNote}`;
  }
  return `Diagnostic command for ${category}: verifies runtime configuration before making changes. ${elevationNote}`;
}

export interface CommandClassification {
  mode: 'Read-Only Diagnostic' | 'Verification / Test' | 'Configuration / Repair';
  privilege: 'Standard User' | 'Elevated (Admin / sudo)' | 'Portal / Config UI';
  isSafeReadOnly: boolean;
}

export function classifyIssueCommand(cmd: {
  command: string;
  shell: string;
  note?: string;
}): CommandClassification {
  const raw = cmd.command.trim();
  const lower = raw.toLowerCase();
  const noteLower = (cmd.note || '').toLowerCase();
  const shellLower = cmd.shell.toLowerCase();

  if (
    shellLower.includes('config') ||
    lower.startsWith('http') ||
    lower.includes('admin center') ||
    lower.includes('sharepoint gear') ||
    lower.includes('meeting triage rule')
  ) {
    return {
      mode: lower.includes('show ') ? 'Read-Only Diagnostic' : 'Configuration / Repair',
      privilege: 'Portal / Config UI',
      isSafeReadOnly: lower.includes('show '),
    };
  }

  const isModification =
    /\b(set-|new-|add-|remove-|stop-service|restart-service|stop-process|enable-|disable-|unlock-|restore-|repair-|move-ad|clear-|register-iscsi|ipconfig\s+\/(flushdns|release|renew)|netsh\s+.*(set|add|delete|reset)|reg\s+(add|delete)|bcdedit\s+\/(set|deletevalue)|chkdsk\s+.*\/[frx]|dism\s+.*\/restorehealth|sfc\s+\/scannow|chmod|chown|sed\s+-i|systemctl\s+(restart|start|stop|enable|disable|daemon-reload)|mount\s+-o\s+remount|dpkg\s+--configure|apt-get\s+install|format\s+|diskpart|vssadmin\s+resize|setspn\s+-[sd]|ntdsutil|slmgr(\.vbs)?\s+\/(ato|skms)|gpupdate|pnputil\s+\/(scan-devices|delete-driver)|net\s+localgroup|OneDrive\.exe["']?\s+\/reset|start\s+ms-settings)\b/i.test(
      raw
    );

  const isVerification =
    !isModification &&
    (/\b(test-netconnection|test-computersecurechannel|ping|tracert|traceroute|nslookup|dig|resolve-dnsname|curl|verify|confirm)\b/i.test(
      lower
    ) ||
      noteLower.includes('verify') ||
      noteLower.includes('confirm'));

  const isReadOnlyNote =
    noteLower.startsWith('read-only') ||
    /\b(get-|show\s|ipconfig\s*($|\/all|\/displaydns)|sc\s+query|net\s+share|dsregcmd\s+\/status|repadmin\s+\/(replsummary|showrepl)|dcdiag|gpresult|nltest|klist|netstat|whoami|blkid|df\s|free\s|vmstat|ps\s+aux|journalctl|dmesg|lsattr|mount\s+-a|bcdedit\s+\/enum|vssadmin\s+list|fsutil\s+(dirty\s+query|fsinfo)|setspn\s+-[xq]|netdom\s+query|slmgr(\.vbs)?\s+\/(dlv|xpr)|ospp\.vbs\s+\/dstatus|echo\s+%logonserver%)\b/i.test(
      lower
    );

  const mode: CommandClassification['mode'] = isModification
    ? 'Configuration / Repair'
    : isVerification && !noteLower.startsWith('read-only')
    ? 'Verification / Test'
    : isReadOnlyNote
    ? 'Read-Only Diagnostic'
    : 'Read-Only Diagnostic';

  const needsElevation =
    shellLower.includes('admin') ||
    shellLower.includes('root') ||
    shellLower.includes('sudo') ||
    /\b(sudo|mountvol|bcdedit|chkdsk|dism|sfc|vssadmin|ntdsutil|Stop-Service|Restart-Service|Set-Service|Set-AD|Move-AD|Restore-AD|Add-Computer|Set-Disk|Set-PhysicalDisk|Repair-VirtualDisk|Set-DhcpServer|Add-MailboxPermission|Set-Mailbox|systemctl|dpkg|apt-get|journalctl|dmesg|format\s+|net\s+localgroup|pnputil)\b/i.test(
      raw
    );

  return {
    mode,
    privilege: needsElevation ? 'Elevated (Admin / sudo)' : 'Standard User',
    isSafeReadOnly: mode !== 'Configuration / Repair',
  };
}

export function enrichRunbookSEO(issue: ITIssue): EnrichedSEOData {
  const searchIntentTitle = formatSearchIntentTitle(issue);
  const primaryH1 = formatPrimaryH1(issue);
  const metaDescription = buildRunbookMetaDescription(issue);
  const quickAnswerSnippet = generateQuickAnswerSnippet(issue);
  const safetyGuidance = generateSafetyGuidance(issue);
  const troubleshootingAlternatives = generateTroubleshootingAlternatives(issue);
  const realWorldExample = generateRealWorldExample(issue);
  const commonMistakes = generateCommonMistakes(issue);
  const conclusionSummary = generateConclusionSummary(issue);
  const faqs = generateRunbookFAQs(issue);
  const verificationProcedure = generateVerificationProcedure(issue);
  const advancedDiagnostics = generateAdvancedDiagnostics(issue);
  const officialReferences = buildOfficialReferences(issue.category, issue);

  return {
    searchIntentTitle,
    metaDescription,
    primaryH1,
    quickAnswerSnippet,
    safetyGuidance,
    troubleshootingAlternatives,
    realWorldExample,
    commonMistakes,
    conclusionSummary,
    faqs,
    verificationProcedure,
    advancedDiagnostics,
    officialReferences,
  };
}
