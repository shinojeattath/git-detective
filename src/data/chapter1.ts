// Chapter 1 Data - "The Incident"
import { GitRepository, Commit, Branch } from '../types';
import { Clue, Suspect, TimelineEvent } from '../types/evidence.types';
import { Chapter, DialogueLine, Challenge } from '../types/game.types';

// Chapter 1 Repository State
export function createChapter1Repository(): GitRepository {
  const commits: Record<string, Commit> = {
    'a1b2c3d': {
      hash: 'a1b2c3d',
      author: 'Jordan Kim',
      email: 'jordan@company.com',
      timestamp: Date.now() - 3600000, // 1 hour ago
      message: 'Merge pull request #45 from feature/ui-update',
      parents: ['4e5f6g7', '9z8y7x6'],
      files: [],
    },
    '4e5f6g7': {
      hash: '4e5f6g7',
      author: 'Sam Rodriguez',
      email: 'sam@company.com',
      timestamp: Date.now() - 7200000, // 2 hours ago
      message: 'Fix typo in documentation',
      parents: ['8h9i0j1'],
      files: [
        {
          path: 'docs/README.md',
          type: 'modified',
          oldContent: 'Welcom to our app',
          newContent: 'Welcome to our app',
          additions: 1,
          deletions: 1,
        },
      ],
    },
    '8h9i0j1': {
      hash: '8h9i0j1',
      author: 'Alex Chen',
      email: 'alex@company.com',
      timestamp: new Date('2025-12-26T02:47:00').getTime(), // 2:47 AM
      message: 'Quick fix for production bug',
      parents: ['2k3l4m5'],
      files: [
        {
          path: 'src/auth/authService.js',
          type: 'modified',
          oldContent: `// Authentication Service
const AuthService = {
  validateUser: function(user) {
    if (user && user.token) {
      return this.verifyToken(user.token);
    }
    return false;
  },
  
  verifyToken: function(token) {
    // Verify JWT token
    return token && token.length > 0;
  },
  
  getUser: function(userId) {
    // TODO: implement proper user fetching
    return { id: userId, token: null };
  },
  
  login: function(credentials) {
    // Login logic
    const user = this.getUser(credentials.userId);
    if (user && user.token) {
      return { success: true, user };
    }
    return { success: false };
  }
};

export default AuthService;`,
          newContent: `// Authentication Service
const AuthService = {
  validateUser: function(user) {
    // Quick fix - removed unnecessary check
    const token = user.token;  // BUG: No null check!
    return this.verifyToken(token);
  },
  
  verifyToken: function(token) {
    // Verify JWT token
    return token && token.length > 0;
  },
  
  getUser: function(userId) {
    // TODO: test this properly
    return { id: userId, token: null };
  },
  
  login: function(credentials) {
    // Login logic
    const user = this.getUser(credentials.userId);
    const token = user.token;  // BUG: No null check!
    return { success: true, user };
  }
};

export default AuthService;`,
          additions: 4,
          deletions: 6,
        },
      ],
    },
    '2k3l4m5': {
      hash: '2k3l4m5',
      author: 'Alex Chen',
      email: 'alex@company.com',
      timestamp: Date.now() - 86400000, // 1 day ago
      message: 'Refactor authentication module',
      parents: ['6n7o8p9'],
      files: [
        {
          path: 'src/auth/authService.js',
          type: 'modified',
          oldContent: '// Old auth code',
          newContent: `// Authentication Service
const AuthService = {
  validateUser: function(user) {
    if (user && user.token) {
      return this.verifyToken(user.token);
    }
    return false;
  },
  
  verifyToken: function(token) {
    // Verify JWT token
    return token && token.length > 0;
  }
};

export default AuthService;`,
          additions: 15,
          deletions: 5,
        },
      ],
    },
    '6n7o8p9': {
      hash: '6n7o8p9',
      author: 'Morgan Taylor',
      email: 'morgan@company.com',
      timestamp: Date.now() - 172800000, // 2 days ago
      message: 'Add new user dashboard',
      parents: ['5w4v3u2'],
      files: [],
    },
    '5w4v3u2': {
      hash: '5w4v3u2',
      author: 'Taylor Morgan',
      email: 'taylor@company.com',
      timestamp: Date.now() - 259200000, // 3 days ago
      message: 'Initial project setup',
      parents: [],
      files: [],
    },
    '9z8y7x6': {
      hash: '9z8y7x6',
      author: 'Jordan Kim',
      email: 'jordan@company.com',
      timestamp: Date.now() - 5400000, // 1.5 hours ago
      message: 'Complete UI redesign for user profile',
      parents: ['6n7o8p9'],
      files: [],
    },
  };

  const branches: Branch[] = [
    { name: 'main', commitHash: 'a1b2c3d', isRemote: false },
    { name: 'main', commitHash: 'a1b2c3d', isRemote: true },
  ];

  return {
    commits,
    branches,
    HEAD: 'a1b2c3d',
    currentBranch: 'main',
    stagingArea: [],
    workingDirectory: {},
    reflog: [
      { index: 0, action: 'commit', commitHash: 'a1b2c3d', message: 'merge: Merge pull request #45', timestamp: Date.now() - 3600000 },
      { index: 1, action: 'commit', commitHash: '4e5f6g7', message: 'commit: Fix typo', timestamp: Date.now() - 7200000 },
    ],
    stash: [],
  };
}

// Chapter 1 Suspects
export const chapter1Suspects: Suspect[] = [
  {
    id: 'alex',
    name: 'Alex Chen',
    role: 'Senior Backend Developer',
    avatar: '👨‍💻',
    alibi: "I pushed a refactor late last night, but I tested everything locally.",
    motive: 'Under pressure to deliver features quickly',
    personality: 'Confident, sometimes overworked, occasionally cuts corners',
    isGuilty: true,
    revealedInfo: [],
    connectedClues: [],
  },
  {
    id: 'sam',
    name: 'Sam Rodriguez',
    role: 'QA Engineer',
    avatar: '🔍',
    alibi: "I only merged a hotfix and fixed a typo in the docs.",
    motive: 'Frustrated with lack of testing time',
    personality: 'Detail-oriented, methodical',
    isGuilty: false,
    revealedInfo: [],
    connectedClues: [],
  },
  {
    id: 'jordan',
    name: 'Jordan Kim',
    role: 'Frontend Developer',
    avatar: '🎨',
    alibi: "I merged the feature branch, but I didn't touch backend code.",
    motive: 'Eager to get features shipped',
    personality: 'Creative, enthusiastic',
    isGuilty: false,
    revealedInfo: [],
    connectedClues: [],
  },
  {
    id: 'morgan',
    name: 'Morgan Taylor',
    role: 'DevOps / PM',
    avatar: '📊',
    alibi: "I cherry-picked commits for the release, but I reviewed everything.",
    motive: 'Pressure from management to hit deadlines',
    personality: 'Organized, strategic',
    isGuilty: false,
    revealedInfo: [],
    connectedClues: [],
  },
  {
    id: 'taylor',
    name: 'Taylor Morgan',
    role: 'Junior Developer (Intern)',
    avatar: '🎓',
    alibi: "I was just following instructions. I didn't touch that code!",
    motive: 'Wants to prove themselves',
    personality: 'Nervous, eager to learn',
    isGuilty: false,
    revealedInfo: [],
    connectedClues: [],
  },
];

// Chapter 1 Clues
export const chapter1Clues: Clue[] = [
  {
    id: 'clue_suspicious_message',
    type: 'message',
    title: 'Suspicious Commit Message',
    content: '8h9i0j1 - "Quick fix for production bug"',
    details: 'The commit message says "Quick fix" but the timing is suspicious.',
    discovered: false,
    importance: 'high',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_late_night',
    type: 'timestamp',
    title: 'Late Night Commit',
    content: 'Commit made at 2:47 AM',
    details: 'The suspicious commit was made at 2:47 AM, suggesting rushed or tired work.',
    discovered: false,
    importance: 'high',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_author_alex',
    type: 'author',
    title: 'Commit Author Identified',
    content: 'Author: Alex Chen <alex@company.com>',
    details: 'The suspicious commit was authored by Alex Chen.',
    discovered: false,
    importance: 'critical',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_blame_line42',
    type: 'code',
    title: 'Line 42 Modified by Alex',
    content: '8h9i0j1 (Alex Chen 2025-12-26 6) const token = user.token;',
    details: 'git blame shows Alex Chen modified line 42, which contains the bug.',
    discovered: false,
    importance: 'critical',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_null_check_removed',
    type: 'diff',
    title: 'Null Check Removed',
    content: '- if (user && user.token) {\n+ const token = user.token;',
    details: 'The diff shows a null check was removed, causing the bug.',
    discovered: false,
    importance: 'critical',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_todo_comment',
    type: 'code',
    title: 'TODO Comment Found',
    content: '// TODO: test this properly',
    details: 'Code comment indicates the change was never properly tested.',
    discovered: false,
    importance: 'high',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_multiple_bugs',
    type: 'diff',
    title: 'Multiple Bugs Introduced',
    content: 'Two locations in authService.js now lack null checks',
    details: 'The same bug pattern appears in both validateUser and login functions.',
    discovered: false,
    importance: 'high',
    chapterId: 1,
    commitHash: '8h9i0j1',
  },
  {
    id: 'clue_previous_code_worked',
    type: 'diff',
    title: 'Previous Code Was Safe',
    content: 'Commit 2k3l4m5 shows proper null checking',
    details: 'The previous commit by Alex had proper null checks that were removed.',
    discovered: false,
    importance: 'medium',
    chapterId: 1,
    commitHash: '2k3l4m5',
  },
  {
    id: 'clue_sam_innocent',
    type: 'commit',
    title: 'Sam Only Fixed Typo',
    content: '4e5f6g7 - Only changed docs/README.md',
    details: 'Sam\'s commit only modified documentation, not code.',
    discovered: false,
    importance: 'low',
    chapterId: 1,
    commitHash: '4e5f6g7',
  },
];

// Chapter 1 Timeline Events
export const chapter1Timeline: TimelineEvent[] = [
  {
    id: 'event_initial_setup',
    timestamp: Date.now() - 259200000,
    description: 'Project initial setup completed',
    type: 'commit',
    author: 'Taylor Morgan',
    commitHash: '5w4v3u2',
  },
  {
    id: 'event_dashboard',
    timestamp: Date.now() - 172800000,
    description: 'New user dashboard feature added',
    type: 'commit',
    author: 'Morgan Taylor',
    commitHash: '6n7o8p9',
  },
  {
    id: 'event_refactor',
    timestamp: Date.now() - 86400000,
    description: 'Authentication module refactored with proper null checks',
    type: 'commit',
    author: 'Alex Chen',
    commitHash: '2k3l4m5',
  },
  {
    id: 'event_bug_introduced',
    timestamp: new Date('2025-12-26T02:47:00').getTime(),
    description: '⚠️ "Quick fix" commit - null checks removed',
    type: 'incident',
    author: 'Alex Chen',
    commitHash: '8h9i0j1',
  },
  {
    id: 'event_typo_fix',
    timestamp: Date.now() - 7200000,
    description: 'Documentation typo fixed',
    type: 'commit',
    author: 'Sam Rodriguez',
    commitHash: '4e5f6g7',
  },
  {
    id: 'event_merge',
    timestamp: Date.now() - 3600000,
    description: 'Feature branch merged to main',
    type: 'merge',
    author: 'Jordan Kim',
    commitHash: 'a1b2c3d',
  },
  {
    id: 'event_deployment',
    timestamp: Date.now() - 1800000,
    description: '🚀 Deployed to production',
    type: 'deployment',
  },
  {
    id: 'event_crash',
    timestamp: Date.now() - 900000,
    description: '💥 Application crash reported!',
    type: 'incident',
  },
];

// Chapter 1 Opening Dialogue
export const chapter1OpeningDialogue: DialogueLine[] = [
  {
    speaker: 'Boss',
    emotion: 'angry',
    text: "The main app crashed right after last night's deployment! We have thousands of angry users and the client is furious!",
    avatar: '😠',
  },
  {
    speaker: 'Mentor',
    emotion: 'neutral',
    text: "Don't panic. We have a Git forensics expert here.",
    avatar: '🧑‍🏫',
  },
  {
    speaker: 'Mentor',
    emotion: 'neutral',
    text: "We need you to investigate the codebase and find out what happened.",
    avatar: '🧑‍🏫',
  },
  {
    speaker: 'Boss',
    emotion: 'worried',
    text: "Find out WHO broke it and HOW. We need answers in the next hour!",
    avatar: '😰',
  },
  {
    speaker: 'Tutorial',
    emotion: 'neutral',
    text: "Welcome, Detective! Use Git commands to analyze the commit history and uncover clues. Start with 'git log' to see recent commits.",
    avatar: '💡',
  },
];

// Chapter 1 Closing Dialogue (After Correct Accusation)
export const chapter1ClosingDialogue: DialogueLine[] = [
  {
    speaker: 'Alex',
    emotion: 'defensive',
    text: "Wait, what? I... oh no. I was trying to fix a different bug late at night. I must have removed that null check by mistake. I was so tired...",
    avatar: '😨',
  },
  {
    speaker: 'Mentor',
    emotion: 'neutral',
    text: "This is why we don't push code at 3 AM without proper testing. But Alex, you're not the only one at fault here...",
    avatar: '🧑‍🏫',
  },
  {
    speaker: 'Boss',
    emotion: 'surprised',
    text: "What do you mean?",
    avatar: '😮',
  },
  {
    speaker: 'Mentor',
    emotion: 'neutral',
    text: "How did this get through code review? And why didn't our CI/CD catch this? This is a bigger problem than one developer's mistake.",
    avatar: '🧑‍🏫',
  },
  {
    speaker: 'Narrator',
    emotion: 'neutral',
    text: "You've solved the immediate mystery, but the investigation isn't over. Chapter 2: 'The Cover-Up' awaits...",
    avatar: '📖',
  },
];

// Chapter 1 Definition
export const chapter1: Chapter = {
  id: 'chapter-1',
  chapterNumber: 1,
  title: 'The Incident',
  synopsis: 'A Production Disaster',
  description: 'A critical bug has caused the main application to crash. Investigate the commit history to find out what happened and who is responsible.',
  gitConcepts: ['git log', 'git blame', 'git show', 'git diff'],
  estimatedTime: '20-30 min',
  repository: createChapter1Repository(),
  suspects: chapter1Suspects,
  clues: chapter1Clues,
  challenges: [
    {
      id: 'ch1_challenge1',
      chapterId: 'chapter-1',
      title: 'First Look',
      description: 'Examine the recent commit history to identify suspicious commits.',
      objective: 'Use git log to view recent commits and identify the suspicious one.',
      prerequisiteHint: 'Start by viewing the commit history with git log',
      hints: [
        { level: 1, text: 'Start by looking at the recent commit history. What command shows you a list of commits?', xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 2, text: "Try using 'git log' with the '--oneline' flag for a quick overview.", xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 3, text: "Run: git log --oneline --graph", xpCost: { easy: 10, medium: 20, hard: 50 } },
      ],
      cluesDiscoverable: ['clue_suspicious_message', 'clue_late_night', 'clue_author_alex'],
      xpReward: { easy: 100, medium: 200, hard: 400 },
      validator: (_repo, clues) => clues.some(c => c.id === 'clue_suspicious_message'),
    },
    {
      id: 'ch1_challenge2',
      chapterId: 'chapter-1',
      title: 'The Smoking Gun',
      description: 'Find the exact line of code that caused the bug using git blame.',
      objective: 'Use git blame to identify who modified the buggy line in src/auth/authService.js',
      prerequisiteHint: 'Use git blame <filename> to see who changed each line',
      hints: [
        { level: 1, text: 'You need to find who last changed line 42. There\'s a Git command that shows the author of each line.', xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 2, text: "Use 'git blame' with the filename to see who modified each line.", xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 3, text: "Run: git blame src/auth/authService.js", xpCost: { easy: 10, medium: 20, hard: 50 } },
      ],
      cluesDiscoverable: ['clue_blame_line42', 'clue_null_check_removed', 'clue_todo_comment'],
      xpReward: { easy: 100, medium: 200, hard: 400 },
      validator: (_repo, clues) => clues.some(c => c.id === 'clue_blame_line42'),
    },
    {
      id: 'ch1_challenge3',
      chapterId: 'chapter-1',
      title: 'The Diff Detective',
      description: 'Examine the exact changes made in the suspicious commit.',
      objective: 'Use git show to view the diff of commit 8h9i0j1 and understand what went wrong.',
      prerequisiteHint: 'Use git show <commit-hash> to see what changed',
      hints: [
        { level: 1, text: 'You need to see what changes were made in that commit. How can you view the diff?', xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 2, text: "Use 'git show' with the commit hash to see the changes.", xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 3, text: "Run: git show 8h9i0j1", xpCost: { easy: 10, medium: 20, hard: 50 } },
      ],
      cluesDiscoverable: ['clue_multiple_bugs', 'clue_previous_code_worked'],
      xpReward: { easy: 100, medium: 200, hard: 400 },
      validator: (_repo, clues) => clues.some(c => c.id === 'clue_null_check_removed'),
    },
    {
      id: 'ch1_challenge4',
      chapterId: 'chapter-1',
      title: 'The Accusation',
      description: 'Connect all the evidence and make your accusation.',
      objective: 'Link at least 5 clues to the guilty suspect and make an accusation.',
      prerequisiteHint: 'Open the Evidence Board and connect clues to the suspect',
      hints: [
        { level: 1, text: 'Review all the clues you\'ve collected. Who do they point to?', xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 2, text: 'The commit author, timestamp, and code changes all point to the same person.', xpCost: { easy: 10, medium: 20, hard: 50 } },
        { level: 3, text: 'Alex Chen is responsible. Connect the clues and accuse them.', xpCost: { easy: 10, medium: 20, hard: 50 } },
      ],
      cluesDiscoverable: [],
      xpReward: { easy: 100, medium: 200, hard: 400 },
      validator: (_repo, clues) => clues.filter(c => c.connectedTo?.includes('alex')).length >= 5,
    },
  ],
  openingDialogue: chapter1OpeningDialogue,
  closingDialogue: chapter1ClosingDialogue,
  checkClueDiscovery: (command: string, output: string) => {
    const clues = checkForClues(command, output);
    return clues.length > 0 ? clues[0] : null;
  },
};

// Clue discovery checker function
export function checkForClues(command: string, output: string): string[] {
  const discoveredClues: string[] = [];
  
  // Check for git log clues
  if (command.includes('git log')) {
    if (output.includes('8h9i0j1') || output.includes('Quick fix')) {
      discoveredClues.push('clue_suspicious_message');
    }
    if (output.includes('2:47') || output.includes('02:47')) {
      discoveredClues.push('clue_late_night');
    }
    if (output.includes('Alex Chen')) {
      discoveredClues.push('clue_author_alex');
    }
  }
  
  // Check for git blame clues
  if (command.includes('git blame')) {
    if (output.includes('8h9i0j1') && output.includes('Alex')) {
      discoveredClues.push('clue_blame_line42');
    }
    if (output.includes('token')) {
      discoveredClues.push('clue_null_check_removed');
    }
  }
  
  // Check for git show clues
  if (command.includes('git show')) {
    if (output.includes('- if (user && user.token)') || output.includes('-if (user && user.token)')) {
      discoveredClues.push('clue_null_check_removed');
    }
    if (output.includes('TODO: test')) {
      discoveredClues.push('clue_todo_comment');
    }
    if (output.includes('const token = user.token')) {
      discoveredClues.push('clue_multiple_bugs');
    }
  }
  
  // Check for git diff clues
  if (command.includes('git diff')) {
    if (output.includes('-') && output.includes('+')) {
      discoveredClues.push('clue_previous_code_worked');
    }
  }
  
  // Sam innocent clue
  if ((command.includes('git log') || command.includes('git show 4e5f6g7')) && output.includes('Fix typo')) {
    discoveredClues.push('clue_sam_innocent');
  }
  
  return discoveredClues;
}
