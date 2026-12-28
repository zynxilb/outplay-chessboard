import type * as cg from '@lichess-org/chessground/types';
import type { GameMoveRecord, Language, MoveClassification } from '../types/chess';

export const STANDARD_START_FEN =
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const MOVE_CLASSIFICATION_ORDER: readonly MoveClassification[] = [
  'brilliant',
  'great',
  'best',
  'excellent',
  'good',
  'book',
  'inaccuracy',
  'mistake',
  'blunder',
  'miss',
];

export const CLASSIFICATION_LABELS: Record<Language, Record<MoveClassification, string>> = {
  ar: {
    brilliant: 'عبقرية',
    great: 'رائعة',
    best: 'أفضل نقلة',
    excellent: 'ممتازة',
    good: 'جيدة',
    book: 'نقلة كتاب',
    inaccuracy: 'غير دقيقة',
    mistake: 'خطأ',
    blunder: 'خطأ فادح',
    miss: 'فرصة ضائعة',
  },
  en: {
    brilliant: 'Brilliant',
    great: 'Great',
    best: 'Best',
    excellent: 'Excellent',
    good: 'Good',
    book: 'Book',
    inaccuracy: 'Inaccuracy',
    mistake: 'Mistake',
    blunder: 'Blunder',
    miss: 'Miss',
  },
};

// Verified standard ECO opening-book move sequences (SAN) from the initial position.
// Only objective opening theory is tagged as 'book'; no engine evaluations are fabricated.
const OPENING_BOOK_LINES: readonly string[][] = [
  // Ruy Lopez (Spanish)
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6'],
  // Italian Game & Giuoco Piano / Two Knights
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6', 'd3', 'd6', 'O-O', 'O-O'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Be7'],
  // Scotch Game & Four Knights
  ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6'],
  ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Bb5', 'Bb4'],
  // Petrov Defense
  ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4'],
  // Sicilian Defense (Najdorf, Classical, Dragon, Closed)
  ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'a6'],
  ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6'],
  ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'g6'],
  ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'Nc6'],
  // French Defense
  ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'e5', 'Nfd7'],
  ['e4', 'e6', 'd4', 'd5', 'Nd2', 'Nf6'],
  ['e4', 'e6', 'd4', 'd5', 'e5', 'c5'],
  // Caro-Kann Defense
  ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'],
  ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5'],
  // Scandinavian & Pirc
  ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5'],
  ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6'],
  // Queen's Gambit Declined / Accepted / Slav
  ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7'],
  ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6'],
  ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4'],
  // King's Indian & Nimzo-Indian
  ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'],
  ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'],
  // London System & English Opening
  ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'c5', 'c3', 'Nc6'],
  ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3', 'Nc6'],
  ['c4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6'],
  ['Nf3', 'd5', 'd4', 'Nf6', 'c4', 'e6'],
];

const OPENING_BOOK_PREFIXES = new Set<string>();
for (const line of OPENING_BOOK_LINES) {
  let key = '';
  for (let i = 0; i < line.length; i++) {
    key = i === 0 ? line[i] : `${key} ${line[i]}`;
    OPENING_BOOK_PREFIXES.add(key);
  }
}

export function isOpeningBookPly(
  moves: readonly GameMoveRecord[],
  plyIndex: number,
  initialFen?: string,
): boolean {
  if (plyIndex < 0 || plyIndex >= moves.length) return false;
  if (initialFen && initialFen !== STANDARD_START_FEN) return false;
  let prefix = '';
  for (let i = 0; i <= plyIndex; i++) {
    prefix = i === 0 ? moves[i].san : `${prefix} ${moves[i].san}`;
  }
  return OPENING_BOOK_PREFIXES.has(prefix);
}

/**
 * Resolves the factual classification for a move:
 * 1. Explicit move.classification metadata (always takes precedence).
 * 2. Objective opening-book theory ('book') from the standard start position.
 * 3. undefined when unclassified (no fabricated engine evaluations).
 */
export function getMoveClassification(
  moves: readonly GameMoveRecord[],
  plyIndex: number,
  initialFen?: string,
): MoveClassification | undefined {
  if (plyIndex < 0 || plyIndex >= moves.length) return undefined;
  const move = moves[plyIndex];
  if (move.classification) {
    return move.classification;
  }
  if (isOpeningBookPly(moves, plyIndex, initialFen)) {
    return 'book';
  }
  return undefined;
}

export function getClassificationLabel(
  classification: MoveClassification,
  language: Language,
): string {
  return CLASSIFICATION_LABELS[language][classification];
}

/**
 * Computes percentage coordinates of the top-right corner of a square
 * inside the 8x8 board container for both white and black orientations.
 */
export function getSquareBadgePosition(
  square: cg.Key,
  orientation: cg.Color,
): { leftPct: number; topPct: number } {
  const fileIdx = square.charCodeAt(0) - 97; // a=0 .. h=7
  const rankIdx = Number(square[1]) - 1; // 1=0 .. 8=7

  const col = orientation === 'white' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'white' ? 7 - rankIdx : rankIdx;

  return {
    leftPct: (col + 1) * 12.5,
    topPct: row * 12.5,
  };
}

export function summarizeClassifications(
  moves: readonly GameMoveRecord[],
  initialFen?: string,
): Record<MoveClassification, number> {
  const counts: Record<MoveClassification, number> = {
    brilliant: 0,
    great: 0,
    best: 0,
    excellent: 0,
    good: 0,
    book: 0,
    inaccuracy: 0,
    mistake: 0,
    blunder: 0,
    miss: 0,
  };
  for (let i = 0; i < moves.length; i++) {
    const cls = getMoveClassification(moves, i, initialFen);
    if (cls) counts[cls] += 1;
  }
  return counts;
}
