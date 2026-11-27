import { DifficultyLevel, IssueCommand, ITCategory, ITIssue } from '../types';

export interface CompactIssueSeed {
  id: string;
  title: string;
  category: ITCategory;
  errorCode?: string;
  desc: string;
  symptoms: string[];
  causes: string[];
  steps: string[];
  cmds: [IssueCommand['shell'], string, string?][];
  warn?: string;
  expected: string;
  prevent: string[];
  diff: DifficultyLevel;
  time: string;
  tags: string[];
}

export function slugifyTitle(title: string, id: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || id.toLowerCase();
}

function getDomainSecondarySymptom(s: CompactIssueSeed): string {
  const cat = s.category.toLowerCase();
  const cmdHint = s.cmds[0]?.[1]?.split('\n')[0]?.trim();
  const topic = s.tags[0] || s.title;
  const codeHint = s.errorCode ? ` alongside code ${s.errorCode}` : '';

  if (cat.includes('dns') || cat.includes('dhcp')) {
    return `Name resolution or IP lease telemetry fails during ${cmdHint || 'network diagnostics'} for ${topic}${codeHint}, leaving affected endpoints unable to reach target hostnames cleanly.`;
  }
  if (cat.includes('network') || cat.includes('wifi') || cat.includes('vpn')) {
    return `Traffic path inspection (${cmdHint || 'link & socket diagnostics'}) reveals packet drops, degraded throughput, or unreachable remote segments tied to ${topic}${codeHint}.`;
  }
  if (cat.includes('active directory') || cat.includes('group policy') || cat.includes('login')) {
    return `Directory authentication logs or ${cmdHint || 'account policy telemetry'} report failures matching "${s.title}"${codeHint}.`;
  }
  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    return `Mail-flow headers, Modern Authentication tokens, or ${cmdHint || 'mailbox sync diagnostics'} show errors linked to ${topic}${codeHint}.`;
  }
  if (cat.includes('linux')) {
    return `Systemd unit status or kernel/daemon log output (${cmdHint || 'journalctl'}) flags a non-zero exit state or resource exhaustion for ${topic}${codeHint}.`;
  }
  if (cat.includes('azure') || cat.includes('cloud')) {
    return `Cloud resource diagnostics or ${cmdHint || 'effective route and permission checks'} show blocked control-plane or data-plane operations for ${topic}${codeHint}.`;
  }
  if (cat.includes('server') || cat.includes('storage') || cat.includes('backup') || cat.includes('virtualization')) {
    return `Host event logs or ${cmdHint || 'storage and hypervisor counters'} confirm degraded jobs, snapshot stalls, or service faults on "${s.title}"${codeHint}.`;
  }
  if (cat.includes('printer') || cat.includes('hardware')) {
    return `Device status checks or ${cmdHint || 'subsystem diagnostics'} indicate hardware, driver queue, or physical link instability for ${topic}${codeHint}.`;
  }
  if (cat.includes('cybersecurity') || cat.includes('antivirus') || cat.includes('firewall')) {
    return `Security policy telemetry or ${cmdHint || 'endpoint inspection logs'} flag blocked or quarantined activity related to "${s.title}"${codeHint}.`;
  }
  return `Diagnostic inspection via ${cmdHint || 'built-in system logs'} confirms abnormal ${s.category} state tied to "${s.title}"${codeHint}.`;
}

function getDomainSecondaryCause(s: CompactIssueSeed): string {
  const cat = s.category.toLowerCase();
  const primaryCause = (s.causes[0] || s.desc).replace(/\.$/, '');
  const topicTag = s.tags[0] || s.category;

  if (cat.includes('linux')) {
    return `Stale unit lockfiles, incorrect filesystem/SELinux contexts, or service limits interacting with ${topicTag} (${primaryCause}).`;
  }
  if (cat.includes('active directory') || cat.includes('group policy')) {
    return `Cached Kerberos tickets, replication lag between Domain Controllers, or GPO security-filtering scope affecting ${topicTag}.`;
  }
  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    return `Expired OAuth/PRT refresh tokens, DNS record propagation lag, or corrupted local client cache tied to ${topicTag}.`;
  }
  if (cat.includes('dns') || cat.includes('dhcp') || cat.includes('network') || cat.includes('wifi') || cat.includes('vpn')) {
    return `Asymmetric routing, stale ARP/DNS cache entries, or mismatched interface MTU/firewall rules impacting ${topicTag}.`;
  }
  if (cat.includes('azure') || cat.includes('cloud')) {
    return `Outdated IAM/RBAC data-plane assignments, NSG priority overrides, or private DNS resolution mismatch for ${topicTag}.`;
  }
  if (cat.includes('server') || cat.includes('storage') || cat.includes('backup') || cat.includes('virtualization')) {
    return `Wedged subsystem writers, queued I/O contention, or unapplied driver/firmware alignment affecting ${topicTag}.`;
  }
  if (cat.includes('printer') || cat.includes('hardware') || cat.includes('remote desktop')) {
    return `Corrupted device driver state, hung background spooler/session handles, or power-management sleep transitions on ${topicTag}.`;
  }
  return `Cached service state, permission mismatch, or conflicting background utility affecting ${topicTag} alongside ${primaryCause}.`;
}

function getDomainExtraPrevention(s: CompactIssueSeed): string {
  const cat = s.category.toLowerCase();
  const cmdHint = s.cmds[0]?.[1]?.split('\n')[0]?.trim();
  if (cat.includes('linux')) {
    return `Validate configuration syntax cleanly and snapshot or back up modified /etc config files before restarting production daemons.`;
  }
  if (cat.includes('active directory') || cat.includes('group policy')) {
    return `Test policy and directory changes on a pilot OU first and monitor replication/event logs after rollout.`;
  }
  if (cat.includes('microsoft 365') || cat.includes('outlook') || cat.includes('email')) {
    return `Audit tenant health advisories, token lifetimes, and DNS authentication records (SPF/DKIM/DMARC) quarterly.`;
  }
  if (cat.includes('dns') || cat.includes('dhcp') || cat.includes('network') || cat.includes('wifi') || cat.includes('vpn')) {
    return `Standardize interface DNS/MTU baselines and document subnet/port exceptions in change management records.`;
  }
  if (cat.includes('azure') || cat.includes('cloud')) {
    return `Track secret expirations, route-table overrides, and RBAC assignments via automated Infrastructure-as-Code templates.`;
  }
  return `Baseline healthy telemetry with ${cmdHint || 'standard diagnostic checks'} after maintenance windows so future regressions surface quickly.`;
}

export function expandIssues(seeds: CompactIssueSeed[]): ITIssue[] {
  return seeds.map((s) => {
    const symptoms =
      s.symptoms.length >= 2
        ? s.symptoms
        : [...s.symptoms, getDomainSecondarySymptom(s)];

    const possibleCauses =
      s.causes.length >= 2
        ? s.causes
        : [...s.causes, getDomainSecondaryCause(s)];

    const primaryCmd = s.cmds[0];
    const solutionSteps = [...s.steps];
    if (solutionSteps.length === 1) {
      solutionSteps.unshift(
        primaryCmd
          ? `Capture baseline telemetry in ${primaryCmd[0]} using \`${primaryCmd[1]}\` (${primaryCmd[2] || 'inspect live state'}) before modifying settings.`
          : `Inspect relevant ${s.category} logs and confirm exact scope for "${s.title}" before applying remediation.`
      );
    }
    if (solutionSteps.length === 2) {
      solutionSteps.push(
        `Validate the fix by re-running the diagnostic check and confirming: ${s.expected.replace(/\.$/, '')}.`
      );
    }

    const preventionTips =
      s.prevent.length >= 2
        ? s.prevent
        : [...s.prevent, getDomainExtraPrevention(s)];

    return {
      id: s.id,
      slug: slugifyTitle(s.title, s.id),
      title: s.title,
      category: s.category,
      errorCode: s.errorCode,
      shortDescription: s.desc,
      symptoms,
      possibleCauses,
      solutionSteps,
      commands: s.cmds.map(([shell, command, note]) => ({ shell, command, note })),
      safetyWarning: s.warn,
      expectedResult: s.expected,
      preventionTips,
      difficulty: s.diff,
      estimatedTime: s.time,
      keywords: s.tags,
    };
  });
}
