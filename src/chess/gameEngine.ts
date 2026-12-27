import { Chess, DEFAULT_POSITION, validateFen, type Move, type Square } from 'chess.js';
import type * as cg from '@lichess-org/chessground/types';
import type { DrawShape } from '@lichess-org/chessground/draw';
import type {
  GameMoveRecord,
  GameOutcomeType,
  GameStateSnapshot,
  GameStatusInfo,
  PromotionPieceSymbol,
  SamplePosition,
} from '../types/chess';

export const SAMPLE_POSITIONS: SamplePosition[] = [
  {
    id: 'castling',
    fen: 'r3k2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R3K2R w KQkq - 4 5',
    orientation: 'white',
  },
  {
    id: 'enPassant',
    fen: 'rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3',
    orientation: 'white',
  },
  {
    id: 'promotion',
    fen: '3q2k1/4P3/8/8/8/8/3p4/6K1 w - - 0 1',
    orientation: 'white',
  },
  {
    id: 'checkmate',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    orientation: 'white',
  },
  {
    id: 'stalemate',
    fen: 'k7/3Q4/1K6/8/8/8/8/8 w - - 0 1',
    orientation: 'white',
  },
];

export function createGameState(
  initialFen: string = DEFAULT_POSITION,
  headers: Record<string, string> = {},
): GameStateSnapshot {
  const validation = validateFen(initialFen);
  if (!validation.ok) {
    throw new Error(validation.error || 'Invalid FEN');
  }
  const chess = new Chess(initialFen);
  return {
    initialFen: chess.fen(),
    moves: [],
    redoStack: [],
    viewIndex: -1,
    headers: { ...headers },
    shapesByPly: {},
  };
}

export function getCurrentFen(state: GameStateSnapshot): string {
  if (state.viewIndex < 0 || state.moves.length === 0) {
    return state.initialFen;
  }
  const idx = Math.min(state.viewIndex, state.moves.length - 1);
  return state.moves[idx].fenAfter;
}

export function getLastMoveKeys(state: GameStateSnapshot): cg.Key[] | undefined {
  if (state.viewIndex < 0 || state.moves.length === 0) {
    return undefined;
  }
  const idx = Math.min(state.viewIndex, state.moves.length - 1);
  const move = state.moves[idx];
  return [move.from, move.to];
}

export function getLegalDests(fen: string): cg.Dests {
  const chess = new Chess(fen);
  const dests: cg.Dests = new Map();
  if (chess.isGameOver()) {
    return dests;
  }
  const verboseMoves = chess.moves({ verbose: true });
  for (const m of verboseMoves) {
    const from = m.from as cg.Key;
    const to = m.to as cg.Key;
    const existing = dests.get(from);
    if (existing) {
      if (!existing.includes(to)) {
        existing.push(to);
      }
    } else {
      dests.set(from, [to]);
    }
  }
  return dests;
}

export function needsPromotion(fen: string, from: cg.Key, to: cg.Key): boolean {
  const chess = new Chess(fen);
  const candidates = chess.moves({ verbose: true, square: from as Square });
  return candidates.some((m) => m.to === to && Boolean(m.promotion));
}

export function getStatusInfo(fen: string): GameStatusInfo {
  const chess = new Chess(fen);
  const turn = chess.turn();
  const turnColor: cg.Color = turn === 'w' ? 'white' : 'black';
  const isCheck = chess.isCheck();
  const checkColor: cg.Color | false = isCheck ? turnColor : false;
  const checkedKingSquare: cg.Key | null = isCheck
    ? ((chess.findPiece({ type: 'k', color: turn })[0] as cg.Key | undefined) ?? null)
    : null;
  const legalMovesCount = chess.moves().length;

  let outcome: GameOutcomeType = 'ongoing';
  let winner: 'w' | 'b' | null = null;
  let isGameOver = false;

  if (chess.isCheckmate()) {
    outcome = 'checkmate';
    winner = turn === 'w' ? 'b' : 'w';
    isGameOver = true;
  } else if (chess.isStalemate()) {
    outcome = 'stalemate';
    isGameOver = true;
  } else if (chess.isThreefoldRepetition()) {
    outcome = 'threefold';
    isGameOver = true;
  } else if (chess.isDrawByFiftyMoves()) {
    outcome = 'fiftyMoves';
    isGameOver = true;
  } else if (chess.isInsufficientMaterial()) {
    outcome = 'insufficientMaterial';
    isGameOver = true;
  } else if (chess.isDraw()) {
    outcome = 'draw';
    isGameOver = true;
  } else if (isCheck) {
    outcome = 'check';
  }

  return {
    turn,
    turnColor,
    outcome,
    isGameOver,
    isCheck,
    checkColor,
    checkedKingSquare,
    winner,
    legalMovesCount,
  };
}

function toMoveRecord(move: Move, ply: number, chessAfter: Chess): GameMoveRecord {
  const temp = new Chess(move.before);
  const moveNumber = temp.moveNumber();
  return {
    ply,
    moveNumber,
    color: move.color,
    san: move.san,
    lan: move.lan,
    from: move.from as cg.Key,
    to: move.to as cg.Key,
    piece: move.piece,
    captured: move.captured,
    promotion: move.promotion as PromotionPieceSymbol | undefined,
    fenAfter: move.after,
    isCheck: chessAfter.isCheck(),
    isCheckmate: chessAfter.isCheckmate(),
    isStalemate: chessAfter.isStalemate(),
    isDraw: chessAfter.isDraw(),
  };
}

export type MoveAttemptResult =
  | { ok: true; state: GameStateSnapshot; move: GameMoveRecord }
  | { ok: false; error: 'illegal_move' | 'promotion_required' };

export function makeMove(
  state: GameStateSnapshot,
  params: { from: cg.Key; to: cg.Key; promotion?: PromotionPieceSymbol },
): MoveAttemptResult {
  const currentFen = getCurrentFen(state);

  if (!params.promotion && needsPromotion(currentFen, params.from, params.to)) {
    return { ok: false, error: 'promotion_required' };
  }

  const chess = new Chess(currentFen);
  let played: Move;
  try {
    played = chess.move({
      from: params.from,
      to: params.to,
      promotion: params.promotion,
    });
  } catch {
    return { ok: false, error: 'illegal_move' };
  }

  // Branch from current viewIndex if viewing historical move
  const prefixMoves = state.viewIndex >= 0 ? state.moves.slice(0, state.viewIndex + 1) : [];
  const nextPly = prefixMoves.length;
  const record = toMoveRecord(played, nextPly, chess);
  const nextMoves = [...prefixMoves, record];

  // Preserve shapes only up to the branched ply
  const nextShapesByPly: Record<number, DrawShape[]> = {};
  for (const [k, v] of Object.entries(state.shapesByPly)) {
    const plyNum = Number(k);
    if (plyNum <= state.viewIndex) {
      nextShapesByPly[plyNum] = v;
    }
  }

  return {
    ok: true,
    move: record,
    state: {
      ...state,
      moves: nextMoves,
      redoStack: [],
      viewIndex: nextMoves.length - 1,
      shapesByPly: nextShapesByPly,
    },
  };
}

export function undoMove(state: GameStateSnapshot): GameStateSnapshot {
  if (state.moves.length === 0) return state;
  const popped = state.moves[state.moves.length - 1];
  const nextMoves = state.moves.slice(0, -1);
  const nextViewIndex = Math.min(state.viewIndex, nextMoves.length - 1);
  return {
    ...state,
    moves: nextMoves,
    redoStack: [popped, ...state.redoStack],
    viewIndex: nextViewIndex,
  };
}

export function redoMove(state: GameStateSnapshot): GameStateSnapshot {
  if (state.redoStack.length === 0) return state;
  const [restored, ...remainingRedo] = state.redoStack;
  const nextMoves = [...state.moves, restored];
  return {
    ...state,
    moves: nextMoves,
    redoStack: remainingRedo,
    viewIndex: nextMoves.length - 1,
  };
}

export function goToPly(state: GameStateSnapshot, plyIndex: number): GameStateSnapshot {
  const clamped = Math.max(-1, Math.min(plyIndex, state.moves.length - 1));
  if (clamped === state.viewIndex) return state;
  return {
    ...state,
    viewIndex: clamped,
  };
}

export function stepBackward(state: GameStateSnapshot): GameStateSnapshot {
  return goToPly(state, state.viewIndex - 1);
}

export function stepForward(state: GameStateSnapshot): GameStateSnapshot {
  return goToPly(state, state.viewIndex + 1);
}

export function goToLatest(state: GameStateSnapshot): GameStateSnapshot {
  return goToPly(state, state.moves.length - 1);
}

export function resetToInitial(state: GameStateSnapshot): GameStateSnapshot {
  return {
    ...state,
    moves: [],
    redoStack: [],
    viewIndex: -1,
    shapesByPly: {},
  };
}

export function newGame(): GameStateSnapshot {
  return createGameState(DEFAULT_POSITION);
}

export function importFen(
  fenInput: string,
): { ok: true; state: GameStateSnapshot } | { ok: false; error: string } {
  const trimmed = fenInput.trim();
  const validation = validateFen(trimmed);
  if (!validation.ok) {
    return { ok: false, error: validation.error || 'Invalid FEN' };
  }
  try {
    const state = createGameState(trimmed);
    return { ok: true, state };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid FEN' };
  }
}

export function importPgn(
  pgnInput: string,
): { ok: true; state: GameStateSnapshot } | { ok: false; error: string } {
  const trimmed = pgnInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty PGN' };
  }
  const chess = new Chess();
  try {
    chess.loadPgn(trimmed);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid PGN' };
  }

  const verboseHistory = chess.history({ verbose: true });
  const headers = chess.getHeaders();
  const initialFen = headers.FEN ? headers.FEN : DEFAULT_POSITION;

  const replay = new Chess(initialFen);
  const moves: GameMoveRecord[] = [];
  for (let i = 0; i < verboseHistory.length; i++) {
    const histMove = verboseHistory[i];
    const played = replay.move({
      from: histMove.from,
      to: histMove.to,
      promotion: histMove.promotion,
    });
    moves.push(toMoveRecord(played, i, replay));
  }

  return {
    ok: true,
    state: {
      initialFen: new Chess(initialFen).fen(),
      moves,
      redoStack: [],
      viewIndex: moves.length - 1,
      headers,
      shapesByPly: {},
    },
  };
}

export function exportPgn(state: GameStateSnapshot): string {
  const chess = new Chess(state.initialFen);
  for (const [key, value] of Object.entries(state.headers)) {
    if (value !== undefined) {
      chess.setHeader(key, value);
    }
  }
  if (state.initialFen !== DEFAULT_POSITION && !state.headers.FEN) {
    chess.setHeader('SetUp', '1');
    chess.setHeader('FEN', state.initialFen);
  }
  for (const m of state.moves) {
    chess.move({
      from: m.from,
      to: m.to,
      promotion: m.promotion,
    });
  }
  return chess.pgn();
}

export function getShapesForCurrentPly(state: GameStateSnapshot): DrawShape[] {
  return state.shapesByPly[state.viewIndex] ?? [];
}

export function setShapesForCurrentPly(
  state: GameStateSnapshot,
  shapes: DrawShape[],
): GameStateSnapshot {
  return {
    ...state,
    shapesByPly: {
      ...state.shapesByPly,
      [state.viewIndex]: shapes,
    },
  };
}

export function removeShapeAt(state: GameStateSnapshot, index: number): GameStateSnapshot {
  const current = getShapesForCurrentPly(state);
  if (index < 0 || index >= current.length) return state;
  const next = current.filter((_, i) => i !== index);
  return setShapesForCurrentPly(state, next);
}

export function clearShapesForCurrentPly(state: GameStateSnapshot): GameStateSnapshot {
  if (getShapesForCurrentPly(state).length === 0) return state;
  return setShapesForCurrentPly(state, []);
}

export function getCapturedPieces(fen: string): {
  capturedByWhite: string[];
  capturedByBlack: string[];
  materialDiff: number;
} {
  const startingCounts: Record<'w' | 'b', Record<string, number>> = {
    w: { q: 1, r: 2, b: 2, n: 2, p: 8 },
    b: { q: 1, r: 2, b: 2, n: 2, p: 8 },
  };
  const currentCounts: Record<'w' | 'b', Record<string, number>> = {
    w: { q: 0, r: 0, b: 0, n: 0, p: 0 },
    b: { q: 0, r: 0, b: 0, n: 0, p: 0 },
  };
  const values: Record<string, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 };

  const chess = new Chess(fen);
  const board = chess.board();
  let whiteMaterial = 0;
  let blackMaterial = 0;

  for (const row of board) {
    for (const sq of row) {
      if (!sq || sq.type === 'k') continue;
      currentCounts[sq.color][sq.type] = (currentCounts[sq.color][sq.type] || 0) + 1;
      if (sq.color === 'w') whiteMaterial += values[sq.type] || 0;
      else blackMaterial += values[sq.type] || 0;
    }
  }

  const order = ['q', 'r', 'b', 'n', 'p'];
  const capturedByWhite: string[] = [];
  const capturedByBlack: string[] = [];

  for (const piece of order) {
    const blackLost = Math.max(0, startingCounts.b[piece] - currentCounts.b[piece]);
    for (let i = 0; i < blackLost; i++) capturedByWhite.push(piece);
    const whiteLost = Math.max(0, startingCounts.w[piece] - currentCounts.w[piece]);
    for (let i = 0; i < whiteLost; i++) capturedByBlack.push(piece);
  }

  return {
    capturedByWhite,
    capturedByBlack,
    materialDiff: whiteMaterial - blackMaterial,
  };
}
