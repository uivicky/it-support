export type AssessmentDomain =
  | 'Windows'
  | 'Networking'
  | 'Hardware'
  | 'Active Directory'
  | 'Microsoft 365'
  | 'Troubleshooting';

export const ASSESSMENT_DOMAINS: AssessmentDomain[] = [
  'Windows',
  'Networking',
  'Hardware',
  'Active Directory',
  'Microsoft 365',
  'Troubleshooting',
];

export interface AssessmentQuestion {
  id: string;
  domain: AssessmentDomain;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface DomainRecommendationTarget {
  domain: AssessmentDomain;
  roadmapRoute: string;
  roadmapTitle: string;
  guideRoute: string;
  guideLabel: string;
  practiceRoute: string;
  practiceLabel: string;
  focusAdvice: string;
}

export interface DomainScoreSummary {
  domain: AssessmentDomain;
  correct: number;
  total: number;
  percent: number;
  band: 'Needs Foundation' | 'Developing' | 'Job-Ready';
  recommendation: DomainRecommendationTarget;
}

export interface SkillAssessmentReport {
  completedAt: string;
  totalCorrect: number;
  totalQuestions: number;
  overallPercent: number;
  readinessTier: 'IT Support Foundation' | 'L1 Helpdesk Ready' | 'L2 / Junior SysAdmin Ready';
  domainScores: DomainScoreSummary[];
  weakestDomains: DomainScoreSummary[];
  recommendedRoadmapRoute: string;
  recommendedRoadmapTitle: string;
}

export const SKILL_ASSESSMENT_STORAGE_KEY = 'itsupport_skill_assessment_v1';

export const DOMAIN_RECOMMENDATION_MAP: Record<AssessmentDomain, DomainRecommendationTarget> = {
  Windows: {
    domain: 'Windows',
    roadmapRoute: '/roadmap/desktop-support-engineer',
    roadmapTitle: 'Desktop Support Engineer Roadmap',
    guideRoute: '/windows-troubleshooting',
    guideLabel: 'Windows 10/11 Troubleshooting Guide',
    practiceRoute: '/simulator?ticket=windows-update-failure',
    practiceLabel: 'Practice Windows Update & Boot Tickets',
    focusAdvice:
      'Review DISM /RestoreHealth before sfc /scannow ordering, SoftwareDistribution cache resets, UEFI bcdboot recovery, and BitLocker suspension before BIOS updates.',
  },
  Networking: {
    domain: 'Networking',
    roadmapRoute: '/roadmap/networking',
    roadmapTitle: 'Network Support Engineer Roadmap',
    guideRoute: '/networking-solutions',
    guideLabel: 'Networking & DNS Solutions Guide',
    practiceRoute: '/networking-tools?tab=dns',
    practiceLabel: 'Practice Subnet Calculator & DNS Simulator',
    focusAdvice:
      'Drill APIPA (169.254.x.x) vs gateway/DNS isolation (`ping 8.8.8.8` vs `nslookup`), CIDR /24-/30 subnet boundaries, and Path MTU blackhole testing.',
  },
  Hardware: {
    domain: 'Hardware',
    roadmapRoute: '/roadmap/it-support-beginner',
    roadmapTitle: 'IT Support Beginner Roadmap',
    guideRoute: '/beginners?lesson=what-is-ram',
    guideLabel: 'Hardware & Storage Beginner Lessons',
    practiceRoute: '/simulator?ticket=laptop-overheating',
    practiceLabel: 'Diagnose Overheating & Boot Hardware Cases',
    focusAdvice:
      'Focus on CPU thermal throttling checks, POST/UEFI NVMe detection vs AHCI/RAID modes, Task Manager RAM/Disk bottlenecks, and Print Spooler queue resets.',
  },
  'Active Directory': {
    domain: 'Active Directory',
    roadmapRoute: '/roadmap/active-directory',
    roadmapTitle: 'Active Directory Administrator Roadmap',
    guideRoute: '/active-directory-guide',
    guideLabel: 'Active Directory & GPO Guide',
    practiceRoute: '/simulator?ticket=domain-login-failure',
    practiceLabel: 'Trace Event ID 4740 Lockouts & AD Shares',
    focusAdvice:
      'Master Event ID 4740 lockout tracing on the PDC Emulator, Kerberos token group refresh on re-logon, MS16-072 GPO permissions, and DC DNS rules.',
  },
  'Microsoft 365': {
    domain: 'Microsoft 365',
    roadmapRoute: '/roadmap/microsoft-365-administrator',
    roadmapTitle: 'Microsoft 365 Administrator Roadmap',
    guideRoute: '/microsoft-365-guide',
    guideLabel: 'Microsoft 365 & Outlook Guide',
    practiceRoute: '/simulator?ticket=outlook-not-opening',
    practiceLabel: 'Fix Outlook Profile & Password Reset Tickets',
    focusAdvice:
      'Practice isolating desktop Outlook hangs with `outlook.exe /safe`, reading Entra ID sign-in logs/MFA checks, and verifying SPF/DKIM/DMARC mail flow.',
  },
  Troubleshooting: {
    domain: 'Troubleshooting',
    roadmapRoute: '/roadmap/help-desk-engineer',
    roadmapTitle: 'Helpdesk Engineer Roadmap',
    guideRoute: '/tools',
    guideLabel: 'OSI Network Checklist & Tools Hub',
    practiceRoute: '/simulator',
    practiceLabel: 'Solve All 13 Workplace Tickets',
    focusAdvice:
      'Strengthen scope isolation ("one user vs whole floor"), out-of-band caller verification before password resets, and non-destructive step-by-step verification.',
  },
};

export const SKILL_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Windows (3)
  {
    id: 'sa-win-1',
    domain: 'Windows',
    prompt:
      'Windows Update fails with 0x800f081f ("source files could not be found"). Which repair order fixes both the component store and protected system files safely?',
    options: [
      'Run `sfc /scannow`, then manually delete `C:\\Windows\\WinSxS`',
      'Run `DISM /Online /Cleanup-Image /RestoreHealth` first, then run `sfc /scannow`',
      'Disable the Windows Update service (`wuauserv`) permanently',
      'Reformat the EFI System Partition before checking logs',
    ],
    correctIndex: 1,
    explanation:
      'SFC reads replacement files from the local WinSxS component store. Running DISM /RestoreHealth repairs WinSxS first so SFC can restore corrupted OS binaries.',
  },
  {
    id: 'sa-win-2',
    domain: 'Windows',
    prompt:
      'A user claims they click "Shut down" every night, yet Task Manager CPU Uptime shows 24 days and Excel leaks continue. Why?',
    options: [
      'Windows Fast Startup hibernates the kernel session on Shut Down; clicking Restart performs a full cold kernel reload',
      'Task Manager counts hardware age instead of OS uptime',
      'The CMOS battery controls Windows memory leaks',
      'Only unplugging the power cord while powered on resets RAM',
    ],
    correctIndex: 0,
    explanation:
      'Fast Startup saves the kernel session to hiberfil.sys on Shut Down. Choosing Restart flushes kernel state and resets uptime cleanly.',
  },
  {
    id: 'sa-win-3',
    domain: 'Windows',
    prompt:
      'Before pushing a Dell/Lenovo BIOS firmware update to an encrypted Windows 11 laptop, what prevents a BitLocker recovery key lockout on reboot?',
    options: [
      'Delete the TPM chip inside Device Manager',
      'Suspend BitLocker protection for 1 reboot (`Suspend-BitLocker -RebootCount 1`) before flashing BIOS',
      'Switch UEFI boot mode to Legacy MBR',
      'Rename `C:\\Windows\\System32\\config`',
    ],
    correctIndex: 1,
    explanation:
      'BIOS flashes alter PCR measurements checked by TPM. Suspending BitLocker for 1 reboot lets firmware update safely and re-seals keys automatically afterward.',
  },

  // Networking (3)
  {
    id: 'sa-net-1',
    domain: 'Networking',
    prompt:
      'An employee laptop connects to office WiFi but displays IPv4 `169.254.91.18` with a blank Default Gateway. What failed?',
    options: [
      'DNS failed to translate a website domain name',
      'The laptop failed to reach or complete a lease with a DHCP server (APIPA self-assigned IP)',
      'The laptop SSD is 100% full',
      'HTTPS port 443 was blocked by Chrome',
    ],
    correctIndex: 1,
    explanation:
      '169.254.0.0/16 is APIPA. Windows assigns it automatically only when DHCP Discover/Request receives no response from a DHCP server.',
  },
  {
    id: 'sa-net-2',
    domain: 'Networking',
    prompt:
      '`ping 8.8.8.8` succeeds in 12ms with 0% loss, yet opening `https://portal.microsoft.com` fails with `DNS_PROBE_FINISHED_NXDOMAIN`. Which layer or service is broken?',
    options: [
      'Ethernet cable / Layer 1 physical link',
      'Default gateway routing to the ISP',
      'DNS name resolution on the client or configured resolver',
      'Monitor DisplayPort cable',
    ],
    correctIndex: 2,
    explanation:
      'Successful ICMP to a public IP proves Layer 1–3 routing and internet access work; failures limited to domain names isolate the problem to DNS.',
  },
  {
    id: 'sa-net-3',
    domain: 'Networking',
    prompt:
      'Over a mobile hotspot + IPSec VPN, tiny ICMP pings reach internal servers, yet HTTPS dashboards stall on TLS handshake. Which command confirms an MTU blackhole?',
    options: [
      '`ping 10.20.1.15 -f -l 1400` (Don’t Fragment flag with large payload)',
      '`ipconfig /flushdns`',
      '`arp -d *`',
      '`chkdsk C:`',
    ],
    correctIndex: 0,
    explanation:
      'The `-f` flag sets Don’t Fragment while `-l 1400` tests packet size. "Packet needs to be fragmented but DF set" confirms tunnel overhead requires lowering VPN MTU/MSS.',
  },

  // Hardware (3)
  {
    id: 'sa-hw-1',
    domain: 'Hardware',
    prompt:
      'A laptop fan roars during Teams screen sharing, CPU clock speed drops to 0.79 GHz, and the unit powers off abruptly. What is the root cause?',
    options: [
      'Thermal throttling followed by emergency thermal trip from blocked airflow or dust-clogged heatsink fins',
      'Active Directory password expiration',
      'Missing printer driver on TCP port 9100',
      'DNS cache poisoning',
    ],
    correctIndex: 0,
    explanation:
      'Restricted vents or matted dust cause CPU temperatures near 100°C, forcing PROCHOT throttling (~0.79 GHz) and protective thermal power-off.',
  },
  {
    id: 'sa-hw-2',
    domain: 'Hardware',
    prompt:
      'After a flat CMOS battery resets UEFI defaults, Windows 11 throws `INACCESSIBLE_BOOT_DEVICE` even though the NVMe SSD shows healthy in BIOS. What likely flipped?',
    options: [
      'Storage Controller mode flipped between `AHCI/NVMe` and `RAID On (Intel VMD)` (or UEFI/CSM mismatch)',
      'The keyboard backlight brightness reset to 0%',
      'Windows Firewall turned off ICMP replies',
      'The USB-C docking station lost Ethernet MAC pass-through',
    ],
    correctIndex: 0,
    explanation:
      'Changing SATA/NVMe operation mode prevents the kernel from loading the matching boot-start storage driver (`stornvme.sys` vs `iaStorVD.sys`).',
  },
  {
    id: 'sa-hw-3',
    domain: 'Hardware',
    prompt:
      'A shared HP LaserJet pings cleanly on `192.168.20.85` and shows Ready on its LCD, yet Windows reports "Printer Offline" with 6 stuck jobs. What is your cleanest fix?',
    options: [
      'Unplug the office core switch',
      'Stop `Spooler`, clear orphaned `.SPL`/`.SHD` files in `spool\\PRINTERS`, restart `Spooler`, and uncheck "SNMP Status Enabled" if false offline persists',
      'Assign the printer’s IP address to the user laptop',
      'Delete `C:\\Windows\\System32`',
    ],
    correctIndex: 1,
    explanation:
      'When the network printer responds to ping, clearing wedged local spooler files and disabling flaky SNMP status polling on Standard TCP/IP ports clears false offline states.',
  },

  // Active Directory (3)
  {
    id: 'sa-ad-1',
    domain: 'Active Directory',
    prompt:
      'A user’s AD account locks out again every 15 minutes right after unlocking it. Where do you trace the exact device submitting stale passwords?',
    options: [
      'Security Event ID `4740` ("Caller Computer Name") on the PDC Emulator Domain Controller',
      'Windows Update `SoftwareDistribution` log',
      'Browser cookie settings on the user’s desktop',
      'Router DHCP lease timer',
    ],
    correctIndex: 0,
    explanation:
      'The PDC Emulator logs Security Event ID 4740 for lockouts and populates Caller Computer Name with the source workstation, RDS host, or RADIUS server.',
  },
  {
    id: 'sa-ad-2',
    domain: 'Active Directory',
    prompt:
      'You add a payroll clerk to `SG_Finance_Editors`, and both NTFS Modify + SMB Change permissions are correct, yet they still get Access Denied 2 minutes later. Why?',
    options: [
      'Their current Kerberos logon token caches group SIDs until they sign out and sign back in (or purge tickets & re-authenticate)',
      'Active Directory takes 72 hours to grant file permissions on a single server',
      'BitLocker blocks SMBv3 file shares',
      'Every user must be placed in Domain Admins for file shares',
    ],
    correctIndex: 0,
    explanation:
      'AD security group memberships are evaluated when the Kerberos TGT/logon token is created at sign-in; re-authenticating updates `whoami /groups`.',
  },
  {
    id: 'sa-ad-3',
    domain: 'Active Directory',
    prompt:
      'What happens if you assign `8.8.8.8` as the Secondary DNS server on domain-joined Windows desktops to "add redundancy"?',
    options: [
      'Domain logins, GPO fetches, and `_msdcs` DC discovery intermittently break because `8.8.8.8` cannot resolve internal AD SRV records',
      'Active Directory replication speeds up by 2x',
      'Group Policy automatically converts to Linux bash scripts',
      'BitLocker automatically decrypts the boot drive',
    ],
    correctIndex: 0,
    explanation:
      'Windows alternates/caches non-responsive queries across DNS servers; querying 8.8.8.8 returns NXDOMAIN for internal AD domains (`corp.local`). Only internal AD DNS servers belong on domain NICs.',
  },

  // Microsoft 365 (3)
  {
    id: 'sa-m365-1',
    domain: 'Microsoft 365',
    prompt:
      'Classic Outlook hangs on "Loading Profile..." while Outlook on the Web (OWA) opens instantly. Which command tests if a COM add-in is causing the freeze?',
    options: [
      '`outlook.exe /safe`',
      '`gpupdate /force`',
      '`Remove-MsolUser`',
      '`ipconfig /release`',
    ],
    correctIndex: 0,
    explanation:
      'OWA confirms the cloud mailbox works. Launching `outlook.exe /safe` disables COM add-ins and extensions so you can disable the faulty plugin cleanly.',
  },
  {
    id: 'sa-m365-2',
    domain: 'Microsoft 365',
    prompt:
      'An executive receives an email warning their Microsoft 365 outbound messages are quarantined by partner companies. Which DNS authentication trio prevents spoofing and spam flags?',
    options: [
      'SPF (<=10 lookups) + DKIM cryptographic signing + DMARC policy alignment',
      'APIPA + WINS + NetBIOS',
      'HTTP port 80 + Telnet port 23 + FTP port 21',
      'Disabling MFA + allowing Legacy IMAP',
    ],
    correctIndex: 0,
    explanation:
      'Receiving mail servers evaluate SPF, DKIM signatures, and DMARC domain alignment to verify legitimate Exchange Online senders.',
  },
  {
    id: 'sa-m365-3',
    domain: 'Microsoft 365',
    prompt:
      'An account is suspected of Business Email Compromise (BEC) after a suspicious OAuth/AiTM login. What immediate actions contain the incident?',
    options: [
      'Revoke active refresh sessions (`Revoke-MgUserSignInSession`), reset password, enforce phishing-resistant MFA, and inspect malicious Exchange Inbox forwarding rules',
      'Only clear the user’s Chrome cache and close the ticket',
      'Wait 30 days for the session cookie to expire naturally',
      'Disable Defender Antivirus on the endpoint',
    ],
    correctIndex: 0,
    explanation:
      'Changing a password alone does NOT kill stolen OAuth/refresh tokens or hidden Inbox forwarding rules; revoking sign-in sessions and auditing mail rules is mandatory.',
  },

  // Troubleshooting Methodology (3)
  {
    id: 'sa-trb-1',
    domain: 'Troubleshooting',
    prompt:
      'An unrecognized phone number calls claiming to be a VP who needs an immediate password reset before a meeting. What is the correct helpdesk action?',
    options: [
      'Require out-of-band identity verification (registered MFA push challenge or verified manager callback) before making any account change',
      'Reset the password immediately to a simple default so the VP makes the meeting',
      'Bypass MFA for 24 hours without logging a ticket',
      'Read the user’s current password out loud',
    ],
    correctIndex: 0,
    explanation:
      'High-urgency impersonation calls are a primary entry vector for corporate breaches. Out-of-band verification protects the organization.',
  },
  {
    id: 'sa-trb-2',
    domain: 'Troubleshooting',
    prompt:
      'One user on Floor 2 cannot access the internet, while 30 coworkers on the same Floor 2 WiFi SSID are working normally. Which step comes FIRST?',
    options: [
      'Diagnose that single user’s endpoint (`ipconfig /all`, WiFi profile, DNS) rather than rebooting core office network switches',
      'Power-cycle the main ISP modem for the entire office building',
      'Order a new firewall appliance immediately',
      'Reimage the laptop without running basic checks',
    ],
    correctIndex: 0,
    explanation:
      'Scope isolation comes first: when peers on the same SSID/subnet work fine, restarting shared infrastructure causes an unnecessary outage.',
  },
  {
    id: 'sa-trb-3',
    domain: 'Troubleshooting',
    prompt:
      'You are escalating a complex firewall issue from L1 Helpdesk to the L2 Network team. Which ticket note delivers the fastest resolution?',
    options: [
      '"Internet broken, please fix."',
      'Clear Symptom, Scope (single host vs subnet), Exact Commands/Outputs already tested (`ipconfig`, `tracert`, `Test-NetConnection`), and what changed recently',
      '"User rebooted twice, unknown error."',
      'Paste 50 pages of unedited system logs without stating the symptom',
    ],
    correctIndex: 1,
    explanation:
      'Structured escalation notes prevent L2 engineers from repeating basic L1 steps and dramatically reduce Mean Time to Resolution (MTTR).',
  },
];

export function evaluateSkillAssessment(
  answers: Record<string, number>,
  nowIso: string = new Date().toISOString()
): SkillAssessmentReport {
  const domainScores: DomainScoreSummary[] = ASSESSMENT_DOMAINS.map((domain) => {
    const qs = SKILL_ASSESSMENT_QUESTIONS.filter((q) => q.domain === domain);
    const correct = qs.reduce(
      (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
      0
    );
    const total = qs.length;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    const band: DomainScoreSummary['band'] =
      percent >= 75 ? 'Job-Ready' : percent >= 50 ? 'Developing' : 'Needs Foundation';

    return {
      domain,
      correct,
      total,
      percent,
      band,
      recommendation: DOMAIN_RECOMMENDATION_MAP[domain],
    };
  });

  const totalCorrect = domainScores.reduce((acc, d) => acc + d.correct, 0);
  const totalQuestions = domainScores.reduce((acc, d) => acc + d.total, 0);
  const overallPercent =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  const readinessTier: SkillAssessmentReport['readinessTier'] =
    overallPercent >= 80
      ? 'L2 / Junior SysAdmin Ready'
      : overallPercent >= 55
      ? 'L1 Helpdesk Ready'
      : 'IT Support Foundation';

  // Sort ascending by score so weakest domains appear first for study prioritization
  const sortedWeakestFirst = [...domainScores].sort((a, b) => a.percent - b.percent);
  const weakestDomains = sortedWeakestFirst.filter((d) => d.percent < 100).slice(0, 3);
  const primaryFocus = weakestDomains[0] || sortedWeakestFirst[0];

  const recommendedRoadmapRoute =
    overallPercent < 55
      ? '/roadmap/it-support-beginner'
      : primaryFocus.recommendation.roadmapRoute;
  const recommendedRoadmapTitle =
    overallPercent < 55
      ? 'IT Support Beginner Roadmap'
      : primaryFocus.recommendation.roadmapTitle;

  return {
    completedAt: nowIso,
    totalCorrect,
    totalQuestions,
    overallPercent,
    readinessTier,
    domainScores,
    weakestDomains: weakestDomains.length > 0 ? weakestDomains : [sortedWeakestFirst[0]],
    recommendedRoadmapRoute,
    recommendedRoadmapTitle,
  };
}

export function loadSavedSkillAssessment(): SkillAssessmentReport | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SKILL_ASSESSMENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SkillAssessmentReport> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      typeof parsed.completedAt !== 'string' ||
      typeof parsed.totalCorrect !== 'number' ||
      !Number.isFinite(parsed.totalCorrect) ||
      typeof parsed.totalQuestions !== 'number' ||
      !Number.isFinite(parsed.totalQuestions) ||
      typeof parsed.overallPercent !== 'number' ||
      !Number.isFinite(parsed.overallPercent) ||
      typeof parsed.readinessTier !== 'string' ||
      typeof parsed.recommendedRoadmapRoute !== 'string' ||
      typeof parsed.recommendedRoadmapTitle !== 'string' ||
      !Array.isArray(parsed.domainScores) ||
      parsed.domainScores.length !== 6 ||
      !Array.isArray(parsed.weakestDomains)
    ) {
      return null;
    }

    const validDomains = parsed.domainScores.every(
      (d) =>
        Boolean(d) &&
        typeof d === 'object' &&
        typeof d.domain === 'string' &&
        typeof d.correct === 'number' &&
        typeof d.total === 'number' &&
        typeof d.percent === 'number' &&
        Boolean(d.recommendation) &&
        typeof d.recommendation.roadmapRoute === 'string'
    );
    if (!validDomains) return null;

    return parsed as SkillAssessmentReport;
  } catch {
    return null;
  }
}

export function saveSkillAssessment(report: SkillAssessmentReport): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SKILL_ASSESSMENT_STORAGE_KEY, JSON.stringify(report));
    window.dispatchEvent(new CustomEvent('itsupport-assessment-updated'));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearSavedSkillAssessment(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SKILL_ASSESSMENT_STORAGE_KEY);
  } catch {
    // Ignore storage access issues
  }
  try {
    window.dispatchEvent(new CustomEvent('itsupport-assessment-updated'));
  } catch {
    // Ignore dispatch errors
  }
}
