// Myers Diff Algorithm Implementation
// Based on "An O(ND) Difference Algorithm and Its Variations" by Eugene W. Myers

export type DiffType = 'equal' | 'add' | 'remove';

export interface DiffLine {
  type: DiffType;
  content: string;
  lineNumber: {
    old?: number;
    new?: number;
  };
}

export interface WordDiff {
  type: DiffType;
  value: string;
}

export interface DiffResult {
  lines: DiffLine[];
  stats: {
    additions: number;
    deletions: number;
    unchanged: number;
  };
}

/**
 * Compute the longest common subsequence using Myers algorithm
 */
function computeLCS(oldLines: string[], newLines: string[]): number[][] {
  const n = oldLines.length;
  const m = newLines.length;
  const max = n + m;
  
  // V array indexed from -max to max
  const v: Map<number, number> = new Map();
  const trace: Map<number, number>[] = [];
  
  v.set(1, 0);
  
  for (let d = 0; d <= max; d++) {
    trace.push(new Map(v));
    
    for (let k = -d; k <= d; k += 2) {
      let x: number;
      
      // Decide whether to go down or right
      if (k === -d || (k !== d && (v.get(k - 1) ?? 0) < (v.get(k + 1) ?? 0))) {
        x = v.get(k + 1) ?? 0;
      } else {
        x = (v.get(k - 1) ?? 0) + 1;
      }
      
      let y = x - k;
      
      // Extend the snake (diagonal)
      while (x < n && y < m && oldLines[x] === newLines[y]) {
        x++;
        y++;
      }
      
      v.set(k, x);
      
      // Check if we've reached the end
      if (x >= n && y >= m) {
        return backtrack(trace, oldLines, newLines, d);
      }
    }
  }
  
  return [];
}

/**
 * Backtrack through the trace to find the actual edits
 */
function backtrack(
  trace: Map<number, number>[],
  oldLines: string[],
  newLines: string[]
): number[][] {
  const n = oldLines.length;
  const m = newLines.length;
  
  let x = n;
  let y = m;
  const path: number[][] = [];
  
  for (let d = trace.length - 1; d >= 0; d--) {
    const v = trace[d];
    const k = x - y;
    
    let prevK: number;
    if (k === -d || (k !== d && (v.get(k - 1) ?? 0) < (v.get(k + 1) ?? 0))) {
      prevK = k + 1;
    } else {
      prevK = k - 1;
    }
    
    const prevX = v.get(prevK) ?? 0;
    const prevY = prevX - prevK;
    
    // Record the diagonal (equal) moves
    while (x > prevX && y > prevY) {
      path.unshift([x - 1, y - 1, 0]); // 0 = equal
      x--;
      y--;
    }
    
    // Record the edit
    if (d > 0) {
      if (x === prevX) {
        path.unshift([-1, y - 1, 1]); // 1 = add
      } else {
        path.unshift([x - 1, -1, -1]); // -1 = remove
      }
      x = prevX;
      y = prevY;
    }
  }
  
  return path;
}

/**
 * Main diff function - compares two strings and returns line-by-line diff
 */
export function computeDiff(oldText: string, newText: string): DiffResult {
  const oldLines = oldText.split('\n');
  const newLines = newText.split('\n');
  
  // Handle edge cases
  if (oldText === newText) {
    return {
      lines: oldLines.map((line, i) => ({
        type: 'equal' as DiffType,
        content: line,
        lineNumber: { old: i + 1, new: i + 1 }
      })),
      stats: { additions: 0, deletions: 0, unchanged: oldLines.length }
    };
  }
  
  if (oldText === '') {
    return {
      lines: newLines.map((line, i) => ({
        type: 'add' as DiffType,
        content: line,
        lineNumber: { new: i + 1 }
      })),
      stats: { additions: newLines.length, deletions: 0, unchanged: 0 }
    };
  }
  
  if (newText === '') {
    return {
      lines: oldLines.map((line, i) => ({
        type: 'remove' as DiffType,
        content: line,
        lineNumber: { old: i + 1 }
      })),
      stats: { additions: 0, deletions: oldLines.length, unchanged: 0 }
    };
  }
  
  const path = computeLCS(oldLines, newLines);
  const result: DiffLine[] = [];
  let oldLineNum = 1;
  let newLineNum = 1;
  let additions = 0;
  let deletions = 0;
  let unchanged = 0;
  
  for (const [oldIdx, newIdx, type] of path) {
    if (type === 0) {
      // Equal
      result.push({
        type: 'equal',
        content: oldLines[oldIdx],
        lineNumber: { old: oldLineNum++, new: newLineNum++ }
      });
      unchanged++;
    } else if (type === 1) {
      // Add
      result.push({
        type: 'add',
        content: newLines[newIdx],
        lineNumber: { new: newLineNum++ }
      });
      additions++;
    } else {
      // Remove
      result.push({
        type: 'remove',
        content: oldLines[oldIdx],
        lineNumber: { old: oldLineNum++ }
      });
      deletions++;
    }
  }
  
  return {
    lines: result,
    stats: { additions, deletions, unchanged }
  };
}

/**
 * Compute word-level diff for inline highlighting
 */
export function computeWordDiff(oldLine: string, newLine: string): WordDiff[] {
  const oldWords = tokenize(oldLine);
  const newWords = tokenize(newLine);
  
  if (oldLine === newLine) {
    return [{ type: 'equal', value: oldLine }];
  }
  
  const result: WordDiff[] = [];
  const dp: number[][] = Array(oldWords.length + 1)
    .fill(null)
    .map(() => Array(newWords.length + 1).fill(0));
  
  // Build LCS table
  for (let i = 1; i <= oldWords.length; i++) {
    for (let j = 1; j <= newWords.length; j++) {
      if (oldWords[i - 1] === newWords[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  
  // Backtrack to find diff
  let i = oldWords.length;
  let j = newWords.length;
  const ops: WordDiff[] = [];
  
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldWords[i - 1] === newWords[j - 1]) {
      ops.unshift({ type: 'equal', value: oldWords[i - 1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      ops.unshift({ type: 'add', value: newWords[j - 1] });
      j--;
    } else {
      ops.unshift({ type: 'remove', value: oldWords[i - 1] });
      i--;
    }
  }
  
  // Merge consecutive same-type operations
  for (const op of ops) {
    if (result.length > 0 && result[result.length - 1].type === op.type) {
      result[result.length - 1].value += op.value;
    } else {
      result.push({ ...op });
    }
  }
  
  return result;
}

/**
 * Tokenize a line into words and whitespace
 */
function tokenize(text: string): string[] {
  const tokens: string[] = [];
  let current = '';
  
  for (const char of text) {
    if (/\s/.test(char)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      tokens.push(char);
    } else if (/[^\w]/.test(char)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      tokens.push(char);
    } else {
      current += char;
    }
  }
  
  if (current) {
    tokens.push(current);
  }
  
  return tokens;
}

/**
 * Find matching pairs of added/removed lines for inline comparison
 */
export function findLinePairs(diff: DiffResult): Map<number, number> {
  const pairs = new Map<number, number>();
  const removes: number[] = [];
  const adds: number[] = [];
  
  diff.lines.forEach((line, index) => {
    if (line.type === 'remove') {
      removes.push(index);
    } else if (line.type === 'add') {
      adds.push(index);
    }
  });
  
  // Simple pairing: match consecutive remove-add pairs
  let removeIdx = 0;
  let addIdx = 0;
  
  while (removeIdx < removes.length && addIdx < adds.length) {
    const removeIndex = removes[removeIdx];
    const addIndex = adds[addIdx];
    
    // Check if they are adjacent or close
    if (Math.abs(removeIndex - addIndex) <= 2) {
      pairs.set(removeIndex, addIndex);
      removeIdx++;
      addIdx++;
    } else if (removeIndex < addIndex) {
      removeIdx++;
    } else {
      addIdx++;
    }
  }
  
  return pairs;
}
