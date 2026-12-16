import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { EndScreen } from './components/EndScreen';
import { GameHud } from './components/GameHud';
import { PauseModal } from './components/PauseModal';
import { SolubilityTableModal } from './components/SolubilityTableModal';
import { SwipeCard } from './components/SwipeCard';
import { TitleScreen } from './components/TitleScreen';
import {
  advanceCard,
  createInitialGameState,
  GameMode,
  GameState,
  LanguageMode,
  PersistedStats,
  startGame,
  submitAnswer,
  SwipeDirection,
} from './game/rules';
import { soundFx } from './utils/sound';

const STATS_STORAGE_KEY = 'hkdse_salt_swipe_stats_v1';
const LANG_STORAGE_KEY = 'hkdse_salt_swipe_lang_v1';

function loadStats(): PersistedStats {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedStats>;
      return {
        bestScore: Number(parsed.bestScore) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        gamesPlayed: Number(parsed.gamesPlayed) || 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { bestScore: 0, bestStreak: 0, gamesPlayed: 0 };
}

function loadLanguage(): LanguageMode {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw === 'en' || raw === 'zh') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'en';
}

function hasAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const [selectedMode, setSelectedMode] = useState<GameMode>('quick10');
  const [language, setLanguage] = useState<LanguageMode>(() => loadLanguage());
  const [stats, setStats] = useState<PersistedStats>(() => loadStats());
  const [muted, setMuted] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);

  const [game, setGame] = useState<GameState>(() =>
    hasAutostartParam()
      ? startGame('quick10')
      : createInitialGameState('quick10', 'title')
  );

  // Sync document.body.dataset.state to current phase
  useEffect(() => {
    document.body.dataset.state = game.phase;
  }, [game.phase]);

  const handleSelectLanguage = useCallback((lang: LanguageMode) => {
    setLanguage(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFx.setMuted(next);
      return next;
    });
  }, []);

  const persistGameResult = useCallback((finalState: GameState) => {
    setStats((prev) => {
      const updated: PersistedStats = {
        bestScore: Math.max(prev.bestScore, finalState.score),
        bestStreak: Math.max(prev.bestStreak, finalState.maxStreak),
        gamesPlayed: prev.gamesPlayed + 1,
      };
      try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const handleStart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGame(startGame(selectedMode));
  }, [selectedMode]);

  const handlePlayAgain = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGame((prev) => startGame(prev.mode));
  }, []);

  const handleMainMenu = useCallback(() => {
    setTableOpen(false);
    setGame((prev) => createInitialGameState(prev.mode, 'title'));
  }, []);

  const handleChoose = useCallback(
    (direction: SwipeDirection) => {
      setGame((prev) => {
        const next = submitAnswer(prev, direction);
        if (next.lastAnswer && next !== prev) {
          if (next.lastAnswer.correct) {
            soundFx.playCorrect(next.streak);
          } else {
            soundFx.playWrong();
          }
        }
        return next;
      });
    },
    []
  );

  const handleNext = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGame((prev) => {
      const next = advanceCard(prev);
      if (next.phase === 'gameover' && prev.phase !== 'gameover') {
        if (next.victory) {
          soundFx.playVictory();
        }
        persistGameResult(next);
      }
      return next;
    });
  }, [persistGameResult]);

  // Keyboard shortcuts for desktop & accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (tableOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setTableOpen(false);
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
        return;
      }

      if (game.phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (game.phase === 'paused') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setGame((prev) => ({ ...prev, phase: 'playing' }));
        }
        return;
      }

      if (game.phase === 'playing') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setGame((prev) => ({ ...prev, phase: 'paused' }));
          return;
        }

        if (game.lastAnswer === null) {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            e.preventDefault();
            handleChoose('left');
          } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            e.preventDefault();
            handleChoose('right');
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game.phase, game.lastAnswer, tableOpen, handleChoose, handleNext, handleStart, handleToggleMute]);

  const currentSalt = game.deck[game.currentIndex];
  const isFinalStep =
    game.lives <= 0 ||
    (game.mode !== 'endless' && game.currentIndex + 1 >= game.deck.length);

  return (
    <div className="min-h-screen w-full sunburst-bg overflow-x-hidden flex flex-col">
      {game.phase === 'title' && (
        <TitleScreen
          selectedMode={selectedMode}
          language={language}
          stats={stats}
          muted={muted}
          onSelectMode={setSelectedMode}
          onSelectLanguage={handleSelectLanguage}
          onStart={handleStart}
          onOpenTable={() => setTableOpen(true)}
          onToggleMute={handleToggleMute}
        />
      )}

      {(game.phase === 'playing' || game.phase === 'paused') && currentSalt && (
        <div className="min-h-screen w-full flex flex-col justify-between pb-4">
          <GameHud
            mode={game.mode}
            language={language}
            currentIndex={game.currentIndex}
            totalCards={game.deck.length}
            lives={game.lives}
            score={game.score}
            streak={game.streak}
            history={game.history}
            muted={muted}
            onToggleMute={handleToggleMute}
            onPause={() => setGame((prev) => ({ ...prev, phase: 'paused' }))}
            onOpenTable={() => setTableOpen(true)}
          />

          <main className="flex-1 flex items-center justify-center w-full max-w-5xl mx-auto px-2 py-2">
            {/* Desktop left directional signifier */}
            <div className="hidden lg:flex flex-col items-center justify-center w-44 text-white/90 select-none">
              <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                <ArrowLeft className="w-7 h-7" />
              </div>
              <span className="mt-2 font-display font-extrabold text-base">
                {language === 'zh' ? '向左：可溶' : 'Left: Soluble'}
              </span>
              <span className="text-xs text-white/80 mt-0.5">Key: ← or A</span>
            </div>

            <SwipeCard
              salt={currentSalt}
              language={language}
              lastAnswer={game.lastAnswer}
              isFinalStep={isFinalStep}
              onChoose={handleChoose}
              onNext={handleNext}
            />

            {/* Desktop right directional signifier */}
            <div className="hidden lg:flex flex-col items-center justify-center w-44 text-white/90 select-none">
              <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                <ArrowRight className="w-7 h-7" />
              </div>
              <span className="mt-2 font-display font-extrabold text-base">
                {language === 'zh' ? '向右：不溶' : 'Right: Insoluble'}
              </span>
              <span className="text-xs text-white/80 mt-0.5">Key: → or D</span>
            </div>
          </main>
        </div>
      )}

      {game.phase === 'gameover' && (
        <EndScreen
          victory={game.victory}
          score={game.score}
          maxStreak={game.maxStreak}
          history={game.history}
          stats={stats}
          language={language}
          onPlayAgain={handlePlayAgain}
          onMainMenu={handleMainMenu}
        />
      )}

      <PauseModal
        open={game.phase === 'paused' && !tableOpen}
        language={language}
        onResume={() => setGame((prev) => ({ ...prev, phase: 'playing' }))}
        onRestart={handlePlayAgain}
        onOpenTable={() => setTableOpen(true)}
        onMainMenu={handleMainMenu}
      />

      <SolubilityTableModal
        open={tableOpen}
        language={language}
        onClose={() => setTableOpen(false)}
      />
    </div>
  );
}
