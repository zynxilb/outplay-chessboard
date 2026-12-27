import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Plus,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { getMaterialMeterPercent } from '../chess/moveAnalysis';
import type { TranslationBundle } from '../i18n/translations';
import type { Language } from '../types/chess';

interface AnalysisBottomBarProps {
  materialDiff: number;
  viewIndex: number;
  totalMoves: number;
  canUndo: boolean;
  canRedo: boolean;
  hasMoves: boolean;
  language: Language;
  t: TranslationBundle;
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
  onNewGame: () => void;
  onResetPosition: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFlipBoard: () => void;
}

export function AnalysisBottomBar({
  materialDiff,
  viewIndex,
  totalMoves,
  canUndo,
  canRedo,
  hasMoves,
  language,
  t,
  onFirst,
  onPrev,
  onNext,
  onLast,
  onNewGame,
  onResetPosition,
  onUndo,
  onRedo,
  onFlipBoard,
}: AnalysisBottomBarProps) {
  const isRtl = language === 'ar';
  const FirstIcon = isRtl ? ChevronsRight : ChevronsLeft;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;
  const LastIcon = isRtl ? ChevronsLeft : ChevronsRight;

  const whitePct = getMaterialMeterPercent(materialDiff);
  const diffLabel =
    materialDiff === 0
      ? t.analysis.materialBalanced
      : materialDiff > 0
        ? t.analysis.whiteAhead
        : t.analysis.blackAhead;
  const numericDiff =
    materialDiff === 0 ? '0' : materialDiff > 0 ? `+${materialDiff}` : `${materialDiff}`;

  return (
    <section
      data-testid="analysis-bottom-bar"
      aria-label={t.analysis.materialLabel}
      className="shrink-0 rounded-xl border border-white/10 bg-[#1A1D22] p-3 space-y-2.5 shadow-sm"
    >
      {/* Material Balance Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#B8C1CE]">{t.analysis.materialLabel}</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#8B95A5]">{diffLabel}</span>
            <span
              dir="ltr"
              data-testid="material-balance-value"
              className={`font-mono-tabular text-xs font-semibold ${
                materialDiff > 0
                  ? 'text-[#5EE094]'
                  : materialDiff < 0
                    ? 'text-[#F5C76B]'
                    : 'text-[#EEF1F4]'
              }`}
            >
              {numericDiff}
            </span>
          </div>
        </div>
        <div
          dir="ltr"
          className="relative h-2 w-full overflow-hidden rounded-full border border-white/10 bg-[#121417]"
          role="meter"
          aria-label={t.analysis.materialLabel}
          aria-valuenow={materialDiff}
          aria-valuemin={-39}
          aria-valuemax={39}
        >
          <div
            className="h-full bg-[#E5E9F0] transition-all duration-200"
            style={{ width: `${whitePct}%` }}
          />
          <span
            className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-[#2DBE6C]/60"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Primary Move Navigation Controls */}
      <div
        className="grid grid-cols-4 gap-1.5"
        role="toolbar"
        aria-label={t.history.title}
      >
        <button
          type="button"
          onClick={onFirst}
          disabled={viewIndex < 0}
          aria-label={t.controls.firstMove}
          title={t.controls.firstMove}
          data-testid="nav-first"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-white/10 bg-[#21252C] text-[#D1D7E0] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <FirstIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onPrev}
          disabled={viewIndex < 0}
          aria-label={t.controls.prevMove}
          title={t.controls.prevMove}
          data-testid="nav-prev"
          className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#21252C] px-2 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <PrevIcon className="h-4 w-4 shrink-0" />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={viewIndex >= totalMoves - 1}
          aria-label={t.controls.nextMove}
          title={t.controls.nextMove}
          data-testid="nav-next"
          className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-white/10 bg-[#21252C] px-2 text-xs font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <NextIcon className="h-4 w-4 shrink-0" />
        </button>
        <button
          type="button"
          onClick={onLast}
          disabled={viewIndex >= totalMoves - 1}
          aria-label={t.controls.lastMove}
          title={t.controls.lastMove}
          data-testid="nav-last"
          className="inline-flex h-9 items-center justify-center rounded-lg border border-white/10 bg-[#21252C] text-[#D1D7E0] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <LastIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Essential Board & Game Actions */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/8 pt-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onNewGame}
            data-testid="btn-new-game"
            title={t.controls.newGame}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#21252C] px-2.5 text-[11px] font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-[#2DBE6C]" />
            <span>{t.controls.newGame}</span>
          </button>

          <button
            type="button"
            onClick={onResetPosition}
            disabled={!hasMoves}
            data-testid="btn-reset-position"
            title={t.controls.resetPosition}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#21252C] px-2.5 text-[11px] font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#9AA4B2]" />
            <span>{t.controls.resetPosition}</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            data-testid="btn-undo"
            aria-label={t.controls.undo}
            title={t.controls.undo}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#21252C] px-2.5 text-[11px] font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
          >
            <Undo2 className="h-3.5 w-3.5 text-[#9AA4B2]" />
            <span>{t.controls.undo}</span>
          </button>

          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            data-testid="btn-redo"
            aria-label={t.controls.redo}
            title={t.controls.redo}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/10 bg-[#21252C] px-2.5 text-[11px] font-medium text-[#EEF1F4] transition-colors hover:bg-[#2A2F38] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
          >
            <Redo2 className="h-3.5 w-3.5 text-[#9AA4B2]" />
            <span>{t.controls.redo}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onFlipBoard}
          data-testid="btn-flip-board"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#22A559]/40 bg-[#22A559]/15 px-2.5 text-[11px] font-semibold text-[#5EE094] transition-colors hover:bg-[#22A559]/25 focus-visible:outline-2 focus-visible:outline-[#22A559] whitespace-nowrap"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          <span>{t.controls.flipBoard}</span>
        </button>
      </div>
    </section>
  );
}
