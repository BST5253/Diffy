'use client';

import React, { useState } from 'react';
import { DiffResult } from '@/lib/diff';
import { generateUnifiedDiff, downloadFile, copyToClipboard, generateModifiedFile } from '@/lib/export';

interface HeaderProps {
  onCompare: () => void;
  onClear: () => void;
  diff: DiffResult | null;
  originalText: string;
  isComparing: boolean;
}

export function Header({ onCompare, onClear, diff, originalText, isComparing }: HeaderProps) {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleExportDiff = () => {
    if (!diff) return;
    const unifiedDiff = generateUnifiedDiff(diff);
    downloadFile(unifiedDiff, 'diff.patch', 'text/plain');
    setShowExportMenu(false);
  };

  const handleExportModified = () => {
    if (!diff) return;
    const modifiedContent = generateModifiedFile(originalText, diff);
    downloadFile(modifiedContent, 'modified.txt', 'text/plain');
    setShowExportMenu(false);
  };

  const handleCopyDiff = async () => {
    if (!diff) return;
    const unifiedDiff = generateUnifiedDiff(diff);
    const success = await copyToClipboard(unifiedDiff);
    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }
    setShowExportMenu(false);
  };

  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect x="2" y="4" width="12" height="24" rx="2" fill="url(#logoGradient1)"/>
            <rect x="18" y="4" width="12" height="24" rx="2" fill="url(#logoGradient2)"/>
            <path d="M14 12h4M14 16h4M14 20h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.8"/>
            <defs>
              <linearGradient id="logoGradient1" x1="2" y1="4" x2="14" y2="28" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ef4444"/>
                <stop offset="1" stopColor="#dc2626"/>
              </linearGradient>
              <linearGradient id="logoGradient2" x1="18" y1="4" x2="30" y2="28" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22c55e"/>
                <stop offset="1" stopColor="#16a34a"/>
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="brand-text">
          <h1>DiffChecker</h1>
          <span className="tagline">Compare text with precision</span>
        </div>
      </div>

      <div className="header-actions">
        <button 
          className="btn btn-primary"
          onClick={onCompare}
          disabled={isComparing}
        >
          {isComparing ? (
            <>
              <span className="spinner"></span>
              Comparing...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M11.5 1a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V2.707l-3.45 3.45a4 4 0 1 1-.707-.708l3.45-3.45H7a.5.5 0 0 1 0-1h4.5zm-6 0a.5.5 0 0 1 0 1H2a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5a.5.5 0 0 1 1 0V14a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h3.5z"/>
              </svg>
              Compare
            </>
          )}
        </button>

        <div className="export-dropdown">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={!diff}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
              <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
            </svg>
            Export
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" className="dropdown-arrow">
              <path d="M2 4l4 4 4-4"/>
            </svg>
          </button>
          
          {showExportMenu && (
            <div className="dropdown-menu">
              <button onClick={handleExportDiff}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2z"/>
                </svg>
                Export as Diff (.patch)
              </button>
              <button onClick={handleExportModified}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2z"/>
                  <path d="M4.5 12.5A.5.5 0 0 1 5 12h3a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zm0-2A.5.5 0 0 1 5 10h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zm0-2A.5.5 0 0 1 5 8h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zm0-2A.5.5 0 0 1 5 6h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5z"/>
                </svg>
                Export Modified File
              </button>
              <div className="dropdown-divider"></div>
              <button onClick={handleCopyDiff}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>
                  <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3z"/>
                </svg>
                {copySuccess ? 'Copied!' : 'Copy Diff to Clipboard'}
              </button>
            </div>
          )}
        </div>

        <button className="btn btn-ghost" onClick={onClear}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
            <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
          </svg>
          Clear
        </button>
      </div>
    </header>
  );
}
