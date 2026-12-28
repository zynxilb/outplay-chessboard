import type * as cg from '@lichess-org/chessground/types';
import type { DrawShape } from '@lichess-org/chessground/draw';

export type Language = 'ar' | 'en';

export type BoardTheme = 'walnut' | 'emerald' | 'slate';

export type CoordinatesMode = 'outside' | 'inside' | 'hidden';

export type PromotionPieceSymbol = 'q' | 'r' | 'b' | 'n';

export type AnnotationBrush = 'green' | 'red' | 'blue' | 'yellow';

export type MoveClassification =
  | 'brilliant'
  | 'great'
  | 'best'
  | 'excellent'
  | 'good'
  | 'book'
  | 'inaccuracy'
  | 'mistake'
  | 'blunder'
  | 'miss';

export interface GameMoveRecord {
  ply: number;
  moveNumber: number;
  color: 'w' | 'b';
  san: string;
  lan: string;
  from: cg.Key;
  to: cg.Key;
  piece: string;
  captured?: string;
  promotion?: PromotionPieceSymbol;
  fenAfter: string;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  classification?: MoveClassification;
}

export type GameOutcomeType =
  | 'ongoing'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'threefold'
  | 'fiftyMoves'
  | 'insufficientMaterial'
  | 'draw';

export interface GameStatusInfo {
  turn: 'w' | 'b';
  turnColor: cg.Color;
  outcome: GameOutcomeType;
  isGameOver: boolean;
  isCheck: boolean;
  checkColor: cg.Color | false;
  checkedKingSquare: cg.Key | null;
  winner: 'w' | 'b' | null;
  legalMovesCount: number;
}

export interface GameStateSnapshot {
  initialFen: string;
  moves: GameMoveRecord[];
  redoStack: GameMoveRecord[];
  viewIndex: number; // -1 means initialFen, 0..moves.length-1 means after that ply
  headers: Record<string, string>;
  shapesByPly: Record<number, DrawShape[]>;
}

export interface PendingPromotion {
  from: cg.Key;
  to: cg.Key;
  color: cg.Color;
}

export interface SamplePosition {
  id: string;
  fen: string;
  orientation?: cg.Color;
}

export interface BoardSettings {
  theme: BoardTheme;
  coordinates: CoordinatesMode;
  showLegalDests: boolean;
  highlightLastMove: boolean;
  animationEnabled: boolean;
  soundEnabled: boolean;
}
