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
        <div className="mb-2.5 text-xs font-semibold text-white/80">{t.position.samplesTitle}</div>
        <div className="space-y-1">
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
                className="flex w-full min-h-[44px] flex-col items-start justify-center rounded-[10px] bg-white/[0.03] px-3 py-2 text-start transition-colors hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-[#E53034]"
              >
                <span className="text-xs font-semibold text-white">{meta?.label ?? sample.id}</span>
                {meta?.hint && <span className="mt-0.5 text-[11px] text-white/60">{meta.hint}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* FEN Import / Export */}
      <form onSubmit={handleFenImport} className="space-y-2.5 border-t border-white/[0.06] pt-5">
        <label htmlFor="fen-input" className="block text-xs font-semibold text-white/80">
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
          className="font-mono-tabular w-full rounded-[10px] border border-white/[0.08] bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none min-h-[42px]"
        />
        <div className="flex flex-col gap-2">
          <button
            type="submit"
            data-testid="btn-import-fen"
            className="inline-flex w-full min-h-[40px] lg:min-h-[36px] items-center justify-center gap-1.5 rounded-[10px] border border-white/[0.14] bg-white/[0.06] px-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <Upload className="h-3.5 w-3.5 text-white/75" strokeWidth={1.75} />
            <span>{t.position.importFen}</span>
          </button>
          <button
            type="button"
            data-testid="btn-copy-fen"
            onClick={() => copyToClipboard(currentFen, 'fen')}
            className="inline-flex w-full min-h-[40px] lg:min-h-[36px] items-center justify-center gap-1.5 rounded-[10px] bg-transparent px-3 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            {copiedKey === 'fen' ? (
              <Check className="h-3.5 w-3.5 text-[#E53034]" strokeWidth={1.75} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
            <span>{copiedKey === 'fen' ? t.position.copied : t.position.copyFen}</span>
          </button>
        </div>
        {fenFeedback && (
          <p
            data-testid="fen-feedback"
            role="status"
            className={`text-xs ${fenFeedback.type === 'ok' ? 'text-[#ECE0D1]' : 'text-[#E53034]'}`}
          >
            {fenFeedback.msg}
          </p>
        )}
      </form>

      {/* PGN Import / Export */}
      <form onSubmit={handlePgnImport} className="space-y-2.5 border-t border-white/[0.06] pt-5">
        <label htmlFor="pgn-input" className="block text-xs font-semibold text-white/80">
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
          className="font-mono-tabular w-full rounded-[10px] border border-white/[0.08] bg-black/40 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-white/30 focus:outline-none chess-scroll"
        />
        <div className="space-y-2">
          <button
            type="submit"
            data-testid="btn-import-pgn"
            className="inline-flex w-full min-h-[40px] lg:min-h-[36px] items-center justify-center gap-1.5 rounded-[10px] border border-white/[0.14] bg-white/[0.06] px-3 text-xs font-semibold text-white transition-colors hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <Upload className="h-3.5 w-3.5 text-white/75" strokeWidth={1.75} />
            <span>{t.position.importPgn}</span>
          </button>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="btn-copy-pgn"
              onClick={() => copyToClipboard(currentPgn, 'pgn')}
              className="inline-flex min-h-[38px] lg:min-h-[34px] items-center justify-center gap-1.5 rounded-[10px] bg-transparent px-3 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-[#E53034]"
            >
              {copiedKey === 'pgn' ? (
                <Check className="h-3.5 w-3.5 text-[#E53034]" strokeWidth={1.75} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{copiedKey === 'pgn' ? t.position.copied : t.position.copyPgn}</span>
            </button>
            <button
              type="button"
              data-testid="btn-download-pgn"
              onClick={handleDownloadPgn}
              className="inline-flex min-h-[38px] lg:min-h-[34px] items-center justify-center gap-1.5 rounded-[10px] bg-transparent px-3 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.05] hover:text-white focus-visible:outline-2 focus-visible:outline-[#E53034]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{t.position.downloadPgn}</span>
            </button>
          </div>
        </div>
        {pgnFeedback && (
          <p
            data-testid="pgn-feedback"
            role="status"
            className={`text-xs ${pgnFeedback.type === 'ok' ? 'text-[#ECE0D1]' : 'text-[#E53034]'}`}
          >
            {pgnFeedback.msg}
          </p>
        )}
      </form>
    </div>
  );
}
