// Game-related type definitions
import { GitRepository } from './git.types';
import { Clue, Suspect } from './evidence.types';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Challenge {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  objective: string;
  hints: Hint[];
  prerequisiteHint?: string;
  cluesDiscoverable: string[];
  xpReward: Record<Difficulty, number>;
  parCommands?: number;
  validator: (repo: GitRepository, clues: Clue[]) => boolean;
}

export interface Hint {
  level: number;
  text: string;
  xpCost: Record<Difficulty, number>;
}

export interface ValidationRule {
  type: 'command_executed' | 'clue_discovered' | 'evidence_connected' | 'accusation_made';
  value: string;
  required: boolean;
}

export interface Chapter {
  id: string;
  chapterNumber: number;
  title: string;
  synopsis: string;
  description: string;
  gitConcepts: string[];
  estimatedTime: string;
  challenges: Challenge[];
  openingDialogue: DialogueLine[];
  closingDialogue: DialogueLine[];
  repository: GitRepository;
  suspects: Suspect[];
  clues: Clue[];
  checkClueDiscovery: (command: string, output: string) => string | null;
}

export interface DialogueLine {
  speaker: string;
  emotion?: 'neutral' | 'angry' | 'worried' | 'happy' | 'surprised' | 'defensive';
  text: string;
  avatar?: string;
}

export interface ChallengeCompletion {
  challengeId: string;
  chapterId: string;
  difficulty: Difficulty;
  completed: boolean;
  optimalSolution: boolean;
  hintsUsed: number;
  commandCount: number;
  timestamp: number;
  xpEarned: number;
}

export interface GameState {
  currentChapter: string | null;
  currentChallenge: string | null;
  difficulty: Difficulty;
  hintsUsed: number;
  commandHistory: CommandEntry[];
  gamePhase: 'menu' | 'cutscene' | 'playing' | 'accusation' | 'chapter_complete';
  cutsceneIndex: number;
  showTutorial: boolean;
  currentTutorial: string | null;
}

export interface CommandEntry {
  command: string;
  output: string;
  timestamp: number;
  success: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  category?: 'chapter' | 'skill' | 'achievement' | 'special';
}

export interface PlayerStats {
  totalChallengesCompleted: number;
  totalXP: number;
  totalHintsUsed: number;
  totalCommandsExecuted: number;
  averageCompletionTime: number;
  longestStreak: number;
  currentStreak: number;
  lastPlayedDate?: number;
}

export interface ProgressState {
  prerequisitePassed: boolean;
  completedChallenges: ChallengeCompletion[];
  unlockedChapters: number[];
  badges: Badge[];
  totalXP: number;
  stats: PlayerStats;
  currentTitle: string;
}

export interface SettingsState {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number;
  darkMode: boolean;
  showTutorials: boolean;
  preferredDifficulty: Difficulty;
}
