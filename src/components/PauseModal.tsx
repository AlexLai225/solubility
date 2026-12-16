import { BookOpen, Home, Play, RotateCcw } from 'lucide-react';
import { LanguageMode } from '../game/rules';

interface PauseModalProps {
  open: boolean;
  language: LanguageMode;
  onResume: () => void;
  onRestart: () => void;
  onOpenTable: () => void;
  onMainMenu: () => void;
}

export function PauseModal({
  open,
  language,
  onResume,
  onRestart,
  onOpenTable,
  onMainMenu,
}: PauseModalProps) {
  if (!open) return null;

  const isZhOnly = language === 'zh';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-[340px] bg-[#fcfbf7] rounded-[28px] shadow-2xl p-6 text-center">
        <h2
          id="pause-modal-title"
          className="font-display font-black text-2xl text-[#1e2430]"
        >
          {isZhOnly ? '遊戲暫停' : 'Game Paused'}
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          {isZhOnly ? '隨時查看溶解度表或繼續挑戰' : 'Review the HKDSE rules or jump back in'}
        </p>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[48px] rounded-full bg-[#0ea5e9] hover:bg-[#0284c7] text-white font-display font-extrabold text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isZhOnly ? '繼續遊戲' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenTable}
            className="w-full min-h-[46px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#0284c7]" />
            <span>{isZhOnly ? '查看溶解度表' : 'Solubility Table'}</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full min-h-[46px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isZhOnly ? '重新開始' : 'Restart Round'}</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="w-full min-h-[46px] rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{isZhOnly ? '返回主畫面' : 'Main Menu'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
