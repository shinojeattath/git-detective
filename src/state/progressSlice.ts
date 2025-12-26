// Progress State Slice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChallengeCompletion, Badge, PlayerStats } from '../types';

interface ProgressSliceState {
  prerequisitePassed: boolean;
  completedChallenges: ChallengeCompletion[];
  chaptersCompleted: string[];
  badges: Badge[];
  totalXP: number;
  level: number;
  stats: PlayerStats;
  currentTitle: string;
}

// Load from localStorage
const loadProgressFromStorage = (): ProgressSliceState => {
  try {
    const saved = localStorage.getItem('gitDetective_progress');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error loading progress:', e);
  }
  return {
    prerequisitePassed: true, // Skip prerequisite for now
    completedChallenges: [],
    chaptersCompleted: [],
    badges: [],
    totalXP: 0,
    level: 1,
    stats: {
      totalChallengesCompleted: 0,
      totalXP: 0,
      totalHintsUsed: 0,
      totalCommandsExecuted: 0,
      averageCompletionTime: 0,
      longestStreak: 0,
      currentStreak: 0,
    },
    currentTitle: 'Git Novice',
  };
};

// Calculate level from XP
const calculateLevel = (xp: number): number => {
  // Each level requires level * 500 XP
  let level = 1;
  let xpRequired = 500;
  let totalXpRequired = 0;
  
  while (totalXpRequired + xpRequired <= xp) {
    totalXpRequired += xpRequired;
    level++;
    xpRequired = level * 500;
  }
  
  return level;
};

const initialState: ProgressSliceState = loadProgressFromStorage();

const progressSlice = createSlice({
  name: 'progress',
  initialState,
  reducers: {
    loadProgress: (_state, action: PayloadAction<ProgressSliceState>) => {
      return action.payload;
    },
    completeChallenge: (state, action: PayloadAction<ChallengeCompletion>) => {
      const existing = state.completedChallenges.find(
        c => c.challengeId === action.payload.challengeId && c.chapterId === action.payload.chapterId
      );
      
      if (!existing) {
        state.completedChallenges.push(action.payload);
        state.totalXP += action.payload.xpEarned;
        state.stats.totalChallengesCompleted += 1;
        state.stats.totalXP = state.totalXP;
        state.level = calculateLevel(state.totalXP);
      } else if (action.payload.xpEarned > existing.xpEarned) {
        // Better score, update
        state.totalXP += action.payload.xpEarned - existing.xpEarned;
        Object.assign(existing, action.payload);
        state.level = calculateLevel(state.totalXP);
      }
      
      // Update title based on XP
      if (state.totalXP >= 20000) {
        state.currentTitle = 'Git Forensics Expert';
      } else if (state.totalXP >= 10000) {
        state.currentTitle = 'Git Master';
      } else if (state.totalXP >= 5000) {
        state.currentTitle = 'Git Detective';
      } else if (state.totalXP >= 1000) {
        state.currentTitle = 'Git Investigator';
      }
    },
    completeChapterProgress: (state, action: PayloadAction<string>) => {
      if (!state.chaptersCompleted.includes(action.payload)) {
        state.chaptersCompleted.push(action.payload);
      }
    },
    unlockBadge: (state, action: PayloadAction<string>) => {
      const badge = state.badges.find(b => b.id === action.payload);
      if (badge && !badge.unlockedAt) {
        badge.unlockedAt = Date.now();
      } else if (!badge) {
        state.badges.push({ 
          id: action.payload, 
          name: action.payload, 
          description: '', 
          icon: '🏆',
          unlockedAt: Date.now() 
        });
      }
    },
    earnBadge: (state, action: PayloadAction<Badge>) => {
      const existing = state.badges.find(b => b.id === action.payload.id);
      if (!existing) {
        state.badges.push({ ...action.payload, unlockedAt: Date.now() });
      }
    },
    addXP: (state, action: PayloadAction<number>) => {
      state.totalXP += action.payload;
      state.stats.totalXP = state.totalXP;
      state.level = calculateLevel(state.totalXP);
    },
    incrementHintsUsed: (state) => {
      state.stats.totalHintsUsed += 1;
    },
    incrementCommandsExecuted: (state) => {
      state.stats.totalCommandsExecuted += 1;
    },
    passPrerequisite: (state) => {
      state.prerequisitePassed = true;
    },
    resetProgress: () => {
      return {
        prerequisitePassed: false,
        completedChallenges: [],
        chaptersCompleted: [],
        badges: [],
        totalXP: 0,
        level: 1,
        stats: {
          totalChallengesCompleted: 0,
          totalXP: 0,
          totalHintsUsed: 0,
          totalCommandsExecuted: 0,
          averageCompletionTime: 0,
          longestStreak: 0,
          currentStreak: 0,
        },
        currentTitle: 'Git Novice',
      };
    },
  },
});

export const {
  loadProgress,
  completeChallenge,
  completeChapterProgress,
  unlockBadge,
  earnBadge,
  addXP,
  incrementHintsUsed,
  incrementCommandsExecuted,
  passPrerequisite,
  resetProgress,
} = progressSlice.actions;

export default progressSlice.reducer;
