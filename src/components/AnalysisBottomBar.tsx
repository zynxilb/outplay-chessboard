import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronUp,
  Plus,
  Redo2,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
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
  onOpenSettings?: () => void;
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
  onOpenSettings,
}: AnalysisBottomBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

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
      className="shrink-0 border-t border-white/[0.06] pt-4 space-y-3.5"
    >
      {/* Inline Evaluation Bar + Single Material Balance Label */}
      <div className="flex items-center gap-3">
        <div className="flex shrink-0 items-center gap-1.5 text-xs">
          <span className="text-white/55">{t.analysis.materialLabel}</span>
          <span className="text-white/40">·</span>
          <span className="text-white/60">{diffLabel}</span>
          <span
            dir="ltr"
            data-testid="material-balance-value"
            className="font-mono-tabular text-[13px] font-bold text-white"
          >
            {numericDiff}
          </span>
        </div>

        <div
          dir="ltr"
          className="relative h-4 flex-1 overflow-hidden rounded-full bg-[#1C1E26] ring-1 ring-inset ring-white/[0.12]"
          role="meter"
          aria-label={t.analysis.materialLabel}
          aria-valuenow={materialDiff}
          aria-valuemin={-39}
          aria-valuemax={39}
        >
          <div
            className="h-full bg-white transition-all duration-300 ease-out"
            style={{ width: `${whitePct}%` }}
          />
          <span
            className="absolute top-0 bottom-0 left-1/2 z-10 w-[3px] -translate-x-1/2 bg-[#E53034]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Clean Centered Move Navigation Arrows */}
      <div className="flex flex-col gap-3">
        <div
          className="flex items-center justify-center gap-2"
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-25 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <FirstIcon className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={onPrev}
            disabled={viewIndex < 0}
            aria-label={t.controls.prevMove}
            title={t.controls.prevMove}
            data-testid="nav-prev"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-25 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <PrevIcon className="h-5 w-5 shrink-0" strokeWidth={1.85} />
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={viewIndex >= totalMoves - 1}
            aria-label={t.controls.nextMove}
            title={t.controls.nextMove}
            data-testid="nav-next"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-25 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <NextIcon className="h-5 w-5 shrink-0" strokeWidth={1.85} />
          </button>
          <button
            type="button"
            onClick={onLast}
            disabled={viewIndex >= totalMoves - 1}
            aria-label={t.controls.lastMove}
            title={t.controls.lastMove}
            data-testid="nav-last"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-25 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#E53034]"
          >
            <LastIcon className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Balanced Bottom Action Row: Unified Settings Menu (right) + Crimson Primary 'التالي' CTA (left) */}
        <div dir="rtl" className="flex items-center gap-2.5">
          <div ref={menuContainerRef} className="relative flex-1">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              data-testid="btn-controls-menu"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              title={t.tabs.settings}
              className={`w-full inline-flex h-10 items-center justify-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#E53034] whitespace-nowrap ${
                menuOpen
                  ? 'border-white/25 bg-white/[0.12] text-white'
                  : 'border-white/[0.10] bg-white/[0.05] text-white/85 hover:border-white/20 hover:bg-white/[0.09] hover:text-white'
              }`}
            >
              <Settings2 className="h-4 w-4 shrink-0" strokeWidth={1.85} />
              <span>{t.tabs.settings}</span>
              <ChevronUp
                className={`h-3.5 w-3.5 shrink-0 text-white/55 transition-transform duration-200 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={1.85}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label={t.tabs.settings}
                data-testid="controls-popover"
                className="absolute bottom-full right-0 z-30 mb-2 w-56 rounded-[14px] border border-white/[0.10] bg-[#14151B] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.7)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onNewGame();
                    setMenuOpen(false);
                  }}
                  data-testid="btn-new-game"
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[13px] font-semibold text-white transition-colors hover:bg-white/[0.07]"
                >
                  <Plus className="h-4 w-4 shrink-0 text-[#E53034]" strokeWidth={2.1} />
                  <span>{t.controls.newGame}</span>
                </button>

                <div className="my-1 border-t border-white/[0.06]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onUndo();
                    setMenuOpen(false);
                  }}
                  disabled={!canUndo}
                  data-testid="btn-undo"
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white disabled:opacity-35 disabled:pointer-events-none"
                >
                  <Undo2 className="h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} />
                  <span>{t.controls.undo}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onRedo();
                    setMenuOpen(false);
                  }}
                  disabled={!canRedo}
                  data-testid="btn-redo"
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white disabled:opacity-35 disabled:pointer-events-none"
                >
                  <Redo2 className="h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} />
                  <span>{t.controls.redo}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onFlipBoard();
                    setMenuOpen(false);
                  }}
                  data-testid="btn-flip-board"
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  <ArrowUpDown className="h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} />
                  <span>{t.controls.flipBoard}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onResetPosition();
                    setMenuOpen(false);
                  }}
                  disabled={!hasMoves}
                  data-testid="btn-reset-position"
                  className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white disabled:opacity-35 disabled:pointer-events-none"
                >
                  <RotateCcw className="h-4 w-4 shrink-0 text-white/60" strokeWidth={1.75} />
                  <span>{t.controls.resetPosition}</span>
                </button>

                {onOpenSettings && (
                  <>
                    <div className="my-1 border-t border-white/[0.06]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        onOpenSettings();
                        setMenuOpen(false);
                      }}
                      data-testid="btn-open-board-settings"
                      className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-start text-[13px] font-medium text-white/85 transition-colors hover:bg-white/[0.07] hover:text-white"
                    >
                      <SlidersHorizontal
                        className="h-4 w-4 shrink-0 text-[#E53034]"
                        strokeWidth={1.75}
                      />
                      <span>{t.settings.boardTheme}</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onNext}
            disabled={viewIndex >= totalMoves - 1}
            data-testid="btn-next-cta"
            aria-label={t.controls.nextMove}
            title={t.controls.nextMove}
            className="flex-1 inline-flex h-10 items-center justify-center rounded-full bg-[#E53034] px-5 text-[14px] font-bold text-white transition-colors hover:bg-[#d1292d] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-white whitespace-nowrap"
          >
            <span>{isRtl ? 'التالي' : 'Next'}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
