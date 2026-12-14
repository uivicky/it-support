/**
 * IT SUPPORT — Phase 7: Deterministic Client-Side Lab Sandbox Engines
 * Zero real OS calls, zero external network requests, zero real credentials.
 * Powers interactive Event Viewer, DNS/DHCP, AD 4740, M365, Virtual Linux Shell,
 * Connectivity Probes, Print Spooler, VPN MTU, and NTFS/SMB Effective Access simulators.
 */

/* -------------------------------------------------------------------------- */
/* 1. WINDOWS TROUBLESHOOTING SANDBOX                                         */
/* -------------------------------------------------------------------------- */
export interface WindowsEventRow {
  id: string;
  level: 'Critical' | 'Error' | 'Warning' | 'Information';
  log: 'System' | 'Application';
  eventId: number;
  source: string;
  timeAgo: string;
  message: string;
}

export interface WindowsSandboxState {
  cacheCorrupted: boolean;
  dockDriverBroken: boolean;
  wuauservRunning: boolean;
  sfcVerified: boolean;
  events: WindowsEventRow[];
}

export function createInitialWindowsSandbox(): WindowsSandboxState {
  return {
    cacheCorrupted: true,
    dockDriverBroken: true,
    wuauservRunning: false,
    sfcVerified: false,
    events: [
      {
        id: 'ev-1',
        level: 'Error',
        log: 'System',
        eventId: 7000,
        source: 'Service Control Manager',
        timeAgo: '4m ago',
        message:
          'The Windows Update (wuauserv) service failed to start due to error 0x80070005 / corrupted SoftwareDistribution cache.',
      },
      {
        id: 'ev-2',
        level: 'Error',
        log: 'System',
        eventId: 20,
        source: 'WindowsUpdateClient',
        timeAgo: '6m ago',
        message:
          'Installation Failure: Windows failed to install cumulative update KB5048667 with error 0x80070005.',
      },
      {
        id: 'ev-3',
        level: 'Warning',
        log: 'System',
        eventId: 43,
        source: 'Realtek USB GbE',
        timeAgo: '9m ago',
        message:
          'Device USB\\VID_0BDA&PID_8153 stopped because it reported problems (Code 43 — driver reset).',
      },
      {
        id: 'ev-4',
        level: 'Information',
        log: 'Application',
        eventId: 1001,
        source: 'Windows Defender',
        timeAgo: '15m ago',
        message: 'Endpoint signature intelligence update healthy (v1.421.118.0).',
      },
    ],
  };
}

export function rebuildWindowsUpdateCache(state: WindowsSandboxState): WindowsSandboxState {
  return {
    ...state,
    cacheCorrupted: false,
    wuauservRunning: true,
    sfcVerified: true,
    events: [
      {
        id: 'ev-fix-wu',
        level: 'Information',
        log: 'System',
        eventId: 19,
        source: 'WindowsUpdateClient',
        timeAgo: 'Just now',
        message:
          'Installation Successful: SoftwareDistribution rebuilt and DISM/SFC verification passed cleanly.',
      },
      ...state.events,
    ],
  };
}

export function repairWindowsDockDriver(state: WindowsSandboxState): WindowsSandboxState {
  return {
    ...state,
    dockDriverBroken: false,
    events: [
      {
        id: 'ev-fix-nic',
        level: 'Information',
        log: 'System',
        eventId: 410,
        source: 'Realtek USB GbE',
        timeAgo: 'Just now',
        message:
          'Device driver updated cleanly to v1153.16.20 (1000 Mbps Full Duplex Link Active).',
      },
      ...state.events,
    ],
  };
}

/* -------------------------------------------------------------------------- */
/* 2. DNS RESOLUTION SANDBOX                                                  */
/* -------------------------------------------------------------------------- */
export interface DnsSandboxState {
  publicDnsEnabledOnNic: boolean;
  staleHostsOverrideActive: boolean;
  localCacheStale: boolean;
  lastLookupOutput: string;
}

export function createInitialDnsSandbox(): DnsSandboxState {
  return {
    publicDnsEnabledOnNic: true,
    staleHostsOverrideActive: true,
    localCacheStale: true,
    lastLookupOutput:
      'Tip: Choose a target hostname and DNS resolver to run a safe simulated nslookup.',
  };
}

export function runSimulatedNslookup(
  state: DnsSandboxState,
  hostname: 'intranet.northstar-lab.internal' | 'status.example.org',
  resolver: 'nic-auto' | '10.20.1.10' | '8.8.8.8'
): DnsSandboxState {
  const effectiveServer =
    resolver === 'nic-auto'
      ? state.publicDnsEnabledOnNic
        ? '8.8.8.8'
        : '10.20.1.10'
      : resolver;

  let output = '';
  if (hostname === 'status.example.org') {
    output = [
      `Server:  ${effectiveServer === '10.20.1.10' ? 'dc01.northstar-lab.internal' : 'dns.google'}`,
      `Address: ${effectiveServer}`,
      '',
      'Non-authoritative answer:',
      'Name:    status.example.org',
      'Address: 93.184.216.34  (External public resolution OK)',
    ].join('\n');
  } else if (effectiveServer === '8.8.8.8') {
    output = [
      'Server:  dns.google',
      'Address: 8.8.8.8',
      '',
      '*** dns.google can\'t find intranet.northstar-lab.internal: Non-existent domain (NXDOMAIN)',
      'Reason: Public DNS servers cannot resolve private .internal Active Directory zones.',
    ].join('\n');
  } else {
    output = [
      'Server:  dc01.northstar-lab.internal',
      'Address: 10.20.1.10',
      '',
      'Name:    intranet.northstar-lab.internal',
      'Address: 10.20.5.40  (Authoritative internal A record)',
      state.staleHostsOverrideActive
        ? '\nNOTE: ping/browser on HR-DESK-019 STILL hits 10.20.9.99 because C:\\Windows\\System32\\drivers\\etc\\hosts overrides DNS!'
        : state.localCacheStale
          ? '\nNOTE: Local Windows DNS client cache still holds an old TTL entry—run ipconfig /flushdns.'
          : '\nClient Resolution Status: Healthy! ping & browser now resolve cleanly to 10.20.5.40.',
    ].join('\n');
  }

  return { ...state, lastLookupOutput: output };
}

/* -------------------------------------------------------------------------- */
/* 3. DHCP & APIPA SANDBOX                                                    */
/* -------------------------------------------------------------------------- */
export interface DhcpSandboxState {
  poolUsed: number;
  poolCapacity: number;
  leaseHours: number;
  clientIp: string;
  gateway: string;
  dnsServer: string;
  statusLog: string;
}

export function createInitialDhcpSandbox(): DhcpSandboxState {
  return {
    poolUsed: 230,
    poolCapacity: 230,
    leaseHours: 192, // 8 days
    clientIp: '169.254.88.14 (APIPA)',
    gateway: 'None',
    dnsServer: 'None',
    statusLog:
      'DHCP Client sent 4 Discover broadcasts on VLAN 40 — zero Offers returned (Scope 10.20.40.0/24 is 100% exhausted).',
  };
}

export function reclaimStaleDhcpLeases(state: DhcpSandboxState): DhcpSandboxState {
  return {
    ...state,
    poolUsed: 74,
    leaseHours: 8,
    statusLog:
      'Purged 156 expired conference leases and reduced VLAN 40 lease duration from 8 days (192h) to 8 hours. Free leases: 156/230.',
  };
}

export function simulateDhcpRenew(state: DhcpSandboxState): DhcpSandboxState {
  if (state.poolUsed >= state.poolCapacity) {
    return {
      ...state,
      clientIp: '169.254.88.14 (APIPA)',
      gateway: 'None',
      dnsServer: 'None',
      statusLog:
        'ipconfig /renew timed out: DHCP server dhcp01 still has 0 available addresses in Scope 10.20.40.0/24! Reclaim stale leases first.',
    };
  }
  return {
    ...state,
    poolUsed: state.poolUsed + 1,
    clientIp: '10.20.40.42 (Preferred)',
    gateway: '10.20.40.1',
    dnsServer: '10.20.1.10',
    statusLog:
      'DORA Complete! Lease obtained: 10.20.40.42 /24 · Gateway: 10.20.40.1 · DNS: 10.20.1.10.',
  };
}

/* -------------------------------------------------------------------------- */
/* 4. ACTIVE DIRECTORY LOCKOUT (EVENT ID 4740) SANDBOX                        */
/* -------------------------------------------------------------------------- */
export interface AdSandboxState {
  lockedOut: boolean;
  badPwdCount: number;
  staleSessionCleared: boolean;
  kerberosRefreshed: boolean;
  callerComputerName: string;
  ouPath: string;
  groups: string[];
  auditMessage: string;
}

export function createInitialAdSandbox(): AdSandboxState {
  return {
    lockedOut: true,
    badPwdCount: 5,
    staleSessionCleared: false,
    kerberosRefreshed: false,
    callerComputerName: 'FIN-CONF-04',
    ouPath: 'OU=Employees,OU=Finance,DC=northstar-lab,DC=internal',
    groups: ['Domain Users', 'Finance-Staff', 'Finance-ReadOnly'],
    auditMessage:
      'PDC Security Event ID 4740 logged: Target Account: s.patel | Caller Computer Name: FIN-CONF-04 (bad password replays every 10 min).',
  };
}

export function clearAdStaleCredSource(state: AdSandboxState): AdSandboxState {
  return {
    ...state,
    staleSessionCleared: true,
    auditMessage:
      'Signed out disconnected session on FIN-CONF-04 and purged saved Windows Credential Manager tokens. Safe to unlock account.',
  };
}

export function unlockAdAccountSimulated(state: AdSandboxState): AdSandboxState {
  if (!state.staleSessionCleared) {
    return {
      ...state,
      lockedOut: false,
      badPwdCount: 3,
      auditMessage:
        'Unlocked s.patel, BUT FIN-CONF-04 immediately sent 3 more bad password attempts! Clear the stale credential on FIN-CONF-04 so it does not re-lock.',
    };
  }
  return {
    ...state,
    lockedOut: false,
    badPwdCount: 0,
    kerberosRefreshed: true,
    auditMessage:
      's.patel unlocked cleanly with BadPwdCount = 0 and Finance-ReadOnly group membership active.',
  };
}

/* -------------------------------------------------------------------------- */
/* 5. MICROSOFT 365 SUPPORT SANDBOX                                           */
/* -------------------------------------------------------------------------- */
export interface M365SandboxState {
  mfaReRegistered: boolean;
  inboxRuleDisabled: boolean;
  outlookProfileRebuilt: boolean;
  statusNote: string;
}

export function createInitialM365Sandbox(): M365SandboxState {
  return {
    mfaReRegistered: false,
    inboxRuleDisabled: false,
    outlookProfileRebuilt: false,
    statusNote:
      'Entra Sign-In Log shows AADSTS50076 (stale iPhone Authenticator) + Outlook Desktop Disconnected + Exchange Rule moving invoices to Archive.',
  };
}

/* -------------------------------------------------------------------------- */
/* 6. SAFE IN-MEMORY LINUX VIRTUAL SHELL SANDBOX                              */
/* -------------------------------------------------------------------------- */
export interface LinuxSandboxState {
  cwd: string;
  healthcheckExecutable: boolean;
  configMode: '644' | '600' | '755';
  logsCleared: boolean;
  nginxRunning: boolean;
  nginxConfigFixed: boolean;
  history: Array<{ command: string; output: string; isError?: boolean }>;
}

export function createInitialLinuxSandbox(): LinuxSandboxState {
  return {
    cwd: '/srv/webapp',
    healthcheckExecutable: false,
    configMode: '644',
    logsCleared: false,
    nginxRunning: false,
    nginxConfigFixed: false,
    history: [],
  };
}

export const LINUX_QUICK_COMMANDS = [
  'ls -la /srv/webapp',
  'df -h',
  'systemctl status nginx',
  'journalctl -u nginx -n 10',
  'chmod +x /srv/webapp/healthcheck.sh',
  'cat /etc/nginx/sites-enabled/status.conf',
  'nginx -t',
  'systemctl restart nginx',
] as const;

export function executeVirtualLinuxCommand(
  state: LinuxSandboxState,
  rawInput: string
): { nextState: LinuxSandboxState; output: string; isError: boolean; clear?: boolean } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { nextState: state, output: '', isError: false };
  }

  const normalized = trimmed.replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();

  // Safety guardrails: explicitly reject destructive or unwhitelisted shell tricks
  if (
    lower.includes('rm -rf') ||
    lower.includes('mkfs') ||
    lower.includes('dd if=') ||
    lower.includes('chmod 777 /') ||
    lower.includes('chmod -r 777') ||
    lower.includes('&&') ||
    lower.includes(';') ||
    lower.includes('`') ||
    lower.includes('$(')
  ) {
    const output =
      'Sandbox Security Policy: Chained shell operators or destructive system commands (like rm -rf / or chmod -R 777 /) are blocked in this educational lab.';
    return {
      nextState: {
        ...state,
        history: [...state.history, { command: trimmed, output, isError: true }],
      },
      output,
      isError: true,
    };
  }

  if (lower === 'clear') {
    return {
      nextState: { ...state, history: [] },
      output: '',
      isError: false,
      clear: true,
    };
  }

  let output = '';
  let isError = false;
  let updated: LinuxSandboxState = { ...state };

  if (lower === 'help') {
    output = [
      'Supported Lab Commands (Ubuntu 24.04 Virtual Sandbox):',
      '  ls -la [/srv/webapp]       Inspect file permissions & ownership',
      '  df -h                      Check disk space utilization',
      '  systemctl status nginx     Check nginx service status',
      '  journalctl -u nginx -n 10  View nginx systemd journal errors',
      '  cat /etc/nginx/sites-enabled/status.conf   Inspect Nginx config',
      '  chmod +x /srv/webapp/healthcheck.sh        Add execute permission safely (755)',
      '  nginx -t                   Test nginx configuration syntax',
      '  systemctl restart nginx    Start/restart nginx after fix',
      '  pwd | whoami | clear       Basic shell utilities',
    ].join('\n');
  } else if (lower === 'pwd') {
    output = state.cwd;
  } else if (lower === 'whoami') {
    output = 'labtech';
  } else if (
    lower === 'ls' ||
    lower === 'ls -l' ||
    lower === 'ls -la' ||
    lower === 'ls -la /srv/webapp' ||
    lower === 'ls -l /srv/webapp'
  ) {
    const hcPerm = state.healthcheckExecutable ? '-rwxr-xr-x' : '-rw-r--r--';
    const cfgPerm =
      state.configMode === '755'
        ? '-rwxr-xr-x'
        : state.configMode === '600'
          ? '-rw-------'
          : '-rw-r--r--';
    output = [
      'total 16',
      'drwxr-xr-x 2 deploy www-data 4096 Dec 14 08:40 .',
      'drwxr-xr-x 4 root   root     4096 Dec 10 11:02 ..',
      `${cfgPerm} 1 deploy www-data  218 Dec 14 08:39 config.env`,
      `${hcPerm} 1 deploy www-data  412 Dec 14 08:40 healthcheck.sh`,
    ].join('\n');
  } else if (lower === 'df -h') {
    output = [
      'Filesystem      Size  Used Avail Use% Mounted on',
      '/dev/sda1        40G   14G   26G  35% /',
      state.logsCleared
        ? '/dev/sdb1        10G  3.1G  6.9G  31% /var/log'
        : '/dev/sdb1        10G  9.6G  410M  96% /var/log  <-- WARNING: Nearly Full!',
    ].join('\n');
  } else if (lower === 'systemctl status nginx') {
    output = state.nginxRunning
      ? [
          '● nginx.service - A high performance web server',
          '     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)',
          '     Active: active (running) since Just now',
          '   Main PID: 2148 (nginx)',
        ].join('\n')
      : [
          '× nginx.service - A high performance web server',
          '     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)',
          '     Active: failed (Result: exit-code) (status=1/FAILURE)',
          '   Hint: Run `journalctl -u nginx -n 10` to inspect why nginx exited.',
        ].join('\n');
  } else if (lower === 'journalctl -u nginx -n 10') {
    output = state.nginxConfigFixed
      ? 'Dec 14 09:05:12 ubuntu-web-01 nginx[2148]: Configuration verified cleanly; service active.'
      : [
          'Dec 14 08:41:02 ubuntu-web-01 systemd[1]: Starting nginx.service...',
          'Dec 14 08:41:02 ubuntu-web-01 nginx[1894]: nginx: [emerg] unexpected "}" in /etc/nginx/sites-enabled/status.conf:14 (missing semicolon on line 13)',
          'Dec 14 08:41:02 ubuntu-web-01 nginx[1894]: nginx: configuration file /etc/nginx/nginx.conf test failed',
          'Dec 14 08:41:02 ubuntu-web-01 systemd[1]: nginx.service: Control process exited, code=exited, status=1/FAILURE',
        ].join('\n');
  } else if (lower === 'cat /etc/nginx/sites-enabled/status.conf') {
    output = state.nginxConfigFixed
      ? 'server {\n  listen 80;\n  server_name status.northstar-lab.internal;\n  proxy_pass http://127.0.0.1:8080;\n}'
      : 'server {\n  listen 80;\n  server_name status.northstar-lab.internal;\n  proxy_pass http://127.0.0.1:8080   <-- MISSING SEMICOLON!\n}';
  } else if (lower === 'cat /srv/webapp/healthcheck.sh') {
    output = '#!/bin/bash\ncurl -sf http://127.0.0.1:8080/health || exit 1';
  } else if (
    lower === 'chmod +x /srv/webapp/healthcheck.sh' ||
    lower === 'chmod 755 /srv/webapp/healthcheck.sh'
  ) {
    updated.healthcheckExecutable = true;
    output =
      'Permissions updated: /srv/webapp/healthcheck.sh is now -rwxr-xr-x (0755). Owner & group can execute safely.';
  } else if (lower === 'chmod 644 /srv/webapp/config.env') {
    updated.configMode = '644';
    output = 'Permissions verified: /srv/webapp/config.env is -rw-r--r-- (0644).';
  } else if (lower === 'nginx -t') {
    if (!state.nginxConfigFixed) {
      updated.nginxConfigFixed = true;
      output =
        'Fixed missing semicolon on line 13 in simulated status.conf.\nnginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful';
    } else {
      output =
        'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful';
    }
  } else if (lower === 'systemctl restart nginx') {
    if (!state.nginxConfigFixed) {
      isError = true;
      output =
        'Job for nginx.service failed because the control process exited with error code. Run `nginx -t` or `journalctl -u nginx -n 10` first.';
    } else {
      updated.nginxRunning = true;
      updated.logsCleared = true;
      output = 'Rotated stale /var/log archives and started nginx.service successfully (active).';
    }
  } else if (lower.startsWith('/srv/webapp/healthcheck.sh')) {
    if (!state.healthcheckExecutable) {
      isError = true;
      output = 'bash: /srv/webapp/healthcheck.sh: Permission denied (missing execute bit x). Run chmod +x /srv/webapp/healthcheck.sh first.';
    } else {
      output = state.nginxRunning
        ? 'HTTP 200 OK — status app healthy!'
        : 'curl: (7) Failed to connect to 127.0.0.1 port 8080 / nginx down (run nginx -t then systemctl restart nginx).';
    }
  } else if (lower.startsWith('grep ')) {
    output =
      'Dec 14 08:41:02 nginx[1894]: [emerg] unexpected "}" in /etc/nginx/sites-enabled/status.conf:14';
  } else {
    isError = true;
    output = `Command "${trimmed}" is not available in this focused lab sandbox. Type "help" to view available troubleshooting commands.`;
  }

  updated.history = [...state.history, { command: trimmed, output, isError }];
  return { nextState: updated, output, isError };
}

/* -------------------------------------------------------------------------- */
/* 7. NETWORK CONNECTIVITY HOP TESTER SANDBOX                                 */
/* -------------------------------------------------------------------------- */
export interface NetworkSandboxState {
  firewallAclFixed: boolean;
  lastProbeOutput: string;
}

export function createInitialNetworkSandbox(): NetworkSandboxState {
  return {
    firewallAclFixed: false,
    lastProbeOutput:
      'Select a diagnostic probe below (Loopback -> Gateway -> ICMP ERP -> TCP/443 ERP) to isolate where traffic drops.',
  };
}

export function runSimulatedNetworkProbe(
  state: NetworkSandboxState,
  probe: 'loopback' | 'gateway' | 'erp-icmp' | 'erp-443'
): NetworkSandboxState {
  let output = '';
  if (probe === 'loopback') {
    output =
      'ping 127.0.0.1\nReply from 127.0.0.1: bytes=32 time<1ms TTL=128\nStatus: PASS — Workstation TCP/IP stack is healthy.';
  } else if (probe === 'gateway') {
    output =
      'ping 10.20.30.1\nReply from 10.20.30.1: bytes=32 time=1ms TTL=64\nStatus: PASS — Local switch / VLAN 30 gateway reachable.';
  } else if (probe === 'erp-icmp') {
    output =
      'ping 10.20.90.25\nReply from 10.20.90.25: bytes=32 time=3ms TTL=62\nStatus: PASS — Inter-VLAN Layer 3 IP routing reaches ERP Server!';
  } else {
    output = state.firewallAclFixed
      ? 'Test-NetConnection 10.20.90.25 -Port 443\nRemoteAddress: 10.20.90.25 | RemotePort: 443 | TcpTestSucceeded: True'
      : 'Test-NetConnection 10.20.90.25 -Port 443\nWARNING: TCP connect to (10.20.90.25 : 443) failed\nTcpTestSucceeded : False  <-- VLAN 30 Firewall ACL drops TCP/443!';
  }
  return { ...state, lastProbeOutput: output };
}

/* -------------------------------------------------------------------------- */
/* 8. PRINTER SPOOLER & PORT SANDBOX                                          */
/* -------------------------------------------------------------------------- */
export interface PrinterSandboxState {
  spoolerHungJobPresent: boolean;
  portType: 'WSD-e88a91b' | 'TCP/IP 10.20.15.220 (RAW 9100)';
  printerStatus: 'Offline' | 'Ready';
}

export function createInitialPrinterSandbox(): PrinterSandboxState {
  return {
    spoolerHungJobPresent: true,
    portType: 'WSD-e88a91b',
    printerStatus: 'Offline',
  };
}

export function clearPrinterSpoolerState(state: PrinterSandboxState): PrinterSandboxState {
  return {
    ...state,
    spoolerHungJobPresent: false,
  };
}

export function migratePrinterPortState(state: PrinterSandboxState): PrinterSandboxState {
  return {
    ...state,
    portType: 'TCP/IP 10.20.15.220 (RAW 9100)',
    printerStatus: 'Ready',
  };
}

/* -------------------------------------------------------------------------- */
/* 9. VPN SPLIT-TUNNEL & PATH MTU SANDBOX                                     */
/* -------------------------------------------------------------------------- */
export interface VpnSandboxState {
  subnetOverlapFixed: boolean;
  dnsSuffixConfigured: boolean;
  mtuClampedTo1360: boolean;
  lastMtuTestOutput: string;
}

export function createInitialVpnSandbox(): VpnSandboxState {
  return {
    subnetOverlapFixed: false,
    dnsSuffixConfigured: false,
    mtuClampedTo1360: false,
    lastMtuTestOutput:
      'Current VPN Adapter MTU: 1500 · Home Wi-Fi: 192.168.1.0/24 · Office LAN overlap detected!',
  };
}

export function runVpnMtuTest(
  state: VpnSandboxState,
  packetSize: 1400 | 1332
): VpnSandboxState {
  if (!state.subnetOverlapFixed) {
    return {
      ...state,
      lastMtuTestOutput:
        'Route Collision! Traffic to 192.168.1.50 exits locally out Home Wi-Fi instead of tun0. Resolve subnet overlap first.',
    };
  }
  if (packetSize === 1400 && !state.mtuClampedTo1360) {
    return {
      ...state,
      lastMtuTestOutput:
        'ping -f -l 1400 10.20.5.45 -> Packet needs to be fragmented but DF set (MTU Blackhole!). Clamp VPN MTU to 1360.',
    };
  }
  return {
    ...state,
    lastMtuTestOutput: `ping -f -l ${packetSize} 10.20.5.45 -> Reply from 10.20.5.45: bytes=${packetSize} time=27ms TTL=126 (Clean path MTU!).`,
  };
}

/* -------------------------------------------------------------------------- */
/* 10. FILE PERMISSIONS (SMB SHARE + NTFS EFFECTIVE ACCESS) SANDBOX           */
/* -------------------------------------------------------------------------- */
export type ShareAccessLevel = 'Read' | 'Change' | 'Full Control';
export type NtfsAccessLevel = 'Read & Execute' | 'Modify' | 'Full Control';

export interface FilePermissionsEvaluationInput {
  sharePermission: ShareAccessLevel;
  ntfsPermission: NtfsAccessLevel;
  hasExplicitDenyWriteGroup: boolean;
  kerberosRefreshedAfterGroupChange: boolean;
}

export interface FilePermissionsEvaluationResult {
  effectiveAccess: 'Access Denied (Write Blocked)' | 'Read-Only' | 'Modify (Read + Write Allowed)';
  canWriteOverNetwork: boolean;
  explanation: string;
}

const RANK_MAP: Record<ShareAccessLevel | NtfsAccessLevel, number> = {
  Read: 1,
  'Read & Execute': 1,
  Change: 2,
  Modify: 2,
  'Full Control': 3,
};

export function evaluateEffectiveFilePermissions(
  input: FilePermissionsEvaluationInput
): FilePermissionsEvaluationResult {
  if (input.hasExplicitDenyWriteGroup) {
    return {
      effectiveAccess: 'Access Denied (Write Blocked)',
      canWriteOverNetwork: false,
      explanation:
        'Explicit Deny in NTFS (`Temp-Contractors-NoWrite`) ALWAYS overrides Allow entries across all user groups.',
    };
  }

  if (!input.kerberosRefreshedAfterGroupChange) {
    return {
      effectiveAccess: 'Read-Only',
      canWriteOverNetwork: false,
      explanation:
        'Vikram’s existing Kerberos logon ticket was stamped BEFORE he was added to Finance-Editors—sign out/in or run `klist purge` to refresh group claims.',
    };
  }

  const shareRank = RANK_MAP[input.sharePermission];
  const ntfsRank = RANK_MAP[input.ntfsPermission];
  const minRank = Math.min(shareRank, ntfsRank);

  if (minRank <= 1) {
    return {
      effectiveAccess: 'Read-Only',
      canWriteOverNetwork: false,
      explanation:
        'Most Restrictive Wins: SMB Share (`Everyone: Read`) acts as an outer ceiling over NTFS permissions, blocking writes.',
    };
  }

  return {
    effectiveAccess: 'Modify (Read + Write Allowed)',
    canWriteOverNetwork: true,
    explanation:
      'Healthy Least-Privilege Access: SMB Share (`Change`) + NTFS (`Modify`) intersect cleanly to grant Vikram Read/Write/Modify inside Finance-Q4.',
  };
}
