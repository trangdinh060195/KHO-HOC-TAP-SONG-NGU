import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  Mic,
  PenTool,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { VN_LESSONS, VN_TOPICS } from '../data/vietnameseCurriculum';
import { StudentProgress, VnLesson } from '../types';
import { playCelebrateSound, playSuccessSound, speakText, stopSpeaking } from '../utils/audio';
import { exportWorksheetToWord } from '../utils/exporters';
import { BilingualQuestionBox } from './BilingualQuestionBox';

interface VietnameseAdventureProps {
  progress: StudentProgress;
  lessonNotes: Record<string, string>;
  onCompleteLesson: (lessonId: string, starsEarned: number) => void;
  onRecordAnswer: (isCorrect: boolean, lessonId: string, lessonTitle: string) => void;
  onSaveWriting: (lessonId: string, lessonTitleVi: string, text: string) => void;
  onLessonOpen: (lesson: VnLesson) => void;
  onAudioPlay: (text: string) => void;
}

type VnTab = 'reading' | 'grammar' | 'writing' | 'speaking' | 'extensive';

export const VietnameseAdventure: React.FC<VietnameseAdventureProps> = ({
  progress,
  lessonNotes,
  onCompleteLesson,
  onRecordAnswer,
  onSaveWriting,
  onLessonOpen,
  onAudioPlay,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLesson, setActiveLesson] = useState<VnLesson | null>(null);
  const [activeTab, setActiveTab] = useState<VnTab>('reading');
  const [dictationInput, setDictationInput] = useState('');
  const [dictationFeedback, setDictationFeedback] = useState<string | null>(null);
  const [paragraphInput, setParagraphInput] = useState('');
  const [savedWritingToast, setSavedWritingToast] = useState(false);

  const filteredLessons = useMemo(() => {
    return VN_LESSONS.filter((l) => {
      const matchTopic = selectedTopicId === 'all' || l.topicId === selectedTopicId;
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        l.titleVi.toLowerCase().includes(q) ||
        l.titleEn.toLowerCase().includes(q) ||
        String(l.number) === q ||
        `tuần ${l.week}`.includes(q);
      return matchTopic && matchQ;
    });
  }, [selectedTopicId, searchQuery]);

  const openLesson = (lesson: VnLesson) => {
    stopSpeaking();
    setActiveLesson(lesson);
    setActiveTab('reading');
    setDictationInput('');
    setDictationFeedback(null);
    setParagraphInput('');
    setSavedWritingToast(false);
    onLessonOpen(lesson);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activeLesson) {
    const topic = VN_TOPICS.find((t) => t.id === activeLesson.topicId);
    const isCompleted = progress.completedVnLessons.includes(activeLesson.id);
    const teacherNote = lessonNotes[activeLesson.id];

    const handleCheckDictation = () => {
      const target = activeLesson.writing.dictationTextVi.trim().toLowerCase().replace(/\s+/g, ' ');
      const actual = dictationInput.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!actual) return;
      const tWords = target.split(' ');
      const aWords = actual.split(' ');
      let ok = 0;
      tWords.forEach((w, i) => {
        if (aWords[i] === w) ok += 1;
      });
      const pct = Math.round((ok / Math.max(1, tWords.length)) * 100);
      if (pct >= 85) {
        playSuccessSound();
        setDictationFeedback(`Excellent! Em viết chính tả chính xác ${pct}%! Chữ viết rất cẩn thận.`);
      } else {
        setDictationFeedback(`Em viết đúng ${pct}%. Hãy nghe đọc mẫu lại và đối chiếu dấu câu, viết hoa nhé!`);
      }
      onRecordAnswer(pct >= 85, activeLesson.id, activeLesson.titleVi);
    };

    const handleSaveParagraph = () => {
      if (paragraphInput.trim().length < 15) return;
      onSaveWriting(activeLesson.id, activeLesson.titleVi, paragraphInput.trim());
      playSuccessSound();
      setSavedWritingToast(true);
    };

    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveLesson(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Danh sách 32 bài Tiếng Việt 3</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportWorksheetToWord(
                `Bài ${activeLesson.number}: ${activeLesson.titleVi}`,
                `Lesson ${activeLesson.number}: ${activeLesson.titleEn}`,
                'Môn Tiếng Việt lớp 3 (Tập 1)',
                [
                  ...activeLesson.readingQuestions,
                  ...activeLesson.wordsAndSentencesQuestions,
                  ...activeLesson.writing.spellingExercises,
                ]
              )
            }
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Xuất phiếu ôn tập Word (.doc)</span>
          </button>
        </div>

        {/* Lesson Header */}
        <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                {topic?.titleVi} · Tuần {activeLesson.week} · Bài {activeLesson.number}/32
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
              <span>Listen EN</span>
            </button>
          </div>

          {teacherNote && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
              <div className="font-bold text-xs uppercase tracking-wide text-emerald-700">
                Dặn dò từ Cô Tán Thị Diệp
              </div>
              <p className="mt-1">{teacherNote}</p>
            </div>
          )}

          {/* 5 Skill Tabs */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {[
              { id: 'reading' as VnTab, vi: '1. Đọc & Đọc hiểu', en: 'Reading' },
              { id: 'grammar' as VnTab, vi: '2. Luyện từ và câu', en: 'Words & Sentences' },
              { id: 'writing' as VnTab, vi: '3. Viết & Chính tả', en: 'Writing' },
              { id: 'speaking' as VnTab, vi: '4. Nói và nghe', en: 'Speaking' },
              { id: 'extensive' as VnTab, vi: '5. Đọc mở rộng', en: 'Extensive Reading' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.vi}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: READING */}
        {activeTab === 'reading' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">{activeLesson.readingTitleVi}</h2>
                  <p className="text-xs text-slate-500">Văn bản Tiếng Việt chuẩn chương trình (giữ nguyên tiếng Việt)</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      speakText(activeLesson.readingPassageVi, 'vi-VN');
                      onAudioPlay(activeLesson.readingTitleVi);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    <span>Nghe đọc bài</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => stopSpeaking()}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Dừng đọc
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-amber-200/60 p-5 text-[17px] leading-[1.8] text-slate-900 whitespace-pre-line">
                {activeLesson.readingPassageVi}
              </div>

              <p className="mt-3 text-sm italic text-slate-600">
                Ghi chú ý nghĩa: {activeLesson.readingNoteVi}
              </p>

              {/* Difficult words */}
              <div className="mt-4">
                <h3 className="text-sm font-bold text-slate-800 mb-2">Từ ngữ cần chú ý · Vocabulary Hints</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {activeLesson.difficultWords.map((dw, idx) => (
                    <div key={idx} className="rounded-xl bg-white border border-slate-200 p-3 text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-800">{dw.word}</span>
                        <button
                          type="button"
                          onClick={() => speakText(dw.enHint, 'en-US')}
                          className="text-xs font-semibold text-sky-700 hover:underline cursor-pointer"
                        >
                          {dw.enHint} 🔊
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{dw.meaningVi}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                Câu hỏi đọc hiểu song ngữ · Reading Comprehension
              </h3>
              {activeLesson.readingQuestions.map((q, idx) => (
                <BilingualQuestionBox
                  key={q.id}
                  question={q}
                  index={idx}
                  onAnswered={(ok) => onRecordAnswer(ok, activeLesson.id, activeLesson.titleVi)}
                  onAudioPlay={onAudioPlay}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: WORDS & SENTENCES */}
        {activeTab === 'grammar' && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Luyện từ và câu · Words & Sentences
            </h2>
            {activeLesson.wordsAndSentencesQuestions.map((q, idx) => (
              <BilingualQuestionBox
                key={q.id}
                question={q}
                index={idx}
                onAnswered={(ok) => onRecordAnswer(ok, activeLesson.id, activeLesson.titleVi)}
                onAudioPlay={onAudioPlay}
              />
            ))}
          </div>
        )}

        {/* TAB 3: WRITING & DICTATION */}
        {activeTab === 'writing' && (
          <div className="space-y-6">
            {/* Capital letter guide */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-amber-100 border border-amber-300 text-4xl font-extrabold text-amber-900">
                {activeLesson.writing.capitalLetter}
              </div>
              <div className="flex-1 min-w-[220px]">
                <h3 className="text-base font-bold text-slate-900">Luyện viết chữ hoa · Capital Letter</h3>
                <p className="mt-1 text-sm text-slate-700">{activeLesson.writing.capitalGuideVi}</p>
                <p className="mt-0.5 text-xs italic text-sky-700">{activeLesson.writing.capitalGuideEn}</p>
              </div>
            </div>

            {/* Audio Dictation */}
            <div className="rounded-2xl border border-sky-200 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Nghe – viết chính tả: {activeLesson.writing.dictationTitleVi}
                  </h3>
                  <p className="text-xs italic text-sky-700">
                    Listen to the Vietnamese dictation and type accurately below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    speakText(activeLesson.writing.dictationTextVi, 'vi-VN');
                    onAudioPlay(activeLesson.writing.dictationTitleVi);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>Nghe đọc mẫu</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={dictationInput}
                onChange={(e) => setDictationInput(e.target.value)}
                placeholder="Gõ lại đoạn văn em vừa nghe vào đây..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-base focus:border-sky-500 focus:bg-white focus:outline-none"
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCheckDictation}
                  className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  Kiểm tra chính tả
                </button>
                <details className="text-xs text-slate-500">
                  <summary className="cursor-pointer font-semibold text-sky-700">Xem đoạn mẫu đối chiếu</summary>
                  <p className="mt-1.5 rounded-lg bg-amber-50 p-2.5 text-slate-800">{activeLesson.writing.dictationTextVi}</p>
                </details>
              </div>
              {dictationFeedback && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm font-medium text-emerald-900">
                  {dictationFeedback}
                </div>
              )}
            </div>

            {/* Spelling Exercises */}
            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900">Bài tập chính tả · Spelling Practice</h3>
              {activeLesson.writing.spellingExercises.map((q, idx) => (
                <BilingualQuestionBox
                  key={q.id}
                  question={q}
                  index={idx}
                  onAnswered={(ok) => onRecordAnswer(ok, activeLesson.id, activeLesson.titleVi)}
                  onAudioPlay={onAudioPlay}
                />
              ))}
            </div>

            {/* Paragraph Writing */}
            <div className="rounded-2xl border border-amber-200 bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                <PenTool className="h-5 w-5 text-amber-600" />
                <span>Viết đoạn văn gửi Cô Tán Thị Diệp chấm bài</span>
              </div>
              <p className="text-sm font-semibold text-slate-800">{activeLesson.writing.paragraphPromptVi}</p>
              <p className="text-xs italic text-sky-700">{activeLesson.writing.paragraphPromptEn}</p>
              <div className="rounded-xl bg-amber-50/70 p-3 text-xs text-slate-700">
                <span className="font-bold">Gợi ý dàn ý: </span>
                {activeLesson.writing.sampleOutlineVi.join(' · ')}
              </div>
              <textarea
                rows={5}
                value={paragraphInput}
                onChange={(e) => {
                  setParagraphInput(e.target.value);
                  setSavedWritingToast(false);
                }}
                placeholder="Viết đoạn văn 4–6 câu của em vào đây..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-base leading-relaxed focus:border-amber-500 focus:bg-white focus:outline-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleSaveParagraph}
                  disabled={paragraphInput.trim().length < 15}
                  className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-40 cursor-pointer"
                >
                  Nộp bài viết cho cô Tán Thị Diệp
                </button>
                {savedWritingToast && (
                  <span className="text-xs font-bold text-emerald-700">
                    ✓ Đã lưu bài viết! Cô Tán Thị Diệp có thể xem và nhận xét tại Góc giáo viên.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SPEAKING & LISTENING */}
        {activeTab === 'speaking' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Mic className="h-5 w-5 text-sky-600" />
              <span>Nói và nghe · Speaking & Listening</span>
            </div>
            <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-4">
              <p className="text-base font-bold text-slate-900">{activeLesson.speakingAndListening.promptVi}</p>
              <p className="text-sm italic text-sky-700 mt-1">{activeLesson.speakingAndListening.promptEn}</p>
            </div>
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-slate-800">Câu hỏi gợi ý tập nói theo nhóm / cùng bố mẹ:</h3>
              {activeLesson.speakingAndListening.guidingQuestions.map((gq, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{idx + 1}. {gq.vi}</p>
                    <p className="text-xs italic text-sky-700 mt-0.5">{gq.en}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(gq.en, 'en-US')}
                    className="rounded-lg border border-sky-200 bg-white p-2 text-sky-700 hover:bg-sky-50 cursor-pointer shrink-0"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: EXTENSIVE READING */}
        {activeTab === 'extensive' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Đọc mở rộng · {activeLesson.extensiveReading.genreVi}
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                {activeLesson.extensiveReading.titleVi}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-800 whitespace-pre-line">
                {activeLesson.extensiveReading.contentVi}
              </p>
            </div>
            <BilingualQuestionBox
              question={activeLesson.extensiveReading.question}
              onAnswered={(ok) => onRecordAnswer(ok, activeLesson.id, activeLesson.titleVi)}
              onAudioPlay={onAudioPlay}
            />
          </div>
        )}

        {/* Complete lesson footer */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-base font-bold text-emerald-950">
              {isCompleted ? 'Em đã hoàn thành bài Tiếng Việt này!' : 'Đánh dấu hoàn thành bài học để nhận 10 ★'}
            </div>
            <div className="text-xs italic text-emerald-800">
              Complete this Vietnamese lesson to collect stars!
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playCelebrateSound();
              onCompleteLesson(activeLesson.id, isCompleted ? 2 : 10);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isCompleted ? 'Ghi nhận ôn lại (+2 ★)' : 'Hoàn thành bài học (+10 ★)'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Kết nối tri thức với cuộc sống · Tiếng Việt 3 Tập 1
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Tiếng Việt 3 – Vietnamese Adventure (32 bài)
          </h1>
          <p className="text-sm italic text-sky-700">
            4 Themes · 18 Weeks · 32 Official Lessons · 5 Core Language Skills
          </p>
        </div>
        <div className="text-sm font-bold text-slate-700 font-mono-num">
          Đã hoàn thành: <span className="text-amber-700">{progress.completedVnLessons.length} / 32</span> bài
        </div>
      </div>

      {/* Theme filter & search */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên bài, số bài hoặc tuần (ví dụ: Ngày gặp lại, Tuần 5, 12)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopicId('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              selectedTopicId === 'all'
                ? 'bg-amber-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Tất cả 4 chủ điểm (32 bài)
          </button>
          {VN_TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTopicId(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                selectedTopicId === t.id
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {t.titleVi} ({t.weeksLabel})
            </button>
          ))}
        </div>
      </div>

      {/* Lessons grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLessons.map((lesson) => {
          const done = progress.completedVnLessons.includes(lesson.id);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => openLesson(lesson)}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-amber-400 hover:shadow-sm transition cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="font-mono-num text-amber-700">Tuần {lesson.week} · Bài {lesson.number}</span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                      <CheckCircle2 className="h-4 w-4" />
                      Xong
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900">{lesson.titleVi}</h3>
                <p className="mt-1 text-xs italic text-sky-700">{lesson.titleEn}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                  Đọc · LTVC · Viết · Nói
                </span>
                <span className="font-bold text-amber-700">Mở bài →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
