import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { BilingualQuestion } from '../types';
import { BilingualQuestionHeader } from './BilingualBlock';
import { playFeedbackSound, speakText } from '../lib/audio';

interface QuestionCardProps {
  question: BilingualQuestion;
  indexNumber: number;
  totalQuestions: number;
  onAnswered?: (isCorrect: boolean) => void;
  onNext?: () => void;
  isLast?: boolean;
}

/** Inline SVG visual diagrams for Grade 2 Math questions (clocks, scales, jugs, shapes, number line) */
function QuestionVisual({
  visualType,
  visualData,
}: {
  visualType?: BilingualQuestion['visualType'];
  visualData?: Record<string, string | number>;
}) {
  if (!visualType || !visualData) return null;

  if (visualType === 'clock') {
    const hour = Number(visualData.hour ?? 8);
    const minute = Number(visualData.minute ?? 0);
    const minuteAngle = minute * 6;
    const hourAngle = (hour % 12) * 30 + minute * 0.5;
    return (
      <div className="my-4 flex justify-center">
        <svg viewBox="0 0 180 180" className="w-44 h-44" role="img" aria-label={`Đồng hồ chỉ ${hour} giờ ${minute} phút`}>
          <circle cx="90" cy="90" r="82" fill="#FEFCE8" stroke="#0284C7" strokeWidth="6" />
          <circle cx="90" cy="90" r="74" fill="#FFFFFF" stroke="#E0F2FE" strokeWidth="2" />
          {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
            const angle = (idx * 30 - 90) * (Math.PI / 180);
            const x = 90 + Math.cos(angle) * 58;
            const y = 90 + Math.sin(angle) * 58 + 5;
            return (
              <text key={num} x={x} y={y} textAnchor="middle" className="fill-slate-800 font-bold text-[13px]">
                {num}
              </text>
            );
          })}
          {/* Hour hand */}
          <line
            x1="90"
            y1="90"
            x2={90 + Math.sin((hourAngle * Math.PI) / 180) * 38}
            y2={90 - Math.cos((hourAngle * Math.PI) / 180) * 38}
            stroke="#EA580C"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Minute hand */}
          <line
            x1="90"
            y1="90"
            x2={90 + Math.sin((minuteAngle * Math.PI) / 180) * 54}
            y2={90 - Math.cos((minuteAngle * Math.PI) / 180) * 54}
            stroke="#0284C7"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="90" cy="90" r="5" fill="#0F172A" />
        </svg>
      </div>
    );
  }

  if (visualType === 'scale') {
    const leftLabel = String(visualData.left ?? 'Quả dưa');
    const rightKg = Number(visualData.kg ?? 3);
    return (
      <div className="my-4 flex justify-center">
        <svg viewBox="0 0 280 140" className="w-72 h-36" role="img" aria-label={`Cân thăng bằng ${rightKg} kg`}>
          <rect x="115" y="116" width="50" height="14" rx="4" fill="#94A3B8" />
          <rect x="135" y="42" width="10" height="76" fill="#64748B" />
          <line x1="46" y1="46" x2="234" y2="46" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          {/* Left pan */}
          <line x1="56" y1="46" x2="40" y2="86" stroke="#64748B" strokeWidth="2" />
          <line x1="56" y1="46" x2="72" y2="86" stroke="#64748B" strokeWidth="2" />
          <path d="M 32 86 Q 56 102 80 86 Z" fill="#FED7AA" stroke="#EA580C" strokeWidth="2" />
          <circle cx="56" cy="74" r="14" fill="#34D399" stroke="#059669" strokeWidth="2" />
          <text x="56" y="115" textAnchor="middle" className="fill-slate-700 text-[12px] font-semibold">
            {leftLabel}
          </text>
          {/* Right pan */}
          <line x1="224" y1="46" x2="208" y2="86" stroke="#64748B" strokeWidth="2" />
          <line x1="224" y1="46" x2="240" y2="86" stroke="#64748B" strokeWidth="2" />
          <path d="M 200 86 Q 224 102 248 86 Z" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2" />
          <rect x="208" y="60" width="32" height="24" rx="4" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <text x="224" y="76" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">
            {rightKg} kg
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'shapes') {
    const mode = String(visualData.mode ?? 'quadrilateral');
    return (
      <div className="my-4 flex justify-center">
        <svg viewBox="0 0 280 130" className="w-72 h-32" role="img" aria-label="Hình học phẳng lớp 2">
          {mode === 'triangles' ? (
            <>
              <polygon points="40,110 140,20 240,110" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
              <line x1="140" y1="20" x2="140" y2="110" stroke="#0284C7" strokeWidth="3" />
              <text x="140" y="126" textAnchor="middle" className="fill-slate-600 text-[11px]">
                A — B — C
              </text>
            </>
          ) : mode === 'collinear' ? (
            <>
              <line x1="30" y1="65" x2="250" y2="65" stroke="#0284C7" strokeWidth="3" />
              <circle cx="65" cy="65" r="6" fill="#EA580C" />
              <circle cx="140" cy="65" r="6" fill="#EA580C" />
              <circle cx="215" cy="65" r="6" fill="#EA580C" />
              <text x="65" y="48" textAnchor="middle" className="fill-slate-800 font-bold text-[13px]">A</text>
              <text x="140" y="48" textAnchor="middle" className="fill-slate-800 font-bold text-[13px]">B</text>
              <text x="215" y="48" textAnchor="middle" className="fill-slate-800 font-bold text-[13px]">C</text>
            </>
          ) : (
            <>
              <polygon points="65,25 215,35 235,105 45,105" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
              <circle cx="65" cy="25" r="4" fill="#0F172A" />
              <circle cx="215" cy="35" r="4" fill="#0F172A" />
              <circle cx="235" cy="105" r="4" fill="#0F172A" />
              <circle cx="45" cy="105" r="4" fill="#0F172A" />
              <text x="52" y="22" className="fill-slate-800 font-bold text-[12px]">M</text>
              <text x="220" y="30" className="fill-slate-800 font-bold text-[12px]">N</text>
              <text x="242" y="112" className="fill-slate-800 font-bold text-[12px]">P</text>
              <text x="30" y="112" className="fill-slate-800 font-bold text-[12px]">Q</text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (visualType === 'numberline') {
    const start = Number(visualData.start ?? 45);
    const missing = Number(visualData.missing ?? 49);
    const nums = Array.from({ length: 7 }, (_, i) => start + i);
    return (
      <div className="my-4 overflow-x-auto">
        <svg viewBox="0 0 360 80" className="w-full max-w-md mx-auto h-20" role="img" aria-label="Tia số">
          <line x1="20" y1="40" x2="335" y2="40" stroke="#0284C7" strokeWidth="3" />
          <polygon points="335,34 348,40 335,46" fill="#0284C7" />
          {nums.map((n, idx) => {
            const x = 35 + idx * 46;
            const isMissing = n === missing;
            return (
              <g key={n}>
                <line x1={x} y1="32" x2={x} y2="48" stroke="#0284C7" strokeWidth="2.5" />
                {isMissing ? (
                  <>
                    <rect x={x - 16} y="53" width="32" height="22" rx="6" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2" />
                    <text x={x} y="68" textAnchor="middle" className="fill-amber-900 font-bold text-[13px]">?</text>
                  </>
                ) : (
                  <text x={x} y="68" textAnchor="middle" className="fill-slate-800 font-mono font-semibold text-[13px]">
                    {n}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  return null;
}

export function QuestionCard({
  question,
  indexNumber,
  totalQuestions,
  onAnswered,
  onNext,
  isLast = false,
}: QuestionCardProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [fillValue, setFillValue] = useState('');
  const [matchSelectedLeft, setMatchSelectedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [orderSelected, setOrderSelected] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const [attempts, setAttempts] = useState(0);

  // Reset state whenever question changes
  useEffect(() => {
    setSelectedIdx(null);
    setFillValue('');
    setMatchSelectedLeft(null);
    setMatchedPairs({});
    setOrderSelected([]);
    setStatus('idle');
    setShowHint(false);
    setAttempts(0);
  }, [question.id]);

  const finishAttempt = (isCorrect: boolean) => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (isCorrect) {
      setStatus('correct');
      playFeedbackSound('correct');
      if (nextAttempts === 1) {
        onAnswered?.(true);
      }
    } else {
      setStatus('wrong');
      playFeedbackSound('wrong');
      if (nextAttempts === 1) {
        onAnswered?.(false);
      }
    }
  };

  const handleMcqClick = (idx: number) => {
    if (status === 'correct') return;
    setSelectedIdx(idx);
    finishAttempt(idx === question.correctIndex);
  };

  const handleFillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fillValue.trim()) return;
    const normalized = fillValue.trim().toLowerCase();
    const targets = [
      question.correctAnswerText || '',
      ...(question.acceptableAnswers || []),
    ].map((t) => t.trim().toLowerCase());
    finishAttempt(targets.includes(normalized));
  };

  const handleMatchRightClick = (rightVal: string) => {
    if (!matchSelectedLeft || status === 'correct') return;
    const nextMap = { ...matchedPairs, [matchSelectedLeft]: rightVal };
    setMatchedPairs(nextMap);
    setMatchSelectedLeft(null);
    playFeedbackSound('click');

    if (question.matchPairs && Object.keys(nextMap).length === question.matchPairs.length) {
      const allRight = question.matchPairs.every((p) => nextMap[p.left] === p.right);
      finishAttempt(allRight);
    }
  };

  const handleOrderTap = (item: string) => {
    if (status === 'correct') return;
    playFeedbackSound('click');
    if (orderSelected.includes(item)) {
      setOrderSelected((prev) => prev.filter((x) => x !== item));
      return;
    }
    const next = [...orderSelected, item];
    setOrderSelected(next);
    if (question.correctOrder && next.length === question.correctOrder.length) {
      const isRight = next.every((val, i) => val === question.correctOrder?.[i]);
      finishAttempt(isRight);
    }
  };

  const handleRetry = () => {
    setStatus('idle');
    setSelectedIdx(null);
    setFillValue('');
    setMatchSelectedLeft(null);
    setMatchedPairs({});
    setOrderSelected([]);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
      {/* Unboxed metadata header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2 font-medium">
          <span className="font-mono tabular-nums text-sky-700 font-semibold">
            Câu {indexNumber}/{totalQuestions}
          </span>
          <span aria-hidden="true">·</span>
          <span>{question.instructionVi}</span>
          <span aria-hidden="true">/</span>
          <span className="italic">{question.instructionEn}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowHint((prev) => !prev);
            playFeedbackSound('click');
          }}
          className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-800 font-semibold cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          <span>Gợi ý MATHY / Hint</span>
        </button>
      </div>

      {/* Mandatory Bilingual Question */}
      <BilingualQuestionHeader
        questionVi={question.questionVi}
        questionEn={question.questionEn}
        highlightWords={question.highlightWords}
      />

      {/* Optional Visual Aid */}
      <QuestionVisual visualType={question.visualType} visualData={question.visualData} />

      {/* MATHY Hint (never gives away final answer) */}
      {showHint && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm">
          <p className="font-semibold text-amber-900">
            Gợi ý từ MATHY: {question.hintVi}
          </p>
          <p className="italic text-amber-800/90 mt-1">
            MATHY Hint: {question.hintEn}
          </p>
        </div>
      )}

      {/* Interactive Answer Area */}
      {(question.kind === 'mcq' || question.kind === 'true-false') && question.options && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {question.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            const isCorrectChoice = status === 'correct' && idx === question.correctIndex;
            const isWrongChoice = status === 'wrong' && isSelected;
            const letter = String.fromCharCode(65 + idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleMcqClick(idx)}
                className={`min-h-[56px] text-left px-5 py-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                  isCorrectChoice
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : isWrongChoice
                    ? 'bg-orange-50 border-orange-400 text-orange-950'
                    : isSelected
                    ? 'bg-sky-50 border-sky-500 text-sky-950'
                    : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 text-slate-800'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-lg font-mono font-bold text-sm flex items-center justify-center shrink-0 ${
                    isCorrectChoice
                      ? 'bg-emerald-600 text-white'
                      : isWrongChoice
                      ? 'bg-orange-500 text-white'
                      : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {letter}
                </span>
                <div>
                  <span className="block font-semibold text-base">{opt.labelVi}</span>
                  {opt.labelEn && (
                    <span className="block text-xs italic text-slate-500">{opt.labelEn}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {question.kind === 'fill' && (
        <form onSubmit={handleFillSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={fillValue}
            onChange={(e) => setFillValue(e.target.value)}
            disabled={status === 'correct'}
            placeholder="Nhập đáp án của em... / Type your answer..."
            className="flex-1 min-h-[52px] px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-sky-500 focus:outline-none text-lg font-semibold text-slate-900"
          />
          <button
            type="submit"
            disabled={status === 'correct' || !fillValue.trim()}
            className="min-h-[52px] px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Kiểm tra / Check
          </button>
        </form>
      )}

      {question.kind === 'match' && question.matchPairs && (
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Nhấn một ô bên trái rồi nhấn kết quả tương ứng bên phải · Tap a left item, then tap its matching answer on the right.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2.5">
              {question.matchPairs.map((pair) => {
                const isSelected = matchSelectedLeft === pair.left;
                const pairedRight = matchedPairs[pair.left];
                return (
                  <button
                    key={pair.left}
                    type="button"
                    onClick={() => setMatchSelectedLeft(pair.left)}
                    className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-semibold text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : pairedRight
                        ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <span>{pair.left}</span>
                    {pairedRight && (
                      <span className="ml-2 text-xs font-mono text-emerald-700">→ {pairedRight}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              {[...question.matchPairs]
                .sort((a, b) => a.right.localeCompare(b.right))
                .map((pair) => {
                  const used = Object.values(matchedPairs).includes(pair.right);
                  return (
                    <button
                      key={pair.right}
                      type="button"
                      onClick={() => handleMatchRightClick(pair.right)}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-semibold text-center transition-colors cursor-pointer ${
                        used
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : matchSelectedLeft
                          ? 'border-amber-300 bg-amber-50/40 hover:bg-amber-100/60 text-slate-900'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      {pair.right}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {question.kind === 'order' && question.orderItems && (
        <div className="space-y-4">
          <div className="min-h-[56px] p-3 rounded-xl bg-sky-50/60 border border-sky-200 flex flex-wrap items-center gap-2">
            {orderSelected.length === 0 ? (
              <span className="text-sm text-slate-500">
                Nhấn theo thứ tự đúng... / Tap in the correct order...
              </span>
            ) : (
              orderSelected.map((item, i) => (
                <button
                  key={`${item}-${i}`}
                  type="button"
                  onClick={() => handleOrderTap(item)}
                  className="px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold text-sm cursor-pointer"
                >
                  {item}
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {question.orderItems.map((item) => {
              const picked = orderSelected.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  disabled={picked}
                  onClick={() => handleOrderTap(item)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border-2 font-semibold transition-colors cursor-pointer ${
                    picked
                      ? 'border-slate-100 bg-slate-100 text-slate-400'
                      : 'border-slate-200 bg-white hover:border-sky-400 text-slate-900'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bilingual Feedback + Explanation */}
      {status !== 'idle' && (
        <div
          className={`rounded-xl p-5 border space-y-3 ${
            status === 'correct'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-orange-50 border-orange-200 text-orange-950'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {status === 'correct' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-orange-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold text-base">
                  {status === 'correct'
                    ? '🇻🇳 Chính xác! Em làm rất tốt!'
                    : '🇻🇳 Chưa đúng rồi. Em hãy thử lại nhé!'}
                </p>
                <p className="text-sm italic opacity-90">
                  {status === 'correct'
                    ? '🇬🇧 Excellent! Well done!'
                    : '🇬🇧 Not quite. Try again!'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                speakText(
                  status === 'correct'
                    ? `Excellent! Well done! ${question.explanationEn}`
                    : 'Not quite. Try again!',
                  'en-US'
                )
              }
              className="shrink-0 w-9 h-9 rounded-lg bg-white/80 hover:bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Listen to feedback"
            >
              <Volume2 className="w-4 h-4 text-slate-700" />
            </button>
          </div>

          {status === 'correct' && (
            <div className="pt-2 border-t border-emerald-200/70 text-sm space-y-1">
              <p className="font-medium text-emerald-950">
                Giải thích: {question.explanationVi}
              </p>
              <p className="italic text-emerald-900/85">
                Explanation: {question.explanationEn}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            {status === 'wrong' && (
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Thử lại / Try again</span>
              </button>
            )}
            {status === 'correct' && onNext && (
              <button
                type="button"
                onClick={onNext}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer"
              >
                {isLast ? 'Xem kết quả / View Results' : 'Câu tiếp theo / Next Question'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
