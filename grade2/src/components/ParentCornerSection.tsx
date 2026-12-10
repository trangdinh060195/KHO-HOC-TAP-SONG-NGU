import React, { useState } from 'react';
import { CheckCircle2, FileText, HeartHandshake, Printer } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { playFeedbackSound } from '../lib/audio';
import {
  buildLearningReportDocument,
  downloadWordDocument,
  printOfficialDocumentPdf,
} from '../lib/documentExport';
import { TEACHER_FULL_NAME } from '../types';

export function ParentCornerSection() {
  const {
    progress,
    examAttempts,
    teacherProfile,
    teacherAssignments,
    parentConfirmations,
    addParentConfirmation,
  } = useLearning();

  const [selectedTask, setSelectedTask] = useState(
    teacherAssignments[0]?.titleVi || 'Hoàn thành bài luyện tập Toán và đọc bài Tiếng Việt hôm nay'
  );
  const [parentNote, setParentNote] = useState('');
  const [confirmedToast, setConfirmedToast] = useState(false);

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.correctAnswers / progress.totalAnswered) * 100)
      : 100;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask.trim()) return;
    await addParentConfirmation(
      selectedTask,
      parentNote.trim() || 'Con đã tự giác học bài và đọc to cùng bố mẹ.'
    );
    setParentNote('');
    setConfirmedToast(true);
    playFeedbackSound('correct');
    setTimeout(() => setConfirmedToast(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Đồng hành cùng con lớp 2 tại nhà · Family Companion Portal
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Góc Phụ Huynh – Parent Corner
          </h2>
          <p className="text-sm italic text-sky-800 mt-1">
            Track weekly &amp; monthly progress, review practice areas, and confirm home learning missions.
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-2">
            Giáo viên phụ trách – Teacher: <span className="text-sky-800">{TEACHER_FULL_NAME}</span> · {teacherProfile.classroomName}, {teacherProfile.schoolName}
          </p>
        </div>
        <HeartHandshake className="w-10 h-10 text-emerald-600 shrink-0" />
      </div>

      {/* Weekly & Monthly Progress Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Báo cáo tiến bộ tuần này · Weekly Summary</h3>
              <p className="text-xs text-slate-500">
                Học sinh: {progress.displayName} · GV phụ trách: {TEACHER_FULL_NAME}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  downloadWordDocument(buildLearningReportDocument(progress, examAttempts, teacherProfile))
                }
                className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Xuất Word</span>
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
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
            <div className="p-4 rounded-xl bg-sky-50 border border-sky-100">
              <span className="block font-sans text-xs text-slate-600">Toán 2 hoàn thành</span>
              <span className="text-2xl font-bold text-sky-800">{progress.completedMathLessons.length}/36</span>
            </div>
            <div className="p-4 rounded-xl bg-orange-50 border border-orange-100">
              <span className="block font-sans text-xs text-slate-600">Tiếng Việt 2</span>
              <span className="text-2xl font-bold text-orange-800">{progress.completedViLessons.length}/10</span>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="block font-sans text-xs text-slate-600">Độ chính xác</span>
              <span className="text-2xl font-bold text-emerald-800">{accuracy}%</span>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
              <span className="block font-sans text-xs text-slate-600">Thử thách ngày</span>
              <span className="text-2xl font-bold text-amber-800">{progress.dailyCompletedDates.length} ngày</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Nội dung con cần rèn luyện &amp; Gợi ý đồng hành</h3>
          <div className="space-y-3 text-sm text-slate-700">
            <p>
              <strong>Mục cần ôn thêm:</strong>{' '}
              {progress.weakTopics.length > 0
                ? progress.weakTopics.join(', ')
                : 'Con đang nắm chắc các bài đã học! Phụ huynh có thể cho con thử Phòng Luyện Tập Toán hoặc 10 Trò chơi.'}
            </p>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5 text-xs sm:text-sm text-amber-950">
              <p className="font-bold">3 bước đồng hành 15 phút mỗi tối cùng con lớp 2:</p>
              <p>1. Để con tự đọc to câu hỏi tiếng Việt rồi nhấn nút <strong>Listen</strong> nghe câu tiếng Anh.</p>
              <p>2. Khuyến khích con thử nháp hoặc nhấn <strong>Gợi ý MATHY</strong> trước khi chốt đáp án.</p>
              <p>3. Khen ngợi sự cố gắng của con thay vì tạo áp lực điểm số.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Completed Tasks */}
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleConfirm} className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Xác nhận nhiệm vụ con đã thực hiện</h3>
            <p className="text-xs italic text-sky-800">Confirm completed home study task</p>
          </div>
          <label className="block text-xs font-semibold text-slate-700 space-y-1">
            <span>Chọn hoặc nhập nhiệm vụ · Task</span>
            <input
              type="text"
              value={selectedTask}
              onChange={(e) => setSelectedTask(e.target.value)}
              maxLength={160}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700 space-y-1">
            <span>Lời khen / Ghi chú của phụ huynh · Parent Note</span>
            <textarea
              rows={3}
              value={parentNote}
              onChange={(e) => setParentNote(e.target.value)}
              maxLength={300}
              placeholder="Ví dụ: Con đã làm xong 5 bài Toán và đọc to bài Cây xấu hổ rất diễn cảm!"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-emerald-700">
              {confirmedToast ? 'Đã xác nhận nhiệm vụ thành công!' : ''}
            </span>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              Xác nhận hoàn thành / Confirm Task
            </button>
          </div>
        </form>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">
            Lịch sử xác nhận của phụ huynh ({parentConfirmations.length})
          </h3>
          {parentConfirmations.length === 0 ? (
            <p className="text-sm text-slate-500">
              Chưa có lượt xác nhận nào. Phụ huynh hãy xác nhận nhiệm vụ đầu tiên sau khi con hoàn thành bài học hôm nay nhé!
            </p>
          ) : (
            <div className="space-y-3">
              {parentConfirmations.slice(0, 6).map((c) => (
                <div key={c.id} className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-1">
                  <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đã xác nhận
                    </span>
                    <span className="font-mono">{c.confirmedDate}</span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{c.taskTitle}</p>
                  {c.parentNote && <p className="text-xs text-slate-600">{c.parentNote}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
