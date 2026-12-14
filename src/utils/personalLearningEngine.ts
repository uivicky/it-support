/**
 * IT SUPPORT — Personal Learning Recommendation & Summary Engine (/my-learning)
 * Computes real progress aggregations and practical next-step recommendations
 * exclusively from local browser history and real platform datasets (zero fake metrics).
 */

import { ALL_ISSUES } from '../data/issuesIndex';
import { BEGINNER_LESSONS, BeginnerLesson } from '../data/beginnerLessonsData';
import { CAREER_ROADMAPS } from '../data/careerRoadmapsData';
import { ROADMAP_13_STAGES } from '../data/networkingLessonsAndRoadmap13';
import { QUIZ_MODES } from '../data/quizzesData';
import { SIMULATOR_SCENARIOS, SimulatorScenario } from '../data/simulatorData';
import { ADVANCED_LAB_MODULES, AdvancedLabModule } from '../data/advancedLabsData';
import { ITIssue } from '../types';
import { resolveTopicMapping } from './contentDiscovery';
import { getWeeklyActivityCount, LearningProgressState } from './gamification';
import {
  AssessmentDomain,
  DOMAIN_RECOMMENDATION_MAP,
  SkillAssessmentReport,
} from './skillAssessmentEngine';

export const NETWORKING_LESSON_IDS = [
  'what-is-an-ip-address',
  'what-is-wifi',
  'what-is-a-router',
  'what-is-a-modem',
  'what-is-the-internet',
  'what-is-a-server',
  'what-is-a-network',
  'what-is-dns',
  'what-is-dhcp',
] as const;

const DOMAIN_BEGINNER_LESSON_MAP: Record<AssessmentDomain, string> = {
  Windows: 'what-is-an-operating-system',
  Networking: 'what-is-dns',
  Hardware: 'what-is-ram',
  'Active Directory': 'what-is-active-directory',
  'Microsoft 365': 'what-is-cloud-computing',
  Troubleshooting: 'how-to-think-like-it-support',
};

export interface PersonalRecommendation {
  id: string;
  category:
    | 'Continue'
    | 'Simulator'
    | 'Roadmap'
    | 'Assessment Focus'
    | 'Foundation'
    | 'Tools';
  title: string;
  reason: string;
  to: string;
  ctaLabel: string;
  badgeLabel: string;
}

export interface QuizScoreSummaryItem {
  modeId: string;
  title: string;
  bestScore: number;
  total: number;
  percent: number;
  attempts: number;
}

export interface CareerTrackSummary {
  id: string;
  title: string;
  shortTitle: string;
  route: string;
  estimatedDuration: string;
  completedPhases: number;
  totalPhases: number;
  percent: number;
  isTarget: boolean;
  nextPhaseTitle: string | null;
}

export interface PersonalLearningSummary {
  hasAnyLearningHistory: boolean;
  recentIssues: ITIssue[];
  bookmarkedIssues: ITIssue[];
  completedLessons: BeginnerLesson[];
  nextLesson: BeginnerLesson;
  isResumingLesson: boolean;
  quizResults: QuizScoreSummaryItem[];
  solvedScenarios: SimulatorScenario[];
  remainingScenarios: SimulatorScenario[];
  nextUnsolvedScenario: SimulatorScenario | null;
  completedAdvancedLabs: AdvancedLabModule[];
  remainingAdvancedLabs: AdvancedLabModule[];
  nextUnsolvedAdvancedLab: AdvancedLabModule | null;
  careerTracks: CareerTrackSummary[];
  targetTrack: CareerTrackSummary;
  roadmap13CompletedCount: number;
  roadmap13TotalCount: number;
  weeklyCompletedCount: number;
  weeklyGoalTarget: number;
  weeklyGoalPercent: number;
}

export function computePersonalLearningSummary(
  progress: LearningProgressState,
  savedAssessment: SkillAssessmentReport | null
): PersonalLearningSummary {
  const issueById = new Map(ALL_ISSUES.map((item) => [item.id, item]));

  const recentIssues = (progress.recentIssueIds || [])
    .map((id) => issueById.get(id))
    .filter((item): item is ITIssue => Boolean(item));

  const bookmarkedIssues = (progress.bookmarkedIssueIds || [])
    .map((id) => issueById.get(id))
    .filter((item): item is ITIssue => Boolean(item));

  const completedLessonSet = new Set(progress.completedLessonIds || []);
  const completedLessons = BEGINNER_LESSONS.filter((l) => completedLessonSet.has(l.id));

  const lastVisited = progress.lastVisitedLessonId
    ? BEGINNER_LESSONS.find((l) => l.id === progress.lastVisitedLessonId)
    : undefined;
  const firstUnfinishedLesson =
    BEGINNER_LESSONS.find((l) => !completedLessonSet.has(l.id)) || BEGINNER_LESSONS[0];

  const isResumingLesson = Boolean(lastVisited && !completedLessonSet.has(lastVisited.id));
  const nextLesson = isResumingLesson && lastVisited ? lastVisited : firstUnfinishedLesson;

  const quizResults: QuizScoreSummaryItem[] = Object.entries(progress.completedQuizModes || {})
    .filter(([modeId, entry]) => modeId !== 'daily-spot' && entry && entry.total > 0)
    .map(([modeId, entry]) => {
      const cfg = QUIZ_MODES.find((m) => m.id === modeId);
      const percent = Math.min(100, Math.round((entry.bestScore / entry.total) * 100));
      return {
        modeId,
        title: cfg?.title || modeId,
        bestScore: entry.bestScore,
        total: entry.total,
        percent,
        attempts: entry.attempts || 1,
      };
    });

  const solvedSet = new Set(progress.solvedScenarioIds || []);
  const solvedScenarios = SIMULATOR_SCENARIOS.filter((s) => solvedSet.has(s.id));
  const remainingScenarios = SIMULATOR_SCENARIOS.filter((s) => !solvedSet.has(s.id));
  const nextUnsolvedScenario = remainingScenarios[0] || null;

  const completedLabSet = new Set(progress.completedAdvancedLabIds || []);
  const completedAdvancedLabs = ADVANCED_LAB_MODULES.filter((l) => completedLabSet.has(l.id));
  const remainingAdvancedLabs = ADVANCED_LAB_MODULES.filter((l) => !completedLabSet.has(l.id));
  const nextUnsolvedAdvancedLab = remainingAdvancedLabs[0] || null;

  const completedStagesSet = new Set(progress.completedRoadmapStageIds || []);
  const targetId = progress.targetRoadmapId || 'help-desk-engineer';

  const careerTracks: CareerTrackSummary[] = CAREER_ROADMAPS.map((track) => {
    const completedPhases = track.phases.filter((p) => completedStagesSet.has(p.id)).length;
    const totalPhases = track.phases.length;
    const percent = totalPhases > 0 ? Math.round((completedPhases / totalPhases) * 100) : 0;
    const nextPhase = track.phases.find((p) => !completedStagesSet.has(p.id)) || null;
    return {
      id: track.id,
      title: track.title,
      shortTitle: track.shortTitle,
      route: track.route,
      estimatedDuration: track.estimatedDuration,
      completedPhases,
      totalPhases,
      percent,
      isTarget: track.id === targetId,
      nextPhaseTitle: nextPhase ? nextPhase.title : null,
    };
  });

  const targetTrack =
    careerTracks.find((t) => t.isTarget) || careerTracks[0];

  const roadmap13CompletedCount = ROADMAP_13_STAGES.filter((s) =>
    completedStagesSet.has(s.id)
  ).length;

  const weeklyCompletedCount = getWeeklyActivityCount(progress);
  const weeklyGoalTarget = progress.weeklyGoalTarget || 5;
  const weeklyGoalPercent = Math.min(
    100,
    Math.round((weeklyCompletedCount / Math.max(1, weeklyGoalTarget)) * 100)
  );

  const hasAnyLearningHistory = Boolean(
    recentIssues.length > 0 ||
      bookmarkedIssues.length > 0 ||
      completedLessons.length > 0 ||
      Boolean(progress.lastVisitedLessonId) ||
      (progress.exploredLabIds || []).length > 0 ||
      quizResults.length > 0 ||
      solvedScenarios.length > 0 ||
      completedAdvancedLabs.length > 0 ||
      (progress.practicedCommands || []).length > 0 ||
      completedStagesSet.size > 0 ||
      (progress.readIssueIds || []).length > 0 ||
      Boolean(savedAssessment)
  );

  return {
    hasAnyLearningHistory,
    recentIssues,
    bookmarkedIssues,
    completedLessons,
    nextLesson,
    isResumingLesson,
    quizResults,
    solvedScenarios,
    remainingScenarios,
    nextUnsolvedScenario,
    completedAdvancedLabs,
    remainingAdvancedLabs,
    nextUnsolvedAdvancedLab,
    careerTracks,
    targetTrack,
    roadmap13CompletedCount,
    roadmap13TotalCount: ROADMAP_13_STAGES.length,
    weeklyCompletedCount,
    weeklyGoalTarget,
    weeklyGoalPercent,
  };
}

export function buildPersonalLearningRecommendations(params: {
  progress: LearningProgressState;
  savedAssessment: SkillAssessmentReport | null;
}): PersonalRecommendation[] {
  const { progress, savedAssessment } = params;
  const summary = computePersonalLearningSummary(progress, savedAssessment);
  const recommendations: PersonalRecommendation[] = [];
  const seenRoutes = new Set<string>();

  const pushUnique = (item: PersonalRecommendation) => {
    if (seenRoutes.has(item.to) || recommendations.length >= 6) return;
    seenRoutes.add(item.to);
    recommendations.push(item);
  };

  // 1. Based on recently viewed runbooks -> suggest related simulator ticket, tool, or roadmap
  if (summary.recentIssues.length > 0) {
    const latestIssue = summary.recentIssues[0];
    const mapping = resolveTopicMapping(latestIssue);
    const matchedScenario = SIMULATOR_SCENARIOS.find((s) => s.id === mapping.ticketId);
    const isTicketSolved = progress.solvedScenarioIds.includes(mapping.ticketId);

    if (matchedScenario && !isTicketSolved) {
      pushUnique({
        id: `rec-sim-from-${latestIssue.id}`,
        category: 'Simulator',
        title: `Practice ${matchedScenario.ticketNumber}: ${matchedScenario.title}`,
        reason: `Recommended because you recently viewed "${latestIssue.title}".`,
        to: `/simulator?ticket=${matchedScenario.id}`,
        ctaLabel: 'Open Ticket Simulator',
        badgeLabel: matchedScenario.difficulty,
      });
    } else {
      pushUnique({
        id: `rec-tool-from-${latestIssue.id}`,
        category: 'Tools',
        title: mapping.labLabel,
        reason: `Hands-on companion to your recent "${latestIssue.title}" runbook.`,
        to: mapping.labTo,
        ctaLabel: 'Open Interactive Practice',
        badgeLabel: mapping.topicLabel,
      });
    }
  }

  // 2. Weakest Skill Assessment domain -> suggest matched beginner lesson, guide, or practice ticket
  if (savedAssessment && savedAssessment.weakestDomains.length > 0) {
    const weakest = savedAssessment.weakestDomains[0];
    const domainRec = DOMAIN_RECOMMENDATION_MAP[weakest.domain];
    const targetLessonId = DOMAIN_BEGINNER_LESSON_MAP[weakest.domain];
    const matchedLesson = BEGINNER_LESSONS.find((l) => l.id === targetLessonId);

    if (matchedLesson && !progress.completedLessonIds.includes(matchedLesson.id)) {
      pushUnique({
        id: `rec-assess-lesson-${weakest.domain}`,
        category: 'Assessment Focus',
        title: `Lesson ${matchedLesson.number}: ${matchedLesson.title}`,
        reason: `Your Skill Assessment scored ${weakest.domain} at ${weakest.percent}% (${weakest.band}). Strengthen the core concept here.`,
        to: `/beginners?lesson=${matchedLesson.id}`,
        ctaLabel: 'Review Concept Lesson',
        badgeLabel: `${weakest.domain} · ${weakest.percent}%`,
      });
    } else if (domainRec) {
      pushUnique({
        id: `rec-assess-practice-${weakest.domain}`,
        category: 'Assessment Focus',
        title: domainRec.practiceLabel,
        reason: `Recommended to raise your ${weakest.domain} score (${weakest.percent}% in your Skill Assessment).`,
        to: domainRec.practiceRoute,
        ctaLabel: 'Practice Weakest Area',
        badgeLabel: `${weakest.domain} · ${weakest.percent}%`,
      });
    }
  }

  // 3. Completed networking lessons -> highlight Network Support Engineer Roadmap
  const completedNetworkingCount = NETWORKING_LESSON_IDS.filter((id) =>
    progress.completedLessonIds.includes(id)
  ).length;
  if (completedNetworkingCount > 0) {
    const netTrack = summary.careerTracks.find((t) => t.id === 'networking');
    if (netTrack && netTrack.percent < 100) {
      pushUnique({
        id: 'rec-networking-roadmap',
        category: 'Roadmap',
        title: netTrack.title,
        reason: `You completed ${completedNetworkingCount} networking ${
          completedNetworkingCount === 1 ? 'lesson' : 'lessons'
        }—continue with the structured Networking track.`,
        to: netTrack.route,
        ctaLabel: 'Open Networking Roadmap',
        badgeLabel: `${netTrack.completedPhases}/${netTrack.totalPhases} phases`,
      });
    }
  }

  // 4. Incomplete workplace simulator scenario or interactive lab -> continue practical triage
  if (summary.solvedScenarios.length > 0 && summary.nextUnsolvedScenario) {
    const nextTicket = summary.nextUnsolvedScenario;
    pushUnique({
      id: `rec-next-ticket-${nextTicket.id}`,
      category: 'Simulator',
      title: `Continue Simulator: ${nextTicket.ticketNumber} — ${nextTicket.title}`,
      reason: `You have resolved ${summary.solvedScenarios.length} of ${SIMULATOR_SCENARIOS.length} helpdesk tickets.`,
      to: `/simulator?ticket=${nextTicket.id}`,
      ctaLabel: 'Solve Next Ticket',
      badgeLabel: nextTicket.relatedCategory,
    });
  } else if (summary.nextUnsolvedAdvancedLab) {
    const nextLab = summary.nextUnsolvedAdvancedLab;
    pushUnique({
      id: `rec-next-lab-${nextLab.id}`,
      category: 'Simulator',
      title: `Interactive Lab ${nextLab.ticketNumber}: ${nextLab.shortTitle}`,
      reason:
        summary.completedAdvancedLabs.length > 0
          ? `You completed ${summary.completedAdvancedLabs.length} of ${ADVANCED_LAB_MODULES.length} interactive support labs.`
          : 'Practice hands-on troubleshooting in a safe browser sandbox console.',
      to: `/simulator?mode=labs&lab=${nextLab.id}`,
      ctaLabel: 'Launch Interactive Lab',
      badgeLabel: nextLab.difficulty,
    });
  }

  // 5. Started or next beginner lesson
  if (summary.completedLessons.length < BEGINNER_LESSONS.length) {
    const lesson = summary.nextLesson;
    pushUnique({
      id: `rec-lesson-${lesson.id}`,
      category: summary.isResumingLesson ? 'Continue' : 'Foundation',
      title: `Lesson ${lesson.number}: ${lesson.title}`,
      reason: summary.isResumingLesson
        ? 'Pick up right where you left off in Beginner IT Foundations.'
        : summary.completedLessons.length > 0
        ? `Next step in your ${BEGINNER_LESSONS.length}-lesson IT foundation track.`
        : 'Start with a clear, jargon-free foundation lesson (~4 min).',
      to: `/beginners?lesson=${lesson.id}`,
      ctaLabel: summary.isResumingLesson ? 'Resume Lesson' : 'Start Lesson',
      badgeLabel: lesson.chapter,
    });
  }

  // 6. Target Career Roadmap next phase
  if (summary.targetTrack.percent < 100) {
    pushUnique({
      id: `rec-target-track-${summary.targetTrack.id}`,
      category: 'Roadmap',
      title: summary.targetTrack.title,
      reason: summary.targetTrack.nextPhaseTitle
        ? `Next phase: ${summary.targetTrack.nextPhaseTitle}.`
        : 'Continue checking off phases on your selected career track.',
      to: summary.targetTrack.route,
      ctaLabel: 'Continue Roadmap',
      badgeLabel: `${summary.targetTrack.completedPhases}/${summary.targetTrack.totalPhases} phases`,
    });
  }

  // 7. If user hasn't taken the 6-Domain Skill Assessment yet, suggest it
  if (!savedAssessment) {
    pushUnique({
      id: 'rec-skill-assessment',
      category: 'Assessment Focus',
      title: '6-Domain IT Skill Assessment',
      reason: 'Measure your current baseline across Windows, Networking, Hardware, AD, and M365 in 5 minutes.',
      to: '/skill-assessment',
      ctaLabel: 'Take Skill Assessment',
      badgeLabel: '18 Questions',
    });
  }

  // 8. Fallback for completely empty state -> guarantee helpful practical tickets & runbooks
  if (summary.nextUnsolvedScenario) {
    pushUnique({
      id: `rec-starter-sim-${summary.nextUnsolvedScenario.id}`,
      category: 'Simulator',
      title: `${summary.nextUnsolvedScenario.ticketNumber}: ${summary.nextUnsolvedScenario.title}`,
      reason: 'Practice diagnosing a realistic Level-1 helpdesk ticket step by step.',
      to: `/simulator?ticket=${summary.nextUnsolvedScenario.id}`,
      ctaLabel: 'Try Workplace Ticket',
      badgeLabel: summary.nextUnsolvedScenario.difficulty,
    });
  }

  return recommendations;
}
