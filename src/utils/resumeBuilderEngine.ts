export interface ResumeExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string;
}

export interface ResumeProjectItem {
  id: string;
  title: string;
  stack: string;
  summary: string;
}

export interface ResumeEducationItem {
  id: string;
  credential: string;
  institution: string;
  year: string;
}

export interface ResumeDraft {
  templateId: string;
  fullName: string;
  targetRole: string;
  location: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  summary: string;
  skills: {
    operatingSystems: string;
    networking: string;
    identityAndCloud: string;
    toolsAndTicketing: string;
  };
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  education: ResumeEducationItem[];
  certifications: string[];
}

export interface ResumeRoleTemplate {
  id: string;
  label: string;
  description: string;
  draft: ResumeDraft;
}

export const RESUME_STORAGE_KEY = 'itsupport_resume_draft_v1';

export const CERTIFICATIONS_QUICK_LIST: string[] = [
  'CompTIA A+ (Core 1 & Core 2)',
  'CompTIA Network+ (N10-009)',
  'CompTIA Security+ (SY0-701)',
  'Microsoft Certified: M365 Fundamentals (MS-900)',
  'Microsoft Certified: Endpoint Administrator (MD-102)',
  'Microsoft Certified: Azure Fundamentals (AZ-900)',
  'ITIL 4 Foundation',
  'Google IT Support Professional Certificate',
  'Cisco CCNA (200-301)',
];

export const IT_RESUME_ACTION_BULLETS: Array<{ category: string; text: string }> = [
  {
    category: 'Helpdesk & SLA',
    text: 'Resolved L1/L2 Windows 10/11, Microsoft 365, and network tickets within SLA while documenting reproducible Symptom -> Root Cause -> Verification notes.',
  },
  {
    category: 'Active Directory',
    text: 'Investigated recurring Active Directory lockouts using Security Event ID 4740 on the PDC Emulator, cleared cached credentials, and processed secure out-of-band password resets.',
  },
  {
    category: 'Networking & DNS',
    text: 'Isolated LAN/WiFi outages using ipconfig, ping, nslookup, and tracert—distinguishing APIPA 169.254.x.x DHCP failures from DNS resolver and VPN MTU issues.',
  },
  {
    category: 'Windows & Updates',
    text: 'Remediated failing Windows cumulative updates and corrupted system binaries using DISM /RestoreHealth, SFC /scannow, and clean SoftwareDistribution resets.',
  },
  {
    category: 'Microsoft 365',
    text: 'Troubleshot Outlook profile hangs via Safe Mode and COM add-in isolation, managed Entra ID MFA resets, and verified Exchange Online mail flow.',
  },
  {
    category: 'Printers & Hardware',
    text: 'Restored stalled network printers by clearing local Print Spooler queues, configuring Standard TCP/IP Port 9100, and resolving docking/thermal hardware issues.',
  },
];

export const RESUME_ROLE_TEMPLATES: ResumeRoleTemplate[] = [
  {
    id: 'helpdesk-engineer',
    label: 'L1 Helpdesk Engineer',
    description: 'Ideal for entry-level L1 Helpdesk, Service Desk Analyst, and Technical Support applicants.',
    draft: {
      templateId: 'helpdesk-engineer',
      fullName: 'Jordan Alex Rivera',
      targetRole: 'IT Helpdesk Support Engineer (L1/L2)',
      location: 'Austin, TX (Open to Hybrid / Remote)',
      email: 'jordan.rivera@example.com',
      phone: '+1 (555) 234-8910',
      linkedinUrl: 'linkedin.com/in/jordan-rivera-it',
      summary:
        'Customer-focused IT Support Engineer skilled in diagnosing Windows 10/11 endpoints, TCP/IP networking, Active Directory user administration, and Microsoft 365 connectivity issues. Strong record of clear ticket documentation, security-first identity verification, and rapid L1 triage.',
      skills: {
        operatingSystems: 'Windows 10/11, macOS, Ubuntu Linux basics, UEFI/BIOS, BitLocker',
        networking: 'TCP/IP, IPv4 CIDR Subnetting, DNS, DHCP DORA, WiFi, VPN MTU, ping/nslookup/tracert',
        identityAndCloud: 'Active Directory (ADUC), Group Policy (gpupdate/gpresult), Microsoft 365, Entra ID MFA',
        toolsAndTicketing: 'ServiceNow / Jira Service Management, PowerShell, CMD, Remote Desktop (RDP), Print Spooler',
      },
      experience: [
        {
          id: 'exp-1',
          role: 'IT Support Specialist / Service Desk Technician',
          company: 'Metro Workforce Solutions',
          period: '2024 – Present',
          bullets:
            '• Triaged and resolved 35+ daily L1/L2 incidents covering Windows 11, Outlook M365, VPN connectivity, and network printers.\n• Traced repeating Active Directory account lockouts via Event ID 4740 and enforced out-of-band MFA checks before password resets.\n• Reduced repeat printer tickets by standardizing TCP/IP Port 9100 configurations and clearing stuck spooler queues cleanly.',
        },
        {
          id: 'exp-2',
          role: 'Technical Customer Operations Associate',
          company: 'BrightPath Retail Systems',
          period: '2022 – 2024',
          bullets:
            '• Supported point-of-sale terminals, WiFi scanners, and receipt printers across 12 branch locations.\n• Escalated verified WAN outages with clean diagnostic captures (gateway ping, DNS tests, hardware checks).',
        },
      ],
      projects: [
        {
          id: 'proj-1',
          title: 'Active Directory & DNS Home Lab Environment',
          stack: 'Windows Server 2022 · Windows 11 · AD DS · Group Policy',
          summary:
            'Built an isolated multi-VM Windows domain lab to configure OUs, AGDLP security groups, internal DNS SRV records, SMB/NTFS shared folders, and Group Policy drive mappings.',
        },
        {
          id: 'proj-2',
          title: 'Workplace Helpdesk Triage & CLI Troubleshooting Portfolio',
          stack: 'PowerShell · CMD · DISM/SFC · Networking Tools',
          summary:
            'Documented standardized remediation runbooks for APIPA 169.254.x.x DHCP leases, Windows Update 0x800f081f servicing repairs, and VPN MTU fragmentation blackholes.',
        },
      ],
      education: [
        {
          id: 'edu-1',
          credential: 'B.S. in Information Technology (or Associate Degree in Computer Systems)',
          institution: 'State Technical Institute',
          year: '2022',
        },
      ],
      certifications: [
        'CompTIA A+ (Core 1 & Core 2)',
        'ITIL 4 Foundation',
        'Microsoft Certified: M365 Fundamentals (MS-900)',
      ],
    },
  },
  {
    id: 'it-support-beginner',
    label: 'Career Switcher / Beginner',
    description: 'Highlights transferable customer service, home labs, and foundational IT skills without prior IT job titles.',
    draft: {
      templateId: 'it-support-beginner',
      fullName: 'Samira Patel',
      targetRole: 'Entry-Level IT Support Technician',
      location: 'Chicago, IL',
      email: 'samira.patel@example.com',
      phone: '+1 (555) 480-1122',
      linkedinUrl: 'linkedin.com/in/samira-patel-itsupport',
      summary:
        'Dedicated entry-level IT Support candidate combining 4 years of high-volume customer problem solving with hands-on home lab experience in Windows 11 troubleshooting, TCP/IP networking, Active Directory basics, and hardware diagnostics.',
      skills: {
        operatingSystems: 'Windows 10/11, Task Manager, DISM & SFC, UEFI Boot Recovery basics',
        networking: 'IPv4 Addressing, Subnetting basics, DNS lookups, DHCP leases, WiFi diagnostics',
        identityAndCloud: 'Active Directory Users & Computers, Microsoft 365 & MFA basics',
        toolsAndTicketing: 'CMD & PowerShell CLI, Ticketing SLA workflows, Technical Documentation',
      },
      experience: [
        {
          id: 'exp-beg-1',
          role: 'Senior Customer Support & Operations Lead (Transferable Experience)',
          company: 'Northstar Logistics',
          period: '2021 – Present',
          bullets:
            '• Resolved 40+ daily customer issues calmly under strict turnaround SLAs while maintaining clear step-by-step case notes.\n• Served as informal floor tech point of contact—helping colleagues troubleshoot WiFi disconnects, Outlook sign-ins, and office printers.',
        },
      ],
      projects: [
        {
          id: 'proj-beg-1',
          title: 'Hands-On IT Support Lab & Ticket Simulations',
          stack: 'Windows 11 · VirtualBox · PowerShell · Networking CLI',
          summary:
            'Completed 13 interactive workplace simulations and CLI drills covering APIPA DHCP failures, Outlook Safe Mode repair, print spooler recovery, and caller security verification.',
        },
      ],
      education: [
        {
          id: 'edu-beg-1',
          credential: 'Google IT Support Certificate & CompTIA A+ Exam Prep',
          institution: 'Self-Directed Technical Training',
          year: '2026',
        },
      ],
      certifications: [
        'Google IT Support Professional Certificate',
        'CompTIA A+ (In Progress / Core 1 Passed)',
      ],
    },
  },
  {
    id: 'desktop-support-engineer',
    label: 'Desktop Support Engineer',
    description: 'Tailored for L2 Deskside, Endpoint Lifecycle, Autopilot/Intune, BitLocker, and Hardware Bench roles.',
    draft: {
      templateId: 'desktop-support-engineer',
      fullName: 'Devon Chen',
      targetRole: 'Desktop Support Engineer (L2 Endpoint)',
      location: 'Seattle, WA',
      email: 'devon.chen@example.com',
      phone: '+1 (555) 701-3344',
      linkedinUrl: 'linkedin.com/in/devon-chen-endpoint',
      summary:
        'Hands-on Desktop Support Engineer experienced in Windows 11 Autopilot/Intune provisioning, BitLocker TPM lifecycle, USB-C docking hardware diagnostics, enterprise print servers, and executive deskside escalations.',
      skills: {
        operatingSystems: 'Windows 10/11 Enterprise, WinRE/bcdboot, Registry repair, macOS endpoints',
        networking: '802.1X WiFi, Standard TCP/IP printing, VPN MTU tuning, VLAN port testing',
        identityAndCloud: 'Microsoft Intune, Windows Autopilot, Hybrid Entra Join (dsregcmd), AD GPOs',
        toolsAndTicketing: 'PowerShell scripting, BitLocker/LAPS recovery, SCCM/PDQ, ServiceNow',
      },
      experience: [
        {
          id: 'exp-dsk-1',
          role: 'Desktop Support Engineer',
          company: 'Cascade Healthcare Group',
          period: '2023 – Present',
          bullets:
            '• Provisioned and deployed 250+ Windows 11 laptops via Windows Autopilot, managing BitLocker escrow keys and pre-BIOS suspension.\n• Diagnosed complex boot failures (INACCESSIBLE_BOOT_DEVICE, broken EFI partitions) and restored user profiles without data loss.\n• Partnered with Network team to migrate legacy WSD printers to managed Standard TCP/IP queues across 4 clinical floors.',
        },
      ],
      projects: [
        {
          id: 'proj-dsk-1',
          title: 'Automated Windows 11 Endpoint Health & Cleanup Script',
          stack: 'PowerShell · DISM · SoftwareDistribution · BitLocker',
          summary:
            'Created a non-destructive remediation script automating WinSxS DISM component cleanup, Windows Update cache resets, and `dsregcmd /status` SSO validation.',
        },
      ],
      education: [
        {
          id: 'edu-dsk-1',
          credential: 'Associate of Applied Science in Network & Systems Administration',
          institution: 'Pacific Technical College',
          year: '2021',
        },
      ],
      certifications: [
        'Microsoft Certified: Endpoint Administrator Associate (MD-102)',
        'CompTIA A+ (Core 1 & Core 2)',
      ],
    },
  },
  {
    id: 'system-network-admin',
    label: 'Junior SysAdmin / Network Support',
    description: 'Focuses on AD/GPO infrastructure, Linux systemd/LVM, M365 governance, and CIDR/firewall operations.',
    draft: {
      templateId: 'system-network-admin',
      fullName: 'Priya Nair',
      targetRole: 'Junior Systems & Network Administrator',
      location: 'Toronto, ON',
      email: 'priya.nair@example.com',
      phone: '+1 (555) 892-4501',
      linkedinUrl: 'linkedin.com/in/priya-nair-sysadmin',
      summary:
        'Infrastructure-focused Systems & Network Administrator bridging L2/L3 escalation support across Windows Server, Active Directory, Linux (Ubuntu/RHEL), Microsoft 365 Exchange security, and VLAN/VPN routing.',
      skills: {
        operatingSystems: 'Windows Server 2019/2022, Ubuntu & RHEL Linux (systemd, journalctl, LVM, SELinux)',
        networking: 'IPv4 CIDR Subnetting, 802.1Q VLANs, DHCP Relay, DNS SPF/DKIM/DMARC, IPSec VPNs',
        identityAndCloud: 'Active Directory FSMO/Replication (dcdiag, repadmin), GPOs, Entra ID, Azure VNets',
        toolsAndTicketing: 'PowerShell, Bash, Hyper-V/VMware, 3-2-1-1-0 Immutable Backups, Nagios/Zabbix',
      },
      experience: [
        {
          id: 'exp-sys-1',
          role: 'L2 Systems & Network Support Engineer',
          company: 'Vanguard Financial Tech',
          period: '2023 – Present',
          bullets:
            '• Maintained Active Directory replication health (`repadmin`, `dcdiag`), Group Policy LSDOU baselines, and least-privilege SMB/NTFS file shares.\n• Administered Ubuntu/RHEL application nodes—resolving systemd outages, inode exhaustion (`lsof +L1`), and SELinux contexts.\n• Hardened Microsoft 365 mail flow via SPF/DKIM/DMARC alignment and automated post-incident session revocation.',
        },
      ],
      projects: [
        {
          id: 'proj-sys-1',
          title: 'Hybrid Identity & Linux Monitoring Lab',
          stack: 'Windows Server AD · Ubuntu Linux · Azure VNet · PowerShell',
          summary:
            'Built a hybrid Active Directory + Linux infrastructure lab featuring automated NTP/Kerberos monitoring, split-tunnel VPN testing, and 3-2-1 backup restore drills.',
        },
      ],
      education: [
        {
          id: 'edu-sys-1',
          credential: 'B.Eng. in Computer & Network Engineering',
          institution: 'Metropolitan University',
          year: '2022',
        },
      ],
      certifications: [
        'CompTIA Network+ (N10-009)',
        'CompTIA Security+ (SY0-701)',
        'Microsoft AZ-800 / AZ-104 (In Progress)',
      ],
    },
  },
];

export function cloneTemplateDraft(templateId: string): ResumeDraft {
  const found =
    RESUME_ROLE_TEMPLATES.find((t) => t.id === templateId) || RESUME_ROLE_TEMPLATES[0];
  return JSON.parse(JSON.stringify(found.draft)) as ResumeDraft;
}

export function formatResumeAsPlainText(draft: ResumeDraft): string {
  const lines: string[] = [];
  lines.push(draft.fullName.trim() || 'YOUR NAME');
  lines.push(draft.targetRole.trim() || 'IT Support Engineer');
  const contactParts = [draft.location, draft.email, draft.phone, draft.linkedinUrl]
    .map((v) => v.trim())
    .filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(' | '));
  }
  lines.push('');

  if (draft.summary.trim()) {
    lines.push('PROFESSIONAL SUMMARY');
    lines.push('----------------------------------------');
    lines.push(draft.summary.trim());
    lines.push('');
  }

  lines.push('TECHNICAL SKILLS');
  lines.push('----------------------------------------');
  if (draft.skills.operatingSystems.trim()) {
    lines.push(`Operating Systems: ${draft.skills.operatingSystems.trim()}`);
  }
  if (draft.skills.networking.trim()) {
    lines.push(`Networking: ${draft.skills.networking.trim()}`);
  }
  if (draft.skills.identityAndCloud.trim()) {
    lines.push(`Identity & Cloud: ${draft.skills.identityAndCloud.trim()}`);
  }
  if (draft.skills.toolsAndTicketing.trim()) {
    lines.push(`Tools & Ticketing: ${draft.skills.toolsAndTicketing.trim()}`);
  }
  lines.push('');

  if (draft.experience.length > 0) {
    lines.push('EXPERIENCE');
    lines.push('----------------------------------------');
    for (const exp of draft.experience) {
      lines.push(`${exp.role} — ${exp.company} (${exp.period})`);
      if (exp.bullets.trim()) {
        lines.push(exp.bullets.trim());
      }
      lines.push('');
    }
  }

  if (draft.projects.length > 0) {
    lines.push('IT PROJECTS & HOME LABS');
    lines.push('----------------------------------------');
    for (const proj of draft.projects) {
      lines.push(`${proj.title}${proj.stack ? ` | ${proj.stack}` : ''}`);
      if (proj.summary.trim()) {
        lines.push(proj.summary.trim());
      }
      lines.push('');
    }
  }

  if (draft.certifications.length > 0) {
    lines.push('CERTIFICATIONS');
    lines.push('----------------------------------------');
    for (const cert of draft.certifications) {
      if (cert.trim()) lines.push(`• ${cert.trim()}`);
    }
    lines.push('');
  }

  if (draft.education.length > 0) {
    lines.push('EDUCATION');
    lines.push('----------------------------------------');
    for (const edu of draft.education) {
      lines.push(
        `${edu.credential} — ${edu.institution}${edu.year ? ` (${edu.year})` : ''}`
      );
    }
  }

  return lines.join('\n').trim() + '\n';
}

export function formatResumeAsMarkdown(draft: ResumeDraft): string {
  const lines: string[] = [];
  lines.push(`# ${draft.fullName.trim() || 'Your Name'}`);
  lines.push(`**${draft.targetRole.trim() || 'IT Support Engineer'}**`);
  const contactParts = [draft.location, draft.email, draft.phone, draft.linkedinUrl]
    .map((v) => v.trim())
    .filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(' · '));
  }
  lines.push('');

  if (draft.summary.trim()) {
    lines.push('## Professional Summary');
    lines.push(draft.summary.trim());
    lines.push('');
  }

  lines.push('## Technical Skills');
  if (draft.skills.operatingSystems.trim()) {
    lines.push(`- **Operating Systems:** ${draft.skills.operatingSystems.trim()}`);
  }
  if (draft.skills.networking.trim()) {
    lines.push(`- **Networking:** ${draft.skills.networking.trim()}`);
  }
  if (draft.skills.identityAndCloud.trim()) {
    lines.push(`- **Identity & Cloud:** ${draft.skills.identityAndCloud.trim()}`);
  }
  if (draft.skills.toolsAndTicketing.trim()) {
    lines.push(`- **Tools & Ticketing:** ${draft.skills.toolsAndTicketing.trim()}`);
  }
  lines.push('');

  if (draft.experience.length > 0) {
    lines.push('## Experience');
    for (const exp of draft.experience) {
      lines.push(`### ${exp.role} — ${exp.company}`);
      lines.push(`*${exp.period}*`);
      if (exp.bullets.trim()) {
        lines.push(exp.bullets.trim());
      }
      lines.push('');
    }
  }

  if (draft.projects.length > 0) {
    lines.push('## Hands-On Projects & Labs');
    for (const proj of draft.projects) {
      lines.push(`### ${proj.title}`);
      if (proj.stack.trim()) lines.push(`*${proj.stack.trim()}*`);
      if (proj.summary.trim()) lines.push(proj.summary.trim());
      lines.push('');
    }
  }

  if (draft.certifications.length > 0) {
    lines.push('## Certifications');
    for (const cert of draft.certifications) {
      if (cert.trim()) lines.push(`- ${cert.trim()}`);
    }
    lines.push('');
  }

  if (draft.education.length > 0) {
    lines.push('## Education');
    for (const edu of draft.education) {
      lines.push(
        `- **${edu.credential}** — ${edu.institution}${edu.year ? ` (${edu.year})` : ''}`
      );
    }
  }

  return lines.join('\n').trim() + '\n';
}

export function loadSavedResumeDraft(): ResumeDraft {
  if (typeof window === 'undefined') return cloneTemplateDraft('helpdesk-engineer');
  try {
    const raw = window.localStorage.getItem(RESUME_STORAGE_KEY);
    if (!raw) return cloneTemplateDraft('helpdesk-engineer');
    const parsed = JSON.parse(raw) as Partial<ResumeDraft>;
    const base = cloneTemplateDraft(parsed.templateId || 'helpdesk-engineer');
    return {
      ...base,
      ...parsed,
      skills: {
        ...base.skills,
        ...(parsed.skills || {}),
      },
      experience: Array.isArray(parsed.experience) ? parsed.experience : base.experience,
      projects: Array.isArray(parsed.projects) ? parsed.projects : base.projects,
      education: Array.isArray(parsed.education) ? parsed.education : base.education,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : base.certifications,
    };
  } catch {
    return cloneTemplateDraft('helpdesk-engineer');
  }
}

export function saveResumeDraft(draft: ResumeDraft): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota issues
  }
}
