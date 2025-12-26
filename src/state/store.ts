// Redux Store Configuration
import { configureStore } from '@reduxjs/toolkit';
import gameReducer from './gameSlice';
import gitReducer from './gitSlice';
import evidenceReducer from './evidenceSlice';
import progressReducer from './progressSlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    game: gameReducer,
    git: gitReducer,
    evidence: evidenceReducer,
    progress: progressReducer,
    settings: settingsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Save state to localStorage
store.subscribe(() => {
  const state = store.getState();
  try {
    localStorage.setItem('gitDetective_progress', JSON.stringify(state.progress));
    localStorage.setItem('gitDetective_settings', JSON.stringify(state.settings));
  } catch (e) {
    console.error('Error saving to localStorage:', e);
  }
});
