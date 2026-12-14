export type JobPrepQuestionCategory =
  | 'Helpdesk Interview Preparation'
  | 'Desktop Support Interview Questions'
  | 'Networking Interview Questions'
  | 'Active Directory Interview Questions'
  | 'Microsoft 365 Interview Questions'
  | 'Windows Troubleshooting Interview Questions'
  | 'Scenario-Based Technical Interviews'
  | 'HR Interview Preparation';

export type JobPrepModuleId =
  | 'all'
  | 'helpdesk'
  | 'desktop-support'
  | 'networking'
  | 'active-directory'
  | 'microsoft-365'
  | 'windows-troubleshooting'
  | 'scenario-based'
  | 'hr-behavioral'
  | 'resume-guide'
  | 'portfolio-guide';

export interface JobPrepModuleMeta {
  id: Exclude<JobPrepModuleId, 'all'>;
  title: string;
  shortTitle: string;
  kind: 'interview-category' | 'career-guide';
  categoryName?: JobPrepQuestionCategory;
  summary: string;
  targetRoles: string;
}

export interface JobPrepRelatedLink {
  label: string;
  to: string;
}

export interface JobPrepQuestion {
  id: string;
  category: JobPrepQuestionCategory;
  moduleId: Exclude<JobPrepModuleId, 'all' | 'resume-guide' | 'portfolio-guide'>;
  difficulty: 'Entry-Level' | 'Intermediate';
  topicTag: string;
  question: string;
  beginnerExplanation: string;
  technicalAnswer: string;
  practicalExample: string;
  troubleshootingProcedure: string[];
  commonMistakes: string[];
  followUpQuestions: string[];
  relatedLinks: JobPrepRelatedLink[];
}

export interface AtsChecklistItem {
  id: string;
  section: 'Formatting & ATS Parsing' | 'Technical Skills & Keywords' | 'Experience & Lab Bullets';
  title: string;
  detail: string;
}

export interface ResumeBulletComparison {
  id: string;
  focusArea: string;
  weakBullet: string;
  strongBullet: string;
  whyItWorks: string;
}

export interface PortfolioProjectGuideItem {
  id: string;
  title: string;
  targetRole: string;
  estimatedTime: string;
  skillsDemonstrated: string[];
  stepsToBuild: string[];
  resumeReadyDescription: string;
  relatedPracticeLink: JobPrepRelatedLink;
}

export interface SampleTicketDocument {
  id: string;
  ticketNumber: string;
  title: string;
  priority: 'P2 · High' | 'P3 · Medium';
  symptom: string;
  isolationChecks: string[];
  rootCause: string;
  resolutionAction: string[];
  verification: string;
  escalationNote: string;
}

export interface StarStoryTemplate {
  id: string;
  prompt: string;
  whatInterviewersLookFor: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  communicationTip: string;
}

export const JOB_PREP_MODULES: JobPrepModuleMeta[] = [
  {
    id: 'helpdesk',
    title: 'Helpdesk Interview Preparation',
    shortTitle: 'Helpdesk',
    kind: 'interview-category',
    categoryName: 'Helpdesk Interview Preparation',
    summary: 'Ticket triage, SLA urgency, remote caller handling, and structured escalation habits.',
    targetRoles: 'L1 Helpdesk · Service Desk Analyst',
  },
  {
    id: 'desktop-support',
    title: 'Desktop Support Interview Questions',
    shortTitle: 'Desktop Support',
    kind: 'interview-category',
    categoryName: 'Desktop Support Interview Questions',
    summary: 'Printers, BitLocker recovery, hardware docks, workstation imaging, and physical endpoint support.',
    targetRoles: 'Desktop Support Technician · Field Tech',
  },
  {
    id: 'networking',
    title: 'Networking Interview Questions',
    shortTitle: 'Networking',
    kind: 'interview-category',
    categoryName: 'Networking Interview Questions',
    summary: 'TCP/IP layers, DNS lookup tracing, DHCP DORA, subnetting, default gateway, VPN, and Wi-Fi.',
    targetRoles: 'Helpdesk · Network Support Engineer',
  },
  {
    id: 'active-directory',
    title: 'Active Directory Interview Questions',
    shortTitle: 'Active Directory',
    kind: 'interview-category',
    categoryName: 'Active Directory Interview Questions',
    summary: 'Password reset security, Event ID 4740 account lockouts, GPO precedence, ADUC, and Kerberos.',
    targetRoles: 'L1/L2 Support · AD Administrator',
  },
  {
    id: 'microsoft-365',
    title: 'Microsoft 365 Interview Questions',
    shortTitle: 'Microsoft 365',
    kind: 'interview-category',
    categoryName: 'Microsoft 365 Interview Questions',
    summary: 'Outlook Safe Mode, Exchange Online message trace, Entra ID MFA, OneDrive, Teams, and licensing.',
    targetRoles: 'Helpdesk · M365 Support Administrator',
  },
  {
    id: 'windows-troubleshooting',
    title: 'Windows Troubleshooting Interview Questions',
    shortTitle: 'Windows',
    kind: 'interview-category',
    categoryName: 'Windows Troubleshooting Interview Questions',
    summary: 'Boot repair, BSOD minidumps, Event Viewer IDs, Device Manager, Windows Update, and TEMP profiles.',
    targetRoles: 'Desktop Support · Windows Engineer',
  },
  {
    id: 'scenario-based',
    title: 'Scenario-Based Technical Interviews',
    shortTitle: 'Scenarios',
    kind: 'interview-category',
    categoryName: 'Scenario-Based Technical Interviews',
    summary: 'Open-ended outage isolation and security incident triage answered step-by-step out loud.',
    targetRoles: 'All IT Support Roles',
  },
  {
    id: 'hr-behavioral',
    title: 'HR Interview Preparation',
    shortTitle: 'HR & STAR',
    kind: 'interview-category',
    categoryName: 'HR Interview Preparation',
    summary: 'Behavioral questions, de-escalation, mistake ownership, and technical communication tips.',
    targetRoles: 'Hiring Manager & HR Screens',
  },
  {
    id: 'resume-guide',
    title: 'IT Resume Improvement Guide',
    shortTitle: 'Resume & ATS',
    kind: 'career-guide',
    summary: 'ATS checklist, before/after technical bullet rewrites, and link to our free ATS Resume Builder.',
    targetRoles: 'Job Applicants & Career Switchers',
  },
  {
    id: 'portfolio-guide',
    title: 'Practical IT Project Portfolio Guide',
    shortTitle: 'Portfolio & Tickets',
    kind: 'career-guide',
    summary: 'Real home lab projects to build without enterprise budgets plus sample helpdesk ticket documentation.',
    targetRoles: 'Entry-Level Candidates With No Prior Job',
  },
];

export const JOB_PREP_QUESTIONS: JobPrepQuestion[] = [
  // ================= WINDOWS TROUBLESHOOTING (6) =================
  {
    id: 'jp-win-boot',
    category: 'Windows Troubleshooting Interview Questions',
    moduleId: 'windows-troubleshooting',
    difficulty: 'Intermediate',
    topicTag: 'Boot Problems & WinRE',
    question: 'A Windows 11 laptop shows "No Bootable Device" or loops into Automatic Repair. How do you troubleshoot and recover it?',
    beginnerExplanation:
      'Think of booting like starting a car: power turns on the dashboard (BIOS/UEFI), which looks for the ignition instructions (bootloader) on the hard drive before loading Windows. If the bootloader is broken or the drive order changed, Windows never starts.',
    technicalAnswer:
      'First verify physical disk detection and UEFI/Legacy boot settings in firmware, plus confirm no external USB drive is intercepting boot order. Next, boot into Windows Recovery Environment (WinRE) command prompt, run `diskpart` to verify partitions and drive letters, and repair the EFI System Partition with `bcdboot C:\\Windows /s S: /f UEFI` (or `bootrec` on older MBR systems). Check for BitLocker prompt requirements before modifying boot configuration data.',
    practicalExample:
      'After a sudden power loss during feature updates, an accounting laptop booted straight to Automatic Repair. Inside WinRE, `C:` was intact and readable, so assigning letter `S:` to the hidden 100 MB EFI partition and running `bcdboot C:\\Windows /s S: /f UEFI` restored clean startup in 10 minutes without wiping user files.',
    troubleshootingProcedure: [
      'Disconnect all USB drives/docks and check BIOS/UEFI to confirm the NVMe/SSD appears and Boot Mode (UEFI + Secure Boot) matches the OS image.',
      'Hold Shift + Restart or boot from Windows installation USB to open Troubleshoot > Advanced Options > Command Prompt.',
      'If encrypted, unlock BitLocker first using `manage-bde -unlock C: -RecoveryPassword <48-digit-key>`.',
      'Inspect volumes via `diskpart` (`list vol`) to find the Windows partition and FAT32 EFI partition.',
      'Rebuild boot files with `bcdboot C:\\Windows /s S: /f UEFI` (for UEFI) and test reboot.',
    ],
    commonMistakes: [
      'Immediately wiping and reinstalling Windows before checking if user data is intact or if a USB stick caused the boot error.',
      'Running Legacy MBR `bootrec /fixboot` blindly on modern GPT/UEFI systems, which returns "Element not found" or "Access denied".',
      'Forgetting to check BitLocker recovery keys before altering firmware or boot settings.',
    ],
    followUpQuestions: [
      'What is the difference between UEFI/GPT and Legacy BIOS/MBR?',
      'If `chkdsk C: /f` or Startup Repair fails and you must replace the SSD, how do you protect user data first?',
    ],
    relatedLinks: [
      { label: 'Runbook: No Bootable Device / 3F0', to: '/issues/no-bootable-device-found-boot-device-not-found-3f0-pxe-boot' },
      { label: 'Simulator: Windows Boot Failure', to: '/simulator?ticket=windows-boot-failure' },
    ],
  },
  {
    id: 'jp-win-bsod',
    category: 'Windows Troubleshooting Interview Questions',
    moduleId: 'windows-troubleshooting',
    difficulty: 'Intermediate',
    topicTag: 'BSOD Troubleshooting',
    question: 'A user gets recurring Blue Screens of Death (BSOD). How do you find the root cause instead of guessing?',
    beginnerExplanation:
      'A Blue Screen happens when Windows hits a critical kernel or driver crash it cannot safely ignore, so it halts to protect your data and writes a small diagnostic snapshot file (a minidump) right before restarting.',
    technicalAnswer:
      'Record the exact Stop Code (such as `DRIVER_IRQL_NOT_LESS_OR_EQUAL` or `CRITICAL_PROCESS_DIED`), correlate recent hardware/driver/Windows Update changes, and inspect crash dump files stored in `C:\\Windows\\Minidump\\` using WinDbg (`!analyze -v`) to pinpoint the faulting `.sys` kernel driver. Check Event Viewer Critical Kernel-Power entries and run hardware memory (`mdsched.exe`) or SMART SSD diagnostics if crashes happen across unrelated drivers.',
    practicalExample:
      'Three identical Dell laptops crashed every time users plugged into USB-C conference docks. Analyzing `C:\\Windows\\Minidump\\*.dmp` with WinDbg `!analyze -v` pointed directly to `rtux64w10.sys` (Realtek USB GbE driver). Rolling out the certified dock driver package stopped all crashes.',
    troubleshootingProcedure: [
      'Note the Stop Code and ask what happened right before the crash (new dock, driver update, Windows patch, heavy load).',
      'Confirm dump generation is enabled (`sysdm.cpl` > Startup and Recovery > Small memory dump) and inspect `C:\\Windows\\Minidump`.',
      'Open WinDbg and run `!analyze -v` to inspect `MODULE_NAME` / `IMAGE_NAME` for the faulting driver.',
      'Boot into Safe Mode if the PC loops, then roll back or uninstall the offending driver/update.',
      'Run `sfc /scannow`, `DISM /RestoreHealth`, and vendor hardware diagnostics (RAM + SSD health) if no single driver is implicated.',
    ],
    commonMistakes: [
      'Rebooting and telling the user "it looks fine now" without checking Minidump or Reliability Monitor.',
      'Assuming every BSOD is a failing hard drive when most enterprise BSODs come from buggy display, dock, NIC, or endpoint security drivers.',
    ],
    followUpQuestions: [
      'Why does a sudden power loss trigger Event ID 41 even without a memory dump?',
      'What command verifies hardware memory errors if multiple random stop codes appear?',
    ],
    relatedLinks: [
      { label: 'Runbook: BSOD CRITICAL_PROCESS_DIED', to: '/issues/blue-screen-of-death-bsod-critical-process-died' },
      { label: 'Windows 10/11 Troubleshooting Guide', to: '/windows-troubleshooting' },
    ],
  },
  {
    id: 'jp-win-event-viewer',
    category: 'Windows Troubleshooting Interview Questions',
    moduleId: 'windows-troubleshooting',
    difficulty: 'Entry-Level',
    topicTag: 'Event Viewer',
    question: 'How do you use Windows Event Viewer effectively during a live support ticket without getting lost in thousands of logs?',
    beginnerExplanation:
      'Event Viewer is Windows’ flight data recorder. Instead of reading every normal entry from top to bottom, you jump straight to the exact minute the problem happened and filter only for Errors and Critical events.',
    technicalAnswer:
      'Ask the user for the exact timestamp when the issue occurred, open `eventvwr.msc`, and inspect Windows Logs (`System` for drivers, services, power, and OS crashes; `Application` for `.exe` app crashes and `.NET` runtime errors; `Security` for logon/lockout auditing). Create a Custom Filter for `Critical` and `Error` levels within that specific 10-minute window and look up recurring Event IDs such as 41 (unexpected reboot), 1000 (app crash), or 7031 (service termination).',
    practicalExample:
      'A finance user reported her PDF editor vanished randomly twice a day. Filtering `Application` logs to the crash minute showed Event ID `1000` naming the faulting `.dll` plugin; disabling that broken add-in solved the issue cleanly.',
    troubleshootingProcedure: [
      'Note the exact time of failure from the caller before opening `eventvwr.msc`.',
      'Check `Windows Logs > System` for OS, hardware, disk, or service stops (e.g., IDs 41, 6008, 7031, Disk ID 7/11).',
      'Check `Windows Logs > Application` for application faults (`Event ID 1000` faulting module path).',
      'Use "Filter Current Log" by `Critical`, `Warning`, and `Error` plus timeframe so Informational noise stays hidden.',
      'Alternatively query quickly via PowerShell: `Get-WinEvent -LogName System -MaxEvents 30`.',
    ],
    commonMistakes: [
      'Panicking over harmless `DistributedCOM (10016)` warnings that appear on nearly every healthy Windows machine.',
      'Not asking for a timestamp, leading to wasted minutes scrolling through old unrelated logs.',
    ],
    followUpQuestions: [
      'What is the difference between `System`, `Application`, and `Security` logs?',
      'Which Event ID indicates an unexpected power loss or dirty shutdown?',
    ],
    relatedLinks: [
      { label: 'CLI Commands Reference', to: '/commands' },
      { label: 'Windows Support Roadmap', to: '/roadmap/windows-support' },
    ],
  },
  {
    id: 'jp-win-device-manager',
    category: 'Windows Troubleshooting Interview Questions',
    moduleId: 'windows-troubleshooting',
    difficulty: 'Entry-Level',
    topicTag: 'Device Manager & Drivers',
    question: 'An audio device, webcam, or USB dock shows a yellow warning triangle in Device Manager. What steps do you take?',
    beginnerExplanation:
      'A yellow triangle means Windows sees that a piece of hardware is plugged in, but the translator software (driver) helping Windows talk to it is missing, broken, or blocked.',
    technicalAnswer:
      'Open `devmgmt.msc`, inspect Device Properties > General for the exact error code (Code 28 missing driver, Code 10 failed start, Code 43 device reported problems) and Event logs. Check recent driver updates—if it broke after an update, click Roll Back Driver; otherwise inspect Hardware IDs (`VEN_xxxx&DEV_xxxx`) under Details to fetch the verified OEM driver, or uninstall the broken device cleanly and scan for hardware changes.',
    practicalExample:
      'After a Windows update replaced an Intel Wi-Fi driver, a remote laptop lost wireless with Code 10 in Device Manager. Rolling back to the previous OEM driver restored Wi-Fi immediately without needing Ethernet.',
    troubleshootingProcedure: [
      'Open `devmgmt.msc` and inspect Device Status under Properties to read the exact Code (10, 28, 43, 45).',
      'Check Windows Settings > Privacy & Security if a camera or mic works in Device Manager but is blocked in Teams/Zoom.',
      'If broken after a recent patch, try `Driver > Roll Back Driver`.',
      'If missing driver (`Code 28`), copy `Hardware Ids` (`Details` tab) to verify exact chip vendor/model and install OEM package.',
      'Test physical isolation (different USB port, direct connection bypassing dock) before declaring hardware failure.',
    ],
    commonMistakes: [
      'Downloading random drivers from unofficial third-party "driver updater" websites instead of OEM portals or Windows Update Catalog.',
      'Checking "Attempt to remove the driver for this device" when the user has no network access to download a replacement.',
    ],
    followUpQuestions: [
      'How do you find the exact manufacturer of an "Unknown Device" in Device Manager?',
      'What does Code 43 usually indicate on a GPU or USB controller?',
    ],
    relatedLinks: [
      { label: 'Runbook: Teams Mic/Camera Blocked', to: '/issues/teams-microphone-or-camera-blocked-in-meetings' },
      { label: 'Beginner Lesson: What Is Hardware?', to: '/beginners?lesson=what-is-hardware' },
    ],
  },
  {
    id: 'jp-win-updates',
    category: 'Windows Troubleshooting Interview Questions',
    moduleId: 'windows-troubleshooting',
    difficulty: 'Intermediate',
    topicTag: 'Windows Updates',
    question: 'Windows cumulative updates keep failing with errors like 0x800f081f, 0x800f0922, or 0x80070005. How do you fix it?',
    beginnerExplanation:
      'Windows Update downloads patch packages into a temporary staging folder and swaps protected system files. If that staging folder gets jammed or core Windows files are damaged, updates roll back over and over.',
    technicalAnswer:
      'First verify adequate free disk space (`C:` needs ~15–20 GB free) and inspect the specific error code (`0x80070005` points to permission/AV lock, `0x800f0922` often points to System Reserved partition space or VPN blocking, `0x800f081f` missing source files). Run `DISM /Online /Cleanup-Image /RestoreHealth` followed by `sfc /scannow` to repair the component store, then stop `wuauserv`/`bits`/`cryptsvc`, rename `C:\\Windows\\SoftwareDistribution` and `catroot2`, restart services, and retry.',
    practicalExample:
      'A workstation failed monthly Patch Tuesday with `0x800f081f` for two weeks. Running `DISM /Online /Cleanup-Image /RestoreHealth` repaired missing WinSxS payloads, followed by `sfc /scannow` and clearing `SoftwareDistribution`, allowing the cumulative patch to install on the next reboot.',
    troubleshootingProcedure: [
      'Check free disk space on `C:` and ensure user is off corporate split VPN if testing WSUS/Microsoft Update access.',
      'Run elevated `DISM /Online /Cleanup-Image /RestoreHealth` first so the component store health is restored.',
      'Run `sfc /scannow` afterward to repair protected OS files against the clean store.',
      'Reset Windows Update cache: `net stop wuauserv`, `net stop bits`, `net stop cryptsvc`, rename `SoftwareDistribution` to `.old`, then restart all three services.',
      'Retry the update or test installing the standalone `.msu` from Microsoft Update Catalog.',
    ],
    commonMistakes: [
      'Running `sfc /scannow` before `DISM /RestoreHealth`—SFC relies on the local WinSxS image DISM repairs.',
      'Ignoring low disk space or third-party endpoint antivirus blocking `TrustedInstaller` writes (`0x80070005`).',
    ],
    followUpQuestions: [
      'Why should DISM run before SFC instead of the reverse?',
      'What logs can you inspect if an update still rolls back (`CBS.log`, `WindowsUpdate.log`)?',
    ],
    relatedLinks: [
      { label: 'Runbook: Error 0x80070005 Access Denied', to: '/issues/windows-update-failed-with-error-0x80070005-access-denied' },
      { label: 'Runbook: Error 0x800f0922', to: '/issues/windows-update-error-0x800f0922-during-cumulative-patch' },
      { label: 'Simulator: Windows Update Failure', to: '/simulator?ticket=windows-update-failure' },
    ],
  },
  {
    id: 'jp-win-profile',
    category: 'Windows Troubleshooting Interview Questions',
    moduleId: 'windows-troubleshooting',
    difficulty: 'Intermediate',
    topicTag: 'User Profile Issues',
    question: 'A user logs into Windows and sees "We can’t sign into your account" — all desktop files appear missing (TEMP profile). What happened and how do you recover it safely?',
    beginnerExplanation:
      'Windows couldn’t open the user’s personal settings folder cleanly, so it gave them a temporary guest-like workspace to prevent losing anything. Their real files are almost always still sitting safely on the disk.',
    technicalAnswer:
      'Windows failed to load `NTUSER.DAT` or profile hive locks and fell back to `C:\\Users\\TEMP`, meaning any files saved during that temporary session are deleted on sign-off. Sign the user completely out (or reboot), sign in as a separate local/domain admin, back up `C:\\Users\\<username>` if needed, and check `HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\ProfileList` in Registry Editor. If you see duplicate SID keys where one ends in `.bak`, verify `ProfileImagePath`, rename/remove the temporary key, strip `.bak` from the real SID key, set `State` and `RefCount` to `0`, and reboot.',
    practicalExample:
      'An employee called in a panic thinking her Desktop spreadsheets were wiped after an unexpected shutdown. Confirming `whoami` mapped to `C:\\Users\\TEMP` reassured her immediately; verifying the real `C:\\Users\\jdoe` folder and cleaning the `.bak` SID entry in `ProfileList` brought her full desktop back on reboot.',
    troubleshootingProcedure: [
      'Tell the user NOT to save new work inside the temporary session because Windows deletes `TEMP` on sign-out.',
      'Sign out of the affected account and log in with a separate Admin account.',
      'Open `C:\\Users\\` to verify the original user folder and files are still intact (and take a quick backup if `NTUSER.DAT` is damaged).',
      'Inspect `HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\ProfileList` in `regedit` for matching SID + `.bak` entries.',
      'Fix `.bak` key (`State = 0`, `RefCount = 0`), reboot, and have the user sign back in cleanly.',
    ],
    commonMistakes: [
      'Letting the user work all day in a `TEMP` profile and rebooting at 5 PM—losing everything saved that day.',
      'Deleting the user’s SID key without backing up `C:\\Users\\<username>` or checking why `NTUSER.DAT` was locked (e.g., AV scan or corruption).',
    ],
    followUpQuestions: [
      'What is `NTUSER.DAT` and what happens if that file itself is permanently corrupted?',
      'How do OneDrive Known Folder Move or Roaming Profiles reduce impact here?',
    ],
    relatedLinks: [
      { label: 'Windows 10/11 Troubleshooting Guide', to: '/windows-troubleshooting' },
      { label: 'CLI Commands Trainer', to: '/commands' },
    ],
  },

  // ================= NETWORKING (7) =================
  {
    id: 'jp-net-tcpip',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Entry-Level',
    topicTag: 'TCP/IP & Diagnostics',
    question: 'Explain TCP/IP troubleshooting in simple terms and which Windows commands you run to diagnose connectivity.',
    beginnerExplanation:
      'TCP/IP is the shipping and addressing system that breaks computer data into labeled packets and makes sure they reach the right device and the right program (port). Troubleshooting works bottom-up: cable/Wi-Fi first, then your IP address, then gateway, then internet, then DNS names.',
    technicalAnswer:
      'TCP/IP groups communication into Link, Internet (IP routing), Transport (TCP reliable delivery vs UDP fast datagrams), and Application layers. In IT support, I inspect local addressing and gateway with `ipconfig /all`, test Layer 3 reachability with `ping`, trace hop-by-hop routing drops with `tracert` (or `pathping`), check name resolution with `nslookup`, and verify active sockets or port conflicts using `netstat -ano` or `Test-NetConnection -Port 443`.',
    practicalExample:
      'A warehouse barcode app failed to sync despite working web browsing. `ipconfig` and `ping` to the server succeeded, but `Test-NetConnection erp.internal -Port 8443` timed out—proving IP routing worked and a firewall rule on TCP 8443 was blocking the app.',
    troubleshootingProcedure: [
      'Check physical link / Wi-Fi association (Link layer).',
      'Run `ipconfig /all` to verify valid IPv4, Subnet Mask, Default Gateway, and DNS servers.',
      'Ping loopback (`127.0.0.1`), local gateway, and external IP (`1.1.1.1`) to isolate LAN vs WAN.',
      'Run `nslookup` to verify DNS resolution separately from IP connectivity.',
      'Use `Test-NetConnection <host> -Port <port>` or `netstat -ano` to verify transport/application ports.',
    ],
    commonMistakes: [
      'Stopping after "ping google.com failed" without checking whether `ping 8.8.8.8` succeeds (missing the DNS distinction).',
      'Confusing TCP port blocking with an IP routing failure.',
    ],
    followUpQuestions: [
      'Give one real IT example where UDP is preferred over TCP.',
      'What does `netstat -ano` reveal when two apps fight over the same port?',
    ],
    relatedLinks: [
      { label: 'Visual Lab: Interactive Packet & TCP Flow', to: '/learning-lab' },
      { label: 'Subnet & Networking Tools', to: '/networking-tools' },
    ],
  },
  {
    id: 'jp-net-dns',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Entry-Level',
    topicTag: 'DNS Resolution',
    question: 'A user can ping 8.8.8.8, but websites show "DNS_PROBE_FINISHED_NXDOMAIN" or internal apps fail to open by name. How do you troubleshoot DNS?',
    beginnerExplanation:
      'DNS is the phonebook of the internet—it translates easy names like `portal.company.local` into IP numbers. If `ping 8.8.8.8` works, the roads (internet) are open, so only the phonebook lookup is broken.',
    technicalAnswer:
      'Verify which DNS servers the endpoint received using `ipconfig /all` (domain-joined endpoints must point to internal AD DNS servers, never external ISP DNS). Run `nslookup <hostname>` against the configured DNS server vs `1.1.1.1` to compare internal vs public resolution, flush stale local cache with `ipconfig /flushdns`, check `C:\\Windows\\System32\\drivers\\etc\\hosts` for hardcoded overrides, and check DNS A/CNAME records or forwarders if server-wide.',
    practicalExample:
      'A remote user couldn’t reach the intranet HR portal after installing home ISP parental-control router software. `ipconfig /all` showed her Wi-Fi adapter had a hardcoded public DNS (`1.1.1.3`) overriding VPN DNS; switching IPv4 DNS back to Automatic resolved internal AD queries.',
    troubleshootingProcedure: [
      'Confirm IP connectivity works (`ping 8.8.8.8`) to isolate DNS cleanly.',
      'Run `ipconfig /all` and confirm expected DNS server IP order (internal DCs for corporate domains).',
      'Run `nslookup <domain>` and `nslookup <domain> <alt-dns-ip>` to see if the configured resolver returns `NXDOMAIN`, `SERVFAIL`, or timeout.',
      'Clear stale local entries with `ipconfig /flushdns` and inspect the local `hosts` file.',
      'Check split-VPN DNS suffix configuration if internal `.local`/corp names fail only over VPN.',
    ],
    commonMistakes: [
      'Setting Google `8.8.8.8` as Secondary DNS on an Active Directory workstation—causes intermittent AD logon, GPO, and internal DNS failures.',
      'Forgetting to check the `hosts` file when only one specific domain resolves to an old IP on one PC.',
    ],
    followUpQuestions: [
      'Why should you never put 8.8.8.8 as a secondary DNS on an Active Directory client?',
      'What is the difference between `NXDOMAIN` and `SERVFAIL`?',
    ],
    relatedLinks: [
      { label: 'Runbook: DNS_PROBE_FINISHED_NXDOMAIN', to: '/issues/dns-probe-finished-nxdomain-on-valid-external-websites' },
      { label: 'Simulator: DNS Failure Ticket', to: '/simulator?ticket=dns-failure' },
      { label: 'DNS & Ping Lab Tools', to: '/networking-tools?tab=dns' },
    ],
  },
  {
    id: 'jp-net-dhcp',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Entry-Level',
    topicTag: 'DHCP & APIPA (169.254)',
    question: 'Explain the DHCP DORA process and why a Windows PC gets a 169.254.x.x IP address.',
    beginnerExplanation:
      'DHCP automatically hands out IP addresses so users don’t have to type numbers manually. DORA is the 4-step conversation between laptop and DHCP server; if nobody answers, Windows invents a temporary `169.254.x.x` address that cannot reach the internet.',
    technicalAnswer:
      'DORA stands for Discover (client broadcasts UDP 67/68), Offer (DHCP server offers an available lease), Request (client accepts), and Acknowledge (server commits lease + subnet mask, gateway, and DNS). A `169.254.x.x` (APIPA) address means the adapter is set to DHCP but never received an Offer/Ack. Causes include `ipconfig /renew` failures, exhausted DHCP IP scopes, missing router `ip helper-address` across VLANs, a bad switch port/VLAN, or rogue DHCP conflict.',
    practicalExample:
      'Monday morning onboarding saw 10 new laptops show "No Internet" on Floor 2 Wi-Fi. Checking `ipconfig` revealed `169.254.x.x` while wired PCs worked—pointing us directly to an exhausted Floor 2 Wi-Fi DHCP scope (`0%` free leases), fixed by expanding the pool and shortening lease duration.',
    troubleshootingProcedure: [
      'Run `ipconfig /all`: confirm `DHCP Enabled: Yes` and look for `Autoconfiguration IPv4 Address: 169.254.x.x`.',
      'Check physical link/VLAN or test on another port/SSID to see if one PC or an entire subnet is affected.',
      'Run `ipconfig /release` then `ipconfig /renew` and watch for "unable to contact your DHCP server".',
      'Check DHCP server scope utilization (`% free`) and verify `ip helper-address` exists on VLAN L3 gateway.',
      'Confirm no unauthorized consumer router is acting as a rogue DHCP server.',
    ],
    commonMistakes: [
      'Manually typing a static IP onto a user’s laptop as a "fix" without checking why DHCP failed—creating future IP conflicts.',
      'Assuming `169.254.x.x` means the laptop’s Wi-Fi card is broken before checking scope exhaustion or switch port VLANs.',
    ],
    followUpQuestions: [
      'Can two computers with 169.254.x.x addresses on the same switch talk to each other?',
      'What happens when a rogue router is plugged into a wall jack with its LAN port?',
    ],
    relatedLinks: [
      { label: 'Runbook: DHCP Scope Exhausted', to: '/issues/dhcp-scope-exhausted-new-devices-cannot-obtain-ip-addresses' },
      { label: 'Simulator: APIPA 169.254 Ticket', to: '/simulator?ticket=no-internet' },
      { label: 'Beginner Lesson: What Is DHCP?', to: '/beginners?lesson=what-is-dhcp' },
    ],
  },
  {
    id: 'jp-net-subnetting',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Intermediate',
    topicTag: 'Subnetting Basics',
    question: 'Why does subnetting matter in IT Support, and how many usable hosts are in a /24, /26, and /30 subnet?',
    beginnerExplanation:
      'A subnet mask acts like a zip code boundary—it tells your computer whether another IP address is "in the same neighborhood" (send straight to it) or "out of town" (send through the Default Gateway router first).',
    technicalAnswer:
      'Subnetting segments networks to bound broadcast domains, isolate VLAN security zones (e.g., Guest Wi-Fi vs Voice vs Corporate), and conserve IP space. Usable hosts follow `2^host_bits - 2` (subtracting network ID and broadcast): `/24` (`255.255.255.0`) has 254 usable hosts; `/26` (`255.255.255.192`) has 62 usable hosts; `/30` (`255.255.255.252`) has 2 usable hosts for point-to-point router links. A typo in a static subnet mask causes one-way or local routing failures.',
    practicalExample:
      'A newly deployed network printer was given `192.168.10.200` with subnet mask `255.255.255.0` while the office VLAN was `/25` (`255.255.255.128`). Devices in `.1–.126` couldn’t reach it locally because of asymmetric subnet boundary math until the mask was corrected.',
    troubleshootingProcedure: [
      'Check `ipconfig /all` or printer network page to verify IP, Subnet Mask, and Default Gateway all belong to the exact same subnet range.',
      'Calculate block size (`256 - interesting_octet`) to confirm the IP isn’t sitting on the network address or broadcast address.',
      'Confirm the Default Gateway IP is actually within the configured subnet.',
      'Use our Subnet Calculator when planning static reservations for printers or servers.',
    ],
    commonMistakes: [
      'Forgetting to subtract 2 for the network and broadcast addresses when counting usable IPs.',
      'Guessing "255.255.255.0" when assigning a static printer IP without verifying the VLAN’s actual CIDR mask.',
    ],
    followUpQuestions: [
      'If a printer is `10.20.4.70/26`, what is its gateway range (`10.20.4.65–126` or `.1–.62`)?',
      'Why shouldn’t you assign `.0` or `.255` on a standard `/24` to a host?',
    ],
    relatedLinks: [
      { label: 'Interactive Subnet Calculator', to: '/networking-tools' },
      { label: 'Network Support Roadmap', to: '/roadmap/networking' },
    ],
  },
  {
    id: 'jp-net-gateway',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Entry-Level',
    topicTag: 'Default Gateway Isolation',
    question: 'What is a Default Gateway, and what does it tell you if a user can ping the gateway but cannot ping 8.8.8.8?',
    beginnerExplanation:
      'The Default Gateway is the exit door out of your local office network (your router). If you can walk up to the exit door (`ping gateway`) without trouble, your room and Wi-Fi work—the blockage is outside the door.',
    technicalAnswer:
      'The Default Gateway is the local L3 router IP a host sends packets to whenever the destination IP is outside its local subnet. If `ping <gateway>` succeeds with low latency and 0% loss, the endpoint’s NIC, TCP/IP stack, Wi-Fi/cable, and local switch path are healthy. Failing `ping 8.8.8.8` beyond that points to WAN/ISP link outage, upstream firewall rules blocking ICMP/egress, NAT failure, or missing default route (`0.0.0.0/0`).',
    practicalExample:
      'An entire branch office lost external SaaS apps while internal file servers worked fine. Pinging the branch gateway succeeded in 1 ms, while `tracert 1.1.1.1` stopped immediately after hop 1—quickly identifying a down ISP fiber circuit rather than a Windows issue.',
    troubleshootingProcedure: [
      'Verify Default Gateway address in `ipconfig /all` (also confirm there aren’t two competing gateways on dual Ethernet+Wi-Fi adapters).',
      'Run `ping <default-gateway>` to validate local LAN/Wi-Fi health.',
      'Run `tracert -d 1.1.1.1` to see which hop after the gateway drops packets.',
      'Check if a misconfigured VPN client or dual NIC removed or lowered the default route metric (`route print`).',
    ],
    commonMistakes: [
      'Rebooting the user’s laptop repeatedly when `ping gateway` passes and `tracert` shows an upstream WAN failure affecting everyone.',
      'Assigning a Default Gateway on two different interfaces simultaneously without metrics.',
    ],
    followUpQuestions: [
      'What happens if a workstation has no Default Gateway configured at all?',
      'What happens when a laptop has both Ethernet and Wi-Fi active on different subnets?',
    ],
    relatedLinks: [
      { label: 'Runbook: Default Gateway Missing / Dual NIC', to: '/issues/default-gateway-missing-after-connecting-split-vpn-or-dual-nics' },
      { label: 'Runbook: Latency Beyond Default Gateway', to: '/issues/high-latency-and-packet-loss-beyond-local-default-gateway' },
    ],
  },
  {
    id: 'jp-net-vpn',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Intermediate',
    topicTag: 'VPN Troubleshooting',
    question: 'A remote employee connects to corporate VPN successfully, yet cannot open internal file shares or pages stall halfway. How do you diagnose VPN issues?',
    beginnerExplanation:
      'VPN builds a private encrypted tunnel over home Wi-Fi. Connecting the tunnel is only half the job—sometimes the tunnel works, but DNS doesn’t know internal names or packets are slightly too big for the extra VPN wrapping.',
    technicalAnswer:
      'Check three core areas after tunnel authentication succeeds: (1) Routing/Split-tunnel vs Full-tunnel (`route print` to confirm corporate subnet routes go over the virtual VPN adapter and home subnet doesn’t overlap like `192.168.1.0/24`); (2) VPN DNS resolution (`nslookup server.corp.local` against the VPN-assigned DNS IP); (3) MTU fragmentation (`ping -f -l 1350 <internal-ip>`) where oversized encrypted packets silently drop.',
    practicalExample:
      'A remote analyst connected to VPN fine, could ping the file server by IP, yet `\\\\fs01` failed and web portals hung on TLS handshakes. Lowering VPN virtual adapter MTU to `1360` and registering DNS suffix resolved both immediately.',
    troubleshootingProcedure: [
      'Confirm the caller’s base home internet works BEFORE connecting VPN.',
      'Once connected, verify whether they can reach internal server by IP vs hostname (`ping <ip>` vs `nslookup <fqdn>`).',
      'Check for overlapping IP ranges (`192.168.1.x` at home matching office subnet) using `ipconfig /all` and `route print`.',
      'Test Path MTU limits with `ping -f -l 1400 <internal-host>` stepping down until packets stop fragmenting.',
      'Check time/MFA prompt failures and corporate firewall VPN profile logs if tunnel drops at handshake.',
    ],
    commonMistakes: [
      'Reinstalling the VPN client blindly before checking if home Wi-Fi or local subnet overlap (`192.168.1.0/24`) is at fault.',
      'Forgetting that split-tunnel VPNs may send DNS queries to the home router unless DNS suffixes are pushed correctly.',
    ],
    followUpQuestions: [
      'Explain the difference between split-tunnel and full-tunnel VPN and one trade-off of each.',
      'Why does IP subnet overlap break traffic even when the VPN says Connected?',
    ],
    relatedLinks: [
      { label: 'Simulator: VPN Not Connecting', to: '/simulator?ticket=vpn-not-connecting' },
      { label: 'Beginner Lesson: What Is a VPN?', to: '/beginners?lesson=what-is-a-vpn' },
    ],
  },
  {
    id: 'jp-net-wifi',
    category: 'Networking Interview Questions',
    moduleId: 'networking',
    difficulty: 'Entry-Level',
    topicTag: 'Wi-Fi Connectivity',
    question: 'A user’s laptop disconnects from office Wi-Fi repeatedly or shows "Can’t connect to this network" while phones work fine. How do you troubleshoot?',
    beginnerExplanation:
      'Wi-Fi shares invisible radio lanes through the air, plus security credentials on the laptop. When phones work but one laptop fails, the issue is usually saved old passwords/certificates, power-saving sleep settings, or 2.4 GHz vs 5 GHz driver behavior.',
    technicalAnswer:
      'Compare scope first (single laptop vs AP/room). For a single laptop, forget the SSID profile to clear stale PSK or 802.1X cached credentials, verify date/time and machine certificates for WPA2/WPA3-Enterprise (RADIUS/NPS), check `netsh wlan show wlanreport` for disconnect reason codes, disable aggressive Wi-Fi adapter power saving, and check 2.4 GHz vs 5 GHz band compatibility/driver updates.',
    practicalExample:
      'Following a corporate password change and RADIUS certificate renewal, a sales laptop repeatedly failed with "Can’t connect to this network". Inspecting `wlanreport` showed 802.1X certificate trust failure; pushing the updated root CA via GP/Intune and forgetting the old profile restored connection.',
    troubleshootingProcedure: [
      'Ask whether coworkers at the same desk/Access Point also drop (separates AP/controller issue from laptop).',
      'Forget and reconnect to the Wi-Fi network to clear stale credentials or cached 802.1X settings.',
      'Generate diagnostics with `netsh wlan show wlanreport` to read exact disconnect reason codes.',
      'Check `ipconfig /all` once associated to rule out DHCP failure vs RF association drops.',
      'Inspect Power Management ("Allow the computer to turn off this device to save power") and OEM Wi-Fi drivers.',
    ],
    commonMistakes: [
      'Restarting the building’s access point for a single user’s certificate or saved-password mismatch.',
      'Overlooking system date/time drift breaking WPA2-Enterprise TLS authentication.',
    ],
    followUpQuestions: [
      'What is the key operational difference between 2.4 GHz and 5 GHz Wi-Fi in an office?',
      'Why would an expired RADIUS certificate disconnect all laptops simultaneously?',
    ],
    relatedLinks: [
      { label: 'Runbook: NPS RADIUS 802.1X Wi-Fi Rejection', to: '/issues/nps-radius-rejecting-corporate-802-1x-wifi-after-certificate-renewal' },
      { label: 'Beginner Lesson: What Is Wi-Fi?', to: '/beginners?lesson=what-is-wifi' },
    ],
  },

  // ================= ACTIVE DIRECTORY (5) =================
  {
    id: 'jp-ad-password-reset',
    category: 'Active Directory Interview Questions',
    moduleId: 'active-directory',
    difficulty: 'Entry-Level',
    topicTag: 'Password Resets & Verification',
    question: 'Walk me through the safe procedure for handling an Active Directory password reset request on the helpdesk.',
    beginnerExplanation:
      'Resetting a password is one of the most common helpdesk calls—and the #1 way attackers trick IT staff into handing over company access. You must prove the caller is really who they say they are before touching Active Directory.',
    technicalAnswer:
      'Never reset a password purely because someone knows a username or email. First verify caller identity using company-approved out-of-band verification (Entra ID MFA push verification, callback to HR-listed phone, or manager approval). In Active Directory Users and Computers (ADUC), confirm the correct user account, unlock if locked, set a strong temporary password, check "User must change password at next logon", log the ticket cleanly, and never send the temporary password in the same channel as the username if policy requires split delivery.',
    practicalExample:
      'Someone called claiming to be a traveling VP needing an urgent password reset before a flight. Following policy, requiring an Entra ID MFA challenge or callback to the verified HR number stopped a social-engineering attempt cold.',
    troubleshootingProcedure: [
      'Authenticate the caller using approved out-of-band identity checks (MFA prompt, verified mobile callback, or manager confirmation).',
      'Open `dsa.msc` (ADUC), locate the exact user object (verify UPN/display name so you don’t reset a namesake).',
      'Confirm account status (Not disabled, not expired, check "Unlock account" if locked).',
      'Right-click > Reset Password, assign a strong temporary password, and check "User must change password at next logon" (for interactive users, NOT service accounts).',
      'Remind remote VPN users how cached Windows credentials update after VPN connects (`Ctrl+Alt+Del > Lock > Unlock`).',
    ],
    commonMistakes: [
      'Resetting a password without out-of-band identity verification—a severe security vulnerability.',
      'Checking "User must change password at next logon" on a shared service account or unchecking it for a human user.',
    ],
    followUpQuestions: [
      'What happens if a remote user’s password is reset while off-VPN and they try signing into Windows with the new password?',
      'Why do you never email a username and temporary password together?',
    ],
    relatedLinks: [
      { label: 'Simulator: Password Reset Ticket', to: '/simulator?ticket=password-reset-request' },
      { label: 'Active Directory & GPO Guide', to: '/active-directory-guide' },
    ],
  },
  {
    id: 'jp-ad-lockout',
    category: 'Active Directory Interview Questions',
    moduleId: 'active-directory',
    difficulty: 'Intermediate',
    topicTag: 'Account Lockouts (Event ID 4740)',
    question: 'A user’s Active Directory account keeps locking out every 15 minutes right after you unlock it. How do you find the exact source?',
    beginnerExplanation:
      'Unlocking the account only resets the door latch—if an old phone, saved network drive, or background program keeps knocking with yesterday’s wrong password, Active Directory locks the door again right away.',
    technicalAnswer:
      'Account lockouts process on the PDC Emulator FSMO role holder. Query `Security` Event Log for `Event ID 4740` on the PDC Emulator to read the `Caller Computer Name` field pointing to the source machine. On that machine, clear stale passwords inside Windows Credential Manager, sign out disconnected RDP sessions (`qwinsta` / `rwinsta`), inspect mapped network drives, scheduled tasks, or Exchange/ActiveSync mobile mail profiles.',
    practicalExample:
      'A manager’s account locked every morning at 8:05 AM right after his quarterly password change. Checking Event ID `4740` on the PDC Emulator pointed to an old conference-room desktop where he had left an active locked RDP session; logging him off (`rwinsta`) resolved the loop permanently.',
    troubleshootingProcedure: [
      'Locate the PDC Emulator (`netdom query fsmo`) and search its Security log for `Event ID 4740` filtering by the username.',
      'Read `Caller Computer Name` inside the 4740 event (note: if blank or showing an Exchange/ADFS gateway, check mobile devices/SSO logs).',
      'Inspect Windows `Credential Manager` (`Windows Credentials`) on the identified computer and remove stale entries.',
      'Check for disconnected RDP sessions (`query user /server:<pc>`) and clear them.',
      'Verify any Outlook/ActiveSync mobile mail apps or mapped network shares aren’t authenticating with the old password.',
    ],
    commonMistakes: [
      'Unlocking the account in ADUC three times in a row without checking Event ID 4740 to stop the root cause.',
      'Searching a random local Domain Controller instead of the PDC Emulator where lockouts are logged authoritatively.',
    ],
    followUpQuestions: [
      'Why do we check the PDC Emulator instead of just any Domain Controller for Event ID 4740?',
      'What if `Caller Computer Name` points to an Entra Connect / ADFS server instead of a workstation?',
    ],
    relatedLinks: [
      { label: 'Simulator: Domain Login & Lockout Case', to: '/simulator?ticket=domain-login-failure' },
      { label: 'Active Directory Career Roadmap', to: '/roadmap/active-directory' },
    ],
  },
  {
    id: 'jp-ad-gpo',
    category: 'Active Directory Interview Questions',
    moduleId: 'active-directory',
    difficulty: 'Intermediate',
    topicTag: 'Group Policy (GPO)',
    question: 'A Group Policy setting (like a mapped drive or security rule) is not applying to a workstation. How do you diagnose it?',
    beginnerExplanation:
      'Group Policy lets admins push settings across hundreds of PCs from Active Directory. When one setting doesn’t show up, either the PC isn’t inside the right folder (OU), a later policy overwrote it, or the PC wasn’t allowed to read the policy.',
    technicalAnswer:
      'First verify the computer/user is inside the correct Organizational Unit (OU) and remember LSDOU precedence (Local -> Site -> Domain -> OU). Run `gpresult /r` or `gpresult /h C:\\temp\\gpo.html` as administrator to view Applied vs Denied GPOs and check `Security Filtering` (remember `MS16-072` requires `Authenticated Users` or `Domain Computers` to retain Read permission even when filtered to a group). Verify Computer vs User configuration scope, check `SYSVOL` connectivity (`gpupdate /force`), and confirm Loopback Processing if User settings are placed on a Terminal/Kiosk OU.',
    practicalExample:
      'An admin filtered a new drive-map GPO to the "Sales" security group and removed "Authenticated Users" completely—causing every user to silently fail applying it. Checking `gpresult /h` revealed "Access Denied (Security Filtering)"; re-adding `Authenticated Users` with Read-only (unchecking Apply Group Policy) fixed it.',
    troubleshootingProcedure: [
      'Confirm the user or computer object lives in the targeted OU in ADUC (`dsa.msc`).',
      'Run `gpupdate /force` and note whether Computer or User policy warns about reboot/logoff or SYSVOL failure.',
      'Run `gpresult /r` (or `gpresult /h gpreport.html` elevated) to inspect Applied GPOs, Denied GPOs, and winning settings.',
      'Verify MS16-072 Security Filtering (`Authenticated Users` or `Domain Computers` has `Read`), WMI filters, and Enforced/Block Inheritance flags.',
      'Check `Event Viewer > Applications and Services Logs > Microsoft > Windows > GroupPolicy > Operational` for Event ID 1058 or 1030.',
    ],
    commonMistakes: [
      'Putting User Configuration settings in a GPO linked ONLY to a Computers OU (without Loopback Processing).',
      'Removing `Authenticated Users` Read permission completely when targeting a specific security group (MS16-072).',
    ],
    followUpQuestions: [
      'What does LSDOU stand for in Group Policy processing order?',
      'Which policies require a full reboot (`Computer`) vs a sign-out/logon (`User`)?',
    ],
    relatedLinks: [
      { label: 'Runbook: GPO Failed Error 1058', to: '/issues/group-policy-processing-failed-error-1058-cannot-read-gpt-ini' },
      { label: 'Runbook: MS16-072 Security Filtering', to: '/issues/user-gpo-settings-not-applying-after-ms16-072-security-filtering-change' },
    ],
  },
  {
    id: 'jp-ad-management',
    category: 'Active Directory Interview Questions',
    moduleId: 'active-directory',
    difficulty: 'Entry-Level',
    topicTag: 'User & Computer Management',
    question: 'A Windows laptop shows "The trust relationship between this workstation and the primary domain failed" at logon. What caused it and how do you fix it?',
    beginnerExplanation:
      'Just like users have passwords, every company computer also has a secret computer password with Active Directory that updates automatically every 30 days. If a laptop stays offline for months or is restored from an old snapshot, their secrets stop matching.',
    technicalAnswer:
      'Each domain-joined computer maintains a machine account password rotated automatically every 30 days. If a machine was restored from backup, stayed off-network past rotation, or collided with a duplicate computer name, the secure channel breaks. Fix it by signing in with a local administrator account (or cached domain creds while disconnected from network first), and running `Test-ComputerSecureChannel -Repair -Credential (Get-Credential)` in elevated PowerShell—or removing from domain to workgroup and rejoining.',
    practicalExample:
      'A loaner laptop kept in a closet for four months threw a trust-relationship error when an intern tried logging in. Signing in as local admin while wired to corporate LAN and running `Test-ComputerSecureChannel -Repair` re-synced the machine account password in 10 seconds without needing a rejoin.',
    troubleshootingProcedure: [
      'Sign in using the local administrator account (`.\admin`) or unplug Ethernet to log in with cached domain credentials if no local admin is known, then reconnect.',
      'Verify network connectivity and DNS resolution to a Domain Controller (`nltest /dsgetdc:domain.local`).',
      'Run elevated PowerShell: `Test-ComputerSecureChannel -Repair -Credential <DomainAdmin>` and confirm it returns `True`.',
      'If repair fails, move the PC to Workgroup, verify/reset the computer object in ADUC, rejoin the domain, and reboot.',
    ],
    commonMistakes: [
      'Deleting the computer object in Active Directory permanently before checking if `Test-ComputerSecureChannel -Repair` works cleanly.',
      'Trying to rejoin a domain while pointing at external `8.8.8.8` DNS instead of the internal AD DNS server.',
    ],
    followUpQuestions: [
      'How do you create a clean permission structure in ADUC (AGDLP best practice)?',
      'Why is restoring a VM snapshot of a domain-joined PC or Domain Controller dangerous?',
    ],
    relatedLinks: [
      { label: 'Active Directory & GPO Guide', to: '/active-directory-guide' },
      { label: 'Beginner Lesson: What Is Active Directory?', to: '/beginners?lesson=what-is-active-directory' },
    ],
  },
  {
    id: 'jp-ad-auth',
    category: 'Active Directory Interview Questions',
    moduleId: 'active-directory',
    difficulty: 'Intermediate',
    topicTag: 'Authentication Basics',
    question: 'Explain the basics of Kerberos vs NTLM authentication in Active Directory, and why system clock time matters.',
    beginnerExplanation:
      'Kerberos uses short-lived stamped tickets (like an amusement park wristband) instead of sending your password over the network repeatedly. Because every ticket has a tight expiration clock, if a laptop’s clock is off by more than 5 minutes, Active Directory rejects the ticket to block replay attacks.',
    technicalAnswer:
      'Kerberos is Active Directory’s default ticket-based authentication protocol: a user authenticates with the KDC to get a Ticket Granting Ticket (TGT), then requests Service Tickets (TGS) using Service Principal Names (SPNs). NTLM is legacy challenge-response authentication used as a fallback (often when accessing resources by raw IP instead of hostname, or missing SPNs). Kerberos enforces a strict 5-minute maximum clock skew (`w32tm`) between workstation and Domain Controller to prevent replay attacks.',
    practicalExample:
      'A workstation with a dead CMOS battery booted up thinking the year was 2000 and immediately failed domain login and file-share access. Replacing the CMOS coin battery and resyncing time (`w32tm /resync`) brought Kerberos tickets right back.',
    troubleshootingProcedure: [
      'Compare client time vs Domain Controller time (`w32tm /query /status` and `net time`).',
      'Inspect cached Kerberos tickets via `klist` (and remember new security group memberships need `klist purge` or logoff/logon to enter a new TGT).',
      'Confirm the user accesses shares by DNS hostname (`\\\\server.corp.local\\share`) rather than raw IP (`\\\\10.0.0.5\\share`), which forces NTLM fallback.',
    ],
    commonMistakes: [
      'Adding a user to a new AD security group and expecting access immediately without refreshing their Kerberos token (logoff/logon).',
      'Ignoring CMOS clock drift when diagnosing weird domain authentication rejections.',
    ],
    followUpQuestions: [
      'Why does adding someone to an AD security group require them to log off and back on?',
      'Why does accessing `\\\\10.10.1.50\\share` use NTLM instead of Kerberos?',
    ],
    relatedLinks: [
      { label: 'Runbook: CMOS Clock Reset to 2000', to: '/issues/cmos-checksum-invalid-system-date-resetting-to-01-01-2000-on-cold-boot' },
      { label: 'Active Directory Career Roadmap', to: '/roadmap/active-directory' },
    ],
  },

  // ================= MICROSOFT 365 (6) =================
  {
    id: 'jp-m365-outlook',
    category: 'Microsoft 365 Interview Questions',
    moduleId: 'microsoft-365',
    difficulty: 'Entry-Level',
    topicTag: 'Outlook Troubleshooting',
    question: 'Classic Outlook is stuck on "Loading Profile" or "Disconnected" for a user. How do you isolate and fix it?',
    beginnerExplanation:
      'First check if the mailbox itself works in a web browser (Outlook on the Web). That one test splits the problem in half: if web mail works fine, Microsoft’s servers are healthy and only the desktop Outlook app or profile on that laptop is jammed.',
    technicalAnswer:
      'Verify scope via Outlook on the Web (`outlook.office.com`) and M365 Service Health. If OWA works, test `outlook.exe /safe` to rule out broken COM add-ins. Inspect Cached Exchange Mode OST health (watch for the 50 GB OST limit or corruption), test Connection Status (`Ctrl + right-click` system tray icon), clear stale Office/Work credentials in Credential Manager, or create a clean Mail profile in Control Panel (`mlcfg32.cpl`) without deleting server mail.',
    practicalExample:
      'An executive’s Outlook hung on "Processing" every morning. OWA worked cleanly, and `outlook.exe /safe` opened in 2 seconds—exposing a third-party CRM add-in update. Disabling the faulty COM add-in restored Outlook permanently.',
    troubleshootingProcedure: [
      'Have the user test Outlook on the Web (`outlook.office.com`) to verify cloud mailbox and mail flow health.',
      'Launch `outlook.exe /safe` from Run (`Win+R`) to isolate faulty third-party COM add-ins.',
      'Check OST file size (`%LocalAppData%\\Microsoft\\Outlook`) for corruption or 50 GB max cap.',
      'Hold `Ctrl` + right-click the Outlook tray icon > Connection Status to verify Exchange HTTPS auth vs proxy/VPN interference.',
      'Create a fresh Outlook profile in Control Panel > Mail if the local profile registry/OST remains corrupt.',
    ],
    commonMistakes: [
      'Deleting the user’s local `.ost` without checking if they have unsynced `Local Failures` or an expired/offline archive `.pst`.',
      'Reinstalling all of Microsoft 365 Office Apps for a 2-minute COM add-in or Mail Profile issue.',
    ],
    followUpQuestions: [
      'What is the functional difference between an `.ost` file and a `.pst` file?',
      'Why does checking Outlook on the Web immediately save troubleshooting time?',
    ],
    relatedLinks: [
      { label: 'Runbook: Outlook Stuck Loading Profile', to: '/issues/classic-outlook-stuck-on-loading-profile-or-processing-splash-screen' },
      { label: 'Runbook: Outlook 50 GB OST Limit', to: '/issues/outlook-ost-file-reached-50-gb-maximum-size-limit' },
      { label: 'Simulator: Outlook Not Opening', to: '/simulator?ticket=outlook-not-opening' },
    ],
  },
  {
    id: 'jp-m365-exchange',
    category: 'Microsoft 365 Interview Questions',
    moduleId: 'microsoft-365',
    difficulty: 'Intermediate',
    topicTag: 'Exchange Online Basics',
    question: 'An employee says an important external email never arrived (or bounced). How do you trace it in Exchange Online?',
    beginnerExplanation:
      'Instead of guessing whether the sender typed the wrong address or the spam filter ate it, Exchange Online’s Message Trace shows the exact delivery receipt for every message entering or leaving your tenant.',
    technicalAnswer:
      'Open Exchange Admin Center > Mail flow > Message trace, search by sender, recipient, and timeframe, and inspect delivery status (`Delivered`, `Quarantined`, `Failed`, `FilteredAsSpam`). Check Non-Delivery Report (NDR) diagnostic codes (e.g., `550 5.4.1` invalid recipient, `550 5.7.1` blocked/SPF fail). Verify DNS mail authentication records (`SPF` authorized sender IPs, `DKIM` cryptographic signatures, `DMARC` policy) and check user Inbox rules for accidental forwarding or auto-delete.',
    practicalExample:
      'A marketing newsletter bounced for external clients with `550 5.7.26`. Message trace and DNS inspection showed the new third-party email tool hadn’t been added to the company’s `SPF` TXT record or configured with a `DKIM` CNAME—adding both restored delivery.',
    troubleshootingProcedure: [
      'Check user’s Junk Email, Deleted Items, and Outlook Rules (`Get-InboxRule`) first for local sorting.',
      'Run Message Trace in Exchange Admin Center (`admin.exchange.microsoft.com`) to confirm if Exchange ever received the message.',
      'If `Quarantined`, inspect Microsoft Defender quarantine reason (phish, bulk, policy) before releasing.',
      'If outbound mail bounces, read the exact NDR 5.x.x code and inspect external SPF/DKIM/DMARC DNS TXT records.',
    ],
    commonMistakes: [
      'Releasing quarantined emails blindly without checking headers or phishing indicators first.',
      'Adding a second `v=spf1` TXT record in DNS instead of combining into one valid SPF record (causes PermError).',
    ],
    followUpQuestions: [
      'In plain English, what does each letter of SPF, DKIM, and DMARC protect against?',
      'What is AutoMapping when granting Full Access to a Shared Mailbox?',
    ],
    relatedLinks: [
      { label: 'Runbook: Shared Mailbox AutoMapping', to: '/issues/shared-mailbox-automapping-missing-or-not-expanding-in-outlook' },
      { label: 'Microsoft 365 Admin Guide', to: '/microsoft-365-guide' },
    ],
  },
  {
    id: 'jp-m365-mfa',
    category: 'Microsoft 365 Interview Questions',
    moduleId: 'microsoft-365',
    difficulty: 'Entry-Level',
    topicTag: 'MFA & Entra ID',
    question: 'A user got a new phone and is locked out of Microsoft Authenticator MFA. How do you get them back in securely?',
    beginnerExplanation:
      'Because MFA proves who you are using "something you have" (your phone), switching phones without transferring Authenticator breaks the second lock. Helpdesk admins must carefully confirm the person’s real identity first, then let them re-enroll the new phone.',
    technicalAnswer:
      'Verify the caller’s identity strictly via company-approved out-of-band verification (HR manager confirmation or verified corporate mobile callback—never take an unverified personal email at face value). Open Microsoft Entra Admin Center > Users > Authentication methods, click "Require re-register multifactor authentication" (or issue a time-limited Temporary Access Pass if policy allows), and check Entra Sign-in Logs if Conditional Access blocks the registration location.',
    practicalExample:
      'A field engineer wiped his damaged phone over the weekend and couldn’t enter Teams Monday at 8 AM. After confirming identity with his verified manager, triggering "Require re-register MFA" and issuing a 1-hour Temporary Access Pass allowed him to pair his new Authenticator app immediately.',
    troubleshootingProcedure: [
      'Complete strict out-of-band identity verification before touching MFA methods.',
      'In Entra Admin Center (`entra.microsoft.com`), check Sign-in Logs to confirm the block is missing MFA vs Conditional Access IP/device compliance.',
      'Go to User > Authentication methods and select "Require re-register MFA" (or generate a single-use TAP).',
      'Walk the user through signing into `aka.ms/mfasetup` to scan the new QR code and configure a backup method if permitted.',
    ],
    commonMistakes: [
      'Disabling MFA globally or excluding a user from Conditional Access instead of triggering "Require re-register MFA".',
      'Resetting MFA after someone simply sends an email from an unverified Gmail address.',
    ],
    followUpQuestions: [
      'What do you do immediately if a user says "I’m getting MFA prompts I didn’t trigger" (MFA fatigue)?',
      'What does "Revoke sessions" do in Entra ID?',
    ],
    relatedLinks: [
      { label: 'Runbook: User Locked Out of MFA', to: '/issues/user-locked-out-of-mfa-after-upgrading-or-losing-mobile-phone' },
      { label: 'Microsoft 365 Roadmap', to: '/roadmap/microsoft-365-administrator' },
    ],
  },
  {
    id: 'jp-m365-onedrive',
    category: 'Microsoft 365 Interview Questions',
    moduleId: 'microsoft-365',
    difficulty: 'Entry-Level',
    topicTag: 'OneDrive Sync Issues',
    question: 'OneDrive shows "Processing changes" for hours or won’t sync new Desktop/Documents files. How do you troubleshoot it?',
    beginnerExplanation:
      'OneDrive watches your folders and uploads changes one by one. If one huge file, an illegal character in a filename, a folder path that is too long, or a jammed local database gets in the way, the whole queue stalls behind it.',
    technicalAnswer:
      'First verify OneDrive Web (`onedrive.com`) and storage quota—full quotas freeze sync silently. Check the OneDrive tray icon for error flags (locked Excel/PST files, illegal characters, or >400-character SharePoint URL path length). Pause/Resume sync, check Known Folder Move (Desktop/Documents/Pictures backup), or run `%localappdata%\\Microsoft\\OneDrive\\onedrive.exe /reset` (or unlink & relink the account cleanly) without deleting local user data.',
    practicalExample:
      'A user saw "Processing 14,000 changes" permanently after moving an old archive folder containing a 12 GB `.pst` file into Documents. Excluding/moving the `.pst` outside Known Folders and resetting the OneDrive sync client cleared the queue.',
    troubleshootingProcedure: [
      'Verify user internet connection, VPN proxy, and OneDrive storage quota (Admin Center / OneDrive Settings).',
      'Click the OneDrive cloud icon to check exact sync warnings (file locked in use, invalid characters, path too long, `.pst` inside Documents).',
      'Pause syncing for 2 hours and resume, or restart OneDrive.',
      'Run `onedrive.exe /reset` (safe—only resets client sync state, doesn’t wipe cloud or local files).',
      'If account tokens are corrupted, Unlink this PC in OneDrive Settings and sign back into the same local folder.',
    ],
    commonMistakes: [
      'Deleting the local `OneDrive - Company` folder manually before checking whether unsynced local changes exist only on the PC.',
      'Allowing users to store active Outlook `.pst` files inside OneDrive-backed Documents folders.',
    ],
    followUpQuestions: [
      'What is Files On-Demand (blue cloud vs green checkmark icons) in OneDrive?',
      'Why do `.pst` files inside OneDrive cause massive bandwidth and sync corruption?',
    ],
    relatedLinks: [
      { label: 'Runbook: OneDrive Stuck Processing Changes', to: '/issues/onedrive-stuck-on-processing-changes-for-hours' },
      { label: 'Microsoft 365 Guide', to: '/microsoft-365-guide' },
    ],
  },
  {
    id: 'jp-m365-teams',
    category: 'Microsoft 365 Interview Questions',
    moduleId: 'microsoft-365',
    difficulty: 'Entry-Level',
    topicTag: 'Microsoft Teams',
    question: 'A user can’t sign into Microsoft Teams (CAA20002 / AADSTS50058 loop) or their mic/camera cuts out during meetings. How do you fix both?',
    beginnerExplanation:
      'Teams depends on saved Microsoft login tokens, Windows privacy switches, and fast network paths for live audio/video. Clearing jammed tokens fixes sign-in loops, while checking Windows Privacy and USB headset settings fixes audio.',
    technicalAnswer:
      'For sign-in loops (`CAA20002` / `AADSTS50058`), sign out of Office/Teams, clear stale `WAM` / `Access Work or School` account connections and Credential Manager tokens, quit Teams completely, clear Teams cache (`%LocalAppData%\\Packages\\MSTeams_8wekyb3d8bbwe` on New Teams), and re-authenticate. For mic/camera failures, verify Windows Privacy permissions (`Microphone`/`Camera` access allowed for desktop apps), confirm the right device in Teams Settings > Devices (watch for Bluetooth Hands-Free vs Stereo conflicts), and ensure UDP 3478–3481 isn’t blocked on VPN/firewall.',
    practicalExample:
      'A user’s webcam showed a black box in Teams while working in Chrome. Teams had selected an old virtual camera driver while Windows Privacy toggled desktop camera access off after an update; enabling Windows Privacy permission and selecting the USB cam restored video immediately.',
    troubleshootingProcedure: [
      'For sign-in errors: fully quit Teams from system tray, check Windows `Settings > Accounts > Access work or school`, disconnect/reconnect stale token, and clear New Teams app cache.',
      'Confirm `teams.microsoft.com` works in a browser as a quick workaround during an urgent meeting.',
      'For audio/video: verify Teams `Settings > Devices` selects the physical mic/speaker rather than an unplugged dock or virtual audio driver.',
      'Confirm Windows Privacy toggles allow Microphone & Camera access, and test without VPN if packet loss occurs.',
    ],
    commonMistakes: [
      'Closing Teams with the X button (which only minimizes it to the system tray) instead of right-clicking Quit before clearing cache.',
      'Leaving a user stuck out of an urgent client call instead of offering Teams on the Web as an immediate bridge.',
    ],
    followUpQuestions: [
      'How do you clear cache for New Teams (`MSTeams`) vs Classic Teams?',
      'Why do Bluetooth headsets often sound muffled or break audio in Teams calls?',
    ],
    relatedLinks: [
      { label: 'Runbook: Teams Sign-In Loop CAA20002', to: '/issues/microsoft-teams-stuck-on-sign-in-loop-error-caa20002-aadsts50058' },
      { label: 'Runbook: Teams Mic/Camera Blocked', to: '/issues/teams-microphone-or-camera-blocked-in-meetings' },
    ],
  },
  {
    id: 'jp-m365-licensing',
    category: 'Microsoft 365 Interview Questions',
    moduleId: 'microsoft-365',
    difficulty: 'Intermediate',
    topicTag: 'M365 Licensing Basics',
    question: 'Explain Microsoft 365 licensing basics (Business Basic vs Standard vs Premium) and how to offboard a departing user without losing their emails or paying forever.',
    beginnerExplanation:
      'Microsoft 365 licenses control which apps (web-only vs desktop Outlook/Excel, Intune device security, mailbox size) a user can open. When someone leaves, converting their mailbox to a Shared Mailbox keeps old emails searchable for free without wasting a paid license.',
    technicalAnswer:
      'Under 300 seats: Business Basic gives web/mobile Office apps + Exchange + Teams + OneDrive (no desktop install); Business Standard adds desktop Office apps (`Click-to-Run`); Business Premium adds Intune MDM, Defender for Business, and Entra ID P1 features (or F3 for frontline kiosk workers with 2 GB mailboxes). During offboarding, block sign-in and revoke sessions, convert the mailbox to a **Shared Mailbox** (free up to 50 GB without an Exchange license), grant manager delegate access, back up OneDrive data before the 30-day retention timer, and then remove the paid license for reuse.',
    practicalExample:
      'An audit uncovered 18 former employees still assigned $22/month Business Premium licenses just so managers could view old emails. Converting those 18 accounts to Shared Mailboxes, blocking sign-in, and unassigning licenses saved over $4,700/year with zero data loss.',
    troubleshootingProcedure: [
      'Check user’s assigned licenses in M365 Admin Center (`admin.microsoft.com` > Active Users) when they say "Word says Read-Only / Unlicensed".',
      'Verify license match: Business Basic users cannot activate desktop Outlook/Excel installations.',
      'For offboarding: Block sign-in > Revoke sessions > Convert mailbox to Shared Mailbox > Assign manager Read & Manage access > Copy OneDrive files > Remove paid license.',
    ],
    commonMistakes: [
      'Deleting an employee’s user account or removing the Exchange license BEFORE converting to a Shared Mailbox (which soft-deletes the mailbox after 30 days).',
      'Assigning Business Basic to an employee and wondering why desktop Word prompts "Product Notice / Unlicensed".',
    ],
    followUpQuestions: [
      'What is the storage limit of a free Shared Mailbox before an Exchange Online Plan 2 license is required?',
      'What happens to a user’s OneDrive files 30 days after their license/account is deleted?',
    ],
    relatedLinks: [
      { label: 'Microsoft 365 Guide', to: '/microsoft-365-guide' },
      { label: 'Microsoft 365 Administrator Roadmap', to: '/roadmap/microsoft-365-administrator' },
    ],
  },

  // ================= HELPDESK SUPPORT (3) =================
  {
    id: 'jp-hd-triage',
    category: 'Helpdesk Interview Preparation',
    moduleId: 'helpdesk',
    difficulty: 'Entry-Level',
    topicTag: 'Ticket Triage & SLA',
    question: 'Three tickets arrive at once: a VP’s secondary monitor is blurry, a whole department cannot print shipping labels, and an intern wants Photoshop installed. How do you prioritize and escalate?',
    beginnerExplanation:
      'Good helpdesk technicians don’t just answer whoever shouts loudest—they measure Impact (how many people or revenue workflows are stopped) multiplied by Urgency (how time-critical the work is).',
    technicalAnswer:
      'Prioritize using an **Impact × Urgency** matrix: (1) Entire shipping department unable to print labels is high business impact and high urgency (stops fulfillment revenue) — tackle or escalate immediately as P1/P2; (2) VP’s blurry secondary display impacts one user with a working primary screen (P3, schedule promptly); (3) Intern’s Photoshop install is a standard Service Request requiring software/license approval (P4). When escalating, always attach scope, error codes, logs/screenshots, and steps already tested so L2 doesn’t restart from zero.',
    practicalExample:
      'By triaging the shipping printer outage first—checking the warehouse print server queue and rebooting a stuck TCP/IP spooler—order fulfillment resumed in 12 minutes while the software request was routed cleanly for manager approval.',
    troubleshootingProcedure: [
      'Assess **Impact** (1 user vs whole team/department vs critical revenue system) and **Urgency** (work completely blocked vs minor inconvenience).',
      'Acknowledge high-priority tickets promptly and set realistic expectation timestamps.',
      'Check if a single user issue is actually a wider outage before deep-diving locally.',
      'If escalating to L2/Network/SysAdmin, include Symptom, Scope, Exact Error/Event ID, Commands Run, and User Availability.',
    ],
    commonMistakes: [
      'Spending 45 minutes on a low-priority software request while a team-wide outage waits in the queue.',
      'Escalating empty tickets saying only "Network broken, please check" with zero diagnostic steps.',
    ],
    followUpQuestions: [
      'What is the difference between an Incident and a Service Request in ITIL?',
      'What happens if a VP insists their cosmetic issue jumps ahead of a production outage?',
    ],
    relatedLinks: [
      { label: 'Help Desk Engineer Roadmap', to: '/roadmap/help-desk-engineer' },
      { label: 'Workplace Simulator (13 Tickets)', to: '/simulator' },
    ],
  },
  {
    id: 'jp-hd-remote',
    category: 'Helpdesk Interview Preparation',
    moduleId: 'helpdesk',
    difficulty: 'Entry-Level',
    topicTag: 'Remote Troubleshooting Workflow',
    question: 'What is your step-by-step process when troubleshooting a remote user over the phone or screen share?',
    beginnerExplanation:
      'Remote users are your eyes and hands. Staying calm, asking clear plain-English questions, confirming what changed recently, and narrating what you do on screen builds trust fast.',
    technicalAnswer:
      'Follow a structured 6-step troubleshooting workflow: (1) Greet warmly and gather **Symptom + Scope + Recent Changes** ("When did it last work?"); (2) Establish safe **Remote Session** or quick check (ask before taking mouse control); (3) Form a **Hypothesis** checking physical/network basics first; (4) **Test one change at a time** from fastest/least disruptive to deeper fixes; (5) **Verify resolution** with the user actually performing their task; (6) **Document clearly** in the ticket for future techs.',
    practicalExample:
      'A panicked remote user said "my computer deleted all my work!" Asking calm questions revealed she had accidentally plugged into a second monitor with duplicate display off; mirroring/extending displays resolved her call in two minutes.',
    troubleshootingProcedure: [
      'Listen without interrupting first, then clarify exact error messages and "Does this affect anyone else?"',
      'Ask permission before connecting via Remote Desktop/Quick Assist/TeamViewer.',
      'Test least invasive fixes first (re-seat cable, OWA vs desktop, reboot) before registry or reinstall actions.',
      'Test the solution alongside the user before closing the call.',
      'Write concise Symptom -> Root Cause -> Action -> Verification notes in the ticket.',
    ],
    commonMistakes: [
      'Taking over a caller’s mouse and clicking around silently without telling them what you’re doing.',
      'Changing three settings at once so you never learn which action actually fixed the problem.',
    ],
    followUpQuestions: [
      'What if the user’s internet is completely down and your remote screen-share tool cannot connect?',
      'How do you explain a technical root cause like "corrupted DNS cache" to a non-technical caller?',
    ],
    relatedLinks: [
      { label: 'IT Support Beginner Roadmap', to: '/roadmap/it-support-beginner' },
      { label: 'Interactive Challenges & Quizzes', to: '/challenges' },
    ],
  },
  {
    id: 'jp-hd-documentation',
    category: 'Helpdesk Interview Preparation',
    moduleId: 'helpdesk',
    difficulty: 'Entry-Level',
    topicTag: 'Ticket Documentation & Knowledge Base',
    question: 'Why do interviewers ask about ticket documentation, and what separates great ticket notes from bad ones?',
    beginnerExplanation:
      'Good ticket notes turn your single 15-minute fix into a cheat sheet for the next technician—saving the team hours if the issue returns next month and proving what happened during audits.',
    technicalAnswer:
      'Great ticket documentation follows a reproducible structure: User/Asset ID, Exact Symptom & Error Code, Diagnostic Scope & Commands Run, Root Cause Found, Exact Resolution Steps, and User Verification. Bad notes say "Fixed Outlook" or "Restarted PC"—which give L2 engineers zero clue when the caller phones back two days later with the exact same problem.',
    practicalExample:
      'By documenting the exact Event ID `7031` Print Spooler crash and specific Kyocera universal driver version that cured it, three fellow L1 techs closed identical tickets across the office in under five minutes.',
    troubleshootingProcedure: [
      'Record asset hostname/serial, error string, and business scope right at ticket creation.',
      'Paste short sanitized command outputs (`ipconfig`, `nslookup`, Event ID) while working.',
      'Before closing, summarize Root Cause and Verification clearly—and flag repeatable fixes as Knowledge Base articles.',
    ],
    commonMistakes: [
      'Closing tickets with one-word notes like "Done", "Fixed", or "User error".',
      'Pasting sensitive passwords, BitLocker recovery keys, or PII straight into public ticket comments.',
    ],
    followUpQuestions: [
      'Should you ever type a temporary password or BitLocker key inside permanent ticket notes?',
      'When should a recurring incident become a Problem record or Knowledge Base article?',
    ],
    relatedLinks: [
      { label: 'Sample Ticket Templates (Below)', to: '/job-preparation?module=portfolio-guide' },
      { label: 'All 325+ IT Runbooks', to: '/issues' },
    ],
  },

  // ================= DESKTOP SUPPORT (3) =================
  {
    id: 'jp-desk-printers',
    category: 'Desktop Support Interview Questions',
    moduleId: 'desktop-support',
    difficulty: 'Entry-Level',
    topicTag: 'Network Printers & Spooler',
    question: 'An office network printer says "Offline" on Windows or jobs stay stuck on "Deleting". How do you fix both?',
    beginnerExplanation:
      'Windows often connects printers using an unstable auto-discovery name (`WSD`) that breaks when the printer’s IP address changes, or a corrupted document jams the Print Spooler pipeline so nothing behind it can move.',
    technicalAnswer:
      'Confirm the printer itself is powered on, error-free, and pingable at its static/reserved IP (`ping <printer-ip>`). For a jammed queue, stop the `Spooler` service (`net stop spooler`), delete stuck `.spl`/`.shd` files in `C:\\Windows\\System32\\spool\\PRINTERS\\`, and run `net start spooler`. For repeating "Offline" issues on Windows, inspect Printer Properties > Ports: replace fragile `WSD` ports with a **Standard TCP/IP Port** pointing to the printer’s static/DHCP-reserved IP (RAW port 9100), and uncheck SNMP Status Enabled if SNMP blocks status.',
    practicalExample:
      'An entire accounting team’s shared HP printer went "Offline" every Monday after weekend router maintenance. Checking Port settings showed Windows had auto-added it via `WSD`. Rebinding the queue to a Standard TCP/IP Port on its DHCP reservation eliminated offline drops.',
    troubleshootingProcedure: [
      'Verify scope: does the printer show Offline for one PC or everyone? Confirm physical paper/toner/ready LED and `ping <printer-ip>`.',
      'If print queue is stuck deleting: run `net stop spooler`, empty `C:\\Windows\\System32\\spool\\PRINTERS\\*`, then `net start spooler`.',
      'Open `printmanagement.msc` or Control Panel > Printer Properties > Ports.',
      'Convert `WSD` port to `Standard TCP/IP Port` using the printer’s static/reserved IP (Port 9100), or disable SNMP status polling if misreporting.',
    ],
    commonMistakes: [
      'Reinstalling the printer driver 4 times while leaving the corrupted job in `spool\\PRINTERS` or leaving it on `WSD`.',
      'Assigning a random static IP inside the active DHCP pool without creating a DHCP reservation.',
    ],
    followUpQuestions: [
      'What is the difference between a WSD port and a Standard TCP/IP Port (Port 9100)?',
      'How do you deploy network printers automatically to 100 workstations?',
    ],
    relatedLinks: [
      { label: 'Runbook: Network Printer Shows Offline', to: '/issues/network-printer-shows-offline-on-windows-despite-being-powered-on' },
      { label: 'Simulator: Printer Offline Case', to: '/simulator?ticket=printer-offline' },
    ],
  },
  {
    id: 'jp-desk-bitlocker',
    category: 'Desktop Support Interview Questions',
    moduleId: 'desktop-support',
    difficulty: 'Intermediate',
    topicTag: 'BitLocker & Firmware',
    question: 'A user calls stuck on a blue BitLocker Recovery screen asking for a 48-digit key after a BIOS update or dock swap. How do you unlock it and prevent repeats?',
    beginnerExplanation:
      'BitLocker encrypts the hard drive and checks that the laptop’s startup hardware looks untouched before unlocking automatically. A BIOS update or security chip change makes BitLocker suspicious, so it pauses and asks for the 48-digit backup key.',
    technicalAnswer:
      'Verify user identity first, then retrieve the 48-digit Recovery Key matching the displayed **Key ID (first 8 characters)** from Microsoft Entra ID / Intune device recovery keys, Active Directory (`BitLocker Recovery` tab on the computer object), or `manage-bde`. Read the key carefully to the caller to boot into Windows. Afterward, inspect TPM status (`tpm.msc`), confirm BitLocker protection didn’t stay paused, and enforce best practice: always run **Suspend BitLocker** (`Suspend-BitLocker -MountPoint "C:" -RebootCount 1`) before flashing BIOS/UEFI firmware updates.',
    practicalExample:
      'Three ThinkPads prompted for BitLocker after a dock firmware & BIOS push. Checking the displayed 8-character Key ID in Entra ID unlocked them cleanly in under three minutes, and adding `Suspend BitLocker` to the deployment script prevented future prompts.',
    troubleshootingProcedure: [
      'Ask the caller to read the **Key ID** (first 8 characters shown on the blue recovery screen) and verify caller identity.',
      'Look up the matching 48-digit key in Entra ID / Intune or Active Directory Users & Computers (`BitLocker Recovery` tab).',
      'Enter the key to boot Windows, then verify `manage-bde -status` and `tpm.msc` show healthy `Protection On`.',
      'Before performing future BIOS/motherboard updates, run `Suspend-BitLocker -MountPoint "C:" -RebootCount 1`.',
    ],
    commonMistakes: [
      'Guessing or wiping the laptop when the recovery key is sitting right inside Entra ID or ADUC.',
      'Running BIOS updates manually without suspending BitLocker first.',
    ],
    followUpQuestions: [
      'What does the TPM (Trusted Platform Module) chip actually store during BitLocker boot?',
      'What if the BIOS accidentally switched SATA mode from AHCI to RAID or disabled Secure Boot?',
    ],
    relatedLinks: [
      { label: 'Runbook: BitLocker Recovery Prompt', to: '/issues/bitlocker-recovery-key-prompt-after-bios-or-dock-change' },
      { label: 'Desktop Support Roadmap', to: '/roadmap/desktop-support-engineer' },
    ],
  },
  {
    id: 'jp-desk-docks-hardware',
    category: 'Desktop Support Interview Questions',
    moduleId: 'desktop-support',
    difficulty: 'Entry-Level',
    topicTag: 'Docks, Monitors & Slow PC',
    question: 'A user complains their laptop is painfully slow, fans roar, or external dock monitors flicker randomly. How do you triage hardware vs OS?',
    beginnerExplanation:
      'Before blaming "the computer is old," check what’s actually maxed out inside Task Manager (CPU, Memory, Disk, Thermal heat) and test unplugging accessories like USB-C docks to isolate whether the laptop or the dock is failing.',
    technicalAnswer:
      'Open Task Manager (`Ctrl+Shift+Esc`) > Performance & Processes to identify if CPU is pegged/throttled (check clock speed—e.g. stuck at `0.39 GHz` indicates thermal or bad charger throttling), RAM is >90%, or Disk is 100% active. Check `powercfg` / battery / OEM AC adapter wattage. For USB-C dock monitor flicker or dropped Ethernet, test HDMI/direct port vs dock, power-cycle the dock (unplug AC + USB-C for 30 seconds), and update Thunderbolt/DisplayLink dock firmware and GPU drivers.',
    practicalExample:
      'An engineer’s laptop lagged terribly every afternoon despite 32 GB RAM. Task Manager Performance showed CPU pinned at `0.40 GHz` under 100% load because a damaged third-party USB-C charger triggered hardware power throttling—swapping to the 90W OEM charger restored full 3.8 GHz speed immediately.',
    troubleshootingProcedure: [
      'Inspect Task Manager (`Performance` tab): look at CPU GHz speed, Memory %, Disk % active time, and GPU load.',
      'Check if laptop vents are blocked/overheating or running on an under-wattage dock/charger.',
      'For dock flicker: test monitor directly on laptop HDMI/DisplayPort to separate monitor/cable from dock firmware.',
      'Power-drain dock (disconnect power + laptop for 30 seconds) and apply OEM dock firmware & BIOS updates.',
    ],
    commonMistakes: [
      'Ordering a replacement laptop before testing whether a $25 HDMI cable or under-powered USB-C hub caused the flicker.',
      'Ignoring CPU clock speed (`0.40 GHz` thermal/power throttling) when looking only at `% CPU Utilization`.',
    ],
    followUpQuestions: [
      'Why does a laptop sometimes run dramatically slower when plugged into an under-powered USB-C monitor?',
      'What startup checks do you inspect if Disk stays at 100% after every reboot?',
    ],
    relatedLinks: [
      { label: 'Simulator: Slow Computer Triage', to: '/simulator?ticket=slow-computer' },
      { label: 'Simulator: Laptop Overheating', to: '/simulator?ticket=laptop-overheating' },
    ],
  },

  // ================= SCENARIO-BASED TECHNICAL (2) =================
  {
    id: 'jp-scen-outage',
    category: 'Scenario-Based Technical Interviews',
    moduleId: 'scenario-based',
    difficulty: 'Intermediate',
    topicTag: 'Live Outage Isolation',
    question: 'Scenario: It’s 9:00 AM Monday. A caller says "Nothing works—the internet is completely down!" Walk the interviewer through your exact first 5 minutes.',
    beginnerExplanation:
      'Interviewers give vague scenarios on purpose to watch how calmly you think. Your superpower is narrowing "everything is broken" down to a specific scope: one app, one laptop, one floor switch, or the whole company ISP.',
    technicalAnswer:
      'First clarify **Symptom & Scope**: Can they open ANY site vs one internal app? Are teammates nearby affected? Second, run **Bottom-Up Network Checks** on the caller’s machine: verify Wi-Fi/cable link, check `ipconfig /all` (rule out `169.254.x.x` DHCP failure), `ping <default-gateway>` (rule out LAN/AP), `ping 1.1.1.1` (rule out WAN/ISP), and `nslookup` (isolate DNS). Third, if multiple users on that switch/floor fail, immediately escalate P1/Major Incident to Network Ops with exact affected VLAN/building/pings.',
    practicalExample:
      'When three employees called claiming "the internet died," checking `ipconfig` showed valid gateways and `ping 1.1.1.1` passed—only `nslookup` timed out against the secondary internal DNS server after a Sunday patch. Restarting the DNS Service restored access for 200 users in 4 minutes.',
    troubleshootingProcedure: [
      'Ask 2 fast questions: "Can anyone sitting near you get online?" and "Is it every website or one specific work app?"',
      'Check physical/Wi-Fi icon, then run `ipconfig /all` (valid IP, Subnet, Gateway, DNS?).',
      'Test `ping <gateway>` -> `ping 1.1.1.1` -> `nslookup company.com`.',
      'Verify M365/SaaS status pages if external ISP works for general sites (`google.com`) but one cloud app fails.',
      'Alert Network/SysAdmin team immediately with hard diagnostic scope if multi-user.',
    ],
    commonMistakes: [
      'Telling the caller to reboot their router or PC for 5 minutes before checking whether 50 coworkers are already offline too.',
      'Giving a rambling answer without structured layers (Scope -> IP -> Gateway -> Internet -> DNS).',
    ],
    followUpQuestions: [
      'If `ping 1.1.1.1` succeeds for everyone, what two places do you check immediately next?',
      'How do you communicate proactively while an ISP outage is being worked on?',
    ],
    relatedLinks: [
      { label: 'Visual Lab: How Internet & DNS Flow Works', to: '/learning-lab' },
      { label: 'Simulator: DNS Failure Case', to: '/simulator?ticket=dns-failure' },
    ],
  },
  {
    id: 'jp-scen-bec',
    category: 'Scenario-Based Technical Interviews',
    moduleId: 'scenario-based',
    difficulty: 'Intermediate',
    topicTag: 'Phishing & Account Compromise',
    question: 'Scenario: A user admits "I clicked an invoice link 10 minutes ago and typed my Microsoft 365 password." What immediate containment steps do you take?',
    beginnerExplanation:
      'When someone gives away their password on a fake login page, speed matters more than perfection. You need to lock the front door, kick out anyone already inside, check if they left sneaky rules behind, and alert security.',
    technicalAnswer:
      'Treat it as a potential Business Email Compromise (BEC) immediately: (1) **Block Sign-In / Reset Password** and **Revoke All Active Entra ID Sessions** (`Revoke-MgUserSignInSession`)—resetting the password alone does NOT invalidate existing stolen session cookies!; (2) Audit **MFA authentication methods** to ensure the attacker didn’t enroll a rogue Authenticator/phone number; (3) Check **Inbox Rules** and external forwarding in Exchange (`Get-InboxRule`) for hidden rules auto-deleting security alerts or forwarding mail; (4) Review Entra Sign-in Logs & escalate to Security/SOC with timeline and phishing URL.',
    practicalExample:
      'A payroll clerk fell for an Adobe PDF phishing page. Immediately revoking sessions, removing a newly enrolled rogue phone MFA method, and deleting an inbox rule that moved replies to RSS Feeds stopped fraudulent bank-change emails before any wire transfer occurred.',
    troubleshootingProcedure: [
      'Immediately revoke all active M365/Entra ID refresh & access sessions AND reset the password.',
      'Inspect User Authentication Methods in Entra ID and delete any unfamiliar MFA phone/app registered recently.',
      'Check Exchange Inbox Rules, Forwarding settings, and Sent Items for hidden persistence or outbound phishing blasts.',
      'Inspect Entra Sign-in Logs (unusual country/IP/user-agent) and escalate to Security Ops / SOC with full IOC details.',
    ],
    commonMistakes: [
      'Only resetting the password without clicking **Revoke Sessions**—leaving stolen OAuth/session tokens active for hours!',
      'Forgetting to check hidden Inbox Rules (`Mark as read & move to RSS/Archive`) and Sent Items.',
    ],
    followUpQuestions: [
      'Why isn’t resetting the password enough if the attacker bypassed MFA via an adversary-in-the-middle (AiTM) phishing link?',
      'Should you lecture or blame the user on the call?',
    ],
    relatedLinks: [
      { label: 'Microsoft 365 Troubleshooting Guide', to: '/microsoft-365-guide' },
      { label: 'Runbook: MFA Lockout & Recovery', to: '/issues/user-locked-out-of-mfa-after-upgrading-or-losing-mobile-phone' },
    ],
  },

  // ================= HR & BEHAVIORAL (2 Deep Q&As + STAR Guide) =================
  {
    id: 'jp-hr-frustrated-user',
    category: 'HR Interview Preparation',
    moduleId: 'hr-behavioral',
    difficulty: 'Entry-Level',
    topicTag: 'De-Escalation & Communication',
    question: 'Tell me about a time you dealt with an angry or frustrated non-technical person—and how you handled it.',
    beginnerExplanation:
      'Hiring managers know almost anyone can Google a Windows error—what they can’t easily teach is patience under stress. They want to see that you listen calmly, acknowledge why the user is stressed (deadlines, not computers), and stay focused on fixing the problem.',
    technicalAnswer:
      'Structure your answer using **STAR (Situation, Task, Action, Result)**: briefly set the context, own your responsibility to calm the conversation and resolve the blocker, walk through concrete actions (active listening without interrupting, validating their deadline urgency, translating technical fixes into plain language, giving status updates), and share the positive measurable outcome—such as restoring their workflow on time and earning praise or repeat trust.',
    practicalExample:
      'A sales director yelled that her laptop crashed 20 minutes before a client pitch. Staying calm, thanking her for flagging the deadline, bypassing the stalled desktop Outlook via `outlook.office.com` in 90 seconds so she presented on time, and fixing the broken `.ost` afterward turned an escalation into a thank-you note to my manager.',
    troubleshootingProcedure: [
      'Situation: Briefly describe a genuine stressful support/customer moment (1–2 sentences).',
      'Task: State your goal—de-escalate the tension and restore their ability to work before the deadline.',
      'Action: Highlight listening calmly, avoiding blame/jargon, offering an immediate workaround, and confirming the fix.',
      'Result: End with what changed afterward (ticket resolved, relationship improved, or documentation added).',
    ],
    commonMistakes: [
      'Criticizing the user ("they were clueless and wouldn’t listen")—instant red flag for Helpdesk hiring.',
      'Spending 3 minutes explaining technical background while skipping what YOU personally said and did.',
    ],
    followUpQuestions: [
      'What would you do if a caller continues using abusive language on a recorded support line?',
      'How do you adjust your tone when supporting a brand-new employee vs a senior software developer?',
    ],
    relatedLinks: [
      { label: 'STAR Interview Guide (Below)', to: '/job-preparation?module=hr-behavioral' },
      { label: 'All IT Career Roadmaps', to: '/roadmap' },
    ],
  },
  {
    id: 'jp-hr-mistake',
    category: 'HR Interview Preparation',
    moduleId: 'hr-behavioral',
    difficulty: 'Entry-Level',
    topicTag: 'Ownership & Continuous Learning',
    question: 'Tell me about a technical mistake you made (or a time you didn’t know an answer)—how did you handle it?',
    beginnerExplanation:
      'Every technician makes mistakes eventually. Interviewers are testing whether you hide mistakes and blame others, or own them immediately, limit the damage, fix it cleanly, and build a habit so it never happens again.',
    technicalAnswer:
      'Never say "I’ve never made a mistake." Pick a real, honest technical mistake with clear accountability (for example, resetting the wrong setting, forgetting a backup before a profile rebuild, or misreading a subnet/ticket). Explain how you immediately owned it transparently, notified your lead or user honestly, fixed/recovered it safely, and put a personal safeguard checklist in place afterward so the whole team benefited.',
    practicalExample:
      'Early in my home lab / junior role, I deleted an Outlook profile before checking whether the user had local unsynced `.pst` contacts saved outside Exchange. I owned the mistake immediately, restored the `.pst` from the local `Users\\AppData` backup path, verified every folder with her, and added "Verify local PST/AutoComplete backup" to my checklist.',
    troubleshootingProcedure: [
      'Choose a genuine, recoverable mistake—avoid fatal ethical lapses or blaming coworkers.',
      'Show immediate transparency ("I caught the issue and flagged it right away instead of hoping nobody noticed").',
      'Detail the recovery steps and verification.',
      'Close with the concrete checklist or habit you adopted permanently afterward.',
    ],
    commonMistakes: [
      'Saying "My biggest weakness is I work too hard" or "I’ve never broken anything"—sounds rehearsed and insincere.',
      'Blaming a teammate, bad ticket notes, or "dumb users" for your action.',
    ],
    followUpQuestions: [
      'How do you stay sharp when encountering an error code you’ve never seen in your life?',
      'Where do you go first when researching an unfamiliar Microsoft or Linux issue?',
    ],
    relatedLinks: [
      { label: 'IT Resume & ATS Checklist', to: '/job-preparation?module=resume-guide' },
      { label: 'My Learning Dashboard', to: '/my-learning' },
    ],
  },
];

export const ATS_RESUME_CHECKLIST: AtsChecklistItem[] = [
  {
    id: 'ats-single-column',
    section: 'Formatting & ATS Parsing',
    title: 'Use a clean single-column layout without tables, graphics, or skill-progress bars',
    detail: 'Applicant Tracking Systems strip or scramble multi-column boxes and "80% PowerShell" progress bars.',
  },
  {
    id: 'ats-standard-headings',
    section: 'Formatting & ATS Parsing',
    title: 'Stick to standard section titles: Summary, Technical Skills, Experience, Projects, Certifications',
    detail: 'Creative labels like "My Tech Arsenal" prevent ATS parsers from categorizing your experience correctly.',
  },
  {
    id: 'ats-file-format',
    section: 'Formatting & ATS Parsing',
    title: 'Export selectable PDF or clean plain text (never a flat scanned image PDF)',
    detail: 'Verify you can highlight every single word on your exported PDF before uploading.',
  },
  {
    id: 'ats-core-keywords',
    section: 'Technical Skills & Keywords',
    title: 'Group skills cleanly: Windows 10/11, TCP/IP & DNS/DHCP, Active Directory & GPO, M365/Entra ID, Ticketing',
    detail: 'Mirror authentic terminology from job descriptions (e.g., ADUC, ServiceNow, MFA, Print Spooler, VPN).',
  },
  {
    id: 'ats-exact-certs',
    section: 'Technical Skills & Keywords',
    title: 'List earned vs in-progress certifications honestly (e.g., "CompTIA A+ (In Progress — Exam May 2026)")',
    detail: 'Never claim uncompleted certifications as earned; listing expected exam dates honestly still matches ATS filters.',
  },
  {
    id: 'ats-action-bullets',
    section: 'Experience & Lab Bullets',
    title: 'Start every bullet with an action verb + tool/command used + concrete troubleshooting outcome',
    detail: 'Replace "Helped users with computers" with specific workflows like Event ID 4740, DISM/SFC, or DNS isolation.',
  },
  {
    id: 'ats-transferable-exp',
    section: 'Experience & Lab Bullets',
    title: 'Reframe retail/customer-service jobs around de-escalation, high-volume queues, and process adherence',
    detail: 'Helpdesk hiring managers actively value calm customer handling under tight SLA pressure.',
  },
  {
    id: 'ats-homelab-projects',
    section: 'Experience & Lab Bullets',
    title: 'Include a dedicated "IT Labs & Technical Projects" section if you have no formal IT job title yet',
    detail: 'Documenting an Active Directory + DNS/DHCP virtual lab proves practical hands-on initiative.',
  },
];

export const RESUME_BULLET_COMPARISONS: ResumeBulletComparison[] = [
  {
    id: 'rb-ad',
    focusArea: 'Active Directory & Security',
    weakBullet: 'Reset user passwords and fixed account login problems.',
    strongBullet:
      'Resolved recurring Active Directory account lockouts by tracing Security Event ID 4740 on the PDC Emulator, clearing stale Credential Manager entries, and verifying caller identity out-of-band before password resets.',
    whyItWorks: 'Proves you understand both the exact AD diagnostic mechanism (Event ID 4740) and security verification.',
  },
  {
    id: 'rb-net',
    focusArea: 'Networking & DNS/DHCP',
    weakBullet: 'Helped people when Wi-Fi or internet stopped working.',
    strongBullet:
      'Isolated wired, Wi-Fi, and split-tunnel VPN outages using ipconfig, ping, nslookup, and tracert—distinguishing APIPA 169.254.x.x DHCP failures from internal DNS resolution and MTU drops.',
    whyItWorks: 'Names real diagnostic tools and shows structured layer-by-layer isolation.',
  },
  {
    id: 'rb-m365',
    focusArea: 'Microsoft 365 & Outlook',
    weakBullet: 'Supported Microsoft Office and email issues.',
    strongBullet:
      'Troubleshot Outlook hanging profiles via Safe Mode (`outlook.exe /safe`), managed Entra ID MFA re-registrations, verified Exchange Online mail flow, and resolved OneDrive Known Folder Move sync conflicts.',
    whyItWorks: 'Hits high-value M365/Entra ID keywords without buzzword stuffing.',
  },
  {
    id: 'rb-transferable',
    focusArea: 'Non-IT Customer Service Transferable',
    weakBullet: 'Worked cashier and helped customers at retail store.',
    strongBullet:
      'Handled 50+ customer interactions daily in a fast-paced queue, de-escalated urgent billing disputes calmly, and documented clear issue summaries for shift handoffs.',
    whyItWorks: 'Directly translates customer service into Service Desk SLA, triage, and documentation readiness.',
  },
];

export const PORTFOLIO_PROJECT_GUIDE: PortfolioProjectGuideItem[] = [
  {
    id: 'proj-ad-lab',
    title: 'Home Lab 1: Windows Server Active Directory, DNS, DHCP & GPO Lab',
    targetRole: 'Helpdesk & Active Directory Support',
    estimatedTime: 'Weekend build (3–4 hours)',
    skillsDemonstrated: [
      'Windows Server evaluation VM + Windows 10/11 client VM (VirtualBox / Hyper-V)',
      'Promoting a Domain Controller + configuring internal AD DNS + DHCP scope',
      'Creating OUs, security groups, and deploying a mapped drive / screen-lock GPO',
      'Testing & resolving an intentional Event ID 4740 lockout and verifying via gpresult /h',
    ],
    stepsToBuild: [
      'Download free Windows Server Evaluation & Windows 11 Enterprise evaluation ISOs into VirtualBox or Hyper-V on an internal virtual network.',
      'Assign static IP to the Server VM, install AD DS + DNS + DHCP roles, and promote a test domain (e.g., `lab.internal`).',
      'Point the Windows 11 client VM DNS ONLY to the Server VM IP, join the domain, and sign in as a test user.',
      'Write a 1-page GitHub/Notion lab note with screenshots showing `gpresult /r` and how you traced a test account lockout.',
    ],
    resumeReadyDescription:
      'Built a virtual Active Directory home lab (Windows Server + Windows 11 clients) configuring AD DS, DNS, DHCP, OU structures, and Group Policy objects; practiced resolving GPO filtering and Event ID 4740 account lockouts.',
    relatedPracticeLink: { label: 'Active Directory Roadmap', to: '/roadmap/active-directory' },
  },
  {
    id: 'proj-net-diag',
    title: 'Home Lab 2: End-to-End Network Troubleshooting & Subnetting Workbook',
    targetRole: 'Helpdesk & Network Support Engineer',
    estimatedTime: '2–3 hours',
    skillsDemonstrated: [
      'IPv4 CIDR subnet calculations (/24, /25, /26, /30)',
      'Capturing DNS & DHCP DORA packets or verifying nslookup / tracert outputs',
      'Documenting fixes for intentional misconfigurations (wrong gateway, bad DNS, hosts override)',
    ],
    stepsToBuild: [
      'Design a 3-VLAN small office IP plan (Staff `/25`, Printers `/27`, Guest Wi-Fi `/24`) using our Subnet Calculator.',
      'Test breaking DNS on a lab VM (`hosts` file override + wrong DNS IP) and document the exact `ipconfig`, `ping`, and `nslookup` evidence used to pinpoint it.',
      'Publish a clean Markdown troubleshooting playbook in a GitHub repository you can link on your resume.',
    ],
    resumeReadyDescription:
      'Designed multi-subnet IPv4 office addressing plans and authored a diagnostic CLI playbook demonstrating systematic resolution of APIPA DHCP failures, gateway misconfigurations, and DNS NXDOMAIN faults.',
    relatedPracticeLink: { label: 'Open Subnet & DNS Tools', to: '/networking-tools' },
  },
  {
    id: 'proj-ticket-kb',
    title: 'Project 3: 5-Case IT Helpdesk Ticket & Knowledge Base Portfolio',
    targetRole: 'L1 Helpdesk & Desktop Support',
    estimatedTime: '2 hours',
    skillsDemonstrated: [
      'Symptom -> Isolation -> Root Cause -> Action -> Verification documentation discipline',
      'Plain-English customer explanation vs concise L2 technical handoff',
      'Windows Event Viewer, Print Spooler, and M365/Outlook triage fluency',
    ],
    stepsToBuild: [
      'Complete 5 scenarios inside the IT SUPPORT Workplace Simulator (APIPA DHCP, DNS, Offline Printer, Outlook Hang, AD Lockout).',
      'Write each case in clean ticket format following our Sample Ticket Documentation templates below.',
      'Bring printed or GitHub copies to interviews to prove you already document at enterprise standards.',
    ],
    resumeReadyDescription:
      'Authored a structured 5-ticket Helpdesk Troubleshooting Portfolio covering DHCP APIPA recovery, Outlook Safe Mode isolation, WSD-to-TCP/IP printer stabilization, and Windows Update DISM/SFC repair.',
    relatedPracticeLink: { label: 'Launch Workplace Simulator', to: '/simulator' },
  },
];

export const SAMPLE_TICKET_DOCUMENTS: SampleTicketDocument[] = [
  {
    id: 'tick-dhcp',
    ticketNumber: 'INC-2048',
    title: 'Laptop Connected to Office-WiFi With "No Internet" (APIPA 169.254.112.40)',
    priority: 'P3 · Medium',
    symptom:
      'Caller reports full Wi-Fi bars on Windows 11 laptop in East Wing conference room, unable to load browser or Teams. Coworkers in same room confirm internet works normally.',
    isolationChecks: [
      'Confirmed multi-user check: coworkers on same SSID are online -> isolated to caller endpoint.',
      'Ran `ipconfig /all` -> Wi-Fi adapter showed `Autoconfiguration IPv4 Address: 169.254.112.40` (APIPA) with no Default Gateway.',
      'Attempted `ipconfig /release && ipconfig /renew` -> initially timed out before re-associating SSID.',
    ],
    rootCause: 'Stale Wi-Fi DHCP lease association prevented endpoint from completing DHCP DORA handshake.',
    resolutionAction: [
      'Forgot and reconnected to `Office-WiFi` profile to force fresh WPA2/DHCP negotiation.',
      'Ran `ipconfig /renew` and received valid lease `10.20.14.88/24` with Gateway `10.20.14.1` and internal DNS `10.20.1.10`.',
    ],
    verification: 'Confirmed `ping 10.20.14.1`, `nslookup portal.company.local`, and live Microsoft Teams call audio with caller.',
    escalationNote: 'No escalation needed. Flagged DHCP scope utilization check (`72% used`) for weekly review.',
  },
  {
    id: 'tick-printer',
    ticketNumber: 'INC-2091',
    title: 'Finance Shared Kyocera Printer Showing "Offline" Across 4 Workstations',
    priority: 'P2 · High',
    symptom:
      'Four Finance team users report `FIN-KYOCERA-02` displays "Offline" in Windows Settings during month-end check runs. Printer LCD displays "Ready".',
    isolationChecks: [
      'Confirmed multi-user impact (4 workstations) -> checked printer IP via device configuration sheet (`10.20.30.45`).',
      'Pinged `10.20.30.45` cleanly (`<2ms`, 0% loss) -> network & printer online.',
      'Opened Print Server queue -> discovered queue bound via auto-discovered `WSD` port plus 1 corrupted stuck job.',
    ],
    rootCause: 'Unstable WSD port mapping lost status sync after weekend power cycle, compounded by stalled spooler job.',
    resolutionAction: [
      'Stopped `Print Spooler` on print server, cleared stalled `.spl`/`.shd` job in `spool\\PRINTERS`, restarted spooler.',
      'Verified DHCP reservation for `10.20.30.45` and switched printer queue from `WSD` to `Standard TCP/IP Port (RAW 9100)`.',
    ],
    verification: 'Printer immediately transitioned to `Ready`; caller printed 2-page test invoice successfully.',
    escalationNote: 'Created KB entry recommending Standard TCP/IP ports on all department printers.',
  },
];

export const STAR_INTERVIEW_TEMPLATES: StarStoryTemplate[] = [
  {
    id: 'star-escalation',
    prompt: 'Tell me about handling a stressed or angry caller on a tight deadline.',
    whatInterviewersLookFor: 'Empathy, calm voice, fast workaround first, root-cause fix second, zero defensiveness.',
    situation: 'A team lead called 15 minutes before a client demo saying desktop Outlook wouldn’t open at all.',
    task: 'Keep the caller calm, ensure she got into her meeting files immediately, and diagnose the client failure afterward.',
    action:
      'Acknowledge her deadline urgency right away, direct her to `outlook.office.com` in 60 seconds so her client presentation ran smoothly, then launch `outlook.exe /safe` afterward to isolate and disable a crashing add-in.',
    result: 'She presented on time with zero stress, Outlook launched cleanly afterward, and she sent positive feedback.',
    communicationTip: 'Always pair empathy ("I hear how urgent your 10 AM demo is—let’s get you access fast") with one clear next step.',
  },
  {
    id: 'star-troubleshooting',
    prompt: 'Walk me through a tricky problem where the first obvious fix didn’t work.',
    whatInterviewersLookFor: 'Structured elimination (not guessing), curiosity, checking logs/evidence, verifying root cause.',
    situation: 'A remote analyst couldn’t open internal apps even though her home Wi-Fi worked and VPN showed Connected.',
    task: 'Determine why traffic wasn’t crossing the VPN properly.',
    action:
      'Tested IP reachability (`ping 10.10.2.15` succeeded) vs hostname (`nslookup intranet.corp` returned public ISP NXDOMAIN), spotted a conflicting manual DNS IP on her Wi-Fi adapter, switched IPv4 DNS back to Automatic, and flushed DNS.',
    result: 'Intranet & mapped drives connected immediately and I added the `ipconfig /all` check to team onboarding notes.',
    communicationTip: 'Explain WHY you ran each command ("Pinging by IP proved the tunnel worked, pointing us straight to DNS").',
  },
];

export const TECHNICAL_COMMUNICATION_TIPS: Array<{ title: string; detail: string }> = [
  {
    title: 'Think Out Loud in Layers (Scope -> Evidence -> Fix -> Verify)',
    detail:
      'Never blurt out a single command like "I’d reinstall Windows." Walk the interviewer cleanly through: Is it 1 user or many? What changed? What does `ipconfig` / Event Viewer say? How will you verify the fix?',
  },
  {
    title: 'Translate Jargon Without Talking Down',
    detail:
      'Show you can speak plain English to end users ("Your computer grabbed a temporary placeholder IP because it couldn’t hear the office router") and technical specifics to engineers ("APIPA 169.254.x.x indicates failed DHCP DORA").',
  },
  {
    title: 'Be Honest When You Don’t Know—Then Describe How You’d Find It',
    detail:
      'Saying "I haven’t configured Intune Autopilot in production yet, though I would verify device enrollment logs, TPM attestation, and Microsoft docs" beats guessing wildly every single time.',
  },
];
