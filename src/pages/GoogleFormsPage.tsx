import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  Loader2,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { BreadcrumbNav } from '../components/BreadcrumbNav';
import { usePageSEO } from '../utils/seo';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../utils/googleWorkspaceAuth';
import {
  createFeedbackGoogleForm,
  DriveFormSummary,
  getGoogleForm,
  getGoogleFormResponses,
  GoogleFormDocument,
  GoogleFormResponseEntry,
  GoogleWorkspaceApiError,
  listGoogleForms,
  trashGoogleForm,
  updateGoogleForm,
} from '../utils/googleFormsApi';
import { DEFAULT_PUBLIC_GOOGLE_FORM_URL } from '../utils/siteConfig';

interface PublicFormInspection {
  formUrl: string;
  actionUrl: string;
  acceptingResponses: boolean;
  requiresSignIn: boolean;
  collectsEmail: boolean;
  fields: Array<{
    title: string;
    entryId: string;
    required: boolean;
  }>;
  matchedEntries: {
    nameEntry?: string;
    locationEntry?: string;
    descriptionEntry?: string;
  };
  statusReason?: string;
}

interface PendingMutationAction {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  execute: (token: string) => Promise<void>;
}

const GoogleSignInButton: React.FC<{ onClick: () => void; loading?: boolean }> = ({
  onClick,
  loading = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="gsi-material-button inline-flex h-11 items-center gap-3 rounded-lg border border-[#747775] bg-white px-4 text-sm font-medium text-[#1f1f1f] shadow-xs transition-colors hover:bg-[#f8f9fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-60 cursor-pointer"
  >
    <div className="gsi-material-button-content-wrapper flex items-center gap-3">
      <div className="gsi-material-button-icon h-5 w-5 shrink-0">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          className="block h-5 w-5"
          aria-hidden="true"
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </div>
      <span className="gsi-material-button-contents whitespace-nowrap">
        {loading ? 'Connecting...' : 'Sign in with Google'}
      </span>
    </div>
  </button>
);

export const GoogleFormsPage: React.FC = () => {
  const breadcrumbs = [
    { name: 'Home', item: '/' },
    { name: 'Google Forms Studio', item: '/google-forms' },
  ];

  usePageSEO({
    title: 'Google Forms & Drive Workspace',
    description:
      'Connect Google Forms and Google Drive to browse forms, inspect questions and submissions, create a 3-field IT feedback form, and manage responses.',
    canonicalPath: '/google-forms',
    robots: 'noindex, follow',
    breadcrumbs,
  });

  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [forms, setForms] = useState<DriveFormSummary[]>([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [manualFormId, setManualFormId] = useState('');

  const [selectedForm, setSelectedForm] = useState<GoogleFormDocument | null>(null);
  const [responses, setResponses] = useState<GoogleFormResponseEntry[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeTab, setActiveTab] = useState<'questions' | 'responses' | 'edit'>('questions');

  // Form create / update inputs
  const [newFormTitle, setNewFormTitle] = useState('IT SUPPORT Visitor Feedback');
  const [newFormDesc, setNewFormDesc] = useState(
    'Share feedback, issue corrections, or new troubleshooting topic suggestions for IT SUPPORT.'
  );
  const [showCreatePanel, setShowCreatePanel] = useState(false);

  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [newQuestionTitle, setNewQuestionTitle] = useState('');
  const [newQuestionParagraph, setNewQuestionParagraph] = useState(false);
  const [newQuestionRequired, setNewQuestionRequired] = useState(true);

  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingMutationAction | null>(null);
  const [executingMutation, setExecutingMutation] = useState(false);
  const [publicInspection, setPublicInspection] = useState<PublicFormInspection | null>(null);
  const [inspectingPublic, setInspectingPublic] = useState(false);

  const handleApiError = useCallback((err: unknown, fallback: string) => {
    if (err instanceof GoogleWorkspaceApiError && err.status === 401) {
      clearCachedAccessToken();
      setNeedsAuth(true);
      setErrorMsg('Your Google access session expired. Please sign in with Google again.');
      return;
    }
    setErrorMsg(err instanceof Error ? err.message : fallback);
  }, []);

  const loadFormsList = useCallback(
    async (explicitToken?: string) => {
      const token = explicitToken ?? (await getAccessToken());
      if (!token) {
        setNeedsAuth(true);
        return;
      }

      setLoadingForms(true);
      setErrorMsg('');
      try {
        const list = await listGoogleForms(token);
        setForms(list);
      } catch (err) {
        handleApiError(err, 'Unable to load Google Forms from Drive.');
      } finally {
        setLoadingForms(false);
      }
    },
    [handleApiError]
  );

  const inspectPublicResponderUrl = useCallback(async (targetUrl: string) => {
    setInspectingPublic(true);
    setErrorMsg('');
    try {
      const res = await fetch(
        `/api/feedback?formUrl=${encodeURIComponent(targetUrl.trim())}`
      );
      const data = (await res.json()) as PublicFormInspection & { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to inspect public Google Form entry IDs.');
        return;
      }
      setPublicInspection(data);
    } catch {
      setErrorMsg('Unable to reach public Google Form inspector.');
    } finally {
      setInspectingPublic(false);
    }
  }, []);

  const openFormById = useCallback(
    async (rawInput: string, explicitToken?: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      // Support pasting a public /d/e/<responderId>/viewform URL
      if (/\/forms\/d\/e\/[A-Za-z0-9_-]+/i.test(trimmed)) {
        await inspectPublicResponderUrl(trimmed);
        return;
      }

      // Extract Drive file ID if a /forms/d/<driveId>/edit URL was pasted
      const editMatch = trimmed.match(/\/forms\/d\/([A-Za-z0-9_-]+)/i);
      const formId = editMatch?.[1] || trimmed;

      const token = explicitToken ?? (await getAccessToken());
      if (!token) {
        setNeedsAuth(true);
        return;
      }

      setLoadingDetail(true);
      setErrorMsg('');
      setStatusMsg('');
      setPublicInspection(null);
      try {
        const [doc, respList] = await Promise.all([
          getGoogleForm(token, formId),
          getGoogleFormResponses(token, formId).catch(() => []),
        ]);
        setSelectedForm(doc);
        setResponses(respList);
        setEditTitle(doc.info?.title || '');
        setEditDesc(doc.info?.description || '');
        if (doc.responderUri) {
          void inspectPublicResponderUrl(doc.responderUri);
        }
      } catch (err) {
        handleApiError(err, 'Unable to load the selected Google Form.');
      } finally {
        setLoadingDetail(false);
      }
    },
    [handleApiError, inspectPublicResponderUrl]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser, token) => {
        setUser(authedUser);
        setNeedsAuth(false);
        void loadFormsList(token);
      },
      (signedInUserWithoutToken) => {
        setUser(signedInUserWithoutToken);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, [loadFormsList]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg('');
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      await loadFormsList(result.accessToken);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Google Sign-In did not complete. Please try again.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setForms([]);
    setSelectedForm(null);
    setResponses([]);
    setStatusMsg('');
  };

  const filteredForms = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return forms;
    return forms.filter(
      (f) => f.name.toLowerCase().includes(q) || f.id.toLowerCase().includes(q)
    );
  }, [forms, filterText]);

  const questionTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of selectedForm?.items || []) {
      const qId = item.questionItem?.question?.questionId;
      if (qId) {
        map.set(qId, item.title || `Question ${qId}`);
      }
    }
    return map;
  }, [selectedForm]);

  const runConfirmedAction = async () => {
    if (!pendingAction || executingMutation) return;
    const token = await getAccessToken();
    if (!token) {
      setPendingAction(null);
      setNeedsAuth(true);
      return;
    }

    setExecutingMutation(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await pendingAction.execute(token);
      setPendingAction(null);
    } catch (err) {
      setPendingAction(null);
      handleApiError(err, 'Google Workspace operation failed.');
    } finally {
      setExecutingMutation(false);
    }
  };

  const requestCreateTemplateForm = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newFormTitle.trim() || 'IT SUPPORT Visitor Feedback';
    setPendingAction({
      title: 'Create New 3-Field Google Form?',
      description: `This will create a new Google Form named "${title}" in your Google Drive with 3 required fields: Your Name, Your Location (City and Country), and Description & Suggestions.`,
      confirmLabel: 'Create Google Form',
      execute: async (token) => {
        const created = await createFeedbackGoogleForm(token, {
          title,
          description: newFormDesc,
        });
        setShowCreatePanel(false);
        setStatusMsg(`Created "${created.info?.title || title}" in your Google Drive.`);
        await loadFormsList(token);
        await openFormById(created.formId, token);
      },
    });
  };

  const requestUpdateSelectedForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedForm) return;
    const targetId = selectedForm.formId;
    const targetName = selectedForm.info?.title || targetId;
    const itemCount = selectedForm.items?.length || 0;

    setPendingAction({
      title: `Update "${targetName}"?`,
      description: newQuestionTitle.trim()
        ? `This will update the form metadata and append the new question "${newQuestionTitle.trim()}" in Google Forms.`
        : 'This will update the form title and description in Google Forms.',
      confirmLabel: 'Save Form Changes',
      execute: async (token) => {
        const updated = await updateGoogleForm(token, targetId, {
          title: editTitle,
          description: editDesc,
          newQuestionTitle,
          newQuestionParagraph,
          newQuestionRequired,
          currentItemCount: itemCount,
        });
        setSelectedForm(updated);
        setNewQuestionTitle('');
        setStatusMsg(`Updated "${updated.info?.title || targetName}" successfully.`);
        await loadFormsList(token);
      },
    });
  };

  const requestTrashSelectedForm = () => {
    if (!selectedForm) return;
    const targetId = selectedForm.formId;
    const targetName = selectedForm.info?.title || targetId;

    setPendingAction({
      title: `Move "${targetName}" to Google Drive Trash?`,
      description:
        'This moves the selected Google Form file to your Google Drive Trash. You can restore it from Google Drive Trash if needed.',
      confirmLabel: 'Move to Trash',
      destructive: true,
      execute: async (token) => {
        await trashGoogleForm(token, targetId);
        setSelectedForm(null);
        setResponses([]);
        setStatusMsg(`Moved "${targetName}" to Google Drive Trash.`);
        await loadFormsList(token);
      },
    });
  };

  const handleCopyResponderUri = async (uri: string) => {
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <BreadcrumbNav items={breadcrumbs} />

      <header className="flex flex-col gap-4 border-b border-slate-200 dark:border-[#181e31] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-[#27d3f0]">
            Google Workspace Integration
          </p>
          <h1 className="mt-1.5 font-['Sora',sans-serif] text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Google Forms &amp; Drive Studio
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Browse your Google Forms, inspect questions and live user submissions, create the 3-field IT SUPPORT feedback form, or update existing forms directly with your permission.
          </p>
        </div>

        {!needsAuth && user && (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Signed in as <strong className="text-slate-900 dark:text-white">{user.email || user.displayName}</strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-rose-500 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-slate-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </header>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200"
        >
          <Check className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{statusMsg}</span>
        </div>
      )}

      {needsAuth ? (
        <section className="rounded-2xl border border-slate-200 bg-white dark:border-[#232b45] dark:bg-[#0d101b] p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-5 shadow-xs dark:shadow-none">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d]">
            <FileText className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white">
              Connect Your Google Account
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign in with Google to view your Google Forms and Drive files, inspect form questions and responses, or create and update IT SUPPORT feedback forms. Your access token stays strictly in memory for this session.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <GoogleSignInButton onClick={handleLogin} loading={isLoggingIn} />
            <button
              type="button"
              onClick={() => void inspectPublicResponderUrl(DEFAULT_PUBLIC_GOOGLE_FORM_URL)}
              disabled={inspectingPublic}
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-slate-200 cursor-pointer"
            >
              {inspectingPublic && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Check Connected Feedback Form Status</span>
            </button>
          </div>
          {publicInspection && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs dark:border-[#1c233a] dark:bg-[#080a12] space-y-2">
              <p className="font-semibold text-slate-900 dark:text-white">
                Public Feedback Form Status:{' '}
                <span
                  className={
                    publicInspection.acceptingResponses
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-amber-400'
                  }
                >
                  {publicInspection.acceptingResponses
                    ? 'Accepting Responses'
                    : 'Not Accepting Responses'}
                </span>
              </p>
              {publicInspection.statusReason && (
                <p className="text-slate-600 dark:text-slate-300">
                  {publicInspection.statusReason}
                </p>
              )}
              {publicInspection.fields.length > 0 && (
                <ul className="space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {publicInspection.fields.map((f) => (
                    <li key={f.entryId}>
                      {f.title}: <strong>{f.entryId}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Drive Forms List + Create Action */}
          <aside className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-sky-600 dark:text-[#27d3f0]" />
                  <span>Your Google Forms ({forms.length})</span>
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadFormsList()}
                    disabled={loadingForms}
                    aria-label="Refresh Google Forms list"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-slate-200 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingForms ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreatePanel((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-3 py-1.5 text-xs font-semibold text-white dark:text-[#06070d] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Feedback Form</span>
                  </button>
                </div>
              </div>

              {showCreatePanel && (
                <form
                  onSubmit={requestCreateTemplateForm}
                  className="rounded-xl border border-indigo-200 bg-indigo-50/60 dark:border-[#263154] dark:bg-[#080a12] p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Create 3-Field IT Feedback Form (Name, Location, Description &amp; Suggestions)
                  </p>
                  <input
                    type="text"
                    required
                    value={newFormTitle}
                    onChange={(e) => setNewFormTitle(e.target.value)}
                    placeholder="Form title"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white"
                  />
                  <textarea
                    rows={2}
                    value={newFormDesc}
                    onChange={(e) => setNewFormDesc(e.target.value)}
                    placeholder="Form description"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-[#242c46] dark:bg-[#0d101b] dark:text-white"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      Review &amp; Create
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreatePanel(false)}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filter your forms by title or ID..."
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
                />
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-200 dark:divide-[#181e31]">
                {loadingForms ? (
                  <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading forms from Google Drive...</span>
                  </div>
                ) : filteredForms.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    No Google Forms found. Create a new 3-field Feedback Form or open one by Form ID below.
                  </p>
                ) : (
                  filteredForms.map((item) => {
                    const isSelected = selectedForm?.formId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void openFormById(item.id)}
                        className={`w-full py-3 px-2 text-left transition-colors rounded-lg cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50 dark:bg-[#131a2e]'
                            : 'hover:bg-slate-50 dark:hover:bg-[#111525]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {item.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          ID: {item.id}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (manualFormId.trim()) {
                    void openFormById(manualFormId.trim());
                  }
                }}
                className="pt-3 border-t border-slate-200 dark:border-[#181e31] flex gap-2"
              >
                <input
                  type="text"
                  value={manualFormId}
                  onChange={(e) => setManualFormId(e.target.value)}
                  placeholder="Or paste a Form ID directly..."
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-900 dark:border-[#242c46] dark:bg-[#080a12] dark:text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-white cursor-pointer"
                >
                  Open
                </button>
              </form>
            </div>
          </aside>

          {/* Right Panel: Form Inspector, Question Editor & Responses */}
          <section className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white dark:border-[#1d2338] dark:bg-[#0d101b] p-6 min-h-[420px]">
              {loadingDetail || inspectingPublic && !selectedForm ? (
                <div className="py-16 flex items-center justify-center gap-2.5 text-sm text-slate-600 dark:text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin text-sky-600 dark:text-[#27d3f0]" />
                  <span>Loading Google Form details &amp; responses...</span>
                </div>
              ) : !selectedForm ? (
                <div className="py-12 text-center space-y-4">
                  <FileText className="mx-auto h-10 w-10 text-slate-400 dark:text-slate-600" />
                  <h2 className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white">
                    Select or Inspect a Google Form
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Choose a form on the left to inspect its questions, read submitted user responses, edit details, or paste a public Google Form URL to inspect its live entry IDs.
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => void inspectPublicResponderUrl(DEFAULT_PUBLIC_GOOGLE_FORM_URL)}
                      disabled={inspectingPublic}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-slate-200 cursor-pointer"
                    >
                      Inspect Connected IT SUPPORT Feedback Form
                    </button>
                  </div>
                  {publicInspection && (
                    <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs dark:border-[#1c233a] dark:bg-[#080a12] space-y-2">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        Public Form Status:{' '}
                        <span
                          className={
                            publicInspection.acceptingResponses
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-amber-400'
                          }
                        >
                          {publicInspection.acceptingResponses
                            ? 'Open & Accepting Responses'
                            : 'Closed or Restricted'}
                        </span>
                      </p>
                      {publicInspection.statusReason && (
                        <p className="text-slate-600 dark:text-slate-300">
                          {publicInspection.statusReason}
                        </p>
                      )}
                      {publicInspection.fields.length > 0 && (
                        <ul className="space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                          {publicInspection.fields.map((f) => (
                            <li key={f.entryId}>
                              {f.title}: <strong>{f.entryId}</strong>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-[#181e31] pb-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1 min-w-0">
                      <h2 className="font-['Sora',sans-serif] text-xl font-bold text-slate-900 dark:text-white break-words">
                        {selectedForm.info?.title || 'Untitled Form'}
                      </h2>
                      {selectedForm.info?.description && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                          {selectedForm.info.description}
                        </p>
                      )}
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Form ID: {selectedForm.formId}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {selectedForm.responderUri && (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleCopyResponderUri(selectedForm.responderUri!)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-sky-600 dark:border-[#242c46] dark:bg-[#131829] dark:text-white cursor-pointer"
                          >
                            {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                            <span>{copiedId ? 'Copied URL' : 'Copy Form URL'}</span>
                          </button>
                          <a
                            href={selectedForm.responderUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-600/40 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 dark:border-[#27d3f0]/40 dark:bg-[#27d3f0]/10 dark:text-[#27d3f0]"
                          >
                            <span>Open Live Form</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={requestTrashSelectedForm}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Move to Trash</span>
                      </button>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-[#181e31] pb-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('questions')}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                        activeTab === 'questions'
                          ? 'bg-slate-900 text-white dark:bg-[#27d3f0] dark:text-[#06070d]'
                          : 'bg-slate-100 text-slate-700 dark:bg-[#131829] dark:text-slate-300'
                      }`}
                    >
                      Questions ({selectedForm.items?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('responses')}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                        activeTab === 'responses'
                          ? 'bg-slate-900 text-white dark:bg-[#27d3f0] dark:text-[#06070d]'
                          : 'bg-slate-100 text-slate-700 dark:bg-[#131829] dark:text-slate-300'
                      }`}
                    >
                      Responses ({responses.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('edit')}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                        activeTab === 'edit'
                          ? 'bg-slate-900 text-white dark:bg-[#27d3f0] dark:text-[#06070d]'
                          : 'bg-slate-100 text-slate-700 dark:bg-[#131829] dark:text-slate-300'
                      }`}
                    >
                      Edit &amp; Add Question
                    </button>
                  </div>

                  {activeTab === 'questions' && (
                    <div className="space-y-4">
                      {publicInspection && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1c233a] dark:bg-[#080a12] p-4 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              Public Submission Status:{' '}
                              <span
                                className={
                                  publicInspection.acceptingResponses
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-amber-400'
                                }
                              >
                                {publicInspection.acceptingResponses
                                  ? 'Open & Public'
                                  : 'Closed or Restricted'}
                              </span>
                            </p>
                            {selectedForm.responderUri && (
                              <button
                                type="button"
                                onClick={() =>
                                  void inspectPublicResponderUrl(selectedForm.responderUri!)
                                }
                                disabled={inspectingPublic}
                                className="text-xs font-semibold text-sky-700 dark:text-[#27d3f0] hover:underline cursor-pointer"
                              >
                                {inspectingPublic ? 'Inspecting...' : 'Re-check Live Entry IDs'}
                              </button>
                            )}
                          </div>
                          {publicInspection.statusReason && (
                            <p className="text-xs text-slate-600 dark:text-slate-300">
                              {publicInspection.statusReason}
                            </p>
                          )}
                          {publicInspection.fields.length > 0 && (
                            <ul className="space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                              {publicInspection.fields.map((f) => (
                                <li key={f.entryId}>
                                  {f.title}: <strong>{f.entryId}</strong>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {(selectedForm.items || []).length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          This form currently has no questions. Switch to &ldquo;Edit &amp; Add Question&rdquo; to add fields.
                        </p>
                      ) : (
                        (selectedForm.items || []).map((item, idx) => (
                          <div
                            key={item.itemId || idx}
                            className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1c233a] dark:bg-[#080a12] p-4 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                {idx + 1}. {item.title || 'Untitled Question'}
                              </p>
                              {item.questionItem?.question?.required && (
                                <span className="font-mono text-[11px] font-semibold text-rose-600 dark:text-amber-400">
                                  Required
                                </span>
                              )}
                            </div>
                            {item.questionItem?.question?.questionId && (
                              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                Question ID: {item.questionItem.question.questionId}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'responses' && (
                    <div className="space-y-3">
                      {responses.length === 0 ? (
                        <div className="py-8 text-center space-y-2">
                          <MessageSquare className="mx-auto h-7 w-7 text-slate-400" />
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            No submissions recorded on this form yet.
                          </p>
                        </div>
                      ) : (
                        responses.map((resp) => (
                          <div
                            key={resp.responseId}
                            className="rounded-xl border border-slate-200 bg-slate-50 dark:border-[#1c233a] dark:bg-[#080a12] p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono">Response: {resp.responseId}</span>
                              {resp.lastSubmittedTime && (
                                <span>{new Date(resp.lastSubmittedTime).toLocaleString()}</span>
                              )}
                            </div>
                            <dl className="space-y-2 text-sm">
                              {Object.entries(resp.answers || {}).map(([qId, ans]) => {
                                const textVals =
                                  ans.textAnswers?.answers
                                    ?.map((a) => a.value || '')
                                    .filter(Boolean)
                                    .join(', ') || '—';
                                return (
                                  <div key={qId} className="border-t border-slate-200/70 dark:border-[#181e31] pt-1.5">
                                    <dt className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                      {questionTitleById.get(qId) || `Question ${qId}`}
                                    </dt>
                                    <dd className="text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                                      {textVals}
                                    </dd>
                                  </div>
                                );
                              })}
                            </dl>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {activeTab === 'edit' && (
                    <form onSubmit={requestUpdateSelectedForm} className="space-y-4">
                      <div>
                        <label
                          htmlFor="edit-form-title"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Form Title
                        </label>
                        <input
                          id="edit-form-title"
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-[#242c46] dark:bg-[#070911] dark:text-white"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-form-desc"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Form Description
                        </label>
                        <textarea
                          id="edit-form-desc"
                          rows={2}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-[#242c46] dark:bg-[#070911] dark:text-white"
                        />
                      </div>

                      <div className="border-t border-slate-200 dark:border-[#181e31] pt-4 space-y-3">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          Optional: Add a New Question
                        </p>
                        <input
                          type="text"
                          value={newQuestionTitle}
                          onChange={(e) => setNewQuestionTitle(e.target.value)}
                          placeholder="e.g., Operating System / Category"
                          className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-[#242c46] dark:bg-[#070911] dark:text-white"
                        />
                        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700 dark:text-slate-300">
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newQuestionParagraph}
                              onChange={(e) => setNewQuestionParagraph(e.target.checked)}
                            />
                            <span>Multiline paragraph answer</span>
                          </label>
                          <label className="inline-flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={newQuestionRequired}
                              onChange={(e) => setNewQuestionRequired(e.target.checked)}
                            />
                            <span>Required field</span>
                          </label>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="rounded-xl bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] px-5 py-2.5 text-sm font-bold text-white dark:text-[#06070d] cursor-pointer"
                      >
                        Review &amp; Save Changes
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Mandatory User Confirmation Dialog for Workspace Mutations / Deletions */}
      {pendingAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="workspace-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white dark:border-[#263154] dark:bg-[#0d101b] p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  pendingAction.destructive
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                    : 'bg-sky-100 text-sky-700 dark:bg-[#27d3f0]/20 dark:text-[#27d3f0]'
                }`}
              >
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3
                  id="workspace-confirm-title"
                  className="font-['Sora',sans-serif] text-base font-bold text-slate-900 dark:text-white"
                >
                  {pendingAction.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pendingAction.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={executingMutation}
                onClick={() => setPendingAction(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-slate-400 dark:border-[#242c46] dark:bg-[#131829] dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={executingMutation}
                onClick={() => void runConfirmedAction()}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ${
                  pendingAction.destructive
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-gradient-to-r from-[#6d4aff] to-[#0284c7] dark:from-[#8b6cff] dark:to-[#27d3f0] text-white dark:text-[#06070d]'
                }`}
              >
                {executingMutation && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{pendingAction.confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
