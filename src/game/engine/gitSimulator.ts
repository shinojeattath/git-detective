// Git Simulation Engine - Core Logic
import { GitRepository, Commit, Branch, FileChange, BlameEntry, FileDiff, DiffLine, ReflogEntry } from '../../types';
import { v4 as uuidv4 } from 'uuid';

export function generateShortHash(): string {
  return uuidv4().replace(/-/g, '').substring(0, 7);
}

export function createEmptyRepository(): GitRepository {
  return {
    commits: {},
    branches: [],
    HEAD: '',
    currentBranch: 'main',
    stagingArea: [],
    workingDirectory: {},
    reflog: [],
    stash: [],
  };
}

export function addReflogEntry(
  repo: GitRepository,
  action: string,
  commitHash: string,
  message: string
): GitRepository {
  const entry: ReflogEntry = {
    index: repo.reflog.length,
    action,
    commitHash,
    message,
    timestamp: Date.now(),
  };
  return {
    ...repo,
    reflog: [entry, ...repo.reflog],
  };
}

export function getCommitByHash(repo: GitRepository, hash: string): Commit | undefined {
  // Support short hashes
  if (hash.length < 7) {
    const matches = Object.keys(repo.commits).filter(h => h.startsWith(hash));
    if (matches.length === 1) {
      return repo.commits[matches[0]];
    }
    return undefined;
  }
  return repo.commits[hash];
}

export function getBranchByName(repo: GitRepository, name: string): Branch | undefined {
  return repo.branches.find(b => b.name === name);
}

export function getHeadCommit(repo: GitRepository): Commit | undefined {
  return getCommitByHash(repo, repo.HEAD);
}

export function resolveRef(repo: GitRepository, ref: string): string | undefined {
  // HEAD
  if (ref === 'HEAD') {
    return repo.HEAD;
  }
  
  // HEAD~n or HEAD^n
  const headMatch = ref.match(/^HEAD([~^])(\d*)$/);
  if (headMatch) {
    let current = repo.HEAD;
    const steps = parseInt(headMatch[2] || '1', 10);
    for (let i = 0; i < steps; i++) {
      const commit = getCommitByHash(repo, current);
      if (!commit || commit.parents.length === 0) {
        return undefined;
      }
      current = commit.parents[0];
    }
    return current;
  }
  
  // Branch name
  const branch = getBranchByName(repo, ref);
  if (branch) {
    return branch.commitHash;
  }
  
  // Direct commit hash
  const commit = getCommitByHash(repo, ref);
  if (commit) {
    return commit.hash;
  }
  
  return undefined;
}

export function getCommitHistory(
  repo: GitRepository,
  startRef: string = 'HEAD',
  limit: number = 50
): Commit[] {
  const startHash = resolveRef(repo, startRef);
  if (!startHash) return [];
  
  const visited = new Set<string>();
  const result: Commit[] = [];
  const queue: string[] = [startHash];
  
  while (queue.length > 0 && result.length < limit) {
    const hash = queue.shift()!;
    if (visited.has(hash)) continue;
    visited.add(hash);
    
    const commit = getCommitByHash(repo, hash);
    if (!commit) continue;
    
    result.push(commit);
    queue.push(...commit.parents);
  }
  
  // Sort by timestamp descending
  result.sort((a, b) => b.timestamp - a.timestamp);
  
  return result;
}

export function formatLogOneline(commits: Commit[], repo: GitRepository): string {
  return commits.map(commit => {
    const refs: string[] = [];
    
    // Check if HEAD points here
    if (repo.HEAD === commit.hash) {
      if (repo.currentBranch) {
        refs.push(`HEAD -> ${repo.currentBranch}`);
      } else {
        refs.push('HEAD');
      }
    }
    
    // Check for branch refs
    repo.branches.forEach(branch => {
      if (branch.commitHash === commit.hash && branch.name !== repo.currentBranch) {
        refs.push(branch.isRemote ? `origin/${branch.name}` : branch.name);
      }
    });
    
    const refStr = refs.length > 0 ? ` (${refs.join(', ')})` : '';
    const shortHash = commit.hash.substring(0, 7);
    const shortMessage = commit.message.split('\n')[0].substring(0, 50);
    
    return `${shortHash}${refStr} ${shortMessage}`;
  }).join('\n');
}

export function formatLogGraph(commits: Commit[], repo: GitRepository): string {
  return commits.map((commit, index) => {
    const refs: string[] = [];
    
    if (repo.HEAD === commit.hash) {
      if (repo.currentBranch) {
        refs.push(`HEAD -> ${repo.currentBranch}`);
      } else {
        refs.push('HEAD');
      }
    }
    
    repo.branches.forEach(branch => {
      if (branch.commitHash === commit.hash && branch.name !== repo.currentBranch) {
        refs.push(branch.isRemote ? `origin/${branch.name}` : branch.name);
      }
    });
    
    const refStr = refs.length > 0 ? ` (${refs.join(', ')})` : '';
    const shortHash = commit.hash.substring(0, 7);
    const shortMessage = commit.message.split('\n')[0];
    const prefix = index === 0 ? '* ' : '| * ';
    
    return `${prefix}${shortHash}${refStr} ${shortMessage}`;
  }).join('\n');
}

export function formatLogFull(commit: Commit): string {
  const date = new Date(commit.timestamp).toLocaleString();
  return `commit ${commit.hash}
Author: ${commit.author} <${commit.email}>
Date:   ${date}

    ${commit.message}
`;
}

export function gitBlame(repo: GitRepository, filePath: string): BlameEntry[] {
  const result: BlameEntry[] = [];
  const commits = getCommitHistory(repo);
  
  // Find the current content of the file
  let currentContent: string | undefined;
  for (const commit of commits) {
    const fileChange = commit.files.find(f => f.path === filePath);
    if (fileChange && fileChange.newContent) {
      currentContent = fileChange.newContent;
      break;
    }
  }
  
  if (!currentContent) return result;
  
  const lines = currentContent.split('\n');
  
  // For each line, find who last modified it
  lines.forEach((lineContent, index) => {
    let foundCommit: Commit | undefined;
    
    for (const commit of commits) {
      const fileChange = commit.files.find(f => f.path === filePath);
      if (fileChange && fileChange.newContent?.includes(lineContent)) {
        foundCommit = commit;
        break;
      }
    }
    
    if (foundCommit) {
      result.push({
        lineNumber: index + 1,
        commitHash: foundCommit.hash,
        author: foundCommit.author,
        timestamp: foundCommit.timestamp,
        content: lineContent,
      });
    }
  });
  
  return result;
}

export function formatBlame(entries: BlameEntry[]): string {
  return entries.map(entry => {
    const shortHash = entry.commitHash.substring(0, 8);
    const date = new Date(entry.timestamp).toISOString().split('T')[0];
    const author = entry.author.padEnd(15).substring(0, 15);
    return `${shortHash} (${author} ${date} ${entry.lineNumber.toString().padStart(3)}) ${entry.content}`;
  }).join('\n');
}

export function gitShow(repo: GitRepository, ref: string): string {
  const hash = resolveRef(repo, ref);
  if (!hash) return `fatal: bad object ${ref}`;
  
  const commit = getCommitByHash(repo, hash);
  if (!commit) return `fatal: bad object ${ref}`;
  
  let output = formatLogFull(commit);
  
  if (commit.files.length > 0) {
    output += '\n';
    commit.files.forEach(file => {
      output += `\ndiff --git a/${file.path} b/${file.path}\n`;
      if (file.type === 'added') {
        output += `new file mode 100644\n`;
      }
      output += `--- ${file.type === 'added' ? '/dev/null' : 'a/' + file.path}\n`;
      output += `+++ ${file.type === 'deleted' ? '/dev/null' : 'b/' + file.path}\n`;
      
      if (file.oldContent || file.newContent) {
        const oldLines = (file.oldContent || '').split('\n');
        const newLines = (file.newContent || '').split('\n');
        
        output += `@@ -1,${oldLines.length} +1,${newLines.length} @@\n`;
        
        oldLines.forEach(line => {
          if (line && !newLines.includes(line)) {
            output += `-${line}\n`;
          }
        });
        
        newLines.forEach(line => {
          if (line && !oldLines.includes(line)) {
            output += `+${line}\n`;
          } else if (line) {
            output += ` ${line}\n`;
          }
        });
      }
    });
  }
  
  return output;
}

export function gitDiff(repo: GitRepository, ref1: string, ref2: string): string {
  const hash1 = resolveRef(repo, ref1);
  const hash2 = resolveRef(repo, ref2);
  
  if (!hash1 || !hash2) {
    return `fatal: bad revision '${!hash1 ? ref1 : ref2}'`;
  }
  
  const commit1 = getCommitByHash(repo, hash1);
  const commit2 = getCommitByHash(repo, hash2);
  
  if (!commit1 || !commit2) {
    return 'fatal: bad object';
  }
  
  // Show diff between two commits
  let output = '';
  
  commit2.files.forEach(file => {
    output += `diff --git a/${file.path} b/${file.path}\n`;
    output += `--- a/${file.path}\n`;
    output += `+++ b/${file.path}\n`;
    
    if (file.oldContent || file.newContent) {
      const oldLines = (file.oldContent || '').split('\n');
      const newLines = (file.newContent || '').split('\n');
      
      output += `@@ -1,${oldLines.length} +1,${newLines.length} @@\n`;
      
      oldLines.forEach(line => {
        if (line && !newLines.includes(line)) {
          output += `-${line}\n`;
        }
      });
      
      newLines.forEach(line => {
        if (line && !oldLines.includes(line)) {
          output += `+${line}\n`;
        }
      });
    }
  });
  
  return output || 'No differences found';
}

export function gitStatus(repo: GitRepository): string {
  let output = `On branch ${repo.currentBranch || '(detached HEAD)'}\n\n`;
  
  if (repo.stagingArea.length > 0) {
    output += `Changes to be committed:\n`;
    output += `  (use "git restore --staged <file>..." to unstage)\n`;
    repo.stagingArea.forEach(file => {
      const status = file.type === 'added' ? 'new file' : file.type === 'modified' ? 'modified' : 'deleted';
      output += `\t${status}:   ${file.path}\n`;
    });
    output += '\n';
  }
  
  if (Object.keys(repo.workingDirectory).length > 0) {
    output += `Changes not staged for commit:\n`;
    output += `  (use "git add <file>..." to update what will be committed)\n`;
    Object.keys(repo.workingDirectory).forEach(path => {
      output += `\tmodified:   ${path}\n`;
    });
    output += '\n';
  }
  
  if (repo.stagingArea.length === 0 && Object.keys(repo.workingDirectory).length === 0) {
    output += `nothing to commit, working tree clean\n`;
  }
  
  return output;
}
