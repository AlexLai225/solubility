import { BookOpen, Flame, Infinity as InfinityIcon, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GameMode, LanguageMode, PersistedStats } from '../game/rules';

interface TitleScreenProps {
  selectedMode: GameMode;
  language: LanguageMode;
  stats: PersistedStats;
  muted: boolean;
  onSelectMode: (mode: GameMode) => void;
  onSelectLanguage: (lang: LanguageMode) => void;
  onStart: () => void;
  onOpenTable: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  selectedMode,
  language,
  stats,
  muted,
  onSelectMode,
  onSelectLanguage,
  onStart,
  onOpenTable,
  onToggleMute,
}: TitleScreenProps) {
  const isZh = language === 'zh';

  const modes: Array<{
    id: GameMode;
    titleEn: string;
    titleZh: string;
    descEn: string;
    descZh: string;
    icon: typeof Sparkles;
  }> = [
    {
      id: 'quick10',
      titleEn: 'Quick 10',
      titleZh: '快速 10 題',
      descEn: 'Balanced mix + 4 exceptions',
      descZh: '均衡題組 + 4 題必考例外',
      icon: Sparkles,
    },
    {
      id: 'exceptions',
      titleEn: 'Exceptions Drill',
      titleZh: '例外特訓',
      descEn: 'AgCl, PbSO₄, Ba(OH)₂ & traps',
      descZh: '專攻 AgCl、PbSO₄ 等常見陷阱',
      icon: Flame,
    },
    {
      id: 'endless',
      titleEn: 'Endless Survival',
      titleZh: '無盡生存',
      descEn: '3 hearts · how far can you go?',
      descZh: '3 顆心 · 挑戰最高連勝',
      icon: InfinityIcon,
    },
  ];

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center px-4 pt-16 pb-6 relative">
      {/* Top header corners */}
      <div className="fixed top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
        <a
          href="https://alexlai225.github.io/chemistryalexlai/"
          className="pointer-events-auto min-h-[44px] px-3.5 rounded-xl bg-white/95 hover:bg-white text-[#1e2430] font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md transition-colors whitespace-nowrap shrink-0"
        >
          <span>{isZh ? '← 返回主頁' : '← Back to Home'}</span>
        </a>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="pointer-events-auto min-h-[44px] min-w-[44px] rounded-xl bg-[#1d222b]/85 hover:bg-[#1d222b] text-white flex items-center justify-center shadow-md cursor-pointer transition-colors shrink-0"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Title Card */}
      <div className="w-full max-w-[420px] bg-[#fcfbf7] rounded-[32px] shadow-[0_22px_50px_rgba(10,50,86,0.32)] px-5 sm:px-7 pt-6 pb-6 text-center">
        {/* Bespoke Chemistry Emblem SVG */}
        <div className="mx-auto w-20 h-20 rounded-2xl bg-sky-100 flex items-center justify-center shadow-inner">
          <svg viewBox="0 0 80 80" className="w-16 h-16" aria-hidden="true">
            <g transform="rotate(-10 34 42)">
              <rect x="24" y="16" width="18" height="44" rx="9" fill="#ffffff" stroke="#1e2430" strokeWidth="3" />
              <path d="M25.5 36 L40.5 36 L40.5 51 A7.5 7.5 0 0 1 25.5 51 Z" fill="#38bdf8" />
              <rect x="21" y="13" width="24" height="5" rx="2.5" fill="#1e2430" />
            </g>
            <g transform="rotate(12 48 44)">
              <rect x="40" y="18" width="18" height="44" rx="9" fill="#ffffff" stroke="#1e2430" strokeWidth="3" />
              <path d="M41.5 38 L56.5 38 L56.5 53 A7.5 7.5 0 0 1 41.5 53 Z" fill="#fecdd3" />
              <path d="M41.5 53 Q49 50 56.5 53 L56.5 58 A7.5 7.5 0 0 1 41.5 58 Z" fill="#fde047" stroke="#475569" strokeWidth="1" />
              <rect x="37" y="15" width="24" height="5" rx="2.5" fill="#1e2430" />
            </g>
          </svg>
        </div>

        {/* Title Lockup */}
        <h1 className="mt-3 font-display font-black text-2xl sm:text-3xl text-[#1e2430] tracking-tight text-balance">
          {isZh ? 'HKDSE 鹽的溶解度挑戰' : 'HKDSE Salt Solubility Swipe'}
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600 text-balance">
          {isZh
            ? '向左滑「可溶於水」，向右滑「不溶於水」'
            : 'Swipe left: Soluble · Swipe right: Insoluble'}
        </p>

        {/* Language Segmented Selector */}
        <div
          className="mt-4 grid grid-cols-2 gap-1 p-1 bg-slate-200/80 rounded-xl"
          role="group"
          aria-label="Display language"
        >
          {(
            [
              { id: 'en', label: 'English' },
              { id: 'zh', label: '繁體中文' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectLanguage(item.id)}
              className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                language === item.id
                  ? 'bg-white text-[#1e2430] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Mode Selector */}
        <div className="mt-4 space-y-2 text-left">
          {modes.map((m) => {
            const Icon = m.icon;
            const active = selectedMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMode(m.id)}
                className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#0284c7] bg-sky-50 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? 'bg-[#0284c7] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display font-extrabold text-sm text-[#1e2430]">
                    {isZh ? m.titleZh : m.titleEn}
                  </div>
                  <div className="text-xs text-slate-600 truncate">
                    {isZh ? m.descZh : m.descEn}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Personal Best Inline Metadata (no pills!) */}
        {stats.gamesPlayed > 0 && (
          <div className="mt-3.5 flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 tabular-nums">
            <span>
              {isZh ? '最高分' : 'Best Score'}:{' '}
              <strong className="text-slate-800">{stats.bestScore}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isZh ? '最高連勝' : 'Best Streak'}:{' '}
              <strong className="text-slate-800">{stats.bestStreak}x</strong>
            </span>
          </div>
        )}

        {/* Primary CTA + Secondary Reference Table CTA */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="w-full min-h-[54px] rounded-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-display font-black text-lg flex items-center justify-center gap-2 shadow-[0_6px_0_#0369a1] active:translate-y-0.5 active:shadow-[0_3px_0_#0369a1] transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isZh ? '開始遊戲' : 'Start Game'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTable}
            className="w-full min-h-[46px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#0284c7]" />
            <span>{isZh ? '查看 HKDSE 溶解度表' : 'HKDSE Solubility Table'}</span>
          </button>
        </div>
      </div>

      {/* Bottom flat control hint */}
      <p className="mt-4 text-xs font-semibold text-white/95 text-center">
        {isZh
          ? '按 Enter / Space 快速開始 · 支援手機觸控滑動與鍵盤方向鍵'
          : 'Press Enter or Space to start · Touch swipe & arrow keys supported'}
      </p>
    </main>
  );
}
