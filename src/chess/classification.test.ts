import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMoveClassification,
  getSquareBadgePosition,
  MOVE_CLASSIFICATION_ORDER,
  summarizeClassifications,
} from './classification';
import { importPgn } from './gameEngine';

test('MOVE_CLASSIFICATION_ORDER matches the required Outplay order', () => {
  assert.deepEqual(MOVE_CLASSIFICATION_ORDER, [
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
  ]);
});

test('Ruy Lopez opening sequence classifies factually as book and leaves non-book moves unclassified', () => {
  const res = importPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 h5');
  assert.equal(res.ok, true);
  if (!res.ok) return;

  const { moves, initialFen } = res.state;
  for (let i = 0; i <= 6; i++) {
    assert.equal(getMoveClassification(moves, i, initialFen), 'book', `ply ${i} (${moves[i].san})`);
  }
  // 4... h5 is outside our opening book and has no explicit classification metadata
  assert.equal(getMoveClassification(moves, 7, initialFen), undefined);

  const summary = summarizeClassifications(moves, initialFen);
  assert.equal(summary.book, 7);
  assert.equal(summary.blunder, 0);
});

test('explicit move.classification always takes precedence over opening book', () => {
  const res = importPgn('1. e4 e5');
  assert.equal(res.ok, true);
  if (!res.ok) return;

  const moves = res.state.moves.map((m, idx) =>
    idx === 0 ? { ...m, classification: 'brilliant' as const } : m,
  );
  assert.equal(getMoveClassification(moves, 0, res.state.initialFen), 'brilliant');
  assert.equal(getMoveClassification(moves, 1, res.state.initialFen), 'book');
});

test('getSquareBadgePosition resolves exact top-right corner for both orientations', () => {
  // White orientation: e4 is col=4, row=4 -> top-right corner = (62.5%, 50%)
  assert.deepEqual(getSquareBadgePosition('e4', 'white'), {
    leftPct: 62.5,
    topPct: 50,
  });
  // White orientation: h8 is col=7, row=0 -> top-right corner = (100%, 0%)
  assert.deepEqual(getSquareBadgePosition('h8', 'white'), {
    leftPct: 100,
    topPct: 0,
  });
  // Black orientation: e4 is col=3, row=3 -> top-right corner = (50%, 37.5%)
  assert.deepEqual(getSquareBadgePosition('e4', 'black'), {
    leftPct: 50,
    topPct: 37.5,
  });
});
