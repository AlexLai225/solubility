import { Heart, Pause, BookOpen, Volume2, VolumeX } from 'lucide-react';
import { AnswerRecord, GameMode, LanguageMode, MAX_LIVES } from '../game/rules';

interface GameHudProps {
  mode: GameMode;
  language: LanguageMode;
  currentIndex: number;
  totalCards: number;
  lives: number;
  score: number;
  streak: number;
  history: AnswerRecord[];
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenTable: () => void;
}

export function GameHud({
  mode,
  language,
  currentIndex,
  totalCards,
  lives,
  score,
  streak,
  history,
  muted,
  onToggleMute,
  onPause,
  onOpenTable,
}: GameHudProps) {
  const isZh = language === 'zh';

  const modeLabel =
    mode === 'exceptions'
      ? isZh
        ? '例外特訓'
        : 'Exceptions Drill'
      : mode === 'endless'
      ? isZh
        ? '無盡挑戰'
        : 'Endless Mode'
      : isZh
      ? '溶解度一問一答'
      : 'Salt Solubility';

  const badgeText = isZh ? 'HKDSE 化學' : 'HKDSE Chem';
  const progressSlots = mode === 'endless' ? 10 : totalCards;
  const activeSlot = mode === 'endless' ? currentIndex % 10 : currentIndex;

  return (
    <header className="w-full max-w-5xl mx-auto px-3 pt-2.5 sm:pt-3.5 select-none">
      {/* Top header row: Back to Home on top-left, Mute & Pause on top-right */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <a
          href="https://alexlai225.github.io/chemistryalexlai/"
          className="min-h-[44px] px-3.5 rounded-xl bg-white/95 hover:bg-white text-[#1e2430] font-display font-bold text-xs sm:text-sm flex items-center shadow-sm transition-colors whitespace-nowrap shrink-0"
        >
          <span>{isZh ? '← 返回主頁' : '← Back to Home'}</span>
        </a>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenTable}
            className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#1e2430] text-xs font-bold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-[#0284c7]" />
            <span>{isZh ? '溶解度表' : 'Solubility Table'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#1d222b]/85 hover:bg-[#1d222b] text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#1d222b]/85 hover:bg-[#1d222b] text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="relative max-w-md mx-auto bg-[#1d222b] text-white rounded-2xl px-3.5 pt-3 pb-2.5 shadow-[0_10px_25px_rgba(12,42,74,0.32)] border border-white/10">
        {/* Top-left accent tag inspired by reference */}
        <div className="absolute -top-2.5 left-3.5 bg-[#ef4444] text-white text-[11px] font-extrabold tracking-wide px-2.5 py-0.5 rounded-full shadow-sm">
          {badgeText}
        </div>

        {/* Main HUD row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          {/* Left: Beaker mark + title + score */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-lg bg-[#f8fafc] flex items-center justify-center shrink-0 shadow-inner"
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path
                  d="M9 3h6M10 3v5l-4.5 8.5A2 2 0 0 0 7.2 19h9.6a2 2 0 0 0 1.7-2.5L14 8V3"
                  fill="none"
                  stroke="#1e2430"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.8 14h8.4l1.2 2.4a1 1 0 0 1-.9 1.6H7.5a1 1 0 0 1-.9-1.6Z"
                  fill="#0ea5e9"
                />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base leading-tight truncate text-white">
                {modeLabel}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300 tabular-nums mt-0.5">
                <span className="font-semibold text-sky-300">{score} pts</span>
                {streak > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-amber-300">{streak}x streak</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right: Hearts + Question counter + Compact utility icons */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex items-center gap-1"
              aria-label={`Lives remaining: ${lives} of ${MAX_LIVES}`}
            >
              {Array.from({ length: MAX_LIVES }).map((_, idx) => {
                const filled = idx < lives;
                return (
                  <Heart
                    key={idx}
                    className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200 ${
                      filled
                        ? 'fill-[#ef4444] text-[#ef4444] scale-100'
                        : 'fill-slate-700 text-slate-600 scale-90'
                    }`}
                  />
                );
              })}
            </div>

            <div className="font-display font-extrabold tabular-nums leading-none text-right">
              <span className="text-xl sm:text-2xl text-[#facc15]">
                {currentIndex + 1}
              </span>
              {mode !== 'endless' && (
                <span className="text-xs text-slate-400 ml-0.5">/{totalCards}</span>
              )}
            </div>
          </div>
        </div>

        {/* Segmented Progress Bar matching reference */}
        <div
          className="grid gap-1 mt-2.5"
          style={{ gridTemplateColumns: `repeat(${progressSlots}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {Array.from({ length: progressSlots }).map((_, idx) => {
            const recordIndex =
              mode === 'endless'
                ? Math.floor(currentIndex / 10) * 10 + idx
                : idx;
            const record = history[recordIndex];
            let barClass = 'bg-slate-700';
            if (record) {
              barClass = record.correct ? 'bg-[#38bdf8]' : 'bg-[#f43f5e]';
            } else if (idx === activeSlot) {
              barClass = 'bg-[#fde047]';
            }
            return (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-colors duration-200 ${barClass}`}
              />
            );
          })}
        </div>
      </div>
    </header>
  );
}
