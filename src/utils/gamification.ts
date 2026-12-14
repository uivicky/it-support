export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  requirementHint: string;
  accent: 'cyan' | 'purple' | 'emerald' | 'amber';
}

export interface QuizAttemptSummary {
  bestScore: number;
  total: number;
  attempts: number;
}

export interface LearningProgressState {
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  completedLessonIds: string[];
  exploredLabIds: string[];
  completedQuizModes: Record<string, QuizAttemptSummary>;
  solvedScenarioIds: string[];
  practicedCommands: string[];
  completedRoadmapStageIds: string[];
  completedAdvancedLabIds?: string[];
  readIssueIds?: string[];
  recentIssueIds?: string[];
  bookmarkedIssueIds?: string[];
  weeklyGoalTarget?: number;
  weeklyActivityDates?: Record<string, number>;
  articleFeedback?: Record<string, 'helpful' | 'not_helpful'>;
  profileName?: string;
  targetRoadmapId?: string;
  earnedBadgeIds: string[];
  lastVisitedLessonId: string | null;
}

export const GAMIFICATION_STORAGE_KEY = 'itsupport_learning_progress_v1';

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Completed your very first interactive lesson, lab, command, quiz, or simulator ticket.',
    requirementHint: 'Complete any 1 learning activity',
    accent: 'cyan',
  },
  {
    id: 'networking-explorer',
    title: 'Networking Explorer',
    description: 'Mastered core networking concepts through quizzes or IP/DNS/Router lessons.',
    requirementHint: 'Score 80%+ in Networking Quiz or finish 3 Networking lessons',
    accent: 'purple',
  },
  {
    id: 'windows-troubleshooter',
    title: 'Windows Troubleshooter',
    description: 'Proved strong Windows OS diagnostic skills across quizzes or boot/slow-PC simulations.',
    requirementHint: 'Score 80%+ in Windows Quiz or solve 2 Windows simulator tickets',
    accent: 'cyan',
  },
  {
    id: 'command-master',
    title: 'Command Master',
    description: 'Practiced 5+ real-world CLI diagnostic commands inside the Interactive Practice Terminal.',
    requirementHint: 'Run 5 unique commands in Practice Terminal',
    accent: 'emerald',
  },
  {
    id: 'it-problem-solver',
    title: 'IT Problem Solver',
    description: 'Diagnosed and resolved 3+ realistic helpdesk tickets in the Real-World IT Simulator.',
    requirementHint: 'Solve 3 Real-World IT Simulator scenarios',
    accent: 'amber',
  },
  {
    id: 'bookmark-curator',
    title: 'Knowledge Curator',
    description: 'Saved 5+ high-value troubleshooting runbooks to your personal quick-reference bookmarks.',
    requirementHint: 'Bookmark 5 IT troubleshooting articles',
    accent: 'cyan',
  },
  {
    id: 'roadmap-navigator',
    title: 'Roadmap Navigator',
    description: 'Completed 3+ career roadmap milestones toward IT certification readiness.',
    requirementHint: 'Complete 3 stages across IT Roadmaps',
    accent: 'emerald',
  },
  {
    id: 'it-support-champion',
    title: 'IT Support Champion',
    description: 'Reached 500+ XP and unlocked at least 4 core engineering badges.',
    requirementHint: 'Earn 500 XP + 4 badges',
    accent: 'purple',
  },
];

const LEVEL_TITLES = [
  'Curious Beginner',
  'Digital Explorer',
  'Helpdesk Trainee',
  'Support Apprentice',
  'L1 Troubleshooter',
  'Network Pathfinder',
  'L2 Support Specialist',
  'Systems Builder',
  'Cloud & Security Pro',
  'IT Support Champion',
];

export function createInitialProgressState(): LearningProgressState {
  return {
    xp: 0,
    streakDays: 0,
    lastActiveDate: null,
    completedLessonIds: [],
    exploredLabIds: [],
    completedQuizModes: {},
    solvedScenarioIds: [],
    practicedCommands: [],
    completedRoadmapStageIds: [],
    completedAdvancedLabIds: [],
    readIssueIds: [],
    recentIssueIds: [],
    bookmarkedIssueIds: [],
    weeklyGoalTarget: 5,
    weeklyActivityDates: {},
    articleFeedback: {},
    profileName: 'IT Learner',
    targetRoadmapId: 'help-desk-engineer',
    earnedBadgeIds: [],
    lastVisitedLessonId: null,
  };
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const xpPerLevel = 150;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));
  const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];

  return {
    level,
    title,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent,
  };
}

function getDateDiffInDays(prevIsoDate: string, nextIsoDate: string): number {
  const [py, pm, pd] = prevIsoDate.split('-').map(Number);
  const [ny, nm, nd] = nextIsoDate.split('-').map(Number);
  const utcPrev = Date.UTC(py, pm - 1, pd);
  const utcNext = Date.UTC(ny, nm - 1, nd);
  return Math.round((utcNext - utcPrev) / 86_400_000);
}

export function updateStreakForDate(
  state: LearningProgressState,
  todayIso: string
): Pick<LearningProgressState, 'streakDays' | 'lastActiveDate'> {
  if (!state.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayIso };
  }
  const diff = getDateDiffInDays(state.lastActiveDate, todayIso);
  if (diff === 0) {
    return { streakDays: Math.max(1, state.streakDays), lastActiveDate: todayIso };
  }
  if (diff === 1) {
    return { streakDays: state.streakDays + 1, lastActiveDate: todayIso };
  }
  return { streakDays: 1, lastActiveDate: todayIso };
}

const NETWORKING_LESSON_IDS = [
  'what-is-an-ip-address',
  'what-is-wifi',
  'what-is-a-router',
  'what-is-a-modem',
  'what-is-the-internet',
  'what-is-a-server',
  'what-is-a-network',
  'what-is-dns',
  'what-is-dhcp',
];

const WINDOWS_SCENARIO_IDS = [
  'outlook-not-opening',
  'slow-computer',
  'windows-boot-failure',
  'disk-space-full',
  'domain-login-failure',
];

export function evaluateEarnedBadges(state: LearningProgressState): string[] {
  const earned = new Set<string>(state.earnedBadgeIds);

  const totalActivities =
    state.completedLessonIds.length +
    state.exploredLabIds.length +
    Object.keys(state.completedQuizModes).length +
    state.solvedScenarioIds.length +
    state.practicedCommands.length +
    (state.completedRoadmapStageIds?.length || 0) +
    (state.completedAdvancedLabIds?.length || 0) +
    (state.readIssueIds?.length || 0);

  if (totalActivities >= 1) {
    earned.add('first-step');
  }

  const netQuiz = state.completedQuizModes['networking'];
  const netQuizPassed = Boolean(netQuiz && netQuiz.total > 0 && netQuiz.bestScore / netQuiz.total >= 0.8);
  const netLessonsDone = state.completedLessonIds.filter((id) =>
    NETWORKING_LESSON_IDS.includes(id)
  ).length;
  if (netQuizPassed || netLessonsDone >= 3) {
    earned.add('networking-explorer');
  }

  const winQuiz = state.completedQuizModes['windows'];
  const winQuizPassed = Boolean(winQuiz && winQuiz.total > 0 && winQuiz.bestScore / winQuiz.total >= 0.8);
  const winScenariosDone = state.solvedScenarioIds.filter((id) =>
    WINDOWS_SCENARIO_IDS.includes(id)
  ).length;
  if (winQuizPassed || winScenariosDone >= 2) {
    earned.add('windows-troubleshooter');
  }

  if (state.practicedCommands.length >= 5) {
    earned.add('command-master');
  }

  if (state.solvedScenarioIds.length + (state.completedAdvancedLabIds?.length || 0) >= 3) {
    earned.add('it-problem-solver');
  }

  if ((state.bookmarkedIssueIds?.length || 0) >= 5) {
    earned.add('bookmark-curator');
  }

  if ((state.completedRoadmapStageIds?.length || 0) >= 3) {
    earned.add('roadmap-navigator');
  }

  const nonChampionCount = Array.from(earned).filter((id) => id !== 'it-support-champion').length;
  if (state.xp >= 500 && nonChampionCount >= 4) {
    earned.add('it-support-champion');
  }

  return BADGE_CATALOG.map((b) => b.id).filter((id) => earned.has(id));
}

function todayLocalIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function incrementWeeklyActivity(
  existing: Record<string, number> | undefined,
  todayIso: string
): Record<string, number> {
  const next: Record<string, number> = { ...(existing || {}) };
  next[todayIso] = (next[todayIso] || 0) + 1;
  // Prune entries older than 30 days to keep localStorage lean
  const keys = Object.keys(next).sort();
  while (keys.length > 30) {
    const oldest = keys.shift();
    if (oldest) delete next[oldest];
  }
  return next;
}

export function getWeeklyActivityCount(
  state: LearningProgressState,
  todayIso = todayLocalIso()
): number {
  const dates = state.weeklyActivityDates || {};
  let total = 0;
  for (const [iso, count] of Object.entries(dates)) {
    const diff = getDateDiffInDays(iso, todayIso);
    if (diff >= 0 && diff < 7 && typeof count === 'number' && count > 0) {
      total += count;
    }
  }
  return total;
}

export function recordLessonCompleted(
  state: LearningProgressState,
  lessonId: string,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const alreadyDone = state.completedLessonIds.includes(lessonId);
  const xpGained = alreadyDone ? 5 : 30;
  const streak = updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    completedLessonIds: alreadyDone
      ? state.completedLessonIds
      : [...state.completedLessonIds, lessonId],
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
    lastVisitedLessonId: lessonId,
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordLabExplored(
  state: LearningProgressState,
  labId: string,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const alreadyDone = state.exploredLabIds.includes(labId);
  const xpGained = alreadyDone ? 0 : 25;
  const streak = updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    exploredLabIds: alreadyDone ? state.exploredLabIds : [...state.exploredLabIds, labId],
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordQuizCompleted(
  state: LearningProgressState,
  quizModeId: string,
  score: number,
  total: number,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const prev = state.completedQuizModes[quizModeId];
  const baseXp = score * 12 + (score === total ? 20 : 0);
  const xpGained = prev ? Math.max(10, Math.round(baseXp * 0.5)) : baseXp;
  const streak = updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    completedQuizModes: {
      ...state.completedQuizModes,
      [quizModeId]: {
        bestScore: prev ? Math.max(prev.bestScore, score) : score,
        total,
        attempts: prev ? prev.attempts + 1 : 1,
      },
    },
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordScenarioSolved(
  state: LearningProgressState,
  scenarioId: string,
  firstTryBonus: boolean,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const alreadySolved = state.solvedScenarioIds.includes(scenarioId);
  const xpGained = alreadySolved ? 10 : firstTryBonus ? 50 : 35;
  const streak = updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    solvedScenarioIds: alreadySolved
      ? state.solvedScenarioIds
      : [...state.solvedScenarioIds, scenarioId],
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordAdvancedLabCompleted(
  state: LearningProgressState,
  labId: string,
  firstTryBonus: boolean,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const existing = state.completedAdvancedLabIds || [];
  const alreadyDone = existing.includes(labId);
  const xpGained = alreadyDone ? 15 : firstTryBonus ? 60 : 40;
  const streak = updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    completedAdvancedLabIds: alreadyDone ? existing : [...existing, labId],
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordCommandPracticed(
  state: LearningProgressState,
  canonicalCommand: string,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const clean = canonicalCommand.trim().toLowerCase();
  if (!clean || clean === 'help' || clean === 'clear' || clean === 'cls') {
    return { nextState: state, xpGained: 0, newlyUnlockedBadges: [] };
  }
  const alreadyUsed = state.practicedCommands.includes(clean);
  const xpGained = alreadyUsed ? 0 : 15;
  const streak = updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    practicedCommands: alreadyUsed
      ? state.practicedCommands
      : [...state.practicedCommands, clean],
    weeklyActivityDates: alreadyUsed
      ? state.weeklyActivityDates
      : incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordRoadmapStageToggled(
  state: LearningProgressState,
  stageId: string,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const existing = state.completedRoadmapStageIds || [];
  const alreadyCompleted = existing.includes(stageId);

  if (alreadyCompleted) {
    const nextStages = existing.filter((id) => id !== stageId);
    return {
      nextState: { ...state, completedRoadmapStageIds: nextStages },
      xpGained: 0,
      newlyUnlockedBadges: [],
    };
  }

  const xpGained = 20;
  const streak = updateStreakForDate(state, todayIso);
  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    completedRoadmapStageIds: [...existing, stageId],
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordIssueRead(
  state: LearningProgressState,
  issueId: string,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; xpGained: number; newlyUnlockedBadges: string[] } {
  const existing = state.readIssueIds || [];
  if (existing.includes(issueId)) {
    return { nextState: state, xpGained: 0, newlyUnlockedBadges: [] };
  }

  const xpGained = 10;
  const streak = updateStreakForDate(state, todayIso);
  const draft: LearningProgressState = {
    ...state,
    ...streak,
    xp: state.xp + xpGained,
    readIssueIds: [...existing, issueId],
    weeklyActivityDates: incrementWeeklyActivity(state.weeklyActivityDates, todayIso),
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    xpGained,
    newlyUnlockedBadges,
  };
}

export function recordIssueViewed(
  state: LearningProgressState,
  issueId: string
): LearningProgressState {
  if (!issueId) return state;
  const existing = state.recentIssueIds || [];
  if (existing[0] === issueId) return state;
  const nextRecent = [issueId, ...existing.filter((id) => id !== issueId)].slice(0, 8);
  return {
    ...state,
    recentIssueIds: nextRecent,
  };
}

export function recordWeeklyGoalTarget(
  state: LearningProgressState,
  target: number
): LearningProgressState {
  const safeTarget = Math.min(25, Math.max(1, Math.round(target)));
  return {
    ...state,
    weeklyGoalTarget: safeTarget,
  };
}

export function recordArticleHelpfulVote(
  state: LearningProgressState,
  issueId: string,
  vote: 'helpful' | 'not_helpful'
): LearningProgressState {
  return {
    ...state,
    articleFeedback: {
      ...(state.articleFeedback || {}),
      [issueId]: vote,
    },
  };
}

export function recordBookmarkToggled(
  state: LearningProgressState,
  issueId: string,
  todayIso = todayLocalIso()
): { nextState: LearningProgressState; bookmarked: boolean; newlyUnlockedBadges: string[] } {
  const existing = state.bookmarkedIssueIds || [];
  const alreadySaved = existing.includes(issueId);
  const nextBookmarks = alreadySaved
    ? existing.filter((id) => id !== issueId)
    : [issueId, ...existing];

  const streak = alreadySaved
    ? { streakDays: state.streakDays, lastActiveDate: state.lastActiveDate }
    : updateStreakForDate(state, todayIso);

  const draft: LearningProgressState = {
    ...state,
    ...streak,
    bookmarkedIssueIds: nextBookmarks,
  };

  const nextBadges = evaluateEarnedBadges(draft);
  const newlyUnlockedBadges = nextBadges.filter((b) => !state.earnedBadgeIds.includes(b));

  return {
    nextState: { ...draft, earnedBadgeIds: nextBadges },
    bookmarked: !alreadySaved,
    newlyUnlockedBadges,
  };
}

export function recordProfileUpdated(
  state: LearningProgressState,
  updates: { profileName?: string; targetRoadmapId?: string }
): LearningProgressState {
  const cleanName =
    typeof updates.profileName === 'string'
      ? updates.profileName.trim().slice(0, 40) || 'IT Learner'
      : state.profileName || 'IT Learner';
  const cleanRoadmap = updates.targetRoadmapId || state.targetRoadmapId || 'help-desk-engineer';

  return {
    ...state,
    profileName: cleanName,
    targetRoadmapId: cleanRoadmap,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function toSafeNumber(value: unknown, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function sanitizeLearningProgressState(raw: unknown): LearningProgressState {
  const base = createInitialProgressState();
  if (!isPlainObject(raw)) return base;

  const rawQuizzes = isPlainObject(raw.completedQuizModes) ? raw.completedQuizModes : {};
  const completedQuizModes: Record<string, QuizAttemptSummary> = {};
  for (const [modeId, val] of Object.entries(rawQuizzes)) {
    if (!isPlainObject(val)) continue;
    const total = toSafeNumber(val.total, 0, 0, 500);
    const bestScore = toSafeNumber(val.bestScore, 0, 0, total > 0 ? total : 500);
    const attempts = toSafeNumber(val.attempts, 1, 1, 10000);
    completedQuizModes[modeId] = { bestScore, total, attempts };
  }

  const rawWeekly = isPlainObject(raw.weeklyActivityDates) ? raw.weeklyActivityDates : {};
  const weeklyActivityDates: Record<string, number> = {};
  for (const [iso, count] of Object.entries(rawWeekly)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      const safeCount = toSafeNumber(count, 0, 0, 500);
      if (safeCount > 0) {
        weeklyActivityDates[iso] = safeCount;
      }
    }
  }

  const rawFeedback = isPlainObject(raw.articleFeedback) ? raw.articleFeedback : {};
  const articleFeedback: Record<string, 'helpful' | 'not_helpful'> = {};
  for (const [issueId, vote] of Object.entries(rawFeedback)) {
    if (vote === 'helpful' || vote === 'not_helpful') {
      articleFeedback[issueId] = vote;
    }
  }

  return {
    xp: toSafeNumber(raw.xp, base.xp, 0, 1_000_000),
    streakDays: toSafeNumber(raw.streakDays, base.streakDays, 0, 3650),
    lastActiveDate:
      typeof raw.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastActiveDate)
        ? raw.lastActiveDate
        : null,
    completedLessonIds: toStringArray(raw.completedLessonIds),
    exploredLabIds: toStringArray(raw.exploredLabIds),
    completedQuizModes,
    solvedScenarioIds: toStringArray(raw.solvedScenarioIds),
    practicedCommands: toStringArray(raw.practicedCommands),
    completedRoadmapStageIds: toStringArray(raw.completedRoadmapStageIds),
    completedAdvancedLabIds: toStringArray(raw.completedAdvancedLabIds),
    readIssueIds: toStringArray(raw.readIssueIds),
    recentIssueIds: toStringArray(raw.recentIssueIds).slice(0, 12),
    bookmarkedIssueIds: toStringArray(raw.bookmarkedIssueIds),
    weeklyGoalTarget: toSafeNumber(raw.weeklyGoalTarget, 5, 1, 25),
    weeklyActivityDates,
    articleFeedback,
    profileName:
      typeof raw.profileName === 'string' && raw.profileName.trim()
        ? raw.profileName.trim().slice(0, 40)
        : base.profileName,
    targetRoadmapId:
      typeof raw.targetRoadmapId === 'string' && raw.targetRoadmapId.trim()
        ? raw.targetRoadmapId.trim()
        : base.targetRoadmapId,
    earnedBadgeIds: toStringArray(raw.earnedBadgeIds),
    lastVisitedLessonId:
      typeof raw.lastVisitedLessonId === 'string' && raw.lastVisitedLessonId.trim()
        ? raw.lastVisitedLessonId
        : null,
  };
}

export function loadProgressFromStorage(): LearningProgressState {
  if (typeof window === 'undefined') return createInitialProgressState();
  try {
    const raw = window.localStorage.getItem(GAMIFICATION_STORAGE_KEY);
    if (!raw) return createInitialProgressState();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeLearningProgressState(parsed);
  } catch {
    return createInitialProgressState();
  }
}

export function saveProgressToStorage(state: LearningProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GAMIFICATION_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent('itsupport-progress-updated'));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearProgressFromStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GAMIFICATION_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
  try {
    window.dispatchEvent(new CustomEvent('itsupport-progress-updated'));
  } catch {
    // Ignore dispatch errors in restricted environments
  }
}
