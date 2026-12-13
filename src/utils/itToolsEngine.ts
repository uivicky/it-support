/**
 * IT SUPPORT - Pure Client-Side IT Tool Engines
 * 1. Educational Password Strength & Entropy Analyzer (100% browser-local, zero telemetry of input strings)
 * 2. Interactive OSI Layer 1-7 Network Troubleshooting Checklist & Failure Isolator
 * 3. DNS Interactive Resolution Walkthrough Scenarios
 */

export type PasswordStrengthTier =
  | 'Empty'
  | 'Very Weak'
  | 'Weak'
  | 'Fair'
  | 'Strong'
  | 'Very Strong';

export interface PasswordAnalysisResult {
  length: number;
  hasLower: boolean;
  hasUpper: boolean;
  hasDigits: boolean;
  hasSymbols: boolean;
  hasSpaces: boolean;
  poolSize: number;
  rawEntropyBits: number;
  effectiveEntropyBits: number;
  tier: PasswordStrengthTier;
  scorePercent: number;
  estimatedOfflineCrackTime: string;
  isPassphraseLike: boolean;
  warnings: string[];
  recommendations: string[];
}

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password123',
  '123456',
  '12345678',
  '123456789',
  'qwerty',
  'qwerty123',
  'admin',
  'admin123',
  'welcome1',
  'welcome123',
  'letmein',
  'changeme',
  'p@ssword',
  'p@ssw0rd',
  'iloveyou',
  'root',
  'toor',
  'guest',
]);

const KEYBOARD_WALK_PATTERNS = ['qwerty', 'asdfgh', 'zxcvbn', '12345', 'abcdef', '09876'];

function estimateOfflineCrackTime(effectiveBits: number): string {
  if (effectiveBits <= 0) return 'N/A';
  // Assumes an offline high-speed GPU cracking cluster (~10^10 guesses/sec for fast hashes)
  const guesses = Math.pow(2, Math.max(0, effectiveBits - 1));
  const seconds = guesses / 1e10;

  if (seconds < 1) return 'Instant (< 1 second)';
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} seconds`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
  if (seconds < 86400 * 365) return `${Math.round(seconds / 86400)} days`;
  const years = seconds / (86400 * 365);
  if (years < 1000) return `${Math.round(years)} years`;
  if (years < 1_000_000) return `${Math.round(years / 1000)} thousand years`;
  if (years < 1_000_000_000) return `${Math.round(years / 1_000_000)} million years`;
  return 'Centuries+ (Computationally infeasible)';
}

/**
 * Pure local educational password evaluator inspired by NIST SP 800-63B guidance.
 * Never persists, logs, or transmits the evaluated string.
 */
export function analyzePasswordEducation(rawInput: string): PasswordAnalysisResult {
  const input = rawInput || '';
  const length = input.length;

  if (length === 0) {
    return {
      length: 0,
      hasLower: false,
      hasUpper: false,
      hasDigits: false,
      hasSymbols: false,
      hasSpaces: false,
      poolSize: 0,
      rawEntropyBits: 0,
      effectiveEntropyBits: 0,
      tier: 'Empty',
      scorePercent: 0,
      estimatedOfflineCrackTime: 'N/A',
      isPassphraseLike: false,
      warnings: [],
      recommendations: [
        'Aim for at least 12-16 characters; NIST SP 800-63B prioritizes length over complex symbol substitution.',
        'Consider a 4-word random Diceware passphrase (e.g., 4 unrelated words) stored in a password manager.',
      ],
    };
  }

  const hasLower = /[a-z]/.test(input);
  const hasUpper = /[A-Z]/.test(input);
  const hasDigits = /[0-9]/.test(input);
  const hasSpaces = /\s/.test(input);
  const hasSymbols = /[^a-zA-Z0-9\s]/.test(input);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigits) poolSize += 10;
  if (hasSymbols) poolSize += 32;
  if (hasSpaces) poolSize += 1;

  const rawEntropyBits = poolSize > 0 ? Math.round(length * Math.log2(poolSize) * 10) / 10 : 0;

  let penaltyBits = 0;
  const warnings: string[] = [];
  const recommendations: string[] = [];
  const lower = input.toLowerCase().trim();

  if (COMMON_WEAK_PASSWORDS.has(lower)) {
    penaltyBits += 42;
    warnings.push('Matches a top breached or default credential found in automated wordlists.');
  }

  // Repeated characters (e.g. "aaaa", "1111")
  if (/(.)\1{2,}/.test(input)) {
    penaltyBits += 14;
    warnings.push('Contains 3+ repeated consecutive characters, reducing true unpredictability.');
  }

  // Sequential or keyboard walk patterns
  const hasKeyboardWalk = KEYBOARD_WALK_PATTERNS.some((pat) => lower.includes(pat));
  if (hasKeyboardWalk) {
    penaltyBits += 16;
    warnings.push('Contains predictable keyboard or alphanumeric sequences (e.g., qwerty, 12345).');
  }

  // Detect simple year suffix (e.g., Password2026!)
  if (/(19\d\d|20[0-3]\d)/.test(input)) {
    penaltyBits += 8;
    warnings.push('Includes a 4-digit year pattern, which cracking rules test early.');
  }

  // Unique character ratio check
  const uniqueChars = new Set(input.split('')).size;
  if (length >= 6 && uniqueChars <= Math.max(2, Math.floor(length * 0.35))) {
    penaltyBits += 16;
    warnings.push('Low unique character diversity creates very low search space.');
  }

  // Length penalty under NIST minimum guidelines
  if (length < 8) {
    penaltyBits += 20;
    warnings.push('Shorter than 8 characters, making brute-force attacks trivial regardless of symbols.');
  }

  const allSegments = input.trim().split(/[\s\-_.]+/).filter((w) => w.length >= 2);
  const alphaWords = allSegments.filter((w) => /[a-zA-Z]{3,}/.test(w));
  const isPassphraseLike =
    allSegments.length >= 4 && alphaWords.length >= 3 && length >= 16 && uniqueChars >= 10;

  const effectiveEntropyBits = Math.max(
    4,
    Math.round(Math.max(4, rawEntropyBits - penaltyBits) * 10) / 10
  );

  let tier: PasswordStrengthTier;
  if (COMMON_WEAK_PASSWORDS.has(lower) || effectiveEntropyBits < 28) {
    tier = 'Very Weak';
  } else if (effectiveEntropyBits < 45) {
    tier = 'Weak';
  } else if (effectiveEntropyBits < 64) {
    tier = 'Fair';
  } else if (effectiveEntropyBits < 85) {
    tier = 'Strong';
  } else {
    tier = 'Very Strong';
  }

  if (length < 12) {
    recommendations.push('Increase length to at least 14+ characters (length multiplies crack resistance faster than substitutions).');
  }
  if (!hasUpper || !hasLower) {
    recommendations.push('Mix uppercase and lowercase characters unless using a 4+ word random passphrase.');
  }
  if (!hasDigits && !hasSymbols && !isPassphraseLike) {
    recommendations.push('Include unexpected symbols or expand into a multi-word passphrase.');
  }
  if (warnings.length === 0 && effectiveEntropyBits >= 64) {
    recommendations.push('Never reuse this credential across multiple portals; enable Phishing-Resistant MFA (FIDO2/Authenticator) on admin accounts.');
  } else {
    recommendations.push('Avoid predictable patterns like Season+Year (e.g., Winter2026!) or L33t substitutions (e.g., P@ssw0rd).');
  }

  const scorePercent = Math.min(100, Math.round((effectiveEntropyBits / 100) * 100));

  return {
    length,
    hasLower,
    hasUpper,
    hasDigits,
    hasSymbols,
    hasSpaces,
    poolSize,
    rawEntropyBits,
    effectiveEntropyBits,
    tier,
    scorePercent,
    estimatedOfflineCrackTime: estimateOfflineCrackTime(effectiveEntropyBits),
    isPassphraseLike,
    warnings,
    recommendations,
  };
}

export type ChecklistStepStatus = 'pending' | 'pass' | 'fail';

export interface NetworkChecklistStep {
  id: string;
  osiLayer: string;
  title: string;
  checkQuestion: string;
  commandWindows: string;
  commandLinux: string;
  failDiagnosis: string;
  fixSummary: string;
  relatedIssueSlug: string;
  relatedIssueLabel: string;
}

export const NETWORK_CHECKLIST_STEPS: NetworkChecklistStep[] = [
  {
    id: 'l1-physical',
    osiLayer: 'Layer 1 · Physical / WiFi Radio',
    title: 'Physical Link, Cable, or WiFi Association',
    checkQuestion: 'Does the NIC show an active link light / WiFi SSID connection at full negotiated speed?',
    commandWindows: 'Get-NetAdapter | Select Name, Status, LinkSpeed',
    commandLinux: 'ip link show && ethtool eth0 | grep -E "Speed|Link"',
    failDiagnosis: 'Layer 1 physical disconnection, damaged Cat6 patch cord, disabled RF radio, or PoE/switch port shutdown.',
    fixSummary: 'Reseat patch cord or swap switch port, check Airplane Mode/WiFi toggle, or inspect switch interface err-disable status.',
    relatedIssueSlug: 'gigabit-ethernet-link-negotiating-at-100-mbps-instead-of-1000-mbps',
    relatedIssueLabel: 'Fix Ethernet Link Speed / Layer 1',
  },
  {
    id: 'l2-dhcp-ip',
    osiLayer: 'Layer 2/3 · Local IP & DHCP Lease',
    title: 'Valid IPv4 Address (Not 169.254.x.x APIPA)',
    checkQuestion: 'Did the device receive a valid subnet IP and subnet mask instead of 169.254.x.x?',
    commandWindows: 'ipconfig /all | findstr /i "IPv4 Subnet Lease"',
    commandLinux: 'ip -4 addr show && journalctl -u NetworkManager -n 20',
    failDiagnosis: 'DHCP DORA failure, VLAN trunk mismatch, exhausted DHCP scope, or duplicate IP conflict.',
    fixSummary: 'Renew DHCP lease (ipconfig /release && ipconfig /renew), inspect switch port VLAN assignment, and verify DHCP relay helper.',
    relatedIssueSlug: 'ethernet-shows-unidentified-network-with-169-254-x-x-apipa-ip',
    relatedIssueLabel: 'Fix 169.254.x.x APIPA IP Lease',
  },
  {
    id: 'l3-gateway',
    osiLayer: 'Layer 3 · Local Subnet & Default Gateway',
    title: 'Default Gateway & Loopback Reachability',
    checkQuestion: 'Can you ping 127.0.0.1 and your Default Gateway IP without packet loss?',
    commandWindows: 'ping 127.0.0.1 -n 2 && ping <GATEWAY_IP> -n 4',
    commandLinux: 'ip route show default && ping -c 4 $(ip route | awk "/default/ {print $3}")',
    failDiagnosis: 'Local TCP/IP stack corruption, missing/conflicting default gateway route (e.g., dual NIC or split VPN), or ARP spoofing/isolation.',
    fixSummary: 'Reset local TCP/IP stack (netsh int ip reset), verify route table metrics, and confirm gateway switch interface is up.',
    relatedIssueSlug: 'default-gateway-missing-after-connecting-split-vpn-or-dual-nics',
    relatedIssueLabel: 'Fix Missing Default Gateway',
  },
  {
    id: 'l3-wan-ip',
    osiLayer: 'Layer 3 · External / WAN IP Routing',
    title: 'External IP Reachability Bypassing DNS',
    checkQuestion: 'Can you reach a raw external IP (e.g., 1.1.1.1) even if domain names fail?',
    commandWindows: 'ping 1.1.1.1 -n 4 && tracert -d 1.1.1.1',
    commandLinux: 'ping -c 4 1.1.1.1 && traceroute -n 1.1.1.1',
    failDiagnosis: 'Upstream ISP outage, NAT pool exhaustion, firewall WAN drop, or missing inter-VLAN default route.',
    fixSummary: 'Inspect traceroute last responsive hop, verify router NAT translation table, and check ISP circuit status.',
    relatedIssueSlug: 'high-latency-and-packet-loss-beyond-local-default-gateway',
    relatedIssueLabel: 'Fix Packet Loss Beyond Gateway',
  },
  {
    id: 'l7-dns',
    osiLayer: 'Layer 7 · DNS Name Resolution',
    title: 'Hostname-to-IP Resolution (nslookup / dig)',
    checkQuestion: 'Does nslookup / Resolve-DnsName translate hostnames into IP addresses cleanly?',
    commandWindows: 'Resolve-DnsName microsoft.com -Server 1.1.1.1',
    commandLinux: 'dig +short microsoft.com && cat /etc/resolv.conf',
    failDiagnosis: 'Broken internal DNS forwarder, stale client DNS cache, split-DNS VPN leak, or UDP/TCP port 53 blocked.',
    fixSummary: 'Flush client DNS cache (ipconfig /flushdns), test direct resolver query, and restore healthy forwarders without bypassing internal AD DNS.',
    relatedIssueSlug: 'dns-probe-finished-nxdomain-on-valid-external-websites',
    relatedIssueLabel: 'Fix DNS_PROBE_FINISHED_NXDOMAIN',
  },
  {
    id: 'l4-port',
    osiLayer: 'Layer 4 · TCP/UDP Port & Firewall',
    title: 'Target Application Port & MTU Path Health',
    checkQuestion: 'Does TCP port 443 / 3389 / 445 connect without firewall reset or MTU fragmentation?',
    commandWindows: 'Test-NetConnection portal.office.com -Port 443',
    commandLinux: 'nc -zv -w 4 portal.office.com 443 && ss -tulnp',
    failDiagnosis: 'Host firewall, perimeter ACL, asymmetric routing drop, or VPN MTU blackhole dropping large TLS packets.',
    fixSummary: 'Verify firewall allow rules for destination TCP/UDP ports and test MTU path size (ping -f -l 1472).',
    relatedIssueSlug: 'mtu-blackhole-websites-load-partially-or-tls-handshake-stalls',
    relatedIssueLabel: 'Fix MTU Blackhole & Port Blocks',
  },
  {
    id: 'l6-tls-proxy',
    osiLayer: 'Layer 6/7 · TLS Clock, Proxy & App Layer',
    title: 'System Clock Sync, Certificate Trust & Proxy Check',
    checkQuestion: 'Are system time/timezone, TLS certificates, and OS proxy settings accurate?',
    commandWindows: 'netsh winhttp show proxy && w32tm /query /status',
    commandLinux: 'timedatectl status && curl -I https://example.com',
    failDiagnosis: 'System clock skew breaking TLS/Kerberos validation, orphaned PAC/proxy config, or untrusted corporate inspection root CA.',
    fixSummary: 'Resync NTP time (w32tm /resync), clear stale WinHTTP proxy rules, and install trusted enterprise root certificates.',
    relatedIssueSlug: 'windows-time-out-of-sync-causing-ssl-and-login-failures',
    relatedIssueLabel: 'Fix Time Skew & Proxy/SSL Failures',
  },
];

export interface NetworkDiagnosisSummary {
  completedCount: number;
  passedCount: number;
  failedCount: number;
  lowestFailedStep: NetworkChecklistStep | null;
  statusMessage: string;
}

export function diagnoseNetworkChecklist(
  statuses: Record<string, ChecklistStepStatus>
): NetworkDiagnosisSummary {
  let passedCount = 0;
  let failedCount = 0;
  let lowestFailedStep: NetworkChecklistStep | null = null;

  for (const step of NETWORK_CHECKLIST_STEPS) {
    const st = statuses[step.id] || 'pending';
    if (st === 'pass') passedCount += 1;
    if (st === 'fail') {
      failedCount += 1;
      if (!lowestFailedStep) {
        lowestFailedStep = step;
      }
    }
  }

  const completedCount = passedCount + failedCount;

  if (lowestFailedStep) {
    return {
      completedCount,
      passedCount,
      failedCount,
      lowestFailedStep,
      statusMessage: `Stop and fix ${lowestFailedStep.osiLayer} first: bottom-up OSI isolation prevents chasing higher-layer symptoms caused by lower-layer failures.`,
    };
  }

  if (passedCount === NETWORK_CHECKLIST_STEPS.length) {
    return {
      completedCount,
      passedCount,
      failedCount,
      lowestFailedStep: null,
      statusMessage:
        'All 7 network layers verified healthy. Any remaining issue is isolated to remote SaaS outage, user credentials, or application permissions.',
    };
  }

  return {
    completedCount,
    passedCount,
    failedCount,
    lowestFailedStep: null,
    statusMessage:
      'Mark each layer Pass or Fail in order from Layer 1 up to pinpoint the root cause automatically.',
  };
}

export interface DnsSimulationScenario {
  id: string;
  title: string;
  queryExample: string;
  recordType: 'A' | 'CNAME' | 'MX' | 'SRV' | 'TXT';
  outcomeBadge: string;
  outcomeHealthy: boolean;
  summary: string;
  hops: {
    hopName: string;
    role: string;
    status: 'ok' | 'warn' | 'fail';
    detail: string;
  }[];
  diagnosticCommand: string;
  fixNote: string;
}

export const DNS_RESOLUTION_SCENARIOS: DnsSimulationScenario[] = [
  {
    id: 'healthy-recursive',
    title: 'Healthy Recursive DNS Lookup (Standard A Record)',
    queryExample: 'portal.example.com',
    recordType: 'A',
    outcomeBadge: 'NOERROR · 93.184.216.34 (TTL 300s)',
    outcomeHealthy: true,
    summary: 'Shows how a client stub resolver, recursive DNS server, root/TLD servers, and authoritative nameserver resolve a domain when nothing is cached.',
    hops: [
      {
        hopName: '1. Client Stub Cache',
        role: 'OS DNS Client Service',
        status: 'ok',
        detail: 'Checks hosts file and local DNS cache -> cache miss, forwards query to configured DNS 192.168.10.2.',
      },
      {
        hopName: '2. Recursive Resolver',
        role: 'Internal DNS / 1.1.1.1',
        status: 'ok',
        detail: 'Cache miss on recursive server; initiates iterative resolution starting at Root (.) hints.',
      },
      {
        hopName: '3. Root & .com TLD NS',
        role: 'IANA / Verisign Referral',
        status: 'ok',
        detail: 'Root refers to .com TLD servers, which reply with authoritative NS records for example.com.',
      },
      {
        hopName: '4. Authoritative NS',
        role: 'ns1.example.com',
        status: 'ok',
        detail: 'Returns A record 93.184.216.34 with TTL 300s; recursive resolver caches and replies to client.',
      },
    ],
    diagnosticCommand: 'Resolve-DnsName portal.example.com -Type A',
    fixNote: 'Baseline healthy lookup: total resolution typically completes in 10-40ms uncached and <1ms cached.',
  },
  {
    id: 'nxdomain-client',
    title: 'DNS_PROBE_FINISHED_NXDOMAIN (Missing Record / Wrong Suffix)',
    queryExample: 'intranet-app.corp.local',
    recordType: 'A',
    outcomeBadge: 'NXDOMAIN (Non-Existent Domain)',
    outcomeHealthy: false,
    summary: 'Authoritative DNS server confirms the queried hostname does not exist in that zone—often caused by client using public DNS 8.8.8.8 instead of AD DNS.',
    hops: [
      {
        hopName: '1. Client Stub Cache',
        role: 'Workstation Adapter',
        status: 'warn',
        detail: 'Adapter was manually overridden to public DNS 8.8.8.8 instead of internal Domain Controller DNS.',
      },
      {
        hopName: '2. Public Recursive Resolver',
        role: '8.8.8.8 (External)',
        status: 'ok',
        detail: 'Queries public internet root servers because 8.8.8.8 has no visibility into private corp.local zone.',
      },
      {
        hopName: '3. Root DNS Server',
        role: 'Public Root Zone',
        status: 'fail',
        detail: 'Returns NXDOMAIN immediately because .local is not a delegated public top-level domain.',
      },
      {
        hopName: '4. Workstation Browser',
        role: 'ERR_NAME_NOT_RESOLVED',
        status: 'fail',
        detail: 'Caches negative NXDOMAIN response; intranet fails to load even though internet websites work.',
      },
    ],
    diagnosticCommand: 'ipconfig /all && nslookup intranet-app.corp.local 10.0.10.10',
    fixNote: 'Remove hardcoded public DNS from domain-joined NICs, point to internal AD DNS resolvers, and run ipconfig /flushdns.',
  },
  {
    id: 'servfail-forwarder',
    title: 'SERVFAIL / Upstream Forwarder or DNSSEC Failure',
    queryExample: 'vendor-api.partner.org',
    recordType: 'A',
    outcomeBadge: 'SERVFAIL (Server Failure)',
    outcomeHealthy: false,
    summary: 'Internal DNS server fails to obtain or validate an answer from upstream forwarders due to firewall port 53 drops or broken DNSSEC signatures.',
    hops: [
      {
        hopName: '1. Client Stub Cache',
        role: 'OS Resolver',
        status: 'ok',
        detail: 'Sends recursive query properly to internal DNS server 10.10.1.10.',
      },
      {
        hopName: '2. Internal DNS Server',
        role: 'Windows/BIND Forwarder',
        status: 'warn',
        detail: 'Forwards query upstream; waits for response over UDP/TCP port 53.',
      },
      {
        hopName: '3. Upstream / Firewall',
        role: 'Edge Firewall / ISP',
        status: 'fail',
        detail: 'EDNS0 UDP packet >512 bytes or TCP fallback on port 53 is dropped, or DNSSEC DS signature mismatch fails validation.',
      },
      {
        hopName: '4. Client Outcome',
        role: 'SERVFAIL Returned',
        status: 'fail',
        detail: 'Internal DNS returns SERVFAIL after timeout—every domain outside local zone stalls.',
      },
    ],
    diagnosticCommand: 'dig +dnssec vendor-api.partner.org @10.10.1.10',
    fixNote: 'Ensure firewall permits both UDP and TCP port 53 from DNS servers outbound, verify forwarder health, and check system time for DNSSEC.',
  },
  {
    id: 'stale-ttl-migration',
    title: 'Stale DNS Cache After Server IP Migration (High TTL Trap)',
    queryExample: 'webapp.company.com',
    recordType: 'A',
    outcomeBadge: 'Cached Old IP (TTL 86400s)',
    outcomeHealthy: false,
    summary: 'Traffic still hits the retired server IP for up to 24 hours because the previous A record carried an 86400s (24h) TTL before cutover.',
    hops: [
      {
        hopName: '1. Workstation Cache',
        role: 'Client + Browser Cache',
        status: 'warn',
        detail: 'Browser & OS hold cached A record pointing to old IP 203.0.113.10 until remaining TTL expires.',
      },
      {
        hopName: '2. ISP Recursive Cache',
        role: 'External Resolver',
        status: 'warn',
        detail: 'Does not re-query authoritative NS until original 86400s TTL counts down to zero.',
      },
      {
        hopName: '3. Authoritative NS',
        role: 'Updated to 203.0.113.50',
        status: 'ok',
        detail: 'Authoritative zone already holds new IP, proving propagation delay is purely cached TTL expiration.',
      },
      {
        hopName: '4. Recommended Prevention',
        role: 'Pre-Cutover TTL Drop',
        status: 'ok',
        detail: 'Always lower TTL to 60-300 seconds 48 hours before any planned DNS IP cutover.',
      },
    ],
    diagnosticCommand: 'dig +noall +answer +ttlid webapp.company.com @ns1.company.com',
    fixNote: 'Compare authoritative NS response against local resolver TTL; flush client cache (ipconfig /flushdns) and lower TTL ahead of migrations.',
  },
  {
    id: 'ad-srv-lookup',
    title: 'Active Directory Domain Join SRV Record Discovery',
    queryExample: '_ldap._tcp.dc._msdcs.corp.example',
    recordType: 'SRV',
    outcomeBadge: 'SRV · dc01.corp.example:389',
    outcomeHealthy: true,
    summary: 'Demonstrates why Active Directory relies on DNS SRV records so workstations locate Domain Controllers for logins and Group Policy.',
    hops: [
      {
        hopName: '1. Domain-Joined PC',
        role: 'Netlogon Service',
        status: 'ok',
        detail: 'Requests _ldap._tcp.dc._msdcs.corp.example SRV record during domain join or sign-in.',
      },
      {
        hopName: '2. AD-Integrated DNS',
        role: 'Domain Controller DNS',
        status: 'ok',
        detail: 'Responds with priority/weight/port 389 and target hostname dc01.corp.example.',
      },
      {
        hopName: '3. A/AAAA Follow-Up',
        role: 'DC Host Resolution',
        status: 'ok',
        detail: 'Resolves dc01.corp.example to internal DC IP 10.0.10.10.',
      },
      {
        hopName: '4. Kerberos & GPO Ready',
        role: 'TCP 88 / 389 / 445',
        status: 'ok',
        detail: 'Client establishes Kerberos TGT and downloads Group Policy Objects from SysVol.',
      },
    ],
    diagnosticCommand: 'Resolve-DnsName -Name _ldap._tcp.dc._msdcs.corp.example -Type SRV',
    fixNote: 'If AD SRV records are missing, restart Netlogon service on Domain Controllers (nltest /dsregdns) and verify dynamic secure DNS updates.',
  },
];
