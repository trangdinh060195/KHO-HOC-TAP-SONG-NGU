import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Compass,
  FileCheck2,
  Gamepad2,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Megaphone,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { TEACHER_IDENTITY, VISUAL_ASSETS } from '../constants/branding';
import { AppSection, ClassAnnouncement, StudentProgress, TeacherAssignment } from '../types';
import { speakText } from '../utils/audio';

interface HomePageProps {
  onNavigate: (section: AppSection) => void;
  progress: StudentProgress;
  announcements: ClassAnnouncement[];
  assignments: TeacherAssignment[];
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  progress,
  announcements,
  assignments,
}) => {
  const mathPct = Math.round((progress.completedMathLessons.length / 44) * 100);
  const vnPct = Math.round((progress.completedVnLessons.length / 32) * 100);

  return (
    <div className="space-y-12 pb-8">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden rounded-3xl border border-sky-200/80 bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
              {TEACHER_IDENTITY.curriculumLabel}
            </div>
            <h1 className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 leading-[1.15]">
              {TEACHER_IDENTITY.websiteSubtitleVi}
            </h1>
            <p className="mt-2 text-lg sm:text-xl font-semibold italic text-sky-700">
              {TEACHER_IDENTITY.websiteName} · {TEACHER_IDENTITY.websiteSubtitleEn}
            </p>
            <p className="mt-4 text-base leading-relaxed text-slate-600 max-w-2xl">
              Nền tảng học tập song ngữ Việt – Anh A1 dành cho học sinh lớp 3, giúp các em nắm vững toàn bộ 44 bài Toán, 32 bài Tiếng Việt Tập 1, rèn phản xạ tiếng Anh qua âm thanh, chinh phục 12 trò chơi học tập và luyện đề kiểm tra định kỳ.
            </p>

            {/* Required Home Teacher Label */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-sm">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <GraduationCap className="h-5 w-5 text-sky-600 shrink-0" />
                <span>
                  {TEACHER_IDENTITY.roleLabelVi} – {TEACHER_IDENTITY.roleLabelEn}:{' '}
                  <span className="text-sky-800">{TEACHER_IDENTITY.fullNameUpper}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakText(
                    'Welcome to Math and Vietnamese Adventure Grade 3 with your teacher, Tan Thi Diep!',
                    'en-US'
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>Listen EN</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('math')}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-sky-700 transition cursor-pointer"
              >
                <span>Bắt đầu học Toán 3</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('vietnamese')}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-amber-600 transition cursor-pointer"
              >
                <span>Khám phá Tiếng Việt 3</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('daily')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>Thử thách hôm nay</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[420px] bg-sky-100">
            <img
              src={VISUAL_ASSETS.heroCampus}
              alt="Học sinh lớp 3 vui vẻ khám phá Toán và Tiếng Việt song ngữ"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/75 via-slate-900/30 to-transparent p-5 text-white">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                Tiến độ của {progress.studentName}
              </div>
              <div className="mt-1 flex items-center gap-4 text-sm font-bold font-mono-num">
                <span>Toán: {progress.completedMathLessons.length}/44 ({mathPct}%)</span>
                <span>·</span>
                <span>Tiếng Việt: {progress.completedVnLessons.length}/32 ({vnPct}%)</span>
                <span>·</span>
                <span className="text-amber-300">{progress.totalStars} ★</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TEACHER INTRODUCTION & WEBSITE INTRO */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Required Teacher Identity Card */}
        <div className="lg:col-span-5 rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50/80 via-white to-amber-50/40 p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border-2 border-white shadow-md bg-sky-100">
              <img
                src={VISUAL_ASSETS.teacherPortrait}
                alt={`Cô giáo ${TEACHER_IDENTITY.fullNameTitle}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-left scale-110"
              />
            </div>
            <div className="text-center sm:text-left">
              <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                {TEACHER_IDENTITY.roleLabelVi} · {TEACHER_IDENTITY.roleLabelEn}
              </div>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
                {TEACHER_IDENTITY.fullNameUpper}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {TEACHER_IDENTITY.bioVi}
              </p>
              <p className="mt-2 text-sm font-semibold italic text-sky-700">
                {TEACHER_IDENTITY.signatureEn}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-sky-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>{TEACHER_IDENTITY.className} · {TEACHER_IDENTITY.schoolYear}</span>
            <button
              type="button"
              onClick={() => onNavigate('teacher')}
              className="font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              Vào Góc giáo viên →
            </button>
          </div>
        </div>

        {/* Website Introduction & Classroom Info */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Giới thiệu website & Thông tin lớp học · About & Classroom Info
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Không gian học tập lớp 3A cùng cô {TEACHER_IDENTITY.fullNameTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Website <b>{TEACHER_IDENTITY.websiteName}</b> do giáo viên phụ trách <b>{TEACHER_IDENTITY.fullNameUpper}</b> xây dựng theo chương trình GDPT 2018 (bộ sách <i>Kết nối tri thức với cuộc sống</i>). Mọi bài tập, trò chơi và đề kiểm tra đều tích hợp bản dịch tiếng Anh A1 kèm âm thanh phát âm chuẩn, giúp học sinh học chắc kiến thức nền tảng và tự tin tiếp xúc tiếng Anh mỗi ngày.
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TEACHER_IDENTITY.schedule.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{item.day}</span>
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900">{item.subject}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{item.focus}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. CORE LEARNING HUBS */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Hành trình khám phá tri thức lớp 3
          </h2>
          <p className="text-sm italic text-sky-700">
            Choose your learning adventure — Math, Vietnamese, English, 12 Games & Exam Master
          </p>
        </div>

        {/* Two flagship subject banners */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('math')}
            className="group overflow-hidden rounded-3xl border border-sky-200 bg-white text-left shadow-xs hover:shadow-md hover:border-sky-400 transition cursor-pointer"
          >
            <div className="h-44 w-full overflow-hidden bg-sky-100">
              <img
                src={VISUAL_ASSETS.mathBanner}
                alt="Toán 3 Kết nối tri thức"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover group-hover:scale-103 transition duration-300"
              />
            </div>
            <div className="p-5">
              <div className="text-xs font-bold text-sky-700">7 Chủ đề · 44 Bài học · Mô hình trực quan</div>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900">Toán 3 – Math Adventure</h3>
              <p className="mt-1 text-sm text-slate-600">
                Ôn tập số đến 1 000, Bảng nhân chia 2–9, Hình học, Đo lường, Biểu thức số và 220+ câu hỏi song ngữ có giải chi tiết.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('vietnamese')}
            className="group overflow-hidden rounded-3xl border border-amber-200 bg-white text-left shadow-xs hover:shadow-md hover:border-amber-400 transition cursor-pointer"
          >
            <div className="h-44 w-full overflow-hidden bg-amber-100">
              <img
                src={VISUAL_ASSETS.vietnameseBanner}
                alt="Tiếng Việt 3 Kết nối tri thức"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover group-hover:scale-103 transition duration-300"
              />
            </div>
            <div className="p-5">
              <div className="text-xs font-bold text-amber-700">4 Chủ điểm · 18 Tuần · 32 Bài học · 5 Kĩ năng</div>
              <h3 className="mt-1 text-xl font-extrabold text-slate-900">Tiếng Việt 3 – Vietnamese Adventure</h3>
              <p className="mt-1 text-sm text-slate-600">
                Đọc hiểu có giọng đọc mẫu, Luyện từ và câu, Nghe – viết chính tả, Tập làm văn, Nói và nghe, Đọc mở rộng.
              </p>
            </div>
          </button>
        </div>

        {/* Secondary hubs grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              section: 'exams' as AppSection,
              icon: FileCheck2,
              color: 'text-indigo-600 bg-indigo-50',
              titleVi: 'Phòng luyện đề – Exam Master 3',
              titleEn: '10 Math HK1 + VN Reading & Writing',
              desc: 'Thi thử bấm giờ, ôn theo chủ đề, xuất đề Word/PDF và phân tích lỗ hổng kiến thức.',
            },
            {
              section: 'games' as AppSection,
              icon: Gamepad2,
              color: 'text-emerald-600 bg-emerald-50',
              titleVi: 'Thế giới 12 trò chơi học tập',
              titleEn: '12 Playable Bilingual Games',
              desc: 'Quick Math, Multiplication Race, Shape Detective, Word Hunter, Magic Box và nhiều hơn nữa.',
            },
            {
              section: 'english' as AppSection,
              icon: Globe2,
              color: 'text-sky-600 bg-sky-50',
              titleVi: 'Góc tiếng Anh A1',
              titleEn: '7 Topics · 19 Classroom Commands',
              desc: 'Từ vựng tiểu học kèm phiên âm, câu mẫu, nút loa phát âm chuẩn và Flashcard Quiz.',
            },
            {
              section: 'daily' as AppSection,
              icon: Compass,
              color: 'text-orange-600 bg-orange-50',
              titleVi: 'Thử thách mỗi ngày',
              titleEn: 'Daily 9-Task Challenge',
              desc: '3 câu Toán, 3 Tiếng Việt, 2 Tiếng Anh và 1 câu hỏi tư duy giao tiếp nhận sao thưởng.',
            },
            {
              section: 'achievements' as AppSection,
              icon: Award,
              color: 'text-amber-600 bg-amber-50',
              titleVi: 'Thành tích của em',
              titleEn: 'My Stars & 7 Learning Badges',
              desc: 'Theo dõi tiến bộ cá nhân tích cực, mở khóa 7 huy hiệu và xuất báo cáo học tập Word.',
            },
            {
              section: 'parent' as AppSection,
              icon: HeartHandshake,
              color: 'text-rose-600 bg-rose-50',
              titleVi: 'Góc phụ huynh – Learn Together',
              titleEn: 'Parent Guidance & Progress',
              desc: 'Xem bài cô giao, kết quả kiểm tra, ghi chú mỗi tuần và cẩm nang 7 kĩ năng đồng hành cùng con.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.section}
                type="button"
                onClick={() => onNavigate(card.section)}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:shadow-sm transition cursor-pointer"
              >
                <div>
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{card.titleVi}</h3>
                  <p className="text-xs italic text-sky-700">{card.titleEn}</p>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-sky-700">
                  <span>Mở ngay · Open</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. CLASSROOM ANNOUNCEMENTS & ASSIGNMENTS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-base font-extrabold text-slate-900 mb-4">
            <Megaphone className="h-5 w-5 text-sky-600" />
            <span>Thông báo lớp học · Cô {TEACHER_IDENTITY.fullNameTitle}</span>
          </div>
          <div className="space-y-3">
            {announcements.slice(0, 3).map((ann) => (
              <div key={ann.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-sky-700">{ann.author}</span>
                  <span className="font-mono-num">{ann.date}</span>
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">{ann.titleVi}</div>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{ann.contentVi}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <BookOpen className="h-5 w-5 text-amber-600" />
              <span>Nhiệm vụ cô giao gần đây</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('parent')}
              className="text-xs font-bold text-sky-700 hover:underline cursor-pointer"
            >
              Xem tất cả →
            </button>
          </div>
          <div className="space-y-3">
            {assignments.slice(0, 3).map((asg) => (
              <div key={asg.id} className="rounded-2xl border border-slate-100 bg-amber-50/40 p-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-semibold text-amber-800">{asg.targetLabel}</span>
                  <span className="font-mono-num">Hạn: {asg.dueDate}</span>
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">{asg.titleVi}</div>
                <div className="text-xs italic text-sky-700">{asg.titleEn}</div>
                <p className="mt-1.5 text-xs text-slate-600">{asg.noteVi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
