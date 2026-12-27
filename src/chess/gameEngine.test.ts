import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_POSITIONS,
  createGameState,
  exportPgn,
  getCurrentFen,
  getLegalDests,
  getShapesForCurrentPly,
  getStatusInfo,
  goToLatest,
  goToPly,
  importFen,
  importPgn,
  makeMove,
  needsPromotion,
  newGame,
  redoMove,
  removeShapeAt,
  resetToInitial,
  setShapesForCurrentPly,
  stepBackward,
  stepForward,
  undoMove,
} from './gameEngine';

test('1. Normal legal move advances game state and turn', () => {
  const initial = newGame();
  const dests = getLegalDests(getCurrentFen(initial));
  assert.deepEqual(dests.get('e2'), ['e3', 'e4']);

  const res = makeMove(initial, { from: 'e2', to: 'e4' });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.move.san, 'e4');
  assert.equal(getStatusInfo(getCurrentFen(res.state)).turn, 'b');
  assert.equal(res.state.moves.length, 1);
});

test('2. Illegal move never changes actual position', () => {
  const initial = newGame();
  const fenBefore = getCurrentFen(initial);
  const res = makeMove(initial, { from: 'e2', to: 'e5' });
  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.error, 'illegal_move');
  }
  assert.equal(getCurrentFen(initial), fenBefore);
});

test('3. Both castling directions work legally', () => {
  const castlingSample = SAMPLE_POSITIONS.find((s) => s.id === 'castling')!;
  const s0 = createGameState(castlingSample.fen);

  // White kingside castling e1 -> g1
  const wk = makeMove(s0, { from: 'e1', to: 'g1' });
  assert.equal(wk.ok, true);
  if (!wk.ok) return;
  assert.equal(wk.move.san, 'O-O');

  // Black queenside castling e8 -> c8
  const bq = makeMove(wk.state, { from: 'e8', to: 'c8' });
  assert.equal(bq.ok, true);
  if (!bq.ok) return;
  assert.equal(bq.move.san, 'O-O-O');

  // Also test White queenside castling from start
  const wq = makeMove(s0, { from: 'e1', to: 'c1' });
  assert.equal(wq.ok, true);
  if (!wq.ok) return;
  assert.equal(wq.move.san, 'O-O-O');
});

test('4. En passant capture works and removes captured pawn', () => {
  const epSample = SAMPLE_POSITIONS.find((s) => s.id === 'enPassant')!;
  const s0 = createGameState(epSample.fen);
  const dests = getLegalDests(getCurrentFen(s0));
  assert.ok(dests.get('e5')?.includes('d6'));

  const res = makeMove(s0, { from: 'e5', to: 'd6' });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.move.san, 'exd6');
  assert.equal(res.move.captured, 'p');
  // d5 pawn is gone
  assert.ok(!getCurrentFen(res.state).includes('3pP3'));
});

test('5. All four promotion choices work and require explicit selection', () => {
  const promoSample = SAMPLE_POSITIONS.find((s) => s.id === 'promotion')!;
  const s0 = createGameState(promoSample.fen);
  const fen = getCurrentFen(s0);

  assert.equal(needsPromotion(fen, 'e7', 'e8'), true);
  assert.equal(needsPromotion(fen, 'e7', 'd8'), true);

  // Without promotion parameter, makeMove refuses to silently pick queen
  const missing = makeMove(s0, { from: 'e7', to: 'e8' });
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.error, 'promotion_required');
  }

  for (const promo of ['q', 'r', 'b', 'n'] as const) {
    const res = makeMove(s0, { from: 'e7', to: 'e8', promotion: promo });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.move.promotion, promo);
      assert.ok(res.move.san.includes(`=${promo.toUpperCase()}`));
    }
  }
});

test('6. Check and checkmate detection with exact king square', () => {
  const mateSample = SAMPLE_POSITIONS.find((s) => s.id === 'checkmate')!;
  const s0 = createGameState(mateSample.fen);
  assert.equal(getStatusInfo(getCurrentFen(s0)).checkedKingSquare, null);

  // Qxf7# is checkmate on f7 attacking e8 king
  const res = makeMove(s0, { from: 'h5', to: 'f7' });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  const status = getStatusInfo(getCurrentFen(res.state));
  assert.equal(status.outcome, 'checkmate');
  assert.equal(status.isCheck, true);
  assert.equal(status.checkColor, 'black');
  assert.equal(status.checkedKingSquare, 'e8');
  assert.equal(status.isGameOver, true);
  assert.equal(status.winner, 'w');
  assert.equal(getLegalDests(getCurrentFen(res.state)).size, 0);

  // Non-mate check on white king on g1
  const whiteCheck = importFen('6k1/8/8/8/8/8/5q2/6K1 w - - 0 1');
  assert.equal(whiteCheck.ok, true);
  if (whiteCheck.ok) {
    const wcStatus = getStatusInfo(getCurrentFen(whiteCheck.state));
    assert.equal(wcStatus.outcome, 'check');
    assert.equal(wcStatus.checkColor, 'white');
    assert.equal(wcStatus.checkedKingSquare, 'g1');
  }
});

test('7. Stalemate detection', () => {
  const staleSample = SAMPLE_POSITIONS.find((s) => s.id === 'stalemate')!;
  const s0 = createGameState(staleSample.fen);

  const res = makeMove(s0, { from: 'd7', to: 'c7' });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  const status = getStatusInfo(getCurrentFen(res.state));
  assert.equal(status.outcome, 'stalemate');
  assert.equal(status.isCheck, false);
  assert.equal(status.isGameOver, true);
  assert.equal(status.winner, null);
});

test('8 & 9. Undo, redo, history navigation, and returning to latest', () => {
  let s = newGame();
  const m1 = makeMove(s, { from: 'e2', to: 'e4' });
  assert.equal(m1.ok, true);
  if (!m1.ok) return;
  s = m1.state;

  const m2 = makeMove(s, { from: 'e7', to: 'e5' });
  assert.equal(m2.ok, true);
  if (!m2.ok) return;
  s = m2.state;

  const m3 = makeMove(s, { from: 'g1', to: 'f3' });
  assert.equal(m3.ok, true);
  if (!m3.ok) return;
  s = m3.state;

  const latestFen = getCurrentFen(s);
  assert.equal(s.viewIndex, 2);

  // Navigate backward to ply 0 (1. e4)
  s = stepBackward(s);
  assert.equal(s.viewIndex, 1);
  s = goToPly(s, 0);
  assert.equal(s.viewIndex, 0);
  assert.equal(getCurrentFen(s), m1.move.fenAfter);

  // Step forward & return to latest
  s = stepForward(s);
  assert.equal(s.viewIndex, 1);
  s = goToLatest(s);
  assert.equal(s.viewIndex, 2);
  assert.equal(getCurrentFen(s), latestFen);

  // Undo & Redo
  s = undoMove(s);
  assert.equal(s.moves.length, 2);
  assert.equal(s.redoStack.length, 1);
  assert.equal(getCurrentFen(s), m2.move.fenAfter);

  s = redoMove(s);
  assert.equal(s.moves.length, 3);
  assert.equal(s.redoStack.length, 0);
  assert.equal(getCurrentFen(s), latestFen);

  // Reset returns to initialFen
  s = resetToInitial(s);
  assert.equal(s.moves.length, 0);
  assert.equal(s.viewIndex, -1);
});

test('10. FEN import and validation', () => {
  const validFen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
  const good = importFen(validFen);
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(getCurrentFen(good.state), validFen);
  }

  const bad = importFen('not-a-valid-fen');
  assert.equal(bad.ok, false);
});

test('11. PGN import and export roundtrip', () => {
  const pgn = '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6';
  const imported = importPgn(pgn);
  assert.equal(imported.ok, true);
  if (!imported.ok) return;

  assert.equal(imported.state.moves.length, 6);
  assert.equal(imported.state.moves[5].san, 'a6');

  const exported = exportPgn(imported.state);
  assert.ok(exported.includes('1. e4 e5'));
  assert.ok(exported.includes('3. Bb5 a6'));

  const badPgn = importPgn('1. Zz9 InvalidMove');
  assert.equal(badPgn.ok, false);
});

test('12. Annotations stay synchronized per ply and can be removed/cleared', () => {
  let s = newGame();
  s = setShapesForCurrentPly(s, [
    { orig: 'e2', dest: 'e4', brush: 'green' },
    { orig: 'd4', brush: 'red' },
  ]);
  assert.equal(getShapesForCurrentPly(s).length, 2);

  s = removeShapeAt(s, 0);
  assert.equal(getShapesForCurrentPly(s).length, 1);
  assert.equal(getShapesForCurrentPly(s)[0].orig, 'd4');

  const m1 = makeMove(s, { from: 'e2', to: 'e4' });
  assert.equal(m1.ok, true);
  if (!m1.ok) return;
  s = m1.state;
  // New ply has no shapes yet
  assert.equal(getShapesForCurrentPly(s).length, 0);

  // Returning to initial ply restores its shape
  s = goToPly(s, -1);
  assert.equal(getShapesForCurrentPly(s).length, 1);
});
