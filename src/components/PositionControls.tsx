import { useEffect, useState } from 'react';
import { Check, Copy, Download, Upload } from 'lucide-react';
import { SAMPLE_POSITIONS } from '../chess/gameEngine';
import type { SamplePosition } from '../types/chess';
import type { TranslationBundle } from '../i18n/translations';

interface PositionControlsProps {
  currentFen: string;
  currentPgn: string;
  t: TranslationBundle;
  onImportFen: (fen: string) => { ok: boolean; error?: string };
  onImportPgn: (pgn: string) => { ok: boolean; error?: string };
  onLoadSample: (sample: SamplePosition) => void;
}

export function PositionControls({
  currentFen,
  currentPgn,
  t,
  onImportFen,
  onImportPgn,
  onLoadSample,
}: PositionControlsProps) {
  const [fenInput, setFenInput] = useState(currentFen);
  const [pgnInput, setPgnInput] = useState(currentPgn);
  const [fenFeedback, setFenFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [pgnFeedback, setPgnFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<'fen' | 'pgn' | null>(null);

  useEffect(() => {
    setFenInput(currentFen);
  }, [currentFen]);

  useEffect(() => {
    setPgnInput(currentPgn);
  }, [currentPgn]);

  const copyToClipboard = async (text: string, which: 'fen' | 'pgn') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(which);
      setTimeout(() => setCopiedKey((prev) => (prev === which ? null : prev)), 1600);
    } catch {
      // Clipboard might be restricted in headless contexts; ignore silently without crashing
    }
  };

  const handleFenImport = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onImportFen(fenInput);
    if (res.ok) {
      setFenFeedback({ type: 'ok', msg: t.position.loadedFen });
    } else {
      setFenFeedback({ type: 'err', msg: t.position.invalidFen });
    }
  };

  const handlePgnImport = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onImportPgn(pgnInput);
    if (res.ok) {
      setPgnFeedback({ type: 'ok', msg: t.position.loadedPgn });
    } else {
      setPgnFeedback({ type: 'err', msg: t.position.invalidPgn });
    }
  };

  const handleDownloadPgn = () => {
    const content = currentPgn || '';
    const blob = new Blob([content], { type: 'application/x-chess-pgn;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chessground-lab-game.pgn';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Sample Positions */}
      <div>
        <div className="mb-2 text-xs font-medium text-[#B8C1CE]">{t.position.samplesTitle}</div>
        <div className="grid grid-cols-1 gap-1.5">
          {SAMPLE_POSITIONS.map((sample) => {
            const meta = t.samples[sample.id];
            return (
              <button
                key={sample.id}
                type="button"
                data-testid={`sample-${sample.id}`}
                onClick={() => {
                  setFenFeedback(null);
                  setPgnFeedback(null);
                  onLoadSample(sample);
                }}
                className="flex flex-col items-start rounded-lg border border-white/8 bg-[#21252C] px-3 py-2 text-start transition-colors hover:border-[#D99B26]/50 hover:bg-[#272C35] focus-visible:outline-2 focus-visible:outline-[#22A559]"
              >
                <span className="text-xs font-semibold text-[#F5C76B]">{meta?.label ?? sample.id}</span>
                {meta?.hint && <span className="mt-0.5 text-[11px] text-[#8B95A5]">{meta.hint}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* FEN Import / Export */}
      <form onSubmit={handleFenImport} className="space-y-2 border-t border-white/8 pt-4">
        <label htmlFor="fen-input" className="block text-xs font-medium text-[#B8C1CE]">
          {t.position.fenTitle}
        </label>
        <input
          id="fen-input"
          type="text"
          dir="ltr"
          value={fenInput}
          onChange={(e) => {
            setFenInput(e.target.value);
            if (fenFeedback) setFenFeedback(null);
          }}
          placeholder={t.position.fenPlaceholder}
          className="font-mono-tabular w-full rounded-lg border border-white/10 bg-[#14171B] px-3 py-2 text-xs text-[#EEF1F4] placeholder:text-[#5C6573] focus:border-[#22A559] focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            data-testid="btn-import-fen"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22A559] px-3 text-xs font-semibold text-[#0D130F] transition-colors hover:bg-[#29B866]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{t.position.importFen}</span>
          </button>
          <button
            type="button"
            data-testid="btn-copy-fen"
            onClick={() => copyToClipboard(currentFen, 'fen')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3 text-xs font-medium text-[#D1D7E0] transition-colors hover:bg-[#2A2F38]"
          >
            {copiedKey === 'fen' ? (
              <Check className="h-3.5 w-3.5 text-[#2DBE6C]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#9AA4B2]" />
            )}
            <span>{copiedKey === 'fen' ? t.position.copied : t.position.copyFen}</span>
          </button>
        </div>
        {fenFeedback && (
          <p
            data-testid="fen-feedback"
            role="status"
            className={`text-xs ${fenFeedback.type === 'ok' ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}
          >
            {fenFeedback.msg}
          </p>
        )}
      </form>

      {/* PGN Import / Export */}
      <form onSubmit={handlePgnImport} className="space-y-2 border-t border-white/8 pt-4">
        <label htmlFor="pgn-input" className="block text-xs font-medium text-[#B8C1CE]">
          {t.position.pgnTitle}
        </label>
        <textarea
          id="pgn-input"
          rows={4}
          dir="ltr"
          value={pgnInput}
          onChange={(e) => {
            setPgnInput(e.target.value);
            if (pgnFeedback) setPgnFeedback(null);
          }}
          placeholder={t.position.pgnPlaceholder}
          className="font-mono-tabular w-full rounded-lg border border-white/10 bg-[#14171B] px-3 py-2 text-xs text-[#EEF1F4] placeholder:text-[#5C6573] focus:border-[#22A559] focus:outline-none chess-scroll"
        />
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            data-testid="btn-import-pgn"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#22A559] px-3 text-xs font-semibold text-[#0D130F] transition-colors hover:bg-[#29B866]"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{t.position.importPgn}</span>
          </button>
          <button
            type="button"
            data-testid="btn-copy-pgn"
            onClick={() => copyToClipboard(currentPgn, 'pgn')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3 text-xs font-medium text-[#D1D7E0] transition-colors hover:bg-[#2A2F38]"
          >
            {copiedKey === 'pgn' ? (
              <Check className="h-3.5 w-3.5 text-[#2DBE6C]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#9AA4B2]" />
            )}
            <span>{copiedKey === 'pgn' ? t.position.copied : t.position.copyPgn}</span>
          </button>
          <button
            type="button"
            data-testid="btn-download-pgn"
            onClick={handleDownloadPgn}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#21252C] px-3 text-xs font-medium text-[#D1D7E0] transition-colors hover:bg-[#2A2F38]"
          >
            <Download className="h-3.5 w-3.5 text-[#9AA4B2]" />
            <span>{t.position.downloadPgn}</span>
          </button>
        </div>
        {pgnFeedback && (
          <p
            data-testid="pgn-feedback"
            role="status"
            className={`text-xs ${pgnFeedback.type === 'ok' ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}
          >
            {pgnFeedback.msg}
          </p>
        )}
      </form>
    </div>
  );
}
