import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  CLASSROOM_COMMANDS,
  ENGLISH_CATEGORIES,
  ENGLISH_VOCABULARY,
} from '../data/englishCorner';
import { EnglishVocabItem, StudentProgress } from '../types';
import { playErrorSound, playSuccessSound, speakText } from '../utils/audio';

interface EnglishCornerProps {
  progress: StudentProgress;
  onMarkVocabLearned: (vocabId: string) => void;
  onVocabListen: (word: string) => void;
  onEarnStars: (stars: number) => void;
}

export const EnglishCorner: React.FC<EnglishCornerProps> = ({
  progress,
  onMarkVocabLearned,
  onVocabListen,
  onEarnStars,
}) => {
  const [activeTab, setActiveTab] = useState<'vocab' | 'commands' | 'quiz'>('vocab');
  const [selectedCategory, setSelectedCategory] = useState<EnglishVocabItem['category'] | 'all'>('all');

  // Flashcard Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);

  const filteredVocab = useMemo(() => {
    if (selectedCategory === 'all') return ENGLISH_VOCABULARY;
    return ENGLISH_VOCABULARY.filter((v) => v.category === selectedCategory);
  }, [selectedCategory]);

  const quizDeck = useMemo(() => ENGLISH_VOCABULARY.slice(0, 12), []);
  const currentCard = quizDeck[quizIndex % quizDeck.length];

  const quizOptions = useMemo(() => {
    const distractors = ENGLISH_VOCABULARY.filter((v) => v.id !== currentCard.id)
      .slice((quizIndex * 3) % (ENGLISH_VOCABULARY.length - 4), ((quizIndex * 3) % (ENGLISH_VOCABULARY.length - 4)) + 3);
    const list = [currentCard, ...distractors];
    // Deterministic shuffle per index
    return list.sort((a, b) => ((a.id.charCodeAt(1) + quizIndex) % 7) - ((b.id.charCodeAt(1) + quizIndex) % 7));
  }, [currentCard, quizIndex]);

  const handleQuizPick = (picked: EnglishVocabItem) => {
    if (quizFeedback) return;
    if (picked.id === currentCard.id) {
      playSuccessSound();
      setQuizFeedback('correct');
      setQuizScore((s) => s + 1);
      onMarkVocabLearned(currentCard.id);
      onEarnStars(2);
    } else {
      playErrorSound();
      setQuizFeedback('wrong');
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Tiếng Anh tiểu học trình độ A1 · Primary English A1
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Góc tiếng Anh – English Corner
          </h1>
          <p className="text-sm italic text-sky-700">
            7 Vocabulary Topics · 19 Classroom Commands · Audio Pronunciation & Flashcard Quiz
          </p>
        </div>
        <div className="text-sm font-bold text-slate-700 font-mono-num">
          Đã học thuộc: <span className="text-sky-700">{progress.learnedVocabIds.length}/{ENGLISH_VOCABULARY.length}</span> từ
        </div>
      </div>

      {/* Main mode tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'vocab' as const, label: `Từ vựng 7 chủ đề (${ENGLISH_VOCABULARY.length})` },
          { id: 'commands' as const, label: `19 Câu lệnh lớp học (Classroom Commands)` },
          { id: 'quiz' as const, label: 'Đố vui Flashcard Quiz' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === t.id
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: VOCABULARY */}
      {activeTab === 'vocab' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tất cả ({ENGLISH_VOCABULARY.length})
            </button>
            {ENGLISH_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.labelVi} · {cat.labelEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVocab.map((item) => {
              const learned = progress.learnedVocabIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-sky-300 transition"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-lg font-extrabold text-sky-700">
                          {item.iconSymbol}
                        </div>
                        <div>
                          <div className="text-lg font-extrabold text-slate-900">{item.en}</div>
                          <div className="text-xs font-mono text-slate-500">{item.phonetic}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          speakText(`${item.en}. ${item.exampleEn}`, 'en-US');
                          onVocabListen(item.en);
                        }}
                        className="rounded-xl border border-sky-200 bg-sky-50 p-2 text-sky-700 hover:bg-sky-100 cursor-pointer"
                        title="Nghe phát âm tiếng Anh"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-3 text-base font-bold text-amber-800">{item.vi}</div>
                    <div className="mt-2 rounded-xl bg-slate-50 p-2.5 text-xs space-y-0.5">
                      <p className="font-semibold italic text-sky-800">{item.exampleEn}</p>
                      <p className="text-slate-600">{item.exampleVi}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        onMarkVocabLearned(item.id);
                        playSuccessSound();
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer ${
                        learned ? 'text-emerald-700' : 'text-sky-700 hover:text-sky-900'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{learned ? 'Đã thuộc từ này ✓' : 'Đánh dấu đã thuộc'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: 19 CLASSROOM COMMANDS */}
      {activeTab === 'commands' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 text-sm text-slate-800">
            <b>19 câu lệnh lớp học tiếng Anh chuẩn</b> giúp học sinh nghe – hiểu ngay lời hướng dẫn của cô Tán Thị Diệp trong giờ học song ngữ. Bấm biểu tượng loa để nghe và đọc theo!
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {CLASSROOM_COMMANDS.map((cmd, idx) => (
              <div
                key={cmd.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-mono-num font-bold text-slate-400">#{idx + 1}</div>
                  <div className="text-base font-extrabold text-sky-800">{cmd.en}</div>
                  <div className="text-sm font-semibold text-slate-800">{cmd.vi}</div>
                  <div className="mt-1 text-xs italic text-slate-500">
                    {cmd.exampleEn} — {cmd.exampleVi}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    speakText(`${cmd.en}. ${cmd.exampleEn}`, 'en-US');
                    onVocabListen(cmd.en);
                  }}
                  className="rounded-xl bg-sky-600 p-2.5 text-white hover:bg-sky-700 cursor-pointer shrink-0"
                  title="Listen"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FLASHCARD QUIZ */}
      {activeTab === 'quiz' && (
        <div className="max-w-2xl mx-auto rounded-3xl border border-sky-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 font-mono-num">
            <span>Thẻ {(quizIndex % quizDeck.length) + 1} / {quizDeck.length}</span>
            <span className="text-amber-700">Điểm: {quizScore} ★</span>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-amber-50/60 border border-sky-100 p-6 text-center space-y-3">
            <div className="text-4xl font-extrabold text-sky-700">{currentCard.iconSymbol}</div>
            <div className="text-2xl font-extrabold text-slate-900">{currentCard.en}</div>
            <div className="text-sm font-mono text-slate-500">{currentCard.phonetic}</div>
            <button
              type="button"
              onClick={() => {
                speakText(currentCard.en, 'en-US');
                onVocabListen(currentCard.en);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe từ tiếng Anh</span>
            </button>
            <p className="text-sm text-slate-700 pt-1">
              Chọn nghĩa tiếng Việt đúng của từ trên · <i>Choose the right Vietnamese meaning</i>:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quizOptions.map((opt) => {
              const isCorrectOpt = opt.id === currentCard.id;
              let cls = 'border-slate-200 bg-slate-50 hover:border-sky-400 hover:bg-sky-50 text-slate-900';
              if (quizFeedback && isCorrectOpt) {
                cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
              }
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuizPick(opt)}
                  className={`rounded-xl border p-4 text-left text-base font-bold transition cursor-pointer ${cls}`}
                >
                  {opt.vi}
                </button>
              );
            })}
          </div>

          {quizFeedback && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-4">
              <div className="text-sm font-bold">
                {quizFeedback === 'correct' ? (
                  <span className="text-emerald-700">Excellent! Chính xác rồi! (+2 ★)</span>
                ) : (
                  <span className="text-rose-700">Try again! Đáp án đúng là: {currentCard.vi}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuizIndex((i) => i + 1);
                  setQuizFeedback(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Từ tiếp theo →</span>
              </button>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setQuizIndex(0);
                setQuizScore(0);
                setQuizFeedback(null);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Chơi lại từ đầu</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
