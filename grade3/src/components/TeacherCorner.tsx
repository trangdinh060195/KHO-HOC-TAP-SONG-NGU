import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Download,
  Megaphone,
  MonitorPlay,
  Plus,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { TEACHER_IDENTITY, VISUAL_ASSETS } from '../constants/branding';
import { MATH_LESSONS } from '../data/mathCurriculum';
import { VN_LESSONS } from '../data/vietnameseCurriculum';
import {
  AppSection,
  ClassAnnouncement,
  CognitiveLevel,
  ExamAttempt,
  StudentProgress,
  TeacherAssignment,
} from '../types';
import { speakText } from '../utils/audio';
import { exportStudentReportToWord, exportWorksheetToWord } from '../utils/exporters';
import { exportFullBackupJson, importFullBackupJson } from '../utils/storage';

interface TeacherCornerProps {
  progress: StudentProgress;
  attempts: ExamAttempt[];
  assignments: TeacherAssignment[];
  announcements: ClassAnnouncement[];
  lessonNotes: Record<string, string>;
  onAddAssignment: (assignment: TeacherAssignment) => void;
  onAddAnnouncement: (announcement: ClassAnnouncement) => void;
  onSaveLessonNote: (lessonId: string, note: string) => void;
  onCommentWriting: (submissionId: string, comment: string, score: number) => void;
  onNavigate: (section: AppSection) => void;
  onReloadFromBackup: () => void;
}

export const TeacherCorner: React.FC<TeacherCornerProps> = ({
  progress,
  attempts,
  assignments,
  announcements,
  lessonNotes,
  onAddAssignment,
  onAddAnnouncement,
  onSaveLessonNote,
  onCommentWriting,
  onNavigate,
  onReloadFromBackup,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState(MATH_LESSONS[0].id);
  const [noteDraft, setNoteDraft] = useState(lessonNotes[MATH_LESSONS[0].id] || '');
  const [presentMode, setPresentMode] = useState(false);

  // Assignment form
  const [asgTitleVi, setAsgTitleVi] = useState('');
  const [asgTitleEn, setAsgTitleEn] = useState('');
  const [asgSubject, setAsgSubject] = useState<TeacherAssignment['subject']>('math');
  const [asgTarget, setAsgTarget] = useState<TeacherAssignment['target']>('all-class');
  const [asgLevel, setAsgLevel] = useState<CognitiveLevel>('comprehension');
  const [asgDueDate, setAsgDueDate] = useState('2026-12-25');
  const [asgNote, setAsgNote] = useState('');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  // Writing feedback drafts
  const [writingDrafts, setWritingDrafts] = useState<Record<string, { comment: string; score: string }>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const activeMathLesson = MATH_LESSONS.find((l) => l.id === selectedLessonId) || MATH_LESSONS[0];

  const handleSelectLesson = (id: string) => {
    setSelectedLessonId(id);
    setNoteDraft(lessonNotes[id] || '');
  };

  const handleCreateAssignment = () => {
    if (!asgTitleVi.trim()) return;
    const targetLabel =
      asgTarget === 'all-class'
        ? 'Toàn lớp 3A'
        : asgTarget === 'group-a'
        ? 'Nhóm ôn tập tăng cường'
        : `Cá nhân: ${progress.studentName}`;

    onAddAssignment({
      id: `asg_${Date.now()}`,
      titleVi: asgTitleVi.trim(),
      titleEn: asgTitleEn.trim() || 'Assigned by Teacher Tán Thị Diệp',
      subject: asgSubject,
      target: asgTarget,
      targetLabel,
      dueDate: asgDueDate,
      level: asgLevel,
      noteVi: asgNote.trim() || 'Các em làm bài cẩn thận và bấm nghe phát âm tiếng Anh nhé!',
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: TEACHER_IDENTITY.fullNameUpper,
      parentConfirmed: false,
      studentCompleted: false,
    });
    setAsgTitleVi('');
    setAsgTitleEn('');
    setAsgNote('');
    setStatusMsg('Đã giao nhiệm vụ học tập mới thành công!');
  };

  const handleCreateAnnouncement = () => {
    if (!annTitle.trim() || !annContent.trim()) return;
    onAddAnnouncement({
      id: `ann_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      titleVi: annTitle.trim(),
      contentVi: annContent.trim(),
      author: `Cô ${TEACHER_IDENTITY.fullNameTitle}`,
    });
    setAnnTitle('');
    setAnnContent('');
    setStatusMsg('Đã đăng thông báo mới lên Trang chủ lớp 3A!');
  };

  const handleDownloadBackup = () => {
    const json = exportFullBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_Lop3A_Co_Tan_Thi_Diep_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Đã tải file sao lưu dữ liệu lớp học (.json) về máy!');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importFullBackupJson(String(reader.result || ''));
      if (ok) {
        onReloadFromBackup();
        setStatusMsg('Đã khôi phục dữ liệu từ file sao lưu thành công!');
      } else {
        setStatusMsg('File sao lưu không đúng định dạng JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Full-Screen Presentation Mode */}
      {presentMode && (
        <div className="fixed inset-0 z-50 bg-slate-950 text-white p-6 sm:p-10 overflow-y-auto flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                CHẾ ĐỘ TRÌNH CHIẾU LỚP HỌC · GIÁO VIÊN PHỤ TRÁCH: {TEACHER_IDENTITY.fullNameUpper}
              </div>
              <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold">
                Bài {activeMathLesson.number}: {activeMathLesson.titleVi}
              </h2>
              <p className="text-lg italic text-sky-300">
                Lesson {activeMathLesson.number}: {activeMathLesson.titleEn}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => speakText(`Lesson ${activeMathLesson.number}. ${activeMathLesson.titleEn}`, 'en-US')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Read EN</span>
              </button>
              <button
                type="button"
                onClick={() => setPresentMode(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>Thoát trình chiếu</span>
              </button>
            </div>
          </div>

          <div className="my-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <h3 className="text-xl font-bold text-amber-400">Kiến thức trọng tâm · Key Knowledge</h3>
              <ul className="space-y-3 text-lg">
                {activeMathLesson.keyKnowledgeVi.map((k, i) => (
                  <li key={i}>
                    <div>★ {k}</div>
                    <div className="text-sm italic text-sky-300 ml-5">{activeMathLesson.keyKnowledgeEn[i]}</div>
                  </li>
                ))}
              </ul>
              {lessonNotes[activeMathLesson.id] && (
                <div className="rounded-2xl bg-emerald-950/60 border border-emerald-700 p-4 text-base text-emerald-200">
                  <b>Lưu ý của cô Tán Thị Diệp:</b> {lessonNotes[activeMathLesson.id]}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <h3 className="text-xl font-bold text-sky-400">Ví dụ minh họa · Worked Example</h3>
              <p className="text-xl font-bold">{activeMathLesson.exampleVi}</p>
              <p className="text-base italic text-sky-300">{activeMathLesson.exampleEn}</p>
              <ol className="space-y-2 text-base text-slate-200 pt-2">
                {activeMathLesson.exampleStepsVi.map((s, i) => (
                  <li key={i}>
                    {i + 1}. {s} <span className="italic text-sky-300">({activeMathLesson.exampleStepsEn[i]})</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 flex items-center justify-between text-xs text-slate-400">
            <span>{TEACHER_IDENTITY.websiteName} · {TEACHER_IDENTITY.className}</span>
            <span>{TEACHER_IDENTITY.signatureEn}</span>
          </div>
        </div>
      )}

      {/* Teacher Identity Header */}
      <div className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-amber-50/40 p-6 flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white shadow-sm bg-sky-100">
            <img
              src={VISUAL_ASSETS.teacherPortrait}
              alt={`Cô giáo ${TEACHER_IDENTITY.fullNameTitle}`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-left scale-110"
            />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
              Góc giáo viên – Teacher Corner · {TEACHER_IDENTITY.className}
            </div>
            <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {TEACHER_IDENTITY.fullNameUpper}
            </h1>
            <p className="text-sm text-slate-700">{TEACHER_IDENTITY.bioVi}</p>
            <p className="text-xs italic font-semibold text-sky-700">{TEACHER_IDENTITY.signatureEn}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
          >
            <BarChart3 className="h-4 w-4 text-sky-400" />
            <span>Mở Thống kê Website</span>
          </button>
          <button
            type="button"
            onClick={() => exportStudentReportToWord(progress, attempts)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Xuất báo cáo học tập HS</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm font-semibold text-emerald-900 flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {statusMsg}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)} className="text-xs underline cursor-pointer">
            Đóng
          </button>
        </div>
      )}

      {/* Teaching Presentation & Lesson Notes */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <BookOpen className="h-5 w-5 text-sky-600" />
            <span>Giảng dạy trên lớp, Ghi chú bài giảng & Trình chiếu</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPresentMode(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <MonitorPlay className="h-4 w-4" />
              <span>Trình chiếu lớp học</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportWorksheetToWord(
                  `Bài ${activeMathLesson.number}: ${activeMathLesson.titleVi}`,
                  activeMathLesson.titleEn,
                  'Phiếu bài tập Toán 3 – Lớp 3A',
                  activeMathLesson.questions
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Xuất phiếu Word</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="text-xs font-bold text-slate-700">
            Chọn bài học Toán 3 (hoặc Tiếng Việt 3) để ghi chú / trình chiếu:
            <select
              value={selectedLessonId}
              onChange={(e) => handleSelectLesson(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-medium"
            >
              <optgroup label="Toán 3 – Tập 1 (44 bài)">
                {MATH_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    Toán Bài {l.number}: {l.titleVi}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Tiếng Việt 3 – Tập 1 (32 bài)">
                {VN_LESSONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    TV Bài {l.number}: {l.titleVi}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Lời dặn / Ghi chú của cô Tán Thị Diệp (hiển thị trực tiếp trong bài học):
              <textarea
                rows={2}
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Ví dụ: Các em học thuộc bảng nhân 6 trước khi làm câu 4 và câu 5 nhé!"
                className="mt-1.5 w-full rounded-xl border border-slate-300 p-2.5 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                onSaveLessonNote(selectedLessonId, noteDraft.trim());
                setStatusMsg('Đã lưu ghi chú bài giảng của cô Tán Thị Diệp!');
              }}
              className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              Lưu ghi chú vào bài học
            </button>
          </div>
        </div>
      </div>

      {/* Assign Tasks & Post Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-sky-600" />
            <span>Giao bài tập theo lớp / nhóm / cá nhân ({assignments.length})</span>
          </h2>
          <input
            value={asgTitleVi}
            onChange={(e) => setAsgTitleVi(e.target.value)}
            placeholder="Tên nhiệm vụ tiếng Việt..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            value={asgTitleEn}
            onChange={(e) => setAsgTitleEn(e.target.value)}
            placeholder="English title (optional)..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select
              value={asgSubject}
              onChange={(e) => setAsgSubject(e.target.value as TeacherAssignment['subject'])}
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="math">Toán 3</option>
              <option value="vietnamese">Tiếng Việt 3</option>
              <option value="english">Tiếng Anh A1</option>
              <option value="exam">Luyện đề</option>
            </select>
            <select
              value={asgTarget}
              onChange={(e) => setAsgTarget(e.target.value as TeacherAssignment['target'])}
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="all-class">Toàn lớp 3A</option>
              <option value="group-a">Nhóm tăng cường</option>
              <option value="individual">Cá nhân</option>
            </select>
            <select
              value={asgLevel}
              onChange={(e) => setAsgLevel(e.target.value as CognitiveLevel)}
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="recognition">Cơ bản</option>
              <option value="comprehension">Thông hiểu</option>
              <option value="application">Nâng cao</option>
            </select>
            <input
              type="date"
              value={asgDueDate}
              onChange={(e) => setAsgDueDate(e.target.value)}
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs font-mono-num"
            />
          </div>
          <input
            value={asgNote}
            onChange={(e) => setAsgNote(e.target.value)}
            placeholder="Lời nhắn dặn dò phụ huynh & học sinh..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleCreateAssignment}
            className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
          >
            Giao bài ngay
          </button>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-amber-600" />
            <span>Đăng thông báo lớp học ({announcements.length})</span>
          </h2>
          <input
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Tiêu đề thông báo..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={4}
            value={annContent}
            onChange={(e) => setAnnContent(e.target.value)}
            placeholder="Nội dung thông báo gửi học sinh & phụ huynh lớp 3A..."
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
          <button
            type="button"
            onClick={handleCreateAnnouncement}
            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer"
          >
            Đăng thông báo lên Trang chủ
          </button>
        </div>
      </div>

      {/* Review Student Writing Submissions */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">
          Chấm bài Tập làm văn học sinh đã nộp ({progress.writingSubmissions.length})
        </h2>
        {progress.writingSubmissions.length === 0 ? (
          <p className="text-sm text-slate-500">
            Chưa có bài viết mới. Khi học sinh nộp đoạn văn ở mục Tiếng Việt 3 → tab Viết, bài sẽ hiện ngay tại đây để cô nhận xét.
          </p>
        ) : (
          <div className="space-y-3">
            {progress.writingSubmissions.map((sub) => {
              const draft = writingDrafts[sub.id] || {
                comment: sub.teacherComment || '',
                score: String(sub.score ?? 9),
              };
              return (
                <div key={sub.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                  <div className="flex flex-wrap justify-between text-xs font-bold text-slate-600">
                    <span>{progress.studentName} · {sub.lessonTitleVi}</span>
                    <span className="font-mono-num">{sub.submittedAt.slice(0, 10)}</span>
                  </div>
                  <p className="rounded-xl bg-white border border-slate-200 p-3 text-sm text-slate-800 whitespace-pre-line">
                    {sub.text}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={draft.score}
                      onChange={(e) =>
                        setWritingDrafts((p) => ({ ...p, [sub.id]: { ...draft, score: e.target.value } }))
                      }
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num"
                    />
                    <input
                      value={draft.comment}
                      onChange={(e) =>
                        setWritingDrafts((p) => ({ ...p, [sub.id]: { ...draft, comment: e.target.value } }))
                      }
                      placeholder="Lời khen / góp ý của cô Tán Thị Diệp..."
                      className="flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onCommentWriting(sub.id, draft.comment || 'Cô khen con viết rõ ý, giàu cảm xúc!', Number(draft.score) || 9);
                        setStatusMsg('Đã lưu nhận xét bài viết!');
                      }}
                      className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      Lưu nhận xét
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Local Mode Backup / Restore */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-600 max-w-2xl">
          <div className="font-bold text-slate-900">Lưu trữ cục bộ an toàn (Local Storage) & Sao lưu JSON</div>
          <p className="mt-0.5">
            Toàn bộ bài học, kết quả kiểm tra, bài viết và ghi chú lớp học được lưu trực tiếp trên trình duyệt này. Cô có thể xuất file sao lưu JSON để chuyển sang máy tính khác bất kỳ lúc nào.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Sao lưu JSON</span>
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>Khôi phục JSON</span>
            <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
          </label>
        </div>
      </div>
    </div>
  );
};
