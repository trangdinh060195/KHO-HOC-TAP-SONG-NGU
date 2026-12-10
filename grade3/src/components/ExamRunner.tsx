import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Flag,
  Send,
  Volume2,
} from 'lucide-react';
import { TEACHER_IDENTITY } from '../constants/branding';
import { ExamAttempt, ExamPaper, StudentProgress } from '../types';
import { playCelebrateSound, speakText } from '../utils/audio';
import { exportExamToPdf, exportExamToWord } from '../utils/exporters';
import { BilingualQuestionBox, checkQuestionCorrect } from './BilingualQuestionBox';

interface ExamRunnerProps {
  exam: ExamPaper;
  progress: StudentProgress;
  onExit: () => void;
  onSubmitAttempt: (attempt: ExamAttempt, starsEarned: number) => void;
  onAudioPlay: (text: string) => void;
}

export const ExamRunner: React.FC<ExamRunnerProps> = ({
  exam,
  progress,
  onExit,
  onSubmitAttempt,
  onAudioPlay,
}) => {
  const draftKey = `mva3_exam_draft_${exam.id}`;
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      const saved = sessionStorage.getItem(draftKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [startedAt] = useState(() => new Date().toISOString());
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submittedAttempt, setSubmittedAttempt] = useState<ExamAttempt | null>(null);

  // Auto-save draft answers
  useEffect(() => {
    if (submittedAttempt) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(answers));
    } catch {
      // ignore
    }
  }, [answers, draftKey, submittedAttempt]);

  const finalizeSubmit = useCallback(() => {
    if (submittedAttempt) return;
    let autoScore = 0;
    let maxAutoScore = 0;
    let maxManualScore = 0;
    let correctCount = 0;
    let totalGradedCount = 0;
    const weakSet = new Set<string>();

    exam.questions.forEach((q, idx) => {
      const pts = q.points ?? 1;
      const ans = answers[q.id] || '';
      if (q.type === 'essay') {
        maxManualScore += pts;
      } else {
        maxAutoScore += pts;
        totalGradedCount += 1;
        const ok = checkQuestionCorrect(q, ans);
        if (ok) {
          autoScore += pts;
          correctCount += 1;
        } else {
          weakSet.add(`Câu ${idx + 1}: ${q.promptVi.slice(0, 48)}...`);
        }
      }
    });

    const elapsedSec = Math.max(1, exam.durationMinutes * 60 - secondsLeft);
    const attempt: ExamAttempt = {
      id: `att_${Date.now()}`,
      examId: exam.id,
      examTitleVi: exam.titleVi,
      examTitleEn: exam.titleEn,
      subject: exam.subject,
      studentName: progress.studentName,
      studentId: progress.studentId,
      startedAt,
      submittedAt: new Date().toISOString(),
      durationSeconds: elapsedSec,
      answers,
      autoScore: Math.round(autoScore * 10) / 10,
      maxAutoScore: Math.round(maxAutoScore * 10) / 10,
      maxManualScore: Math.round(maxManualScore * 10) / 10,
      totalScore: Math.round(autoScore * 10) / 10,
      maxTotalScore: exam.totalPoints,
      correctCount,
      totalGradedCount,
      weakTopics: Array.from(weakSet).slice(0, 4),
      status: maxManualScore > 0 ? 'pending-review' : 'auto-graded',
    };

    try {
      sessionStorage.removeItem(draftKey);
    } catch {
      // ignore
    }

    setShowConfirmModal(false);
    setSubmittedAttempt(attempt);
    playCelebrateSound();
    const starsEarned = Math.max(5, Math.round(autoScore * 2));
    onSubmitAttempt(attempt, starsEarned);
  }, [answers, draftKey, exam, onSubmitAttempt, progress, secondsLeft, startedAt, submittedAttempt]);

  // Countdown timer + auto-submit
  useEffect(() => {
    if (submittedAttempt) return;
    if (secondsLeft <= 0) {
      finalizeSubmit();
      return;
    }
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft, submittedAttempt, finalizeSubmit]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const answeredCount = exam.questions.filter((q) => (answers[q.id] || '').trim().length > 0).length;
  const unansweredCount = exam.questions.length - answeredCount;

  if (submittedAttempt) {
    const pct =
      submittedAttempt.maxAutoScore > 0
        ? Math.round((submittedAttempt.autoScore / submittedAttempt.maxAutoScore) * 100)
        : 100;

    return (
      <div className="space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Phòng luyện đề</span>
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportExamToWord(exam, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Tải Đề + Đáp án Word</span>
            </button>
            <button
              type="button"
              onClick={() => exportExamToPdf(exam, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Tải PDF</span>
            </button>
          </div>
        </div>

        {/* Summary Banner */}
        <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/70 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Đã nộp bài thành công · Submitted · {TEACHER_IDENTITY.signatureEn}
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">{exam.titleVi}</h2>
              <p className="text-sm italic text-sky-700">{exam.titleEn}</p>
            </div>
            <div className="rounded-2xl bg-white border border-emerald-200 px-6 py-4 text-center font-mono-num">
              <div className="text-xs font-semibold text-slate-500">Điểm chấm tự động</div>
              <div className="text-3xl font-extrabold text-emerald-700">
                {submittedAttempt.autoScore} / {submittedAttempt.maxAutoScore}
              </div>
              {submittedAttempt.maxManualScore > 0 && (
                <div className="text-[11px] font-semibold text-amber-700 mt-0.5">
                  + {submittedAttempt.maxManualScore} điểm tự luận chờ cô Tán Thị Diệp chấm
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm font-mono-num">
            <div className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="text-xs text-slate-500">Số câu đúng</div>
              <div className="font-bold text-slate-900">{submittedAttempt.correctCount}/{submittedAttempt.totalGradedCount}</div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="text-xs text-slate-500">Tỷ lệ chính xác</div>
              <div className="font-bold text-sky-700">{pct}%</div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="text-xs text-slate-500">Thời gian làm bài</div>
              <div className="font-bold text-slate-900">
                {Math.floor(submittedAttempt.durationSeconds / 60)}p {submittedAttempt.durationSeconds % 60}s
              </div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200 p-3">
              <div className="text-xs text-slate-500">Sao thưởng</div>
              <div className="font-bold text-amber-600">+{Math.max(5, Math.round(submittedAttempt.autoScore * 2))} ★</div>
            </div>
          </div>

          {submittedAttempt.weakTopics.length > 0 && (
            <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4 text-sm">
              <div className="font-bold text-amber-900">Gợi ý các câu cần ôn lại · Areas to Review:</div>
              <ul className="mt-1 list-disc pl-5 text-slate-700 space-y-0.5">
                {submittedAttempt.weakTopics.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Full solutions */}
        <div className="space-y-4">
          <h3 className="text-xl font-extrabold text-slate-900">
            Đáp án & Hướng dẫn giải chi tiết song ngữ
          </h3>
          {exam.questions.map((q, idx) => (
            <BilingualQuestionBox
              key={q.id}
              question={q}
              index={idx}
              mode="exam"
              value={answers[q.id] || ''}
              showExplanation
              onAudioPlay={onAudioPlay}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Sticky Exam Bar */}
      <div className="sticky top-16 z-20 rounded-2xl border border-sky-200 bg-white/95 backdrop-blur px-5 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-sky-700">
            {exam.code} · Giáo viên phụ trách: {TEACHER_IDENTITY.fullNameUpper}
          </div>
          <div className="text-sm sm:text-base font-extrabold text-slate-900">{exam.titleVi}</div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-extrabold font-mono-num ${
              secondsLeft < 180 ? 'bg-rose-100 text-rose-700' : 'bg-sky-50 text-sky-800'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>

          <div className="text-xs font-bold text-slate-600 font-mono-num">
            Đã làm: {answeredCount}/{exam.questions.length}
          </div>

          <button
            type="button"
            onClick={() => setShowConfirmModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Nộp bài · Submit</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Thoát
          </button>
        </div>
      </div>

      {/* Question Navigator Map */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="text-xs font-bold text-slate-500 mb-2">
          Bản đồ câu hỏi (Tự động lưu nháp · Đáp án ẩn khi đang làm bài)
        </div>
        <div className="flex flex-wrap gap-2">
          {exam.questions.map((q, idx) => {
            const hasAns = (answers[q.id] || '').trim().length > 0;
            const isFlagged = Boolean(flagged[q.id]);
            return (
              <a
                key={q.id}
                href={`#exam-q-${idx}`}
                className={`relative flex h-9 w-9 items-center justify-center rounded-xl border text-xs font-bold font-mono-num transition ${
                  hasAns
                    ? 'border-sky-500 bg-sky-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300'
                }`}
              >
                {idx + 1}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-amber-400 border border-white" />
                )}
              </a>
            );
          })}
        </div>
      </div>

      {/* Reading Passage if Vietnamese Reading Exam */}
      {exam.passageVi && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-extrabold text-slate-900">{exam.passageTitleVi || 'BÀI ĐỌC THẦM'}</h3>
            <button
              type="button"
              onClick={() => speakText(exam.passageVi!, 'vi-VN')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Nghe đọc bài</span>
            </button>
          </div>
          <div className="rounded-xl bg-white border border-amber-200/70 p-5 text-[16.5px] leading-[1.8] text-slate-900 whitespace-pre-line">
            {exam.passageVi}
          </div>
        </div>
      )}

      {/* Questions */}
      <div className="space-y-4">
        {exam.questions.map((q, idx) => (
          <div key={q.id} id={`exam-q-${idx}`} className="scroll-mt-36 space-y-1.5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                  flagged[q.id] ? 'text-amber-700' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{flagged[q.id] ? 'Đã gắn cờ xem lại' : 'Gắn cờ xem lại'}</span>
              </button>
            </div>
            <BilingualQuestionBox
              question={q}
              index={idx}
              mode="exam"
              value={answers[q.id] || ''}
              onChange={(val) => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
              onAudioPlay={onAudioPlay}
            />
          </div>
        ))}
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              {unansweredCount > 0 ? (
                <AlertTriangle className="h-7 w-7 text-amber-500 shrink-0" />
              ) : (
                <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
              )}
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Xác nhận nộp bài kiểm tra?</h3>
                <p className="text-xs italic text-sky-700">Confirm exam submission?</p>
              </div>
            </div>
            <p className="text-sm text-slate-600">
              {unansweredCount > 0
                ? `Em vẫn còn ${unansweredCount} câu chưa điền đáp án. Em có muốn quay lại kiểm tra thêm hay nộp bài ngay?`
                : 'Em đã hoàn thành tất cả các câu hỏi! Bấm Xác nhận nộp bài để xem điểm và lời giải chi tiết ngay.'}
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Kiểm tra lại
              </button>
              <button
                type="button"
                onClick={finalizeSubmit}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
