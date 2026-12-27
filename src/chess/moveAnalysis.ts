import type { GameMoveRecord, GameStatusInfo } from '../types/chess';

export type MoveCategory =
  | 'initial'
  | 'checkmate'
  | 'stalemate'
  | 'draw'
  | 'check'
  | 'promotion'
  | 'castle'
  | 'capture'
  | 'standard';

export interface MoveRow {
  moveNumber: number;
  white?: GameMoveRecord;
  black?: GameMoveRecord;
}

export interface MovePageWindow {
  totalPages: number;
  currentPage: number; // 0-based
  startRow: number;
  endRow: number; // exclusive
  visibleRows: MoveRow[];
}

export function classifyMove(move: GameMoveRecord | null, status: GameStatusInfo): MoveCategory {
  if (!move) {
    if (status.outcome === 'checkmate') return 'checkmate';
    if (status.outcome === 'stalemate') return 'stalemate';
    if (
      status.outcome === 'draw' ||
      status.outcome === 'threefold' ||
      status.outcome === 'fiftyMoves' ||
      status.outcome === 'insufficientMaterial'
    ) {
      return 'draw';
    }
    if (status.outcome === 'check') return 'check';
    return 'initial';
  }
  if (move.isCheckmate) return 'checkmate';
  if (move.isStalemate) return 'stalemate';
  if (move.isDraw) return 'draw';
  if (move.isCheck) return 'check';
  if (move.promotion) return 'promotion';
  if (move.san === 'O-O' || move.san === 'O-O-O') return 'castle';
  if (move.captured) return 'capture';
  return 'standard';
}

export function buildMoveRows(moves: GameMoveRecord[]): MoveRow[] {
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

export function findRowIndexForPly(rows: MoveRow[], viewIndex: number): number {
  if (viewIndex < 0 || rows.length === 0) return 0;
  const idx = rows.findIndex(
    (r) => r.white?.ply === viewIndex || r.black?.ply === viewIndex,
  );
  return idx === -1 ? 0 : idx;
}

export function getMovePageWindow(
  rows: MoveRow[],
  rowsPerPage: number,
  requestedPage: number,
): MovePageWindow {
  const safeRowsPerPage = Math.max(1, rowsPerPage);
  if (rows.length === 0) {
    return {
      totalPages: 1,
      currentPage: 0,
      startRow: 0,
      endRow: 0,
      visibleRows: [],
    };
  }
  const totalPages = Math.max(1, Math.ceil(rows.length / safeRowsPerPage));
  const currentPage = Math.max(0, Math.min(requestedPage, totalPages - 1));
  const startRow = currentPage * safeRowsPerPage;
  const endRow = Math.min(rows.length, startRow + safeRowsPerPage);
  return {
    totalPages,
    currentPage,
    startRow,
    endRow,
    visibleRows: rows.slice(startRow, endRow),
  };
}

export function formatMoveTitle(move: GameMoveRecord | null): string {
  if (!move) return '—';
  return move.color === 'w' ? `${move.moveNumber}. ${move.san}` : `${move.moveNumber}... ${move.san}`;
}

export function getMaterialMeterPercent(materialDiff: number): number {
  // Clamp +/- 12 pawns to [8%, 92%] for clean balanced visual readability without full blackout
  const clamped = Math.max(-12, Math.min(12, materialDiff));
  return Math.round(50 + (clamped / 12) * 42);
}
