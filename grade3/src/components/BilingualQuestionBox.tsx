import React, { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Sparkles, Volume2, XCircle } from 'lucide-react';
import { POSITIVE_FEEDBACK, RETRY_FEEDBACK } from '../constants/branding';
import { BilingualQuestion } from '../types';
import { playErrorSound, playSuccessSound, speakText } from '../utils/audio';

interface BilingualQuestionBoxProps {
  question: BilingualQuestion;
  index?: number;
  mode?: 'practice' | 'exam';
  value?: string;
  onChange?: (val: string) => void;
  onAnswered?: (isCorrect: boolean, answer: string) => void;
  onAudioPlay?: (text: string) => void;
  showExplanation?: boolean;
}

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/,/g, '.')
    .replace(/\.$/, '');
}

export function checkQuestionCorrect(question: BilingualQuestion, rawAnswer: string): boolean {
  if (!rawAnswer.trim()) return false;
  if (question.type === 'essay') return rawAnswer.trim().length >= 25;
  if (question.type === 'dictation') {
    const target = normalizeAnswer(question.dictationTextVi || question.correctAnswer);
    const actual = normalizeAnswer(rawAnswer);
    const targetWords = target.split(' ');
    const actualWords = actual.split(' ');
    let matches = 0;
    targetWords.forEach((w, i) => {
      if (actualWords[i] === w) matches += 1;
    });
    return matches / Math.max(1, targetWords.length) >= 0.8;
  }
  const userNorm = normalizeAnswer(rawAnswer);
  const candidates = [question.correctAnswer, ...(question.acceptedAnswers || [])].map(normalizeAnswer);
  if (candidates.includes(userNorm)) return true;
  // Also allow matching by option id if options exist
  if (question.options) {
    const matchedOpt = question.options.find(
      (o) => normalizeAnswer(o.id) === userNorm || normalizeAnswer(o.vi) === userNorm
    );
    if (matchedOpt && candidates.includes(normalizeAnswer(matchedOpt.vi))) {
      return true;
    }
  }
  return false;
}

export const BilingualQuestionBox: React.FC<BilingualQuestionBoxProps> = ({
  question,
  index,
  mode = 'practice',
  value,
  onChange,
  onAnswered,
  onAudioPlay,
  showExplanation = false,
}) => {
  const [localVal, setLocalVal] = useState(value ?? '');
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [orderSelected, setOrderSelected] = useState<string[]>([]);

  const currentVal = value !== undefined ? value : localVal;

  const feedbackMsg = useMemo(() => {
    const seed = question.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    if (isCorrect) {
      return POSITIVE_FEEDBACK[seed % POSITIVE_FEEDBACK.length];
    }
    return RETRY_FEEDBACK[seed % RETRY_FEEDBACK.length];
  }, [isCorrect, question.id]);

  const updateVal = (next: string) => {
    if (value === undefined) setLocalVal(next);
    onChange?.(next);
    if (checked && mode === 'practice') {
      setChecked(false);
      setIsCorrect(null);
    }
  };

  const handleSpeakEn = () => {
    speakText(question.promptEn, 'en-US');
    onAudioPlay?.(question.promptEn);
  };

  const handleSpeakVi = () => {
    speakText(question.dictationTextVi || question.promptVi, 'vi-VN');
    onAudioPlay?.(question.dictationTextVi || question.promptVi);
  };

  const handleCheck = () => {
    if (!currentVal.trim()) return;
    const ok = checkQuestionCorrect(question, currentVal);
    setChecked(true);
    setIsCorrect(ok);
    if (ok) {
      playSuccessSound();
    } else {
      playErrorSound();
    }
    onAnswered?.(ok, currentVal);
  };

  const handleReset = () => {
    updateVal('');
    setOrderSelected([]);
    setChecked(false);
    setIsCorrect(null);
  };

  const handleOrderToggle = (token: string) => {
    const next = orderSelected.includes(token)
      ? orderSelected.filter((t) => t !== token)
      : [...orderSelected, token];
    setOrderSelected(next);
    updateVal(next.join(' '));
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-colors">
      {/* Header row with question number & audio controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
            {index !== undefined && <span className="font-mono-num text-sky-700">Câu {index + 1}</span>}
            {question.points !== undefined && (
              <>
                <span>·</span>
                <span className="font-mono-num">{question.points} điểm</span>
              </>
            )}
            {question.isExtended && (
              <>
                <span>·</span>
                <span className="text-amber-700">Nâng cao · Extended</span>
              </>
            )}
          </div>
          {/* Vietnamese primary prompt */}
          <p className="text-[17px] leading-relaxed font-semibold text-slate-900">
            {question.promptVi}
          </p>
          {/* English A1 translation immediately underneath */}
          <p className="mt-1.5 text-[14.5px] leading-relaxed italic text-sky-700">
            {question.promptEn}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSpeakEn}
            title="Nghe câu hỏi bằng tiếng Anh / Listen in English"
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 active:scale-[0.98] transition cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-sky-600" />
            <span>Listen EN</span>
          </button>
          {question.type === 'dictation' && (
            <button
              type="button"
              onClick={handleSpeakVi}
              title="Nghe đọc chính tả tiếng Việt"
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800 hover:bg-orange-100 active:scale-[0.98] transition cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-orange-600" />
              <span>Nghe đọc mẫu</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional inline passage */}
      {question.passageVi && (
        <div className="mt-3 rounded-xl bg-amber-50/70 border border-amber-200/70 p-3.5 text-sm leading-relaxed text-slate-800 whitespace-pre-line">
          {question.passageVi}
        </div>
      )}

      {/* Answer area by question type */}
      <div className="mt-4">
        {(question.type === 'mcq' || question.type === 'true-false') && question.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {question.options.map((opt, i) => {
              const selected = currentVal === opt.vi;
              const isRightOpt =
                (checked || showExplanation) &&
                normalizeAnswer(opt.vi) === normalizeAnswer(question.correctAnswer);
              const isWrongSelected = checked && selected && !isRightOpt;

              let btnClass =
                'border-slate-200 bg-slate-50/60 hover:border-sky-300 hover:bg-sky-50/50 text-slate-800';
              if (selected && !checked && !showExplanation) {
                btnClass = 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
              } else if (isRightOpt) {
                btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
              } else if (isWrongSelected) {
                btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateVal(opt.vi)}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition cursor-pointer ${btnClass}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 font-mono-num">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium leading-snug">{opt.vi}</span>
                    {opt.en && (
                      <span className="block text-xs italic text-sky-700 mt-0.5">{opt.en}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {(question.type === 'fill-number' || question.type === 'fill-word') && (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              inputMode={question.type === 'fill-number' ? 'decimal' : 'text'}
              value={currentVal}
              onChange={(e) => updateVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && mode === 'practice') handleCheck();
              }}
              placeholder={
                question.type === 'fill-number'
                  ? 'Nhập số kết quả (Enter your number)...'
                  : 'Nhập câu trả lời của em (Type your answer)...'
              }
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-base font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-200 font-mono-num"
            />
          </div>
        )}

        {question.type === 'order' && question.orderTokens && (
          <div className="space-y-3">
            <div className="min-h-[48px] rounded-xl border border-dashed border-sky-300 bg-sky-50/40 p-3 flex flex-wrap gap-2">
              {orderSelected.length === 0 ? (
                <span className="text-sm text-slate-400">
                  Bấm lần lượt các từ bên dưới để xếp câu (Click words below in order)...
                </span>
              ) : (
                orderSelected.map((tok, i) => (
                  <button
                    key={`${tok}-${i}`}
                    type="button"
                    onClick={() => handleOrderToggle(tok)}
                    className="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    {tok}
                  </button>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {question.orderTokens.map((tok, i) => {
                const used = orderSelected.includes(tok);
                return (
                  <button
                    key={`${tok}-${i}`}
                    type="button"
                    disabled={used}
                    onClick={() => handleOrderToggle(tok)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition cursor-pointer ${
                      used
                        ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-sky-400 hover:bg-sky-50'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(question.type === 'dictation' || question.type === 'essay') && (
          <div className="space-y-2">
            <textarea
              rows={question.type === 'essay' ? 5 : 3}
              value={currentVal}
              onChange={(e) => updateVal(e.target.value)}
              placeholder={
                question.type === 'dictation'
                  ? 'Bấm nút "Nghe đọc mẫu" rồi viết lại đoạn chính tả vào đây...'
                  : 'Viết đoạn văn 5–7 câu của em vào đây (Write your Vietnamese paragraph here)...'
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-3.5 text-base leading-relaxed text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-200"
            />
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {question.type === 'essay'
                  ? 'Bài viết sẽ được lưu cho cô Tán Thị Diệp chấm và nhận xét.'
                  : 'Hệ thống kiểm tra độ chính xác chính tả tự động.'}
              </span>
              <span className="font-mono-num">{currentVal.trim().split(/\s+/).filter(Boolean).length} từ</span>
            </div>
          </div>
        )}
      </div>

      {/* Action bar in practice mode */}
      {mode === 'practice' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCheck}
              disabled={!currentVal.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Kiểm tra · Check</span>
            </button>
            {checked && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Làm lại</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            <span>{showHint ? 'Ẩn gợi ý · Hide hint' : 'Xem gợi ý · Hint'}</span>
          </button>
        </div>
      )}

      {/* Hint box */}
      {showHint && mode === 'practice' && (
        <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-sm">
          <p className="font-semibold text-amber-900">Gợi ý: {question.hintVi}</p>
          <p className="italic text-sky-800 mt-0.5">Hint: {question.hintEn}</p>
        </div>
      )}

      {/* Bilingual feedback + explanation */}
      {((checked && mode === 'practice') || showExplanation) && (
        <div
          className={`mt-4 rounded-xl border p-4 ${
            isCorrect === false && mode === 'practice'
              ? 'border-rose-200 bg-rose-50/80'
              : 'border-emerald-200 bg-emerald-50/80'
          }`}
        >
          {checked && mode === 'practice' && (
            <div className="flex items-center gap-2 font-bold text-base mb-1.5">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-900">
                    {feedbackMsg.en} {feedbackMsg.vi}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
                  <span className="text-rose-900">
                    {feedbackMsg.en} {feedbackMsg.vi}
                  </span>
                </>
              )}
            </div>
          )}
          <div className="text-sm text-slate-800 space-y-1">
            {question.type !== 'essay' && (
              <p>
                <span className="font-semibold">Đáp án đúng (Answer): </span>
                <span className="font-bold text-emerald-800">{question.correctAnswer}</span>
              </p>
            )}
            <p>{question.explanationVi}</p>
            <p className="italic text-sky-800">{question.explanationEn}</p>
          </div>
        </div>
      )}
    </div>
  );
};
