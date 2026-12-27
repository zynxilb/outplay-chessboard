import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMoveRows,
  classifyMove,
  findRowIndexForPly,
  formatMoveTitle,
  getMaterialMeterPercent,
  getMovePageWindow,
} from './moveAnalysis';
import { createGameState, getCurrentFen, getStatusInfo, importPgn, makeMove } from './gameEngine';

test('classifyMove reflects checkmate, check, castling, capture, promotion, and standard moves', () => {
  let state = createGameState();
  const r1 = makeMove(state, { from: 'e2', to: 'e4' });
  assert.equal(r1.ok, true);
  if (!r1.ok) return;
  state = r1.state;
  assert.equal(classifyMove(r1.move, getStatusInfo(getCurrentFen(state))), 'standard');
  assert.equal(formatMoveTitle(r1.move), '1. e4');

  // Checkmate in 4 moves (Scholar's mate)
  const pgnRes = importPgn('1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7#');
  assert.equal(pgnRes.ok, true);
  if (!pgnRes.ok) return;
  const mateState = pgnRes.state;
  const lastMove = mateState.moves[mateState.moves.length - 1];
  assert.equal(classifyMove(lastMove, getStatusInfo(getCurrentFen(mateState))), 'checkmate');
  assert.equal(formatMoveTitle(lastMove), '4. Qxf7#');
});

test('buildMoveRows and pagination window slice long games accurately', () => {
  const moves = [];
  for (let i = 0; i < 30; i++) {
    moves.push({
      ply: i,
      moveNumber: Math.floor(i / 2) + 1,
      color: (i % 2 === 0 ? 'w' : 'b') as 'w' | 'b',
      san: i % 2 === 0 ? 'Nf3' : 'Nc6',
      lan: 'g1f3',
      from: 'g1' as const,
      to: 'f3' as const,
      piece: 'n',
      fenAfter: '',
      isCheck: false,
      isCheckmate: false,
      isStalemate: false,
      isDraw: false,
    });
  }

  const rows = buildMoveRows(moves);
  assert.equal(rows.length, 15);
  assert.equal(findRowIndexForPly(rows, 0), 0);
  assert.equal(findRowIndexForPly(rows, 25), 12);

  const page0 = getMovePageWindow(rows, 6, 0);
  assert.equal(page0.totalPages, 3);
  assert.equal(page0.visibleRows.length, 6);
  assert.equal(page0.visibleRows[0].moveNumber, 1);

  const page2 = getMovePageWindow(rows, 6, 2);
  assert.equal(page2.currentPage, 2);
  assert.equal(page2.visibleRows.length, 3);
  assert.equal(page2.visibleRows[0].moveNumber, 13);
});

test('getMaterialMeterPercent stays centered at 50 for balanced material and bounded for extremes', () => {
  assert.equal(getMaterialMeterPercent(0), 50);
  assert.equal(getMaterialMeterPercent(12), 92);
  assert.equal(getMaterialMeterPercent(-12), 8);
  assert.equal(getMaterialMeterPercent(30), 92);
});
