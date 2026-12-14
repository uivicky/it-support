/**
 * IT SUPPORT — Phase 7: Advanced Real-World IT Support Lab Datasets
 * 10 interactive, browser-only educational simulations covering Windows, DNS, DHCP,
 * Active Directory, Microsoft 365, Linux CLI, Network Connectivity, Printers, VPN, and File Permissions.
 * Strictly fictional demo data only (northstar-lab.internal / private RFC1918 lab ranges).
 */

export type AdvancedLabWorkbenchType =
  | 'windows'
  | 'dns'
  | 'dhcp'
  | 'active-directory'
  | 'microsoft-365'
  | 'linux'
  | 'network'
  | 'printer'
  | 'vpn'
  | 'file-permissions';

export interface LabDiagnosticOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface LabDiagnosticStep {
  stepNumber: number;
  title: string;
  prompt: string;
  hint: string;
  options: LabDiagnosticOption[];
}

export interface LabKnowledgeQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LabRelatedLink {
  label: string;
  to: string;
  kind: 'runbook' | 'lesson' | 'roadmap' | 'job-prep' | 'tool' | 'ticket';
}

export interface AdvancedLabModule {
  id: string;
  ticketNumber: string;
  title: string;
  shortTitle: string;
  domain: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedMinutes: number;
  workbenchType: AdvancedLabWorkbenchType;
  ticket: {
    callerName: string;
    callerRole: string;
    department: string;
    urgency: 'Medium' | 'High' | 'Critical';
    deviceHostname: string;
    problemReport: string;
    environmentSummary: string;
  };
  safetyNotice: string;
  workbenchInstructions: string;
  diagnosticSteps: LabDiagnosticStep[];
  finalResolution: {
    rootCause: string;
    summary: string;
    stepsApplied: string[];
    whyNotShortcuts: string;
  };
  verificationProcedure: {
    command: string;
    expectedOutput: string;
    checklist: string[];
  };
  knowledgeCheck: LabKnowledgeQuestion[];
  relatedLinks: LabRelatedLink[];
}

export const ADVANCED_LAB_MODULES: AdvancedLabModule[] = [
  {
    id: 'windows-troubleshooting',
    ticketNumber: 'LAB-201',
    title: 'Windows 11 Update Failure (0x80070005), Service Crash & Event Viewer Triage',
    shortTitle: 'Windows Troubleshooting',
    domain: 'Windows 10 & Windows 11',
    difficulty: 'Beginner',
    estimatedMinutes: 8,
    workbenchType: 'windows',
    ticket: {
      callerName: 'Rohan Mehta',
      callerRole: 'Financial Analyst',
      department: 'Finance Operations',
      urgency: 'High',
      deviceHostname: 'FIN-LAPTOP-142',
      problemReport:
        'My Windows 11 laptop refuses to install the monthly security update (error 0x80070005), startup takes 4 minutes, and my docking USB network adapter keeps dropping with a yellow warning icon.',
      environmentSummary:
        'Windows 11 Pro 24H2 · BitLocker Enabled · Domain-joined (northstar-lab.internal) · 18 GB free disk space',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: All Event Viewer logs, Device Manager nodes, and Windows Update services below run on fictional demo data for FIN-LAPTOP-142. No commands run on your real PC.',
    workbenchInstructions:
      'Switch between Event Viewer, Device Manager, and Windows Update tabs to inspect Event IDs 7000 / 20, flagged hardware drivers, and stopped services before choosing your actions.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Inspect Logs & Hardware State First',
        prompt:
          'Before running blind repair scripts, what do the Event Viewer System log and Device Manager inside FIN-LAPTOP-142 reveal?',
        hint: 'Check the Critical/Error rows in the simulated Event Viewer and the flagged adapter in Device Manager.',
        options: [
          {
            id: 'win-1a',
            label:
              'Event ID 7000 shows wuauserv failing due to corrupted SoftwareDistribution cache, and Device Manager shows Realtek USB GbE Family Controller Code 43 / outdated driver',
            isCorrect: true,
            feedback:
              'Correct! Checking Event Viewer and Device Manager separates two real symptoms: Windows Update service failure (0x80070005 / corrupted cache) and a failing dock NIC driver.',
          },
          {
            id: 'win-1b',
            label:
              'Immediately reimage the laptop with a fresh Windows 11 ISO without reading Event Viewer',
            isCorrect: false,
            feedback:
              'Too destructive as a first step. Reimaging wipes user data and takes hours when Event Viewer clearly points to a repairable update cache and NIC driver.',
          },
          {
            id: 'win-1c',
            label:
              'Disable Windows Defender Real-Time Protection permanently so error 0x80070005 stops blocking updates',
            isCorrect: false,
            feedback:
              'Unsafe! Turning off endpoint protection exposes a corporate finance workstation to malware and does not repair corrupted SoftwareDistribution files.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Repair Windows Update Cache & Component Store',
        prompt:
          'You confirmed wuauserv and BITS failed to commit updates after an unexpected shutdown. What is the clean, non-destructive repair sequence?',
        hint: 'Stop update services before renaming the cache folder, then verify OS files.',
        options: [
          {
            id: 'win-2a',
            label:
              'Stop wuauserv & bits, rename SoftwareDistribution to .old, restart services, and run DISM /Online /Cleanup-Image /RestoreHealth + sfc /scannow',
            isCorrect: true,
            feedback:
              'Spot on! Stopping update services releases file locks so renaming SoftwareDistribution forces a clean cache rebuild, while DISM + SFC heal damaged Windows system files.',
          },
          {
            id: 'win-2b',
            label:
              'Delete C:\\Windows\\System32\\drivers manually so Windows downloads fresh system files',
            isCorrect: false,
            feedback:
              'Never delete System32 drivers directly—this causes immediate BSOD INACCESSIBLE_BOOT_DEVICE on reboot.',
          },
          {
            id: 'win-2c',
            label:
              'Edit the Registry to spoof the Windows build number as already patched',
            isCorrect: false,
            feedback:
              'Spoofing build keys leaves real security vulnerabilities unpatched and breaks WSUS/Intune compliance reporting.',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Resolve Startup Slowness & Dock Driver Fault',
        prompt:
          'How should you permanently fix the 4-minute boot delay and the flagged USB GbE dock adapter?',
        hint: 'Check Startup Impact and signed vendor drivers in the Device Manager tab.',
        options: [
          {
            id: 'win-3a',
            label:
              'Reinstall/update the signed Realtek USB GbE dock driver via Device Manager and disable non-essential High-impact user startup apps in Task Manager',
            isCorrect: true,
            feedback:
              'Exactly right. Updating to the vendor-signed driver clears the Code 43 fault, and disabling bloated startup updaters cuts boot time safely without stripping core security agents.',
          },
          {
            id: 'win-3b',
            label:
              'Disable all services inside msconfig (including Microsoft services) to boot faster',
            isCorrect: false,
            feedback:
              'Disabling all services in msconfig can disable BitLocker/network/login services and lock the user out of the laptop.',
          },
          {
            id: 'win-3c',
            label:
              'Ask the user to unplug the Ethernet cable permanently and use guest mobile hotspot',
            isCorrect: false,
            feedback:
              'Workarounds that abandon corporate wired LAN leave the dock broken and bypass internal domain policies.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'An interrupted cumulative update corrupted C:\\Windows\\SoftwareDistribution, leaving wuauserv unable to commit patches (0x80070005), compounded by an outdated USB-C dock NIC driver and 5 High-impact startup apps.',
      summary:
        'Stopping update services, rebuilding SoftwareDistribution, running DISM + SFC, updating the dock driver, and trimming High-impact startup apps restored clean patching and fast boot.',
      stepsApplied: [
        'Verified Event ID 7000 (wuauserv) and Device Manager Code 43 on Realtek USB GbE.',
        'Stopped wuauserv and bits, renamed C:\\Windows\\SoftwareDistribution to SoftwareDistribution.old, and restarted both services.',
        'Ran DISM /RestoreHealth and sfc /scannow to repair protected Windows Update components.',
        'Updated Realtek USB GbE driver and disabled non-essential High-impact startup entries.',
      ],
      whyNotShortcuts:
        'Reimaging wastes half a day, and disabling Defender or system services creates security and login outages.',
    },
    verificationProcedure: {
      command: 'sfc /scannow && sc query wuauserv',
      expectedOutput:
        'Windows Resource Protection did not find any integrity violations.\nSERVICE_NAME: wuauserv\n        STATE              : 4  RUNNING',
      checklist: [
        'Confirm Settings -> Windows Update completes security patch installation cleanly.',
        'Confirm Device Manager shows zero yellow warning triangles.',
        'Reboot once and confirm desktop loads within normal startup duration.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'win-kc-1',
        question:
          'Why must you stop wuauserv and bits before renaming C:\\Windows\\SoftwareDistribution?',
        options: [
          'Running services hold open file handles that cause Access Denied errors during rename',
          'Because Windows stores user Desktop files inside SoftwareDistribution',
          'Stopping bits permanently uninstalls Microsoft Edge',
        ],
        correctIndex: 0,
        explanation:
          'Windows Update and BITS actively lock files inside SoftwareDistribution. Stopping the services first prevents permission/lock failures.',
      },
      {
        id: 'win-kc-2',
        question:
          'Which command repairs the underlying Windows Component Store image BEFORE you run sfc /scannow?',
        options: [
          'ipconfig /flushdns',
          'DISM /Online /Cleanup-Image /RestoreHealth',
          'chkdsk /x',
        ],
        correctIndex: 1,
        explanation:
          'SFC relies on the local WinSxS component store; DISM /RestoreHealth repairs that store first so SFC can replace corrupted files cleanly.',
      },
    ],
    relatedLinks: [
      {
        label: 'Fix Windows Update Error 0x80070005',
        to: '/issues/windows-update-failed-with-error-0x80070005-access-denied',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: What Is Windows?',
        to: '/beginners?lesson=what-is-windows',
        kind: 'lesson',
      },
      {
        label: 'Windows Support Career Roadmap',
        to: '/roadmap/windows-support',
        kind: 'roadmap',
      },
      {
        label: 'Windows Troubleshooting Interview Q&A',
        to: '/job-preparation?module=windows-troubleshooting',
        kind: 'job-prep',
      },
    ],
  },

  {
    id: 'dns-resolution',
    ticketNumber: 'LAB-202',
    title: 'Internal Intranet Fails While Public Internet Works (DNS Resolution Lab)',
    shortTitle: 'DNS Resolution',
    domain: 'DNS & DHCP',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    workbenchType: 'dns',
    ticket: {
      callerName: 'Priya Nair',
      callerRole: 'HR Coordinator',
      department: 'People Operations',
      urgency: 'High',
      deviceHostname: 'HR-DESK-019',
      problemReport:
        'I can open Google and external websites fine, but intranet.northstar-lab.internal fails with DNS_PROBE_FINISHED_NXDOMAIN or resolves to an old server IP.',
      environmentSummary:
        'Internal AD DNS: 10.20.1.10 · Secondary DNS configured on NIC: 8.8.8.8 · Expected intranet IP: 10.20.5.40',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: nslookup queries and hosts/cache toggles simulate HR-DESK-019 against fictional lab zones (northstar-lab.internal).',
    workbenchInstructions:
      'Run simulated nslookup queries against both 10.20.1.10 and 8.8.8.8, inspect the NIC DNS order and hosts override, and test ipconfig /flushdns.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Compare Internal vs Public DNS Queries',
        prompt:
          'When you run nslookup intranet.northstar-lab.internal against 8.8.8.8 vs 10.20.1.10 in the DNS console, what causes NXDOMAIN on internal domains?',
        hint: 'Public resolvers like 8.8.8.8 do not hold private Active Directory DNS zones.',
        options: [
          {
            id: 'dns-1a',
            label:
              'Public DNS (8.8.8.8) is configured as a workstation resolver and returns NXDOMAIN for private .internal zones, plus a stale hosts entry is overriding DNS',
            isCorrect: true,
            feedback:
              'Correct! Workstations in an Active Directory domain must never list public resolvers like 8.8.8.8 on the NIC, because Windows sends queries there whenever it fails over or round-robins.',
          },
          {
            id: 'dns-1b',
            label:
              'The user needs a new Ethernet cable because intranet sites use a different physical wire',
            isCorrect: false,
            feedback:
              'External sites already load, proving Layer 1/2/3 connectivity works. This is purely a name resolution failure.',
          },
          {
            id: 'dns-1c',
            label:
              'Flush ARP cache because DNS A records are stored in the ARP table',
            isCorrect: false,
            feedback:
              'ARP maps IPv4 addresses to MAC addresses on the local subnet—not hostnames to IPs.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Fix NIC DNS & Hosts File Override',
        prompt:
          'nslookup 10.20.1.10 resolves intranet.northstar-lab.internal to 10.20.5.40, yet ping intranet.northstar-lab.internal still hits 10.20.9.99. What is your next fix?',
        hint: 'Check C:\\Windows\\System32\\drivers\\etc\\hosts and local DNS client cache.',
        options: [
          {
            id: 'dns-2a',
            label:
              'Remove 8.8.8.8 from the workstation DNS list (use only internal DCs 10.20.1.10 / 10.20.1.11), remove the stale hosts file entry, and run ipconfig /flushdns',
            isCorrect: true,
            feedback:
              'Exact engineering fix! Windows checks the hosts file and local resolver cache before querying DNS servers. Removing the stale hosts override and public DNS fixes resolution permanently.',
          },
          {
            id: 'dns-2b',
            label:
              'Add more public DNS servers (1.1.1.1 and 9.9.9.9) so Windows has extra backups',
            isCorrect: false,
            feedback:
              'Adding more public resolvers worsens internal split-horizon NXDOMAIN errors and breaks Active Directory SRV lookups.',
          },
          {
            id: 'dns-2c',
            label:
              'Change the server static IP to 10.20.9.99 to match the broken workstation cache',
            isCorrect: false,
            feedback:
              'Never move a shared production server IP just to match one workstation’s stale cache.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'HR-DESK-019 had public resolver 8.8.8.8 configured as secondary DNS plus a leftover static test mapping (10.20.9.99) in the local hosts file.',
      summary:
        'Removing public DNS from the domain NIC, clearing the stale hosts override, and flushing the resolver cache restored accurate 10.20.5.40 resolution.',
      stepsApplied: [
        'Verified authoritative answer (10.20.5.40) from internal DC DNS 10.20.1.10 via nslookup.',
        'Removed 8.8.8.8 from workstation DNS servers and pointed DNS strictly to 10.20.1.10 and 10.20.1.11.',
        'Removed obsolete entry from C:\\Windows\\System32\\drivers\\etc\\hosts.',
        'Executed ipconfig /flushdns and verified clean HTTP/HTTPS response.',
      ],
      whyNotShortcuts:
        'Telling users to type raw IP addresses breaks HTTPS/TLS certificates (SNI mismatch) and leaves HR bookmarks broken.',
    },
    verificationProcedure: {
      command: 'ipconfig /flushdns && nslookup intranet.northstar-lab.internal',
      expectedOutput:
        'Successfully flushed the DNS Resolver Cache.\nServer:  dc01.northstar-lab.internal\nAddress:  10.20.1.10\nName:    intranet.northstar-lab.internal\nAddress:  10.20.5.40',
      checklist: [
        'Confirm nslookup uses dc01.northstar-lab.internal (10.20.1.10) as default resolver.',
        'Confirm ping / browser hits 10.20.5.40 with valid TLS certificate.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'dns-kc-1',
        question:
          'Why should domain-joined office PCs avoid having 8.8.8.8 listed as Secondary DNS?',
        options: [
          '8.8.8.8 cannot resolve internal Active Directory SRV/intranet records, causing intermittent NXDOMAIN and login delays',
          '8.8.8.8 blocks TCP port 443',
          'Windows disables Wi-Fi if 8.8.8.8 is entered',
        ],
        correctIndex: 0,
        explanation:
          'Internal AD DNS forwards external queries upstream while remaining authoritative for internal zones; mixing public resolvers on the NIC bypasses internal records.',
      },
      {
        id: 'dns-kc-2',
        question:
          'If nslookup returns the right IP (10.20.5.40) but ping resolves to an old IP (10.20.9.99), where is the override most likely hiding?',
        options: [
          'In the local hosts file or stale Windows DNS resolver cache',
          'In the BIOS firmware',
          'Inside DHCP Option 3',
        ],
        correctIndex: 0,
        explanation:
          'nslookup queries DNS servers directly and ignores the hosts file and local cache, whereas ping/browsers read hosts & cache first.',
      },
    ],
    relatedLinks: [
      {
        label: 'Fix DNS_PROBE_FINISHED_NXDOMAIN',
        to: '/issues/dns-probe-finished-nxdomain-on-valid-external-websites',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: What Is DNS?',
        to: '/beginners?lesson=what-is-dns',
        kind: 'lesson',
      },
      {
        label: 'Interactive DNS & Subnet Tools',
        to: '/networking-tools',
        kind: 'tool',
      },
      {
        label: 'Network Support Engineer Roadmap',
        to: '/roadmap/networking',
        kind: 'roadmap',
      },
    ],
  },

  {
    id: 'dhcp-ip-addressing',
    ticketNumber: 'LAB-203',
    title: 'APIPA 169.254.x.x & Exhausted DHCP Scope Recovery Lab',
    shortTitle: 'DHCP & IP Addressing',
    domain: 'DNS & DHCP',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    workbenchType: 'dhcp',
    ticket: {
      callerName: 'Marcus Reid',
      callerRole: 'Sales Representative',
      department: 'Floor 3 East Wing',
      urgency: 'Critical',
      deviceHostname: 'SLS-LAPTOP-088',
      problemReport:
        'None of the newly plugged-in laptops in the Floor 3 training room can reach the internet or shared drives. Windows says "Unidentified network — No Internet".',
      environmentSummary:
        'VLAN 40 (10.20.40.0/24) · DHCP Server: dhcp01.northstar-lab.internal · Lease Duration: 8 days (legacy conference default)',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: ipconfig readouts, DHCP scope pool counts, and /release + /renew simulations run locally on fictional VLAN 40 data.',
    workbenchInstructions:
      'Inspect the client ipconfig /all readout (look for 169.254.x.x APIPA), examine the DHCP Server Scope 10.20.40.0/24 lease utilization, reclaim stale leases, and test ipconfig /renew.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Interpret the Client IP Configuration',
        prompt:
          'In the simulated ipconfig /all panel, SLS-LAPTOP-088 shows IPv4 Address 169.254.88.14 (Preferred) and no Default Gateway. What does this tell you immediately?',
        hint: '169.254.0.0/16 is Automatic Private IP Addressing (APIPA).',
        options: [
          {
            id: 'dhcp-1a',
            label:
              'The laptop’s DHCP Discover broadcasts received no valid DHCP Offer from the server, so Windows self-assigned a non-routable APIPA (169.254.x.x) address',
            isCorrect: true,
            feedback:
              'Correct! APIPA proves the link is physically up (cable/Wi-Fi connected) but the DORA handshake failed to deliver a lease.',
          },
          {
            id: 'dhcp-1b',
            label:
              '169.254.88.14 is a valid corporate VPN IP address assigned by Microsoft Entra ID',
            isCorrect: false,
            feedback:
              '169.254.0.0/16 is RFC 3927 link-local APIPA fallback when DHCP fails—never a routable enterprise subnet.',
          },
          {
            id: 'dhcp-1c',
            label:
              'Run ipconfig /flushdns on the laptop to get a new IP address from the switch',
            isCorrect: false,
            feedback:
              'Flushing DNS does not send DHCP Discover packets or request an IPv4 lease.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Pinpoint Why DHCP Offers Stopped on VLAN 40',
        prompt:
          'Check the DHCP Server Pool Monitor tab. Why did dhcp01 stop offering addresses on 10.20.40.0/24?',
        hint: 'Look closely at Active Leases vs Pool Size and the 8-day lease timer.',
        options: [
          {
            id: 'dhcp-2a',
            label:
              'Scope 10.20.40.0/24 is 100% exhausted (230/230 leases used) because an 8-day lease timer held expired visitor/conference devices in the pool',
            isCorrect: true,
            feedback:
              'Bingo! High-churn training/guest/Wi-Fi VLANs with 8-day leases hold disconnected devices for a week, exhausting the /24 pool.',
          },
          {
            id: 'dhcp-2b',
            label:
              'Assign 10.20.40.5 statically to 20 random training laptops without checking existing leases',
            isCorrect: false,
            feedback:
              'Static IPs inside an active DHCP range cause severe IP address conflicts across the floor.',
          },
          {
            id: 'dhcp-2c',
            label:
              'Reboot the building core router while users are on calls',
            isCorrect: false,
            feedback:
              'Rebooting the core router disconnects every floor without fixing the full DHCP lease table.',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Restore Service & Prevent Recurrence',
        prompt:
          'After reconciling stale leases (or reducing lease time to 4–8 hours), what verifies recovery on SLS-LAPTOP-088?',
        hint: 'Release the fallback APIPA lease and trigger a fresh DORA request.',
        options: [
          {
            id: 'dhcp-3a',
            label:
              'Shorten VLAN 40 lease duration (e.g., 4–8 hours), purge expired stale leases on dhcp01, and run ipconfig /release && ipconfig /renew on the client',
            isCorrect: true,
            feedback:
              'Complete remediation! Shortening lease time prevents future exhaustion and /release + /renew confirms DORA delivers a 10.20.40.x lease plus Default Gateway 10.20.40.1.',
          },
          {
            id: 'dhcp-3b',
            label:
              'Disable DHCP globally and assign APIPA addresses manually',
            isCorrect: false,
            feedback:
              'APIPA addresses have no default gateway and cannot route beyond the local switch.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'VLAN 40 DHCP scope (10.20.40.10–10.20.40.239) reached 100% utilization due to an overly long 8-day lease duration retaining disconnected training laptops.',
      summary:
        'Cleaning stale leases, lowering VLAN 40 lease duration to 8 hours, and running ipconfig /release && ipconfig /renew restored valid 10.20.40.x leases.',
      stepsApplied: [
        'Diagnosed 169.254.88.14 APIPA via ipconfig /all.',
        'Audited Scope 10.20.40.0/24 on dhcp01 and found 230/230 leases allocated.',
        'Reclaimed expired/disconnected leases and updated scope lease duration from 8 days to 8 hours.',
        'Renewed client lease to receive 10.20.40.42 with Gateway 10.20.40.1 and DNS 10.20.1.10.',
      ],
      whyNotShortcuts:
        'Hardcoding static IPs inside the DHCP scope creates duplicate-IP outages the next time DHCP tries to assign those addresses.',
    },
    verificationProcedure: {
      command: 'ipconfig /release && ipconfig /renew && ping 10.20.40.1',
      expectedOutput:
        'IPv4 Address. . . . . . . . . . . : 10.20.40.42\nSubnet Mask . . . . . . . . . . . : 255.255.255.0\nDefault Gateway . . . . . . . . . : 10.20.40.1\nReply from 10.20.40.1: bytes=32 time=2ms TTL=64',
      checklist: [
        'Confirm IPv4 is inside 10.20.40.x (NOT 169.254.x.x).',
        'Confirm Default Gateway and DNS Server IP are populated.',
        'Verify DHCP Server free lease percentage is healthy (>25%).',
      ],
    },
    knowledgeCheck: [
      {
        id: 'dhcp-kc-1',
        question: 'What are the 4 messages of the IPv4 DHCP lease handshake (DORA)?',
        options: [
          'Discover, Offer, Request, Acknowledge',
          'Dial, Open, Route, Authenticate',
          'DNS, Option, Relay, ARP',
        ],
        correctIndex: 0,
        explanation:
          'Clients broadcast Discover, servers send Offer, clients send Request, and servers finalize with Acknowledge.',
      },
      {
        id: 'dhcp-kc-2',
        question:
          'When DHCP Discover broadcasts cross a routed VLAN boundary, what router/switch setting forwards them to a central DHCP server?',
        options: ['ip helper-address (DHCP Relay Agent)', 'Port Security', 'DNS Round Robin'],
        correctIndex: 0,
        explanation:
          'Broadcasts do not cross Layer-3 routers by default; a DHCP Relay (ip helper-address) unicasts Discover packets to the central DHCP server.',
      },
    ],
    relatedLinks: [
      {
        label: 'Fix DHCP Scope Exhausted Outages',
        to: '/issues/dhcp-scope-exhausted-new-devices-cannot-obtain-ip-addresses',
        kind: 'runbook',
      },
      {
        label: 'APIPA 169.254.x.x Troubleshooting Guide',
        to: '/issues/ethernet-shows-unidentified-network-with-169-254-x-x-apipa-ip',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: What Is DHCP?',
        to: '/beginners?lesson=what-is-dhcp',
        kind: 'lesson',
      },
      {
        label: 'Practice IPv4 Subnet Calculator',
        to: '/networking-tools?tab=calculators',
        kind: 'tool',
      },
    ],
  },

  {
    id: 'active-directory-account',
    ticketNumber: 'LAB-204',
    title: 'Active Directory Account Lockout (Event ID 4740), OU & Password Reset Lab',
    shortTitle: 'Active Directory Management',
    domain: 'Active Directory',
    difficulty: 'Intermediate',
    estimatedMinutes: 9,
    workbenchType: 'active-directory',
    ticket: {
      callerName: 'Sneha Patel',
      callerRole: 'Senior Accountant',
      department: 'Finance',
      urgency: 'High',
      deviceHostname: 'FIN-WS-019',
      problemReport:
        'Every time you unlock my account, it locks out again 10 minutes later! I changed my password yesterday morning.',
      environmentSummary:
        'Domain: northstar-lab.internal · PDC Emulator: DC01 · Account Lockout Threshold: 5 bad attempts in 15 min',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Fictional AD user s.patel and simulated PDC Security Event ID 4740 logs only. Zero real passwords or directory connections.',
    workbenchInstructions:
      'Inspect the ADUC Account Object, open the PDC Emulator Event ID 4740 log to trace the Caller Computer Name, and clear the cached credential source safely.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Trace the Lockout Source on PDC Emulator',
        prompt:
          'Simply clicking "Unlock Account" fixes it for 10 minutes, then Sneha locks out again. Where do you check to see WHICH device is sending the wrong password?',
        hint: 'Look at the PDC Security Event Viewer tab inside the Active Directory console.',
        options: [
          {
            id: 'ad-1a',
            label:
              'Check PDC Emulator Security Log for Event ID 4740 ("A user account was locked out") and inspect the Caller Computer Name field (FIN-CONF-04)',
            isCorrect: true,
            feedback:
              'Correct! Account lockouts always replicate immediately to the PDC Emulator, where Event ID 4740 logs the exact Caller Computer Name generating bad password attempts.',
          },
          {
            id: 'ad-1b',
            label:
              'Raise the domain Account Lockout Threshold to 999 attempts so lockouts stop',
            isCorrect: false,
            feedback:
              'Disabling or weakening lockout policy exposes the entire organization to brute-force password-spraying attacks.',
          },
          {
            id: 'ad-1c',
            label:
              'Delete Sneha’s AD user object and create a brand-new user account',
            isCorrect: false,
            feedback:
              'Deleting an AD user destroys her SID, breaking access to encrypted files, NTFS ACLs, and her Exchange mailbox.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Identify & Clear the Stale Credential Cache',
        prompt:
          'Event ID 4740 shows Caller Computer Name: FIN-CONF-04 (a conference room workstation Sneha used last week), plus her mobile Outlook app hasn’t re-authenticated. What should you do?',
        hint: 'Old sessions, mapped drives, and Credential Manager entries replay the old password automatically.',
        options: [
          {
            id: 'ad-2a',
            label:
              'Sign out/disconnect any stale session on FIN-CONF-04, purge saved entries in Windows Credential Manager, reconnect mobile mail/Wi-Fi with current credentials, then unlock s.patel in ADUC',
            isCorrect: true,
            feedback:
              'Spot on! Removing the stale credential source before unlocking breaks the 10-minute re-lockout loop permanently.',
          },
          {
            id: 'ad-2b',
            label:
              'Reset Sneha’s password to "Password123!" and email it in plaintext to her personal Gmail',
            isCorrect: false,
            feedback:
              'Major security violation! Never use weak/predictable passwords or send corporate credentials over unencrypted external email.',
          },
          {
            id: 'ad-2c',
            label:
              'Add Sneha to Domain Admins so she bypasses normal logon policies',
            isCorrect: false,
            feedback:
              'Adding a non-IT user to Domain Admins violates Least Privilege and still does not prevent bad password lockouts.',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Verify OU Placement & Group Access',
        prompt:
          'Before closing the ticket, Sneha mentions she still cannot access the newly moved Finance-Audit share. Looking at the ADUC Inspector, what else should you verify?',
        hint: 'Check her OU and Member Of group tabs alongside replication.',
        options: [
          {
            id: 'ad-3a',
            label:
              'Verify s.patel is in the Finance/Employees OU (receiving Finance GPOs) and belongs to the Finance-ReadOnly security group, then have her lock/unlock or run klist purge',
            isCorrect: true,
            feedback:
              'Great catch! Security group membership changes only take effect in a user’s Kerberos TGT after sign-out/sign-in or klist purge.',
          },
          {
            id: 'ad-3b',
            label:
              'Move her user account into the Builtin\\Administrators container',
            isCorrect: false,
            feedback:
              'Moving users into Builtin breaks standard Finance GPO inheritance and grants excessive privileges.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'A disconnected RDP/mapped-drive session on conference room PC FIN-CONF-04 and cached Windows Credential Manager token repeatedly retried Sneha’s pre-change password, triggering Event ID 4740 every 10 minutes.',
      summary:
        'Tracing Caller Computer Name on the PDC Emulator, clearing the cached session & Credential Manager entry on FIN-CONF-04, unlocking s.patel, and verifying OU/group membership permanently stopped the lockout loop.',
      stepsApplied: [
        'Queried PDC Emulator Security Log for Event ID 4740 targeting s.patel.',
        'Isolated Caller Computer Name FIN-CONF-04 and signed out Sneha’s disconnected session.',
        'Cleared stale corporate credentials from Windows Credential Manager and re-signed mobile Outlook.',
        'Unlocked s.patel in ADUC without resetting her valid password and verified Finance OU + Kerberos token refresh.',
      ],
      whyNotShortcuts:
        'Repeatedly resetting the password or disabling lockout thresholds masks the rogue device and lowers domain security.',
    },
    verificationProcedure: {
      command: 'net user s.patel /domain | findstr /I "active locked expires"',
      expectedOutput:
        'Account active               Yes\nAccount expires              Never\nPassword expires             12/14/2026 09:15:00 AM',
      checklist: [
        'Confirm BadPwdCount remains 0 after 20 minutes of active work.',
        'Confirm zero new Event ID 4740 entries for s.patel on DC01.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'ad-kc-1',
        question:
          'Which Domain Controller FSMO role receives immediate urgent replication of account lockouts and logs Event ID 4740?',
        options: ['PDC Emulator', 'Schema Master', 'Infrastructure Master'],
        correctIndex: 0,
        explanation:
          'The PDC Emulator acts as the primary authority for password changes and account lockouts across the domain.',
      },
      {
        id: 'ad-kc-2',
        question:
          'When you add an Active Directory user to a new security group, why might they still get Access Denied on a file share?',
        options: [
          'Their existing Kerberos TGT ticket only carries groups present at logon until they sign out/in or refresh with klist purge',
          'Because AD groups take 7 days to replicate inside one site',
          'Because NTFS ignores AD security groups',
        ],
        correctIndex: 0,
        explanation:
          'Group memberships are stamped inside the user’s Kerberos token at logon time; signing out/in or purging Kerberos tickets builds an updated token.',
      },
    ],
    relatedLinks: [
      {
        label: 'Resolve Repeating AD Account Lockouts (Event ID 4740)',
        to: '/issues/active-directory-user-account-repeatedly-locking-out-event-id-4740',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: What Is Active Directory?',
        to: '/beginners?lesson=what-is-active-directory',
        kind: 'lesson',
      },
      {
        label: 'Active Directory Career Roadmap',
        to: '/roadmap/active-directory',
        kind: 'roadmap',
      },
      {
        label: 'AD Interview Questions & Scenarios',
        to: '/job-preparation?module=active-directory',
        kind: 'job-prep',
      },
    ],
  },

  {
    id: 'microsoft-365-support',
    ticketNumber: 'LAB-205',
    title: 'Microsoft 365 MFA Sign-In Loop (AADSTS50076), Outlook Sync & Message Trace',
    shortTitle: 'Microsoft 365 Support',
    domain: 'Microsoft 365',
    difficulty: 'Intermediate',
    estimatedMinutes: 8,
    workbenchType: 'microsoft-365',
    ticket: {
      callerName: 'Elena Alvarez',
      callerRole: 'Operations Manager',
      department: 'Logistics',
      urgency: 'High',
      deviceHostname: 'OPS-LAPTOP-031',
      problemReport:
        'After switching to a new iPhone yesterday, Teams and Outlook keep looping on login, my Outlook client shows "Disconnected", and I never received an invoice email sent to elena@northstar-lab.internal.',
      environmentSummary:
        'Microsoft 365 E3 · Entra ID Conditional Access MFA · Exchange Online · Classic Outlook Desktop',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Simulated Entra ID Sign-In Logs, Exchange Message Trace, and Outlook/OneDrive status cards for fictional tenant northstar-lab.internal.',
    workbenchInstructions:
      'Inspect the Entra ID Sign-In log (AADSTS50076), check the Exchange Online Message Trace row, and examine Outlook Cached Mode / OST sync state.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Diagnose the Teams / Outlook MFA Sign-In Loop',
        prompt:
          'The Entra ID Sign-In log shows Error AADSTS50076 ("Due to a configuration change or moving to a new location, user must use multi-factor authentication") while her old phone still holds her Authenticator registration. What is the clean L1/L2 fix?',
        hint: 'Never disable MFA globally; re-register the user’s authentication methods securely.',
        options: [
          {
            id: 'm365-1a',
            label:
              'Verify Elena’s identity out-of-band, select "Require re-register multifactor authentication" in Entra ID Authentication Methods (or issue a Temporary Access Pass), then clear stale cached Office tokens',
            isCorrect: true,
            feedback:
              'Correct! Requiring MFA re-registration clears the old iPhone binding so Elena can enroll Microsoft Authenticator on her new phone securely.',
          },
          {
            id: 'm365-1b',
            label:
              'Remove Elena from the company Conditional Access MFA policy permanently',
            isCorrect: false,
            feedback:
              'Removing MFA exposes the executive mailbox to credential phishing and violates compliance.',
          },
          {
            id: 'm365-1c',
            label:
              'Unassign and delete her Microsoft 365 license to reset her mailbox',
            isCorrect: false,
            feedback:
              'Unassigning an Exchange Online license risks soft-deleting her mailbox and interrupts email flow.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Trace the Missing Invoice Email',
        prompt:
          'Once Elena signs back in, check the Exchange Online Message Trace tab for invoice@vendor-demo.example. Where did the missing email actually go?',
        hint: 'Inspect the Delivery Status & Rule/Action column in Message Trace.',
        options: [
          {
            id: 'm365-2a',
            label:
              'Message Trace shows Status: Delivered to Folder: Archive/Subfolder via a user Inbox Rule (not lost by Microsoft 365) — audit & remove suspicious/accidental Inbox Rules',
            isCorrect: true,
            feedback:
              'Sharp triage! Exchange Message Trace proves whether mail failed at MX/transport, landed in Quarantine, or was silently moved by a client Inbox Rule.',
          },
          {
            id: 'm365-2b',
            label:
              'Recreate the company MX DNS records because one email didn’t appear in Inbox',
            isCorrect: false,
            feedback:
              'If all other emails arrive, MX records are fine. Message Trace shows the message actually entered Exchange Online.',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Stabilize Outlook Desktop "Disconnected" State',
        prompt:
          'Even with MFA fixed, her classic Outlook desktop profile remains stuck "Disconnected" while OWA (outlook.office.com) works. What solves desktop sync safely?',
        hint: 'Test add-in/profile isolation before rebuilding an OST.',
        options: [
          {
            id: 'm365-3a',
            label:
              'Test OWA first, launch outlook.exe /safe to rule out broken add-ins, clear cached Credential Manager Office16/AAD tokens, and rebuild the Outlook Mail Profile / OST cache if corrupted',
            isCorrect: true,
            feedback:
              'Clean M365 methodology! Confirming OWA proves the server/mailbox is healthy; clearing stale WAM/Credential tokens and creating a fresh Outlook profile fixes corrupted local OST states.',
          },
          {
            id: 'm365-3b',
            label:
              'Delete her PST/mailbox items from the Exchange server',
            isCorrect: false,
            feedback:
              'Deleting server mailbox data causes permanent data loss.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'A device replacement orphaned Elena’s Microsoft Authenticator MFA registration (AADSTS50076), stale WAM tokens locked her desktop Outlook profile, and an Inbox Rule auto-filed vendor invoices into an Archive subfolder.',
      summary:
        'Re-registering MFA securely in Entra ID, clearing WAM/Office cached credentials, rebuilding the corrupted Outlook profile, and auditing the Inbox Rule via Exchange Message Trace restored full M365 access.',
      stepsApplied: [
        'Verified identity via corporate callback and triggered MFA Re-registration in Microsoft Entra ID.',
        'Removed stale MicrosoftOffice16/AAD tokens and created a fresh Outlook Mail Profile.',
        'Ran Exchange Online Message Trace and disabled the misrouted Inbox Rule moving invoices out of Inbox.',
        'Verified OneDrive and Teams sign-in state.',
      ],
      whyNotShortcuts:
        'Disabling Conditional Access MFA or deleting licenses creates severe security exposure and data-retention risks.',
    },
    verificationProcedure: {
      command: 'Get-MessageTrace -RecipientAddress elena@northstar-lab.internal -StartDate (Get-Date).AddDays(-2)',
      expectedOutput:
        'SenderAddress: invoice@vendor-demo.example | Status: Delivered | Details: Inbox Rules checked clean',
      checklist: [
        'Confirm Teams and Outlook desktop show Connected with zero MFA loop.',
        'Confirm Entra ID Sign-in Log shows Success with MFA satisfied on the new iPhone.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'm365-kc-1',
        question:
          'When a user gets a new phone and cannot approve Microsoft Authenticator prompts, what is the safest Entra ID admin action?',
        options: [
          'Verify identity out-of-band and trigger "Require re-register MFA" or issue a time-limited Temporary Access Pass (TAP)',
          'Disable MFA for the entire tenant',
          'Share the admin’s personal MFA device',
        ],
        correctIndex: 0,
        explanation:
          'Requiring MFA re-registration or issuing a TAP maintains Conditional Access security while allowing the user to enroll their new device.',
      },
      {
        id: 'm365-kc-2',
        question:
          'Why should you check OWA (outlook.office.com) when desktop Outlook says "Disconnected"?',
        options: [
          'OWA isolates whether the problem is local to the desktop Outlook profile/OST/add-ins vs a tenant/mailbox outage',
          'Because OWA repairs Windows drivers',
          'Because OWA resets Exchange MX records',
        ],
        correctIndex: 0,
        explanation:
          'If OWA works cleanly, the user’s mailbox and Exchange Online service are healthy—narrowing troubleshooting to the local workstation.',
      },
    ],
    relatedLinks: [
      {
        label: 'Fix Microsoft Teams Sign-In Loop (CAA20002 / AADSTS50058)',
        to: '/issues/microsoft-teams-stuck-on-sign-in-loop-error-caa20002-aadsts50058',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: What Is Microsoft 365?',
        to: '/beginners?lesson=what-is-microsoft-365',
        kind: 'lesson',
      },
      {
        label: 'Microsoft 365 Administrator Roadmap',
        to: '/roadmap/microsoft-365-administrator',
        kind: 'roadmap',
      },
      {
        label: 'Microsoft 365 Support Interview Prep',
        to: '/job-preparation?module=microsoft-365',
        kind: 'job-prep',
      },
    ],
  },

  {
    id: 'linux-command-line',
    ticketNumber: 'LAB-206',
    title: 'Linux File Permissions (chmod), Disk Usage & systemd Service Recovery Lab',
    shortTitle: 'Linux Command-Line Basics',
    domain: 'Linux',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    workbenchType: 'linux',
    ticket: {
      callerName: 'DevOps Team Alert',
      callerRole: 'Internal App Monitoring',
      department: 'Engineering Ops',
      urgency: 'Critical',
      deviceHostname: 'ubuntu-web-01',
      problemReport:
        'The internal status dashboard on ubuntu-web-01 returns HTTP 502 after deployment: nginx failed to start, /srv/webapp/healthcheck.sh fails with "Permission denied", and /var/log is nearly full.',
      environmentSummary:
        'Ubuntu 24.04 LTS · Nginx + systemd · Virtual Sandbox Shell (safe browser simulation only)',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Commands execute ONLY against an isolated in-memory virtual directory in JavaScript. Zero OS shell access or destructive commands.',
    workbenchInstructions:
      'Use the interactive Linux Bash terminal below! Try `ls -la /srv/webapp`, `df -h`, `systemctl status nginx`, `journalctl -u nginx -n 10`, and fix permissions with `chmod +x /srv/webapp/healthcheck.sh`.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Inspect File Permissions & Disk Space in the Terminal',
        prompt:
          'Run `ls -la /srv/webapp` and `df -h` in the simulated terminal above. What two issues do you observe?',
        hint: 'Check the permission bits (`-rw-r--r--`) on healthcheck.sh and the usage % on `/var/log`.',
        options: [
          {
            id: 'lin-1a',
            label:
              '/srv/webapp/healthcheck.sh is mode -rw-r--r-- (644, missing execute bit x), and /var/log is at 96% disk utilization',
            isCorrect: true,
            feedback:
              'Great terminal inspection! Without the execute bit (`x`), Linux refuses to run healthcheck.sh, and a 96% full /var/log threatens service log writes.',
          },
          {
            id: 'lin-1b',
            label:
              'Run chmod -R 777 / across the entire root filesystem so every script can execute',
            isCorrect: false,
            feedback:
              'Catastrophic mistake! chmod 777 / breaks SSH (`ssh` refuses world-writable keys), destroys OS privilege boundaries, and exposes every secret.',
          },
          {
            id: 'lin-1c',
            label:
              'Delete /etc/passwd to free up disk space in /var/log',
            isCorrect: false,
            feedback:
              'Deleting /etc/passwd destroys all local Linux user mappings and locks everyone out.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Diagnose Why Nginx Crashed via journalctl',
        prompt:
          'Run `systemctl status nginx` and `journalctl -u nginx -n 10` in the terminal. What caused nginx to exit with status 1?',
        hint: 'Read the error line inside journalctl pointing to /etc/nginx/sites-enabled/status.conf.',
        options: [
          {
            id: 'lin-2a',
            label:
              'Nginx failed config validation due to a missing semicolon in /etc/nginx/sites-enabled/status.conf (line 14), plus healthcheck.sh needs chmod +x (755)',
            isCorrect: true,
            feedback:
              'Exact diagnosis! Reading journalctl immediately gives the exact config file and line number instead of blindly rebooting the server.',
          },
          {
            id: 'lin-2b',
            label:
              'Uninstall systemd because nginx doesn’t need an init manager',
            isCorrect: false,
            feedback:
              'systemd is PID 1 managing Linux services and logging; removing it crashes the OS.',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Apply Minimal Permissions & Verify Healthy Service State',
        prompt:
          'Execute `chmod +x /srv/webapp/healthcheck.sh` in the terminal and inspect the updated bits. What is the clean production resolution?',
        hint: 'Never over-grant `777`; `755` (`rwxr-xr-x`) gives execute permission safely.',
        options: [
          {
            id: 'lin-3a',
            label:
              'Set healthcheck.sh to 755 (chmod +x), rotate/archive oversized logs in /var/log, fix the syntax in status.conf, run nginx -t, and systemctl restart nginx',
            isCorrect: true,
            feedback:
              'Clean sysadmin recovery! Validating with `nginx -t` before restarting prevents downtime, and `755` preserves write protection while allowing execution.',
          },
          {
            id: 'lin-3b',
            label:
              'Set healthcheck.sh to 600 and disable log rotation permanently',
            isCorrect: false,
            feedback:
              '600 removes execute permission, and disabling log rotation guarantees the disk fills to 100% again.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'A post-deploy script lost its execute bit (`644` instead of `755`), an unrotated debug log pushed `/var/log` to 96%, and an unvalidated edit in `status.conf` prevented `nginx` from starting.',
      summary:
        'Using `ls -la`, `df -h`, `systemctl status`, `journalctl`, and `chmod +x` isolated and repaired the permissions, disk pressure, and Nginx startup fault safely.',
      stepsApplied: [
        'Audited `/srv/webapp` permissions with `ls -la` and disk utilization with `df -h`.',
        'Ran `systemctl status nginx` and `journalctl -u nginx -n 10` to identify the config syntax error.',
        'Applied `chmod +x /srv/webapp/healthcheck.sh` (resulting in `-rwxr-xr-x` / `755`) instead of unsafe `777`.',
        'Validated Nginx config (`nginx -t`) and restarted `nginx`.',
      ],
      whyNotShortcuts:
        'Running `chmod 777` allows any local process or compromised account to modify production scripts and config files.',
    },
    verificationProcedure: {
      command: 'ls -l /srv/webapp/healthcheck.sh && systemctl status nginx',
      expectedOutput:
        '-rwxr-xr-x 1 deploy www-data 412 Dec 14 09:05 /srv/webapp/healthcheck.sh\n● nginx.service - active (running)',
      checklist: [
        'Confirm `healthcheck.sh` shows `-rwxr-xr-x` (execute bit set cleanly).',
        'Confirm `df -h` shows safe free space on `/var/log`.',
        'Confirm `systemctl status nginx` reports `active (running)`.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'lin-kc-1',
        question: 'What does numeric permission `755` (`rwxr-xr-x`) mean on a Linux file?',
        options: [
          'Owner can read/write/execute (7); Group and Others can read/execute (5) but cannot modify the file',
          'Everyone can read, write, and delete the file',
          'Only root can read the file',
        ],
        correctIndex: 0,
        explanation:
          'r=4, w=2, x=1. 7 (4+2+1) grants rwx to owner, while 5 (4+0+1) grants r-x to group and others.',
      },
      {
        id: 'lin-kc-2',
        question:
          'Which command shows recent systemd journal error logs specifically for the nginx service?',
        options: [
          'journalctl -u nginx -n 10',
          'ipconfig /all',
          'chmod -R 777 /var/log',
        ],
        correctIndex: 0,
        explanation:
          'journalctl -u <unit> queries the systemd journal specifically for that service unit.',
      },
    ],
    relatedLinks: [
      {
        label: 'Fix systemd Service Exit Code 203/EXEC',
        to: '/issues/systemd-service-failing-to-start-exit-code-status-203-exec',
        kind: 'runbook',
      },
      {
        label: 'Fix Linux Disk 100% Full With Deleted Open Files',
        to: '/issues/linux-root-partition-100-full-no-space-left-on-device-despite-du-showing-free-space',
        kind: 'runbook',
      },
      {
        label: 'Linux Troubleshooting Career Roadmap',
        to: '/roadmap/linux',
        kind: 'roadmap',
      },
      {
        label: 'Practice More Commands in CLI Trainer',
        to: '/commands',
        kind: 'tool',
      },
    ],
  },

  {
    id: 'network-connectivity',
    ticketNumber: 'LAB-207',
    title: 'Layer-by-Layer Network Connectivity, Gateway & Firewall Port 443 Triage',
    shortTitle: 'Network Connectivity',
    domain: 'Networking & TCP/IP',
    difficulty: 'Beginner',
    estimatedMinutes: 7,
    workbenchType: 'network',
    ticket: {
      callerName: 'Daniel Brooks',
      callerRole: 'Warehouse Supervisor',
      department: 'Shipping Bay B',
      urgency: 'High',
      deviceHostname: 'WH-TERM-012',
      problemReport:
        'My workstation reaches the company homepage, but the cloud ERP portal (erp.northstar-lab.internal:443) hangs and times out on Shipping Bay B terminals.',
      environmentSummary:
        'Workstation IP: 10.20.30.55/24 · Gateway: 10.20.30.1 · ERP App IP: 10.20.90.25 (TCP/443)',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Loopback, Gateway, WAN, Traceroute, and TCP/443 port checks run solely against simulated telemetry for WH-TERM-012.',
    workbenchInstructions:
      'Run the simulated Hop-by-Hop Connectivity Tests (Loopback 127.0.0.1, Gateway 10.20.30.1, ERP ICMP vs TCP 443, and Tracert) to locate the exact drop point.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Isolate Local TCP/IP Stack vs LAN vs Remote Port',
        prompt:
          'Using the Hop-by-Hop Connectivity Tester, `ping 10.20.30.1` succeeds and `ping 10.20.90.25` responds, yet `Test-NetConnection 10.20.90.25 -Port 443` fails (`TcpTestSucceeded : False`). What layer is failing?',
        hint: 'ICMP (Layer 3) works, while TCP port 443 (Layer 4) times out.',
        options: [
          {
            id: 'net-1a',
            label:
              'Layer 1/2/3 routing is healthy, and a VLAN ACL or firewall rule between Subnet 10.20.30.0/24 and ERP Server 10.20.90.25 is blocking TCP port 443',
            isCorrect: true,
            feedback:
              'Spot on! When ICMP ping passes but TCP port 443 times out, the wire and routing work—either a firewall ACL is blocking 443 or the web listener on the ERP server is down.',
          },
          {
            id: 'net-1b',
            label:
              'The workstation Ethernet NIC TCP/IP stack is corrupted and needs Windows reinstalled',
            isCorrect: false,
            feedback:
              'Loopback (127.0.0.1) and Gateway (10.20.30.1) pings succeed, proving the local TCP/IP stack is completely healthy.',
          },
          {
            id: 'net-1c',
            label:
              'The ISP fiber line outside the building is cut',
            isCorrect: false,
            feedback:
              'Internal ERP traffic (10.20.30.x -> 10.20.90.x) does not traverse the public ISP WAN.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Verify & Escalate With Actionable Evidence',
        prompt:
          'You also checked a terminal in Bay A (Subnet 10.20.31.x), where TCP 443 succeeds. What should your escalation ticket include for the Network/Firewall engineer?',
        hint: 'Provide exact source subnet, destination IP/port, ICMP vs TCP comparison, and working vs broken subnets.',
        options: [
          {
            id: 'net-2a',
            label:
              'Document source subnet (10.20.30.0/24), destination (10.20.90.25 TCP/443), passing ICMP vs failing TcpTestSucceeded, and working Bay A comparison (10.20.31.x) so Firewall ACL #34 is updated cleanly',
            isCorrect: true,
            feedback:
              'Textbook Tier-1 to Tier-2 escalation! Specific packet evidence cuts resolution time from hours to minutes.',
          },
          {
            id: 'net-2b',
            label:
              'Write "Internet broken on Bay B PC, please fix ASAP" with zero IP or port logs',
            isCorrect: false,
            feedback:
              'Vague tickets bounce back for more info and waste critical operational uptime.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'A missing inter-VLAN firewall ACL rule for newly deployed Warehouse Bay B subnet (10.20.30.0/24) dropped outbound TCP/443 traffic toward the ERP server (10.20.90.25), even though ICMP remained permitted.',
      summary:
        'Systematic loopback -> gateway -> ICMP -> TCP 443 testing proved Layer 1–3 health and isolated the exact blocked firewall port.',
      stepsApplied: [
        'Verified 127.0.0.1 loopback and 10.20.30.1 default gateway reachability.',
        'Confirmed ICMP reachability to 10.20.90.25 and timeout specifically on TCP port 443.',
        'Verified Bay A subnet (10.20.31.x) succeeded on TCP 443, ruling out an ERP server outage.',
        'Approved Firewall ACL update allowing 10.20.30.0/24 -> 10.20.90.25:443.',
      ],
      whyNotShortcuts:
        'Swapping cables, reinstalling browsers, or disabling workstation Windows Firewall cannot bypass an upstream VLAN firewall ACL.',
    },
    verificationProcedure: {
      command: 'Test-NetConnection -ComputerName erp.northstar-lab.internal -Port 443',
      expectedOutput:
        'ComputerName     : erp.northstar-lab.internal\nRemoteAddress    : 10.20.90.25\nRemotePort       : 443\nTcpTestSucceeded : True',
      checklist: [
        'Confirm `TcpTestSucceeded : True` from WH-TERM-012.',
        'Confirm Warehouse Bay B browser loads the ERP HTTPS login page.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'net-kc-1',
        question:
          'Why do engineers test ping 127.0.0.1 and Default Gateway before testing external domains?',
        options: [
          'It isolates failures systematically from local NIC/TCP-IP stack -> LAN gateway -> WAN/DNS -> target application port',
          'Because 127.0.0.1 restarts the office switch',
          'Because ping 127.0.0.1 refreshes SSL certificates',
        ],
        correctIndex: 0,
        explanation:
          'Testing bottom-up (Loopback -> Gateway -> IP -> DNS -> Port) isolates the exact failing network boundary in seconds.',
      },
      {
        id: 'net-kc-2',
        question:
          'If `ping 10.20.90.25` succeeds but `Test-NetConnection 10.20.90.25 -Port 443` fails, what does that prove?',
        options: [
          'IP routing works, and either a firewall is blocking TCP/443 or the web server service on port 443 is not listening',
          'The user’s Ethernet cable is unplugged',
          'DNS is completely down',
        ],
        correctIndex: 0,
        explanation:
          'Ping uses ICMP (Layer 3) while HTTPS uses TCP port 443 (Layer 4). Passing ICMP + failing TCP pinpoints a port/firewall/service block.',
      },
    ],
    relatedLinks: [
      {
        label: 'High Latency & Packet Loss Beyond Gateway Guide',
        to: '/issues/high-latency-and-packet-loss-beyond-local-default-gateway',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: How Routers & Gateways Work',
        to: '/beginners?lesson=what-is-a-router',
        kind: 'lesson',
      },
      {
        label: 'Networking Visual Lessons & OSI Explorer',
        to: '/networking-tools',
        kind: 'tool',
      },
      {
        label: 'Networking Interview Questions',
        to: '/job-preparation?module=networking',
        kind: 'job-prep',
      },
    ],
  },

  {
    id: 'printer-troubleshooting',
    ticketNumber: 'LAB-208',
    title: 'Network Printer "Offline", Stuck Spooler Job & WSD-to-TCP/IP Port Fix',
    shortTitle: 'Printer Troubleshooting',
    domain: 'Printer & Scanner',
    difficulty: 'Beginner',
    estimatedMinutes: 7,
    workbenchType: 'printer',
    ticket: {
      callerName: 'Claire Bennett',
      callerRole: 'Legal Assistant',
      department: 'Legal Wing',
      urgency: 'Medium',
      deviceHostname: 'LEG-PC-011',
      problemReport:
        'Our HP LaserJet printer shows "Offline" on Windows even though it is powered on with a solid green Ready light, and one 40MB PDF job has been stuck on "Deleting" all morning.',
      environmentSummary:
        'Printer IP (DHCP Reserved): 10.20.15.220 · Current Windows Port: WSD-e88a91b · Print Spooler Service: Running (Hung)',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Spooler service controls, queue files (.SPL/.SHD), and WSD vs Standard TCP/IP Port switching run in browser memory only.',
    workbenchInstructions:
      'Inspect the hung print queue, stop the Print Spooler to clear the corrupted .SPL job, and inspect why WSD ports make office printers drop "Offline".',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Clear the Corrupted Stuck Print Job',
        prompt:
          'Job #42 (`Contract-Scan.pdf`) has been frozen on "Deleting" inside the Windows print queue, blocking everyone else. Why won’t right-click -> Cancel clear it, and what actually works?',
        hint: 'The Windows Spooler service holds file locks inside C:\\Windows\\System32\\spool\\PRINTERS.',
        options: [
          {
            id: 'prt-1a',
            label:
              'Stop the Print Spooler service (`net stop spooler`), delete the stuck `.SPL`/`.SHD` files in `C:\\Windows\\System32\\spool\\PRINTERS`, then run `net start spooler`',
            isCorrect: true,
            feedback:
              'Classic helpdesk fix! Stopping Spooler releases the OS file lock on the corrupted spool files so restarting the service brings an empty, healthy queue back.',
          },
          {
            id: 'prt-1b',
            label:
              'Send 10 more test pages to push the stuck job out of the queue',
            isCorrect: false,
            feedback:
              'Sending extra jobs simply piles them up behind the corrupted spool file.',
          },
          {
            id: 'prt-1c',
            label:
              'Delete the System32\\spool folder completely',
            isCorrect: false,
            feedback:
              'Only clear the files INSIDE \\PRINTERS—deleting the parent spool folder breaks printing system-wide.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Eliminate Recurring "Printer Offline" Dropouts',
        prompt:
          'In the Printer Port Inspector, the printer is bound to a dynamic `WSD-e88a91b` port while its DHCP-reserved IP is `10.20.15.220`. How do you permanently stop Windows from showing it "Offline"?',
        hint: 'WSD relies on multicast discovery that frequently drops across enterprise subnets/sleep states.',
        options: [
          {
            id: 'prt-2a',
            label:
              'Create a Standard TCP/IP Port pointing directly to `10.20.15.220` (RAW Port 9100), uncheck SNMP Status Enabled if SNMP blocks probes, and assign the driver to that static IP port',
            isCorrect: true,
            feedback:
              'Pro-level fix! Switching from fragile WSD discovery to a Standard TCP/IP Port (RAW 9100) on a static/DHCP-reserved IP prevents false "Offline" statuses.',
          },
          {
            id: 'prt-2b',
            label:
              'Ask the user to unplug the printer from power every morning before printing',
            isCorrect: false,
            feedback:
              'Power cycling temporarily triggers a fresh WSD broadcast, only for the same offline bug to return tomorrow.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'A corrupted 40MB print spool file locked the Windows Print Spooler queue, while the printer’s dynamic WSD port repeatedly lost multicast heartbeat status and reported "Offline".',
      summary:
        'Flushing the stuck `.SPL`/`.SHD` queue files with Spooler stopped and migrating the Windows printer port from WSD to a Standard TCP/IP Port (`10.20.15.220:9100`) restored instant printing.',
      stepsApplied: [
        'Stopped `spooler` service (`net stop spooler`).',
        'Cleared corrupted `.SPL` and `.SHD` files from `C:\\Windows\\System32\\spool\\PRINTERS`.',
        'Started `spooler` service (`net start spooler`).',
        'Migrated port from `WSD-e88a91b` to Standard TCP/IP Port `10.20.15.220` (RAW 9100).',
      ],
      whyNotShortcuts:
        'Repeatedly restarting the PC or printer leaves the unstable WSD port active so the "Offline" status keeps returning.',
    },
    verificationProcedure: {
      command: 'Test-NetConnection 10.20.15.220 -Port 9100 && sc query spooler',
      expectedOutput:
        'TcpTestSucceeded : True\nSERVICE_NAME: spooler | STATE : 4 RUNNING',
      checklist: [
        'Print a Windows Test Page and verify it finishes in under 5 seconds.',
        'Confirm Printer Properties -> Ports shows `10.20.15.220` checked (not WSD).',
      ],
    },
    knowledgeCheck: [
      {
        id: 'prt-kc-1',
        question:
          'Why do IT engineers prefer Standard TCP/IP Ports (Port 9100) over WSD ports for shared office printers?',
        options: [
          'Standard TCP/IP targets the printer’s reserved IP directly and avoids WSD multicast discovery dropouts that mark printers Offline',
          'Because Port 9100 automatically buys new toner',
          'Because WSD only supports black-and-white printing',
        ],
        correctIndex: 0,
        explanation:
          'WSD relies on multicast discovery packets that sleep modes or VLAN boundaries disrupt, whereas Standard TCP/IP connects reliably to the reserved IP.',
      },
      {
        id: 'prt-kc-2',
        question:
          'Which folder holds Windows temporary print job files that must be cleared when a job is stuck on "Deleting"?',
        options: [
          'C:\\Windows\\System32\\spool\\PRINTERS',
          'C:\\Users\\Public\\Documents',
          'C:\\Windows\\Prefetch',
        ],
        correctIndex: 0,
        explanation:
          'Stop the spooler service first, empty C:\\Windows\\System32\\spool\\PRINTERS, and restart the spooler.',
      },
    ],
    relatedLinks: [
      {
        label: 'Fix Network Printer Showing Offline',
        to: '/issues/network-printer-shows-offline-on-windows-despite-being-powered-on',
        kind: 'runbook',
      },
      {
        label: 'Fix Print Queue Stuck on Deleting',
        to: '/issues/print-queue-stuck-on-deleting-printing-corrupted-spooler-job',
        kind: 'runbook',
      },
      {
        label: 'Visual Lab: How Network Printing Works',
        to: '/learning-lab?lab=how-printer-works',
        kind: 'tool',
      },
      {
        label: 'Try Printer Ticket #TKT-103 in Quick Triage',
        to: '/simulator?ticket=printer-offline',
        kind: 'ticket',
      },
    ],
  },

  {
    id: 'vpn-connectivity',
    ticketNumber: 'LAB-209',
    title: 'VPN Connected Yet Internal Apps Unreachable (Split-Tunnel, DNS Suffix & MTU Lab)',
    shortTitle: 'VPN Connectivity',
    domain: 'VPN & Remote Access',
    difficulty: 'Advanced',
    estimatedMinutes: 9,
    workbenchType: 'vpn',
    ticket: {
      callerName: 'Aisha Khan',
      callerRole: 'Remote Payroll Specialist',
      department: 'Remote / Home Office',
      urgency: 'High',
      deviceHostname: 'REM-LAPTOP-204',
      problemReport:
        'My corporate VPN says "Connected", but I cannot ping our file server (192.168.1.50), internal short hostnames like `payroll` fail, and large HR web forms stall halfway through loading.',
      environmentSummary:
        'Home Wi-Fi Router Subnet: 192.168.1.0/24 · Office Server Subnet: 192.168.1.0/24 · VPN Tunnel MTU: 1500 (Unfragmented limit: 1360)',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Virtual routing table, split-DNS suffix list, and Path MTU (`ping -f -l`) diagnostics simulate remote endpoint REM-LAPTOP-204.',
    workbenchInstructions:
      'Inspect the VPN Virtual Adapter Routing Table, check the home vs office subnet collision (192.168.1.0/24), and run the simulated Path MTU test.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Spot the Subnet Overlap Collision',
        prompt:
          'Look at the Virtual Adapter Routing Table tab: Aisha’s home Wi-Fi uses `192.168.1.0/24` AND the corporate office subnet is ALSO `192.168.1.0/24`. Why does `ping 192.168.1.50` fail even though VPN is "Connected"?',
        hint: 'Local directly connected routes have a lower metric than remote VPN routes.',
        options: [
          {
            id: 'vpn-1a',
            label:
              'Home LAN `192.168.1.0/24` overlaps the corporate subnet, so Windows routes 192.168.1.50 to Aisha’s home Wi-Fi router (lower metric) instead of inside the VPN tunnel',
            isCorrect: true,
            feedback:
              'Classic remote-work routing trap! Directly connected LAN interfaces always win over VPN routes for identical subnets unless corporate networks avoid common consumer 192.168.0/1 ranges.',
          },
          {
            id: 'vpn-1b',
            label:
              'VPN encryption destroys packets addressed to 192.168.1.50',
            isCorrect: false,
            feedback:
              'IPsec/SSL tunnels encrypt packets fine; the traffic never enters the tunnel because of the local route metric overlap.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Diagnose Single-Label Names & Hanging Large Pages (MTU)',
        prompt:
          'When connected to a non-overlapping subnet (`10.20.0.0/16`), `ping payroll` still fails while `ping payroll.northstar-lab.internal` works, and `ping -f -l 1400 10.20.5.40` reports "Packet needs to be fragmented but DF set." What are the two missing VPN profile fixes?',
        hint: 'Combine DNS search suffix pushing with lowering VPN interface MTU.',
        options: [
          {
            id: 'vpn-2a',
            label:
              'Push the DNS connection suffix `northstar-lab.internal` via the VPN profile so single-label names resolve, and lower VPN adapter MTU to ~1360 to stop tunnel packet fragmentation drops',
            isCorrect: true,
            feedback:
              'Expert diagnosis! Without the DNS suffix, short hostnames fail; and oversized 1500-byte packets plus VPN encapsulation headers exceed ISP path MTU and silently drop (PMTUD blackhole).',
          },
          {
            id: 'vpn-2b',
            label:
              'Increase the VPN MTU to 9000 (Jumbo Frames) over home DSL',
            isCorrect: false,
            feedback:
              'Public internet paths drop packets above 1500 bytes; increasing MTU worsens tunnel fragmentation.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'Three common VPN misconfigurations overlapped: consumer `192.168.1.0/24` subnet collision with Aisha’s home router, missing `northstar-lab.internal` DNS suffix on the virtual adapter, and an oversized 1500 MTU causing fragmented HTTPS stalls.',
      summary:
        'Re-numbering/routing corporate target off overlapping `192.168.1.0/24` (or isolating home Wi-Fi range), pushing the internal DNS search suffix, and setting VPN MTU to 1360 restored fast, reliable remote access.',
      stepsApplied: [
        'Audited `route print` and confirmed overlapping `192.168.1.0/24` local interface metric priority.',
        'Moved remote payroll access to non-overlapping corporate VLAN (or updated home subnet away from 192.168.1.x).',
        'Configured VPN profile to assign internal DNS `10.20.1.10` + search suffix `northstar-lab.internal`.',
        'Tested `ping -f -l` path MTU and clamped VPN virtual NIC MTU to `1360`.',
      ],
      whyNotShortcuts:
        'Telling the user to disconnect and reconnect repeatedly never changes the route table, DNS suffix, or oversized MTU.',
    },
    verificationProcedure: {
      command: 'ping -f -l 1332 payroll.northstar-lab.internal && nslookup payroll',
      expectedOutput:
        'Reply from 10.20.5.45: bytes=1332 time=28ms TTL=126\nName:    payroll.northstar-lab.internal\nAddress: 10.20.5.45',
      checklist: [
        'Confirm both short name (`payroll`) and FQDN resolve over VPN.',
        'Confirm large web forms / TLS handshakes load completely with zero stalls.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'vpn-kc-1',
        question:
          'Why do enterprises avoid using `192.168.1.0/24` or `192.168.0.0/24` for office server VLANs?',
        options: [
          'Nearly all home Wi-Fi routers use 192.168.0/1, creating IP routing collisions when employees connect over VPN',
          'Because 192.168.1.0/24 only supports 2 devices',
          'Because IPv4 bans 192.168 on corporate switches',
        ],
        correctIndex: 0,
        explanation:
          'Using 10.x.x.x or 172.16–31.x.x subnets for corporate offices prevents routing conflicts with home ISP routers.',
      },
      {
        id: 'vpn-kc-2',
        question:
          'What does a VPN MTU blackhole look like to an end user?',
        options: [
          'Ping works with small packets, yet HTTPS pages or TLS handshakes stall halfway while loading larger payloads',
          'The laptop screen turns completely off',
          'The VPN client refuses to prompt for password',
        ],
        correctIndex: 0,
        explanation:
          'Small control packets (ping, TCP SYN) fit inside the tunnel, while full-size packets exceed path MTU and get silently dropped if ICMP "Fragmentation Needed" is blocked.',
      },
    ],
    relatedLinks: [
      {
        label: 'VPN Connected Yet Corporate Resources Unreachable',
        to: '/issues/vpn-connected-successfully-but-internal-corporate-resources-unreachable',
        kind: 'runbook',
      },
      {
        label: 'Fix MTU Blackhole Stalling TLS & Web Pages',
        to: '/issues/mtu-blackhole-websites-load-partially-or-tls-handshake-stalls',
        kind: 'runbook',
      },
      {
        label: 'Beginner Lesson: What Is a VPN?',
        to: '/beginners?lesson=what-is-a-vpn',
        kind: 'lesson',
      },
      {
        label: 'Visual Lab: How VPN Tunnels Work',
        to: '/learning-lab?lab=how-vpn-works',
        kind: 'tool',
      },
    ],
  },

  {
    id: 'file-permissions',
    ticketNumber: 'LAB-210',
    title: 'Windows NTFS vs SMB Share Permissions & Explicit Deny Resolution Lab',
    shortTitle: 'File Permissions',
    domain: 'File Sharing & Permissions',
    difficulty: 'Advanced',
    estimatedMinutes: 9,
    workbenchType: 'file-permissions',
    ticket: {
      callerName: 'Vikram Rao',
      callerRole: 'Audit Associate',
      department: 'Finance & Compliance',
      urgency: 'High',
      deviceHostname: 'AUD-PC-022',
      problemReport:
        'You added me to the `Finance-Editors` group so I can save spreadsheets in `\\\\fs01\\Finance-Q4`, but Windows still blocks me with "Access is Denied (0x80070005)" when saving files!',
      environmentSummary:
        'File Server: FS01 \\\\fs01\\Finance-Q4 · SMB Share + NTFS Security ACLs · User Groups: Domain Users, Finance-Editors, Temp-Contractors-NoWrite',
    },
    safetyNotice:
      'Safe Browser Lab Sandbox: Interactive SMB Share vs NTFS Effective Access calculator simulates Access Control Lists safely with zero real file server changes.',
    workbenchInstructions:
      'Use the interactive Effective Permissions Inspector: inspect SMB Share ACLs, NTFS Folder ACLs, and Vikram’s group memberships (`Temp-Contractors-NoWrite` has Explicit Deny!) to calculate true effective access.',
    diagnosticSteps: [
      {
        stepNumber: 1,
        title: 'Apply the SMB Share + NTFS Most-Restrictive Rule',
        prompt:
          'When accessing `\\\\fs01\\Finance-Q4` over the network, SMB Share Permissions give `Everyone: Read` while NTFS Security gives `Finance-Editors: Modify`. What is Vikram’s effective network permission from those two tabs alone?',
        hint: 'When Share and NTFS combine over the network, the most restrictive permission always wins.',
        options: [
          {
            id: 'perm-1a',
            label:
              'Read-Only! Even though NTFS grants Modify, SMB Share `Everyone: Read` acts as an outer ceiling, so the most restrictive intersection (Read) wins',
            isCorrect: true,
            feedback:
              'Exact Windows security rule! Network share access combines Share ACL AND NTFS ACL—the stricter permission always controls effective access.',
          },
          {
            id: 'perm-1b',
            label:
              'Modify wins because NTFS is always stronger than Share permissions',
            isCorrect: false,
            feedback:
              'Incorrect—Windows enforces BOTH Share and NTFS gates, so whichever is more restrictive blocks the write.',
          },
          {
            id: 'perm-1c',
            label:
              'Grant `Everyone: Full Control` on both Share AND NTFS to make troubleshooting easy',
            isCorrect: false,
            feedback:
              'Dangerous! Granting Everyone Full Control on NTFS exposes confidential Finance spreadsheets to every user and ransomware process.',
          },
        ],
      },
      {
        stepNumber: 2,
        title: 'Spot Why Access Remains Denied After Fixing Share Permissions',
        prompt:
          'You updated SMB Share Permissions to `Authenticated Users: Change`, yet Vikram STILL gets "Access is Denied" when writing! Check his group list in the inspector—what is overriding his `Allow: Modify`?',
        hint: 'Look at the NTFS ACL row for `Temp-Contractors-NoWrite`, a group Vikram still belongs to from onboarding.',
        options: [
          {
            id: 'perm-2a',
            label:
              'Vikram is still a member of `Temp-Contractors-NoWrite`, which has an Explicit `Deny: Write/Modify` on the NTFS ACL—and Explicit Deny ALWAYS overrides Allow',
            isCorrect: true,
            feedback:
              'Brilliant catch! In Windows ACL evaluation, an Explicit Deny entry overrides any Allow entries across all groups the user holds.',
          },
          {
            id: 'perm-2b',
            label:
              'Tell Vikram to map the drive using `Z:` instead of `Y:`',
            isCorrect: false,
            feedback:
              'Drive letters are client-side labels; server-side ACL evaluation enforces the exact same permissions regardless of drive letter.',
          },
        ],
      },
      {
        stepNumber: 3,
        title: 'Apply Clean Least-Privilege ACL Architecture',
        prompt:
          'What is the Microsoft best-practice Share + NTFS configuration and final step for Vikram?',
        hint: 'Set Share permissions cleanly, manage granular rights in NTFS without stale Deny groups, and refresh his Kerberos token.',
        options: [
          {
            id: 'perm-3a',
            label:
              'Set SMB Share to `Authenticated Users: Change` (never Everyone Full Control), enforce granular `Modify`/`Read` on NTFS via role groups, remove Vikram from `Temp-Contractors-NoWrite`, and have him sign out/in to refresh his Kerberos token',
            isCorrect: true,
            feedback:
              'Gold-standard Windows file server engineering! Clean Share ceiling + granular NTFS groups + Kerberos token refresh resolves the issue securely.',
          },
          {
            id: 'perm-3b',
            label:
              'Add Vikram to the local Administrators group on FS01',
            isCorrect: false,
            feedback:
              'Never give finance users local admin rights on a corporate file server.',
          },
        ],
      },
    ],
    finalResolution: {
      rootCause:
        'Two layered access blocks occurred: SMB Share ACL capped `Everyone` at `Read` (overriding NTFS Modify), and a legacy group (`Temp-Contractors-NoWrite`) on Vikram’s account held an Explicit NTFS `Deny Write`.',
      summary:
        'Setting SMB Share permissions to `Authenticated Users: Change`, enforcing granular NTFS role groups, removing the obsolete `Temp-Contractors-NoWrite` membership, and refreshing Vikram’s Kerberos logon session resolved the error securely.',
      stepsApplied: [
        'Evaluated combined SMB Share + NTFS effective access using the Most-Restrictive-Wins principle.',
        'Configured SMB Share ACL to `Authenticated Users: Change` while keeping granular access control inside NTFS.',
        'Removed Vikram from `Temp-Contractors-NoWrite` to eliminate the Explicit Deny precedence.',
        'Refreshed Vikram’s Kerberos group claims via sign-out/sign-in (`klist purge`).',
      ],
      whyNotShortcuts:
        'Setting Everyone Full Control on NTFS or granting server admin rights creates massive data-breach and ransomware blast radius.',
    },
    verificationProcedure: {
      command: 'icacls "D:\\Shares\\Finance-Q4" && whoami /groups | findstr Finance',
      expectedOutput:
        'D:\\Shares\\Finance-Q4 NORTHSTAR\\Finance-Editors:(OI)(CI)(M)\nNORTHSTAR\\Finance-Editors   Group   Mandatory group, Enabled',
      checklist: [
        'Confirm Effective Access check shows `Modify` allowed for `v.rao`.',
        'Confirm Vikram can create, save, and rename a test `.xlsx` file inside `\\\\fs01\\Finance-Q4`.',
      ],
    },
    knowledgeCheck: [
      {
        id: 'perm-kc-1',
        question:
          'When connecting to a Windows shared folder over SMB, which combination applies?',
        options: [
          'The most restrictive permission between the SMB Share ACL and the NTFS ACL wins (with Explicit Deny overriding Allow)',
          'Share permissions only apply to macOS computers',
          'NTFS permissions are ignored over the network',
        ],
        correctIndex: 0,
        explanation:
          'Over the network, Windows checks BOTH the Share permission and NTFS security permissions, applying the stricter effective access.',
      },
      {
        id: 'perm-kc-2',
        question:
          'Why do engineers avoid overusing "Explicit Deny" in NTFS permissions?',
        options: [
          'Explicit Deny overrides Allow across nested groups, creating hard-to-debug access failures—omitting Allow achieves least privilege cleanly',
          'Because Windows deletes any folder with a Deny rule after 30 days',
          'Because Explicit Deny disables SMB v3 encryption',
        ],
        correctIndex: 0,
        explanation:
          'Simply not granting Allow (least privilege) is cleaner and avoids unexpected conflicts when users hold multiple role groups.',
      },
    ],
    relatedLinks: [
      {
        label: 'Repair Broken NTFS Permissions with icacls',
        to: '/issues/taking-ownership-repairing-broken-ntfs-permissions-icacls-departed-user-private-folder',
        kind: 'runbook',
      },
      {
        label: 'Try Shared Folder Ticket #TKT-112',
        to: '/simulator?ticket=shared-folder-permissions',
        kind: 'ticket',
      },
      {
        label: 'System Administrator Career Roadmap',
        to: '/roadmap/system-administrator',
        kind: 'roadmap',
      },
      {
        label: 'Desktop Support Interview Prep',
        to: '/job-preparation?module=desktop-support',
        kind: 'job-prep',
      },
    ],
  },
];
