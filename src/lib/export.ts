import { DiffResult, DiffLine } from './diff';

/**
 * Generate unified diff format (similar to git diff)
 */
export function generateUnifiedDiff(
  diff: DiffResult,
  oldFileName: string = 'original.txt',
  newFileName: string = 'modified.txt'
): string {
  const lines: string[] = [];
  
  // Header
  lines.push(`--- ${oldFileName}`);
  lines.push(`+++ ${newFileName}`);
  
  // Generate hunks
  const hunks = generateHunks(diff.lines);
  
  for (const hunk of hunks) {
    const oldStart = hunk.oldStart;
    const oldCount = hunk.oldCount;
    const newStart = hunk.newStart;
    const newCount = hunk.newCount;
    
    lines.push(`@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`);
    
    for (const line of hunk.lines) {
      if (line.type === 'equal') {
        lines.push(` ${line.content}`);
      } else if (line.type === 'add') {
        lines.push(`+${line.content}`);
      } else if (line.type === 'remove') {
        lines.push(`-${line.content}`);
      }
    }
  }
  
  return lines.join('\n');
}

interface Hunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  lines: DiffLine[];
}

/**
 * Group diff lines into hunks with context
 */
function generateHunks(diffLines: DiffLine[], contextLines: number = 3): Hunk[] {
  const hunks: Hunk[] = [];
  let currentHunk: Hunk | null = null;
  let contextBuffer: DiffLine[] = [];
  
  for (let i = 0; i < diffLines.length; i++) {
    const line = diffLines[i];
    
    if (line.type !== 'equal') {
      // Start a new hunk or extend current one
      if (!currentHunk) {
        currentHunk = {
          oldStart: Math.max(1, (line.lineNumber.old ?? line.lineNumber.new ?? 1) - contextLines),
          oldCount: 0,
          newStart: Math.max(1, (line.lineNumber.new ?? line.lineNumber.old ?? 1) - contextLines),
          newCount: 0,
          lines: [...contextBuffer.slice(-contextLines)]
        };
        currentHunk.oldCount = contextBuffer.slice(-contextLines).filter(l => l.type !== 'add').length;
        currentHunk.newCount = contextBuffer.slice(-contextLines).filter(l => l.type !== 'remove').length;
      }
      
      currentHunk.lines.push(line);
      if (line.type === 'remove') {
        currentHunk.oldCount++;
      } else if (line.type === 'add') {
        currentHunk.newCount++;
      }
      contextBuffer = [];
    } else {
      contextBuffer.push(line);
      
      if (currentHunk) {
        if (contextBuffer.length <= contextLines) {
          currentHunk.lines.push(line);
          currentHunk.oldCount++;
          currentHunk.newCount++;
        } else {
          // Close current hunk
          hunks.push(currentHunk);
          currentHunk = null;
          contextBuffer = [line];
        }
      }
    }
  }
  
  if (currentHunk) {
    hunks.push(currentHunk);
  }
  
  // If no changes, create a single hunk with all content
  if (hunks.length === 0 && diffLines.length > 0) {
    hunks.push({
      oldStart: 1,
      oldCount: diffLines.length,
      newStart: 1,
      newCount: diffLines.length,
      lines: diffLines
    });
  }
  
  return hunks;
}

/**
 * Generate the modified file content from diff
 */
export function generateModifiedFile(originalText: string, diff: DiffResult): string {
  const lines: string[] = [];
  
  for (const line of diff.lines) {
    if (line.type === 'equal' || line.type === 'add') {
      lines.push(line.content);
    }
    // Skip 'remove' lines
  }
  
  return lines.join('\n');
}

/**
 * Download content as a file
 */
export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Copy content to clipboard
 */
export async function copyToClipboard(content: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(content);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = content;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }
}

/**
 * Generate diff statistics summary
 */
export function generateStatsSummary(diff: DiffResult): string {
  const { additions, deletions, unchanged } = diff.stats;
  const total = additions + deletions + unchanged;
  
  return `${total} lines total: +${additions} additions, -${deletions} deletions, ${unchanged} unchanged`;
}
