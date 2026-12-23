import React, { useState } from 'react';
import { Button } from './Button';
import { Page } from './Page';

interface TechnicalGuideProps {
  onBack: () => void;
}

export const TechnicalGuide: React.FC<TechnicalGuideProps> = ({ onBack }) => {
  // Animation State
  const [isPlaying, setIsPlaying] = useState(false);
  const [step, setStep] = useState(0); // 0: Idle, 1: Tokenizing, 2: Scanning, 3: Diffing, 4: Done
  
  // Data for Demo: Added "on" as a separator to distinct "URGENT" (Insert) from "Monday/Friday" (Conflict)
  // This accurately reflects the algorithm: Inserts followed by Matches are auto-accepted. Inserts followed by Deletes are Conflicts.
  const tokensA = ["Deadline", "is", "on", "Monday", "!"];
  const tokensB = ["Deadline", "is", "URGENT", "on", "Friday", "!"];
  
  // Animation Sub-states
  const [visibleTokensA, setVisibleTokensA] = useState<number>(-1);
  const [visibleTokensB, setVisibleTokensB] = useState<number>(-1);
  const [scanIndex, setScanIndex] = useState<number>(-1);
  const [diffItems, setDiffItems] = useState<Array<{type: 'EQ'|'DEL'|'INS'|'CONFLICT', text: string}>>([]);

  const runSimulation = () => {
    if (isPlaying) return;
    setIsPlaying(true);
    resetAnimation();

    let delay = 100;

    // --- PHASE 1: TOKENIZATION ---
    setTimeout(() => setStep(1), delay);
    
    tokensA.forEach((_, i) => {
        setTimeout(() => setVisibleTokensA(i), delay += 300);
    });
    tokensB.forEach((_, i) => {
        setTimeout(() => setVisibleTokensB(i), delay += 300);
    });

    delay += (Math.max(tokensA.length, tokensB.length) * 300) + 500;

    // --- PHASE 2: LCS SCANNING ---
    setTimeout(() => setStep(2), delay);
    
    // Simulate scanning cursor
    const maxLen = Math.max(tokensA.length, tokensB.length);
    for (let i = 0; i < maxLen + 1; i++) {
        setTimeout(() => setScanIndex(i), delay += 500);
    }
    
    delay += 500;
    setTimeout(() => setScanIndex(-1), delay); // Reset scan cursor

    // --- PHASE 3: DIFF GENERATION ---
    setTimeout(() => setStep(3), delay += 500);

    // Manually scripted diff sequence matching the logical output of the algorithm for this data
    
    // 1. "Deadline" (Match)
    setTimeout(() => setDiffItems(prev => [...prev, {type: 'EQ', text: 'Deadline'}]), delay += 500);
    
    // 2. "is" (Match)
    setTimeout(() => setDiffItems(prev => [...prev, {type: 'EQ', text: ' is'}]), delay += 500);
    
    // 3. "URGENT" (INSERTION - NEW TEXT)
    // Because it is followed by a match ("on"), the algorithm identifies this as a pure insertion (Green).
    setTimeout(() => setDiffItems(prev => [...prev, {type: 'INS', text: ' URGENT'}]), delay += 500);
    
    // 4. "on" (Match) - The separator that allows the previous item to be confirmed as pure insertion
    setTimeout(() => setDiffItems(prev => [...prev, {type: 'EQ', text: ' on'}]), delay += 500);

    // 5. Conflict: Monday (Del) vs Friday (Ins)
    // These are adjacent changes without a match in between, so they form a Conflict block.
    setTimeout(() => setDiffItems(prev => [...prev, {type: 'CONFLICT', text: ' Monday/Friday'}]), delay += 500);
    
    // 6. "!" (Match)
    setTimeout(() => setDiffItems(prev => [...prev, {type: 'EQ', text: ' !'}]), delay += 500);

    // --- DONE ---
    setTimeout(() => {
        setStep(4);
        setIsPlaying(false);
    }, delay += 500);
  };

  const resetAnimation = () => {
    setVisibleTokensA(-1);
    setVisibleTokensB(-1);
    setScanIndex(-1);
    setDiffItems([]);
    setStep(0);
    setIsPlaying(false);
  };

  // Token row; the scanned token is outlined while comparing
  const renderTokens = (label: string, tokens: string[], visible: number) => (
    <div>
      <h3 className="card-label">{label}</h3>
      <div className="tokens">
        {tokens.map((t, i) => (
          <span key={i} className={`token ${i <= visible ? '' : 'token-off'} ${scanIndex === i && step === 2 ? 'token-scan' : ''}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );

  const isScanned = step === 2 && scanIndex >= 0 && scanIndex < tokensA.length;

  return (
    <Page title="Cara kerja" onBack={onBack}>
      {/* Interactive Simulation */}
      <section className="card simulation">
        <div className="pair">
          {renderTokens('Versi 1', tokensA, visibleTokensA)}
          {renderTokens('Versi 2', tokensB, visibleTokensB)}
        </div>

        <p className="scan-status" role="status">
          {isScanned && (tokensA[scanIndex] === tokensB[scanIndex]
            ? <span className="status-label ok">Sama</span>
            : <span className="status-label hedge">Beda</span>)}
        </p>

        <div>
          <h3 className="card-label">Hasil</h3>
          <div className="tokens tokens-result">
            {diffItems.map((item, idx) => (
              <span key={idx} className={`token ${item.type === 'INS' ? 'token-new' : ''} ${item.type === 'CONFLICT' ? 'token-conflict' : ''}`}>
                {item.text.trim()}
              </span>
            ))}
          </div>
        </div>

        <div className="actions">
          <Button onClick={runSimulation} disabled={isPlaying}>
            {isPlaying ? 'Berjalan' : step === 4 ? 'Putar lagi' : 'Putar'}
          </Button>
          <Button variant="secondary" onClick={resetAnimation} disabled={isPlaying || step === 0}>
            Reset
          </Button>
        </div>
      </section>

      <dl className="legend">
        <div>
          <dt><span className="token">Sama</span></dt>
          <dd>Kata yang ada di kedua versi, dicocokkan dengan <em>Longest Common Subsequence</em> (LCS).</dd>
        </div>
        <div>
          <dt><span className="token token-new">Tambahan</span></dt>
          <dd>Kata baru di antara dua kata yang sama. Langsung dipakai.</dd>
        </div>
        <div>
          <dt><span className="token token-conflict">Konflik</span></dt>
          <dd>Kata yang diganti kata lain. Kamu yang memilih.</dd>
        </div>
      </dl>
    </Page>
  );
};
