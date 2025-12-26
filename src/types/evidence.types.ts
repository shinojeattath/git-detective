// Evidence board type definitions

export type ClueType = 'commit' | 'diff' | 'message' | 'timestamp' | 'author' | 'code';

export interface Clue {
  id: string;
  type: ClueType;
  title: string;
  content: string;
  details: string;
  discovered: boolean;
  linkedTo?: string; // suspect ID
  connectedTo?: string[]; // suspect IDs this clue is connected to
  commitHash?: string;
  importance: 'low' | 'medium' | 'high' | 'critical';
  chapterId: number | string;
}

export interface Suspect {
  id: string;
  name: string;
  role: string;
  avatar: string;
  alibi: string;
  motive: string;
  personality: string;
  isGuilty: boolean;
  revealedInfo: string[];
  connectedClues: string[];
}

export interface Connection {
  id: string;
  clueId: string;
  suspectId: string;
  timestamp: number;
}

export interface TimelineEvent {
  id: string;
  timestamp: number;
  description: string;
  type: 'commit' | 'merge' | 'deployment' | 'incident' | 'discovery';
  commitHash?: string;
  author?: string;
}

export interface EvidenceBoardState {
  clues: Clue[];
  suspects: Suspect[];
  connections: Connection[];
  timeline: TimelineEvent[];
  selectedClue: string | null;
  selectedSuspect: string | null;
  accusationMade: boolean;
  accusedSuspect: string | null;
}
