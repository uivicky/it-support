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

  if (hay.includes('dns') || hay.includes('dhcp')) {
    return {
      topicLabel: 'DNS, DHCP & Name Resolution',
      labLabel: 'DNS Lookup & IPv4 Subnet Lab',
      labSubtitle: 'Simulate A/MX/TXT queries and CIDR host math interactively',
      labTo: '/networking-tools',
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

  if (hay.includes('vpn') || hay.includes('wifi') || hay.includes('network') || hay.includes('router') || hay.includes('firewall')) {
    return {
      topicLabel: 'Enterprise Networking & Remote Access',
      labLabel: 'Visual Packet & VPN Flow Lab',
      labSubtitle: 'Inspect hops, NAT, DHCP DORA & inject simulated faults',
      labTo: '/learning-lab?lab=vpn-tunnel',
      roadmapLabel: 'Network Support Engineer Roadmap',
      roadmapId: 'networking',
      roadmapTo: '/roadmap/networking',
      ticketLabel: 'Ticket INC-2026-08: Corporate VPN Tunnel Failure',
      ticketId: 'vpn-not-connecting',
      ticketTo: '/simulator?ticket=vpn-not-connecting',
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
      labTo: '/learning-lab?lab=active-directory-auth',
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
      labTo: '/learning-lab?lab=email-delivery',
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
      roadmapLabel: 'Linux Administrator Roadmap',
      roadmapId: 'linux',
      roadmapTo: '/roadmap/linux',
      ticketLabel: 'Ticket INC-2026-09: Shared Permissions Triage',
      ticketId: 'shared-folder-permissions',
      ticketTo: '/simulator?ticket=shared-folder-permissions',
      beginnerLessonTitle: 'Lesson: What is an Operating System?',
      beginnerLessonId: 'what-is-an-operating-system',
      beginnerLessonTo: '/beginners?lesson=what-is-an-operating-system',
    };
  }

  if (hay.includes('azure') || hay.includes('cloud') || hay.includes('server') || hay.includes('backup') || hay.includes('virtualization')) {
    return {
      topicLabel: 'Cloud, Windows Server & Infrastructure',
      labLabel: 'CLI Diagnostic & Server Commands Trainer',
      labSubtitle: 'Practice VSS, PowerShell & storage verification workflows',
      labTo: '/commands',
      roadmapLabel: 'System Administrator Roadmap',
      roadmapId: 'system-administrator',
      roadmapTo: '/roadmap/system-administrator',
      ticketLabel: 'Ticket INC-2026-10: Windows Patching & Storage Triage',
      ticketId: 'windows-update-failure',
      ticketTo: '/simulator?ticket=windows-update-failure',
      beginnerLessonTitle: 'Lesson: What is a Server & Cloud Hosting?',
      beginnerLessonId: 'what-is-a-server',
      beginnerLessonTo: '/beginners?lesson=what-is-a-server',
    };
  }

  if (hay.includes('printer') || hay.includes('hardware') || hay.includes('spooler')) {
    return {
      topicLabel: 'Desktop Hardware & Print Infrastructure',
      labLabel: 'Visual UEFI Boot & Hardware Flow Lab',
      labSubtitle: 'Inspect POST, SSD/RAM diagnostics & print queue isolation',
      labTo: '/learning-lab?lab=computer-boot-process',
      roadmapLabel: 'Desktop Support Engineer Roadmap',
      roadmapId: 'desktop-support-engineer',
      roadmapTo: '/roadmap/desktop-support-engineer',
      ticketLabel: 'Ticket INC-2026-04: Print Spooler & Offline Queue Fix',
      ticketId: 'printer-offline',
      ticketTo: '/simulator?ticket=printer-offline',
      beginnerLessonTitle: 'Lesson: Hardware, Printers & Peripherals',
      beginnerLessonId: 'what-is-cpu-ram-storage',
      beginnerLessonTo: '/beginners?lesson=what-is-cpu-ram-storage',
    };
  }

  return {
    topicLabel: 'Windows & Workplace Support',
    labLabel: 'Free IT Tools & Checklist Hub',
    labSubtitle: 'Run interactive diagnostics, password labs & checklists',
    labTo: '/tools',
    roadmapLabel: 'Help Desk Engineer Roadmap',
    roadmapId: 'help-desk-engineer',
    roadmapTo: '/roadmap/help-desk-engineer',
    ticketLabel: 'Ticket INC-2026-07: Slow Workstation Triage',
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
          stageLabel: 'Interactive Tool / Lab',
          title: mapping.labLabel,
          subtitle: mapping.labSubtitle,
          to: mapping.labTo,
          completed: progress.exploredLabIds.length > 0 || progress.practicedCommands.length >= 3,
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
          stageLabel: hasAssessment ? 'Skill Re-Evaluation' : '6-Domain Skill Check',
          title: hasAssessment
            ? `Verify Mastery (${savedAssessment?.overallPercent}% Baseline)`
            : 'Run 6-Domain IT Skill Assessment',
          subtitle: weakestDomain
            ? `Prioritize your weakest area: ${weakestDomain.domain} (${weakestDomain.percent}%)`
            : 'Measure readiness across Windows, Networking, AD, M365 & Hardware',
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
