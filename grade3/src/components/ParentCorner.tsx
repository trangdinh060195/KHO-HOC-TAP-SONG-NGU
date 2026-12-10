import React, { useState } from 'react';
import { BookHeart, CheckCircle2, HeartHandshake, MessageSquarePlus, Sparkles } from 'lucide-react';
import { TEACHER_IDENTITY } from '../constants/branding';
import { ExamAttempt, StudentProgress, TeacherAssignment } from '../types';

interface ParentCornerProps {
  progress: StudentProgress;
  attempts: ExamAttempt[];
  assignments: TeacherAssignment[];
  onToggleParentConfirm: (assignmentId: string) => void;
  onAddParentNote: (text: string) => void;
}

const SEVEN_SKILLS_GUIDE = [
  {
    num: 1,
    vi: 'Luyện đọc hiểu & Kể lại câu chuyện (10 phút/tối)',
    en: 'Reading & Storytelling Together',
    tip: 'Để con đọc to bài Tiếng Việt trên website hoặc bấm nghe giọng đọc mẫu, sau đó hỏi con 2 câu: "Nhân vật nào con thích nhất?" và "Bài học rút ra là gì?"',
  },
  {
    num: 2,
    vi: 'Ôn bảng nhân, bảng chia 2–9 bằng trò chơi',
    en: 'Playful Multiplication & Division Tables',
    tip: 'Thay vì ép con học vẹt, hãy cùng con chơi 1 ván Multiplication Race hoặc Division Challenge 5 phút và khen ngợi từng câu con trả lời đúng.',
  },
  {
    num: 3,
    vi: 'Giải bài toán có lời văn qua mô hình trực quan',
    en: 'Visual Problem Solving',
    tip: 'Khuyến khích con dùng thanh trượt ở Mô hình trực quan (Math Visual Lab) để tự nhìn thấy mối quan hệ "gấp lên", "giảm đi", "một phần mấy".',
  },
  {
    num: 4,
    vi: 'Rèn nghe – viết chính tả & viết đoạn văn ngắn',
    en: 'Dictation & Short Paragraph Writing',
    tip: 'Bấm nút "Nghe đọc mẫu" trong tab Viết, nhắc con viết hoa đầu câu và tên riêng, sau đó động viên con viết 4–5 câu thật tự nhiên.',
  },
  {
    num: 5,
    vi: 'Làm quen tiếng Anh A1 qua âm thanh tự nhiên',
    en: 'Daily A1 English Listening',
    tip: 'Cùng con bấm nút "Listen EN" ở mỗi câu hỏi và 19 câu lệnh lớp học (Open your book, Well done!) để con mạnh dạn lặp lại thành tiếng.',
  },
  {
    num: 6,
    vi: 'Rèn thói quen tự kiểm tra bài khi làm đề',
    en: 'Calm Exam & Self-Check Habits',
    tip: 'Khi con làm đề 30–40 phút trong Exam Master, tạo góc học yên tĩnh và nhắc con gắn cờ câu khó để soát lại trước khi nộp.',
  },
  {
    num: 7,
    vi: 'Ghi nhận tiến bộ nhỏ, không tạo áp lực điểm số',
    en: 'Positive Encouragement Every Day',
    tip: 'Dành lời khen cụ thể như "Hôm nay con tính biểu thức cẩn thận hơn hôm qua nhiều!" và trao đổi thường xuyên với cô Tán Thị Diệp.',
  },
];

export const ParentCorner: React.FC<ParentCornerProps> = ({
  progress,
  attempts,
  assignments,
  onToggleParentConfirm,
  onAddParentNote,
}) => {
  const [noteInput, setNoteInput] = useState('');

  const accuracy =
    progress.totalAttemptedAnswers > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalAttemptedAnswers) * 100)
      : 0;

  const weakHints = attempts.flatMap((a) => a.weakTopics).slice(0, 5);

  const handleSaveNote = () => {
    if (!noteInput.trim()) return;
    onAddParentNote(noteInput.trim());
    setNoteInput('');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-amber-50/50 p-6">
        <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
          Góc phụ huynh · Đồng hành cùng Cô {TEACHER_IDENTITY.fullNameUpper}
        </div>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          CÙNG CON HỌC MỖI NGÀY – LEARN TOGETHER
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Theo dõi tiến độ học tập của con <b>{progress.studentName}</b> ({progress.className}), xác nhận bài tập cô giao và đồng hành nhẹ nhàng 15 phút mỗi ngày.
        </p>
      </div>

      {/* Quick Progress Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Toán 3 hoàn thành</div>
          <div className="mt-1 text-2xl font-extrabold text-sky-700 font-mono-num">
            {progress.completedMathLessons.length}/44 bài
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Tiếng Việt 3 hoàn thành</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-600 font-mono-num">
            {progress.completedVnLessons.length}/32 bài
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Tỷ lệ trả lời đúng</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700 font-mono-num">{accuracy}%</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Số đề đã luyện</div>
          <div className="mt-1 text-2xl font-extrabold text-indigo-700 font-mono-num">{attempts.length} đề</div>
        </div>
      </div>

      {/* Assignments + Parent Confirmation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <HeartHandshake className="h-5 w-5 text-rose-600" />
            <span>Bài tập Cô {TEACHER_IDENTITY.fullNameTitle} giao cho con</span>
          </div>
          <div className="space-y-3">
            {assignments.map((asg) => (
              <div
                key={asg.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex flex-wrap items-start justify-between gap-3"
              >
                <div className="flex-1 min-w-[200px]">
                  <div className="text-xs font-semibold text-slate-500 font-mono-num">
                    {asg.targetLabel} · Hạn nộp: {asg.dueDate}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">{asg.titleVi}</div>
                  <div className="text-xs italic text-sky-700">{asg.titleEn}</div>
                  <p className="mt-1 text-xs text-slate-600">{asg.noteVi}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleParentConfirm(asg.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    asg.parentConfirmed
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-300 bg-white text-slate-700 hover:bg-emerald-50 hover:border-emerald-300'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{asg.parentConfirmed ? 'Phụ huynh đã xác nhận ✓' : 'Xác nhận con đã làm'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Weak topics & Weekly Parent Notes */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl border border-amber-200 bg-amber-50/50 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>Nội dung gợi ý ôn tập thêm tại nhà</span>
            </div>
            {weakHints.length > 0 ? (
              <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                {weakHints.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-slate-700">
                Con đang học rất đều! Phụ huynh có thể cho con thử 1 đề Toán HK1 ở mục Phòng luyện đề để hệ thống phân tích chi tiết các dạng bài cần rèn thêm.
              </p>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <MessageSquarePlus className="h-5 w-5 text-sky-600" />
              <span>Sổ ghi chú đồng hành hàng tuần</span>
            </div>
            <div className="flex gap-2">
              <input
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Ghi nhận buổi học hôm nay cùng con..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleSaveNote}
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
              >
                Lưu
              </button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {progress.parentNotes.map((n) => (
                <div key={n.id} className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                  <div className="font-mono-num text-slate-400">{n.date}</div>
                  <div className="mt-0.5 text-slate-800">{n.text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7-Skill Home Coaching Guide */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
          <BookHeart className="h-6 w-6 text-rose-500" />
          <span>Cẩm nang 7 kĩ năng đồng hành cùng con lớp 3</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEVEN_SKILLS_GUIDE.map((item) => (
            <div key={item.num} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
              <div className="text-xs font-extrabold text-rose-700 font-mono-num">KĨ NĂNG #{item.num}</div>
              <div className="text-sm font-bold text-slate-900">{item.vi}</div>
              <div className="text-xs italic text-sky-700">{item.en}</div>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">{item.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
