import React, { useState } from 'react';
import { MessageCircle, Volume2, X } from 'lucide-react';
import { TEACHER_IDENTITY, VISUAL_ASSETS } from '../constants/branding';
import { AppSection } from '../types';
import { speakText } from '../utils/audio';

interface MathyAssistantProps {
  activeSection: AppSection;
  studentName: string;
  totalStars: number;
}

const SECTION_TIPS: Record<AppSection, { vi: string; en: string; tipVi: string; tipEn: string }> = {
  home: {
    vi: 'Xin chào! Tớ là Robot MATHY, trợ giảng lớp 3A của cô Tán Thị Diệp!',
    en: 'Hello! I am Robot MATHY, your Grade 3 study buddy!',
    tipVi: 'Hãy thử bắt đầu với Thử thách mỗi ngày hoặc chọn một bài Toán / Tiếng Việt nhé!',
    tipEn: 'Start with the Daily Challenge or pick a Math or Vietnamese lesson!',
  },
  math: {
    vi: 'Mẹo học Toán: Hãy kéo thanh trượt ở Mô hình trực quan trước khi làm bài tập!',
    en: 'Math tip: Try the Interactive Visual Model before answering questions!',
    tipVi: 'Với biểu thức có ngoặc, tính trong ngoặc trước; không có ngoặc thì nhân chia trước, cộng trừ sau.',
    tipEn: 'Parentheses first, then multiplication and division, then addition and subtraction.',
  },
  vietnamese: {
    vi: 'Mẹo học Tiếng Việt: Đọc thật kĩ bài đọc thầm rồi mới chọn đáp án nhé!',
    en: 'Vietnamese tip: Read the passage carefully before answering!',
    tipVi: 'Ở mục Viết, bấm "Nghe đọc mẫu" để luyện chính tả nghe – viết thật chuẩn.',
    tipEn: 'Click Listen in the Writing tab to practice accurate dictation.',
  },
  english: {
    vi: 'Góc tiếng Anh A1: Bấm nút loa nhiều lần và đọc to theo giọng mẫu nhé!',
    en: 'English Corner: Click the speaker button and repeat out loud!',
    tipVi: 'Mỗi ngày học thuộc 5 từ vựng và 3 câu lệnh lớp học là rất giỏi rồi.',
    tipEn: 'Learn 5 new words and 3 classroom commands every day.',
  },
  games: {
    vi: '12 trò chơi học tập song ngữ giúp em vừa chơi vui vừa nhớ bài cực lâu!',
    en: 'Play all 12 bilingual learning games to earn shiny stars!',
    tipVi: 'Đừng vội nhé! Đọc kĩ câu hỏi tiếng Việt và tiếng Anh để đạt điểm tuyệt đối.',
    tipEn: 'Take your time and read both Vietnamese and English carefully.',
  },
  exams: {
    vi: 'Chào mừng đến EXAM MASTER GRADE 3! Bình tĩnh, tự tin và soát bài trước khi nộp nhé!',
    en: 'Welcome to Exam Master Grade 3! Stay calm and check your answers!',
    tipVi: 'Trong chế độ thi có bấm giờ, em có thể gắn cờ những câu chưa chắc để quay lại sau.',
    tipEn: 'In timed mode, you can flag tricky questions and return to them later.',
  },
  daily: {
    vi: 'Hoàn thành đủ 9 thử thách mỗi ngày để nhận thưởng sao đặc biệt từ cô Tán Thị Diệp!',
    en: 'Finish all 9 daily tasks to earn special bonus stars!',
    tipVi: 'Gồm 3 Toán, 3 Tiếng Việt, 2 Tiếng Anh và 1 câu hỏi tư duy giao tiếp.',
    tipEn: '3 Math, 3 Vietnamese, 2 English, and 1 Thinking prompt each day.',
  },
  achievements: {
    vi: 'Mỗi ngôi sao là một bước tiến tuyệt vời của riêng em — không cần so sánh với ai cả!',
    en: 'Every star celebrates your own progress! Keep going!',
    tipVi: 'Em có thể tải Báo cáo học tập về cho bố mẹ và cô Tán Thị Diệp xem.',
    tipEn: 'You can export your study report for your parents and teacher.',
  },
  teacher: {
    vi: 'Chào cô Tán Thị Diệp! Góc giáo viên đã sẵn sàng cho bài giảng, giao bài và chấm điểm.',
    en: 'Welcome Teacher Tán Thị Diệp! Classroom tools are ready.',
    tipVi: 'Cô có thể bật Chế độ trình chiếu lớp học hoặc xuất phiếu bài tập Word bất cứ lúc nào.',
    tipEn: 'Launch Presentation Mode or export Word worksheets anytime.',
  },
  parent: {
    vi: 'Xin chào quý phụ huynh! Chỉ cần 15 phút đồng hành vui vẻ mỗi tối cùng con là rất quý giá.',
    en: 'Hello parents! Just 15 joyful minutes a day helps your child shine.',
    tipVi: 'Quý phụ huynh hãy xác nhận bài tập đã làm và ghi chú cảm nhận hằng tuần nhé.',
    tipEn: 'Confirm completed tasks and share weekly notes with Teacher Tán Thị Diệp.',
  },
  analytics: {
    vi: 'Bảng thống kê hoạt động website dành riêng cho Giáo viên & Quản trị viên.',
    en: 'Website Activity Analytics Dashboard for Teacher & Admin.',
    tipVi: 'Mọi chỉ số đều ẩn danh học sinh và hỗ trợ xuất báo cáo Excel/PDF.',
    tipEn: 'All metrics protect student privacy and export cleanly to Excel/PDF.',
  },
};

export const MathyAssistant: React.FC<MathyAssistantProps> = ({
  activeSection,
  studentName,
  totalStars,
}) => {
  const [open, setOpen] = useState(false);
  const tip = SECTION_TIPS[activeSection];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end print:hidden">
      {open && (
        <div className="mb-3 w-80 sm:w-96 rounded-2xl border border-sky-200 bg-white shadow-xl overflow-hidden">
          <div className="flex items-center justify-between bg-sky-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <img
                src={VISUAL_ASSETS.robotMathy}
                alt="Robot trợ giảng MATHY"
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover border-2 border-white/80 bg-white"
              />
              <div>
                <div className="text-sm font-bold leading-tight">Robot MATHY</div>
                <div className="text-[11px] text-sky-100">Trợ giảng lớp cô {TEACHER_IDENTITY.fullNameTitle}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng Robot MATHY"
              className="rounded-lg p-1 hover:bg-sky-500 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              Chào bạn <span className="text-slate-900">{studentName}</span> · <span className="font-mono-num text-amber-600">{totalStars} ★</span>
            </div>

            <div className="rounded-xl bg-sky-50/80 border border-sky-100 p-3 space-y-1">
              <p className="text-sm font-semibold text-slate-900">{tip.vi}</p>
              <p className="text-xs italic text-sky-700">{tip.en}</p>
            </div>

            <div className="rounded-xl bg-amber-50/80 border border-amber-100 p-3 space-y-1">
              <p className="text-xs font-semibold text-amber-900">Gợi ý thông minh (Smart Tip):</p>
              <p className="text-xs text-slate-800">{tip.tipVi}</p>
              <p className="text-xs italic text-sky-700">{tip.tipEn}</p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => speakText(`${tip.en} ${tip.tipEn}`, 'en-US')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Nghe MATHY nói EN</span>
              </button>
              <span className="text-[11px] text-slate-400">Không tiết lộ đáp án trước</span>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group flex items-center gap-2.5 rounded-full border-2 border-sky-200 bg-white pr-4 pl-1.5 py-1.5 shadow-lg hover:border-sky-400 hover:shadow-xl transition cursor-pointer"
      >
        <img
          src={VISUAL_ASSETS.robotMathy}
          alt="Robot MATHY"
          referrerPolicy="no-referrer"
          className="h-11 w-11 rounded-full object-cover bg-sky-50"
        />
        <div className="text-left">
          <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
            <span>MATHY</span>
            <MessageCircle className="h-3.5 w-3.5 text-sky-600" />
          </div>
          <div className="text-[11px] text-sky-700 font-medium">Hỏi gợi ý · Tips</div>
        </div>
      </button>
    </div>
  );
};
