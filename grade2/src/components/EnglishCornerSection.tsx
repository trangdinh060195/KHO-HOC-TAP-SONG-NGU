import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { ENGLISH_CORNER_ITEMS } from '../data/englishCornerData';
import { useLearning } from '../context/LearningContext';
import { playFeedbackSound, speakText } from '../lib/audio';
import { GENERATED_IMAGES, VocabItem } from '../types';

type CornerTab = 'classroom' | 'math' | 'vietnamese' | 'sentences' | 'memory';

export function EnglishCornerSection() {
  const { progress, toggleLearnedVocab, recordAnswer, recordGamePlayed, searchQuery } = useLearning();
  const [tab, setTab] = useState<CornerTab>('classroom');

  // Memory quiz state
  const [quizPool] = useState<VocabItem[]>(() =>
    [...ENGLISH_CORNER_ITEMS].sort(() => Math.random() - 0.5).slice(0, 8)
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [quizDone, setQuizDone] = useState(false);

  const items = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ENGLISH_CORNER_ITEMS.filter((item) => {
      if (tab !== 'memory' && item.group !== tab) return false;
      if (!q) return true;
      return (
        item.en.toLowerCase().includes(q) ||
        item.vi.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [tab, searchQuery]);

  const currentQuizItem = quizPool[quizIdx];
  const quizChoices = useMemo(() => {
    if (!currentQuizItem) return [];
    const distractors = ENGLISH_CORNER_ITEMS.filter((i) => i.id !== currentQuizItem.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    return [currentQuizItem, ...distractors].sort(() => Math.random() - 0.5);
  }, [currentQuizItem]);

  const handleQuizPick = (chosen: VocabItem) => {
    if (quizFeedback === 'correct' || !currentQuizItem) return;
    if (chosen.id === currentQuizItem.id) {
      setQuizFeedback('correct');
      setQuizScore((s) => s + 1);
      recordAnswer(true, 'english-corner');
      playFeedbackSound('correct');
      setTimeout(() => {
        if (quizIdx + 1 < quizPool.length) {
          setQuizIdx((i) => i + 1);
          setQuizFeedback('idle');
        } else {
          setQuizDone(true);
          recordGamePlayed(8);
          playFeedbackSound('celebrate');
        }
      }, 900);
    } else {
      setQuizFeedback('wrong');
      recordAnswer(false, 'english-corner');
      playFeedbackSound('wrong');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-emerald-200 rounded-2xl overflow-hidden grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-xs font-semibold text-emerald-700">
            Thư viện Tiếng Anh tích hợp · Grade 2 Bilingual Library
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
            Góc Tiếng Anh – English Corner
          </h2>
          <p className="text-sm sm:text-base italic text-sky-800">
            20 Classroom Instructions · Math &amp; Vietnamese Vocabulary · Everyday Phrases
          </p>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Nhấn nút loa để nghe phát âm chậm, rõ ràng phù hợp học sinh lớp 2. Đánh dấu từ đã thuộc để nhận sao và mở khóa huy hiệu Nhà khám phá tiếng Anh!
          </p>
          <p className="text-xs text-slate-600 pt-1">
            Đã thuộc: <strong className="font-mono text-emerald-700">{progress.learnedVocabIds.length}/{ENGLISH_CORNER_ITEMS.length}</strong> từ &amp; mẫu câu
          </p>
        </div>
        <div className="lg:col-span-5 bg-emerald-50 min-h-[210px]">
          <img
            src={GENERATED_IMAGES.englishGamesBanner}
            alt="Góc học tiếng Anh tương tác"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl">
        {(
          [
            ['classroom', '1. Câu lệnh lớp học (20)'],
            ['math', '2. Từ vựng Toán'],
            ['vietnamese', '3. Từ vựng Tiếng Việt'],
            ['sentences', '4. Mẫu câu giao tiếp'],
            ['memory', '5. Trò chơi ghi nhớ / Memory Quiz'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setTab(id);
              playFeedbackSound('click');
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              tab === id ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Memory Quiz Tab */}
      {tab === 'memory' ? (
        <div className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
          {quizDone ? (
            <div className="text-center space-y-4">
              <Sparkles className="w-10 h-10 text-amber-500 mx-auto" />
              <h3 className="text-2xl font-bold text-slate-900">Hoàn thành Trò chơi Ghi nhớ!</h3>
              <p className="text-sm italic text-emerald-800">
                Awesome! You scored {quizScore}/{quizPool.length}! (+8 Stars)
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuizIdx(0);
                  setQuizScore(0);
                  setQuizFeedback('idle');
                  setQuizDone(false);
                }}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi lại / Play Again</span>
              </button>
            </div>
          ) : (
            currentQuizItem && (
              <>
                <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-3">
                  <span>Câu {quizIdx + 1}/{quizPool.length} · Trò chơi ghi nhớ từ vựng</span>
                  <span className="font-mono font-semibold text-emerald-700">Điểm: {quizScore}</span>
                </div>

                <div className="space-y-2">
                  <p className="text-lg font-bold text-slate-900">
                    🇻🇳 Từ tiếng Anh "<span className="text-sky-700">{currentQuizItem.en}</span>" có nghĩa là gì?
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm italic text-sky-800">
                      🇬🇧 What does "{currentQuizItem.en}" mean in Vietnamese?
                    </p>
                    <button
                      type="button"
                      onClick={() => speakText(currentQuizItem.en, 'en-US')}
                      className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Listen</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {quizChoices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleQuizPick(choice)}
                      className="min-h-[56px] p-4 rounded-xl border-2 border-slate-200 hover:border-emerald-400 bg-white text-left font-semibold text-slate-900 flex items-center gap-3 cursor-pointer"
                    >
                      <span className="text-2xl">{choice.symbol}</span>
                      <span>{choice.vi}</span>
                    </button>
                  ))}
                </div>

                {quizFeedback === 'correct' && (
                  <p className="text-sm font-bold text-emerald-700">
                    🇻🇳 Chính xác! · 🇬🇧 Correct! Well done!
                  </p>
                )}
                {quizFeedback === 'wrong' && (
                  <p className="text-sm font-bold text-orange-700">
                    🇻🇳 Chưa đúng rồi, nghe lại và thử lại nhé! · 🇬🇧 Not quite. Try again!
                  </p>
                )}
              </>
            )
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const learned = progress.learnedVocabIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  learned ? 'border-emerald-300 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-2xl shrink-0">
                        {item.symbol}
                      </span>
                      <div>
                        <p className="text-xs text-slate-500">{item.category}</p>
                        <h3 className="text-lg font-bold text-slate-900">{item.en}</h3>
                        <p className="text-sm font-semibold text-sky-800">{item.vi}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakText(item.en, 'en-US')}
                      aria-label={`Listen to ${item.en}`}
                      className="w-10 h-10 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="italic text-sky-900 font-medium">"{item.exampleEn}"</p>
                      <button
                        type="button"
                        onClick={() => speakText(item.exampleEn, 'en-US')}
                        className="text-sky-700 hover:text-sky-900 shrink-0 cursor-pointer"
                        aria-label="Listen to example"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-slate-600">{item.exampleVi}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    toggleLearnedVocab(item.id);
                    playFeedbackSound('click');
                  }}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    learned
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{learned ? 'Đã thuộc · Learned' : 'Đánh dấu đã thuộc / Mark Learned'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
