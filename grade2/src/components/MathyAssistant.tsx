import React, { useState } from 'react';
import { MessageCircle, Volume2, X, Sparkles } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { GENERATED_IMAGES } from '../types';
import { speakText } from '../lib/audio';

const MATHY_QUOTES = [
  {
    vi: 'Xin chào các bạn nhỏ! Chúng mình cùng học nhé!',
    en: "Hello, little learners! Let's learn together!",
  },
  {
    vi: 'Em làm tốt lắm! Cứ bình tĩnh đọc kỹ đề bài nhé!',
    en: 'Very good! Read the question carefully!',
  },
  {
    vi: 'Đừng bỏ cuộc nhé! Thử nháp ra giấy hoặc dùng gợi ý của MATHY nào!',
    en: "Don't give up! Try working it out step by step!",
  },
  {
    vi: 'Mỗi ngày học thêm 3 từ tiếng Anh, em sẽ thật tự tin!',
    en: 'Learn 3 English words every day and grow with confidence!',
  },
];

export function MathyAssistant() {
  const { mathyMessage, setMathyMessage, progress } = useLearning();
  const [open, setOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const cycleEncouragement = () => {
    const nextIdx = (quoteIdx + 1) % MATHY_QUOTES.length;
    setQuoteIdx(nextIdx);
    const next = MATHY_QUOTES[nextIdx];
    setMathyMessage(next);
    speakText(next.en, 'en-US');
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open ? (
        <div className="w-80 sm:w-96 bg-white border border-sky-200 rounded-2xl shadow-lg overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-sky-50 border-b border-sky-100">
            <div className="flex items-center gap-3">
              <img
                src={GENERATED_IMAGES.mathy}
                alt="Robot trợ giảng MATHY"
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover border border-sky-200"
              />
              <div>
                <p className="font-bold text-slate-900 text-sm">Trợ giảng MATHY</p>
                <p className="text-xs italic text-sky-700">Your Bilingual Study Buddy</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng MATHY"
              className="w-8 h-8 rounded-lg hover:bg-sky-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="rounded-xl bg-[#FAFCFF] border border-slate-200 p-3.5 space-y-1.5">
              <p className="text-sm font-medium text-slate-900">🇻🇳 {mathyMessage.vi}</p>
              <p className="text-xs italic text-sky-800">🇬🇧 {mathyMessage.en}</p>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Sao hiện có: <strong className="font-mono text-amber-600">{progress.stars}</strong></span>
              <span>Từ vựng đã học: <strong className="font-mono text-emerald-700">{progress.learnedVocabIds.length}</strong></span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => speakText(mathyMessage.en, 'en-US')}
                className="flex-1 px-3 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe / Listen</span>
              </button>
              <button
                type="button"
                onClick={cycleEncouragement}
                className="flex-1 px-3 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Cổ vũ / Cheer</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở trợ giảng MATHY"
          className="flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-2xl bg-white border-2 border-sky-300 shadow-md hover:border-sky-500 transition-colors cursor-pointer"
        >
          <img
            src={GENERATED_IMAGES.mathy}
            alt="MATHY"
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-xl object-cover"
          />
          <div className="text-left">
            <span className="block text-sm font-bold text-slate-900 leading-tight">MATHY</span>
            <span className="block text-[11px] text-sky-700 font-medium">Trợ giảng · Guide</span>
          </div>
          <MessageCircle className="w-4 h-4 text-sky-600 ml-1" />
        </button>
      )}
    </div>
  );
}
