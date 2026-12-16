import { CheckCircle2, Home, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { AnswerRecord, getAccuracyPercent, LanguageMode, PersistedStats } from '../game/rules';
import { FormulaText } from './FormulaText';

interface EndScreenProps {
  victory: boolean;
  score: number;
  maxStreak: number;
  history: AnswerRecord[];
  stats: PersistedStats;
  language: LanguageMode;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export function EndScreen({
  victory,
  score,
  maxStreak,
  history,
  stats,
  language,
  onPlayAgain,
  onMainMenu,
}: EndScreenProps) {
  const isZh = language === 'zh';
  const accuracy = getAccuracyPercent(history);
  const correctCount = history.filter((r) => r.correct).length;

  const headline = victory
    ? isZh
      ? '挑戰完成！'
      : 'Round Clear!'
    : isZh
    ? '愛心歸零，再接再厲！'
    : 'Out of Hearts!';

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-3.5 py-5">
      <div className="w-full max-w-[440px] bg-[#fcfbf7] rounded-[30px] shadow-[0_22px_50px_rgba(10,50,86,0.34)] px-5 pt-6 pb-5 flex flex-col max-h-[92vh]">
        {/* Header Summary */}
        <div className="text-center shrink-0">
          <div
            className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${
              victory ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'
            }`}
          >
            {victory ? <Trophy className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
          </div>

          <h1 className="mt-2.5 font-display font-black text-2xl text-[#1e2430]">
            {headline}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
            {correctCount}/{history.length} {isZh ? '題答對' : 'correct'} ·{' '}
            {isZh ? '歷史最佳' : 'Best'}: {stats.bestScore} pts
          </p>
        </div>

        {/* 3 Stat Tiles */}
        <div className="grid grid-cols-3 gap-2 mt-4 shrink-0">
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-2.5 text-center">
            <div className="text-[11px] font-bold text-sky-700">
              {isZh ? '總分' : 'SCORE'}
            </div>
            <div className="font-display font-black text-xl text-slate-900 tabular-nums mt-0.5">
              {score}
            </div>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-2.5 text-center">
            <div className="text-[11px] font-bold text-emerald-700">
              {isZh ? '準確率' : 'ACCURACY'}
            </div>
            <div className="font-display font-black text-xl text-slate-900 tabular-nums mt-0.5">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-2.5 text-center">
            <div className="text-[11px] font-bold text-amber-700">
              {isZh ? '最高連勝' : 'STREAK'}
            </div>
            <div className="font-display font-black text-xl text-slate-900 tabular-nums mt-0.5">
              {maxStreak}x
            </div>
          </div>
        </div>

        {/* Salt Review List */}
        <div className="mt-4 flex-1 min-h-0 flex flex-col">
          <h2 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500 mb-2 shrink-0">
            {isZh ? '答題回顧' : 'Salt Review'}
          </h2>
          <div className="overflow-y-auto space-y-2 pr-1 flex-1">
            {history.map((item, idx) => (
              <div
                key={`${item.salt.id}-${idx}`}
                className={`rounded-2xl border p-3 text-left ${
                  item.correct
                    ? 'bg-white border-slate-200'
                    : 'bg-rose-50/70 border-rose-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {item.correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span className="font-mono-chem font-bold text-sm text-[#0369a1]">
                      <FormulaText formula={item.salt.formula} />
                    </span>
                    <span className="font-display font-bold text-xs sm:text-sm text-slate-800 truncate">
                      {isZh ? item.salt.nameZh : item.salt.nameEn}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-extrabold ${
                      item.salt.soluble ? 'text-sky-700' : 'text-rose-700'
                    }`}
                  >
                    {item.salt.soluble
                      ? isZh
                        ? '可溶'
                        : 'Soluble'
                      : isZh
                      ? '不溶'
                      : 'Insoluble'}
                  </span>
                </div>
                {!item.correct && (
                  <p className="text-xs text-slate-600 mt-1.5 leading-snug">
                    {isZh ? item.salt.ruleZh : item.salt.ruleEn}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 mt-4 shrink-0">
          <button
            type="button"
            onClick={onMainMenu}
            className="min-h-[48px] rounded-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-display font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{isZh ? '主畫面' : 'Menu'}</span>
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="min-h-[48px] rounded-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-display font-black text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isZh ? '再玩一次' : 'Play Again'}</span>
          </button>
        </div>
      </div>
    </main>
  );
}
