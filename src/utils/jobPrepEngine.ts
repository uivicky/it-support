import { ALL_ISSUES } from '../data/issuesIndex';
import {
  ATS_RESUME_CHECKLIST,
  JOB_PREP_MODULES,
  JOB_PREP_QUESTIONS,
  JobPrepModuleId,
  JobPrepQuestion,
} from '../data/jobPrepData';
import { SIMULATOR_SCENARIOS } from '../data/simulatorData';
import { LearningProgressState } from './gamification';
import { SkillAssessmentReport } from './skillAssessmentEngine';

export const JOB_PREP_STORAGE_KEY = 'itsupport_job_prep_v1';
export const JOB_PREP_UPDATED_EVENT = 'itsupport-job-prep-updated';

export interface JobPrepProgressState {
  reviewedQuestionIds: string[];
  bookmarkedQuestionIds: string[];
  checkedAtsIds: string[];
  lastModuleId: JobPrepModuleId;
  lastPracticeQuestionId: string | null;
}

export interface JobPrepRecommendation {
  id: string;
  moduleId: Exclude<JobPrepModuleId, 'all'>;
  title: string;
  reason: string;
  actionLabel: string;
  actionRoute: string;
  source: 'Skill Assessment' | 'Career Roadmap' | 'Recent Runbooks' | 'Workplace Simulator' | 'Starter Path';
}

const VALID_QUESTION_IDS = new Set(JOB_PREP_QUESTIONS.map((q) => q.id));
const VALID_ATS_IDS = new Set(ATS_RESUME_CHECKLIST.map((item) => item.id));
const VALID_MODULE_IDS = new Set<JobPrepModuleId>([
  'all',
  ...JOB_PREP_MODULES.map((m) => m.id),
]);

function filterValidUniqueStrings(value: unknown, validSet: Set<string>): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && validSet.has(item) && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function createInitialJobPrepState(): JobPrepProgressState {
  return {
    reviewedQuestionIds: [],
    bookmarkedQuestionIds: [],
    checkedAtsIds: [],
    lastModuleId: 'all',
    lastPracticeQuestionId: JOB_PREP_QUESTIONS[0]?.id ?? null,
  };
}

export function sanitizeJobPrepState(raw: unknown): JobPrepProgressState {
  const base = createInitialJobPrepState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const lastModuleId =
    typeof obj.lastModuleId === 'string' && VALID_MODULE_IDS.has(obj.lastModuleId as JobPrepModuleId)
      ? (obj.lastModuleId as JobPrepModuleId)
      : 'all';

  const lastPracticeQuestionId =
    typeof obj.lastPracticeQuestionId === 'string' && VALID_QUESTION_IDS.has(obj.lastPracticeQuestionId)
      ? obj.lastPracticeQuestionId
      : base.lastPracticeQuestionId;

  return {
    reviewedQuestionIds: filterValidUniqueStrings(obj.reviewedQuestionIds, VALID_QUESTION_IDS),
    bookmarkedQuestionIds: filterValidUniqueStrings(obj.bookmarkedQuestionIds, VALID_QUESTION_IDS),
    checkedAtsIds: filterValidUniqueStrings(obj.checkedAtsIds, VALID_ATS_IDS),
    lastModuleId,
    lastPracticeQuestionId,
  };
}

export function loadJobPrepProgress(): JobPrepProgressState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialJobPrepState();
  }
  try {
    const raw = window.localStorage.getItem(JOB_PREP_STORAGE_KEY);
    if (!raw) return createInitialJobPrepState();
    return sanitizeJobPrepState(JSON.parse(raw));
  } catch {
    return createInitialJobPrepState();
  }
}

export function saveJobPrepProgress(state: JobPrepProgressState): JobPrepProgressState {
  const sanitized = sanitizeJobPrepState(state);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(JOB_PREP_STORAGE_KEY, JSON.stringify(sanitized));
      window.dispatchEvent(new CustomEvent(JOB_PREP_UPDATED_EVENT));
    } catch {
      // Ignore storage quota or private mode failures gracefully
    }
  }
  return sanitized;
}

export function clearJobPrepStorage(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(JOB_PREP_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(JOB_PREP_UPDATED_EVENT));
    } catch {
      // Ignore errors
    }
  }
}

export function toggleJobPrepReviewed(
  state: JobPrepProgressState,
  questionId: string
): JobPrepProgressState {
  if (!VALID_QUESTION_IDS.has(questionId)) return state;
  const exists = state.reviewedQuestionIds.includes(questionId);
  return saveJobPrepProgress({
    ...state,
    reviewedQuestionIds: exists
      ? state.reviewedQuestionIds.filter((id) => id !== questionId)
      : [...state.reviewedQuestionIds, questionId],
  });
}

export function toggleJobPrepBookmark(
  state: JobPrepProgressState,
  questionId: string
): JobPrepProgressState {
  if (!VALID_QUESTION_IDS.has(questionId)) return state;
  const exists = state.bookmarkedQuestionIds.includes(questionId);
  return saveJobPrepProgress({
    ...state,
    bookmarkedQuestionIds: exists
      ? state.bookmarkedQuestionIds.filter((id) => id !== questionId)
      : [...state.bookmarkedQuestionIds, questionId],
  });
}

export function toggleAtsChecklistItem(
  state: JobPrepProgressState,
  atsId: string
): JobPrepProgressState {
  if (!VALID_ATS_IDS.has(atsId)) return state;
  const exists = state.checkedAtsIds.includes(atsId);
  return saveJobPrepProgress({
    ...state,
    checkedAtsIds: exists
      ? state.checkedAtsIds.filter((id) => id !== atsId)
      : [...state.checkedAtsIds, atsId],
  });
}

function mapDomainToModuleId(domain: string): Exclude<JobPrepModuleId, 'all'> {
  const lower = domain.toLowerCase();
  if (lower.includes('network') || lower.includes('dns')) return 'networking';
  if (lower.includes('active directory') || lower.includes('group policy')) return 'active-directory';
  if (lower.includes('microsoft 365') || lower.includes('outlook')) return 'microsoft-365';
  if (lower.includes('windows')) return 'windows-troubleshooting';
  if (lower.includes('hardware') || lower.includes('printer')) return 'desktop-support';
  return 'scenario-based';
}

function mapRoadmapToModuleId(roadmapId?: string): Exclude<JobPrepModuleId, 'all'> {
  switch (roadmapId) {
    case 'desktop-support-engineer':
      return 'desktop-support';
    case 'windows-support':
      return 'windows-troubleshooting';
    case 'networking':
      return 'networking';
    case 'active-directory':
      return 'active-directory';
    case 'microsoft-365-administrator':
      return 'microsoft-365';
    case 'system-administrator':
    case 'linux':
      return 'scenario-based';
    default:
      return 'helpdesk';
  }
}

export function filterJobPrepQuestions(params: {
  moduleId: JobPrepModuleId;
  difficulty: 'All' | 'Entry-Level' | 'Intermediate';
  searchQuery: string;
  bookmarkedOnly?: boolean;
  bookmarkedIds?: string[];
}): JobPrepQuestion[] {
  const q = params.searchQuery.trim().toLowerCase();
  const bookmarkSet = new Set(params.bookmarkedIds || []);

  return JOB_PREP_QUESTIONS.filter((item) => {
    if (
      params.moduleId !== 'all' &&
      params.moduleId !== 'resume-guide' &&
      params.moduleId !== 'portfolio-guide' &&
      item.moduleId !== params.moduleId
    ) {
      return false;
    }
    if (params.difficulty !== 'All' && item.difficulty !== params.difficulty) {
      return false;
    }
    if (params.bookmarkedOnly && !bookmarkSet.has(item.id)) {
      return false;
    }
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.topicTag.toLowerCase().includes(q) ||
      item.technicalAnswer.toLowerCase().includes(q) ||
      item.beginnerExplanation.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

export function buildJobPrepRecommendations(params: {
  progress: LearningProgressState;
  savedAssessment: SkillAssessmentReport | null;
  jobPrepState: JobPrepProgressState;
}): JobPrepRecommendation[] {
  const { progress, savedAssessment, jobPrepState } = params;
  const recommendations: JobPrepRecommendation[] = [];
  const addedModules = new Set<string>();

  // 1. Real Skill Assessment top weakest domain tie-in
  if (savedAssessment && savedAssessment.weakestDomains.length > 0) {
    const weak = savedAssessment.weakestDomains[0];
    const modId = mapDomainToModuleId(weak.domain);
    addedModules.add(modId);
    const modMeta = JOB_PREP_MODULES.find((m) => m.id === modId);
    recommendations.push({
      id: `rec-assess-${modId}`,
      moduleId: modId,
      title: modMeta ? modMeta.title : `${weak.domain} Interview Prep`,
      reason: `Your saved Skill Assessment scored ${weak.percent}% (${weak.correct}/${weak.total}) in ${weak.domain}. Practice structured interview answers and commands here.`,
      actionLabel: `Practice ${modMeta?.shortTitle || weak.domain} Q&As`,
      actionRoute: `/job-preparation?module=${modId}`,
      source: 'Skill Assessment',
    });
  }

  // 2. Active Career Roadmap tie-in
  if (progress.targetRoadmapId) {
    const modId = mapRoadmapToModuleId(progress.targetRoadmapId);
    if (!addedModules.has(modId)) {
      addedModules.add(modId);
      const modMeta = JOB_PREP_MODULES.find((m) => m.id === modId);
      recommendations.push({
        id: `rec-roadmap-${modId}`,
        moduleId: modId,
        title: `Aligned With Your Focus Roadmap: ${modMeta?.shortTitle || 'Helpdesk'}`,
        reason: `Matches your selected career target (${progress.targetRoadmapId.replace(/-/g, ' ')}). Drill scenario questions and ticket follow-ups for that role.`,
        actionLabel: `Open ${modMeta?.shortTitle || 'Role'} Questions`,
        actionRoute: `/job-preparation?module=${modId}`,
        source: 'Career Roadmap',
      });
    }
  }

  // 3. Recently viewed Runbooks -> convert reading into spoken interview answers
  const recentIds = progress.recentIssueIds || [];
  if (recentIds.length > 0) {
    const recentIssue = ALL_ISSUES.find((item) => item.id === recentIds[0]);
    if (recentIssue) {
      const modId = mapDomainToModuleId(recentIssue.category);
      if (!addedModules.has(modId)) {
        addedModules.add(modId);
        recommendations.push({
          id: `rec-runbook-${modId}`,
          moduleId: modId,
          title: `Explain Recent Runbook Out Loud: ${recentIssue.category}`,
          reason: `You recently opened "${recentIssue.title}". Practice explaining that exact root cause & verification flow in an interview setting.`,
          actionLabel: 'Practice Matching Interview Q&As',
          actionRoute: `/job-preparation?module=${modId}`,
          source: 'Recent Runbooks',
        });
      }
    }
  }

  // 4. Unsolved Simulator Ticket tie-in for hands-on credibility
  const solvedSet = new Set(progress.solvedScenarioIds || []);
  const nextUnsolvedTicket = SIMULATOR_SCENARIOS.find((t) => !solvedSet.has(t.id));
  if (nextUnsolvedTicket && recommendations.length < 4) {
    recommendations.push({
      id: `rec-sim-${nextUnsolvedTicket.id}`,
      moduleId: 'scenario-based',
      title: `Pair With Live Ticket: ${nextUnsolvedTicket.ticketNumber}`,
      reason: `Solving "${nextUnsolvedTicket.title}" in the Workplace Simulator gives you a concrete troubleshooting story to cite during HR & technical interviews.`,
      actionLabel: 'Solve Ticket in Simulator',
      actionRoute: `/simulator?ticket=${nextUnsolvedTicket.id}`,
      source: 'Workplace Simulator',
    });
  }

  // 5. Add secondary weakest domain if space remains
  if (
    recommendations.length < 4 &&
    savedAssessment &&
    savedAssessment.weakestDomains.length > 1
  ) {
    const secondWeak = savedAssessment.weakestDomains[1];
    const modId = mapDomainToModuleId(secondWeak.domain);
    if (!addedModules.has(modId)) {
      addedModules.add(modId);
      const modMeta = JOB_PREP_MODULES.find((m) => m.id === modId);
      recommendations.push({
        id: `rec-assess-${modId}`,
        moduleId: modId,
        title: modMeta ? modMeta.title : `${secondWeak.domain} Interview Prep`,
        reason: `Your Skill Assessment scored ${secondWeak.percent}% (${secondWeak.correct}/${secondWeak.total}) in ${secondWeak.domain}.`,
        actionLabel: `Practice ${modMeta?.shortTitle || secondWeak.domain} Q&As`,
        actionRoute: `/job-preparation?module=${modId}`,
        source: 'Skill Assessment',
      });
    }
  }

  // 5. Fallback / Resume & Starter Path when learner has minimal history
  if (recommendations.length === 0) {
    recommendations.push(
      {
        id: 'rec-starter-helpdesk',
        moduleId: 'helpdesk',
        title: 'Start With Helpdesk & Networking Fundamentals',
        reason:
          'New to interview prep here? Practice L1 triage, DHCP 169.254, DNS isolation, and Active Directory password safety first.',
        actionLabel: 'Start Helpdesk Practice',
        actionRoute: '/job-preparation?module=helpdesk',
        source: 'Starter Path',
      },
      {
        id: 'rec-starter-assess',
        moduleId: 'networking',
        title: 'Identify Weak Domains via 6-Domain Assessment',
        reason:
          'Take the free 18-question Skill Assessment to automatically personalize which interview topics need review first.',
        actionLabel: 'Take Skill Assessment',
        actionRoute: '/skill-assessment',
        source: 'Starter Path',
      }
    );
  }

  if (jobPrepState.checkedAtsIds.length < ATS_RESUME_CHECKLIST.length && recommendations.length < 4) {
    recommendations.push({
      id: 'rec-ats-resume',
      moduleId: 'resume-guide',
      title: 'Review ATS Resume Checklist & Build Export',
      reason: `${jobPrepState.checkedAtsIds.length}/${ATS_RESUME_CHECKLIST.length} ATS resume checks completed. Upgrade weak bullets before applying.`,
      actionLabel: 'Open ATS Guide',
      actionRoute: '/job-preparation?module=resume-guide',
      source: 'Starter Path',
    });
  }

  return recommendations.slice(0, 4);
}
