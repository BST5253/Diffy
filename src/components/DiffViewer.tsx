'use client';

import React, { useMemo } from 'react';
import { DiffResult, computeWordDiff, findLinePairs } from '@/lib/diff';

interface DiffViewerProps {
  diff: DiffResult | null;
  originalText: string;
  modifiedText: string;
}

export function DiffViewer({ diff, originalText, modifiedText }: DiffViewerProps) {
  const linePairs = useMemo(() => {
    if (!diff) return new Map<number, number>();
    return findLinePairs(diff);
  }, [diff]);

  if (!diff) {
    return (
      <div className="diff-viewer-empty">
        <div className="empty-icon">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <rect x="8" y="8" width="20" height="48" rx="4" stroke="currentColor" strokeWidth="2" opacity="0.5"/>
            <rect x="36" y="8" width="20" height="48" rx="4" stroke="currentColor" strokeWidth="2" opacity="0.5"/>
            <path d="M28 32h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7"/>
            <path d="M28 26h8M28 38h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
          </svg>
        </div>
        <h3>No Diff to Display</h3>
        <p>Enter text in both editors and click "Compare" to see the differences</p>
      </div>
    );
  }

  if (diff.stats.additions === 0 && diff.stats.deletions === 0) {
    return (
      <div className="diff-viewer-empty success">
        <div className="empty-icon">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="2"/>
            <path d="M22 32l6 6 14-14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <h3>Files are Identical</h3>
        <p>No differences found between the original and modified text</p>
      </div>
    );
  }

  return (
    <div className="diff-viewer-container">
      <div className="diff-stats">
        <span className="stat additions">+{diff.stats.additions} additions</span>
        <span className="stat deletions">-{diff.stats.deletions} deletions</span>
        <span className="stat unchanged">{diff.stats.unchanged} unchanged</span>
      </div>
      
      <div className="diff-content">
        <div className="diff-panel original">
          <div className="diff-panel-header">Original</div>
          <div className="diff-lines">
            {diff.lines.map((line, index) => {
              if (line.type === 'add') {
                return (
                  <div key={index} className="diff-line placeholder">
                    <div className="line-num"></div>
                    <div className="line-content"></div>
                  </div>
                );
              }
              
              const pairedIndex = linePairs.get(index);
              const pairedLine = pairedIndex !== undefined ? diff.lines[pairedIndex] : null;
              const wordDiffs = pairedLine && line.type === 'remove' 
                ? computeWordDiff(line.content, pairedLine.content)
                : null;
              
              return (
                <div key={index} className={`diff-line ${line.type}`}>
                  <div className="line-num">{line.lineNumber.old}</div>
                  <div className="line-prefix">{line.type === 'remove' ? '-' : ' '}</div>
                  <div className="line-content">
                    {wordDiffs ? (
                      wordDiffs.map((word, i) => (
                        <span key={i} className={`word-diff ${word.type}`}>
                          {word.value}
                        </span>
                      ))
                    ) : (
                      line.content || '\u00A0'
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="diff-panel modified">
          <div className="diff-panel-header">Modified</div>
          <div className="diff-lines">
            {diff.lines.map((line, index) => {
              if (line.type === 'remove') {
                return (
                  <div key={index} className="diff-line placeholder">
                    <div className="line-num"></div>
                    <div className="line-content"></div>
                  </div>
                );
              }
              
              // Find if this add line has a paired remove line
              let wordDiffs = null;
              for (const [removeIdx, addIdx] of linePairs.entries()) {
                if (addIdx === index) {
                  const removeLine = diff.lines[removeIdx];
                  wordDiffs = computeWordDiff(removeLine.content, line.content);
                  break;
                }
              }
              
              return (
                <div key={index} className={`diff-line ${line.type}`}>
                  <div className="line-num">{line.lineNumber.new}</div>
                  <div className="line-prefix">{line.type === 'add' ? '+' : ' '}</div>
                  <div className="line-content">
                    {wordDiffs ? (
                      wordDiffs.map((word, i) => (
                        <span key={i} className={`word-diff ${word.type}`}>
                          {word.value}
                        </span>
                      ))
                    ) : (
                      line.content || '\u00A0'
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
