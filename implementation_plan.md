# Text Diff Checker - Implementation Plan

Build a professional text diff checker within the existing Next.js project that provides GitHub-style inline diff visualization with high accuracy for comparing code files.

## User Review Required

> [!IMPORTANT]
> **Diff Algorithm Choice**: Uses a custom implementation based on the **Myers diff algorithm** (same algorithm used by Git) for high accuracy. This provides optimal line-by-line diff with O(ND) complexity.

> [!NOTE]
> **No External Dependencies**: The diff logic is implemented from scratch to avoid bloat and ensure full control over the highlighting behavior.

---

## Proposed Changes

### Diff Utilities

#### [NEW] [diff.ts](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/lib/diff.ts)
Core diff algorithm implementation:
- Myers diff algorithm for line-level comparison
- Word-level diff for inline character changes
- Support for detecting additions, deletions, and modifications
- Efficient handling of large files

---

### Components

#### [NEW] [DiffEditor.tsx](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/components/DiffEditor.tsx)
Side-by-side text editor component:
- Two synchronized text areas for original and modified text
- Line numbers display
- Monospace font for code alignment
- File paste/drop support

#### [NEW] [DiffViewer.tsx](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/components/DiffViewer.tsx)
Diff visualization component with GitHub-style highlighting:
- Side-by-side diff view with line numbers
- Green highlighting for additions (`+`)
- Red highlighting for deletions (`-`)
- Word-level highlighting within changed lines
- Line linking between original and modified

#### [NEW] [Header.tsx](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/components/Header.tsx)
Application header with:
- App title and logo
- "Compare" button to trigger diff
- Export dropdown (Unified Diff, Modified File)
- Clear button

---

### Pages

#### [MODIFY] [page.tsx](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/app/page.tsx)
Replace default Next.js template with diff checker UI:
- Integrate Header, DiffEditor, and DiffViewer components
- State management for original/modified text
- Diff computation and result display

---

### Styles

#### [MODIFY] [globals.css](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/app/globals.css)
Add custom styles:
- Diff highlighting colors (GitHub-inspired)
- Editor and viewer styling
- Dark mode variables
- Smooth transitions and animations

---

### Utilities

#### [NEW] [export.ts](file:///c:/Users/Burhanuddin%20Tinwala/BSTCodes/MyProjects/diffchecker/src/lib/export.ts)
Export functionality:
- Generate unified diff format (Git-compatible)
- Export modified file as text download
- Copy to clipboard support

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Header["Header Component"]
        Editor["DiffEditor Component"]
        Viewer["DiffViewer Component"]
    end
    
    subgraph Core["Core Logic"]
        Diff["Myers Diff Algorithm"]
        Export["Export Utils"]
    end
    
    Editor --> Diff
    Diff --> Viewer
    Header --> Export
    Viewer --> Export
```

---

## Key Design Decisions

| Feature | Approach |
|---------|----------|
| **Diff Algorithm** | Myers algorithm (Git-standard) for optimal accuracy |
| **Highlighting** | Inline word-level + line-level (GitHub-style) |
| **View Mode** | Side-by-side with synchronized scrolling |
| **Export** | Unified diff format + raw modified file |
| **Styling** | Tailwind CSS with custom diff colors |

---

## Verification Plan

### Manual Testing

1. **Run the development server**:
   ```bash
   pnpm dev
   ```
   Open `http://localhost:3000` in the browser.

2. **Test diff accuracy**:
   - Paste two code files with known differences
   - Verify additions are highlighted in green
   - Verify deletions are highlighted in red
   - Check that unchanged lines display correctly

3. **Test export functionality**:
   - Click "Export Diff" → verify unified diff format downloads
   - Click "Export Modified" → verify modified text file downloads

4. **Test edge cases**:
   - Empty files
   - Identical files
   - Completely different files
   - Large files (500+ lines)

5. **Visual verification**:
   - Confirm UI matches GitHub-style diff
   - Test dark mode appearance
   - Verify responsive design on different screen sizes
