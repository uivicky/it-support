import { useCallback, useEffect, useState } from 'react';
import {
  BADGE_CATALOG,
  getLevelInfo,
  getWeeklyActivityCount,
  LearningProgressState,
  loadProgressFromStorage,
  recordArticleHelpfulVote,
  recordAdvancedLabCompleted,
  recordBookmarkToggled,
  recordCommandPracticed,
  recordIssueRead,
  recordIssueViewed,
  recordLabExplored,
  recordLessonCompleted,
  recordProfileUpdated,
  recordQuizCompleted,
  recordRoadmapStageToggled,
  recordScenarioSolved,
  recordWeeklyGoalTarget,
  createInitialProgressState,
  clearProgressFromStorage,
  saveProgressToStorage,
} from '../utils/gamification';
import {
  clearSavedSkillAssessment,
  loadSavedSkillAssessment,
  SkillAssessmentReport,
} from '../utils/skillAssessmentEngine';
import { clearJobPrepStorage } from '../utils/jobPrepEngine';

export interface ProgressRewardToast {
  xpGained: number;
  newlyUnlockedBadges: string[];
  message: string;
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgressState>(() =>
    loadProgressFromStorage()
  );
  const [recentReward, setRecentReward] = useState<ProgressRewardToast | null>(null);

  useEffect(() => {
    const sync = () => {
      setProgress(loadProgressFromStorage());
    };
    window.addEventListener('itsupport-progress-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('itsupport-progress-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const clearReward = useCallback(() => setRecentReward(null), []);

  const completeLesson = useCallback((lessonId: string) => {
    const current = loadProgressFromStorage();
    const res = recordLessonCompleted(current, lessonId);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    setRecentReward({
      xpGained: res.xpGained,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
      message:
        res.xpGained >= 30
          ? 'Lesson mastered! +30 XP earned.'
          : 'Lesson reviewed! +5 XP bonus.',
    });
    return res;
  }, []);

  const markVisitedLesson = useCallback((lessonId: string) => {
    const current = loadProgressFromStorage();
    if (current.lastVisitedLessonId === lessonId) return;
    const next: LearningProgressState = { ...current, lastVisitedLessonId: lessonId };
    saveProgressToStorage(next);
    setProgress(next);
  }, []);

  const exploreLab = useCallback((labId: string) => {
    const current = loadProgressFromStorage();
    const res = recordLabExplored(current, labId);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    if (res.xpGained > 0 || res.newlyUnlockedBadges.length > 0) {
      setRecentReward({
        xpGained: res.xpGained,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
        message: 'Visual simulation completed! +25 XP earned.',
      });
    }
    return res;
  }, []);

  const completeQuiz = useCallback((quizModeId: string, score: number, total: number) => {
    const current = loadProgressFromStorage();
    const res = recordQuizCompleted(current, quizModeId, score, total);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    setRecentReward({
      xpGained: res.xpGained,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
      message: `Quiz finished (${score}/${total})! +${res.xpGained} XP earned.`,
    });
    return res;
  }, []);

  const solveScenario = useCallback((scenarioId: string, firstTryBonus: boolean) => {
    const current = loadProgressFromStorage();
    const res = recordScenarioSolved(current, scenarioId, firstTryBonus);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    setRecentReward({
      xpGained: res.xpGained,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
      message: `Ticket resolved! +${res.xpGained} XP earned.`,
    });
    return res;
  }, []);

  const completeAdvancedLab = useCallback((labId: string, firstTryBonus: boolean) => {
    const current = loadProgressFromStorage();
    const res = recordAdvancedLabCompleted(current, labId, firstTryBonus);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    setRecentReward({
      xpGained: res.xpGained,
      newlyUnlockedBadges: res.newlyUnlockedBadges,
      message: `Interactive lab solved! +${res.xpGained} XP earned.`,
    });
    return res;
  }, []);

  const practiceCommand = useCallback((canonicalCommand: string) => {
    const current = loadProgressFromStorage();
    const res = recordCommandPracticed(current, canonicalCommand);
    if (res.nextState !== current) {
      saveProgressToStorage(res.nextState);
      setProgress(res.nextState);
      if (res.xpGained > 0 || res.newlyUnlockedBadges.length > 0) {
        setRecentReward({
          xpGained: res.xpGained,
          newlyUnlockedBadges: res.newlyUnlockedBadges,
          message: `New CLI command practiced! +${res.xpGained} XP earned.`,
        });
      }
    }
    return res;
  }, []);

  const toggleRoadmapStage = useCallback((stageId: string) => {
    const current = loadProgressFromStorage();
    const res = recordRoadmapStageToggled(current, stageId);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    if (res.xpGained > 0) {
      setRecentReward({
        xpGained: res.xpGained,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
        message: `Roadmap stage completed! +${res.xpGained} XP earned.`,
      });
    }
    return res;
  }, []);

  const markIssueRead = useCallback((issueId: string) => {
    const current = loadProgressFromStorage();
    const res = recordIssueRead(current, issueId);
    if (res.xpGained > 0 || res.nextState !== current) {
      saveProgressToStorage(res.nextState);
      setProgress(res.nextState);
      if (res.xpGained > 0) {
        setRecentReward({
          xpGained: res.xpGained,
          newlyUnlockedBadges: res.newlyUnlockedBadges,
          message: 'Runbook verified & completed! +10 XP earned.',
        });
      }
    }
    return res;
  }, []);

  const viewIssue = useCallback((issueId: string) => {
    const current = loadProgressFromStorage();
    const next = recordIssueViewed(current, issueId);
    if (next !== current) {
      saveProgressToStorage(next);
      setProgress(next);
    }
    return next;
  }, []);

  const toggleBookmark = useCallback((issueId: string) => {
    const current = loadProgressFromStorage();
    const res = recordBookmarkToggled(current, issueId);
    saveProgressToStorage(res.nextState);
    setProgress(res.nextState);
    if (res.bookmarked) {
      setRecentReward({
        xpGained: 0,
        newlyUnlockedBadges: res.newlyUnlockedBadges,
        message: 'Saved to your Bookmarks.',
      });
    }
    return res;
  }, []);

  const setWeeklyGoal = useCallback((target: number) => {
    const current = loadProgressFromStorage();
    const next = recordWeeklyGoalTarget(current, target);
    saveProgressToStorage(next);
    setProgress(next);
    return next;
  }, []);

  const voteArticleHelpful = useCallback(
    (issueId: string, vote: 'helpful' | 'not_helpful') => {
      const current = loadProgressFromStorage();
      const next = recordArticleHelpfulVote(current, issueId, vote);
      saveProgressToStorage(next);
      setProgress(next);
      return next;
    },
    []
  );

  const updateProfile = useCallback(
    (updates: { profileName?: string; targetRoadmapId?: string }) => {
      const current = loadProgressFromStorage();
      const next = recordProfileUpdated(current, updates);
      saveProgressToStorage(next);
      setProgress(next);
      return next;
    },
    []
  );

  const resetProgress = useCallback(() => {
    clearProgressFromStorage();
    const fresh = createInitialProgressState();
    setProgress(fresh);
    setRecentReward(null);
  }, []);

  const resetAllLearningHistory = useCallback(() => {
    clearProgressFromStorage();
    clearSavedSkillAssessment();
    clearJobPrepStorage();
    const fresh = createInitialProgressState();
    setProgress(fresh);
    setRecentReward(null);
  }, []);

  const levelInfo = getLevelInfo(progress.xp);

  const unlockedBadges = BADGE_CATALOG.filter((b) =>
    progress.earnedBadgeIds.includes(b.id)
  );

  const bookmarkedIds = progress.bookmarkedIssueIds || [];
  const weeklyCompletedCount = getWeeklyActivityCount(progress);

  return {
    progress,
    levelInfo,
    unlockedBadges,
    badgeCatalog: BADGE_CATALOG,
    bookmarkedIds,
    weeklyCompletedCount,
    recentReward,
    clearReward,
    completeLesson,
    markVisitedLesson,
    exploreLab,
    completeQuiz,
    solveScenario,
    completeAdvancedLab,
    practiceCommand,
    toggleRoadmapStage,
    markIssueRead,
    viewIssue,
    toggleBookmark,
    setWeeklyGoal,
    voteArticleHelpful,
    updateProfile,
    resetProgress,
    resetAllLearningHistory,
  };
}

export function useSavedSkillAssessment(): SkillAssessmentReport | null {
  const [savedAssessment, setSavedAssessment] = useState<SkillAssessmentReport | null>(() =>
    loadSavedSkillAssessment()
  );

  useEffect(() => {
    const sync = () => {
      setSavedAssessment(loadSavedSkillAssessment());
    };
    window.addEventListener('itsupport-assessment-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('itsupport-assessment-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return savedAssessment;
}
