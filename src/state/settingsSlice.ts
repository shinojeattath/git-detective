// Settings State Slice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SettingsState, Difficulty } from '../types';

// Load from localStorage
const loadSettings = (): SettingsState => {
  try {
    const saved = localStorage.getItem('gitDetective_settings');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Error loading settings:', e);
  }
  return {
    soundEnabled: true,
    musicEnabled: true,
    volume: 0.7,
    darkMode: true,
    showTutorials: true,
    preferredDifficulty: 'medium',
  };
};

const initialState: SettingsState = loadSettings();

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleSound: (state) => {
      state.soundEnabled = !state.soundEnabled;
    },
    toggleMusic: (state) => {
      state.musicEnabled = !state.musicEnabled;
    },
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = action.payload;
    },
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    toggleTutorials: (state) => {
      state.showTutorials = !state.showTutorials;
    },
    setPreferredDifficulty: (state, action: PayloadAction<Difficulty>) => {
      state.preferredDifficulty = action.payload;
    },
  },
});

export const {
  toggleSound,
  toggleMusic,
  setVolume,
  toggleDarkMode,
  toggleTutorials,
  setPreferredDifficulty,
} = settingsSlice.actions;

export default settingsSlice.reducer;
