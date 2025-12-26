// Evidence Board State Slice
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { EvidenceBoardState, Clue, Suspect, Connection, TimelineEvent } from '../types';

const initialState: EvidenceBoardState = {
  clues: [],
  suspects: [],
  connections: [],
  timeline: [],
  selectedClue: null,
  selectedSuspect: null,
  accusationMade: false,
  accusedSuspect: null,
};

const evidenceSlice = createSlice({
  name: 'evidence',
  initialState,
  reducers: {
    initializeEvidence: (state, action: PayloadAction<{ clues: Clue[]; suspects: Suspect[]; timeline: TimelineEvent[] }>) => {
      state.clues = action.payload.clues;
      state.suspects = action.payload.suspects;
      state.timeline = action.payload.timeline;
      state.connections = [];
      state.accusationMade = false;
      state.accusedSuspect = null;
    },
    loadSuspects: (state, action: PayloadAction<Suspect[]>) => {
      state.suspects = action.payload;
    },
    addClue: (state, action: PayloadAction<Clue>) => {
      const existing = state.clues.find(c => c.id === action.payload.id);
      if (!existing) {
        state.clues.push({ ...action.payload, discovered: true, connectedTo: [] });
      }
    },
    discoverClue: (state, action: PayloadAction<string>) => {
      const clue = state.clues.find(c => c.id === action.payload);
      if (clue) {
        clue.discovered = true;
      }
    },
    selectClue: (state, action: PayloadAction<string | null>) => {
      state.selectedClue = action.payload;
    },
    selectSuspect: (state, action: PayloadAction<string | null>) => {
      state.selectedSuspect = action.payload;
    },
    connectClueToSuspect: (state, action: PayloadAction<{ clueId: string; suspectId: string }>) => {
      const { clueId, suspectId } = action.payload;
      
      // Remove existing connection for this clue
      state.connections = state.connections.filter(c => c.clueId !== clueId);
      
      // Add new connection
      const connection: Connection = {
        id: `${clueId}-${suspectId}`,
        clueId,
        suspectId,
        timestamp: Date.now(),
      };
      state.connections.push(connection);
      
      // Update clue
      const clue = state.clues.find(c => c.id === clueId);
      if (clue) {
        clue.linkedTo = suspectId;
        if (!clue.connectedTo) {
          clue.connectedTo = [];
        }
        if (!clue.connectedTo.includes(suspectId)) {
          clue.connectedTo.push(suspectId);
        }
      }
      
      // Update suspect
      const suspect = state.suspects.find(s => s.id === suspectId);
      if (suspect && !suspect.connectedClues.includes(clueId)) {
        suspect.connectedClues.push(clueId);
      }
    },
    removeConnection: (state, action: PayloadAction<string>) => {
      const connection = state.connections.find(c => c.id === action.payload);
      if (connection) {
        // Update clue
        const clue = state.clues.find(c => c.id === connection.clueId);
        if (clue) {
          clue.linkedTo = undefined;
          if (clue.connectedTo) {
            clue.connectedTo = clue.connectedTo.filter(id => id !== connection.suspectId);
          }
        }
        
        // Update suspect
        const suspect = state.suspects.find(s => s.id === connection.suspectId);
        if (suspect) {
          suspect.connectedClues = suspect.connectedClues.filter(id => id !== connection.clueId);
        }
        
        // Remove connection
        state.connections = state.connections.filter(c => c.id !== action.payload);
      }
    },
    makeAccusation: (state, action: PayloadAction<{ suspectId: string; isCorrect: boolean }>) => {
      state.accusationMade = true;
      state.accusedSuspect = action.payload.suspectId;
    },
    addTimelineEvent: (state, action: PayloadAction<TimelineEvent>) => {
      state.timeline.push(action.payload);
      state.timeline.sort((a, b) => a.timestamp - b.timestamp);
    },
    resetEvidence: () => initialState,
  },
});

export const {
  initializeEvidence,
  loadSuspects,
  addClue,
  discoverClue,
  selectClue,
  selectSuspect,
  connectClueToSuspect,
  removeConnection,
  makeAccusation,
  addTimelineEvent,
  resetEvidence,
} = evidenceSlice.actions;

export default evidenceSlice.reducer;
