export { store } from './store';
export type { RootState, AppDispatch } from './store';
export * from './gameSlice';
export * from './gitSlice';
export * from './evidenceSlice';
// Export progressSlice explicitly to avoid conflict with gameSlice.completeChallenge
export { 
  loadProgress,
  completeChallenge as completeProgressChallenge,
  completeChapterProgress,
  unlockBadge,
  earnBadge,
  addXP,
  incrementHintsUsed,
  incrementCommandsExecuted,
  passPrerequisite,
  resetProgress,
} from './progressSlice';
export { default as progressReducer } from './progressSlice';
export * from './settingsSlice';
