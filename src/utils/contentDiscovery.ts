/**
 * IT SUPPORT - Topic & Level-Aware Smart Content Discovery Engine
 * Connects troubleshooting articles -> interactive labs/tools -> career roadmaps ->
 * realistic workplace tickets -> 6-domain skill assessment based on topic & learner level.
 */

import { ITIssue } from '../types';
import { LearningProgressState } from './gamification';

export interface SavedSkillAssessmentSummary {
  overallPercent: number;
  weakestDomains?: Array<{ domain: string; percent: number }>;
}

export interface DiscoveryJourneyStep {
  id: string;
  stepNumber: number;
  stageLabel: string;
  title: string;
  subtitle: string;
  to: string;
  completed: boolean;
  isCurrent?: boolean;
}

export interface SmartDiscoveryPathway {
  topicLabel: string;
  learnerLevel: 'Beginner' | 'Engineer';
  adaptationReason: string;
  steps: DiscoveryJourneyStep[];
}

export interface TopicRouteMapping {
  topicLabel: string;
  labLabel: string;
  labSubtitle: string;
  labTo: string;
  advancedLabLabel: string;
  advancedLabId: string;
  advancedLabTo: string;
  jobPrepLabel: string;
  jobPrepModuleId: string;
  jobPrepTo: string;
  roadmapLabel: string;
  roadmapId: string;
  roadmapTo: string;
  ticketLabel: string;
  ticketId: string;
  ticketTo: string;
  beginnerLessonTitle: string;
  beginnerLessonId: string;
  beginnerLessonTo: string;
}

export function resolveTopicMapping(issue: ITIssue): TopicRouteMapping {
  const hay = `${issue.category} ${issue.title} ${issue.keywords.join(' ')}`.toLowerCase();
  const topicText = `${issue.title} ${issue.keywords.join(' ')}`.toLowerCase();

  if (
    topicText.includes('dhcp') ||
    topicText.includes('apipa') ||
    topicText.includes('169.254') ||
    topicText.includes('ip helper')
  ) {
    return {
      topicLabel: 'DHCP, IP Leases & Subnetting',
      labLabel: 'DHCP DORA Flow & IPv4 Subnet Lab',
      labSubtitle: 'Inspect DORA packets and test CIDR host ranges interactively',
      labTo: '/learning-lab?lab=how-dhcp-works',
      advancedLabLabel: 'Interactive Lab: DHCP & APIPA 169.254 Isolation',
      advancedLabId: 'dhcp-ip-addressing',
      advancedLabTo: '/simulator?mode=labs&lab=dhcp-ip-addressing',
      jobPrepLabel: 'Networking Interview Prep',
      jobPrepModuleId: 'networking',
      jobPrepTo: '/job-preparation?module=networking',
      roadmapLabel: 'Network Support Engineer Roadmap',
      roadmapId: 'networking',
      roadmapTo: '/roadmap/networking',
      ticketLabel: 'Ticket INC-2026-01: No Internet / APIPA Isolation',
      ticketId: 'no-internet',
      ticketTo: '/simulator?ticket=no-internet',
      beginnerLessonTitle: 'Lesson: What is DHCP?',
      beginnerLessonId: 'what-is-dhcp',
      beginnerLessonTo: '/beginners?lesson=what-is-dhcp',
    };
  }

  if (hay.includes('dns')) {
    return {
      topicLabel: 'DNS & Name Resolution',
      labLabel: 'Interactive DNS & Subnet Diagnostics',
      labSubtitle: 'Trace DNS lookup pipelines, A/MX/TXT records & latency live',
      labTo: '/networking-tools',
      advancedLabLabel: 'Interactive Lab: DNS Resolution Troubleshooting',
      advancedLabId: 'dns-resolution',
      advancedLabTo: '/simulator?mode=labs&lab=dns-resolution',
      jobPrepLabel: 'Networking Interview Prep',
      jobPrepModuleId: 'networking',
      jobPrepTo: '/job-preparation?module=networking',
      roadmapLabel: 'Network Support Engineer Roadmap',
      roadmapId: 'networking',
      roadmapTo: '/roadmap/networking',
      ticketLabel: 'Ticket INC-2026-05: DNS Resolution Outage',
      ticketId: 'dns-failure',
      ticketTo: '/simulator?ticket=dns-failure',
      beginnerLessonTitle: 'Lesson: How DNS & IP Addresses Work',
      beginnerLessonId: 'what-is-dns',
      beginnerLessonTo: '/beginners?lesson=what-is-dns',
    };
  }

  if (hay.includes('vpn')) {
    return {
      topicLabel: 'Enterprise VPN & Remote Access',
      labLabel: 'Visual Encrypted VPN Tunnel Lab',
      labSubtitle: 'Inspect encrypted encapsulation, split-tunnel DNS & MTU drops',
      labTo: '/learning-lab?lab=how-vpn-works',
      advancedLabLabel: 'Interactive Lab: VPN Tunnel & Split-DNS Triage',
      advancedLabId: 'vpn-connectivity',
      advancedLabTo: '/simulator?mode=labs&lab=vpn-connectivity',
      jobPrepLabel: 'Networking Interview Prep',
      jobPrepModuleId: 'networking',
      jobPrepTo: '/job-preparation?module=networking',
      roadmapLabel: 'Network Support Engineer Roadmap',
      roadmapId: 'networking',
      roadmapTo: '/roadmap/networking',
      ticketLabel: 'Ticket INC-2026-08: Corporate VPN Tunnel Failure',
      ticketId: 'vpn-not-connecting',
      ticketTo: '/simulator?ticket=vpn-not-connecting',
      beginnerLessonTitle: 'Lesson: What is a VPN?',
      beginnerLessonId: 'what-is-a-vpn',
      beginnerLessonTo: '/beginners?lesson=what-is-a-vpn',
    };
  }

  if (hay.includes('wifi') || hay.includes('network') || hay.includes('router') || hay.includes('firewall')) {
    return {
      topicLabel: 'Enterprise Networking & Connectivity',
      labLabel: 'Visual Packet & Router Flow Lab',
      labSubtitle: 'Inspect hops, NAT, DHCP leases & inject simulated faults',
      labTo: '/learning-lab?lab=how-internet-works',
      advancedLabLabel: 'Interactive Lab: End-to-End Network Isolation',
      advancedLabId: 'network-connectivity',
      advancedLabTo: '/simulator?mode=labs&lab=network-connectivity',
      jobPrepLabel: 'Networking Interview Prep',
      jobPrepModuleId: 'networking',
      jobPrepTo: '/job-preparation?module=networking',
      roadmapLabel: 'Network Support Engineer Roadmap',
      roadmapId: 'networking',
      roadmapTo: '/roadmap/networking',
      ticketLabel: 'Ticket INC-2026-01: Workstation No Internet Triage',
      ticketId: 'no-internet',
      ticketTo: '/simulator?ticket=no-internet',
      beginnerLessonTitle: 'Lesson: Routers, Modems & WiFi Flows',
      beginnerLessonId: 'what-is-a-router',
      beginnerLessonTo: '/beginners?lesson=what-is-a-router',
    };
  }

  if (hay.includes('active directory') || hay.includes('group policy') || hay.includes('kerberos') || hay.includes('login')) {
    return {
      topicLabel: 'Active Directory & Identity Access',
      labLabel: 'Kerberos & Domain Trust Packet Lab',
      labSubtitle: 'Trace TGT/TGS tickets, PDC Lockouts & GPO precedence',
      labTo: '/learning-lab?lab=how-active-directory-works',
      advancedLabLabel: 'Interactive Lab: AD Event 4740 Lockout & Trust Lab',
      advancedLabId: 'active-directory-account',
      advancedLabTo: '/simulator?mode=labs&lab=active-directory-account',
      jobPrepLabel: 'Active Directory Interview Prep',
      jobPrepModuleId: 'active-directory',
      jobPrepTo: '/job-preparation?module=active-directory',
      roadmapLabel: 'Active Directory Administrator Roadmap',
      roadmapId: 'active-directory',
      roadmapTo: '/roadmap/active-directory',
      ticketLabel: 'Ticket INC-2026-02: Domain Workstation Trust Failure',
      ticketId: 'domain-login-failure',
      ticketTo: '/simulator?ticket=domain-login-failure',
      beginnerLessonTitle: 'Lesson: What is Active Directory?',
      beginnerLessonId: 'what-is-active-directory',
      beginnerLessonTo: '/beginners?lesson=what-is-active-directory',
    };
  }

  if (hay.includes('microsoft 365') || hay.includes('outlook') || hay.includes('exchange') || hay.includes('email')) {
    return {
      topicLabel: 'Microsoft 365 & Exchange Messaging',
      labLabel: 'Email Flow & Authentication Lab',
      labSubtitle: 'Follow MX/SPF/DKIM delivery & Outlook OST profile health',
      labTo: '/learning-lab?lab=how-email-works',
      advancedLabLabel: 'Interactive Lab: M365 Identity & Outlook Sync',
      advancedLabId: 'microsoft-365-support',
      advancedLabTo: '/simulator?mode=labs&lab=microsoft-365-support',
      jobPrepLabel: 'Microsoft 365 Interview Prep',
      jobPrepModuleId: 'microsoft-365',
      jobPrepTo: '/job-preparation?module=microsoft-365',
      roadmapLabel: 'Microsoft 365 Administrator Roadmap',
      roadmapId: 'microsoft-365-administrator',
      roadmapTo: '/roadmap/microsoft-365-administrator',
      ticketLabel: 'Ticket INC-2026-03: Outlook OST & Auth Loop',
      ticketId: 'outlook-not-opening',
      ticketTo: '/simulator?ticket=outlook-not-opening',
      beginnerLessonTitle: 'Lesson: Email, Cloud & Modern SSO',
      beginnerLessonId: 'what-is-cloud-computing',
      beginnerLessonTo: '/beginners?lesson=what-is-cloud-computing',
    };
  }

  if (hay.includes('linux')) {
    return {
      topicLabel: 'Linux Server & Shell Administration',
      labLabel: 'Interactive Linux CLI Terminal',
      labSubtitle: 'Practice journalctl, df -h, chmod & systemctl safely',
      labTo: '/commands',
      advancedLabLabel: 'Interactive Lab: Linux Service & Disk Troubleshooting',
      advancedLabId: 'linux-command-line',
      advancedLabTo: '/simulator?mode=labs&lab=linux-command-line',
      jobPrepLabel: 'Scenario-Based Interview Prep',
      jobPrepModuleId: 'scenario-based',
      jobPrepTo: '/job-preparation?module=scenario-based',
      roadmapLabel: 'Linux Administrator Roadmap',
      roadmapId: 'linux',
      roadmapTo: '/roadmap/linux',
      ticketLabel: 'Ticket INC-2026-12: Shared Permissions Triage',
      ticketId: 'shared-folder-permissions',
      ticketTo: '/simulator?ticket=shared-folder-permissions',
      beginnerLessonTitle: 'Lesson: What is an Operating System?',
      beginnerLessonId: 'what-is-an-operating-system',
      beginnerLessonTo: '/beginners?lesson=what-is-an-operating-system',
    };
  }

  if (hay.includes('permission') || hay.includes('file sharing') || hay.includes('smb')) {
    return {
      topicLabel: 'NTFS Permissions & File Sharing',
      labLabel: 'Visual Active Directory & Access Lab',
      labSubtitle: 'Trace security groups, ACL inheritance & share permissions',
      labTo: '/learning-lab?lab=how-active-directory-works',
      advancedLabLabel: 'Interactive Lab: Share vs NTFS ACL Isolation',
      advancedLabId: 'file-permissions',
      advancedLabTo: '/simulator?mode=labs&lab=file-permissions',
      jobPrepLabel: 'Desktop Support Interview Prep',
      jobPrepModuleId: 'desktop-support',
      jobPrepTo: '/job-preparation?module=desktop-support',
      roadmapLabel: 'System Administrator Roadmap',
      roadmapId: 'system-administrator',
      roadmapTo: '/roadmap/system-administrator',
      ticketLabel: 'Ticket INC-2026-12: Shared Folder Access Denied',
      ticketId: 'shared-folder-permissions',
      ticketTo: '/simulator?ticket=shared-folder-permissions',
      beginnerLessonTitle: 'Lesson: What is a Server & File Share?',
      beginnerLessonId: 'what-is-a-server',
      beginnerLessonTo: '/beginners?lesson=what-is-a-server',
    };
  }

  if (hay.includes('azure') || hay.includes('cloud') || hay.includes('server') || hay.includes('backup') || hay.includes('virtualization')) {
    return {
      topicLabel: 'Cloud, Windows Server & Infrastructure',
      labLabel: 'CLI Diagnostic & Server Commands Trainer',
      labSubtitle: 'Practice VSS, PowerShell & storage verification workflows',
      labTo: '/commands',
      advancedLabLabel: 'Interactive Lab: Windows Server & Disk Health',
      advancedLabId: 'windows-troubleshooting',
      advancedLabTo: '/simulator?mode=labs&lab=windows-troubleshooting',
      jobPrepLabel: 'Scenario-Based Interview Prep',
      jobPrepModuleId: 'scenario-based',
      jobPrepTo: '/job-preparation?module=scenario-based',
      roadmapLabel: 'System Administrator Roadmap',
      roadmapId: 'system-administrator',
      roadmapTo: '/roadmap/system-administrator',
      ticketLabel: 'Ticket INC-2026-13: Windows Patching & Storage Triage',
      ticketId: 'windows-update-failure',
      ticketTo: '/simulator?ticket=windows-update-failure',
      beginnerLessonTitle: 'Lesson: What is a Server & Cloud Hosting?',
      beginnerLessonId: 'what-is-a-server',
      beginnerLessonTo: '/beginners?lesson=what-is-a-server',
    };
  }

  if (hay.includes('printer') || hay.includes('spooler')) {
    return {
      topicLabel: 'Print Infrastructure & Spooler Support',
      labLabel: 'Visual Print Queue & Spooler Flow Lab',
      labSubtitle: 'Inspect print drivers, TCP 9100 ports & stuck queues',
      labTo: '/learning-lab?lab=how-printer-works',
      advancedLabLabel: 'Interactive Lab: Printer Spooler & Offline Fix',
      advancedLabId: 'printer-troubleshooting',
      advancedLabTo: '/simulator?mode=labs&lab=printer-troubleshooting',
      jobPrepLabel: 'Helpdesk Interview Prep',
      jobPrepModuleId: 'helpdesk',
      jobPrepTo: '/job-preparation?module=helpdesk',
      roadmapLabel: 'Desktop Support Engineer Roadmap',
      roadmapId: 'desktop-support-engineer',
      roadmapTo: '/roadmap/desktop-support-engineer',
      ticketLabel: 'Ticket INC-2026-04: Print Spooler & Offline Queue Fix',
      ticketId: 'printer-offline',
      ticketTo: '/simulator?ticket=printer-offline',
      beginnerLessonTitle: 'Lesson: What is Computer Hardware?',
      beginnerLessonId: 'what-is-hardware',
      beginnerLessonTo: '/beginners?lesson=what-is-hardware',
    };
  }

  if (hay.includes('hardware') || hay.includes('storage') || hay.includes('disk') || hay.includes('boot')) {
    return {
      topicLabel: 'Desktop Hardware, Boot & Storage',
      labLabel: 'Visual UEFI Boot & Hardware Flow Lab',
      labSubtitle: 'Inspect POST, SSD/RAM diagnostics & bootloader recovery',
      labTo: '/learning-lab?lab=how-computer-boots',
      advancedLabLabel: 'Interactive Lab: Windows Boot & DISM/SFC Recovery',
      advancedLabId: 'windows-troubleshooting',
      advancedLabTo: '/simulator?mode=labs&lab=windows-troubleshooting',
      jobPrepLabel: 'Desktop Support Interview Prep',
      jobPrepModuleId: 'desktop-support',
      jobPrepTo: '/job-preparation?module=desktop-support',
      roadmapLabel: 'Desktop Support Engineer Roadmap',
      roadmapId: 'desktop-support-engineer',
      roadmapTo: '/roadmap/desktop-support-engineer',
      ticketLabel: 'Ticket INC-2026-09: Windows Boot Failure Triage',
      ticketId: 'windows-boot-failure',
      ticketTo: '/simulator?ticket=windows-boot-failure',
      beginnerLessonTitle: 'Lesson: Inside a PC (CPU, RAM & SSD)',
      beginnerLessonId: 'what-is-a-cpu',
      beginnerLessonTo: '/beginners?lesson=what-is-a-cpu',
    };
  }

  return {
    topicLabel: 'Windows & Workplace Support',
    labLabel: 'Free IT Tools & Checklist Hub',
    labSubtitle: 'Run interactive diagnostics, password labs & checklists',
    labTo: '/tools',
    advancedLabLabel: 'Interactive Lab: Windows DISM & Update Repair',
    advancedLabId: 'windows-troubleshooting',
    advancedLabTo: '/simulator?mode=labs&lab=windows-troubleshooting',
    jobPrepLabel: 'Windows Support Interview Prep',
    jobPrepModuleId: 'windows-troubleshooting',
    jobPrepTo: '/job-preparation?module=windows-troubleshooting',
    roadmapLabel: 'Help Desk Engineer Roadmap',
    roadmapId: 'help-desk-engineer',
    roadmapTo: '/roadmap/help-desk-engineer',
    ticketLabel: 'Ticket INC-2026-06: Slow Workstation Triage',
    ticketId: 'slow-computer',
    ticketTo: '/simulator?ticket=slow-computer',
    beginnerLessonTitle: 'Lesson: Windows Basics & Troubleshooting',
    beginnerLessonId: 'what-is-an-operating-system',
    beginnerLessonTo: '/beginners?lesson=what-is-an-operating-system',
  };
}

export function buildSmartDiscoveryPathway(params: {
  issue: ITIssue;
  progress: LearningProgressState;
  explanationMode?: 'beginner' | 'engineer';
  savedAssessment?: SavedSkillAssessmentSummary | null;
}): SmartDiscoveryPathway {
  const { issue, progress, explanationMode, savedAssessment } = params;
  const mapping = resolveTopicMapping(issue);

  const isBeginnerLevel =
    explanationMode === 'beginner' ||
    (explanationMode !== 'engineer' &&
      progress.xp < 120 &&
      progress.solvedScenarioIds.length < 2);

  const issueSolved = (progress.readIssueIds || []).includes(issue.id);
  const ticketSolved = progress.solvedScenarioIds.includes(mapping.ticketId);
  const lessonDone = progress.completedLessonIds.includes(mapping.beginnerLessonId);
  const hasAssessment = Boolean(savedAssessment);

  const weakestDomain = savedAssessment?.weakestDomains?.[0];

  const steps: DiscoveryJourneyStep[] = isBeginnerLevel
    ? [
        {
          id: 'step-runbook',
          stepNumber: 1,
          stageLabel: 'Current Guide',
          title: issue.title,
          subtitle: `You are reading this ${issue.category} fix guide`,
          to: `/issues/${issue.slug}`,
          completed: issueSolved,
          isCurrent: true,
        },
        {
          id: 'step-foundation',
          stepNumber: 2,
          stageLabel: 'Plain-English Concept',
          title: mapping.beginnerLessonTitle,
          subtitle: 'Build foundational intuition with everyday analogies & mini-quiz',
          to: mapping.beginnerLessonTo,
          completed: lessonDone,
        },
        {
          id: 'step-lab',
          stepNumber: 3,
          stageLabel: 'Visual Practice',
          title: mapping.labLabel,
          subtitle: mapping.labSubtitle,
          to: mapping.labTo,
          completed: progress.exploredLabIds.length > 0,
        },
        {
          id: 'step-ticket',
          stepNumber: 4,
          stageLabel: 'Guided Ticket',
          title: mapping.ticketLabel,
          subtitle: 'Practice safe first-step triage inside the Helpdesk Simulator',
          to: mapping.ticketTo,
          completed: ticketSolved,
        },
        {
          id: 'step-roadmap',
          stepNumber: 5,
          stageLabel: 'Career Path',
          title: mapping.roadmapLabel,
          subtitle: weakestDomain
            ? `Pairs with your ${weakestDomain.domain} (${weakestDomain.percent}%) focus area`
            : 'See all skills, labs & milestones required for this role',
          to: mapping.roadmapTo,
          completed: false,
        },
      ]
    : [
        {
          id: 'step-runbook',
          stepNumber: 1,
          stageLabel: 'Current Runbook',
          title: issue.title,
          subtitle: `${issue.difficulty} · ${issue.category}`,
          to: `/issues/${issue.slug}`,
          completed: issueSolved,
          isCurrent: true,
        },
        {
          id: 'step-lab',
          stepNumber: 2,
          stageLabel: 'Advanced Interactive Lab',
          title: mapping.advancedLabLabel,
          subtitle: 'Execute step-by-step simulated log, CLI & packet diagnostics',
          to: mapping.advancedLabTo,
          completed: (progress.completedAdvancedLabIds || []).includes(mapping.advancedLabId),
        },
        {
          id: 'step-roadmap',
          stepNumber: 3,
          stageLabel: 'Engineering Track',
          title: mapping.roadmapLabel,
          subtitle: 'Check remaining L1/L2 skills & enterprise prerequisites',
          to: mapping.roadmapTo,
          completed: false,
        },
        {
          id: 'step-ticket',
          stepNumber: 4,
          stageLabel: 'Workplace Ticket',
          title: mapping.ticketLabel,
          subtitle: 'Test root-cause isolation under simulated enterprise SLA',
          to: mapping.ticketTo,
          completed: ticketSolved,
        },
        {
          id: 'step-assessment',
          stepNumber: 5,
          stageLabel: hasAssessment ? 'Skill Benchmark' : 'Verify Readiness',
          title: hasAssessment
            ? `IT Skill Assessment (${savedAssessment?.overallPercent}% Saved)`
            : '6-Domain IT Skill Assessment',
          subtitle: weakestDomain
            ? `Recommended next focus: ${weakestDomain.domain} (${weakestDomain.percent}%)`
            : 'Benchmark your command, DNS, AD & troubleshooting readiness across 18 scenarios',
          to: '/skill-assessment',
          completed: hasAssessment,
        },
      ];

  const adaptationReason = isBeginnerLevel
    ? `Sequenced for Beginner Mode: reinforces core concepts first before branching into ticket simulation.`
    : weakestDomain
    ? `Sequenced for Engineer Mode: highlights hands-on tools, ${mapping.ticketId} practice, and your ${weakestDomain.domain} gap.`
    : `Sequenced for Engineer Mode: accelerates from runbook commands to interactive tool, ticket triage, and skill verification.`;

  return {
    topicLabel: mapping.topicLabel,
    learnerLevel: isBeginnerLevel ? 'Beginner' : 'Engineer',
    adaptationReason,
    steps,
  };
}
