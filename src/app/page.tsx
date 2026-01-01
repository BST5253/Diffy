'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { DiffEditor } from '@/components/DiffEditor';
import { DiffViewer } from '@/components/DiffViewer';
import { computeDiff, DiffResult } from '@/lib/diff';

// Sample code for demo
const SAMPLE_ORIGINAL = `function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}

function formatPrice(price) {
  return "$" + price.toFixed(2);
}

export { calculateTotal, formatPrice };`;

const SAMPLE_MODIFIED = `function calculateTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

function formatPrice(price, currency = 'USD') {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  });
  return formatter.format(price);
}

function calculateDiscount(total, discountPercent) {
  return total * (1 - discountPercent / 100);
}

export { calculateTotal, formatPrice, calculateDiscount };`;

export default function Home() {
  const [originalText, setOriginalText] = useState('');
  const [modifiedText, setModifiedText] = useState('');
  const [diff, setDiff] = useState<DiffResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [showDiff, setShowDiff] = useState(false);

  const handleCompare = useCallback(() => {
    setIsComparing(true);
    
    // Small delay for better UX with loading state
    setTimeout(() => {
      const result = computeDiff(originalText, modifiedText);
      setDiff(result);
      setShowDiff(true);
      setIsComparing(false);
    }, 100);
  }, [originalText, modifiedText]);

  const handleClear = useCallback(() => {
    setOriginalText('');
    setModifiedText('');
    setDiff(null);
    setShowDiff(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    setOriginalText(SAMPLE_ORIGINAL);
    setModifiedText(SAMPLE_MODIFIED);
    setDiff(null);
    setShowDiff(false);
  }, []);

  return (
    <div className="app-container">
      <Header
        onCompare={handleCompare}
        onClear={handleClear}
        diff={diff}
        originalText={originalText}
        isComparing={isComparing}
      />
      
      <main className="main-content">
        {!showDiff ? (
          <>
            <DiffEditor
              originalText={originalText}
              modifiedText={modifiedText}
              onOriginalChange={setOriginalText}
              onModifiedChange={setModifiedText}
            />
            
            {!originalText && !modifiedText && (
              <div className="sample-banner">
                <p>New to DiffChecker? Try our sample comparison</p>
                <button className="btn btn-outline" onClick={handleLoadSample}>
                  Load Sample Code
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <button className="back-to-editor" onClick={() => setShowDiff(false)}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path fillRule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
              </svg>
              Back to Editor
            </button>
            <DiffViewer 
              diff={diff} 
              originalText={originalText}
              modifiedText={modifiedText}
            />
          </>
        )}
      </main>
      
      <footer className="app-footer">
        <p>Built with precision for developers • Compare code files with confidence</p>
      </footer>
    </div>
  );
}
