import { ITCategory } from '../types';

export interface CareerRoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  duration: string;
  summary: string;
  skills: string[];
  handsOnLab: string;
  commands: string[];
  linkedIssueCategory: ITCategory;
  linkedLessonId?: string;
  linkedLabId?: string;
}

export interface CareerRoadmapDefinition {
  id: string;
  slug: string;
  route: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  metaDescription: string;
  targetRoles: string[];
  certifications: string[];
  estimatedDuration: string;
  difficultyRange: string;
  courseLevel: string;
  accent: 'cyan' | 'purple' | 'emerald' | 'amber';
  primaryGuideRoute: { label: string; to: string };
  quizModeId: string;
  phases: CareerRoadmapPhase[];
  faqs: { question: string; answer: string }[];
}

export const CAREER_ROADMAPS: CareerRoadmapDefinition[] = [
  {
    id: 'help-desk-engineer',
    slug: 'help-desk-engineer',
    route: '/roadmap/help-desk-engineer',
    shortTitle: 'Help Desk Engineer',
    title: 'Help Desk Engineer Roadmap',
    subtitle:
      'Go from zero IT experience to confident L1/L2 Help Desk Engineer—covering workstation triage, ticketing SLAs, networking isolation, Microsoft 365, printers, and live call etiquette.',
    metaDescription:
      'Complete Help Desk Engineer Roadmap for 2026: 5 structured career phases covering CompTIA A+, Windows 11 triage, TCP/IP & DNS, Active Directory password/lockout workflows, and ITIL ticketing.',
    targetRoles: ['IT Help Desk Technician (L1)', 'Service Desk Analyst', 'Desktop Support Specialist'],
    certifications: ['CompTIA A+ (Core 1 & 2)', 'ITIL 4 Foundation', 'Microsoft MS-900'],
    estimatedDuration: '6 – 10 Weeks',
    difficultyRange: 'Beginner → Intermediate',
    courseLevel: 'Beginner to Career-Ready L1/L2',
    accent: 'cyan',
    primaryGuideRoute: { label: 'IT For Absolute Beginners (25 Lessons)', to: '/beginners' },
    quizModeId: 'windows',
    phases: [
      {
        id: 'hd-phase-1',
        phaseNumber: 1,
        title: 'Computer Hardware, Peripherals & Print Queues',
        duration: 'Week 1–2',
        summary:
          'Diagnose slow boots, RAM/SSD wear, USB-C docking displays, and clear wedged Windows Print Spooler queues without guessing.',
        skills: [
          'BIOS/UEFI boot order & SMART storage checks',
          'Standard TCP/IP Printer Ports vs WSD ports',
          'Thermal throttling & Task Manager resource bottlenecks',
        ],
        handsOnLab:
          'Practice clearing stuck .SHD/.SPL spooler files cleanly and inspecting disk health in the Simulator.',
        commands: ['net stop spooler', 'powercfg /batteryreport', 'wmic diskdrive get status'],
        linkedIssueCategory: 'Laptop & Desktop Hardware',
        linkedLessonId: 'what-is-ram',
      },
      {
        id: 'hd-phase-2',
        phaseNumber: 2,
        title: 'First-Response Network & WiFi Isolation',
        duration: 'Week 3–4',
        summary:
          'Isolate "WiFi connected, no internet" tickets in under 3 minutes by checking IP lease, gateway, WAN ping, and DNS resolution.',
        skills: [
          'APIPA (169.254.x.x) vs valid DHCP leases',
          'Gateway ping vs 1.1.1.1 vs nslookup isolation',
          'VPN client disconnects & split-DNS checks',
        ],
        handsOnLab:
          'Step through the animated Packet Flow and DNS Resolution labs in the Visual IT Learning Lab.',
        commands: ['ipconfig /all', 'ipconfig /flushdns', 'ping 1.1.1.1', 'nslookup microsoft.com'],
        linkedIssueCategory: 'Networking & TCP/IP',
        linkedLabId: 'dns-lookup',
      },
      {
        id: 'hd-phase-3',
        phaseNumber: 3,
        title: 'Windows 10/11 OS & Microsoft 365 Outlook Fixes',
        duration: 'Week 5–6',
        summary:
          'Resolve temporary user profiles, broken Windows Updates, corrupt Outlook OST files, and Teams audio/auth loops cleanly.',
        skills: [
          'DISM /RestoreHealth followed by sfc /scannow',
          'Outlook Safe Mode (`outlook.exe /safe`) & profile rebuilds',
          'Credential Manager cleanup & MFA sign-in resets',
        ],
        handsOnLab:
          'Solve the Outlook Crash & Slow PC tickets inside the Real-World Ticket Simulator.',
        commands: ['DISM /Online /Cleanup-Image /RestoreHealth', 'sfc /scannow', 'outlook.exe /safe'],
        linkedIssueCategory: 'Microsoft 365',
        linkedLessonId: 'what-is-an-operating-system',
      },
      {
        id: 'hd-phase-4',
        phaseNumber: 4,
        title: 'Active Directory Support & Caller Security',
        duration: 'Week 7–8',
        summary:
          'Perform out-of-band MFA identity verification before password resets, trace Event ID 4740 account lockouts, and refresh GPOs.',
        skills: [
          'Out-of-band caller verification (preventing social engineering)',
          'Unlocking AD accounts & finding Caller Computer Name',
          'Forcing Group Policy updates & reading gpresult',
        ],
        handsOnLab:
          'Practice verifying Active Directory secure channel health and inspecting user permissions.',
        commands: ['whoami /all', 'gpupdate /force', 'gpresult /r'],
        linkedIssueCategory: 'Active Directory',
        linkedLabId: 'ad-authentication',
      },
      {
        id: 'hd-phase-5',
        phaseNumber: 5,
        title: 'ITIL Ticketing, SLA Triage & Interview Readiness',
        duration: 'Week 9–10',
        summary:
          'Write clean Symptom → Root Cause → Action → Verification ticket notes, prioritize Incidents vs Service Requests, and ace L1 interviews.',
        skills: [
          'Impact × Urgency SLA prioritization',
          'Clean escalation handoffs to L2/Network teams',
          'Mastering top 55 scenario-based interview questions',
        ],
        handsOnLab:
          'Score 80%+ across the Scenario Quiz and complete L1 Support Interview Questions.',
        commands: ['systeminfo', 'msinfo32', 'eventvwr.msc'],
        linkedIssueCategory: 'IT Helpdesk & Ticketing',
      },
    ],
    faqs: [
      {
        question: 'Can I start the Help Desk Engineer Roadmap with zero IT background?',
        answer:
          'Yes. Phase 1 begins with everyday computer hardware and simple analogies, linking directly to our 25 Beginner Lessons so complete newcomers build confidence step by step.',
      },
      {
        question: 'What certifications match this Help Desk Engineer Roadmap?',
        answer:
          'Completing all 5 phases aligns directly with CompTIA A+ (220-1101/1102), ITIL 4 Foundation ticketing workflows, and Microsoft 365 Certified: Fundamentals (MS-900).',
      },
      {
        question: 'How long does it take to become job-ready for L1 Help Desk?',
        answer:
          'With 1 hour of daily hands-on practice across our 325+ runbooks, CLI trainer, and 10 ticket simulations, most learners reach L1 interview readiness in 6 to 10 weeks.',
      },
    ],
  },
  {
    id: 'windows-support',
    slug: 'windows-support',
    route: '/roadmap/windows-support',
    shortTitle: 'Windows Support',
    title: 'Windows Support Roadmap',
    subtitle:
      'Master Windows 10 & Windows 11 internals—from UEFI/GPT boot repairs, BitLocker TPM keys, and WinSxS servicing to Event Viewer forensics, Registry safety, and BSOD dump analysis.',
    metaDescription:
      'Step-by-step Windows Support Roadmap covering Windows 10/11 boot repair, DISM & SFC, Event Viewer IDs, BitLocker recovery, BSOD debugging, and Intune/Autopilot enrollment.',
    targetRoles: ['Windows Desktop Support Engineer', 'Modern Workplace Technician', 'L2 Endpoint Engineer'],
    certifications: ['Microsoft MD-102 (Endpoint Administrator)', 'CompTIA A+ Core 2'],
    estimatedDuration: '6 – 8 Weeks',
    difficultyRange: 'Beginner → Advanced',
    courseLevel: 'Windows 10/11 Endpoint Mastery',
    accent: 'cyan',
    primaryGuideRoute: { label: 'Windows Troubleshooting Guide', to: '/windows-troubleshooting' },
    quizModeId: 'windows',
    phases: [
      {
        id: 'win-phase-1',
        phaseNumber: 1,
        title: 'OS Architecture, Services, Task Manager & Startup',
        duration: 'Week 1–2',
        summary:
          'Understand Windows services vs background processes, startup bloat, WMI health, and Safe Mode diagnostics.',
        skills: [
          'services.msc dependencies & Delayed Start tuning',
          'Clean Boot troubleshooting via msconfig',
          'Identifying locking PIDs via netstat & Task Manager',
        ],
        handsOnLab: 'Practice isolating high CPU/RAM processes and port-locking PIDs in Commands Trainer.',
        commands: ['tasklist /svc', 'netstat -ano', 'msinfo32'],
        linkedIssueCategory: 'Windows 10 & Windows 11',
        linkedLessonId: 'what-is-an-operating-system',
      },
      {
        id: 'win-phase-2',
        phaseNumber: 2,
        title: 'System File Repair, Windows Update & WinSxS Health',
        duration: 'Week 3–4',
        summary:
          'Fix Windows Update error codes (0x80070005, 0x800f081f) by resetting SoftwareDistribution and repairing WinSxS with DISM before SFC.',
        skills: [
          'DISM /RestoreHealth -> sfc /scannow order of operations',
          'SoftwareDistribution & Catroot2 cache resets',
          'Reclaiming superseded WinSxS space safely',
        ],
        handsOnLab:
          'Run the Windows Update & Slow Computer runbooks and verify each repair command.',
        commands: [
          'DISM /Online /Cleanup-Image /RestoreHealth',
          'sfc /scannow',
          'Dism.exe /online /Cleanup-Image /StartComponentCleanup',
        ],
        linkedIssueCategory: 'Windows 10 & Windows 11',
      },
      {
        id: 'win-phase-3',
        phaseNumber: 3,
        title: 'UEFI Boot Repair, BitLocker & Temporary Profiles',
        duration: 'Week 5–6',
        summary:
          'Recover unbootable GPT EFI partitions with bcdboot, suspend BitLocker before BIOS updates, and repair .bak SID profiles in Registry.',
        skills: [
          'WinRE bcdboot / bootrec EFI partition rebuilds',
          'TPM PCR 0/2/4/7/11 & Suspend-BitLocker rules',
          'ProfileList .bak SID Registry recovery',
        ],
        handsOnLab:
          'Walk through the UEFI Bootloader Visual Lab to see every stage from Power On to Winlogon.',
        commands: ['bcdboot C:\\Windows /s S: /f UEFI', 'manage-bde -status', 'regedit'],
        linkedIssueCategory: 'Windows 10 & Windows 11',
        linkedLabId: 'windows-boot',
      },
      {
        id: 'win-phase-4',
        phaseNumber: 4,
        title: 'BSOD Minidumps, Event Viewer & Intune Autopilot',
        duration: 'Week 7–8',
        summary:
          'Read System Event IDs (41, 1001, 6008), inspect faulting .sys drivers in C:\\Windows\\Minidump, and verify Hybrid Entra PRT tokens.',
        skills: [
          'Minidump kernel driver isolation vs reimaging',
          'dsregcmd /status SSO & PRT health validation',
          'Autopilot SSL inspection bypass troubleshooting',
        ],
        handsOnLab:
          'Practice BSOD & Kernel Error runbooks and review Windows Server/Endpoint interview questions.',
        commands: ['dsregcmd /status', 'Get-WinEvent -LogName System -MaxEvents 20', 'chkdsk C: /f'],
        linkedIssueCategory: 'Windows 10 & Windows 11',
      },
    ],
    faqs: [
      {
        question: 'Why must DISM run before SFC on broken Windows machines?',
        answer:
          'System File Checker (sfc /scannow) copies clean files from the local WinSxS component store. If WinSxS is also damaged, SFC fails until DISM repairs the component store first.',
      },
      {
        question: 'Does this Windows Support Roadmap cover Windows 11 Autopilot and BitLocker?',
        answer:
          'Yes. Phase 3 and Phase 4 cover BitLocker TPM recovery prevention (Suspend-BitLocker), UEFI EFI partition recovery, and Hybrid Entra/Autopilot diagnostics via dsregcmd /status.',
      },
    ],
  },
  {
    id: 'networking',
    slug: 'networking',
    route: '/roadmap/networking',
    shortTitle: 'Networking',
    title: 'Networking Roadmap',
    subtitle:
      'Build rock-solid packet-level intuition—from OSI 7-layer troubleshooting, IPv4 CIDR subnetting, and DHCP DORA to DNS hierarchies, 802.1Q VLAN trunks, WiFi RF tuning, and VPN MTU debugging.',
    metaDescription:
      'Complete Networking Roadmap for IT engineers: OSI troubleshooting, IPv4 CIDR subnetting calculator labs, DHCP Relay, DNS records, VLAN switching, and IPSec VPN MTU tuning.',
    targetRoles: ['Network Support Technician', 'Junior Network Engineer', 'NOC Analyst'],
    certifications: ['CompTIA Network+ (N10-009)', 'Cisco CCNA (200-301)'],
    estimatedDuration: '8 – 12 Weeks',
    difficultyRange: 'Beginner → Advanced',
    courseLevel: 'TCP/IP & Enterprise Switching Track',
    accent: 'purple',
    primaryGuideRoute: { label: 'Networking Solutions Guide', to: '/networking-solutions' },
    quizModeId: 'networking',
    phases: [
      {
        id: 'net-phase-1',
        phaseNumber: 1,
        title: 'OSI Model, ARP, Cabling & Physical Link Isolation',
        duration: 'Week 1–2',
        summary:
          'Separate Layer 1 cable/SFP faults and Layer 2 MAC/ARP/STP issues from upper-layer routing bugs in seconds.',
        skills: [
          'Bottom-up vs Top-down OSI triage',
          'ARP resolution & MAC address table flapping',
          'WiFi 2.4 GHz (1/6/11) vs 5/6 GHz channel width',
        ],
        handsOnLab:
          'Watch the Packet Flow & WiFi Router NAT animations inside the Visual IT Learning Lab.',
        commands: ['arp -a', 'getmac /v', 'netsh wlan show interfaces'],
        linkedIssueCategory: 'WiFi & LAN',
        linkedLabId: 'packet-flow',
      },
      {
        id: 'net-phase-2',
        phaseNumber: 2,
        title: 'IPv4 CIDR Subnetting, Gateways & Routing Tables',
        duration: 'Week 3–5',
        summary:
          'Master subnet masks (/24 through /30), usable host ranges, private RFC 1918 space, NAT, and workstation route metrics.',
        skills: [
          'Instant CIDR host & broadcast calculation',
          'Multi-homed NIC routing table conflicts',
          'ICMP tracert vs TCP port path verification',
        ],
        handsOnLab:
          'Use our live Subnet & CIDR Calculator in Networking Tools to split a /22 corporate block.',
        commands: ['ipconfig /all', 'route print', 'tracert 8.8.8.8', 'Test-NetConnection -Port 443'],
        linkedIssueCategory: 'Networking & TCP/IP',
        linkedLessonId: 'what-is-an-ip-address',
      },
      {
        id: 'net-phase-3',
        phaseNumber: 3,
        title: 'DHCP DORA, IP Helper Relays & Enterprise DNS',
        duration: 'Week 6–8',
        summary:
          'Trace Discover-Offer-Request-Acknowledge across routed VLANs and resolve split-brain DNS, PTR, MX, SPF/DKIM, and SRV lookups.',
        skills: [
          'DHCP Relay (`ip helper-address`) across SVIs',
          'A, AAAA, CNAME, MX, TXT, PTR & `_msdcs` SRV records',
          'Resolving stale DNS cache & NXDOMAIN poisoning',
        ],
        handsOnLab:
          'Run through the DHCP DORA & DNS Resolution animated simulations step-by-step.',
        commands: ['ipconfig /release', 'ipconfig /renew', 'nslookup -type=mx gmail.com', 'Resolve-DnsName'],
        linkedIssueCategory: 'DNS & DHCP',
        linkedLabId: 'dhcp-dora',
      },
      {
        id: 'net-phase-4',
        phaseNumber: 4,
        title: 'VLAN Trunks, Firewalls & VPN MTU Blackholes',
        duration: 'Week 9–12',
        summary:
          'Configure matching 802.1Q Native VLANs, audit TCP/UDP ports, and eliminate IPSec/SSL VPN packet fragmentation hangs.',
        skills: [
          'Access vs 802.1Q Trunk ports & Native VLAN alignment',
          'Path MTU Discovery (`ping -f -l 1472`) & MSS clamping',
          'Zero-trust split-tunnel VPN DNS leaks',
        ],
        handsOnLab:
          'Simulate a VPN MTU Blackhole inside Visual Lab and solve the Remote VPN Simulator ticket.',
        commands: ['ping -f -l 1472 10.0.0.1', 'netstat -ano | findstr :443', 'ss -tulpn'],
        linkedIssueCategory: 'VPN & Remote Access',
        linkedLabId: 'vpn-tunnel',
      },
    ],
    faqs: [
      {
        question: 'Do I need physical Cisco switches to follow this Networking Roadmap?',
        answer:
          'No. Every phase pairs conceptual explanations with our built-in Subnet Calculator, Common Ports Reference, Visual Packet Flow Labs, and simulated CLI Terminal right in your browser.',
      },
      {
        question: 'Why does ICMP ping work when websites hang over a VPN?',
        answer:
          'VPN encryption headers reduce the maximum packet size below 1500 bytes. Tiny pings succeed while full TLS packets with Don’t Fragment set are silently dropped—covered in Phase 4.',
      },
    ],
  },
  {
    id: 'linux',
    slug: 'linux',
    route: '/roadmap/linux',
    shortTitle: 'Linux Systems',
    title: 'Linux Roadmap',
    subtitle:
      'Gain production confidence on Ubuntu, Debian, and RHEL/Rocky Linux—covering filesystem permissions, systemd logs, disk & inode rescues, LVM online resizing, SSH hardening, and SELinux.',
    metaDescription:
      'Practical Linux Roadmap for IT Support & SysAdmins: permissions, systemd & journalctl debugging, inode/lsof disk rescue, LVM live expansion, SSH keys, and SELinux booleans.',
    targetRoles: ['Linux Systems Administrator', 'Cloud Infrastructure Engineer', 'DevOps Support Engineer'],
    certifications: ['CompTIA Linux+ (XK0-005)', 'Red Hat RHCSA (EX200)', 'LPIC-1'],
    estimatedDuration: '8 – 10 Weeks',
    difficultyRange: 'Beginner → Advanced',
    courseLevel: 'Ubuntu & RHEL Systems Track',
    accent: 'emerald',
    primaryGuideRoute: { label: 'Linux Troubleshooting Guide', to: '/linux-troubleshooting' },
    quizModeId: 'scenario',
    phases: [
      {
        id: 'lin-phase-1',
        phaseNumber: 1,
        title: 'Linux Filesystem, Ownership & Exact Permissions',
        duration: 'Week 1–2',
        summary:
          'Navigate FHS directories (`/etc`, `/var/log`, `/proc`), configure `chmod`/`chown` safely, and understand why `777` breaks OpenSSH.',
        skills: [
          'Octal vs symbolic chmod & sticky bits',
          'OpenSSH StrictModes (~/.ssh 700, authorized_keys 600)',
          'Finding huge files & searching configs with grep/find',
        ],
        handsOnLab:
          'Practice `ls -la`, `chmod 600`, and `grep` scenarios inside the CLI Commands Trainer.',
        commands: ['ls -la /var/log', 'chmod 700 ~/.ssh', 'chown -R app:app /srv/app'],
        linkedIssueCategory: 'Linux',
      },
      {
        id: 'lin-phase-2',
        phaseNumber: 2,
        title: 'Systemd Units, Journalctl & Process Forensics',
        duration: 'Week 3–4',
        summary:
          'Troubleshoot failed daemons (`nginx`, `postgresql`, `docker`), tail live unit logs, and catch Linux OOM Killer terminations.',
        skills: [
          'systemctl status / restart / enable / daemon-reload',
          'journalctl -u service -xe & boot log filtering',
          'Spotting OOM Killer events in dmesg & free -h',
        ],
        handsOnLab:
          'Work through Linux service outage runbooks and inspect Linux interview scenario #4.',
        commands: ['systemctl status nginx', 'journalctl -xeu nginx', 'dmesg -T | grep -i oom'],
        linkedIssueCategory: 'Linux',
      },
      {
        id: 'lin-phase-3',
        phaseNumber: 3,
        title: 'Storage, Inode Exhaustion, /etc/fstab & LVM Rescue',
        duration: 'Week 5–7',
        summary:
          'Fix "No space left on device" caused by 100% inodes or deleted-but-open log files, test `/etc/fstab` safely, and expand LVM live.',
        skills: [
          'df -h vs df -i (inode exhaustion) vs lsof +L1',
          'Safe /etc/fstab UUID mounts + mandatory `mount -a`',
          'Online PV -> VG -> LV expansion (`lvextend -r`)',
        ],
        handsOnLab:
          'Master all 5 Linux troubleshooting questions and verify storage commands safely.',
        commands: ['df -h', 'df -i', 'sudo lsof +L1', 'sudo mount -a', 'lvextend -r -l +100%FREE'],
        linkedIssueCategory: 'Storage & Disk Management',
      },
      {
        id: 'lin-phase-4',
        phaseNumber: 4,
        title: 'Linux Networking, Firewalls (UFW/firewalld) & SELinux',
        duration: 'Week 8–10',
        summary:
          'Audit listening sockets with `ss -tulpn`, expose ports cleanly in `ufw` or `firewall-cmd`, and fix SELinux denials without disabling enforcing mode.',
        skills: [
          'ss -tulpn vs legacy netstat on modern distros',
          'firewalld zones vs UFW rules',
          'SELinux booleans (`setsebool -P`) & file contexts (`restorecon`)',
        ],
        handsOnLab:
          'Walk through SELinux Nginx 502/Permission Denied runbooks and test port audits.',
        commands: ['ss -tulpn', 'sudo ufw status numbered', 'sudo setsebool -P httpd_can_network_connect 1'],
        linkedIssueCategory: 'Antivirus & Firewall',
      },
    ],
    faqs: [
      {
        question: 'Which Linux distributions does this roadmap cover?',
        answer:
          'All phases cover both Debian/Ubuntu (apt, ufw, AppArmor) and RHEL/Rocky/AlmaLinux (dnf, firewalld, SELinux) patterns so you are prepared for any enterprise server environment.',
      },
      {
        question: 'Why does df -h say 100% full when du -sh shows only 40% used?',
        answer:
          'A running process is still holding an open file descriptor to a deleted log file. Running `sudo lsof +L1` locates the process so reloading it frees the space immediately.',
      },
    ],
  },
  {
    id: 'active-directory',
    slug: 'active-directory',
    route: '/roadmap/active-directory',
    shortTitle: 'Active Directory',
    title: 'Active Directory Roadmap',
    subtitle:
      'Become the go-to identity engineer—mastering Domain Controllers, DNS `_msdcs` SRV records, Kerberos vs NTLM, 5 FSMO roles, Group Policy LSDOU precedence, Event ID 4740 lockouts, and Hybrid Entra Sync.',
    metaDescription:
      'Active Directory Roadmap for IT professionals: Domain Controllers, FSMO roles, AD DNS rules, repadmin/dcdiag health checks, Group Policy MS16-072 delegation, and LAPS security.',
    targetRoles: ['Active Directory Administrator', 'L2/L3 Infrastructure Engineer', 'Identity & Access Engineer'],
    certifications: ['Microsoft AZ-800 (Hybrid Server)', 'MS-900 / SC-300'],
    estimatedDuration: '6 – 9 Weeks',
    difficultyRange: 'Intermediate → Advanced',
    courseLevel: 'Enterprise Identity & GPO Track',
    accent: 'purple',
    primaryGuideRoute: { label: 'Active Directory Guide', to: '/active-directory-guide' },
    quizModeId: 'active-directory',
    phases: [
      {
        id: 'ad-phase-1',
        phaseNumber: 1,
        title: 'AD DS Structure, OUs, Security Groups & AD DNS Rules',
        duration: 'Week 1–2',
        summary:
          'Organize Forests, Domains, OUs, and RBAC groups (AGDLP), and enforce the #1 rule: domain clients must never use 8.8.8.8 as secondary DNS.',
        skills: [
          'Forest, Domain, Tree, Site & OU hierarchy',
          'AGDLP group nesting & `_msdcs` SRV records',
          'Why external secondary DNS breaks domain logins',
        ],
        handsOnLab:
          'Trace the Active Directory Kerberos Login flow in the Visual IT Learning Lab.',
        commands: ['nltest /dsgetdc:corp.local', 'nslookup -type=srv _ldap._tcp.dc._msdcs.corp.local'],
        linkedIssueCategory: 'Active Directory',
        linkedLabId: 'ad-authentication',
      },
      {
        id: 'ad-phase-2',
        phaseNumber: 2,
        title: 'Workstation Trust Repair, Event 4740 Lockouts & LAPS',
        duration: 'Week 3–4',
        summary:
          'Fix broken domain trust relationships without unjoining, trace repeating lockouts via Event ID 4740 on the PDC Emulator, and deploy Windows LAPS.',
        skills: [
          'Repairing machine secrets (`Test-ComputerSecureChannel -Repair`)',
          'Forensic lockout tracing (`Event ID 4740` Caller Computer Name)',
          'Eliminating shared local admin passwords with Windows LAPS',
        ],
        handsOnLab:
          'Solve the Domain Account Lockout & Trust Failure scenarios in Real-World IT Simulator.',
        commands: ['Test-ComputerSecureChannel -Repair', 'net user jdoe /domain', 'quser'],
        linkedIssueCategory: 'Active Directory',
      },
      {
        id: 'ad-phase-3',
        phaseNumber: 3,
        title: 'Group Policy (GPO) LSDOU Precedence & MS16-072',
        duration: 'Week 5–6',
        summary:
          'Design conflict-free GPOs across Local, Site, Domain, and OU layers, configure Loopback & WMI filters, and keep Domain Computers Read access intact.',
        skills: [
          'LSDOU order, Block Inheritance vs Enforced',
          'Security Filtering & MS16-072 Domain Computers Read permission',
          'Auditing winning policies via gpresult HTML reports',
        ],
        handsOnLab:
          'Inspect Group Policy runbooks and complete all Active Directory interview questions.',
        commands: ['gpupdate /force', 'gpresult /h C:\\temp\\gpo.html', 'Get-GPOReport -All -ReportType Html'],
        linkedIssueCategory: 'Group Policy',
      },
      {
        id: 'ad-phase-4',
        phaseNumber: 4,
        title: 'FSMO Roles, DC Replication, NTP Skew & Entra Connect',
        duration: 'Week 7–9',
        summary:
          'Audit multi-DC SYSVOL/AD replication with repadmin & dcdiag, enforce NTP on the PDC Emulator to prevent Kerberos clock skew, and sync cleanly to Entra ID.',
        skills: [
          '5 FSMO roles (Schema, Domain Naming, PDC, RID, Infrastructure)',
          'Replication health (`repadmin /replsummary` & `dcdiag`)',
          'Entra Connect Delta sync & `proxyAddresses` SoA rules',
        ],
        handsOnLab:
          'Review Microsoft 365 Hybrid Identity & AD replication runbooks.',
        commands: ['repadmin /replsummary', 'dcdiag /v', 'w32tm /query /status', 'Start-ADSyncSyncCycle -PolicyType Delta'],
        linkedIssueCategory: 'Active Directory',
      },
    ],
    faqs: [
      {
        question: 'Why did my GPO stop working after I removed Authenticated Users from Security Filtering?',
        answer:
          'Since MS16-072, Group Policy reads GPO files using the computer account security context. Always grant Read permission (without Apply) to Domain Computers or Authenticated Users in the Delegation tab.',
      },
      {
        question: 'Where do I look first when a user keeps getting locked out every 15 minutes?',
        answer:
          'Query Security Event ID 4740 on the PDC Emulator Domain Controller and read the Caller Computer Name field to find the exact PC, RDS session, or phone caching old credentials.',
      },
    ],
  },
  {
    id: 'system-administrator',
    slug: 'system-administrator',
    route: '/roadmap/system-administrator',
    shortTitle: 'System Administrator',
    title: 'System Administrator Roadmap',
    subtitle:
      'Transition from ticket triage to infrastructure ownership—covering Windows Server & Linux production ops, Hyper-V/VMware, 3-2-1-1-0 immutable backups, Microsoft 365 governance, Azure networking, and automation.',
    metaDescription:
      'End-to-end System Administrator Roadmap covering Windows Server, Linux LVM, Hyper-V/VMware snapshot discipline, 3-2-1-1-0 immutable backups, Azure VNets, and Zero-Trust security.',
    targetRoles: ['System Administrator', 'Infrastructure Engineer', 'Cloud & Hybrid Ops Admin'],
    certifications: ['Microsoft AZ-104 & AZ-800', 'CompTIA Security+ (SY0-701)', 'RHCSA'],
    estimatedDuration: '12 – 18 Weeks',
    difficultyRange: 'Intermediate → Advanced',
    courseLevel: 'Full-Stack Infrastructure Ownership',
    accent: 'amber',
    primaryGuideRoute: { label: 'Windows Server & Azure Guides', to: '/windows-server-guide' },
    quizModeId: 'scenario',
    phases: [
      {
        id: 'sa-phase-1',
        phaseNumber: 1,
        title: 'Windows Server, SMB/NTFS, IIS & Failover Quorum',
        duration: 'Week 1–4',
        summary:
          'Operate core server workloads—keeping SMB Share vs NTFS permissions clean, recovering IIS 503 App Pools, stabilizing VSS writers, and maintaining Failover Cluster Witnesses.',
        skills: [
          'Most-restrictive NTFS + SMB permission design',
          'Live VSS Writer recovery without server reboots',
          '2-Node Cluster Witness quorum rules',
        ],
        handsOnLab:
          'Explore Windows Server Guide runbooks and test server health workflows.',
        commands: ['vssadmin list writers', 'Restart-Service NlaSvc -Force', 'Set-ClusterQuorum -CloudWitness'],
        linkedIssueCategory: 'Windows Server',
      },
      {
        id: 'sa-phase-2',
        phaseNumber: 2,
        title: 'Virtualization, Storage & 3-2-1-1-0 Immutable Backups',
        duration: 'Week 5–8',
        summary:
          'Manage Hyper-V/VMware datastores without lingering delta snapshots, schedule SQL Transaction Log backups, and build ransomware-resistant 3-2-1-1-0 immutable backups.',
        skills: [
          'Why RAID is availability (not backup) & snapshot hygiene',
          'SQL Server FULL recovery `.ldf` log truncation',
          '3-2-1-1-0 immutable backups & automated test restores',
        ],
        handsOnLab:
          'Complete System Administrator interview prep track and Storage/Backup runbooks.',
        commands: ['Get-VM', 'Get-PhysicalDisk', 'vssadmin list shadows'],
        linkedIssueCategory: 'Backup & Recovery',
      },
      {
        id: 'sa-phase-3',
        phaseNumber: 3,
        title: 'Microsoft 365 Security, Email Auth & Linux Ops',
        duration: 'Week 9–13',
        summary:
          'Enforce Conditional Access & Phishing-Resistant MFA, configure SPF/DKIM/DMARC alignment, handle BEC token revocations, and administer production Linux servers.',
        skills: [
          'SPF <= 10 lookups + DKIM + DMARC enforcement',
          'AiTM / BEC post-breach session revocation & audit logs',
          'Linux systemd, LVM storage, and SELinux hardening',
        ],
        handsOnLab:
          'Run through the Microsoft 365 & Linux Troubleshooting Guides side by side.',
        commands: ['Revoke-MgUserSignInSession', 'Get-InboxRule -IncludeHidden', 'journalctl -p err -b'],
        linkedIssueCategory: 'Microsoft 365',
      },
      {
        id: 'sa-phase-4',
        phaseNumber: 4,
        title: 'Azure Cloud VNets, RBAC, Phased Rollouts & Zero Trust',
        duration: 'Week 14–18',
        summary:
          'Design hub-spoke Azure Virtual Networks, separate Control Plane vs Data Plane RBAC, deploy GPO/Intune rings (Ring 0/1/2), and eliminate expired client secrets with Managed Identities.',
        skills: [
          'Non-transitive Azure VNet Peering & UDR hub routing',
          'Private Endpoint DNS resolution via Private Resolver',
          'Phased Ring 0/1/2 change deployment & rollback plans',
        ],
        handsOnLab:
          'Explore Azure & Cloud Guide runbooks and trace Azure Networking scenarios.',
        commands: ['az network nic show-effective-route-table', 'az vm run-command invoke'],
        linkedIssueCategory: 'Azure & Cloud',
      },
    ],
    faqs: [
      {
        question: 'What separates a System Administrator from L1/L2 Help Desk?',
        answer:
          'Help Desk resolves individual endpoint tickets, while a System Administrator owns fleet-wide infrastructure reliability: Active Directory health, servers, hypervisors, immutable backups, security baselines, cloud networking, and phased rollouts.',
      },
      {
        question: 'Why does the System Administrator Roadmap emphasize the 3-2-1-1-0 backup rule?',
        answer:
          'Modern ransomware targets online backups first. Having 1 air-gapped or immutable copy and 0 unverified recovery errors ensures the business can actually restore after an incident.',
      },
    ],
  },
];

export function getCareerRoadmapBySlug(slug?: string): CareerRoadmapDefinition | undefined {
  if (!slug) return undefined;
  return CAREER_ROADMAPS.find((r) => r.slug === slug || r.id === slug);
}
