export interface CertificationMilestone {
  id: string;
  tier: string;
  code: string;
  title: string;
  vendor: string;
  targetRole: string;
  duration: string;
  focusSkills: string[];
  linkedRoute: string;
  linkedLabel: string;
  roadmapStageIds: string[];
}

export const CERTIFICATION_ROADMAP: CertificationMilestone[] = [
  {
    id: 'cert-comptia-a-plus',
    tier: 'Foundation · Tier 01',
    code: 'CompTIA A+ (220-1101 / 1102)',
    title: 'IT Support & Hardware Fundamentals',
    vendor: 'CompTIA',
    targetRole: 'IT Support Technician / Helpdesk L1',
    duration: '4–6 Weeks',
    focusSkills: [
      'PC hardware, RAM, NVMe, BIOS/UEFI & printer spooler',
      'Windows 10/11 servicing, SFC/DISM & startup repair',
      'Basic TCP/IP, WiFi channels, and ticketing workflow',
    ],
    linkedRoute: '/beginners',
    linkedLabel: 'Start 25 Beginner Lessons',
    roadmapStageIds: [
      'stage-01-computer-basics',
      'stage-02-hardware-internals',
      'stage-03-windows-os',
    ],
  },
  {
    id: 'cert-network-security',
    tier: 'Core Infrastructure · Tier 02',
    code: 'CompTIA Network+ & Security+',
    title: 'Enterprise Networking & Endpoint Defense',
    vendor: 'CompTIA',
    targetRole: 'Desktop Support / Junior Network Engineer',
    duration: '6–8 Weeks',
    focusSkills: [
      'IPv4 CIDR subnetting, VLANs, ARP & DNS/DHCP DORA',
      'VPN MTU tuning, firewall ports & packet loss triage',
      'MFA, phishing response, BitLocker & least privilege',
    ],
    linkedRoute: '/networking-tools',
    linkedLabel: 'Open Subnet & Port Lab',
    roadmapStageIds: [
      'stage-04-networking-ip',
      'stage-05-dns-dhcp',
      'stage-06-wifi-routers',
      'stage-11-cybersecurity-basics',
    ],
  },
  {
    id: 'cert-microsoft-365-md102',
    tier: 'Workplace & Identity · Tier 03',
    code: 'Microsoft MS-900 / MD-102',
    title: 'Active Directory, Intune & Microsoft 365 Admin',
    vendor: 'Microsoft',
    targetRole: 'L2 Support Specialist / M365 Admin',
    duration: '6–8 Weeks',
    focusSkills: [
      'AD replication (dcdiag/repadmin), Event 4740 & GPOs',
      'Entra ID Conditional Access, Autopilot & Outlook profiles',
      'PowerShell automation & Exchange Online mail flow',
    ],
    linkedRoute: '/active-directory-guide',
    linkedLabel: 'Open AD & M365 Playbooks',
    roadmapStageIds: [
      'stage-07-active-directory',
      'stage-08-microsoft-365',
      'stage-09-windows-server',
    ],
  },
  {
    id: 'cert-cloud-ccna-rhcsa',
    tier: 'Senior Engineer · Tier 04',
    code: 'AZ-104 · Cisco CCNA · RHCSA',
    title: 'Azure Cloud, Routing & Linux Systems',
    vendor: 'Microsoft / Cisco / Red Hat',
    targetRole: 'System Administrator / Cloud Engineer',
    duration: '8–12 Weeks',
    focusSkills: [
      'Linux systemd, LVM storage, permissions & SSH hardening',
      'Azure VNets, NSGs, Private Endpoints & hybrid identity',
      'Switch trunks, OSPF routing & production incident runbooks',
    ],
    linkedRoute: '/roadmap',
    linkedLabel: 'Open Full 13-Stage Roadmap',
    roadmapStageIds: [
      'stage-10-linux-cli',
      'stage-12-azure-cloud',
      'stage-13-real-world-scenarios',
    ],
  },
];

export const TRENDING_ISSUE_IDS: string[] = [
  'WIN-001',
  'NET-001',
  'AD-001',
  'OUT-001',
  'VPN-001',
  'LIN-001',
];

export const POPULAR_ISSUE_IDS: string[] = [
  'WIN-001',
  'NET-001',
  'DNS-001',
  'AD-001',
  'OUT-001',
  'PRT-001',
  'LIN-001',
  'AZ-001',
  'VPN-001',
];

export interface PlatformFAQItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: PlatformFAQItem[] = [
  {
    question: 'Is IT SUPPORT completely free to use without creating an account?',
    answer:
      'Yes. All 325+ IT troubleshooting runbooks, 25 beginner lessons, 8 visual packet labs, 10 helpdesk ticket simulators, networking subnet calculators, and the 13-stage certification roadmap are 100% public with zero login, signup, or paywall.',
  },
  {
    question: 'How is my learning progress, XP, and daily streak saved without a login?',
    answer:
      'Your XP, Daily IT Challenge streaks, completed beginner lessons, runbooks solved, and unlocked engineering badges are saved automatically in your browser via localStorage—keeping your study progress private and instant on your device.',
  },
  {
    question: 'Which IT troubleshooting topics and error codes are covered?',
    answer:
      'IT SUPPORT covers 25 infrastructure categories including Windows 10/11 (0x80070005, BSOD, DISM/SFC), Networking & TCP/IP, DNS & DHCP, Active Directory (Event 4740, Kerberos), Group Policy, Microsoft 365 & Outlook, Linux systemd/LVM, Azure Cloud, VPNs, and Printers.',
  },
  {
    question: 'Can complete beginners use this platform to prepare for CompTIA A+ or Helpdesk jobs?',
    answer:
      'Yes. Start with the 25 step-by-step Beginner Lessons and Visual IT Learning Labs, practice safe CMD/PowerShell/Linux commands in the simulated terminal, solve the 10 Real-World Ticket Simulator scenarios, and follow the 4-tier Certification & Interview Roadmap.',
  },
  {
    question: 'Are the CLI commands and registry steps safe to run on production systems?',
    answer:
      'Every runbook separates read-only diagnostic checks from remediation commands and highlights System Safety Warnings where administrative privileges, backups, or change-control review are required. Always test changes in a non-production environment first.',
  },
];
