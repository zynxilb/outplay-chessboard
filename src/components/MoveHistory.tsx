import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CornerDownLeft } from 'lucide-react';
import type { GameMoveRecord, Language } from '../types/chess';
import type { TranslationBundle } from '../i18n/translations';

interface MoveHistoryProps {
  moves: GameMoveRecord[];
  viewIndex: number;
  language: Language;
  t: TranslationBundle;
  onSelectPly: (plyIndex: number) => void;
  onFirst: () => void;
  onPrev: () => void;
  onNext: () => void;
  onLast: () => void;
}

interface MoveRow {
  moveNumber: number;
  white?: GameMoveRecord;
  black?: GameMoveRecord;
}

function buildMoveRows(moves: GameMoveRecord[]): MoveRow[] {
  const rows: MoveRow[] = [];
  for (const move of moves) {
    if (move.color === 'w') {
      rows.push({ moveNumber: move.moveNumber, white: move });
    } else {
      const last = rows[rows.length - 1];
      if (last && last.moveNumber === move.moveNumber && !last.black) {
        last.black = move;
      } else {
        rows.push({ moveNumber: move.moveNumber, black: move });
      }
    }
  }
  return rows;
}

export function MoveHistory({
  moves,
  viewIndex,
  language,
  t,
  onSelectPly,
  onFirst,
  onPrev,
  onNext,
  onLast,
}: MoveHistoryProps) {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const rows = buildMoveRows(moves);
  const isViewingPast = moves.length > 0 && viewIndex < moves.length - 1;
  const isRtl = language === 'ar';

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [viewIndex]);

  // In RTL, logical "forward" visually points left or right; keep clear aria-labels
  const FirstIcon = isRtl ? ChevronsRight : ChevronsLeft;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;
  const LastIcon = isRtl ? ChevronsLeft : ChevronsRight;

  return (
    <div className="flex flex-col h-full">
      {/* Navigation bar */}
      <div
        className="grid grid-cols-4 gap-1.5 pb-3 border-b border-white/8"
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
          className="inline-flex h-10 items-center justify-center rounded-lg border border-white/8 bg-[#21252C] text-[#D1D7E0] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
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
          className="inline-flex h-10 items-center justify-center rounded-lg border border-white/8 bg-[#21252C] text-[#D1D7E0] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <PrevIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={viewIndex >= moves.length - 1}
          aria-label={t.controls.nextMove}
          title={t.controls.nextMove}
          data-testid="nav-next"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-white/8 bg-[#21252C] text-[#D1D7E0] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <NextIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onLast}
          disabled={viewIndex >= moves.length - 1}
          aria-label={t.controls.lastMove}
          title={t.controls.lastMove}
          data-testid="nav-last"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-white/8 bg-[#21252C] text-[#D1D7E0] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-[#22A559]"
        >
          <LastIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Historical viewing notice */}
      {isViewingPast && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#D99B26]/35 bg-[#D99B26]/10 px-3 py-2 text-xs text-[#F5C76B]">
          <span>{t.viewingHistoryNotice}</span>
          <button
            type="button"
            onClick={onLast}
            data-testid="return-to-latest"
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#D99B26] px-2.5 py-1 font-semibold text-[#121417] transition-colors hover:bg-[#E7AA34] whitespace-nowrap"
          >
            <CornerDownLeft className="h-3.5 w-3.5" />
            <span>{t.returnToLatest}</span>
          </button>
        </div>
      )}

      {/* Move list */}
      <div className="mt-3 flex-1 overflow-y-auto chess-scroll min-h-[200px] max-h-[340px] lg:max-h-[420px]">
        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <p className="text-sm font-medium text-[#CBD2DC]">{t.history.emptyTitle}</p>
            <p className="mt-1 text-xs text-[#7D8796]">{t.history.emptyHint}</p>
          </div>
        ) : (
          <div className="space-y-1" dir="ltr">
            <button
              type="button"
              onClick={() => onSelectPly(-1)}
              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                viewIndex === -1
                  ? 'bg-[#22A559]/20 text-[#4ADE80] font-semibold'
                  : 'text-[#8B95A5] hover:bg-white/5 hover:text-[#D1D7E0]'
              }`}
            >
              {t.history.initialPos}
            </button>
            {rows.map((row) => (
              <div
                key={`${row.moveNumber}-${row.white?.ply ?? row.black?.ply}`}
                className="grid grid-cols-[44px_1fr_1fr] items-center gap-1 text-sm"
              >
                <span className="font-mono-tabular px-2 py-1 text-xs text-[#6E7785] select-none">
                  {row.moveNumber}.
                </span>
                {row.white ? (
                  <button
                    type="button"
                    ref={viewIndex === row.white.ply ? activeRef : undefined}
                    data-testid={`move-ply-${row.white.ply}`}
                    onClick={() => onSelectPly(row.white!.ply)}
                    className={`font-mono-tabular text-left px-2.5 py-1.5 rounded-md text-sm transition-colors min-h-[34px] ${
                      viewIndex === row.white.ply
                        ? 'bg-[#22A559] text-[#0D130F] font-semibold'
                        : 'text-[#E5E9F0] hover:bg-white/8'
                    }`}
                  >
                    {row.white.san}
                  </button>
                ) : (
                  <span className="px-2.5 py-1.5 text-xs text-[#555D6B]">...</span>
                )}
                {row.black ? (
                  <button
                    type="button"
                    ref={viewIndex === row.black.ply ? activeRef : undefined}
                    data-testid={`move-ply-${row.black.ply}`}
                    onClick={() => onSelectPly(row.black!.ply)}
                    className={`font-mono-tabular text-left px-2.5 py-1.5 rounded-md text-sm transition-colors min-h-[34px] ${
                      viewIndex === row.black.ply
                        ? 'bg-[#22A559] text-[#0D130F] font-semibold'
                        : 'text-[#E5E9F0] hover:bg-white/8'
                    }`}
                  >
                    {row.black.san}
                  </button>
                ) : (
                  <span />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
