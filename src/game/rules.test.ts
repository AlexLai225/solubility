import test from 'node:test';
import assert from 'node:assert/strict';
import { SALTS_DATABASE, tokenizeFormula } from './saltsData';
import {
  advanceCard,
  buildDeck,
  calculatePoints,
  directionToSoluble,
  getAccuracyPercent,
  MAX_LIVES,
  QUICK_DECK_SIZE,
  EXCEPTIONS_DECK_SIZE,
  startGame,
  submitAnswer,
} from './rules';

function seededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

test('swipe direction maps left to soluble and right to insoluble', () => {
  assert.equal(directionToSoluble('left'), true);
  assert.equal(directionToSoluble('right'), false);
});

test('HKDSE salt database accurately enforces all syllabus rules and exceptions', () => {
  const byFormula = new Map(SALTS_DATABASE.map((s) => [s.formula, s]));

  // Alkali metal & ammonium salts: always soluble
  assert.equal(byFormula.get('NaCl')?.soluble, true);
  assert.equal(byFormula.get('NH4Cl')?.soluble, true);
  assert.equal(byFormula.get('Na2CO3')?.soluble, true);
  assert.equal(byFormula.get('(NH4)2CO3')?.soluble, true);
  assert.equal(byFormula.get('NaOH')?.soluble, true);

  // Nitrates & Hydrogencarbonates: always soluble
  assert.equal(byFormula.get('AgNO3')?.soluble, true);
  assert.equal(byFormula.get('Pb(NO3)2')?.soluble, true);
  assert.equal(byFormula.get('Ca(HCO3)2')?.soluble, true);

  // Halide exceptions: AgCl, AgBr, AgI, PbCl2, PbBr2, PbI2 are insoluble
  for (const f of ['AgCl', 'AgBr', 'AgI', 'PbCl2', 'PbBr2', 'PbI2']) {
    assert.equal(byFormula.get(f)?.soluble, false, `${f} must be insoluble`);
    assert.equal(byFormula.get(f)?.isException, true, `${f} must be flagged as exception`);
  }
  assert.equal(byFormula.get('MgCl2')?.soluble, true);
  assert.equal(byFormula.get('BaCl2')?.soluble, true);

  // Sulphate exceptions: PbSO4, BaSO4, CaSO4 are insoluble
  for (const f of ['PbSO4', 'BaSO4', 'CaSO4']) {
    assert.equal(byFormula.get(f)?.soluble, false, `${f} must be insoluble`);
    assert.equal(byFormula.get(f)?.isException, true, `${f} must be flagged as exception`);
  }
  assert.equal(byFormula.get('CuSO4')?.soluble, true);

  // Carbonates: insoluble except Na2CO3, K2CO3, (NH4)2CO3
  assert.equal(byFormula.get('CaCO3')?.soluble, false);
  assert.equal(byFormula.get('CuCO3')?.soluble, false);
  assert.equal(byFormula.get('K2CO3')?.soluble, true);

  // Hydroxides: insoluble except NaOH, KOH, Ba(OH)2
  assert.equal(byFormula.get('Cu(OH)2')?.soluble, false);
  assert.equal(byFormula.get('Fe(OH)3')?.soluble, false);
  assert.equal(byFormula.get('Ba(OH)2')?.soluble, true);
});

test('tokenizeFormula splits chemical subscripts cleanly', () => {
  assert.deepEqual(tokenizeFormula('Ca(HCO3)2'), [
    { text: 'Ca(HCO', isSubscript: false },
    { text: '3', isSubscript: true },
    { text: ')', isSubscript: false },
    { text: '2', isSubscript: true },
  ]);
  assert.deepEqual(tokenizeFormula('NaCl'), [{ text: 'NaCl', isSubscript: false }]);
});

test('buildDeck builds expected sizes and unique cards for finite modes', () => {
  const quick = buildDeck('quick10', seededRng(1));
  assert.equal(quick.length, QUICK_DECK_SIZE);
  assert.equal(new Set(quick.map((s) => s.id)).size, QUICK_DECK_SIZE);

  const exceptions = buildDeck('exceptions', seededRng(2));
  assert.equal(exceptions.length, EXCEPTIONS_DECK_SIZE);
  assert.equal(new Set(exceptions.map((s) => s.id)).size, EXCEPTIONS_DECK_SIZE);
  assert.ok(exceptions.filter((s) => s.isException).length >= 10);
});

test('submitAnswer and advanceCard handle streaks, lives, victory, and defeat', () => {
  let state = startGame('quick10', seededRng(7));
  assert.equal(state.phase, 'playing');
  assert.equal(state.lives, MAX_LIVES);

  // Answer first card correctly
  const firstCard = state.deck[0];
  const rightDir = firstCard.soluble ? 'left' : 'right';
  state = submitAnswer(state, rightDir);
  assert.equal(state.lastAnswer?.correct, true);
  assert.equal(state.streak, 1);
  assert.equal(state.score, calculatePoints(1, firstCard.isException));
  assert.equal(state.lives, MAX_LIVES);

  // Duplicate submit while feedback is visible should be ignored
  const afterDup = submitAnswer(state, rightDir);
  assert.equal(afterDup.history.length, 1);

  // Advance to second card
  state = advanceCard(state, seededRng(7));
  assert.equal(state.currentIndex, 1);
  assert.equal(state.lastAnswer, null);

  // Answer 3 times incorrectly -> game over defeat
  for (let i = 0; i < MAX_LIVES; i += 1) {
    const card = state.deck[state.currentIndex];
    const wrongDir = card.soluble ? 'right' : 'left';
    state = submitAnswer(state, wrongDir);
    assert.equal(state.lastAnswer?.correct, false);
    assert.equal(state.streak, 0);
    state = advanceCard(state, seededRng(7));
  }

  assert.equal(state.lives, 0);
  assert.equal(state.phase, 'gameover');
  assert.equal(state.victory, false);
  assert.equal(getAccuracyPercent(state.history), 25); // 1 out of 4
});

test('completing all cards with lives left triggers victory', () => {
  let state = startGame('quick10', seededRng(99));
  for (let i = 0; i < QUICK_DECK_SIZE; i += 1) {
    const card = state.deck[state.currentIndex];
    state = submitAnswer(state, card.soluble ? 'left' : 'right');
    state = advanceCard(state, seededRng(99));
  }
  assert.equal(state.phase, 'gameover');
  assert.equal(state.victory, true);
  assert.equal(state.maxStreak, QUICK_DECK_SIZE);
  assert.equal(getAccuracyPercent(state.history), 100);
});

test('endless mode extends deck smoothly past initial pool length', () => {
  let state = startGame('endless', seededRng(11));
  const initialLen = state.deck.length;
  for (let i = 0; i < initialLen + 2; i += 1) {
    const card = state.deck[state.currentIndex];
    state = submitAnswer(state, card.soluble ? 'left' : 'right');
    state = advanceCard(state, seededRng(11));
  }
  assert.equal(state.phase, 'playing');
  assert.ok(state.deck.length > initialLen);
  assert.equal(state.currentIndex, initialLen + 2);
});
