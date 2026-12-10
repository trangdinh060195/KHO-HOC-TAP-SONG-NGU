import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eraser,
  Mic,
  PenTool,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { VIETNAMESE_TOPICS } from '../data/vietnameseCurriculum';
import { GENERATED_IMAGES, VietnameseLesson } from '../types';
import { useLearning } from '../context/LearningContext';
import { QuestionCard } from './QuestionCard';
import { playFeedbackSound, speakText, stopSpeaking } from '../lib/audio';
import { trackAnalyticsEvent } from '../lib/analytics';

type ViActivityTab = 'read' | 'write' | 'practice' | 'speak' | 'extend';

export function VietnameseAdventureSection() {
  const {
    progress,
    recordAnswer,
    completeViLesson,
    readingLogs,
    addReadingLog,
    setMathyMessage,
    searchQuery,
  } = useLearning();

  const [selectedTopicId, setSelectedTopicId] = useState<string>('all');
  const [activeLesson, setActiveLesson] = useState<VietnameseLesson | null>(null);
  const [tab, setTab] = useState<ViActivityTab>('read');

  // Reading highlight state
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);
  const [readQIdx, setReadQIdx] = useState(0);
  const [pracQIdx, setPracQIdx] = useState(0);

  // Writing ô ly canvas & notebook state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [typedWriting, setTypedWriting] = useState('');
  const [writingSaved, setWritingSaved] = useState(false);

  // Speaking Voice Recorder (MediaRecorder)
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Extensive Reading Log form
  const [logTitle, setLogTitle] = useState('');
  const [logDetail, setLogDetail] = useState('');
  const [logSubmitted, setLogSubmitted] = useState(false);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return VIETNAMESE_TOPICS.filter((t) => selectedTopicId === 'all' || t.id === selectedTopicId)
      .map((topic) => ({
        ...topic,
        lessons: topic.lessons.filter(
          (l) =>
            !q ||
            l.titleVi.toLowerCase().includes(q) ||
            l.titleEn.toLowerCase().includes(q) ||
            l.readingTitle.toLowerCase().includes(q)
        ),
      }))
      .filter((t) => t.lessons.length > 0);
  }, [selectedTopicId, searchQuery]);

  const openLesson = (lesson: VietnameseLesson) => {
    stopSpeaking();
    trackAnalyticsEvent({
      eventName: 'lesson_view',
      section: 'vietnamese',
      subject: 'vietnamese',
      targetId: lesson.id,
      targetLabel: lesson.titleVi,
      durationSec: 30,
    });
    setActiveLesson(lesson);
    setTab('read');
    setActiveSentenceIdx(null);
    setReadQIdx(0);
    setPracQIdx(0);
    setTypedWriting('');
    setWritingSaved(false);
    setAudioUrl(null);
    setMicError(null);
    setLogTitle(lesson.extensiveReading.titleVi);
    setLogDetail('');
    setLogSubmitted(false);
    setMathyMessage({
      vi: `Cùng đọc bài "${lesson.titleVi}" thật diễn cảm và trả lời câu hỏi song ngữ nhé!`,
      en: `Let's read "${lesson.titleEn}" carefully and answer the bilingual questions!`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sentence-by-sentence Vietnamese audio reader
  const readPassageAloud = (sentences: string[], startIndex = 0) => {
    if (startIndex >= sentences.length) {
      setActiveSentenceIdx(null);
      return;
    }
    setActiveSentenceIdx(startIndex);
    speakText(sentences[startIndex], 'vi-VN', () => {
      if (startIndex + 1 < sentences.length) {
        readPassageAloud(sentences, startIndex + 1);
      } else {
        setActiveSentenceIdx(null);
      }
    });
  };

  // Ô ly Canvas drawing handlers
  const getCanvasPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    isDrawingRef.current = true;
    const { x, y } = getCanvasPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Voice recording handlers
  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Trình duyệt hiện chưa hỗ trợ ghi âm trực tiếp. Em có thể tập nói to cùng bố mẹ nhé!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Không thể truy cập micro. Hãy cấp quyền micro cho trình duyệt hoặc luyện nói trực tiếp nhé.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      playFeedbackSound('correct');
    }
  };

  const handleReadingLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLesson || !logTitle.trim() || !logDetail.trim()) return;
    await addReadingLog({
      bookTitle: logTitle,
      favoriteDetail: logDetail,
      lessonId: activeLesson.id,
    });
    setLogSubmitted(true);
    completeViLesson(activeLesson.id, 10);
    playFeedbackSound('celebrate');
  };

  // === ACTIVE VIETNAMESE LESSON (5 AUTHENTIC TEXTBOOK ACTIVITIES) ===
  if (activeLesson) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveLesson(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-orange-300 text-slate-700 font-semibold text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Tiếng Việt 2 / Back</span>
          </button>

          <button
            type="button"
            onClick={() => {
              completeViLesson(activeLesson.id, 10);
              playFeedbackSound('celebrate');
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Đánh dấu hoàn thành / Complete</span>
          </button>
        </div>

        {/* Lesson Header */}
        <div className="bg-white border border-orange-200 rounded-2xl p-6 sm:p-8">
          <p className="text-xs font-semibold text-orange-700">
            Tiếng Việt 2 – Tập một · Tuần {activeLesson.week} · Kết nối tri thức với cuộc sống
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{activeLesson.titleVi}</h2>
          <p className="text-base italic text-sky-800 mt-1">{activeLesson.titleEn}</p>
        </div>

        {/* 5 Textbook Activity Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl">
          {(
            [
              ['read', '1. Đọc / Reading'],
              ['write', '2. Viết / Writing'],
              ['practice', '3. Luyện tập / Practice'],
              ['speak', '4. Nói & Nghe / Speaking'],
              ['extend', '5. Đọc mở rộng / Extensive'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                stopSpeaking();
                setTab(id);
                playFeedbackSound('click');
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === id ? 'bg-white text-orange-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TAB 1: ĐỌC – READING */}
        {tab === 'read' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{activeLesson.readingTitle}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{activeLesson.readingSourceNote}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => readPassageAloud(activeLesson.readingSentences, 0)}
                    className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Nghe đọc mẫu / Listen</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setActiveSentenceIdx(null);
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Dừng</span>
                  </button>
                </div>
              </div>

              {/* Large readable Vietnamese text with sentence click highlight */}
              <div className="space-y-3 text-lg sm:text-xl leading-relaxed text-slate-900">
                {activeLesson.readingSentences.map((sentence, idx) => (
                  <p
                    key={idx}
                    onClick={() => {
                      setActiveSentenceIdx(idx);
                      speakText(sentence, 'vi-VN', () => setActiveSentenceIdx(null));
                    }}
                    className={`p-3 rounded-xl transition-colors cursor-pointer ${
                      activeSentenceIdx === idx
                        ? 'bg-amber-100 text-slate-950 font-medium'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-mono text-slate-400 mr-2 select-none">{idx + 1}.</span>
                    {sentence}
                  </p>
                ))}
              </div>
              <p className="text-xs text-slate-500">
                Mẹo: Nhấn vào từng câu để đánh dấu và nghe đọc chậm từng câu. · Tip: Tap any sentence to highlight and listen.
              </p>
            </div>

            {/* Bilingual Reading Comprehension Questions */}
            {activeLesson.readingQuestions[readQIdx] && (
              <QuestionCard
                question={activeLesson.readingQuestions[readQIdx]}
                indexNumber={readQIdx + 1}
                totalQuestions={activeLesson.readingQuestions.length}
                isLast={readQIdx === activeLesson.readingQuestions.length - 1}
                onAnswered={(ok) => recordAnswer(ok, activeLesson.topicId)}
                onNext={() => {
                  if (readQIdx < activeLesson.readingQuestions.length - 1) {
                    setReadQIdx((i) => i + 1);
                  } else {
                    setTab('write');
                    playFeedbackSound('celebrate');
                  }
                }}
              />
            )}
          </div>
        )}

        {/* TAB 2: VIẾT – WRITING (Ô ly grid paper + Dictation + Spelling) */}
        {tab === 'write' && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Capital Letter Guide */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <p className="text-xs font-semibold text-orange-700">Luyện viết chữ hoa · Capital Letter</p>
                <div className="h-36 oly-grid-paper rounded-xl border border-sky-300 flex items-center justify-center">
                  <span className="font-display text-7xl font-bold text-sky-900 select-none">
                    {activeLesson.writing.capitalLetter}
                  </span>
                </div>
                <p className="text-sm text-slate-800">{activeLesson.writing.capitalGuideVi}</p>
                <p className="text-xs italic text-sky-800">{activeLesson.writing.capitalGuideEn}</p>
              </div>

              {/* Interactive Ô Ly Drawing Canvas */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">Khung luyện viết ô ly trực tiếp</h3>
                    <p className="text-xs italic text-sky-800">Practice tracing capital letter "{activeLesson.writing.capitalLetter}" on 5-line grid paper</p>
                  </div>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Xóa bảng / Clear</span>
                  </button>
                </div>

                <canvas
                  ref={canvasRef}
                  width={680}
                  height={220}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="w-full h-52 oly-grid-paper rounded-xl border-2 border-sky-300 touch-none cursor-crosshair"
                />
              </div>
            </div>

            {/* Dictation & Short Paragraph Writing */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Nghe – viết &amp; Tập viết câu</h3>
                  <p className="text-sm text-slate-700 mt-0.5">🇻🇳 {activeLesson.writing.writingTaskVi}</p>
                  <p className="text-xs italic text-sky-800">🇬🇧 {activeLesson.writing.writingTaskEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(activeLesson.writing.dictationTextVi, 'vi-VN')}
                  className="px-4 py-2 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-100 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe đọc câu mẫu / Dictation</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={typedWriting}
                onChange={(e) => {
                  setTypedWriting(e.target.value);
                  setWritingSaved(false);
                }}
                placeholder="Viết bài của em vào trang vở ô ly này... / Write your sentences here..."
                className="w-full p-4 oly-grid-paper rounded-xl border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-lg leading-8 text-slate-900 font-medium"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {writingSaved ? 'Đã lưu bài viết của em! (+5 sao) · Saved!' : 'Hãy nhớ viết hoa đầu câu và đặt dấu chấm cuối câu.'}
                </span>
                <button
                  type="button"
                  disabled={!typedWriting.trim()}
                  onClick={() => {
                    setWritingSaved(true);
                    completeViLesson(activeLesson.id, 5);
                    playFeedbackSound('correct');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PenTool className="w-4 h-4" />
                  <span>Lưu bài viết / Save Writing</span>
                </button>
              </div>
            </div>

            {/* Bilingual Spelling Question */}
            <QuestionCard
              question={activeLesson.writing.spellingQuestion}
              indexNumber={1}
              totalQuestions={1}
              isLast
              onAnswered={(ok) => recordAnswer(ok, activeLesson.topicId)}
              onNext={() => setTab('practice')}
            />
          </div>
        )}

        {/* TAB 3: LUYỆN TẬP – PRACTICE */}
        {tab === 'practice' && activeLesson.practiceQuestions[pracQIdx] && (
          <QuestionCard
            question={activeLesson.practiceQuestions[pracQIdx]}
            indexNumber={pracQIdx + 1}
            totalQuestions={activeLesson.practiceQuestions.length}
            isLast={pracQIdx === activeLesson.practiceQuestions.length - 1}
            onAnswered={(ok) => recordAnswer(ok, activeLesson.topicId)}
            onNext={() => {
              if (pracQIdx < activeLesson.practiceQuestions.length - 1) {
                setPracQIdx((i) => i + 1);
              } else {
                setTab('speak');
                playFeedbackSound('celebrate');
              }
            }}
          />
        )}

        {/* TAB 4: NÓI VÀ NGHE – SPEAKING & LISTENING (Voice Recorder) */}
        {tab === 'speak' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 space-y-2">
              <p className="text-xs font-semibold text-amber-800">Quan sát tình huống · Look at the situation</p>
              <p className="text-base font-semibold text-slate-900">🇻🇳 {activeLesson.speaking.sceneDescriptionVi}</p>
              <p className="text-sm italic text-sky-800">🇬🇧 {activeLesson.speaking.sceneDescriptionEn}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">🇻🇳 {activeLesson.speaking.promptVi}</h3>
                  <p className="text-sm italic text-sky-800 mt-1">🇬🇧 {activeLesson.speaking.promptEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(activeLesson.speaking.promptEn, 'en-US')}
                  className="shrink-0 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500">Câu hỏi gợi ý / Guiding Questions</p>
              {activeLesson.speaking.guidingQuestions.map((gq, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">🇻🇳 {gq.vi}</p>
                    <p className="text-xs italic text-sky-800 mt-0.5">🇬🇧 {gq.en}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(gq.en, 'en-US')}
                    className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                    aria-label="Listen guiding question"
                  >
                    <Volume2 className="w-4 h-4 text-sky-700" />
                  </button>
                </div>
              ))}
            </div>

            {/* Real Browser Voice Recorder */}
            <div className="p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900">Ghi âm giọng nói của em</h4>
                  <p className="text-xs italic text-sky-800">Record your answer and listen back</p>
                </div>
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Mic className="w-4 h-4" />
                    <span>Bắt đầu ghi âm / Record</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Square className="w-4 h-4" />
                    <span>Dừng ghi âm / Stop</span>
                  </button>
                )}
              </div>

              {micError && <p className="text-xs text-orange-800">{micError}</p>}

              {audioUrl && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-emerald-800">
                    Bản ghi âm của em đã sẵn sàng! Nhấn phát để nghe lại nhé:
                  </p>
                  <audio controls src={audioUrl} className="w-full" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: ĐỌC MỞ RỘNG – EXTENSIVE READING */}
        {tab === 'extend' && (
          <div className="space-y-6">
            <div className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-4">
              <p className="text-xs font-semibold text-emerald-700">
                {activeLesson.extensiveReading.genreVi} (Học liệu mở rộng, không thay thế văn bản SGK)
              </p>
              <h3 className="text-2xl font-bold text-slate-900">{activeLesson.extensiveReading.titleVi}</h3>
              <p className="text-lg leading-relaxed text-slate-800 bg-emerald-50/50 border border-emerald-100 rounded-xl p-5">
                {activeLesson.extensiveReading.excerptVi}
              </p>
              <div className="flex items-start justify-between gap-3 pt-2">
                <div>
                  <p className="font-semibold text-slate-900">🇻🇳 {activeLesson.extensiveReading.questionVi}</p>
                  <p className="text-sm italic text-sky-800 mt-0.5">🇬🇧 {activeLesson.extensiveReading.questionEn}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(activeLesson.extensiveReading.questionEn, 'en-US')}
                  className="shrink-0 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleReadingLogSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 text-lg">Phiếu Đọc Sách của em</h4>
                <p className="text-xs italic text-sky-800">My Reading Journal · Record the title and what you liked</p>
              </div>
              <div className="space-y-3">
                <input
                  type="text"
                  value={logTitle}
                  onChange={(e) => setLogTitle(e.target.value)}
                  maxLength={140}
                  placeholder="Tên truyện hoặc bài thơ em vừa đọc..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-sm"
                />
                <textarea
                  rows={3}
                  value={logDetail}
                  onChange={(e) => setLogDetail(e.target.value)}
                  maxLength={400}
                  placeholder="Điều em thích nhất trong bài đọc là gì? / Share your favorite part..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-sky-500 focus:outline-none text-sm"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-700 font-semibold">
                  {logSubmitted ? 'Đã lưu Phiếu đọc sách! (+5 sao)' : ''}
                </span>
                <button
                  type="submit"
                  disabled={!logTitle.trim() || !logDetail.trim()}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
                >
                  Lưu Phiếu đọc sách / Save Log
                </button>
              </div>
            </form>

            {readingLogs.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                <h4 className="font-bold text-slate-900">Tủ sách em đã đọc ({readingLogs.length})</h4>
                <div className="space-y-2.5">
                  {readingLogs.slice(0, 5).map((entry) => (
                    <div key={entry.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-900 text-sm">{entry.bookTitle}</p>
                      <p className="text-xs text-slate-600 mt-1">{entry.favoriteDetail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // === VIETNAMESE CURRICULUM HUB (4 THEMES · 18 WEEKS) ===
  return (
    <div className="space-y-8">
      <div className="bg-white border border-orange-200 rounded-2xl overflow-hidden grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-xs font-semibold text-orange-700">
            Sách giáo khoa Tiếng Việt 2 – Tập một · Kết nối tri thức với cuộc sống
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            Học Tiếng Việt Song Ngữ – Vietnamese Adventure
          </h2>
          <p className="text-sm sm:text-base italic text-sky-800">
            4 Themes · 18 Weeks · Authentic Reading, Ô Ly Writing, Practice, Speaking &amp; Extensive Reading
          </p>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
            Giữ nguyên vẻ đẹp bài đọc Tiếng Việt lớp 2, tích hợp câu hỏi song ngữ Anh – Việt có phát âm chuẩn, vở ô ly luyện viết và phòng ghi âm nói – nghe.
          </p>
          <div className="pt-2 text-xs text-slate-600">
            Đã hoàn thành: <strong className="font-mono text-orange-700">{progress.completedViLessons.length}/10</strong> cụm bài học
          </div>
        </div>
        <div className="lg:col-span-5 bg-orange-50 min-h-[220px]">
          <img
            src={GENERATED_IMAGES.viBanner}
            alt="Minh họa học Tiếng Việt lớp 2"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Topic Filter */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setSelectedTopicId('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
            selectedTopicId === 'all' ? 'bg-white text-orange-800 shadow-sm' : 'text-slate-600'
          }`}
        >
          Tất cả 4 Chủ đề / All
        </button>
        {VIETNAMESE_TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedTopicId(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              selectedTopicId === t.id ? 'bg-white text-orange-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            Chủ đề {t.number}: {t.titleVi}
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {filteredTopics.map((topic) => (
          <section key={topic.id} className="space-y-4">
            <div className="border-b border-slate-200 pb-3">
              <p className="text-xs font-semibold text-orange-700">
                Chủ đề {topic.number} · {topic.weeksLabel}
              </p>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900">{topic.titleVi}</h3>
              <p className="text-sm italic text-sky-800">{topic.titleEn}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {topic.lessons.map((lesson) => {
                const done = progress.completedViLessons.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => openLesson(lesson)}
                    className="text-left bg-white border border-slate-200 hover:border-orange-400 rounded-2xl p-6 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono font-semibold text-orange-700">Tuần {lesson.week}</span>
                        {done ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã hoàn thành
                          </span>
                        ) : (
                          <span>Đọc · Viết · Luyện tập · Nói &amp; Nghe</span>
                        )}
                      </div>
                      <h4 className="font-bold text-slate-900 text-lg leading-snug">{lesson.titleVi}</h4>
                      <p className="text-xs italic text-sky-800">{lesson.titleEn}</p>
                      <p className="text-xs text-slate-600 line-clamp-2">{lesson.readingSentences[0]}</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-700 pt-2 border-t border-slate-100">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Mở 5 hoạt động bài học / Open Lesson</span>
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
