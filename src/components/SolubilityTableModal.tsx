import { X } from 'lucide-react';
import { LanguageMode } from '../game/rules';
import { HKDSE_SOLUBILITY_TABLE } from '../game/saltsData';

interface SolubilityTableModalProps {
  open: boolean;
  language: LanguageMode;
  onClose: () => void;
}

export function SolubilityTableModal({
  open,
  language,
  onClose,
}: SolubilityTableModalProps) {
  if (!open) return null;

  const isZh = language === 'zh';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="solubility-table-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl max-h-[86vh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 mb-1 shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 shrink-0">
          <div>
            <h2
              id="solubility-table-title"
              className="font-display font-extrabold text-lg sm:text-xl text-slate-900"
            >
              {isZh ? 'HKDSE 鹽的溶解度總表' : 'HKDSE Salt Solubility Table'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isZh
                ? '向左滑為「可溶於水」，向右滑為「不溶於水」'
                : 'Swipe left = Soluble · Swipe right = Insoluble'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close solubility table"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Rules List */}
        <div className="overflow-y-auto px-4 sm:px-5 py-4 space-y-2.5">
          {HKDSE_SOLUBILITY_TABLE.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                    {isZh ? row.saltGroupZh : row.saltGroupEn}
                  </div>
                </div>
                <span
                  className={`shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-lg ${
                    row.soluble
                      ? 'bg-sky-100 text-sky-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {row.soluble
                    ? isZh
                      ? '可溶於水'
                      : 'Soluble'
                    : isZh
                    ? '不溶於水'
                    : 'Insoluble'}
                </span>
              </div>

              <div className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                <p>{isZh ? row.exceptionsZh : row.exceptionsEn}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Close CTA */}
        <div className="px-5 py-3 border-t border-slate-200 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-full bg-[#1d222b] hover:bg-slate-900 text-white font-display font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            {isZh ? '返回' : 'Back to Game'}
          </button>
        </div>
      </div>
    </div>
  );
}
