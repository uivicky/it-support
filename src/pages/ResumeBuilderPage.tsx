import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CERTIFICATIONS_QUICK_LIST,
  cloneTemplateDraft,
  formatResumeAsMarkdown,
  formatResumeAsPlainText,
  IT_RESUME_ACTION_BULLETS,
  loadSavedResumeDraft,
  RESUME_ROLE_TEMPLATES,
  ResumeDraft,
  saveResumeDraft,
} from '../utils/resumeBuilderEngine';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { trackToolUsed } from '../utils/analytics';
import {
  buildWebApplicationSchema,
  CANONICAL_SITE_ORIGIN,
  usePageSEO,
} from '../utils/seo';

export const ResumeBuilderPage: React.FC = () => {
  const [draft, setDraft] = useState<ResumeDraft>(() => loadSavedResumeDraft());
  const [newCertInput, setNewCertInput] = useState('');
  const [copiedState, setCopiedState] = useState(false);

  useEffect(() => {
    saveResumeDraft(draft);
  }, [draft]);

  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'IT Resume Builder', item: '/resume-builder' },
  ];

  usePageSEO({
    title: 'IT Support Resume Builder — Free ATS-Ready Templates',
    description:
      'Build an ATS-friendly IT Support Engineer, Helpdesk, Desktop Support, or SysAdmin resume with editable sections, technical bullet presets, and PDF print export.',
    canonicalPath: '/resume-builder',
    breadcrumbs,
    jsonLd: buildWebApplicationSchema({
      name: 'IT SUPPORT Engineer Resume Builder',
      description:
        'Browser-local ATS-friendly IT Support resume generator featuring role templates, skills, home lab projects, certifications, and clean Markdown/Text/PDF export.',
      url: `${CANONICAL_SITE_ORIGIN}/resume-builder`,
      applicationCategory: 'UtilitiesApplication',
    }),
  });

  const plainTextResume = useMemo(() => formatResumeAsPlainText(draft), [draft]);
  const markdownResume = useMemo(() => formatResumeAsMarkdown(draft), [draft]);

  const applyTemplate = (templateId: string) => {
    setDraft(cloneTemplateDraft(templateId));
    trackToolUsed('resume_builder', `template_${templateId}`, 'career');
  };

  const handleCopyPlainText = async () => {
    try {
      await navigator.clipboard.writeText(plainTextResume);
      setCopiedState(true);
      trackToolUsed('resume_builder', 'copy_plaintext', 'career');
      window.setTimeout(() => setCopiedState(false), 2000);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  const handleDownloadFile = (content: string, extension: 'txt' | 'md') => {
    const slugName = (draft.fullName || 'it-support-resume')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slugName || 'it-support-resume'}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    trackToolUsed('resume_builder', `download_${extension}`, 'career');
  };

  const handlePrintPdf = () => {
    trackToolUsed('resume_builder', 'print_pdf', 'career');
    window.print();
  };

  const addExperience = () => {
    setDraft((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          role: 'IT Support Technician',
          company: 'Company Name',
          period: '2025 – Present',
          bullets: '• ',
        },
      ],
    }));
  };

  const insertActionBullet = (text: string) => {
    setDraft((prev) => {
      if (prev.experience.length === 0) {
        return {
          ...prev,
          experience: [
            {
              id: `exp-${Date.now()}`,
              role: prev.targetRole || 'IT Helpdesk Support Engineer',
              company: 'Target / Recent Organization',
              period: '2025 – Present',
              bullets: `• ${text}`,
            },
          ],
        };
      }
      const nextExp = [...prev.experience];
      const existing = nextExp[0].bullets.trim();
      nextExp[0] = {
        ...nextExp[0],
        bullets: existing ? `${existing}\n• ${text}` : `• ${text}`,
      };
      return { ...prev, experience: nextExp };
    });
    trackToolUsed('resume_builder', 'insert_action_bullet', 'career');
  };

  const addProject = () => {
    setDraft((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          title: 'IT Home Lab Project',
          stack: 'Windows Server · Active Directory · DNS',
          summary: '',
        },
      ],
    }));
  };

  const addEducation = () => {
    setDraft((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          credential: 'Certificate / Degree Title',
          institution: 'Institution Name',
          year: '2026',
        },
      ],
    }));
  };

  const toggleCertification = (cert: string) => {
    setDraft((prev) => {
      const exists = prev.certifications.includes(cert);
      return {
        ...prev,
        certifications: exists
          ? prev.certifications.filter((c) => c !== cert)
          : [...prev.certifications, cert],
      };
    });
  };

  const addCustomCert = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newCertInput.trim();
    if (!cleaned) return;
    if (!draft.certifications.includes(cleaned)) {
      setDraft((prev) => ({
        ...prev,
        certifications: [...prev.certifications, cleaned],
      }));
    }
    setNewCertInput('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 print:p-0 print:max-w-none print:space-y-0">
      <div className="print:hidden space-y-8">
        <BreadcrumbNav items={breadcrumbs} />

        {/* Header */}
        <header className="border-b border-slate-200 dark:border-[#181e31] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-semibold tracking-wide text-sky-700 dark:text-[#27d3f0]">
              100% Browser-Local · Auto-Saved Locally · ATS-Friendly Formatting
            </p>
            <h1 className="font-['Sora',sans-serif] text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
              IT Support Resume Builder
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Start with an industry-proven IT Support template, customize your skills, projects, experience, and certifications, and export clean PDF, Markdown, or plain-text formats—nothing leaves your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to="/job-preparation?module=resume-guide"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-800 hover:border-sky-600 dark:border-[#27d3f0]/40 dark:bg-[#0e1b2a] dark:text-[#27d3f0] whitespace-nowrap"
            >
              <span>ATS Guide &amp; Job Prep</span>
            </Link>
            <button
              type="button"
              onClick={handleCopyPlainText}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-500 dark:border-[#263154] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#8b6cff] cursor-pointer whitespace-nowrap"
            >
              {copiedState ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedState ? 'Copied Resume' : 'Copy Text'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadFile(markdownResume, 'md')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#263154] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0] cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export .MD</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadFile(plainTextResume, 'txt')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#263154] dark:bg-[#0d101b] dark:text-slate-200 dark:hover:border-[#27d3f0] cursor-pointer whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Export .TXT</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-4 py-2 text-xs font-bold text-white dark:text-[#06070d] hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </header>

        {/* Role Template Selector */}
        <section aria-labelledby="resume-templates-heading" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="resume-templates-heading"
              className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-[#8b6cff]"
            >
              Starter Role Templates (Editable)
            </h2>
            <button
              type="button"
              onClick={() => applyTemplate(draft.templateId)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-sky-700 dark:text-slate-400 dark:hover:text-[#27d3f0] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Current Template</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RESUME_ROLE_TEMPLATES.map((tpl) => {
              const active = draft.templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyTemplate(tpl.id)}
                  className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-50 dark:border-[#27d3f0] dark:bg-[#11192e]'
                      : 'border-slate-200 bg-white hover:border-indigo-400 dark:border-[#202844] dark:bg-[#0d101b] dark:hover:border-[#8b6cff]'
                  }`}
                >
                  <p className="font-['Sora',sans-serif] text-sm font-bold text-slate-900 dark:text-white">
                    {tpl.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {tpl.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Main Split Workspace: Left Editable Form (print:hidden) | Right Live ATS Preview */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12 items-start print:block">
        {/* LEFT EDITOR */}
        <section className="xl:col-span-6 space-y-6 print:hidden">
          {/* Contact & Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 sm:p-6 space-y-4">
            <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
              1. Contact Header &amp; Target Role
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Job Title
                </label>
                <input
                  type="text"
                  value={draft.targetRole}
                  onChange={(e) => setDraft((p) => ({ ...p, targetRole: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  City, Country / Remote
                </label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="text"
                  value={draft.email}
                  onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  LinkedIn or Portfolio URL
                </label>
                <input
                  type="text"
                  value={draft.linkedinUrl}
                  onChange={(e) => setDraft((p) => ({ ...p, linkedinUrl: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Professional Summary
              </label>
              <textarea
                rows={3}
                value={draft.summary}
                onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
              />
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 sm:p-6 space-y-3.5">
            <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
              2. Technical Skills
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Operating Systems &amp; Hardware
              </label>
              <input
                type="text"
                value={draft.skills.operatingSystems}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    skills: { ...p.skills, operatingSystems: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Networking &amp; Connectivity
              </label>
              <input
                type="text"
                value={draft.skills.networking}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    skills: { ...p.skills, networking: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Identity &amp; Cloud Platforms
              </label>
              <input
                type="text"
                value={draft.skills.identityAndCloud}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    skills: { ...p.skills, identityAndCloud: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Ticketing, CLI &amp; Support Tools
              </label>
              <input
                type="text"
                value={draft.skills.toolsAndTicketing}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    skills: { ...p.skills, toolsAndTicketing: e.target.value },
                  }))
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
              />
            </div>
          </div>

          {/* Experience + Action Bullet Presets */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                3. Work Experience
              </h2>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-200 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Role</span>
              </button>
            </div>

            {draft.experience.map((exp, idx) => (
              <div
                key={exp.id}
                className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>Role {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.filter((item) => item.id !== exp.id),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={exp.role}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.map((it) =>
                          it.id === exp.id ? { ...it, role: e.target.value } : it
                        ),
                      }))
                    }
                    className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="2024 – Present"
                    value={exp.period}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.map((it) =>
                          it.id === exp.id ? { ...it, period: e.target.value } : it
                        ),
                      }))
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Company / Organization"
                  value={exp.company}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      experience: p.experience.map((it) =>
                        it.id === exp.id ? { ...it, company: e.target.value } : it
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                />
                <textarea
                  rows={4}
                  value={exp.bullets}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      experience: p.experience.map((it) =>
                        it.id === exp.id ? { ...it, bullets: e.target.value } : it
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                />
              </div>
            ))}

            {/* 1-Click IT Action Bullets */}
            <div className="pt-2 border-t border-slate-200 dark:border-[#181f36] space-y-2">
              <p className="text-xs font-semibold text-indigo-700 dark:text-[#8b6cff] inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Insert Proven IT Action Bullet into Role 1</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {IT_RESUME_ACTION_BULLETS.map((b) => (
                  <button
                    key={b.category}
                    type="button"
                    onClick={() => insertActionBullet(b.text)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-sky-600 hover:text-sky-700 dark:border-[#242e4e] dark:bg-[#080a12] dark:text-slate-300 dark:hover:border-[#27d3f0] cursor-pointer"
                  >
                    + {b.category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Projects / Home Labs */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                4. Projects &amp; Home Labs
              </h2>
              <button
                type="button"
                onClick={addProject}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-200 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            {draft.projects.map((proj, idx) => (
              <div
                key={proj.id}
                className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1e2642] dark:bg-[#080a12] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span>Project {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        projects: p.projects.filter((item) => item.id !== proj.id),
                      }))
                    }
                    className="inline-flex items-center gap-1 text-rose-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      projects: p.projects.map((it) =>
                        it.id === proj.id ? { ...it, title: e.target.value } : it
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                />
                <input
                  type="text"
                  placeholder="Stack / Technologies"
                  value={proj.stack}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      projects: p.projects.map((it) =>
                        it.id === proj.id ? { ...it, stack: e.target.value } : it
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                />
                <textarea
                  rows={2}
                  placeholder="Summary of outcome & technical steps..."
                  value={proj.summary}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      projects: p.projects.map((it) =>
                        it.id === proj.id ? { ...it, summary: e.target.value } : it
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 dark:border-[#252f50] dark:bg-[#0d101b] dark:text-white"
                />
              </div>
            ))}
          </div>

          {/* Education & Certifications */}
          <div className="rounded-2xl border border-slate-200 bg-white dark:border-[#202844] dark:bg-[#0d101b] p-5 sm:p-6 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                  5. Education &amp; Certifications
                </h2>
                <button
                  type="button"
                  onClick={addEducation}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#252f50] dark:bg-[#090c16] dark:text-slate-200 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Education</span>
                </button>
              </div>

              {draft.education.map((edu) => (
                <div
                  key={edu.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <input
                    type="text"
                    placeholder="Degree / Diploma"
                    value={edu.credential}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        education: p.education.map((it) =>
                          it.id === edu.id ? { ...it, credential: e.target.value } : it
                        ),
                      }))
                    }
                    className="sm:col-span-6 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="School / Institution"
                    value={edu.institution}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        education: p.education.map((it) =>
                          it.id === edu.id ? { ...it, institution: e.target.value } : it
                        ),
                      }))
                    }
                    className="sm:col-span-4 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                  />
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      placeholder="Year"
                      value={edu.year}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          education: p.education.map((it) =>
                            it.id === edu.id ? { ...it, year: e.target.value } : it
                          ),
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                    />
                    <button
                      type="button"
                      aria-label="Remove education row"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          education: p.education.filter((it) => it.id !== edu.id),
                        }))
                      }
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-[#181f36] space-y-2.5">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Certifications (Toggle or Add Custom)
              </p>
              <div className="flex flex-wrap gap-2">
                {CERTIFICATIONS_QUICK_LIST.map((cert) => {
                  const selected = draft.certifications.includes(cert);
                  return (
                    <button
                      key={cert}
                      type="button"
                      onClick={() => toggleCertification(cert)}
                      aria-pressed={selected}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500/60 dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#242e4e] dark:bg-[#080a12] dark:text-slate-300'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {cert}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={addCustomCert} className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newCertInput}
                  onChange={(e) => setNewCertInput(e.target.value)}
                  placeholder="Add custom certification (e.g., RHCSA EX200)"
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 dark:border-[#252f50] dark:bg-[#080a12] dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#252f50] dark:bg-[#090c16] dark:text-white cursor-pointer"
                >
                  Add
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* RIGHT LIVE ATS RESUME SHEET PREVIEW */}
        <section className="xl:col-span-6 xl:sticky xl:top-20 space-y-4 print:static print:w-full">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 print:hidden">
            <span className="font-semibold text-sky-700 dark:text-[#27d3f0]">
              Live ATS-Friendly Document Preview
            </span>
            <Link to="/interview-questions" className="font-semibold text-indigo-700 dark:text-[#8b6cff] hover:underline">
              Pair With Interview Prep →
            </Link>
          </div>

          <article
            aria-label="Live Resume Preview"
            className="rounded-2xl border border-slate-300 bg-white text-slate-900 p-7 sm:p-9 shadow-sm space-y-5 print:border-0 print:rounded-none print:shadow-none print:p-6"
          >
            {/* Header */}
            <header className="border-b-2 border-slate-900 pb-3 space-y-1">
              <h2 className="font-['Sora',sans-serif] text-2xl font-bold tracking-tight text-slate-900">
                {draft.fullName || 'Your Name'}
              </h2>
              <p className="text-sm font-semibold text-sky-800">
                {draft.targetRole || 'IT Support Engineer'}
              </p>
              <p className="text-xs text-slate-600 flex flex-wrap gap-x-2 gap-y-0.5">
                {[draft.location, draft.email, draft.phone, draft.linkedinUrl]
                  .filter((v) => v.trim().length > 0)
                  .join(' · ')}
              </p>
            </header>

            {/* Summary */}
            {draft.summary.trim() && (
              <section className="space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                  Professional Summary
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {draft.summary}
                </p>
              </section>
            )}

            {/* Skills */}
            <section className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                Technical Skills
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
                {draft.skills.operatingSystems.trim() && (
                  <li>
                    <strong className="text-slate-900">Operating Systems:</strong>{' '}
                    {draft.skills.operatingSystems}
                  </li>
                )}
                {draft.skills.networking.trim() && (
                  <li>
                    <strong className="text-slate-900">Networking:</strong>{' '}
                    {draft.skills.networking}
                  </li>
                )}
                {draft.skills.identityAndCloud.trim() && (
                  <li>
                    <strong className="text-slate-900">Identity &amp; Cloud:</strong>{' '}
                    {draft.skills.identityAndCloud}
                  </li>
                )}
                {draft.skills.toolsAndTicketing.trim() && (
                  <li>
                    <strong className="text-slate-900">Tools &amp; Ticketing:</strong>{' '}
                    {draft.skills.toolsAndTicketing}
                  </li>
                )}
              </ul>
            </section>

            {/* Experience */}
            {draft.experience.length > 0 && (
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                  Experience
                </h3>
                {draft.experience.map((exp) => (
                  <div key={exp.id} className="space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-bold text-slate-900">
                        {exp.role} <span className="font-normal text-slate-600">— {exp.company}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                        {exp.period}
                      </span>
                    </div>
                    <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {exp.bullets}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Projects */}
            {draft.projects.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                  Hands-On IT Projects &amp; Home Labs
                </h3>
                {draft.projects.map((proj) => (
                  <div key={proj.id} className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-900">
                      {proj.title}{' '}
                      {proj.stack && (
                        <span className="font-normal text-slate-600">({proj.stack})</span>
                      )}
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">{proj.summary}</p>
                  </div>
                ))}
              </section>
            )}

            {/* Certifications & Education */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {draft.certifications.length > 0 && (
                <section className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                    Certifications
                  </h3>
                  <ul className="space-y-0.5 text-xs text-slate-700">
                    {draft.certifications.map((c, idx) => (
                      <li key={idx}>• {c}</li>
                    ))}
                  </ul>
                </section>
              )}

              {draft.education.length > 0 && (
                <section className="space-y-1">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-0.5">
                    Education
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {draft.education.map((edu) => (
                      <li key={edu.id}>
                        <strong className="text-slate-900">{edu.credential}</strong>
                        <br />
                        <span>
                          {edu.institution}
                          {edu.year ? ` (${edu.year})` : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </article>
        </section>
      </div>
    </div>
  );
};
