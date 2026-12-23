import React, { useState, useEffect, useRef } from 'react';
import { MergeSegment, SegmentType } from '../types';
import { Button } from './Button';
import { Icon } from './Icon';
import { Menu } from './Menu';

interface MergeEditorProps {
  segments: MergeSegment[];
  onReset: () => void;
  animate?: boolean;
}

export const MergeEditor: React.FC<MergeEditorProps> = ({ 
    segments, 
    onReset, 
    animate = false
}) => {
  // Map of segment index to decision ('A' | 'B' | 'A+B' | 'B+A')
    const [decisions, setDecisions] = useState<Record<number, 'A' | 'B' | 'A+B' | 'B+A'>>({});
    // Undo / Redo stacks for decisions
    const [undoStack, setUndoStack] = useState<Record<number, 'A' | 'B' | 'A+B' | 'B+A' | undefined>[]>([]);
    const [redoStack, setRedoStack] = useState<Record<number, 'A' | 'B' | 'A+B' | 'B+A' | undefined>[]>([]);
  const [finalText, setFinalText] = useState('');
  const [isViewingResult, setIsViewingResult] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Animation state: How many segments are currently visible (for scanning effect)
  const [visibleCount, setVisibleCount] = useState(animate ? 0 : segments.length);

  // Trigger Scanning Effect on Mount
  useEffect(() => {
    if (!animate) {
        setVisibleCount(segments.length);
        return;
    }
    
    setVisibleCount(0);
    // Determine speed based on length (max 2 seconds total, min 20ms per item)
    const speed = Math.max(20, Math.min(100, 2000 / segments.length));
    
    const interval = setInterval(() => {
        setVisibleCount(prev => {
            if (prev >= segments.length) {
                clearInterval(interval);
                return prev;
            }
            return prev + 1;
        });
    }, speed);

    return () => clearInterval(interval);
  }, [segments, animate]);

  // Auto-generate preview text based on decisions
  useEffect(() => {
    const text = segments.map((seg, index) => {
      if (seg.type === SegmentType.CONTENT) return seg.content || '';
      if (seg.type === SegmentType.CONFLICT) {
        const choice = decisions[index];
        
        // Smart separator: use newline if either option has multiline content, otherwise space
        const hasNewline = (seg.optionA && seg.optionA.includes('\n')) || (seg.optionB && seg.optionB.includes('\n'));
        const separator = hasNewline ? '\n' : ' ';

        if (choice === 'A') return seg.optionA || '';
        if (choice === 'B') return seg.optionB || '';
        if (choice === 'A+B') return (seg.optionA || '') + separator + (seg.optionB || '');
        if (choice === 'B+A') return (seg.optionB || '') + separator + (seg.optionA || '');
        
        // If undecided, show a placeholder
        return '[Belum dipilih]';
      }
      return '';
    }).join('');
    setFinalText(text);
  }, [segments, decisions]);

    const handleDecision = (index: number, choice: 'A' | 'B' | 'A+B' | 'B+A') => {
        setDecisions(prev => {
            // push previous state to undo stack
            setUndoStack(u => [...u.slice(-49), { ...prev }]);
            setRedoStack([]);
            return { ...prev, [index]: choice };
        });
    };

    const canUndo = undoStack.length > 0;
    const canRedo = redoStack.length > 0;

    const handleUndo = () => {
        if (!canUndo) return;
        const last = undoStack[undoStack.length - 1];
        setUndoStack(u => u.slice(0, -1));
        setRedoStack(r => [...r, { ...decisions }]);
        setDecisions(last || {});
    };

    const handleRedo = () => {
        if (!canRedo) return;
        const next = redoStack[redoStack.length - 1];
        setRedoStack(r => r.slice(0, -1));
        setUndoStack(u => [...u, { ...decisions }]);
        setDecisions(next || {});
    };

  const conflictCount = segments.filter(s => s.type === SegmentType.CONFLICT).length;
  const resolvedCount = Object.keys(decisions).length;
  const unresolvedCount = conflictCount - resolvedCount;
  const isScanning = visibleCount < segments.length;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(finalText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const progress = isScanning ? visibleCount / segments.length : resolvedCount / conflictCount;

  const resetRow = <button type="button" className="menu-row" onClick={onReset}>Merge baru</button>;

  // A choice made of only spaces or line breaks would look empty
  const renderOption = (text = '') => {
    if (text.trim()) return <span className="choice-text">{text.trim()}</span>;
    return <span className="choice-blank">{text.includes('\n') ? 'Baris baru' : 'Spasi'}</span>;
  };

  const renderChoice = (idx: number, option: 'A' | 'B') => {
    const seg = segments[idx];
    const choice = decisions[idx];
    const text = option === 'A' ? seg.optionA : seg.optionB;
    const chosen = choice !== undefined && choice.includes(option);
    const isLong = (text || '').trim().length > 32;
    return (
      <button
        type="button"
        className={`choice ${chosen ? 'chosen' : ''} ${isLong ? 'long' : ''}`}
        aria-pressed={chosen}
        onClick={() => handleDecision(idx, option)}
      >
        {renderOption(text)}
        {chosen && (choice.length > 1
          ? <span className="choice-order">{choice.startsWith(option) ? 1 : 2}</span>
          : <Icon name="check" />)}
      </button>
    );
  };

  // View: result, editable
  if (isViewingResult) {
    const copyButton = <Button onClick={copyToClipboard}>{copied ? 'Tersalin' : 'Salin'}</Button>;
    return (
      <div className="screen screen-fixed">
        <header className="topbar">
          <button type="button" className="btn btn-icon btn-plain" aria-label="Kembali ke pilihan" onClick={() => setIsViewingResult(false)}>
            <Icon name="back" />
          </button>
          <h1>Hasil</h1>
          <div className="only-wide">{copyButton}</div>
          <Menu label="Menu">{resetRow}</Menu>
        </header>
        <main className="result">
          {unresolvedCount > 0 && <p className="status-label hedge">{unresolvedCount} belum dipilih</p>}
          <textarea aria-label="Hasil" value={finalText} onChange={(e) => setFinalText(e.target.value)} />
        </main>
        <footer className="bottombar only-phone">{copyButton}</footer>
      </div>
    );
  }

  const resultButton = <Button onClick={() => setIsViewingResult(true)}>Lihat hasil</Button>;

  // View: choices
  return (
    <div className="screen screen-fixed">
      <header className="topbar">
        {isScanning || conflictCount > 0 ? (
          <>
            <span className="count" role="status">
              {isScanning ? 'Memindai' : `${resolvedCount}/${conflictCount}`}
            </span>
            <div className="progress"><div style={{ width: `${progress * 100}%` }} /></div>
          </>
        ) : (
          <span className="count count-none"><span className="status-label ok">Tidak ada konflik</span></span>
        )}
        <button type="button" className="btn btn-icon btn-plain" aria-label="Urungkan" onClick={handleUndo} disabled={!canUndo}>
          <Icon name="undo" />
        </button>
        <div className="only-wide">{resultButton}</div>
        <Menu label="Menu">
          <button type="button" className="menu-row" onClick={handleRedo} disabled={!canRedo}>Ulangi</button>
          <button type="button" className="menu-row" onClick={copyToClipboard}>Salin</button>
          {resetRow}
        </Menu>
      </header>

      <main className="merge">
        <div className="merge-text">
          {segments.length === 0 && <p className="empty">Tidak ada teks</p>}

          {segments.map((seg, idx) => {
            // Scanning Logic: Hide segments that haven't been "scanned" yet
            if (idx >= visibleCount) return null;
            const motion = animate ? 'slide-up' : '';

            if (seg.type === SegmentType.CONTENT) {
              if (!seg.content?.trim()) return null;
              return <p key={idx} className={motion}>{seg.content.trim()}</p>;
            }

            return (
              <div key={idx} className={`conflict ${motion}`}>
                {!decisions[idx] && <span className="status-label hedge">Belum dipilih</span>}
                <div className="choices">
                  {renderChoice(idx, 'A')}
                  {renderChoice(idx, 'B')}
                  <Menu label="Gabung keduanya" className="btn-plain">
                    <button type="button" className="menu-row" onClick={() => handleDecision(idx, 'A+B')}>Gabung, versi 1 dulu</button>
                    <button type="button" className="menu-row" onClick={() => handleDecision(idx, 'B+A')}>Gabung, versi 2 dulu</button>
                  </Menu>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="bottombar only-phone">{resultButton}</footer>
      {copied && <p className="toast" role="status">Tersalin</p>}
    </div>
  );
};
