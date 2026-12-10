import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { ALL_MATH_LESSONS, generateDynamicBilingualMathQuestion, MATH_TOPICS } from '../data/mathCurriculum';
import { BilingualQuestion, GENERATED_IMAGES, MathLesson } from '../types';
import { useLearning } from '../context/LearningContext';
import { MathInteractiveLab } from './MathInteractiveLabs';
import { QuestionCard } from './QuestionCard';
import { playFeedbackSound, speakText } from '../lib/audio';
import { trackAnalyticsEvent } from '../lib/analytics';

export function MathAdventureSection({ practiceOnly = false }: { practiceOnly?: boolean }) {
  const { progress, recordAnswer, completeMathLesson, setMathyMessage, searchQuery } = useLearning();
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [activeLesson, setActiveLesson] = useState<MathLesson | null>(null);
  const [lessonTab, setLessonTab] = useState<'learn' | 'practice'>('learn');
  const [qIndex, setQIndex] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionWrong, setSessionWrong] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  // Practice Room state (dynamic bilingual generator)
  const [practiceMode, setPracticeMode] = useState<'mixed' | 'within20' | 'within100' | 'measure'>('mixed');
  const [practiceQuestions, setPracticeQuestions] = useState<BilingualQuestion[]>(() =>
    Array.from({ length: 6 }, () => generateDynamicBilingualMathQuestion('mixed'))
  );

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MATH_TOPICS.filter((t) => selectedTopicId === 'all' || t.id === selectedTopicId)
      .map((topic) => ({
        ...topic,
        lessons: topic.lessons.filter(
          (l) =>
            !q ||
            l.titleVi.toLowerCase().includes(q) ||
            l.titleEn.toLowerCase().includes(q) ||
            l.summaryVi.toLowerCase().includes(q)
        ),
      }))
      .filter((t) => t.lessons.length > 0);
  }, [selectedTopicId, searchQuery]);

  const startLesson = (lesson: MathLesson) => {
    trackAnalyticsEvent({
      eventName: 'lesson_view',
      section: 'math',
      subject: 'math',
      targetId: lesson.id,
      targetLabel: lesson.titleVi,
      durationSec: 30,
    });
    setActiveLesson(lesson);
    setLessonTab('learn');
    setQIndex(0);
    setSessionCorrect(0);
    setSessionWrong(0);
    setSessionDone(false);
    setMathyMessage({
      vi: `Chào mừng em đến với ${lesson.titleVi}! Hãy khám phá hình ảnh trước rồi làm bài tập nhé.`,
      en: `Welcome to ${lesson.titleEn}! Explore the visual lab first, then practice.`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startDynamicPractice = (mode: 'mixed' | 'within20' | 'within100' | 'measure') => {
    trackAnalyticsEvent({
      eventName: 'exercise_start',
      section: 'practice',
      subject: 'math',
      targetId: `practice-${mode}`,
      targetLabel: `Luyện tập Toán (${mode})`,
      durationSec: 10,
    });
    setPracticeMode(mode);
    setPracticeQuestions(Array.from({ length: 6 }, () => generateDynamicBilingualMathQuestion(mode)));
    setQIndex(0);
    setSessionCorrect(0);
    setSessionWrong(0);
    setSessionDone(false);
  };

  // === DYNAMIC PRACTICE ROOM MODE ===
  if (practiceOnly) {
    const currentQ = practiceQuestions[qIndex];
    const total = practiceQuestions.length;
    const pct = total > 0 ? Math.round((sessionCorrect / total) * 100) : 0;

    return (
      <div className="space-y-8">
        <div className="bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Phòng Luyện Tập Toán Song Ngữ
            </h2>
            <p className="text-sm italic text-sky-800 mt-1">
              Bilingual Math Practice Room · Every generated question includes Vietnamese &amp; English
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl">
            {(
              [
                ['mixed', 'Tổng hợp / Mixed'],
                ['within20', 'Phạm vi 20'],
                ['within100', 'Có nhớ 100'],
                ['measure', 'kg & lít'],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => startDynamicPractice(m)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  practiceMode === m ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {sessionDone ? (
          <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-5">
            <h3 className="text-2xl font-bold text-slate-900">Hoàn thành lượt luyện tập!</h3>
            <p className="text-sm italic text-emerald-800">Practice session completed! Well done!</p>
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <span className="block text-xs text-slate-600">Đúng · Correct</span>
                <span className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">{sessionCorrect}</span>
              </div>
              <div className="rounded-xl bg-orange-50 border border-orange-200 p-4">
                <span className="block text-xs text-slate-600">Cần xem lại</span>
                <span className="font-mono text-2xl font-bold text-orange-700 tabular-nums">{sessionWrong}</span>
              </div>
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-4">
                <span className="block text-xs text-slate-600">Tỉ lệ · Rate</span>
                <span className="font-mono text-2xl font-bold text-sky-700 tabular-nums">{pct}%</span>
              </div>
            </div>
            <p className="text-sm text-slate-700 max-w-lg mx-auto">
              {pct >= 80
                ? 'Nhận xét: Em tính toán rất chắc chắn và phản xạ nhanh! Hãy thử thêm trò chơi học tập nhé.'
                : 'Nhận xét: Em đã rất cố gắng! Gợi ý luyện thêm Bảng cộng/trừ qua 10 và đặt tính thẳng cột.'}
            </p>
            <button
              type="button"
              onClick={() => startDynamicPractice(practiceMode)}
              className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Tạo bộ câu hỏi mới / New Practice Set</span>
            </button>
          </div>
        ) : (
          currentQ && (
            <QuestionCard
              question={currentQ}
              indexNumber={qIndex + 1}
              totalQuestions={total}
              isLast={qIndex === total - 1}
              onAnswered={(ok) => {
                recordAnswer(ok, `practice-${practiceMode}`);
                if (ok) setSessionCorrect((c) => c + 1);
                else setSessionWrong((w) => w + 1);
              }}
              onNext={() => {
                if (qIndex < total - 1) {
                  setQIndex((i) => i + 1);
                } else {
                  setSessionDone(true);
                  playFeedbackSound('celebrate');
                }
              }}
            />
          )
        )}
      </div>
    );
  }

  // === ACTIVE LESSON DETAIL VIEW ===
  if (activeLesson) {
    const questions = activeLesson.questions;
    const total = questions.length;
    const pct = total > 0 ? Math.round((sessionCorrect / total) * 100) : 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-slate-700 font-semibold text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Danh sách 36 bài Toán / All Math Lessons</span>
          </button>

          <div className="flex gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setLessonTab('learn')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
                lessonTab === 'learn' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              1. Khám phá / Explore
            </button>
            <button
              type="button"
              onClick={() => setLessonTab('practice')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
                lessonTab === 'practice' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'
              }`}
            >
              2. Luyện tập / Practice ({total})
            </button>
          </div>
        </div>

        {/* Lesson Header */}
        <div className="bg-white border border-sky-200 rounded-2xl p-6 sm:p-8">
          <p className="text-xs text-slate-500 font-medium">
            Toán 2 – Tập một · Kết nối tri thức với cuộc sống
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {activeLesson.titleVi}
          </h2>
          <p className="text-base italic text-sky-800 mt-1">{activeLesson.titleEn}</p>
          <p className="text-sm text-slate-600 mt-3">{activeLesson.summaryVi}</p>
          <p className="text-xs italic text-slate-500 mt-0.5">{activeLesson.summaryEn}</p>
        </div>

        {lessonTab === 'learn' ? (
          <div className="space-y-6">
            {/* Visual Interactive Manipulative Lab */}
            <MathInteractiveLab type={activeLesson.interactiveLab} />

            {/* Concept Steps */}
            <div className="grid md:grid-cols-2 gap-4">
              {activeLesson.conceptSteps.map((step, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
                  <h3 className="font-bold text-slate-900 text-lg">
                    0{i + 1}. {step.titleVi}
                  </h3>
                  <p className="text-xs italic text-sky-800">{step.titleEn}</p>
                  <p className="text-sm text-slate-700 leading-relaxed pt-1">{step.bodyVi}</p>
                  <p className="text-xs italic text-slate-500 leading-relaxed">{step.bodyEn}</p>
                </div>
              ))}
            </div>

            {/* English Vocab in this Lesson */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Từ vựng tiếng Anh của bài học</h3>
                <p className="text-xs italic text-sky-800">Key English Math Vocabulary · Tap to listen</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activeLesson.vocabWords.map((v) => (
                  <button
                    key={v.en}
                    type="button"
                    onClick={() => speakText(v.en, 'en-US')}
                    className="p-4 rounded-xl bg-sky-50/70 border border-sky-200 hover:bg-sky-100 text-left transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sky-900 text-sm">{v.en}</span>
                      <Volume2 className="w-4 h-4 text-sky-600 shrink-0" />
                    </div>
                    <span className="block text-xs text-slate-600">{v.vi}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setLessonTab('practice');
                  playFeedbackSound('click');
                }}
                className="px-7 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Bắt đầu Luyện tập / Start Practice</span>
              </button>
            </div>
          </div>
        ) : sessionDone ? (
          <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-5">
            <Sparkles className="w-10 h-10 text-amber-500 mx-auto" />
            <div>
              <h3 className="text-2xl font-bold text-slate-900">
                Tuyệt vời! Em đã hoàn thành {activeLesson.titleVi}
              </h3>
              <p className="text-sm italic text-emerald-800 mt-1">
                Wonderful! You completed {activeLesson.titleEn}! (+10 Stars)
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <span className="block text-xs text-slate-600">Câu đúng · Correct</span>
                <span className="font-mono text-2xl font-bold text-emerald-700 tabular-nums">{sessionCorrect}</span>
              </div>
              <div className="rounded-xl bg-orange-50 border border-orange-200 p-4">
                <span className="block text-xs text-slate-600">Chưa đúng · Missed</span>
                <span className="font-mono text-2xl font-bold text-orange-700 tabular-nums">{sessionWrong}</span>
              </div>
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-4">
                <span className="block text-xs text-slate-600">Hoàn thành · Score</span>
                <span className="font-mono text-2xl font-bold text-sky-700 tabular-nums">{pct}%</span>
              </div>
            </div>
            <p className="text-sm text-slate-700 max-w-lg mx-auto">
              {pct >= 80
                ? 'Nhận xét: Em nắm rất vững kiến thức bài học này! Hãy bước sang bài tiếp theo nhé.'
                : 'Nhận xét: Em đã hoàn thành bài học! Hãy mở lại phần Khám phá để luyện thêm cho thật chắc nhé.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setQIndex(0);
                  setSessionCorrect(0);
                  setSessionWrong(0);
                  setSessionDone(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm cursor-pointer"
              >
                Làm lại / Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = ALL_MATH_LESSONS.find((l) => l.number === activeLesson.number + 1);
                  if (next) startLesson(next);
                  else setActiveLesson(null);
                }}
                className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm cursor-pointer"
              >
                Bài tiếp theo / Next Lesson
              </button>
            </div>
          </div>
        ) : (
          <QuestionCard
            question={questions[qIndex]}
            indexNumber={qIndex + 1}
            totalQuestions={total}
            isLast={qIndex === total - 1}
            onAnswered={(ok) => {
              recordAnswer(ok, activeLesson.topicId);
              if (ok) setSessionCorrect((c) => c + 1);
              else setSessionWrong((w) => w + 1);
            }}
            onNext={() => {
              if (qIndex < total - 1) {
                setQIndex((i) => i + 1);
              } else {
                setSessionDone(true);
                completeMathLesson(activeLesson.id, 10);
                playFeedbackSound('celebrate');
              }
            }}
          />
        )}
      </div>
    );
  }

  // === MATH CURRICULUM HUB (7 TOPICS · 36 LESSONS) ===
  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-white border border-sky-200 rounded-2xl overflow-hidden grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-xs font-semibold text-sky-700">
            Sách giáo khoa Toán 2 – Tập một · Kết nối tri thức với cuộc sống
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            Học Toán Song Ngữ – Math Adventure
          </h2>
          <p className="text-sm sm:text-base italic text-sky-800">
            7 Topics · 36 Interactive Bilingual Lessons · Grade 2 Semester 1
          </p>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Khám phá đầy đủ 7 chủ đề Toán lớp 2 với mô hình trực quan, từ vựng tiếng Anh theo chủ đề và bài tập song ngữ có âm thanh hướng dẫn.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span>
              Đã hoàn thành: <strong className="font-mono text-sky-700">{progress.completedMathLessons.length}/36</strong> bài
            </span>
            <span aria-hidden="true">·</span>
            <span>Mọi câu hỏi đều có tiếng Anh &amp; nút nghe phát âm</span>
          </div>
        </div>
        <div className="lg:col-span-5 bg-sky-50 min-h-[220px]">
          <img
            src={GENERATED_IMAGES.mathBanner}
            alt="Minh họa học Toán lớp 2"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Topic Filter Bar */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setSelectedTopicId('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            selectedTopicId === 'all' ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Tất cả 7 Chủ đề / All
        </button>
        {MATH_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTopicId(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedTopicId === t.id ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chủ đề {t.number}
          </button>
        ))}
      </div>

      {/* Topics & Lessons List */}
      <div className="space-y-8">
        {filteredTopics.map((topic) => (
          <section key={topic.id} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold text-sky-700">Chủ đề {topic.number} · Topic {topic.number}</p>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">{topic.titleVi}</h3>
                <p className="text-sm italic text-sky-800">{topic.titleEn}</p>
              </div>
              <p className="text-xs text-slate-500">
                Từ vựng: {topic.vocab.slice(0, 5).join(' · ')}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topic.lessons.map((lesson) => {
                const done = progress.completedMathLessons.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => startLesson(lesson)}
                    className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-5 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono font-semibold text-sky-700">Bài {lesson.number}</span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã xong
                          </span>
                        ) : (
                          <span>{lesson.questions.length} câu hỏi</span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 text-base leading-snug">
                        {lesson.titleVi.replace(/^Bài \d+:\s*/, '')}
                      </h4>
                      <p className="text-xs italic text-sky-800">
                        {lesson.titleEn.replace(/^Lesson \d+:\s*/, '')}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2">{lesson.summaryVi}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 pt-2 border-t border-slate-100">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Vào học ngay / Start Lesson</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
