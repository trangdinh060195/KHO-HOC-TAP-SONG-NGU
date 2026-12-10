import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { MATH_LESSONS, MATH_TOPICS } from '../data/mathCurriculum';
import { MathLesson, StudentProgress } from '../types';
import { playCelebrateSound, speakText } from '../utils/audio';
import { exportWorksheetToWord } from '../utils/exporters';
import { BilingualQuestionBox } from './BilingualQuestionBox';
import { MathVisualLab } from './MathVisualLab';

interface MathAdventureProps {
  progress: StudentProgress;
  lessonNotes: Record<string, string>;
  onCompleteLesson: (lessonId: string, starsEarned: number) => void;
  onRecordAnswer: (isCorrect: boolean, lessonId: string, lessonTitle: string) => void;
  onLessonOpen: (lesson: MathLesson) => void;
  onAudioPlay: (text: string) => void;
}

export const MathAdventure: React.FC<MathAdventureProps> = ({
  progress,
  lessonNotes,
  onCompleteLesson,
  onRecordAnswer,
  onLessonOpen,
  onAudioPlay,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLesson, setActiveLesson] = useState<MathLesson | null>(null);
  const [answeredMap, setAnsweredMap] = useState<Record<string, boolean>>({});

  const filteredLessons = useMemo(() => {
    return MATH_LESSONS.filter((l) => {
      const matchTopic = selectedTopicId === 'all' || l.topicId === selectedTopicId;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        l.titleVi.toLowerCase().includes(q) ||
        l.titleEn.toLowerCase().includes(q) ||
        String(l.number) === q;
      return matchTopic && matchQuery;
    });
  }, [selectedTopicId, searchQuery]);

  const openLesson = (lesson: MathLesson) => {
    setActiveLesson(lesson);
    setAnsweredMap({});
    onLessonOpen(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeLesson) {
    const topic = MATH_TOPICS.find((t) => t.id === activeLesson.topicId);
    const isCompleted = progress.completedMathLessons.includes(activeLesson.id);
    const correctCount = Object.values(answeredMap).filter(Boolean).length;
    const totalQ = activeLesson.questions.length;
    const teacherNote = lessonNotes[activeLesson.id];

    const handleQuestionAnswered = (qId: string, isCorrect: boolean) => {
      setAnsweredMap((prev) => ({ ...prev, [qId]: isCorrect }));
      onRecordAnswer(isCorrect, activeLesson.id, activeLesson.titleVi);
    };

    const handleFinishLesson = () => {
      playCelebrateSound();
      onCompleteLesson(activeLesson.id, isCompleted ? 2 : 10);
    };

    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Danh sách 44 bài Toán 3</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportWorksheetToWord(
                `Bài ${activeLesson.number}: ${activeLesson.titleVi}`,
                `Lesson ${activeLesson.number}: ${activeLesson.titleEn}`,
                'Môn Toán lớp 3 (Tập 1)',
                activeLesson.questions
              )
            }
            className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Xuất phiếu bài tập Word (.doc)</span>
          </button>
        </div>

        {/* Lesson Header */}
        <div className="rounded-3xl border border-sky-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                {topic?.titleVi} · Bài {activeLesson.number}/44
              </div>
              <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
                Bài {activeLesson.number}: {activeLesson.titleVi}
              </h1>
              <p className="mt-1 text-base italic text-sky-700">
                Lesson {activeLesson.number}: {activeLesson.titleEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                speakText(`Lesson ${activeLesson.number}. ${activeLesson.titleEn}`, 'en-US');
                onAudioPlay(activeLesson.titleEn);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>Nghe tên bài EN</span>
            </button>
          </div>

          {/* Objectives & Key Knowledge */}
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Mục tiêu bài học · Objectives</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {activeLesson.objectivesVi.map((obj, i) => (
                  <li key={i}>
                    <span>• {obj}</span>
                    <span className="block text-xs italic text-sky-700 ml-3">{activeLesson.objectivesEn[i]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-2">Kiến thức trọng tâm · Key Knowledge</h3>
              <ul className="space-y-1.5 text-sm text-slate-800">
                {activeLesson.keyKnowledgeVi.map((k, i) => (
                  <li key={i}>
                    <span>★ {k}</span>
                    <span className="block text-xs italic text-sky-800 ml-3">{activeLesson.keyKnowledgeEn[i]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {teacherNote && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
              <div className="font-bold text-xs uppercase tracking-wide text-emerald-700">
                Ghi chú từ Cô Tán Thị Diệp
              </div>
              <p className="mt-1">{teacherNote}</p>
            </div>
          )}
        </div>

        {/* Interactive Visual Model */}
        <MathVisualLab model={activeLesson.visualModel} defaultParam={activeLesson.visualDefaultParam} />

        {/* Bilingual Vocabulary & Worked Example */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Từ vựng Toán tiếng Anh · Math Vocabulary
            </h3>
            <div className="space-y-2.5">
              {activeLesson.vocabulary.map((v, i) => (
                <div
                  key={i}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div>
                    <div className="font-bold text-sky-800 text-sm">{v.en}</div>
                    <div className="text-sm font-medium text-slate-800">{v.vi}</div>
                    <div className="text-xs italic text-slate-500 mt-0.5">{v.exampleEn}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      speakText(`${v.en}. ${v.exampleEn}`, 'en-US');
                      onAudioPlay(v.en);
                    }}
                    className="rounded-lg border border-sky-200 bg-white p-2 text-sky-700 hover:bg-sky-50 cursor-pointer shrink-0"
                    title="Nghe phát âm tiếng Anh"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Ví dụ minh họa từng bước · Worked Example
            </h3>
            <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-4">
              <p className="font-semibold text-slate-900">{activeLesson.exampleVi}</p>
              <p className="text-sm italic text-sky-700 mt-1">{activeLesson.exampleEn}</p>
            </div>
            <ol className="mt-4 space-y-2.5">
              {activeLesson.exampleStepsVi.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-bold text-white font-mono-num">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-slate-800">{step}</p>
                    <p className="text-xs italic text-sky-700">{activeLesson.exampleStepsEn[i]}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Interactive Bilingual Practice Questions */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                Luyện tập tương tác song ngữ ({totalQ} câu)
              </h3>
              <p className="text-xs italic text-sky-700">
                Interactive Bilingual Practice — check each answer to earn stars!
              </p>
            </div>
            <div className="text-sm font-bold text-slate-700 font-mono-num">
              Đúng: <span className="text-emerald-700">{correctCount}/{totalQ}</span>
            </div>
          </div>

          {activeLesson.questions.map((q, idx) => (
            <BilingualQuestionBox
              key={q.id}
              question={q}
              index={idx}
              onAnswered={(ok) => handleQuestionAnswered(q.id, ok)}
              onAudioPlay={onAudioPlay}
            />
          ))}

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-base font-bold text-emerald-950">
                {isCompleted ? 'Em đã hoàn thành bài học này!' : 'Hoàn thành bài học để nhận 10 ngôi sao ★'}
              </div>
              <div className="text-xs italic text-emerald-800">
                {isCompleted ? 'Great job! You completed this lesson.' : 'Mark lesson complete to earn 10 stars!'}
              </div>
            </div>
            <button
              type="button"
              onClick={handleFinishLesson}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{isCompleted ? 'Lưu luyện tập thêm (+2 ★)' : 'Hoàn thành bài học (+10 ★)'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Kết nối tri thức với cuộc sống · Toán 3 Tập 1
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Toán 3 – Math Adventure (44 bài học)
          </h1>
          <p className="text-sm italic text-sky-700">
            7 Topics · 44 Official Lessons · Interactive Visual Models & Bilingual Exercises
          </p>
        </div>
        <div className="text-sm font-bold text-slate-700 font-mono-num">
          Đã hoàn thành: <span className="text-sky-700">{progress.completedMathLessons.length} / 44</span> bài
        </div>
      </div>

      {/* Topic selector & Search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh theo tên bài hoặc số bài (ví dụ: Bảng nhân 6, hình tròn, 18)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopicId('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              selectedTopicId === 'all'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả 7 chủ đề (44 bài)
          </button>
          {MATH_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTopicId(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                selectedTopicId === t.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Chủ đề {t.number}: {t.titleVi.replace(/^Chủ đề \d+:\s*/, '')}
            </button>
          ))}
        </div>
      </div>

      {/* Lessons grouped cleanly */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLessons.map((lesson) => {
          const done = progress.completedMathLessons.includes(lesson.id);
          const topic = MATH_TOPICS.find((t) => t.id === lesson.topicId);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => openLesson(lesson)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-sky-400 hover:shadow-sm transition cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                  <span className="font-mono-num text-sky-700">Bài {lesson.number} · Chủ đề {topic?.number}</span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <CheckCircle2 className="h-4 w-4" />
                      Xong
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                  {lesson.titleVi}
                </h3>
                <p className="mt-1 text-xs italic text-sky-700">{lesson.titleEn}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-sky-600" />
                  {lesson.questions.length} câu song ngữ
                </span>
                <span className="font-bold text-sky-700">Vào học →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
