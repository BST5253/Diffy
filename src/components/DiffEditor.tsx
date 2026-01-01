'use client';

import React from 'react';

interface DiffEditorProps {
  originalText: string;
  modifiedText: string;
  onOriginalChange: (text: string) => void;
  onModifiedChange: (text: string) => void;
}

export function DiffEditor({
  originalText,
  modifiedText,
  onOriginalChange,
  onModifiedChange,
}: DiffEditorProps) {
  const handlePaste = (
    e: React.ClipboardEvent<HTMLTextAreaElement>,
    onChange: (text: string) => void
  ) => {
    const text = e.clipboardData.getData('text');
    if (text) {
      e.preventDefault();
      onChange(text);
    }
  };

  const handleDrop = (
    e: React.DragEvent<HTMLTextAreaElement>,
    onChange: (text: string) => void
  ) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          onChange(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
  };

  return (
    <div className="diff-editor-container">
      <div className="editor-panel">
        <div className="editor-header">
          <div className="editor-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h7A2.5 2.5 0 0 1 14 2.5v11a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 2 13.5v-11zM4.5 1A1.5 1.5 0 0 0 3 2.5v11A1.5 1.5 0 0 0 4.5 15h7a1.5 1.5 0 0 0 1.5-1.5v-11A1.5 1.5 0 0 0 11.5 1h-7z"/>
              <path d="M5 4h6v1H5V4zm0 3h6v1H5V7zm0 3h4v1H5v-1z"/>
            </svg>
          </div>
          <span className="editor-title">Original</span>
          <span className="line-count">{originalText.split('\n').length} lines</span>
        </div>
        <div className="editor-wrapper">
          <LineNumbers text={originalText} />
          <textarea
            className="editor-textarea"
            value={originalText}
            onChange={(e) => onOriginalChange(e.target.value)}
            onPaste={(e) => handlePaste(e, onOriginalChange)}
            onDrop={(e) => handleDrop(e, onOriginalChange)}
            onDragOver={handleDragOver}
            placeholder="Paste or drop your original text here..."
            spellCheck={false}
          />
        </div>
      </div>

      <div className="editor-divider">
        <div className="divider-icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path d="M6 10l4-4 4 4M6 10l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none"/>
          </svg>
        </div>
      </div>

      <div className="editor-panel">
        <div className="editor-header">
          <div className="editor-icon modified">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M12.854.146a.5.5 0 0 0-.707 0L10.5 1.793 14.207 5.5l1.647-1.646a.5.5 0 0 0 0-.708l-3-3zm.646 6.061L9.793 2.5 3.293 9H3.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.207l6.5-6.5zm-7.468 7.468A.5.5 0 0 1 6 13.5V13h-.5a.5.5 0 0 1-.5-.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.5-.5V10h-.5a.499.499 0 0 1-.175-.032l-.179.178a.5.5 0 0 0-.11.168l-2 5a.5.5 0 0 0 .65.65l5-2a.5.5 0 0 0 .168-.11l.178-.178z"/>
            </svg>
          </div>
          <span className="editor-title">Modified</span>
          <span className="line-count">{modifiedText.split('\n').length} lines</span>
        </div>
        <div className="editor-wrapper">
          <LineNumbers text={modifiedText} />
          <textarea
            className="editor-textarea"
            value={modifiedText}
            onChange={(e) => onModifiedChange(e.target.value)}
            onPaste={(e) => handlePaste(e, onModifiedChange)}
            onDrop={(e) => handleDrop(e, onModifiedChange)}
            onDragOver={handleDragOver}
            placeholder="Paste or drop your modified text here..."
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}

function LineNumbers({ text }: { text: string }) {
  const lines = text.split('\n');
  
  return (
    <div className="line-numbers">
      {lines.map((_, i) => (
        <div key={i} className="line-number">
          {i + 1}
        </div>
      ))}
    </div>
  );
}
