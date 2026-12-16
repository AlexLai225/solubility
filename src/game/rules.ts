import { SALTS_DATABASE, SaltEntry } from './saltsData';

export type GameMode = 'quick10' | 'exceptions' | 'endless';
export type SwipeDirection = 'left' | 'right';
export type LanguageMode = 'en' | 'zh';
export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export const MAX_LIVES = 3;
export const QUICK_DECK_SIZE = 10;
export const EXCEPTIONS_DECK_SIZE = 12;

export interface AnswerRecord {
  salt: SaltEntry;
  chosenDirection: SwipeDirection;
  chosenSoluble: boolean;
  correct: boolean;
  pointsEarned: number;
}

export interface GameState {
  phase: GamePhase;
  mode: GameMode;
  deck: SaltEntry[];
  currentIndex: number;
  lives: number;
  score: number;
  streak: number;
  maxStreak: number;
  history: AnswerRecord[];
  lastAnswer: AnswerRecord | null;
  victory: boolean;
}

export interface PersistedStats {
  bestScore: number;
  bestStreak: number;
  gamesPlayed: number;
}

/**
 * Swipe LEFT => Soluble (true)
 * Swipe RIGHT => Insoluble (false)
 */
export function directionToSoluble(direction: SwipeDirection): boolean {
  return direction === 'left';
}

/**
 * Deterministic-friendly shuffle using optional RNG function (defaults to Math.random).
 */
export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Builds a balanced deck for the selected HKDSE game mode.
 */
export function buildDeck(mode: GameMode, rng: () => number = Math.random): SaltEntry[] {
  if (mode === 'exceptions') {
    const exceptions = shuffleArray(
      SALTS_DATABASE.filter((s) => s.isException),
      rng
    );
    const regulars = shuffleArray(
      SALTS_DATABASE.filter((s) => !s.isException),
      rng
    );
    const combined = [...exceptions, ...regulars].slice(0, EXCEPTIONS_DECK_SIZE);
    return shuffleArray(combined, rng);
  }

  if (mode === 'quick10') {
    // Guarantee a mix of soluble, insoluble, and at least 4 HKDSE exceptions
    const exceptions = shuffleArray(
      SALTS_DATABASE.filter((s) => s.isException),
      rng
    ).slice(0, 4);
    const exceptionIds = new Set(exceptions.map((s) => s.id));
    const regularSoluble = shuffleArray(
      SALTS_DATABASE.filter((s) => !exceptionIds.has(s.id) && s.soluble),
      rng
    ).slice(0, 3);
    const regularInsoluble = shuffleArray(
      SALTS_DATABASE.filter((s) => !exceptionIds.has(s.id) && !s.soluble),
      rng
    ).slice(0, 3);
    return shuffleArray([...exceptions, ...regularSoluble, ...regularInsoluble], rng);
  }

  // Endless mode: full shuffled pool (will extend dynamically when exhausted)
  return shuffleArray(SALTS_DATABASE, rng);
}

export function createInitialGameState(
  mode: GameMode = 'quick10',
  phase: GamePhase = 'title',
  rng: () => number = Math.random
): GameState {
  return {
    phase,
    mode,
    deck: buildDeck(mode, rng),
    currentIndex: 0,
    lives: MAX_LIVES,
    score: 0,
    streak: 0,
    maxStreak: 0,
    history: [],
    lastAnswer: null,
    victory: false,
  };
}

export function startGame(mode: GameMode, rng: () => number = Math.random): GameState {
  return createInitialGameState(mode, 'playing', rng);
}

export function calculatePoints(nextStreak: number, isException: boolean): number {
  const base = 100;
  const exceptionBonus = isException ? 25 : 0;
  const streakBonus = Math.min(nextStreak - 1, 5) * 20;
  return base + exceptionBonus + streakBonus;
}

/**
 * Evaluates a player's swipe/button choice on the active card.
 * Keeps `lastAnswer` populated so instant feedback is displayed until `advanceCard` is called.
 */
export function submitAnswer(state: GameState, direction: SwipeDirection): GameState {
  if (state.phase !== 'playing' || state.lastAnswer !== null) {
    return state;
  }

  const currentSalt = state.deck[state.currentIndex];
  if (!currentSalt) {
    return state;
  }

  const chosenSoluble = directionToSoluble(direction);
  const correct = chosenSoluble === currentSalt.soluble;

  const nextStreak = correct ? state.streak + 1 : 0;
  const nextMaxStreak = Math.max(state.maxStreak, nextStreak);
  const pointsEarned = correct ? calculatePoints(nextStreak, currentSalt.isException) : 0;
  const nextLives = correct ? state.lives : Math.max(0, state.lives - 1);

  const record: AnswerRecord = {
    salt: currentSalt,
    chosenDirection: direction,
    chosenSoluble,
    correct,
    pointsEarned,
  };

  return {
    ...state,
    lives: nextLives,
    score: state.score + pointsEarned,
    streak: nextStreak,
    maxStreak: nextMaxStreak,
    history: [...state.history, record],
    lastAnswer: record,
  };
}

/**
 * Advances to the next card or transitions to gameover (victory or defeat) after feedback.
 */
export function advanceCard(state: GameState, rng: () => number = Math.random): GameState {
  if (state.phase !== 'playing' || state.lastAnswer === null) {
    return state;
  }

  // Out of lives -> Game Over (Defeat)
  if (state.lives <= 0) {
    return {
      ...state,
      phase: 'gameover',
      lastAnswer: null,
      victory: false,
    };
  }

  const nextIndex = state.currentIndex + 1;

  // Endless mode replenishes deck with freshly shuffled salts avoiding immediate duplicate
  if (state.mode === 'endless' && nextIndex >= state.deck.length) {
    const lastId = state.deck[state.deck.length - 1]?.id;
    let extra = shuffleArray(SALTS_DATABASE, rng);
    if (extra.length > 1 && extra[0].id === lastId) {
      [extra[0], extra[1]] = [extra[1], extra[0]];
    }
    return {
      ...state,
      deck: [...state.deck, ...extra],
      currentIndex: nextIndex,
      lastAnswer: null,
    };
  }

  // Standard finite deck completed with lives remaining -> Victory!
  if (nextIndex >= state.deck.length) {
    return {
      ...state,
      phase: 'gameover',
      lastAnswer: null,
      victory: true,
    };
  }

  return {
    ...state,
    currentIndex: nextIndex,
    lastAnswer: null,
  };
}

export function getAccuracyPercent(history: readonly AnswerRecord[]): number {
  if (history.length === 0) return 0;
  const correctCount = history.filter((r) => r.correct).length;
  return Math.round((correctCount / history.length) * 100);
}
