// Game State Slice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Difficulty, CommandEntry, Chapter } from '../types';

export type GamePhase = 'menu' | 'cutscene' | 'playing' | 'accusation' | 'chapter_complete';

interface GameSliceState {
  currentChapter: string | null;
  currentChallenge: string | null;
  difficulty: Difficulty;
  hintsUsed: number;
  xpEarned: number;
  commandHistory: CommandEntry[];
  phase: GamePhase;
  cutsceneIndex: number;
  showTutorial: boolean;
  currentTutorial: string | null;
  chapterData: Chapter | null;
}

const initialState: GameSliceState = {
  currentChapter: null,
  currentChallenge: null,
  difficulty: 'medium',
  hintsUsed: 0,
  xpEarned: 0,
  commandHistory: [],
  phase: 'menu',
  cutsceneIndex: 0,
  showTutorial: false,
  currentTutorial: null,
  chapterData: null,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setDifficulty: (state, action: PayloadAction<Difficulty>) => {
      state.difficulty = action.payload;
    },
    startChapter: (state, action: PayloadAction<Chapter>) => {
      const chapter = action.payload;
      state.currentChapter = chapter.id;
      state.currentChallenge = chapter.challenges[0]?.id || null;
      state.phase = 'cutscene';
      state.cutsceneIndex = 0;
      state.hintsUsed = 0;
      state.xpEarned = 0;
      state.chapterData = chapter;
    },
    setGamePhase: (state, action: PayloadAction<GamePhase>) => {
      state.phase = action.payload;
    },
    startPlaying: (state) => {
      state.phase = 'playing';
    },
    nextCutscene: (state) => {
      state.cutsceneIndex += 1;
    },
    skipCutscene: (state) => {
      state.phase = 'playing';
    },
    showAccusation: (state) => {
      state.phase = 'accusation';
    },
    completeChallenge: (state, action: PayloadAction<{ challengeId: string; xpEarned: number }>) => {
      state.xpEarned += action.payload.xpEarned;
      // Move to next challenge
      if (state.chapterData) {
        const currentIndex = state.chapterData.challenges.findIndex(
          c => c.id === action.payload.challengeId
        );
        if (currentIndex < state.chapterData.challenges.length - 1) {
          state.currentChallenge = state.chapterData.challenges[currentIndex + 1].id;
          state.hintsUsed = 0;
        }
      }
    },
    nextChallenge: (state) => {
      state.hintsUsed = 0;
      if (state.chapterData) {
        const currentIndex = state.chapterData.challenges.findIndex(
          c => c.id === state.currentChallenge
        );
        if (currentIndex < state.chapterData.challenges.length - 1) {
          state.currentChallenge = state.chapterData.challenges[currentIndex + 1].id;
        }
      }
    },
    useHint: (state) => {
      state.hintsUsed += 1;
    },
    addCommand: (state, action: PayloadAction<CommandEntry>) => {
      state.commandHistory.push(action.payload);
    },
    clearCommandHistory: (state) => {
      state.commandHistory = [];
    },
    showTutorial: (state, action: PayloadAction<string>) => {
      state.showTutorial = true;
      state.currentTutorial = action.payload;
    },
    hideTutorial: (state) => {
      state.showTutorial = false;
      state.currentTutorial = null;
    },
    resetChapter: (state) => {
      state.currentChapter = null;
      state.currentChallenge = null;
      state.hintsUsed = 0;
      state.xpEarned = 0;
      state.commandHistory = [];
      state.cutsceneIndex = 0;
      state.chapterData = null;
    },
    resetGame: (state) => {
      return { ...initialState };
    },
    goToMenu: (state) => {
      state.phase = 'menu';
    },
  },
});

export const {
  setDifficulty,
  startChapter,
  setGamePhase,
  startPlaying,
  nextCutscene,
  skipCutscene,
  showAccusation,
  completeChallenge,
  nextChallenge,
  useHint,
  addCommand,
  clearCommandHistory,
  showTutorial,
  hideTutorial,
  resetChapter,
  resetGame,
  goToMenu,
} = gameSlice.actions;

export default gameSlice.reducer;
