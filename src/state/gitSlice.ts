// Git Repository State Slice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GitRepository } from '../types';
import { createEmptyRepository } from '../game/engine/gitSimulator';

interface TerminalHistoryEntry {
  command: string;
  output: string;
  timestamp: number;
  isError?: boolean;
}

interface GitState {
  repository: GitRepository | null;
  currentBranch: string;
  history: TerminalHistoryEntry[];
  commandLog: string[];
  initialized: boolean;
}

const initialState: GitState = {
  repository: null,
  currentBranch: 'main',
  history: [],
  commandLog: [],
  initialized: false,
};

const gitSlice = createSlice({
  name: 'git',
  initialState,
  reducers: {
    initializeRepository: (state, action: PayloadAction<GitRepository>) => {
      state.repository = action.payload;
      state.currentBranch = action.payload.currentBranch || 'main';
      state.initialized = true;
      state.history = [];
      state.commandLog = [];
    },
    updateRepository: (state, action: PayloadAction<Partial<GitRepository>>) => {
      if (state.repository) {
        state.repository = { ...state.repository, ...action.payload };
        if (action.payload.currentBranch) {
          state.currentBranch = action.payload.currentBranch;
        }
      }
    },
    executeCommand: (state, action: PayloadAction<string>) => {
      state.commandLog.push(action.payload);
    },
    addToHistory: (state, action: PayloadAction<{ command: string; output: string; isError?: boolean }>) => {
      state.history.push({
        ...action.payload,
        timestamp: Date.now(),
      });
    },
    clearTerminal: (state) => {
      state.history = [];
    },
    resetRepository: (state) => {
      state.repository = null;
      state.currentBranch = 'main';
      state.history = [];
      state.commandLog = [];
      state.initialized = false;
    },
  },
});

export const {
  initializeRepository,
  updateRepository,
  executeCommand,
  addToHistory,
  clearTerminal,
  resetRepository,
} = gitSlice.actions;

export default gitSlice.reducer;
