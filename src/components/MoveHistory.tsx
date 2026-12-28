import { useEffect, useMemo, useRef } from 'react';
import { getClassificationLabel, getMoveClassification } from '../chess/classification';
import { buildMoveRows } from '../chess/moveAnalysis';
import type { GameMoveRecord, Language } from '../types/chess';
import type { TranslationBundle } from '../i18n/translations';
import { ClassificationIcon } from './ClassificationIcon';

interface MoveHistoryProps {
  moves: GameMoveRecord[];
  viewIndex: number;
  language: Language;
  t: TranslationBundle;
  onSelectPly: (plyIndex: number) => void;
  initialFen?: string;
}

export function MoveHistory({
  moves,
  viewIndex,
  language,
  t,
  onSelectPly,
  initialFen,
}: MoveHistoryProps) {
  const listAreaRef = useRef<HTMLDivElement | null>(null);
  const rows = useMemo(() => buildMoveRows(moves), [moves]);

  // Keep the active move visible when the container resizes
  useEffect(() => {
    const el = listAreaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const keepActiveInView = () => {
      if (viewIndex < 0) return;
      const activeBtn = el.querySelector<HTMLElement>(
        `[data-testid="move-ply-${viewIndex}"]`,
      );
      activeBtn?.scrollIntoView({ block: 'nearest' });
    };

    keepActiveInView();
    const ro = new ResizeObserver(keepActiveInView);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewIndex]);

  useEffect(() => {
    const container = listAreaRef.current;
    if (!container || viewIndex < 0) return;
    const activeBtn = container.querySelector<HTMLElement>(
      `[data-testid="move-ply-${viewIndex}"]`,
    );
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: 'nearest' });
    }
  }, [viewIndex, rows.length]);

  return (
    <div
      data-testid="move-history-panel"
      className="flex h-full min-h-0 flex-col"
    >
      {/* Internally Scrollable Move Rows Container */}
      <div ref={listAreaRef} className="flex-1 min-h-[160px] lg:min-h-0 overflow-y-auto chess-scroll pe-1">
        {rows.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 py-6 text-center">
            <p className="text-sm font-medium text-white/75">{t.history.emptyTitle}</p>
            <p className="mt-1.5 text-xs text-white/45">{t.history.emptyHint}</p>
          </div>
        ) : (
          <div className="space-y-0.5" dir="ltr">
            {rows.map((row) => {
              const rowActive =
                viewIndex === row.white?.ply || viewIndex === row.black?.ply;
              return (
                <div
                  key={`${row.moveNumber}-${row.white?.ply ?? row.black?.ply}`}
                  data-testid={`move-row-${row.moveNumber}`}
                  className={`grid grid-cols-[44px_1fr_1fr] items-center gap-1.5 h-[36px] rounded-[8px] px-1 text-sm transition-colors ${
                    rowActive ? 'bg-[#E53034]/[0.07]' : ''
                  }`}
                >
                  <span className="font-mono-tabular px-1.5 text-xs text-white/45 select-none">
                    {row.moveNumber}.
                  </span>
                  {row.white ? (() => {
                    const whiteCls = getMoveClassification(moves, row.white.ply, initialFen);
                    const isActive = viewIndex === row.white.ply;
                    return (
                      <button
                        type="button"
                        data-testid={`move-ply-${row.white.ply}`}
                        data-classification={whiteCls ?? ''}
                        onClick={() => onSelectPly(row.white!.ply)}
                        className={`font-mono-tabular flex h-[36px] items-center justify-between rounded-[8px] px-2.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[#E53034] ${
                          isActive
                            ? 'bg-[#E53034]/16 text-white font-bold'
                            : 'text-white/85 font-normal hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          {whiteCls && (
                            <ClassificationIcon
                              classification={whiteCls}
                              size={isActive ? 22 : 18}
                              alt={getClassificationLabel(whiteCls, language)}
                            />
                          )}
                          <span className="truncate">{row.white.san}</span>
                        </span>
                        {row.white.isCheckmate ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E53034]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E53034]" aria-hidden="true" />
                            #
                          </span>
                        ) : row.white.isCheck ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E53034]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E53034]" aria-hidden="true" />
                            +
                          </span>
                        ) : row.white.promotion || row.white.captured ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ECE0D1]/70" aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })() : (
                    <span className="px-2.5 h-[36px] flex items-center text-xs text-white/35">...</span>
                  )}
                  {row.black ? (() => {
                    const blackCls = getMoveClassification(moves, row.black.ply, initialFen);
                    const isActive = viewIndex === row.black.ply;
                    return (
                      <button
                        type="button"
                        data-testid={`move-ply-${row.black.ply}`}
                        data-classification={blackCls ?? ''}
                        onClick={() => onSelectPly(row.black!.ply)}
                        className={`font-mono-tabular flex h-[36px] items-center justify-between rounded-[8px] px-2.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-[#E53034] ${
                          isActive
                            ? 'bg-[#E53034]/16 text-white font-bold'
                            : 'text-white/85 font-normal hover:bg-white/[0.05] hover:text-white'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          {blackCls && (
                            <ClassificationIcon
                              classification={blackCls}
                              size={isActive ? 22 : 18}
                              alt={getClassificationLabel(blackCls, language)}
                            />
                          )}
                          <span className="truncate">{row.black.san}</span>
                        </span>
                        {row.black.isCheckmate ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E53034]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E53034]" aria-hidden="true" />
                            #
                          </span>
                        ) : row.black.isCheck ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E53034]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E53034]" aria-hidden="true" />
                            +
                          </span>
                        ) : row.black.promotion || row.black.captured ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#ECE0D1]/70" aria-hidden="true" />
                        ) : null}
                      </button>
                    );
                  })() : (
                    <span />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
