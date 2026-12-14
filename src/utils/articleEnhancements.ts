/**
 * IT SUPPORT - Article Enhancement Engine
 * Provides:
 * 1. Accurate word-count Estimated Reading Time (`X min read` + ISO `PTxM`)
 * 2. Automatic Internal Linking Engine across 325+ runbooks, 6 Career Roadmaps,
 *    7 Platform Guides, Beginner Lessons, and Interactive Tools
 * 3. Curated Related Troubleshooting Video Walkthroughs with timestamps & chapters
 */

import { ITIssue } from '../types';

export interface ReadingTimeMetrics {
  wordCount: number;
  minutes: number;
  label: string;
  isoDuration: string;
}

export interface AutoInternalLink {
  id: string;
  label: string;
  to: string;
  type: 'Career Roadmap' | 'Platform Guide' | 'Interactive Tool' | 'Beginner Lesson';
  reason: string;
}

export interface InlineLinkRule {
  term: string;
  pattern: RegExp;
  to: string;
  title: string;
}

export interface TroubleshootingVideoGuide {
  id: string;
  title: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  channelLabel: string;
  topicTag: string;
  summary: string;
  chapters: { timestamp: string; label: string }[];
  youtubeSearchUrl: string;
}

/**
 * Computes actual word count and estimated reading time (~165 technical wpm + CLI inspection allowance)
 */
export function calculateIssueReadingTime(issue: ITIssue): ReadingTimeMetrics {
  const sections = [
    issue.title,
    issue.shortDescription,
    ...issue.symptoms,
    ...issue.possibleCauses,
    ...issue.solutionSteps,
    ...issue.preventionTips,
    issue.expectedResult,
    issue.safetyWarning || '',
    ...issue.commands.map((c) => `${c.shell} ${c.command} ${c.note || ''}`),
  ];

  const wordCount = sections
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  // Technical troubleshooting runbooks include commands + checklist pauses (~155 WPM + 1 min command buffer)
  const minutes = Math.max(2, Math.min(12, Math.ceil(wordCount / 155) + 1));

  return {
    wordCount,
    minutes,
    label: `${minutes} min read`,
    isoDuration: `PT${minutes}M`,
  };
}

interface InternalLinkDictionaryEntry {
  id: string;
  keywords: string[];
  label: string;
  to: string;
  type: AutoInternalLink['type'];
  reason: string;
}

const INTERNAL_LINK_DICTIONARY: InternalLinkDictionaryEntry[] = [
  {
    id: 'link-win-roadmap',
    keywords: ['windows', 'bsod', 'sfc', 'dism', 'bitlocker', 'registry', 'uefi', 'update', '0x800'],
    label: 'Windows Support Roadmap',
    to: '/roadmap/windows-support',
    type: 'Career Roadmap',
    reason: 'Follow the structured Windows 10/11 diagnostic career path',
  },
  {
    id: 'link-net-roadmap',
    keywords: ['network', 'tcp', 'ip', 'dns', 'dhcp', 'wifi', 'router', 'gateway', 'vlan', 'ping', 'vpn', 'mtu'],
    label: 'Networking Roadmap',
    to: '/roadmap/networking',
    type: 'Career Roadmap',
    reason: 'Master OSI isolation, IPv4 CIDR math, DNS/DHCP & VPN tunnels',
  },
  {
    id: 'link-ad-roadmap',
    keywords: ['active directory', 'domain', 'kerberos', 'gpo', 'group policy', '4740', 'fsmo', 'dcdiag', 'ldap'],
    label: 'Active Directory Roadmap',
    to: '/roadmap/active-directory',
    type: 'Career Roadmap',
    reason: 'Deep-dive into Domain Controllers, GPO LSDOU & lockout forensics',
  },
  {
    id: 'link-linux-roadmap',
    keywords: ['linux', 'ubuntu', 'rhel', 'systemd', 'journalctl', 'chmod', 'ssh', 'selinux', 'lvm', 'fstab', 'inode'],
    label: 'Linux Roadmap',
    to: '/roadmap/linux',
    type: 'Career Roadmap',
    reason: 'Train production Ubuntu & RHEL administration step-by-step',
  },
  {
    id: 'link-helpdesk-roadmap',
    keywords: ['helpdesk', 'printer', 'spooler', 'outlook', 'slow', 'hardware', 'ram', 'ssd', 'usb'],
    label: 'Help Desk Engineer Roadmap',
    to: '/roadmap/help-desk-engineer',
    type: 'Career Roadmap',
    reason: 'Build end-to-end L1/L2 support troubleshooting speed',
  },
  {
    id: 'link-sysadmin-roadmap',
    keywords: ['server', 'backup', 'vss', 'hyper-v', 'vmware', 'azure', 'cluster', 'iis', 'sql', 'microsoft 365'],
    label: 'System Administrator Roadmap',
    to: '/roadmap/system-administrator',
    type: 'Career Roadmap',
    reason: 'Explore server infrastructure, 3-2-1-1-0 backups & Azure architecture',
  },
  {
    id: 'link-subnet-calc',
    keywords: ['ip', 'subnet', 'cidr', 'dns', 'dhcp', 'port', 'gateway', '192.168', '169.254', 'vlan'],
    label: 'IPv4 Subnet Calculator & Ports Lab',
    to: '/networking-tools',
    type: 'Interactive Tool',
    reason: 'Verify CIDR masks, host ranges & enterprise firewall ports instantly',
  },
  {
    id: 'link-cli-trainer',
    keywords: ['cmd', 'powershell', 'bash', 'ipconfig', 'netstat', 'nslookup', 'sfc', 'dism', 'ping', 'systemctl'],
    label: 'Interactive CLI Commands Trainer',
    to: '/commands',
    type: 'Interactive Tool',
    reason: 'Practice safe diagnostic terminal commands with simulated output',
  },
  {
    id: 'link-visual-lab',
    keywords: ['dns', 'dhcp', 'packet', 'router', 'wifi', 'vpn', 'boot', 'uefi', 'kerberos', 'email'],
    label: 'Visual IT Packet & Flow Lab',
    to: '/learning-lab',
    type: 'Interactive Tool',
    reason: 'Watch animated data packets & inject simulated network faults',
  },
  {
    id: 'link-m365-guide',
    keywords: ['outlook', 'microsoft 365', 'exchange', 'teams', 'onedrive', 'entra', 'spf', 'dkim', 'dmarc'],
    label: 'Microsoft 365 Playbook',
    to: '/microsoft-365-guide',
    type: 'Platform Guide',
    reason: 'Review Exchange mail flow, Entra ID SSO & Outlook recovery workflows',
  },
  {
    id: 'link-azure-guide',
    keywords: ['azure', 'vnet', 'nsg', 'cloud', 'private endpoint', 'entra'],
    label: 'Azure & Cloud Guide',
    to: '/azure-cloud-guide',
    type: 'Platform Guide',
    reason: 'Verify Azure virtual networking, RBAC roles & hybrid cloud sync',
  },
  {
    id: 'link-beginner-dns',
    keywords: ['dns', 'domain name', 'nslookup'],
    label: 'Lesson: What is DNS? (Plain English)',
    to: '/beginners?lesson=what-is-dns',
    type: 'Beginner Lesson',
    reason: 'Understand how domain names translate into IP addresses from scratch',
  },
  {
    id: 'link-beginner-ip',
    keywords: ['ip address', 'dhcp', '169.254', 'apipa'],
    label: 'Lesson: What is an IP Address & DHCP?',
    to: '/beginners?lesson=what-is-an-ip-address',
    type: 'Beginner Lesson',
    reason: 'Learn how routers and DHCP servers assign device addresses',
  },
  {
    id: 'link-adv-lab-dns',
    keywords: ['dns', 'nxdomain', 'nslookup', 'split-horizon'],
    label: 'Interactive Lab: DNS Resolution Diagnostics',
    to: '/simulator?mode=labs&lab=dns-resolution',
    type: 'Interactive Tool',
    reason: 'Diagnose DNS cache, split-DNS & forwarder outages step-by-step',
  },
  {
    id: 'link-adv-lab-ad',
    keywords: ['active directory', '4740', 'lockout', 'trust', 'kerberos', 'domain'],
    label: 'Interactive Lab: AD Lockout & Domain Trust',
    to: '/simulator?mode=labs&lab=active-directory-account',
    type: 'Interactive Tool',
    reason: 'Trace Event ID 4740 callers and secure channels in a browser lab',
  },
  {
    id: 'link-adv-lab-linux',
    keywords: ['linux', 'systemd', 'journalctl', 'chmod', 'ssh', 'fstab'],
    label: 'Interactive Lab: Linux CLI & Systemd Rescue',
    to: '/simulator?mode=labs&lab=linux-command-line',
    type: 'Interactive Tool',
    reason: 'Troubleshoot daemon failures, disk full & SSH keys hands-on',
  },
  {
    id: 'link-job-prep-helpdesk',
    keywords: ['helpdesk', 'printer', 'windows', 'outlook', 'vpn', 'active directory'],
    label: 'Job Preparation Center: IT Interview Practice',
    to: '/job-preparation',
    type: 'Platform Guide',
    reason: 'Convert this troubleshooting workflow into strong interview answers',
  },
];

/**
 * Automatically detects technical concepts in an issue and returns deduplicated internal links
 */
export function extractAutoInternalLinks(issue: ITIssue): AutoInternalLink[] {
  const corpus = [
    issue.title,
    issue.category,
    issue.shortDescription,
    ...issue.symptoms,
    ...issue.possibleCauses,
    ...issue.solutionSteps,
    ...issue.keywords,
    ...issue.commands.map((c) => `${c.shell} ${c.command}`),
  ]
    .join(' ')
    .toLowerCase();

  const matches: { entry: InternalLinkDictionaryEntry; hits: number }[] = [];

  for (const entry of INTERNAL_LINK_DICTIONARY) {
    let hits = 0;
    for (const kw of entry.keywords) {
      if (corpus.includes(kw)) {
        hits += 1;
      }
    }
    if (hits > 0) {
      matches.push({ entry, hits });
    }
  }

  matches.sort((a, b) => b.hits - a.hits);

  const selected: AutoInternalLink[] = [];
  const seenUrls = new Set<string>();

  for (const { entry } of matches) {
    if (seenUrls.has(entry.to)) continue;
    seenUrls.add(entry.to);
    selected.push({
      id: entry.id,
      label: entry.label,
      to: entry.to,
      type: entry.type,
      reason: entry.reason,
    });
    if (selected.length >= 6) break;
  }

  // Always guarantee at least 3 high-value internal pathways
  const defaults: AutoInternalLink[] = [
    {
      id: 'default-helpdesk',
      label: 'Help Desk Engineer Roadmap',
      to: '/roadmap/help-desk-engineer',
      type: 'Career Roadmap',
      reason: 'Follow the structured L1/L2 troubleshooting progression',
    },
    {
      id: 'default-cli',
      label: 'Interactive CLI Commands Trainer',
      to: '/commands',
      type: 'Interactive Tool',
      reason: 'Practice safe diagnostic commands in your browser',
    },
    {
      id: 'default-sim',
      label: 'Real-World Helpdesk Ticket Simulator',
      to: '/simulator',
      type: 'Interactive Tool',
      reason: 'Test your triage decisions on 10 realistic enterprise incidents',
    },
  ];

  for (const d of defaults) {
    if (selected.length >= 6) break;
    if (!seenUrls.has(d.to)) {
      seenUrls.add(d.to);
      selected.push(d);
    }
  }

  return selected;
}

export const INLINE_AUTO_LINK_RULES: InlineLinkRule[] = [
  {
    term: 'Active Directory',
    pattern: /\b(Active Directory)\b/i,
    to: '/roadmap/active-directory',
    title: 'Open Active Directory Roadmap',
  },
  {
    term: 'Group Policy',
    pattern: /\b(Group Policy|GPO)\b/i,
    to: '/active-directory-guide',
    title: 'Open Active Directory & GPO Guide',
  },
  {
    term: 'DNS',
    pattern: /\b(DNS)\b/,
    to: '/beginners?lesson=what-is-dns',
    title: 'Learn how DNS works in plain English',
  },
  {
    term: 'DHCP',
    pattern: /\b(DHCP)\b/,
    to: '/beginners?lesson=what-is-dhcp',
    title: 'Learn how DHCP DORA works',
  },
  {
    term: 'BitLocker',
    pattern: /\b(BitLocker)\b/i,
    to: '/roadmap/windows-support',
    title: 'Explore Windows Support & BitLocker Roadmap',
  },
  {
    term: 'DISM',
    pattern: /\b(DISM)\b/,
    to: '/windows-troubleshooting',
    title: 'Open Windows Troubleshooting Playbook',
  },
  {
    term: 'subnet',
    pattern: /\b(subnet|CIDR|IPv4)\b/i,
    to: '/networking-tools',
    title: 'Open Subnet & CIDR Calculator',
  },
  {
    term: 'Microsoft 365',
    pattern: /\b(Microsoft 365|Exchange Online|Entra ID)\b/i,
    to: '/microsoft-365-guide',
    title: 'Open Microsoft 365 Troubleshooting Guide',
  },
  {
    term: 'Azure',
    pattern: /\b(Azure)\b/i,
    to: '/azure-cloud-guide',
    title: 'Open Azure & Cloud Guide',
  },
  {
    term: 'Linux',
    pattern: /\b(systemd|SELinux|LVM|journalctl)\b/i,
    to: '/roadmap/linux',
    title: 'Open Linux Systems Roadmap',
  },
];

/**
 * Generates transparent diagnostic study outlines paired with external YouTube tutorial searches
 * matched dynamically to any of the 325+ runbooks or domain categories.
 */
export function getRelatedTroubleshootingVideos(issue: ITIssue): TroubleshootingVideoGuide[] {
  const catLower = issue.category.toLowerCase();
  const cmdHint = issue.commands[0]?.command?.split('\n')[0] || 'diagnostic check';
  const stepOne = issue.solutionSteps[0] || 'Baseline symptom isolation';
  const stepTwo = issue.solutionSteps[1] || 'Primary remediation command';
  const queryBase = `${issue.title} ${issue.errorCode || ''} IT troubleshooting`.trim();

  const buildYoutubeUrl = (q: string) =>
    `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

  const primaryGuide: TroubleshootingVideoGuide = {
    id: `vid-${issue.id}-walkthrough`,
    title: `Step-by-Step Study Outline: ${issue.title}`,
    duration: 'Study Outline',
    level: issue.difficulty,
    channelLabel: 'Diagnostic Study Outline',
    topicTag: issue.category,
    summary: `Key troubleshooting checkpoints for "${issue.title}" covering root causes, safe command inspection (${cmdHint}), and verification.`,
    chapters: [
      { timestamp: 'Step 01', label: `Symptom triage & ${issue.errorCode || 'log checks'}` },
      { timestamp: 'Step 02', label: stepOne.slice(0, 62) },
      { timestamp: 'Step 03', label: `Running ${cmdHint}` },
      { timestamp: 'Step 04', label: stepTwo.slice(0, 62) },
    ],
    youtubeSearchUrl: buildYoutubeUrl(queryBase),
  };

  if (catLower.includes('network') || catLower.includes('dns') || catLower.includes('dhcp') || catLower.includes('wifi') || catLower.includes('vpn')) {
    return [
      primaryGuide,
      {
        id: `vid-${issue.id}-net-cli`,
        title: 'OSI Layer 1–7 Network Isolation Checklist',
        duration: 'Study Outline',
        level: 'Beginner',
        channelLabel: 'Diagnostic Study Outline',
        topicTag: 'Networking & TCP/IP',
        summary:
          'Review how engineers isolate physical link, DHCP lease, Default Gateway, WAN routing, and DNS resolution failures.',
        chapters: [
          { timestamp: 'Step 01', label: 'ipconfig /all & checking for 169.254 APIPA' },
          { timestamp: 'Step 02', label: 'Gateway ping vs external 1.1.1.1 reachability test' },
          { timestamp: 'Step 03', label: 'DNS verification with nslookup & flushdns' },
        ],
        youtubeSearchUrl: buildYoutubeUrl(`${issue.category} ipconfig ping nslookup troubleshooting`),
      },
      {
        id: `vid-${issue.id}-net-deep`,
        title: 'Packet Loss, MTU Blackholes & Port Socket Triage',
        duration: 'Study Outline',
        level: 'Intermediate',
        channelLabel: 'Diagnostic Study Outline',
        topicTag: 'Ports & Firewall',
        summary:
          'Understand why ICMP ping succeeds while HTTPS or SMB fails, using Test-NetConnection and Path MTU checks.',
        chapters: [
          { timestamp: 'Step 01', label: 'Why ICMP ping passes on blocked TCP ports' },
          { timestamp: 'Step 02', label: 'Testing TCP 443 / 445 with Test-NetConnection' },
          { timestamp: 'Step 03', label: 'Detecting VPN fragmentation with ping -f -l 1472' },
        ],
        youtubeSearchUrl: buildYoutubeUrl(`VPN MTU blackhole Test-NetConnection troubleshooting`),
      },
    ];
  }

  if (catLower.includes('active directory') || catLower.includes('group policy') || catLower.includes('microsoft 365') || catLower.includes('outlook')) {
    return [
      primaryGuide,
      {
        id: `vid-${issue.id}-identity`,
        title: 'Tracing Account Lockouts (Event 4740) & Domain Trusts',
        duration: 'Study Outline',
        level: 'Intermediate',
        channelLabel: 'Diagnostic Study Outline',
        topicTag: 'Active Directory',
        summary:
          'Locate the exact Caller Computer Name triggering account lockouts on the PDC Emulator and verify secure channels.',
        chapters: [
          { timestamp: 'Step 01', label: 'Querying Security Event 4740 on PDC Emulator' },
          { timestamp: 'Step 02', label: 'Clearing stale Credential Manager & RDP sessions' },
          { timestamp: 'Step 03', label: 'Test-ComputerSecureChannel -Repair workflow' },
        ],
        youtubeSearchUrl: buildYoutubeUrl(`Active Directory Event ID 4740 account lockout troubleshooting`),
      },
      {
        id: `vid-${issue.id}-gpo-m365`,
        title: 'Group Policy Precedence (gpresult) & Hybrid SSO Checks',
        duration: 'Study Outline',
        level: 'Intermediate',
        channelLabel: 'Diagnostic Study Outline',
        topicTag: 'GPO & M365',
        summary:
          'Verify winning GPOs with gpresult /h, avoid MS16-072 filtering errors, and inspect Entra PRT status via dsregcmd.',
        chapters: [
          { timestamp: 'Step 01', label: 'LSDOU order & Domain Computers Read delegation' },
          { timestamp: 'Step 02', label: 'Reading gpresult /h HTML winning policy report' },
          { timestamp: 'Step 03', label: 'Checking Hybrid Join health with dsregcmd /status' },
        ],
        youtubeSearchUrl: buildYoutubeUrl(`gpresult dsregcmd status troubleshooting`),
      },
    ];
  }

  if (catLower.includes('linux')) {
    return [
      primaryGuide,
      {
        id: `vid-${issue.id}-lin-disk`,
        title: 'Linux Disk Full Rescue: Inodes (df -i) & Open Handles (lsof)',
        duration: 'Study Outline',
        level: 'Intermediate',
        channelLabel: 'Diagnostic Study Outline',
        topicTag: 'Linux Storage',
        summary:
          'Diagnose why df -h shows 100% full when du disagrees, and reclaim space safely without interrupting services.',
        chapters: [
          { timestamp: 'Step 01', label: 'Checking df -h vs df -i inode usage' },
          { timestamp: 'Step 02', label: 'Finding deleted unlinked files with lsof +L1' },
          { timestamp: 'Step 03', label: 'Testing /etc/fstab safely with sudo mount -a' },
        ],
        youtubeSearchUrl: buildYoutubeUrl(`Linux df du mismatch lsof +L1 inode troubleshooting`),
      },
      {
        id: `vid-${issue.id}-lin-sysd`,
        title: 'Systemd Service Failures, Journalctl & SELinux Audits',
        duration: 'Study Outline',
        level: 'Intermediate',
        channelLabel: 'Diagnostic Study Outline',
        topicTag: 'Systemd & Security',
        summary:
          'Trace exact systemd exit codes in journalctl and resolve SELinux permission denials without disabling enforcement.',
        chapters: [
          { timestamp: 'Step 01', label: 'Inspecting systemctl status & journalctl -xe' },
          { timestamp: 'Step 02', label: 'Checking listening ports with ss -tulpn' },
          { timestamp: 'Step 03', label: 'Allowing proxy sockets safely with setsebool -P' },
        ],
        youtubeSearchUrl: buildYoutubeUrl(`Linux systemd journalctl SELinux troubleshooting`),
      },
    ];
  }

  return [
    primaryGuide,
    {
      id: `vid-${issue.id}-win-repair`,
      title: 'Windows Health Repair: DISM, SFC & Event Viewer Triage',
      duration: 'Study Outline',
      level: 'Beginner',
      channelLabel: 'Diagnostic Study Outline',
      topicTag: 'Windows Servicing',
      summary:
        'See why DISM /RestoreHealth runs before sfc /scannow and how to locate root errors in Event Viewer.',
      chapters: [
        { timestamp: 'Step 01', label: 'Opening Event Viewer System & Application logs' },
        { timestamp: 'Step 02', label: 'Repairing WinSxS image with DISM /RestoreHealth' },
        { timestamp: 'Step 03', label: 'Validating core OS binaries with sfc /scannow' },
      ],
      youtubeSearchUrl: buildYoutubeUrl(`DISM RestoreHealth sfc scannow Windows troubleshooting`),
    },
    {
      id: `vid-${issue.id}-helpdesk-flow`,
      title: 'Service Desk Verification & Safe Escalation Checklist',
      duration: 'Study Outline',
      level: 'Beginner',
      channelLabel: 'Diagnostic Study Outline',
      topicTag: 'Ticket Workflow',
      summary:
        'Document root cause clearly, verify reproduction steps, and prevent recurring workstation tickets.',
      chapters: [
        { timestamp: 'Step 01', label: 'Confirming blast radius (1 user vs whole department)' },
        { timestamp: 'Step 02', label: 'Testing non-destructive checks before system edits' },
        { timestamp: 'Step 03', label: 'Writing clear Root Cause & Prevention ticket notes' },
      ],
      youtubeSearchUrl: buildYoutubeUrl(`${issue.category} IT support troubleshooting tutorial`),
    },
  ];
}
