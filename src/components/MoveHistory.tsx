import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  buildMoveRows,
  findRowIndexForPly,
  getMovePageWindow,
} from '../chess/moveAnalysis';
import type { GameMoveRecord, Language } from '../types/chess';
import type { TranslationBundle } from '../i18n/translations';

interface MoveHistoryProps {
  moves: GameMoveRecord[];
  viewIndex: number;
  language: Language;
  t: TranslationBundle;
  onSelectPly: (plyIndex: number) => void;
}

const ROW_SLOT_PX = 32;

export function MoveHistory({
  moves,
  viewIndex,
  language,
  t,
  onSelectPly,
}: MoveHistoryProps) {
  const listAreaRef = useRef<HTMLDivElement | null>(null);
  const [rowsPerPage, setRowsPerPage] = useState(6);
  const [manualPage, setManualPage] = useState(0);

  const rows = useMemo(() => buildMoveRows(moves), [moves]);
  const isRtl = language === 'ar';

  // Measure available vertical height of move container so paginated rows never clip
  useEffect(() => {
    const el = listAreaRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateRows = (height: number) => {
      if (height <= 0) return;
      const fit = Math.max(4, Math.floor((height - 24) / ROW_SLOT_PX));
      setRowsPerPage(fit);
    };

    updateRows(el.clientHeight);
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateRows(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Automatically track the page containing the currently selected move
  useEffect(() => {
    if (rows.length === 0) {
      setManualPage(0);
      return;
    }
    if (viewIndex < 0) {
      setManualPage(0);
      return;
    }
    const targetRowIdx = findRowIndexForPly(rows, viewIndex);
    setManualPage(Math.floor(targetRowIdx / Math.max(1, rowsPerPage)));
  }, [rows, rowsPerPage, viewIndex]);

  const pageWindow = useMemo(
    () => getMovePageWindow(rows, rowsPerPage, manualPage),
    [rows, rowsPerPage, manualPage],
  );

  const PrevPageIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextPageIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div
      data-testid="move-history-panel"
      className="flex h-full min-h-0 flex-col rounded-xl border border-white/10 bg-[#1A1D22] p-3"
    >
      {/* Compact Header with Initial Position trigger + Pagination */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/8 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-xs font-semibold text-[#EEF1F4] whitespace-nowrap">
            {t.history.title}
          </h2>
          <span className="font-mono-tabular text-[11px] text-[#7D8796]" dir="ltr">
            {moves.length > 0 ? `${Math.max(0, viewIndex + 1)}/${moves.length}` : '0/0'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {moves.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectPly(-1)}
              data-testid="btn-initial-pos"
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                viewIndex === -1
                  ? 'bg-[#22A559]/20 text-[#5EE094]'
                  : 'text-[#8B95A5] hover:bg-white/6 hover:text-[#EEF1F4]'
              }`}
            >
              {t.history.initialPos}
            </button>
          )}

          {pageWindow.totalPages > 1 && (
            <div className="flex items-center gap-1 border-s border-white/10 ps-1.5">
              <button
                type="button"
                onClick={() => setManualPage((p) => Math.max(0, p - 1))}
                disabled={pageWindow.currentPage <= 0}
                aria-label={t.analysis.prevPage}
                data-testid="move-page-prev"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#21252C] text-[#CBD2DC] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none"
              >
                <PrevPageIcon className="h-3.5 w-3.5" />
              </button>
              <span
                data-testid="move-page-indicator"
                dir="ltr"
                className="font-mono-tabular min-w-[38px] text-center text-[11px] text-[#9AA4B2]"
              >
                {pageWindow.currentPage + 1}/{pageWindow.totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setManualPage((p) => Math.min(pageWindow.totalPages - 1, p + 1))
                }
                disabled={pageWindow.currentPage >= pageWindow.totalPages - 1}
                aria-label={t.analysis.nextPage}
                data-testid="move-page-next"
                className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#21252C] text-[#CBD2DC] transition-colors hover:bg-[#2A2F38] disabled:opacity-35 disabled:pointer-events-none"
              >
                <NextPageIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Windowed / Paginated Move Rows Container */}
      <div ref={listAreaRef} className="mt-2 flex-1 min-h-[160px] lg:min-h-0 overflow-hidden">
        {rows.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 py-6 text-center">
            <p className="text-sm font-medium text-[#CBD2DC]">{t.history.emptyTitle}</p>
            <p className="mt-1 text-xs text-[#7D8796]">{t.history.emptyHint}</p>
          </div>
        ) : (
          <div className="space-y-0.5" dir="ltr">
            <div className="grid grid-cols-[42px_1fr_1fr] items-center gap-1 px-0.5 pb-1 text-[10px] font-medium text-[#6E7785] border-b border-white/6">
              <span>#</span>
              <span className="px-2">{t.whiteName}</span>
              <span className="px-2">{t.blackName}</span>
            </div>
            {pageWindow.visibleRows.map((row) => (
              <div
                key={`${row.moveNumber}-${row.white?.ply ?? row.black?.ply}`}
                data-testid={`move-row-${row.moveNumber}`}
                className="grid grid-cols-[42px_1fr_1fr] items-center gap-1 text-sm"
              >
                <span className="font-mono-tabular px-1.5 py-1 text-xs text-[#6E7785] select-none">
                  {row.moveNumber}.
                </span>
                {row.white ? (
                  <button
                    type="button"
                    data-testid={`move-ply-${row.white.ply}`}
                    onClick={() => onSelectPly(row.white!.ply)}
                    className={`font-mono-tabular flex items-center justify-between rounded-md px-2.5 h-[30px] text-left text-xs transition-colors ${
                      viewIndex === row.white.ply
                        ? 'bg-[#22A559] text-[#0D130F] font-semibold'
                        : 'text-[#E5E9F0] hover:bg-white/8'
                    }`}
                  >
                    <span className="truncate">{row.white.san}</span>
                    {row.white.isCheckmate ? (
                      <span className="text-[10px] opacity-85">#</span>
                    ) : row.white.isCheck ? (
                      <span className="text-[10px] opacity-85">+</span>
                    ) : null}
                  </button>
                ) : (
                  <span className="px-2.5 h-[30px] flex items-center text-xs text-[#555D6B]">...</span>
                )}
                {row.black ? (
                  <button
                    type="button"
                    data-testid={`move-ply-${row.black.ply}`}
                    onClick={() => onSelectPly(row.black!.ply)}
                    className={`font-mono-tabular flex items-center justify-between rounded-md px-2.5 h-[30px] text-left text-xs transition-colors ${
                      viewIndex === row.black.ply
                        ? 'bg-[#22A559] text-[#0D130F] font-semibold'
                        : 'text-[#E5E9F0] hover:bg-white/8'
                    }`}
                  >
                    <span className="truncate">{row.black.san}</span>
                    {row.black.isCheckmate ? (
                      <span className="text-[10px] opacity-85">#</span>
                    ) : row.black.isCheck ? (
                      <span className="text-[10px] opacity-85">+</span>
                    ) : null}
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
