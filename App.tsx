import React, { useState, useRef, useEffect } from 'react';
import { mergeMultipleTexts } from './services/mergeService';
import { MergeSegment } from './types';
import { MergeEditor } from './components/MergeEditor';
import { Button } from './components/Button';
import { Menu } from './components/Menu';
import { Guide } from './components/Guide';
import { TechnicalGuide } from './components/TechnicalGuide';

interface TextInput {
  id: string;
  value: string;
}

function App() {
  const [inputs, setInputs] = useState<TextInput[]>([
    { id: '1', value: '' },
    { id: '2', value: '' }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [segments, setSegments] = useState<MergeSegment[] | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showTechGuide, setShowTechGuide] = useState(false);
  const [useAnimations, setUseAnimations] = useState(false);

  const updateInput = (id: string, value: string) => {
    setInputs(prev => prev.map(input => input.id === id ? { ...input, value } : input));
    // Adjust textarea height after value update
    requestAnimationFrame(() => adjustTextareaHeight(id));
  };

  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const adjustTextareaHeight = (id: string) => {
    const el = textareaRefs.current[id];
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  const addInput = () => {
    setInputs(prev => [...prev, { id: Date.now().toString(), value: '' }]);
  };

  const removeInput = (id: string) => {
    if (inputs.length <= 2) return;
    setInputs(prev => prev.filter(input => input.id !== id));
  };

  const handleMerge = async () => {
    const validInputs = inputs.filter(i => i.value.trim().length > 0);
    if (validInputs.length < 2) {
      setError("Isi kedua versi dulu.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const texts = validInputs.map(i => i.value);
      // Artificial delay if animations are enabled to make it feel like "processing"
      if (useAnimations) await new Promise(r => setTimeout(r, 800));

      const result = await mergeMultipleTexts(texts);
      setSegments(result);
    } catch (err) {
      setError("Gagal menggabungkan. Coba lagi.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setInputs([
      { id: '1', value: '' },
      { id: '2', value: '' }
    ]);
    setSegments(null);
    setError(null);
  };

  // Ensure textareas adjust height on mount / when inputs array changes
  useEffect(() => {
    // small timeout to wait for DOM nodes to be attached
    const raf = requestAnimationFrame(() => {
      inputs.slice(0, 2).forEach(i => adjustTextareaHeight(i.id));
    });
    return () => cancelAnimationFrame(raf);
  }, [inputs]);

  const handleResetMerge = () => {
    setSegments(null);
  }

  // View: Technical Guide
  if (showTechGuide) {
    return <TechnicalGuide onBack={() => setShowTechGuide(false)} />;
  }

  // View: Guide Page
  if (showGuide) {
    return <Guide onBack={() => setShowGuide(false)} />;
  }

  // View: Result Editor
  if (segments) {
    return (
      <MergeEditor
        segments={segments}
        onReset={handleResetMerge}
        animate={useAnimations}
      />
    );
  }

  // View: Input Form
  return (
    <div className="screen">
      <header className="topbar">
        <h1>Text Merge</h1>
        <Menu label="Menu">
          <button type="button" className="menu-row" onClick={() => setShowGuide(true)}>Panduan</button>
          <button type="button" className="menu-row" onClick={() => setShowTechGuide(true)}>Cara kerja</button>
          <button
            type="button"
            className="menu-row menu-switch"
            role="switch"
            aria-checked={useAnimations}
            onClick={() => setUseAnimations(!useAnimations)}
          >
            Animasi
          </button>
          <hr />
          <button type="button" className="menu-row danger" onClick={handleReset} disabled={isProcessing}>Kosongkan teks</button>
        </Menu>
      </header>

      <main className="versions">
        {inputs.slice(0, 2).map((input, index) => (
          <label key={input.id} className="version">
            <span>Versi {index + 1}</span>
            <textarea
              ref={(el) => { textareaRefs.current[input.id] = el; }}
              value={input.value}
              onChange={(e) => updateInput(input.id, e.target.value)}
              onInput={() => adjustTextareaHeight(input.id)}
              style={{ height: 'auto' }}
            />
          </label>
        ))}
      </main>

      <footer className="bottombar">
        {error && <p className="error" role="alert">{error}</p>}
        <Button
          onClick={handleMerge}
          isLoading={isProcessing}
          disabled={inputs.filter(i => i.value.trim()).length < 2}
        >
          {isProcessing ? 'Menggabungkan' : 'Gabungkan'}
        </Button>
      </footer>
    </div>
  );
}

export default App;
