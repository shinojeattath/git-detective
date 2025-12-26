// Git-related type definitions

export interface Commit {
  hash: string;
  author: string;
  email: string;
  timestamp: number;
  message: string;
  parents: string[];
  files: FileChange[];
}

export interface Branch {
  name: string;
  commitHash: string;
  isRemote: boolean;
}

export interface FileChange {
  path: string;
  type: 'added' | 'modified' | 'deleted';
  oldContent?: string;
  newContent?: string;
  additions: number;
  deletions: number;
}

export interface ReflogEntry {
  index: number;
  action: string;
  commitHash: string;
  message: string;
  timestamp: number;
}

export interface StashEntry {
  index: number;
  message: string;
  commitHash: string;
  timestamp: number;
}

export interface GitRepository {
  commits: Record<string, Commit>;
  branches: Branch[];
  HEAD: string;
  currentBranch: string | null;
  stagingArea: FileChange[];
  workingDirectory: Record<string, string>;
  reflog: ReflogEntry[];
  stash: StashEntry[];
}

export interface BlameEntry {
  lineNumber: number;
  commitHash: string;
  author: string;
  timestamp: number;
  content: string;
}

export interface DiffLine {
  type: 'add' | 'remove' | 'context';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export interface FileDiff {
  path: string;
  oldPath?: string;
  lines: DiffLine[];
  additions: number;
  deletions: number;
}
