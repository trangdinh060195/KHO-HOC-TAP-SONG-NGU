import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  FileText,
  Filter,
  HelpCircle,
  History,
  Mic,
  Pause,
  PenTool,
  Play,
  Printer,
  RefreshCw,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import {
  BilingualQuestion,
  ExamLevel,
  ExamPaper,
  ExamQuestion,
  QuestionKind,
  TEACHER_FULL_NAME,
  WritingExamPaper,
} from '../types';
import {
  COMBINED_MOCK_EXAM,
  EXAM_LEVEL_LABELS,
  generateMockMathPaper,
  getPrimaryRatingVi,
  MATH_EXAM_PAPERS,
  MATH_EXAM_STRANDS,
  MATH_TOPIC_BANK,
  READING_EXAM_PAPERS,
  WRITING_EXAM_PAPERS,
} from '../data/examBankData';
import { BilingualQuestionHeader } from './BilingualBlock';
import { QuestionCard } from './QuestionCard';
import { playFeedbackSound, speakText } from '../lib/audio';
import { trackAnalyticsEvent } from '../lib/analytics';
import {
  buildExamPaperDocument,
  buildLearningReportDocument,
  buildWorksheetDocument,
  buildWritingExamDocument,
  downloadWordDocument,
  printOfficialDocumentPdf,
} from '../lib/documentExport';

type ExamTab = 'hub' | 'math' | 'reading' | 'writing' | 'mock' | 'history';
type MathSubMode = 'papers' | 'topics' | 'types';

type AnswerState = {
  mcqIdx?: number;
  fillText?: string;
  matchMap?: Record<string, string>;
  orderList?: string[];
};

function formatDuration(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isQuestionAnswered(q: ExamQuestion, ans?: AnswerState): boolean {
  if (!ans) return false;
  if (q.kind === 'mcq' || q.kind === 'true-false') {
    return typeof ans.mcqIdx === 'number';
  }
  if (q.kind === 'fill') {
    return Boolean(ans.fillText && ans.fillText.trim().length > 0);
  }
  if (q.kind === 'match') {
    return Boolean(q.matchPairs && ans.matchMap && Object.keys(ans.matchMap).length === q.matchPairs.length);
  }
  if (q.kind === 'order') {
    return Boolean(q.correctOrder && ans.orderList && ans.orderList.length === q.correctOrder.length);
  }
  return false;
}

function evaluateExamQuestion(q: ExamQuestion, ans?: AnswerState): boolean {
  if (!ans) return false;
  if (q.kind === 'mcq' || q.kind === 'true-false') {
    return ans.mcqIdx === q.correctIndex;
  }
  if (q.kind === 'fill') {
    const val = (ans.fillText || '').trim().toLowerCase();
    if (!val) return false;
    const targets = [q.correctAnswerText || '', ...(q.acceptableAnswers || [])].map((t) =>
      t.trim().toLowerCase()
    );
    return targets.includes(val);
  }
  if (q.kind === 'match' && q.matchPairs && ans.matchMap) {
    return q.matchPairs.every((p) => ans.matchMap?.[p.left] === p.right);
  }
  if (q.kind === 'order' && q.correctOrder && ans.orderList) {
    return (
      ans.orderList.length === q.correctOrder.length &&
      ans.orderList.every((item, idx) => item === q.correctOrder?.[idx])
    );
  }
  return false;
}

function formatCorrectAnswerSummary(q: ExamQuestion): string {
  if ((q.kind === 'mcq' || q.kind === 'true-false') && q.options && typeof q.correctIndex === 'number') {
    const opt = q.options[q.correctIndex];
    return opt ? `${opt.labelVi}${opt.labelEn ? ` (${opt.labelEn})` : ''}` : '';
  }
  if (q.kind === 'fill') {
    return q.correctAnswerText || '';
  }
  if (q.kind === 'match' && q.matchPairs) {
    return q.matchPairs.map((p) => `${p.left} → ${p.right}`).join(' ; ');
  }
  if (q.kind === 'order' && q.correctOrder) {
    return q.correctOrder.join(' → ');
  }
  return '';
}

function formatStudentAnswerSummary(q: ExamQuestion, ans?: AnswerState): string {
  if (!ans || !isQuestionAnswered(q, ans)) return 'Chưa trả lời / Not answered';
  if ((q.kind === 'mcq' || q.kind === 'true-false') && q.options && typeof ans.mcqIdx === 'number') {
    const opt = q.options[ans.mcqIdx];
    return opt ? `${opt.labelVi}${opt.labelEn ? ` (${opt.labelEn})` : ''}` : '';
  }
  if (q.kind === 'fill') {
    return ans.fillText?.trim() || '';
  }
  if (q.kind === 'match' && ans.matchMap) {
    return Object.entries(ans.matchMap)
      .map(([l, r]) => `${l} → ${r}`)
      .join(' ; ');
  }
  if (q.kind === 'order' && ans.orderList) {
    return ans.orderList.join(' → ');
  }
  return '';
}

/** Inline SVG diagram renderer for Exam Runner questions */
function ExamQuestionVisual({
  visualType,
  visualData,
}: {
  visualType?: BilingualQuestion['visualType'];
  visualData?: Record<string, string | number>;
}) {
  if (!visualType || !visualData) return null;

  if (visualType === 'clock') {
    const hour = Number(visualData.hour ?? 8);
    const minute = Number(visualData.minute ?? 30);
    const minuteAngle = minute * 6;
    const hourAngle = (hour % 12) * 30 + minute * 0.5;
    return (
      <div className="my-4 flex justify-center">
        <svg viewBox="0 0 180 180" className="w-40 h-40" role="img" aria-label={`Đồng hồ chỉ ${hour} giờ ${minute} phút`}>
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
          <line
            x1="90"
            y1="90"
            x2={90 + Math.sin((hourAngle * Math.PI) / 180) * 38}
            y2={90 - Math.cos((hourAngle * Math.PI) / 180) * 38}
            stroke="#EA580C"
            strokeWidth="6"
            strokeLinecap="round"
          />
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
    const rightKg = Number(visualData.kg ?? 4);
    return (
      <div className="my-4 flex justify-center">
        <svg viewBox="0 0 280 140" className="w-72 h-36" role="img" aria-label={`Cân thăng bằng ${rightKg} kg`}>
          <rect x="115" y="116" width="50" height="14" rx="4" fill="#94A3B8" />
          <rect x="135" y="42" width="10" height="76" fill="#64748B" />
          <line x1="46" y1="46" x2="234" y2="46" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
          <line x1="56" y1="46" x2="40" y2="86" stroke="#64748B" strokeWidth="2" />
          <line x1="56" y1="46" x2="72" y2="86" stroke="#64748B" strokeWidth="2" />
          <path d="M 32 86 Q 56 102 80 86 Z" fill="#FED7AA" stroke="#EA580C" strokeWidth="2" />
          <circle cx="56" cy="74" r="14" fill="#34D399" stroke="#059669" strokeWidth="2" />
          <text x="56" y="115" textAnchor="middle" className="fill-slate-700 text-[12px] font-semibold">
            {leftLabel}
          </text>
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
        <svg viewBox="0 0 280 130" className="w-72 h-32" role="img" aria-label="Hình học lớp 2">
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
    const start = Number(visualData.start ?? 46);
    const missing = Number(visualData.missing ?? 50);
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

/**
 * Full Timed Interactive Exam Runner (Math, Vietnamese Reading, Combined & Mock Exams)
 */
function TimedExamRunner({
  paper,
  onExit,
  onCompleted,
}: {
  paper: ExamPaper;
  onExit: () => void;
  onCompleted: (summary: {
    score10: number;
    correctCount: number;
    totalCount: number;
    durationSec: number;
    ratingVi: string;
  }) => void;
}) {
  const { teacherProfile } = useLearning();
  const totalSec = paper.durationMin * 60;
  const [remainingSec, setRemainingSec] = useState(totalSec);
  const [paused, setPaused] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});
  const [matchLeft, setMatchLeft] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number | null>(null);

  // Voice read-aloud recorder for Vietnamese Reading Tests
  const [isRecording, setIsRecording] = useState(false);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [micNote, setMicNote] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Reset if paper changes
  useEffect(() => {
    setRemainingSec(paper.durationMin * 60);
    setPaused(false);
    setCurrentIdx(0);
    setAnswers({});
    setMatchLeft(null);
    setShowHint(false);
    setSubmitted(false);
    setActiveSentenceIdx(null);
    setRecordedUrl(null);
    setMicNote(null);
  }, [paper.id, paper.durationMin]);

  // Countdown timer
  useEffect(() => {
    if (submitted || paused) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [submitted, paused]);

  // Auto-submit when timer hits 0
  const hasAutoSubmittedRef = useRef(false);
  useEffect(() => {
    if (remainingSec === 0 && !submitted && !hasAutoSubmittedRef.current) {
      hasAutoSubmittedRef.current = true;
      handleSubmitExam();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSec, submitted]);

  const currentQuestion = paper.questions[currentIdx];
  const answeredCount = paper.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length;

  const updateAnswer = (qId: string, patch: Partial<AnswerState>) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { ...(prev[qId] || {}), ...patch },
    }));
  };

  const handleSubmitExam = () => {
    if (submitted) return;
    const correctCount = paper.questions.filter((q) => evaluateExamQuestion(q, answers[q.id])).length;
    const totalCount = paper.questions.length;
    const score10 = Math.round(((correctCount / Math.max(1, totalCount)) * 10) * 10) / 10;
    const durationSec = Math.max(1, totalSec - remainingSec);
    const rating = getPrimaryRatingVi(score10);

    setSubmitted(true);
    playFeedbackSound(score10 >= 5 ? 'correct' : 'wrong');
    onCompleted({
      score10,
      correctCount,
      totalCount,
      durationSec,
      ratingVi: rating.vi,
    });
  };

  const handleRetryExam = () => {
    hasAutoSubmittedRef.current = false;
    setRemainingSec(totalSec);
    setPaused(false);
    setCurrentIdx(0);
    setAnswers({});
    setMatchLeft(null);
    setShowHint(false);
    setSubmitted(false);
  };

  const toggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      setMicNote(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setRecordedUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setIsRecording(true);
    } catch {
      setMicNote('Trình duyệt chưa cấp quyền micro. Em vẫn có thể đọc to trực tiếp theo bài đọc nhé!');
    }
  };

  // --- RESULT & FULL BILINGUAL ANSWER KEY VIEW ---
  if (submitted) {
    const correctCount = paper.questions.filter((q) => evaluateExamQuestion(q, answers[q.id])).length;
    const totalCount = paper.questions.length;
    const score10 = Math.round(((correctCount / Math.max(1, totalCount)) * 10) * 10) / 10;
    const durationSec = Math.max(1, totalSec - remainingSec);
    const rating = getPrimaryRatingVi(score10);
    const earnedStars = score10 >= 9 ? 20 : score10 >= 7 ? 15 : 10;

    return (
      <div className="space-y-6">
        <div className="bg-white border border-sky-200 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-sky-700">
                Kết quả bài kiểm tra · Giáo viên phụ trách: {TEACHER_FULL_NAME}
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{paper.titleVi}</h2>
              <p className="text-sm italic text-sky-800">{paper.titleEn}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => downloadWordDocument(buildExamPaperDocument(paper, teacherProfile, true))}
                className="px-3.5 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>Tải Word (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() => printOfficialDocumentPdf(buildExamPaperDocument(paper, teacherProfile, true))}
                className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>In / PDF</span>
              </button>
              <button
                type="button"
                onClick={handleRetryExam}
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại · Retry</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Về Đấu trường</span>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <div
              className={`rounded-2xl border p-5 ${
                rating.tone === 'emerald'
                  ? 'bg-emerald-50 border-emerald-200'
                  : rating.tone === 'sky'
                  ? 'bg-sky-50 border-sky-200'
                  : 'bg-amber-50 border-amber-200'
              }`}
            >
              <p className="text-xs font-semibold text-slate-600">Điểm số / Score</p>
              <p className="text-4xl font-mono font-extrabold text-slate-900 mt-1">
                {score10}
                <span className="text-lg font-semibold text-slate-500">/10</span>
              </p>
              <p className="text-sm font-bold text-slate-800 mt-1">{rating.vi}</p>
              <p className="text-xs italic text-slate-600">{rating.en}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs font-semibold text-slate-600">Số câu đúng / Correct</p>
              <p className="text-3xl font-mono font-extrabold text-emerald-700 mt-1">
                {correctCount}/{totalCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Độ chính xác {Math.round((correctCount / Math.max(1, totalCount)) * 100)}%
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs font-semibold text-slate-600">Thời gian làm bài / Time</p>
              <p className="text-3xl font-mono font-extrabold text-sky-800 mt-1">
                {formatDuration(durationSec)}
              </p>
              <p className="text-xs text-slate-500 mt-1">Quy định {paper.durationMin} phút</p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <p className="text-xs font-semibold text-amber-800">Phần thưởng / Reward</p>
              <p className="text-3xl font-mono font-extrabold text-amber-700 mt-1">+{earnedStars} ★</p>
              <p className="text-xs text-amber-900/80 mt-1">Đã lưu vào Lịch sử làm bài</p>
            </div>
          </div>
        </div>

        {/* Full Question-by-Question Bilingual Answer Key */}
        <div className="space-y-4">
          <h3 className="text-xl font-extrabold text-slate-900">
            Đáp án &amp; Giải thích chi tiết từng câu · Detailed Bilingual Answer Key
          </h3>

          {paper.questions.map((q, idx) => {
            const isRight = evaluateExamQuestion(q, answers[q.id]);
            return (
              <div
                key={q.id}
                className={`rounded-2xl border p-5 space-y-3 ${
                  isRight ? 'bg-white border-emerald-200' : 'bg-orange-50/40 border-orange-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    {isRight ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <XCircle className="w-4 h-4 text-orange-600" />
                    )}
                    <span className="font-mono text-slate-900">Câu {idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-600">
                      {q.strandVi} ({EXAM_LEVEL_LABELS[q.level].vi})
                    </span>
                  </div>
                  <span
                    className={`font-bold ${isRight ? 'text-emerald-700' : 'text-orange-700'}`}
                  >
                    {isRight ? 'Đúng · Correct' : 'Cần xem lại · Review'}
                  </span>
                </div>

                <div>
                  <p className="font-semibold text-slate-900">🇻🇳 {q.questionVi}</p>
                  <p className="text-sm italic text-sky-800 mt-0.5">🇬🇧 {q.questionEn}</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-sm pt-1">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5">
                    <span className="block text-xs text-slate-500">Bài làm của em / Your answer:</span>
                    <span className={`font-semibold ${isRight ? 'text-emerald-800' : 'text-orange-800'}`}>
                      {formatStudentAnswerSummary(q, answers[q.id])}
                    </span>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5">
                    <span className="block text-xs text-emerald-700">Đáp án đúng / Correct answer:</span>
                    <span className="font-bold text-emerald-950">{formatCorrectAnswerSummary(q)}</span>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3 pt-2 border-t border-slate-100 text-sm">
                  <div className="space-y-0.5">
                    <p className="text-slate-800">
                      <span className="font-semibold">Giải thích:</span> {q.explanationVi}
                    </p>
                    <p className="italic text-sky-800">
                      <span className="font-semibold not-italic">Explanation:</span> {q.explanationEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => speakText(q.explanationEn, 'en-US')}
                    aria-label="Listen to English explanation"
                    className="shrink-0 w-9 h-9 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- ACTIVE TIMED EXAM WORKSPACE ---
  const curAns = answers[currentQuestion.id] || {};
  const lowTime = remainingSec <= 300;

  return (
    <div className="space-y-6">
      {/* Top Exam Control Bar */}
      <div className="bg-white border border-sky-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="w-10 h-10 rounded-xl border border-slate-200 hover:border-sky-400 bg-white flex items-center justify-center text-slate-700 shrink-0 cursor-pointer"
            aria-label="Quay lại"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="font-extrabold text-slate-900 text-base sm:text-lg truncate">{paper.titleVi}</h2>
            <p className="text-xs italic text-sky-800 truncate">
              {paper.titleEn} · GV phụ trách: {TEACHER_FULL_NAME}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadWordDocument(buildExamPaperDocument(paper, teacherProfile, false))}
            className="px-2.5 py-2 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Word</span>
          </button>
          <button
            type="button"
            onClick={() => printOfficialDocumentPdf(buildExamPaperDocument(paper, teacherProfile, false))}
            className="px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
          <div
            className={`px-3.5 py-2 rounded-xl border font-mono font-bold text-sm inline-flex items-center gap-2 ${
              lowTime
                ? 'bg-orange-50 border-orange-300 text-orange-800'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{formatDuration(remainingSec)}</span>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? 'Tiếp tục' : 'Tạm dừng'}</span>
          </button>

          <button
            type="button"
            onClick={handleSubmitExam}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
          >
            Nộp bài ({answeredCount}/{paper.questions.length}) · Submit
          </button>
        </div>
      </div>

      {/* Authentic Vietnamese Passage Card for Reading Exams */}
      {paper.passageSentences && paper.passageSentences.length > 0 && (
        <div className="bg-orange-50/50 border border-orange-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-orange-700">
                Bài đọc Tiếng Việt · Authentic Grade 2 Passage ({paper.passageSource})
              </p>
              <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">{paper.passageTitle}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveSentenceIdx(null);
                  speakText(paper.passageSentences?.join(' ') || '', 'vi-VN');
                }}
                className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Nghe đọc mẫu</span>
              </button>
              <button
                type="button"
                onClick={toggleRecording}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap border ${
                  isRecording
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-slate-800 border-orange-300 hover:bg-orange-100/60'
                }`}
              >
                {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-orange-700" />}
                <span>{isRecording ? 'Dừng ghi âm' : 'Ghi âm đọc to'}</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-orange-200/80 p-4 sm:p-5 space-y-2.5 leading-relaxed text-base text-slate-800">
            {paper.passageSentences.map((sentence, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveSentenceIdx(idx);
                  speakText(sentence, 'vi-VN');
                }}
                className={`block w-full text-left px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeSentenceIdx === idx ? 'bg-amber-100/80 text-slate-950 font-medium' : 'hover:bg-orange-50'
                }`}
              >
                {sentence}
              </button>
            ))}
          </div>

          {micNote && <p className="text-xs text-orange-800">{micNote}</p>}
          {recordedUrl && (
            <div className="flex flex-wrap items-center gap-3 bg-white rounded-xl border border-emerald-200 p-3">
              <span className="text-xs font-semibold text-emerald-800">Bản ghi âm đọc to của em:</span>
              <audio controls src={recordedUrl} className="h-8" />
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Question Stage + Question Navigator */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-6">
          {/* Question metadata bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2 font-medium">
              <span className="font-mono font-bold text-sky-700">
                Câu {currentIdx + 1}/{paper.questions.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.strandVi}</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 font-semibold">{EXAM_LEVEL_LABELS[currentQuestion.level].vi}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-800 font-semibold cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Gợi ý / Hint</span>
            </button>
          </div>

          {/* Mandatory Bilingual Question */}
          <BilingualQuestionHeader
            questionVi={currentQuestion.questionVi}
            questionEn={currentQuestion.questionEn}
            highlightWords={currentQuestion.highlightWords}
          />

          <ExamQuestionVisual
            visualType={currentQuestion.visualType}
            visualData={currentQuestion.visualData}
          />

          {showHint && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm">
              <p className="font-semibold text-amber-900">Gợi ý: {currentQuestion.hintVi}</p>
              <p className="italic text-amber-800 mt-1">Hint: {currentQuestion.hintEn}</p>
            </div>
          )}

          {/* Answer Input Area */}
          {(currentQuestion.kind === 'mcq' || currentQuestion.kind === 'true-false') &&
            currentQuestion.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const selected = curAns.mcqIdx === idx;
                  const letter = String.fromCharCode(65 + idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        playFeedbackSound('click');
                        updateAnswer(currentQuestion.id, { mcqIdx: idx });
                      }}
                      className={`min-h-[56px] text-left px-5 py-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-center gap-3 ${
                        selected
                          ? 'bg-sky-50 border-sky-600 text-sky-950'
                          : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 text-slate-800'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg font-mono font-bold text-sm flex items-center justify-center shrink-0 ${
                          selected ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-800'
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

          {currentQuestion.kind === 'fill' && (
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600">
                Nhập câu trả lời của em · Type your answer:
              </label>
              <input
                type="text"
                value={curAns.fillText || ''}
                onChange={(e) => updateAnswer(currentQuestion.id, { fillText: e.target.value })}
                placeholder="Ví dụ: 46..."
                className="w-full min-h-[52px] px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-sky-500 focus:outline-none text-lg font-semibold text-slate-900"
              />
            </div>
          )}

          {currentQuestion.kind === 'match' && currentQuestion.matchPairs && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Nhấn một ô bên trái rồi nhấn ô tương ứng bên phải · Tap a left item, then tap its match on the right.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  {currentQuestion.matchPairs.map((pair) => {
                    const isPicked = matchLeft === pair.left;
                    const pairedRight = curAns.matchMap?.[pair.left];
                    return (
                      <button
                        key={pair.left}
                        type="button"
                        onClick={() => setMatchLeft(pair.left)}
                        className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-semibold text-left text-sm cursor-pointer ${
                          isPicked
                            ? 'border-sky-600 bg-sky-50 text-sky-950'
                            : pairedRight
                            ? 'border-emerald-400 bg-emerald-50/70 text-emerald-950'
                            : 'border-slate-200 bg-white hover:border-sky-300'
                        }`}
                      >
                        <span>{pair.left}</span>
                        {pairedRight && (
                          <span className="block text-xs font-mono text-emerald-700 mt-0.5">→ {pairedRight}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-2.5">
                  {[...currentQuestion.matchPairs]
                    .sort((a, b) => a.right.localeCompare(b.right))
                    .map((pair) => {
                      const used = Object.values(curAns.matchMap || {}).includes(pair.right);
                      return (
                        <button
                          key={pair.right}
                          type="button"
                          onClick={() => {
                            if (!matchLeft) return;
                            playFeedbackSound('click');
                            const nextMap = { ...(curAns.matchMap || {}), [matchLeft]: pair.right };
                            updateAnswer(currentQuestion.id, { matchMap: nextMap });
                            setMatchLeft(null);
                          }}
                          className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 font-semibold text-center text-sm cursor-pointer ${
                            used
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                              : matchLeft
                              ? 'border-amber-300 bg-amber-50/60 hover:bg-amber-100 text-slate-900'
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

          {currentQuestion.kind === 'order' && currentQuestion.orderItems && (
            <div className="space-y-4">
              <div className="min-h-[56px] p-3 rounded-xl bg-sky-50/60 border border-sky-200 flex flex-wrap items-center gap-2">
                {(curAns.orderList || []).length === 0 ? (
                  <span className="text-sm text-slate-500">
                    Nhấn các thẻ bên dưới theo đúng thứ tự... / Tap cards below in the correct order...
                  </span>
                ) : (
                  (curAns.orderList || []).map((item, i) => (
                    <button
                      key={`${item}-${i}`}
                      type="button"
                      onClick={() =>
                        updateAnswer(currentQuestion.id, {
                          orderList: (curAns.orderList || []).filter((x) => x !== item),
                        })
                      }
                      className="px-3.5 py-2 rounded-lg bg-sky-600 text-white font-semibold text-sm cursor-pointer"
                    >
                      {item}
                    </button>
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {currentQuestion.orderItems.map((item) => {
                  const picked = (curAns.orderList || []).includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      disabled={picked}
                      onClick={() => {
                        playFeedbackSound('click');
                        updateAnswer(currentQuestion.id, {
                          orderList: [...(curAns.orderList || []), item],
                        });
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded-xl border-2 font-semibold text-sm cursor-pointer ${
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

          {/* Previous / Next Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                setCurrentIdx((i) => Math.max(0, i - 1));
                setShowHint(false);
                setMatchLeft(null);
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-sm font-semibold text-slate-700 cursor-pointer"
            >
              ← Câu trước / Prev
            </button>

            {currentIdx < paper.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setCurrentIdx((i) => Math.min(paper.questions.length - 1, i + 1));
                  setShowHint(false);
                  setMatchLeft(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer"
              >
                Câu tiếp theo / Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitExam}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
              >
                Hoàn thành &amp; Chấm điểm · Finish
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Question Navigator Palette */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Bảng câu hỏi · Question Map</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Đã làm {answeredCount}/{paper.questions.length} câu · Nhấn số để chuyển nhanh
            </p>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {paper.questions.map((q, idx) => {
              const done = isQuestionAnswered(q, answers[q.id]);
              const active = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(idx);
                    setShowHint(false);
                    setMatchLeft(null);
                  }}
                  className={`h-11 rounded-xl font-mono font-bold text-sm border-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-600 bg-sky-600 text-white'
                      : done
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-slate-200 bg-white hover:border-sky-300 text-slate-700'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5">
            <p>Thang điểm chuẩn GDPT 2018:</p>
            <p className="font-semibold text-emerald-700">· 9 – 10 điểm: Hoàn thành tốt</p>
            <p className="font-semibold text-sky-700">· 5 – 8,9 điểm: Hoàn thành</p>
            <p className="font-semibold text-amber-700">· Dưới 5 điểm: Cần cố gắng thêm</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

/**
 * Authentic 10-Point Grade 2 Vietnamese Writing Exam Runner
 * Part 1: Nghe-viết Dictation (slow audio + ô ly notebook) + Bilingual Spelling Questions (5 pts)
 * Part 2: Short 3-5 sentence composition with bilingual hints & rubric checklist (5 pts)
 */
function WritingExamRunner({
  paper,
  onExit,
  onCompleted,
}: {
  paper: WritingExamPaper;
  onExit: () => void;
  onCompleted: (summary: {
    score10: number;
    correctCount: number;
    totalCount: number;
    durationSec: number;
    ratingVi: string;
  }) => void;
}) {
  const { teacherProfile } = useLearning();
  const [dictationInput, setDictationInput] = useState('');
  const [showSampleDictation, setShowSampleDictation] = useState(false);
  const [spellingAns, setSpellingAns] = useState<Record<string, number>>({});
  const [compositionInput, setCompositionInput] = useState('');
  const [checkedRubric, setCheckedRubric] = useState<Record<number, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const startTimeRef = useRef<number>(Date.now());

  const dictationWords = useMemo(
    () =>
      paper.dictationTextVi
        .toLowerCase()
        .replace(/[.,!?]/g, '')
        .split(/\s+/)
        .filter(Boolean),
    [paper.dictationTextVi]
  );

  const computeEvaluation = () => {
    const typedWords = dictationInput
      .toLowerCase()
      .replace(/[.,!?]/g, '')
      .split(/\s+/)
      .filter(Boolean);
    const matchedWords = dictationWords.filter((w) => typedWords.includes(w)).length;
    const dictationRatio = dictationWords.length > 0 ? matchedWords / dictationWords.length : 0;
    const dictationPts = Math.round(dictationRatio * 3 * 10) / 10; // max 3 pts

    const spellingCorrect = paper.spellingQuestions.filter(
      (q) => spellingAns[q.id] === q.correctIndex
    ).length;
    const spellingPts = Math.round((spellingCorrect / Math.max(1, paper.spellingQuestions.length)) * 2 * 10) / 10; // max 2 pts

    const sentences = compositionInput
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 6);
    const wordCount = compositionInput.trim().split(/\s+/).filter(Boolean).length;
    const rubricHits = Object.values(checkedRubric).filter(Boolean).length;

    let compPts = 0;
    if (wordCount >= 18 && sentences.length >= 3) {
      compPts = 4;
    } else if (wordCount >= 10 && sentences.length >= 2) {
      compPts = 3;
    } else if (wordCount >= 5) {
      compPts = 2;
    }
    if (rubricHits >= 3 && wordCount >= 12) {
      compPts = Math.min(5, compPts + 1);
    }

    const score10 = Math.min(10, Math.round((dictationPts + spellingPts + compPts) * 10) / 10);
    return {
      dictationPts,
      dictationRatio: Math.round(dictationRatio * 100),
      spellingCorrect,
      spellingPts,
      compPts,
      sentenceCount: sentences.length,
      wordCount,
      score10,
    };
  };

  const handleSubmitWriting = () => {
    const ev = computeEvaluation();
    const durationSec = Math.max(10, Math.round((Date.now() - startTimeRef.current) / 1000));
    const rating = getPrimaryRatingVi(ev.score10);
    setSubmitted(true);
    playFeedbackSound(ev.score10 >= 5 ? 'correct' : 'wrong');
    onCompleted({
      score10: ev.score10,
      correctCount: Math.round(ev.score10),
      totalCount: 10,
      durationSec,
      ratingVi: rating.vi,
    });
  };

  const evalSummary = computeEvaluation();
  const rating = getPrimaryRatingVi(evalSummary.score10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-orange-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="w-10 h-10 rounded-xl border border-slate-200 hover:border-orange-400 bg-white flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">{paper.titleVi}</h2>
            <p className="text-xs italic text-sky-800">
              {paper.titleEn} · GV phụ trách: {TEACHER_FULL_NAME}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadWordDocument(buildWritingExamDocument(paper, teacherProfile))}
            className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Xuất Word</span>
          </button>
          <button
            type="button"
            onClick={() => printOfficialDocumentPdf(buildWritingExamDocument(paper, teacherProfile))}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In / PDF</span>
          </button>
          <span className="text-xs font-mono font-semibold text-orange-800">
            Thời gian gợi ý: {paper.durationMin} phút · Thang điểm 10
          </span>
        </div>
      </div>

      {/* PART 1: DICTATION & SPELLING (5 pts) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-bold text-orange-700">Phần 1 · Chính tả (5 điểm) · Dictation &amp; Spelling</p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">{paper.dictationTitleVi}</h3>
            <p className="text-xs italic text-sky-800">
              Listen slowly and type the Vietnamese dictation in the ô ly notebook below.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => speakText(paper.dictationTextVi, 'vi-VN', undefined, 0.72)}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>Đọc chính tả chậm</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSampleDictation((prev) => !prev)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-orange-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              {showSampleDictation ? 'Ẩn bài mẫu' : 'Xem đoạn mẫu đối chiếu'}
            </button>
          </div>
        </div>

        {showSampleDictation && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 leading-relaxed">
            <p className="text-xs font-bold text-amber-800 mb-1">Đoạn chính tả mẫu (dùng để soát lỗi):</p>
            <p>{paper.dictationTextVi}</p>
          </div>
        )}

        {/* Authentic Ô ly Notebook Textarea */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">
            Vở ô ly Nghe – viết · Dictation Ô ly Pad:
          </label>
          <textarea
            rows={4}
            value={dictationInput}
            onChange={(e) => setDictationInput(e.target.value)}
            placeholder="Em nghe đọc rồi viết đoạn chính tả vào vở ô ly này nhé..."
            className="w-full rounded-xl border-2 border-sky-200 focus:border-sky-500 focus:outline-none p-4 text-base leading-8 text-slate-900 bg-[linear-gradient(to_bottom,transparent_31px,#E0F2FE_32px)] bg-[length:100%_32px]"
          />
        </div>

        {/* Spelling Questions */}
        <div className="space-y-4 pt-2">
          <p className="text-sm font-bold text-slate-900">
            Bài tập chính tả (2 điểm) · Vietnamese Spelling Rules
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {paper.spellingQuestions.map((sq, idx) => (
              <div key={sq.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                <div>
                  <p className="font-semibold text-sm text-slate-900">
                    🇻🇳 {idx + 1}. {sq.questionVi}
                  </p>
                  <p className="text-xs italic text-sky-800 mt-0.5">🇬🇧 {sq.questionEn}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sq.options?.map((opt, optIdx) => {
                    const picked = spellingAns[sq.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          playFeedbackSound('click');
                          setSpellingAns((prev) => ({ ...prev, [sq.id]: optIdx }));
                        }}
                        className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold cursor-pointer ${
                          picked
                            ? 'border-sky-600 bg-sky-50 text-sky-950'
                            : 'border-slate-200 bg-white hover:border-sky-300 text-slate-800'
                        }`}
                      >
                        {opt.labelVi}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs font-semibold text-emerald-800">
                    Đáp án đúng: {sq.options?.[sq.correctIndex ?? 0]?.labelVi} — {sq.explanationVi}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PART 2: SHORT COMPOSITION (5 pts) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4 space-y-1.5">
          <p className="text-xs font-bold text-emerald-700">Phần 2 · Tập làm văn (5 điểm) · Short Paragraph Writing</p>
          <h3 className="text-lg font-extrabold text-slate-900">🇻🇳 {paper.compositionPromptVi}</h3>
          <div className="flex items-start gap-2">
            <p className="text-sm italic text-sky-800">🇬🇧 {paper.compositionPromptEn}</p>
            <button
              type="button"
              onClick={() => speakText(paper.compositionPromptEn, 'en-US')}
              className="shrink-0 w-8 h-8 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 flex items-center justify-center cursor-pointer"
              aria-label="Listen to English writing prompt"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Guiding Hints */}
        <div className="grid sm:grid-cols-2 gap-3">
          {paper.guidingHints.map((hint, idx) => (
            <div key={idx} className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3.5 text-sm">
              <p className="font-semibold text-slate-900">
                Gợi ý {idx + 1}: {hint.vi}
              </p>
              <p className="text-xs italic text-sky-800 mt-0.5">{hint.en}</p>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-2">
            Bài viết đoạn văn ngắn (3–5 câu) của em · Your Paragraph:
          </label>
          <textarea
            rows={6}
            value={compositionInput}
            onChange={(e) => setCompositionInput(e.target.value)}
            placeholder="Em viết đoạn văn 3 đến 5 câu vào đây. Nhớ viết hoa đầu câu và đặt dấu chấm cuối câu nhé..."
            className="w-full rounded-xl border-2 border-emerald-200 focus:border-emerald-500 focus:outline-none p-4 text-base leading-8 text-slate-900 bg-[linear-gradient(to_bottom,transparent_31px,#DCFCE7_32px)] bg-[length:100%_32px]"
          />
          <p className="text-xs text-slate-500 mt-1.5 font-mono">
            Số câu nhận diện: {evalSummary.sentenceCount} câu · Số từ: {evalSummary.wordCount} từ
          </p>
        </div>

        {/* Self-check Checklist */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
          <p className="text-xs font-bold text-slate-800">Phiếu tự kiểm tra bài viết · Self-Check Rubric:</p>
          <div className="grid sm:grid-cols-2 gap-2">
            {paper.sampleChecklistVi.map((item, idx) => (
              <label key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(checkedRubric[idx])}
                  onChange={(e) => setCheckedRubric((prev) => ({ ...prev, [idx]: e.target.checked }))}
                  className="mt-1 w-4 h-4 accent-emerald-600"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>

        {!submitted ? (
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleSubmitWriting}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
            >
              Chấm bài Viết &amp; Lưu kết quả · Grade &amp; Save
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-emerald-800">Kết quả bài kiểm tra Viết · Writing Score</p>
                <p className="text-3xl font-mono font-extrabold text-slate-900 mt-0.5">
                  {evalSummary.score10}/10 — {rating.vi}
                </p>
                <p className="text-xs italic text-emerald-900">{rating.en}</p>
              </div>
              <button
                type="button"
                onClick={onExit}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
              >
                Quay lại Đấu trường
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-emerald-200/80">
              <div className="bg-white rounded-xl p-3 border border-emerald-100">
                <span className="block text-slate-500">Nghe – viết (tối đa 3đ):</span>
                <span className="font-bold text-slate-900">
                  {evalSummary.dictationPts} điểm ({evalSummary.dictationRatio}% từ khớp)
                </span>
              </div>
              <div className="bg-white rounded-xl p-3 border border-emerald-100">
                <span className="block text-slate-500">Bài tập chính tả (tối đa 2đ):</span>
                <span className="font-bold text-slate-900">
                  {evalSummary.spellingPts} điểm ({evalSummary.spellingCorrect}/{paper.spellingQuestions.length} câu đúng)
                </span>
              </div>
              <div className="bg-white rounded-xl p-3 border border-emerald-100">
                <span className="block text-slate-500">Tập làm văn (tối đa 5đ):</span>
                <span className="font-bold text-slate-900">
                  {evalSummary.compPts} điểm ({evalSummary.sentenceCount} câu viết)
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Main ĐẤU TRƯỜNG TRI THỨC – EXAM CHALLENGE Workspace
 */
export function ExamChallengeSection() {
  const { progress, examAttempts, addExamAttempt, recordAnswer, setMathyMessage, teacherProfile } = useLearning();

  const [tab, setTab] = useState<ExamTab>('hub');
  const [mathSubMode, setMathSubMode] = useState<MathSubMode>('papers');
  const [selectedStrand, setSelectedStrand] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<ExamLevel | 'all'>('all');
  const [selectedKind, setSelectedKind] = useState<QuestionKind | 'word-problem' | 'all'>('all');
  const [topicPracticeIdx, setTopicPracticeIdx] = useState(0);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'math' | 'reading' | 'writing' | 'combined'>('all');

  const [activePaper, setActivePaper] = useState<ExamPaper | null>(null);
  const [activeWritingPaper, setActiveWritingPaper] = useState<WritingExamPaper | null>(null);

  // Filtered Math topic bank questions
  const filteredMathQuestions = useMemo(() => {
    return MATH_TOPIC_BANK.filter((q) => {
      if (mathSubMode === 'topics') {
        const strandOk = selectedStrand === 'all' || q.strandId === selectedStrand;
        const levelOk = selectedLevel === 'all' || q.level === selectedLevel;
        return strandOk && levelOk;
      }
      if (mathSubMode === 'types') {
        if (selectedKind === 'all') return true;
        if (selectedKind === 'word-problem') return q.strandId === 'loi-van';
        return q.kind === selectedKind;
      }
      return true;
    });
  }, [mathSubMode, selectedStrand, selectedLevel, selectedKind]);

  useEffect(() => {
    setTopicPracticeIdx(0);
  }, [selectedStrand, selectedLevel, selectedKind, mathSubMode]);

  const startTimedPaper = (paper: ExamPaper) => {
    trackAnalyticsEvent({
      eventName: 'exam_start',
      section: 'exams',
      subject: 'exam',
      targetId: paper.id,
      targetLabel: paper.titleVi,
      durationSec: 5,
    });
    setActiveWritingPaper(null);
    setActivePaper(paper);
    setMathyMessage({
      vi: `Bắt đầu "${paper.titleVi}"! Đọc kỹ câu hỏi song ngữ rồi tự tin chọn đáp án nhé!`,
      en: `Starting "${paper.titleEn}"! Read carefully and do your best!`,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startWritingPaper = (paper: WritingExamPaper) => {
    trackAnalyticsEvent({
      eventName: 'exam_start',
      section: 'exams',
      subject: 'exam',
      targetId: paper.id,
      targetLabel: paper.titleVi,
      durationSec: 5,
    });
    setActivePaper(null);
    setActiveWritingPaper(paper);
    setMathyMessage({
      vi: `Bắt đầu bài kiểm tra Viết! Nhấn loa để nghe đọc chính tả chậm và viết thật nắn nót nhé!`,
      en: 'Let us practice Vietnamese dictation and paragraph writing!',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const launchFilteredMiniExam = () => {
    if (filteredMathQuestions.length === 0) return;
    const strandObj = MATH_EXAM_STRANDS.find((s) => s.id === selectedStrand);
    const titleVi = strandObj
      ? `Bài kiểm tra chủ đề: ${strandObj.titleVi}`
      : 'Bài kiểm tra nhanh Toán lớp 2 theo bộ lọc';
    const titleEn = strandObj
      ? `Topic Quiz: ${strandObj.titleEn}`
      : 'Filtered Grade 2 Math Quick Test';
    startTimedPaper({
      id: `topic-math-${selectedStrand}-${selectedLevel}`,
      subject: 'math',
      category: 'mock',
      titleVi,
      titleEn,
      subtitleVi: 'Bộ câu hỏi ôn tập theo chủ đề và mức độ nhận thức GDPT 2018.',
      subtitleEn: 'Topic & level practice quiz aligned with Grade 2 GDPT 2018.',
      durationMin: Math.max(10, filteredMathQuestions.length * 3),
      questions: filteredMathQuestions.slice(0, 10),
    });
  };

  // Stats for overview banner & history
  const avgScore =
    examAttempts.length > 0
      ? Math.round((examAttempts.reduce((sum, a) => sum + a.score10, 0) / examAttempts.length) * 10) / 10
      : 0;
  const bestScore =
    examAttempts.length > 0 ? Math.max(...examAttempts.map((a) => a.score10)) : 0;
  const excellentCount = examAttempts.filter((a) => a.score10 >= 9).length;

  const visibleHistory = useMemo(
    () =>
      examAttempts.filter((a) => historyFilter === 'all' || a.subject === historyFilter),
    [examAttempts, historyFilter]
  );

  // If currently inside an active timed exam or writing exam, render the runner full width
  if (activePaper) {
    return (
      <TimedExamRunner
        paper={activePaper}
        onExit={() => setActivePaper(null)}
        onCompleted={(summary) => {
          void addExamAttempt({
            examId: activePaper.id,
            examTitleVi: activePaper.titleVi,
            examTitleEn: activePaper.titleEn,
            subject: activePaper.subject,
            category: activePaper.category,
            ...summary,
          });
          setMathyMessage({
            vi: `Chúc mừng em hoàn thành đề với ${summary.score10}/10 điểm (${summary.ratingVi})!`,
            en: `Well done! You scored ${summary.score10} out of 10!`,
          });
        }}
      />
    );
  }

  if (activeWritingPaper) {
    return (
      <WritingExamRunner
        paper={activeWritingPaper}
        onExit={() => setActiveWritingPaper(null)}
        onCompleted={(summary) => {
          void addExamAttempt({
            examId: activeWritingPaper.id,
            examTitleVi: activeWritingPaper.titleVi,
            examTitleEn: activeWritingPaper.titleEn,
            subject: 'writing',
            category: activeWritingPaper.category,
            ...summary,
          });
        }}
      />
    );
  }

  const tabs: { id: ExamTab; vi: string; en: string; icon: React.ReactNode }[] = [
    { id: 'hub', vi: 'Tổng quan', en: 'Overview', icon: <Trophy className="w-4 h-4" /> },
    { id: 'math', vi: 'Luyện đề Toán', en: 'Math Test', icon: <Calculator className="w-4 h-4" /> },
    { id: 'reading', vi: 'Đọc hiểu Tiếng Việt', en: 'Reading Test', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'writing', vi: 'Tiếng Việt Viết', en: 'Writing Test', icon: <PenTool className="w-4 h-4" /> },
    { id: 'mock', vi: 'Tổng hợp & Thi thử', en: 'Combined & Mock', icon: <Shuffle className="w-4 h-4" /> },
    { id: 'history', vi: 'Lịch sử & Kết quả', en: 'History', icon: <History className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-8">
      {/* Arena Header Banner */}
      <section className="bg-white border border-sky-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-sky-700">
              Ôn tập &amp; Kiểm tra định kỳ Lớp 2 · GDPT 2018 · Giáo viên phụ trách: {TEACHER_FULL_NAME}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              ĐẤU TRƯỜNG TRI THỨC – EXAM CHALLENGE
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-base font-bold text-orange-700">
                Cùng luyện tập – Tự tin kiểm tra – Chinh phục điểm tốt!
              </p>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <p className="text-sm italic text-sky-800">Practice, Learn and Shine!</p>
              <button
                type="button"
                onClick={() => speakText('Practice, Learn and Shine! Welcome to the Grade 2 Exam Challenge!', 'en-US')}
                aria-label="Listen to English slogan"
                className="w-8 h-8 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => startTimedPaper(generateMockMathPaper())}
              className="px-5 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>Thi thử Toán ngay · Quick Mock</span>
            </button>
            <button
              type="button"
              onClick={() => startTimedPaper(COMBINED_MOCK_EXAM)}
              className="px-5 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Award className="w-4 h-4" />
              <span>Đề Tổng hợp HK1</span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Metrics Strip */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-4 border-t border-slate-100 text-xs sm:text-sm text-slate-600">
          <span>
            <strong className="font-mono text-slate-900">{MATH_TOPIC_BANK.length}</strong> câu hỏi ngân hàng Toán (11 chủ đề × 3 mức độ)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono text-slate-900">11</strong> đề kiểm tra định kỳ (Toán, Đọc hiểu, Viết, Tổng hợp)
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-mono text-emerald-700">{examAttempts.length}</strong> bài thi đã nộp
            {examAttempts.length > 0 && ` (Điểm TB: ${avgScore}/10)`}
          </span>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-50 hover:bg-sky-50 text-slate-700 border border-slate-200'
              }`}
            >
              {t.icon}
              <span>{t.vi}</span>
              <span className={`hidden sm:inline text-xs font-normal italic ${tab === t.id ? 'text-sky-100' : 'text-slate-500'}`}>
                / {t.en}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: HUB OVERVIEW */}
      {tab === 'hub' && (
        <div className="space-y-8">
          {/* 3 Main Pillars */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-sky-200 flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-sky-700" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">1. Luyện đề Toán</h2>
                  <p className="text-xs italic font-semibold text-sky-800">MATH TEST · 11 Topics × 3 Levels</p>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Ngân hàng 11 mạch kiến thức Toán 2 theo 3 mức độ (Nhận biết – Vận dụng – Nâng cao), luyện theo dạng bài và 4 đề kiểm tra giữa/cuối học kỳ I.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('math')}
                className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
              >
                Vào Luyện đề Toán · Open Math Test
              </button>
            </div>

            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-orange-200 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-orange-700" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">2. Tiếng Việt Đọc hiểu</h2>
                  <p className="text-xs italic font-semibold text-orange-800">READING TEST · Comprehension &amp; Audio</p>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Đề kiểm tra Đọc hiểu Giữa &amp; Cuối HK1 chuẩn lớp 2: bài đọc tiếng Việt có loa đọc từng câu, ghi âm đọc to và câu hỏi đọc hiểu – luyện từ câu song ngữ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('reading')}
                className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm cursor-pointer"
              >
                Vào Đọc hiểu · Open Reading Test
              </button>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-emerald-200 flex items-center justify-center">
                  <PenTool className="w-6 h-6 text-emerald-700" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">3. Tiếng Việt Viết</h2>
                  <p className="text-xs italic font-semibold text-emerald-800">WRITING TEST · Dictation &amp; Paragraph</p>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Đề kiểm tra Viết thang điểm 10: Chính tả Nghe – viết có đọc chậm &amp; vở ô ly, bài tập luật chính tả c/k, g/gh, ng/ngh và Tập làm văn viết đoạn 3–5 câu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('writing')}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
              >
                Vào Luyện Viết · Open Writing Test
              </button>
            </div>
          </div>

          {/* Secondary Quick-Access Zones */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setTab('math');
                setMathSubMode('topics');
              }}
              className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
            >
              <Filter className="w-5 h-5 text-sky-700" />
              <h3 className="font-bold text-slate-900">Ôn tập theo 11 chủ đề</h3>
              <p className="text-xs italic text-sky-800">Practice by Topic &amp; Level 1–3</p>
              <p className="text-xs text-slate-600">Chọn đúng mạch kiến thức &amp; mức độ cần rèn.</p>
            </button>

            <button
              type="button"
              onClick={() => startTimedPaper(MATH_EXAM_PAPERS[0])}
              className="text-left bg-white border border-slate-200 hover:border-amber-400 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
            >
              <FileText className="w-5 h-5 text-amber-700" />
              <h3 className="font-bold text-slate-900">Đề Giữa học kỳ I</h3>
              <p className="text-xs italic text-sky-800">Midterm Periodic Exams</p>
              <p className="text-xs text-slate-600">Làm ngay Đề Giữa HK1 Toán 2 có đồng hồ 40 phút.</p>
            </button>

            <button
              type="button"
              onClick={() => startTimedPaper(MATH_EXAM_PAPERS[1])}
              className="text-left bg-white border border-slate-200 hover:border-orange-400 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
            >
              <Trophy className="w-5 h-5 text-orange-700" />
              <h3 className="font-bold text-slate-900">Đề Cuối học kỳ I</h3>
              <p className="text-xs italic text-sky-800">Final Semester 1 Exams</p>
              <p className="text-xs text-slate-600">Cấu trúc chuẩn GDPT 2018 có đáp án chi tiết.</p>
            </button>

            <button
              type="button"
              onClick={() => setTab('history')}
              className="text-left bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl p-5 space-y-1.5 cursor-pointer transition-colors"
            >
              <History className="w-5 h-5 text-emerald-700" />
              <h3 className="font-bold text-slate-900">Lịch sử &amp; Kết quả</h3>
              <p className="text-xs italic text-sky-800">Saved Exam History</p>
              <p className="text-xs text-slate-600">
                {examAttempts.length > 0
                  ? `${examAttempts.length} bài thi đã lưu · Cao nhất ${bestScore}/10`
                  : 'Theo dõi điểm số và tiến bộ từng lần làm đề.'}
              </p>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: MATH TEST */}
      {tab === 'math' && (
        <div className="space-y-6">
          {/* Sub-mode switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMathSubMode('papers')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                  mathSubMode === 'papers' ? 'bg-sky-600 text-white' : 'bg-slate-50 text-slate-700 hover:bg-sky-50'
                }`}
              >
                Bộ Đề Kiểm Tra Định Kỳ ({MATH_EXAM_PAPERS.length})
              </button>
              <button
                type="button"
                onClick={() => setMathSubMode('topics')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                  mathSubMode === 'topics' ? 'bg-sky-600 text-white' : 'bg-slate-50 text-slate-700 hover:bg-sky-50'
                }`}
              >
                Ôn tập theo 11 Chủ đề &amp; 3 Mức độ
              </button>
              <button
                type="button"
                onClick={() => setMathSubMode('types')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                  mathSubMode === 'types' ? 'bg-sky-600 text-white' : 'bg-slate-50 text-slate-700 hover:bg-sky-50'
                }`}
              >
                Luyện theo Dạng bài
              </button>
            </div>
            <button
              type="button"
              onClick={() => startTimedPaper(generateMockMathPaper())}
              className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sinh đề thi thử mới</span>
            </button>
          </div>

          {mathSubMode === 'papers' && (
            <div className="grid md:grid-cols-2 gap-5">
              {MATH_EXAM_PAPERS.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-white border border-slate-200 hover:border-sky-300 rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-sky-700">
                      {paper.category === 'midterm'
                        ? 'Giữa học kỳ I · Midterm'
                        : paper.category === 'final'
                        ? 'Cuối học kỳ I · Final'
                        : 'Đề thi thử · Mock Test'}{' '}
                      · {paper.questions.length} câu · {paper.durationMin} phút
                    </p>
                    <h3 className="text-lg font-extrabold text-slate-900">{paper.titleVi}</h3>
                    <p className="text-xs italic text-sky-800">{paper.titleEn}</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{paper.subtitleVi}</p>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => startTimedPaper(paper)}
                      className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
                    >
                      Bắt đầu làm đề · Start Exam
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => downloadWordDocument(buildExamPaperDocument(paper, teacherProfile, true))}
                        className="py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Tải Word (.doc)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => printOfficialDocumentPdf(buildExamPaperDocument(paper, teacherProfile, true))}
                        className="py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>In / Xuất PDF</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {(mathSubMode === 'topics' || mathSubMode === 'types') && (
            <div className="space-y-5">
              {/* Filter Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                {mathSubMode === 'topics' ? (
                  <>
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-700">
                        Chọn 1 trong 11 mạch kiến thức Toán 2 · Choose Math Strand:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedStrand('all')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            selectedStrand === 'all'
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300'
                          }`}
                        >
                          Tất cả 11 chủ đề ({MATH_TOPIC_BANK.length})
                        </button>
                        {MATH_EXAM_STRANDS.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setSelectedStrand(st.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                              selectedStrand === st.id
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300'
                            }`}
                          >
                            {st.shortVi}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <p className="text-xs font-bold text-slate-700">
                        Chọn mức độ nhận thức · Assessment Level:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(['all', 1, 2, 3] as const).map((lvl) => (
                          <button
                            key={String(lvl)}
                            type="button"
                            onClick={() => setSelectedLevel(lvl)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                              selectedLevel === lvl
                                ? 'bg-amber-500 text-white'
                                : 'bg-amber-50/70 border border-amber-200 text-amber-950 hover:bg-amber-100'
                            }`}
                          >
                            {lvl === 'all'
                              ? 'Tất cả 3 mức độ · All Levels'
                              : `${EXAM_LEVEL_LABELS[lvl].vi} · ${EXAM_LEVEL_LABELS[lvl].en}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-700">
                      Chọn dạng bài luyện tập · Choose Question Format:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: 'all', label: 'Tất cả dạng bài / All' },
                          { id: 'mcq', label: 'Trắc nghiệm / Multiple Choice' },
                          { id: 'fill', label: 'Điền số / Fill in Blank' },
                          { id: 'true-false', label: 'Đúng – Sai / True or False' },
                          { id: 'match', label: 'Nối cặp / Matching' },
                          { id: 'order', label: 'Sắp xếp / Ordering' },
                          { id: 'word-problem', label: 'Giải toán có lời văn / Word Problems' },
                        ] as const
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedKind(item.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                            selectedKind === item.id
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-600">
                    Tìm thấy <strong className="font-mono text-sky-800">{filteredMathQuestions.length}</strong> câu hỏi song ngữ phù hợp.
                  </p>
                  {filteredMathQuestions.length > 0 && (
                    <button
                      type="button"
                      onClick={launchFilteredMiniExam}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      Thi tính giờ bộ {Math.min(10, filteredMathQuestions.length)} câu này · Timed Quiz
                    </button>
                  )}
                  {filteredMathQuestions.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          downloadWordDocument(
                            buildWorksheetDocument(
                              'PHIẾU ÔN TẬP TOÁN 2 SONG NGỮ THEO CHỦ ĐỀ',
                              'Grade 2 Bilingual Math Topic Review Worksheet',
                              filteredMathQuestions.slice(0, 15),
                              teacherProfile
                            )
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Phiếu Word</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          printOfficialDocumentPdf(
                            buildWorksheetDocument(
                              'PHIẾU ÔN TẬP TOÁN 2 SONG NGỮ THEO CHỦ ĐỀ',
                              'Grade 2 Bilingual Math Topic Review Worksheet',
                              filteredMathQuestions.slice(0, 15),
                              teacherProfile
                            )
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>In / PDF</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Interactive Question Practice Stage */}
              {filteredMathQuestions.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                    <span>
                      Đang luyện: <strong>{filteredMathQuestions[topicPracticeIdx]?.strandVi}</strong> ·{' '}
                      <span className="text-amber-700 font-semibold">
                        {EXAM_LEVEL_LABELS[filteredMathQuestions[topicPracticeIdx].level].vi}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={topicPracticeIdx === 0}
                        onClick={() => setTopicPracticeIdx((i) => Math.max(0, i - 1))}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 font-semibold cursor-pointer"
                      >
                        ← Trước
                      </button>
                      <button
                        type="button"
                        disabled={topicPracticeIdx >= filteredMathQuestions.length - 1}
                        onClick={() =>
                          setTopicPracticeIdx((i) => Math.min(filteredMathQuestions.length - 1, i + 1))
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 font-semibold cursor-pointer"
                      >
                        Tiếp →
                      </button>
                    </div>
                  </div>

                  <QuestionCard
                    question={filteredMathQuestions[topicPracticeIdx]}
                    indexNumber={topicPracticeIdx + 1}
                    totalQuestions={filteredMathQuestions.length}
                    onAnswered={(ok) =>
                      recordAnswer(ok, filteredMathQuestions[topicPracticeIdx].topicTag)
                    }
                    onNext={
                      topicPracticeIdx < filteredMathQuestions.length - 1
                        ? () => setTopicPracticeIdx((i) => i + 1)
                        : () => setTopicPracticeIdx(0)
                    }
                    isLast={topicPracticeIdx === filteredMathQuestions.length - 1}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VIETNAMESE READING TEST */}
      {tab === 'reading' && (
        <div className="space-y-5">
          <div className="bg-orange-50/60 border border-orange-200 rounded-2xl p-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              Luyện đề Tiếng Việt Đọc hiểu · Vietnamese Reading Comprehension Tests
            </h2>
            <p className="text-sm text-slate-700 mt-1">
              Bài đọc giữ nguyên tiếng Việt trong sáng phù hợp học sinh lớp 2 (có loa nghe đọc mẫu từng câu và ghi âm đọc to). Toàn bộ câu hỏi đọc hiểu, từ loại và dấu câu đều trình bày song ngữ Anh – Việt.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {READING_EXAM_PAPERS.map((paper) => (
              <div
                key={paper.id}
                className="bg-white border border-slate-200 hover:border-orange-300 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-orange-700">
                    {paper.category === 'midterm' ? 'Giữa HK1 · Midterm' : 'Cuối HK1 · Final'} ·{' '}
                    {paper.questions.length} câu · {paper.durationMin} phút
                  </p>
                  <h3 className="text-lg font-extrabold text-slate-900">{paper.titleVi}</h3>
                  <p className="text-xs italic text-sky-800">{paper.titleEn}</p>
                  <p className="text-xs font-semibold text-slate-700 bg-orange-50 rounded-lg px-3 py-2 border border-orange-100">
                    Bài đọc: "{paper.passageTitle}"
                  </p>
                  <p className="text-sm text-slate-600">{paper.subtitleVi}</p>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => startTimedPaper(paper)}
                    className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm cursor-pointer"
                  >
                    Làm đề Đọc hiểu · Start Reading Test
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => downloadWordDocument(buildExamPaperDocument(paper, teacherProfile, true))}
                      className="py-2 rounded-xl bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-900 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Tải Word</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printOfficialDocumentPdf(buildExamPaperDocument(paper, teacherProfile, true))}
                      className="py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>In / PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: VIETNAMESE WRITING TEST */}
      {tab === 'writing' && (
        <div className="space-y-5">
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              Luyện đề Tiếng Việt Viết · Vietnamese Writing &amp; Dictation Tests
            </h2>
            <p className="text-sm text-slate-700 mt-1">
              Mỗi đề chuẩn thang điểm 10 lớp 2: Phần 1 Chính tả Nghe – viết (có loa đọc chậm + vở ô ly + bài tập luật chính tả c/k, g/gh, ng/ngh, ch/tr, s/x, l/n) và Phần 2 Tập làm văn viết đoạn ngắn 3–5 câu có gợi ý song ngữ.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {WRITING_EXAM_PAPERS.map((paper) => (
              <div
                key={paper.id}
                className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-emerald-700">
                    {paper.category === 'midterm' ? 'Giữa HK1 · Midterm' : 'Cuối HK1 · Final'} · {paper.durationMin} phút · 10 điểm
                  </p>
                  <h3 className="text-lg font-extrabold text-slate-900">{paper.titleVi}</h3>
                  <p className="text-xs italic text-sky-800">{paper.titleEn}</p>
                  <div className="text-xs text-slate-600 space-y-1 bg-emerald-50/70 rounded-xl p-3 border border-emerald-100">
                    <p className="font-semibold text-slate-800">· {paper.dictationTitleVi}</p>
                    <p>· {paper.compositionPromptVi.slice(0, 95)}...</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => startWritingPaper(paper)}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm cursor-pointer"
                  >
                    Làm bài Viết · Start Writing Test
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => downloadWordDocument(buildWritingExamDocument(paper, teacherProfile))}
                      className="py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Tải Word</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => printOfficialDocumentPdf(buildWritingExamDocument(paper, teacherProfile))}
                      className="py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>In / PDF</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: COMBINED & MOCK EXAMS */}
      {tab === 'mock' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-5">
            {/* Combined Bilingual HK1 Exam */}
            <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <p className="text-xs font-bold text-sky-800">
                  Đề kiểm tra Tổng hợp · Combined Semester 1 Exam · 10 câu · 40 phút
                </p>
                <h2 className="text-xl font-extrabold text-slate-900">{COMBINED_MOCK_EXAM.titleVi}</h2>
                <p className="text-xs italic text-sky-800">{COMBINED_MOCK_EXAM.titleEn}</p>
                <p className="text-sm text-slate-700 leading-relaxed">{COMBINED_MOCK_EXAM.subtitleVi}</p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => startTimedPaper(COMBINED_MOCK_EXAM)}
                  className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer"
                >
                  Thi Đề Tổng hợp ngay · Start Combined Exam
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadWordDocument(buildExamPaperDocument(COMBINED_MOCK_EXAM, teacherProfile, true))
                    }
                    className="py-2 rounded-xl bg-white hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Tải Đề Word</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      printOfficialDocumentPdf(buildExamPaperDocument(COMBINED_MOCK_EXAM, teacherProfile, true))
                    }
                    className="py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>In / PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Dynamic Mock Math Generator */}
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <p className="text-xs font-bold text-amber-800">
                  Máy sinh đề thi thử tự động · Dynamic Mock Generator · 10 câu · 40 phút
                </p>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Tạo Đề thi thử Toán 2 Song ngữ mới
                </h2>
                <p className="text-xs italic text-sky-800">
                  Generate a Fresh Randomized Grade 2 Bilingual Math Mock Exam
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  Mỗi lần nhấn sẽ tạo một đề thi mới hoàn toàn gồm phép tính cộng trừ có nhớ, đường gấp khúc, hình học, đồng hồ, lịch và bài toán có lời văn kèm đầy đủ song ngữ Anh – Việt.
                </p>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => startTimedPaper(generateMockMathPaper())}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Tạo đề &amp; Thi ngay · Generate &amp; Start</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadWordDocument(buildExamPaperDocument(generateMockMathPaper(), teacherProfile, true))
                  }
                  className="w-full py-2 rounded-xl bg-white hover:bg-amber-100 border border-amber-200 text-amber-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Sinh &amp; Tải đề thi thử Word (.doc)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: HISTORY & RESULTS */}
      {tab === 'history' && (
        <div className="space-y-6">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Tổng số bài đã nộp</p>
              <p className="text-3xl font-mono font-extrabold text-slate-900 mt-1">{examAttempts.length}</p>
              <p className="text-xs italic text-slate-400">Total Completed Exams</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Điểm trung bình</p>
              <p className="text-3xl font-mono font-extrabold text-sky-700 mt-1">{avgScore}/10</p>
              <p className="text-xs italic text-slate-400">Average Score</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Điểm cao nhất</p>
              <p className="text-3xl font-mono font-extrabold text-emerald-700 mt-1">{bestScore}/10</p>
              <p className="text-xs italic text-slate-400">Highest Score</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-semibold text-slate-500">Số lần Hoàn thành tốt</p>
              <p className="text-3xl font-mono font-extrabold text-amber-600 mt-1">{excellentCount}</p>
              <p className="text-xs italic text-slate-400">Scores 9–10 / 10</p>
            </div>
          </div>

          {/* Filter + List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Lịch sử làm bài &amp; Bảng điểm · Exam Attempt History
                </h2>
                <p className="text-xs text-slate-500">
                  Giáo viên phụ trách: {TEACHER_FULL_NAME} · Tự động lưu trên thiết bị và đồng bộ lên Firebase Cloud.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadWordDocument(buildLearningReportDocument(progress, examAttempts, teacherProfile))
                  }
                  className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Xuất Báo cáo Word</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    printOfficialDocumentPdf(buildLearningReportDocument(progress, examAttempts, teacherProfile))
                  }
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In / PDF</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'math', label: 'Toán' },
                    { id: 'reading', label: 'Đọc hiểu' },
                    { id: 'writing', label: 'Viết' },
                    { id: 'combined', label: 'Tổng hợp' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHistoryFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      historyFilter === f.id
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleHistory.length === 0 ? (
              <div className="text-center py-10 space-y-3 border border-dashed border-slate-200 rounded-2xl">
                <p className="text-sm font-semibold text-slate-700">
                  Chưa có bài kiểm tra nào trong mục này. Hãy thử sức với một đề thi ngay nhé!
                </p>
                <p className="text-xs italic text-slate-500">
                  No completed exams yet. Start your first test to track your progress!
                </p>
                <button
                  type="button"
                  onClick={() => setTab('math')}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                >
                  Chọn đề thi ngay · Choose an Exam
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {visibleHistory.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-900 text-sm sm:text-base">{item.examTitleVi}</p>
                      <p className="text-xs italic text-sky-800">{item.examTitleEn}</p>
                      <p className="text-xs text-slate-500">
                        Đúng {item.correctCount}/{item.totalCount} · Thời gian {formatDuration(item.durationSec)} ·{' '}
                        {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <p className="text-xl font-mono font-extrabold text-slate-900">
                          {item.score10}
                          <span className="text-xs font-normal text-slate-500">/10</span>
                        </p>
                        <p
                          className={`text-xs font-bold ${
                            item.score10 >= 9
                              ? 'text-emerald-700'
                              : item.score10 >= 5
                              ? 'text-sky-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {item.ratingVi}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
