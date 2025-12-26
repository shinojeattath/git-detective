// Command Parser - Parse and execute Git commands
import { GitRepository } from '../../types';
import {
  getCommitHistory,
  formatLogOneline,
  formatLogGraph,
  formatLogFull,
  gitBlame,
  formatBlame,
  gitShow,
  gitDiff,
  gitStatus,
  resolveRef,
  getCommitByHash,
} from './gitSimulator';

export interface CommandResult {
  output: string;
  success: boolean;
  cluesDiscovered?: string[];
  error?: string;
}

interface ParsedCommand {
  command: string;
  subcommand?: string;
  args: string[];
  flags: Record<string, string | boolean>;
}

function parseCommand(input: string): ParsedCommand | null {
  const parts = input.trim().split(/\s+/);
  
  if (parts.length === 0 || parts[0] !== 'git') {
    return null;
  }
  
  const result: ParsedCommand = {
    command: 'git',
    args: [],
    flags: {},
  };
  
  if (parts.length > 1) {
    result.subcommand = parts[1];
  }
  
  for (let i = 2; i < parts.length; i++) {
    const part = parts[i];
    
    if (part.startsWith('--')) {
      const [key, value] = part.substring(2).split('=');
      result.flags[key] = value || true;
    } else if (part.startsWith('-')) {
      const flags = part.substring(1);
      for (const flag of flags) {
        result.flags[flag] = true;
      }
    } else {
      result.args.push(part);
    }
  }
  
  return result;
}

export function executeCommand(
  input: string,
  repo: GitRepository,
  clueChecker?: (command: string, output: string) => string[]
): CommandResult {
  const parsed = parseCommand(input);
  
  if (!parsed) {
    return {
      output: `Command not found: ${input.split(' ')[0]}. Did you mean 'git'?`,
      success: false,
      error: 'invalid_command',
    };
  }
  
  if (!parsed.subcommand) {
    return {
      output: `usage: git <command> [<args>]

These are common Git commands:

   log        Show commit logs
   blame      Show what revision and author last modified each line
   show       Show various types of objects
   diff       Show changes between commits
   status     Show the working tree status

'git help -a' and 'git help -g' list available subcommands`,
      success: true,
    };
  }
  
  let result: CommandResult;
  
  switch (parsed.subcommand) {
    case 'log':
      result = handleLog(repo, parsed);
      break;
    case 'blame':
      result = handleBlame(repo, parsed);
      break;
    case 'show':
      result = handleShow(repo, parsed);
      break;
    case 'diff':
      result = handleDiff(repo, parsed);
      break;
    case 'status':
      result = handleStatus(repo);
      break;
    case 'help':
      result = handleHelp(parsed);
      break;
    default:
      result = {
        output: `git: '${parsed.subcommand}' is not a git command. See 'git --help'.

The most similar commands are
   log
   show
   diff
   blame`,
        success: false,
        error: 'unknown_command',
      };
  }
  
  // Check for clues if a checker is provided
  if (clueChecker && result.success) {
    const discoveredClues = clueChecker(input, result.output);
    result.cluesDiscovered = discoveredClues;
  }
  
  return result;
}

function handleLog(repo: GitRepository, parsed: ParsedCommand): CommandResult {
  let limit = 50;
  let startRef = 'HEAD';
  
  // Parse flags
  if (parsed.flags['n'] && typeof parsed.flags['n'] === 'string') {
    limit = parseInt(parsed.flags['n'], 10);
  }
  
  // Check for -<number> flag (e.g., -10)
  for (const [key, value] of Object.entries(parsed.flags)) {
    const num = parseInt(key, 10);
    if (!isNaN(num)) {
      limit = num;
    }
  }
  
  // Parse range (e.g., HEAD~5..HEAD)
  if (parsed.args.length > 0) {
    const rangeMatch = parsed.args[0].match(/^(.+)\.\.(.+)$/);
    if (rangeMatch) {
      startRef = rangeMatch[2];
      // TODO: Implement proper range handling
    } else {
      startRef = parsed.args[0];
    }
  }
  
  const commits = getCommitHistory(repo, startRef, limit);
  
  if (commits.length === 0) {
    return {
      output: 'fatal: your current branch does not have any commits yet',
      success: false,
    };
  }
  
  let output: string;
  
  if (parsed.flags['oneline']) {
    if (parsed.flags['graph']) {
      output = formatLogGraph(commits, repo);
    } else {
      output = formatLogOneline(commits, repo);
    }
  } else if (parsed.flags['graph']) {
    output = formatLogGraph(commits, repo);
  } else if (parsed.flags['p'] || parsed.flags['patch']) {
    output = commits.map(c => formatLogFull(c)).join('\n');
  } else {
    output = commits.map(c => formatLogFull(c)).join('\n');
  }
  
  return { output, success: true };
}

function handleBlame(repo: GitRepository, parsed: ParsedCommand): CommandResult {
  if (parsed.args.length === 0) {
    return {
      output: 'usage: git blame [<options>] <file>',
      success: false,
    };
  }
  
  const filePath = parsed.args[parsed.args.length - 1];
  const entries = gitBlame(repo, filePath);
  
  if (entries.length === 0) {
    return {
      output: `fatal: no such path '${filePath}' in HEAD`,
      success: false,
    };
  }
  
  // Handle -L flag for line range
  let filteredEntries = entries;
  if (parsed.flags['L'] && typeof parsed.flags['L'] === 'string') {
    const [start, end] = parsed.flags['L'].split(',').map(n => parseInt(n, 10));
    filteredEntries = entries.filter(e => e.lineNumber >= start && e.lineNumber <= end);
  }
  
  return {
    output: formatBlame(filteredEntries),
    success: true,
  };
}

function handleShow(repo: GitRepository, parsed: ParsedCommand): CommandResult {
  const ref = parsed.args[0] || 'HEAD';
  
  // Check for file path (e.g., git show commit:path)
  if (ref.includes(':')) {
    const [commitRef, filePath] = ref.split(':');
    const hash = resolveRef(repo, commitRef);
    if (!hash) {
      return {
        output: `fatal: bad object ${commitRef}`,
        success: false,
      };
    }
    
    const commit = getCommitByHash(repo, hash);
    if (!commit) {
      return {
        output: `fatal: bad object ${commitRef}`,
        success: false,
      };
    }
    
    const file = commit.files.find(f => f.path === filePath);
    if (!file) {
      return {
        output: `fatal: path '${filePath}' does not exist in '${commitRef}'`,
        success: false,
      };
    }
    
    return {
      output: file.newContent || '',
      success: true,
    };
  }
  
  const output = gitShow(repo, ref);
  const success = !output.startsWith('fatal:');
  
  return { output, success };
}

function handleDiff(repo: GitRepository, parsed: ParsedCommand): CommandResult {
  if (parsed.args.length < 2) {
    // Show working directory diff (empty for now)
    return {
      output: '',
      success: true,
    };
  }
  
  // Handle ref1~1 ref1 syntax
  let ref1 = parsed.args[0];
  let ref2 = parsed.args[1];
  
  // Handle shorthand like 8h9i0j1~1 8h9i0j1
  const output = gitDiff(repo, ref1, ref2);
  const success = !output.startsWith('fatal:');
  
  return { output, success };
}

function handleStatus(repo: GitRepository): CommandResult {
  return {
    output: gitStatus(repo),
    success: true,
  };
}

function handleHelp(parsed: ParsedCommand): CommandResult {
  const topic = parsed.args[0];
  
  const helpTexts: Record<string, string> = {
    log: `NAME
    git-log - Show commit logs

SYNOPSIS
    git log [<options>] [<revision range>] [[--] <path>...]

DESCRIPTION
    Shows the commit logs.

OPTIONS
    --oneline
        Show each commit on a single line.
    
    --graph
        Draw a text-based graphical representation of the commit history.
    
    -n <number>, -<number>
        Limit the number of commits to output.
    
    --author=<pattern>
        Limit output to commits by a specific author.

EXAMPLES
    git log --oneline --graph
    git log -n 10
    git log --author="Alex"`,
    
    blame: `NAME
    git-blame - Show what revision and author last modified each line of a file

SYNOPSIS
    git blame [-L <range>] <file>

DESCRIPTION
    Annotates each line in the given file with information from the revision
    which last modified the line.

OPTIONS
    -L <start>,<end>
        Annotate only the line range given.

EXAMPLES
    git blame src/auth/authService.js
    git blame -L 40,45 src/auth/authService.js`,
    
    show: `NAME
    git-show - Show various types of objects

SYNOPSIS
    git show [<object>...]

DESCRIPTION
    Shows one or more objects (blobs, trees, tags and commits).
    
    For commits it shows the log message and textual diff.

EXAMPLES
    git show HEAD
    git show abc1234
    git show HEAD:src/file.js`,
    
    diff: `NAME
    git-diff - Show changes between commits, commit and working tree, etc

SYNOPSIS
    git diff [<commit>] [<commit>] [--] [<path>...]

DESCRIPTION
    Show changes between two commits.

EXAMPLES
    git diff HEAD~1 HEAD
    git diff abc1234 def5678`,
  };
  
  if (topic && helpTexts[topic]) {
    return { output: helpTexts[topic], success: true };
  }
  
  return {
    output: `usage: git help <command>

Available help topics:
   log      Show commit logs
   blame    Show what revision and author last modified each line
   show     Show various types of objects
   diff     Show changes between commits`,
    success: true,
  };
}

export function getSuggestions(input: string): string[] {
  const suggestions: string[] = [];
  const commands = ['log', 'blame', 'show', 'diff', 'status', 'help'];
  
  const parts = input.trim().split(/\s+/);
  
  if (parts.length === 1 && parts[0] === 'git') {
    return commands.map(c => `git ${c}`);
  }
  
  if (parts.length === 2 && parts[0] === 'git') {
    const partial = parts[1].toLowerCase();
    return commands
      .filter(c => c.startsWith(partial))
      .map(c => `git ${c}`);
  }
  
  // Suggest flags based on command
  if (parts.length >= 2 && parts[0] === 'git') {
    const cmd = parts[1];
    const lastPart = parts[parts.length - 1];
    
    if (lastPart.startsWith('-')) {
      switch (cmd) {
        case 'log':
          return ['--oneline', '--graph', '--all', '-n', '--author=']
            .filter(f => f.startsWith(lastPart))
            .map(f => [...parts.slice(0, -1), f].join(' '));
        case 'blame':
          return ['-L']
            .filter(f => f.startsWith(lastPart))
            .map(f => [...parts.slice(0, -1), f].join(' '));
      }
    }
  }
  
  return suggestions;
}
