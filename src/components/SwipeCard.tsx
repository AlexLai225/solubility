import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { AnswerRecord, LanguageMode, SwipeDirection } from '../game/rules';
import { SaltEntry } from '../game/saltsData';
import { FormulaText } from './FormulaText';
import { TestTubeGraphic } from './TestTubeGraphic';

interface SwipeCardProps {
  salt: SaltEntry;
  language: LanguageMode;
  lastAnswer: AnswerRecord | null;
  isFinalStep: boolean;
  onChoose: (direction: SwipeDirection) => void;
  onNext: () => void;
}

const SWIPE_THRESHOLD_PX = 82;

export function SwipeCard({
  salt,
  language,
  lastAnswer,
  isFinalStep,
  onChoose,
  onNext,
}: SwipeCardProps) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  const isAnswered = lastAnswer !== null;
  const isZh = language === 'zh';

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore drags starting directly on interactive buttons so taps remain crisp
    if ((e.target as HTMLElement).closest('button')) return;

    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !pointerStartRef.current) return;
    if (e.pointerId !== pointerStartRef.current.pointerId) return;
    const dx = e.clientX - pointerStartRef.current.x;
    setDragX(Math.max(-180, Math.min(180, dx)));
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !pointerStartRef.current) return;
    if (e.pointerId !== pointerStartRef.current.pointerId) return;

    const dx = e.clientX - pointerStartRef.current.x;
    pointerStartRef.current = null;
    setIsDragging(false);
    setDragX(0);

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      if (isAnswered) {
        onNext();
      } else if (dx <= -SWIPE_THRESHOLD_PX) {
        onChoose('left');
      } else {
        onChoose('right');
      }
    }
  };

  const dragIntent: SwipeDirection | null =
    dragX < -24 ? 'left' : dragX > 24 ? 'right' : null;
  const dragStrength = Math.min(1, Math.abs(dragX) / SWIPE_THRESHOLD_PX);

  const tubeState = !isAnswered
    ? 'idle'
    : salt.soluble
    ? 'soluble'
    : 'insoluble';

  const promptText = isZh
    ? '溶於水？不溶於水？'
    : 'Soluble in water or insoluble?';

  const solubleLabel = isZh ? '可溶' : 'Soluble';
  const insolubleLabel = isZh ? '不溶' : 'Insoluble';

  const stampText = lastAnswer?.correct
    ? isZh
      ? '答對！'
      : 'CORRECT!'
    : isZh
    ? '答錯！'
    : 'WRONG!';

  const ruleText = isZh ? salt.ruleZh : salt.ruleEn;

  const rotationDeg = dragX * 0.055;

  return (
    <div className="w-full max-w-[370px] sm:max-w-[400px] mx-auto px-3 flex flex-col items-center">
      {/* Main Swipeable Card */}
      <div
        key={salt.id}
        data-testid="swipe-card"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{
          transform: `translate3d(${dragX}px, 0, 0) rotate(${rotationDeg}deg)`,
          transition: isDragging
            ? 'none'
            : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          touchAction: 'none',
        }}
        className={`relative w-full bg-[#fcfbf7] rounded-[28px] shadow-[0_18px_40px_rgba(10,50,86,0.28)] px-4 sm:px-5 pt-4 pb-5 select-none animate-card-enter cursor-grab active:cursor-grabbing ${
          lastAnswer && !lastAnswer.correct ? 'animate-card-shake' : ''
        }`}
      >
        {/* Live Drag Preview Badges */}
        {dragIntent === 'left' && !isAnswered && (
          <div
            style={{ opacity: Math.max(0.35, dragStrength) }}
            className="absolute top-14 left-5 z-20 pointer-events-none border-4 border-[#0284c7] bg-sky-50/95 text-[#0369a1] font-display font-black text-base px-3 py-1 rounded-xl -rotate-12 shadow-md"
          >
            ← {solubleLabel}
          </div>
        )}
        {dragIntent === 'right' && !isAnswered && (
          <div
            style={{ opacity: Math.max(0.35, dragStrength) }}
            className="absolute top-14 right-5 z-20 pointer-events-none border-4 border-[#e11d48] bg-rose-50/95 text-[#be123c] font-display font-black text-base px-3 py-1 rounded-xl rotate-12 shadow-md"
          >
            {insolubleLabel} →
          </div>
        )}
        {dragIntent === 'left' && isAnswered && (
          <div
            style={{ opacity: Math.max(0.35, dragStrength) }}
            className="absolute top-14 left-5 z-20 pointer-events-none border-4 border-[#1d222b] bg-slate-900/95 text-white font-display font-black text-base px-3 py-1 rounded-xl -rotate-12 shadow-md"
          >
            ← {isFinalStep ? (isZh ? '查看成績' : 'Results') : isZh ? '下一題' : 'Next'}
          </div>
        )}
        {dragIntent === 'right' && isAnswered && (
          <div
            style={{ opacity: Math.max(0.35, dragStrength) }}
            className="absolute top-14 right-5 z-20 pointer-events-none border-4 border-[#1d222b] bg-slate-900/95 text-white font-display font-black text-base px-3 py-1 rounded-xl rotate-12 shadow-md"
          >
            {isFinalStep ? (isZh ? '查看成績' : 'Results') : isZh ? '下一題' : 'Next'} →
          </div>
        )}

        {/* Top Yellow Banner matching reference */}
        <div className="mx-auto w-fit bg-[#fde047] text-[#1e2430] font-display font-extrabold text-sm sm:text-base px-4 py-1 rounded-full shadow-xs">
          {promptText}
        </div>

        {/* Framed Salt Name & Formula Box */}
        <div className="mt-3 rounded-2xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-center">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="font-display font-extrabold text-lg sm:text-xl text-[#1e2430] leading-tight">
              {isZh ? salt.nameZh : salt.nameEn}
            </span>
          </div>
          <div className="mt-1 font-mono-chem font-bold text-2xl sm:text-[26px] text-[#0369a1] tracking-tight">
            <FormulaText formula={salt.formula} />
          </div>
        </div>

        {/* Center Test Tube Illustration */}
        <div className="my-2 sm:my-3 flex flex-col items-center justify-center relative">
          {isAnswered && (
            <div
              className={`absolute top-1 right-1 sm:right-3 z-20 px-3 py-1 rounded-full font-display font-black text-xs text-white shadow-md animate-stamp-pop pointer-events-none ${
                lastAnswer.correct ? 'bg-[#ef4444]' : 'bg-[#1e2430]'
              }`}
            >
              {stampText}
            </div>
          )}

          <TestTubeGraphic
            state={tubeState}
            visualColor={salt.visualColor}
            tintedSolution={salt.tintedSolution}
          />

          {/* Instant Feedback Rule Box */}
          {isAnswered && (
            <div className="w-full mt-1">
              <div
                data-testid="feedback-banner"
                className={`rounded-2xl px-3.5 py-2.5 text-left border ${
                  lastAnswer.correct
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-display font-extrabold text-sm">
                    {lastAnswer.correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>
                      {salt.soluble ? solubleLabel : insolubleLabel}
                    </span>
                    {salt.isException && (
                      <span className="text-xs font-bold text-amber-700">
                        · {isZh ? '例外必考' : 'HKDSE Exception'}
                      </span>
                    )}
                  </div>
                  {lastAnswer.correct && (
                    <span className="font-display font-bold text-xs text-emerald-700 tabular-nums">
                      +{lastAnswer.pointsEarned} pts
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-[13px] leading-snug mt-1 text-slate-700">
                  {ruleText}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Interactive Choice Buttons / Next Button */}
        {!isAnswered ? (
          <div className="relative grid grid-cols-2 gap-2.5 mt-2">
            <button
              type="button"
              onClick={() => onChoose('left')}
              className={`min-h-[52px] rounded-full border-2 font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                dragIntent === 'left'
                  ? 'bg-[#0ea5e9] border-[#0284c7] text-white shadow-md'
                  : 'bg-[#0ea5e9] hover:bg-[#0284c7] border-[#0284c7] text-white shadow-sm'
              }`}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="whitespace-nowrap">{solubleLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => onChoose('right')}
              className={`min-h-[52px] rounded-full border-2 font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                dragIntent === 'right'
                  ? 'bg-[#f43f5e] border-[#e11d48] text-white shadow-md'
                  : 'bg-[#fff1f2] hover:bg-[#ffe4e6] border-[#fda4af] text-[#be123c] shadow-sm'
              }`}
            >
              <span className="whitespace-nowrap">{insolubleLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="relative mt-2.5">
            <button
              type="button"
              onClick={onNext}
              className="w-full min-h-[52px] rounded-full bg-[#1d222b] hover:bg-[#0f172a] text-white font-display font-extrabold text-base flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-transform cursor-pointer"
            >
              <span>
                {isFinalStep
                  ? isZh
                    ? '查看成績'
                    : 'See Results'
                  : isZh
                  ? '下一題'
                  : 'Next Salt'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Subtle flat gesture hint below card (no pill enclosure) */}
      <p className="mt-2.5 text-center text-xs font-semibold text-white/95 drop-shadow-xs">
        {!isAnswered
          ? isZh
            ? '← 向左滑：可溶 · 向右滑：不溶 →'
            : '← Swipe left: Soluble · Swipe right: Insoluble →'
          : isZh
          ? '← 向左或右滑動下一題 · 點擊按鈕或按空白鍵繼續'
          : '← Swipe left or right for next · Tap button or press Space'}
      </p>
    </div>
  );
}
