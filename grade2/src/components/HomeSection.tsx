import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Flame,
  Gamepad2,
  Globe,
  GraduationCap,
  HeartHandshake,
  Target,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { AppSection, GENERATED_IMAGES, TEACHER_FULL_NAME } from '../types';
import { speakText } from '../lib/audio';

export function HomeSection() {
  const { setSection, progress, examAttempts, teacherProfile } = useLearning();
  const [avatarError, setAvatarError] = useState(false);

  const mainZones: {
    id: AppSection;
    titleVi: string;
    titleEn: string;
    descVi: string;
    descEn: string;
    meta: string;
    tint: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'math',
      titleVi: '1. Toán học',
      titleEn: 'Mathematics · Math Adventure',
      descVi: '7 chủ đề, 36 bài học Toán 2 Tập 1 (Kết nối tri thức) với phòng thực hành trực quan và câu hỏi song ngữ.',
      descEn: '7 topics, 36 interactive Grade 2 lessons with visual labs and bilingual exercises.',
      meta: `${progress.completedMathLessons.length}/36 bài đã hoàn thành`,
      tint: 'bg-sky-50/60 border-sky-200 hover:border-sky-400',
      icon: <Calculator className="w-6 h-6 text-sky-700" />,
    },
    {
      id: 'vietnamese',
      titleVi: '2. Tiếng Việt',
      titleEn: 'Vietnamese · Vietnamese Adventure',
      descVi: '4 chủ đề (18 tuần) với 5 hoạt động chuẩn SGK: Đọc, Viết ô ly, Luyện tập, Nói & Nghe ghi âm, Đọc mở rộng.',
      descEn: '4 themes with reading aloud, ô ly grid writing, practice, voice recording & journal.',
      meta: `${progress.completedViLessons.length}/10 cụm bài đã xong`,
      tint: 'bg-orange-50/60 border-orange-200 hover:border-orange-400',
      icon: <BookOpen className="w-6 h-6 text-orange-700" />,
    },
    {
      id: 'english',
      titleVi: '3. Góc Tiếng Anh',
      titleEn: 'English Corner',
      descVi: '20 câu lệnh lớp học, từ vựng Toán, từ vựng Tiếng Việt, mẫu câu giao tiếp và trò chơi ghi nhớ có phát âm.',
      descEn: '20 classroom commands, bilingual flashcards, audio examples & memory quiz.',
      meta: `${progress.learnedVocabIds.length} từ đã thuộc`,
      tint: 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-400',
      icon: <Globe className="w-6 h-6 text-emerald-700" />,
    },
    {
      id: 'games',
      titleVi: '4. Trò chơi học tập',
      titleEn: 'Learning Games',
      descVi: '10 trò chơi tương tác thực tế: Tính nhanh, Ghép phép tính, Thợ săn số, Thợ săn từ, Hộp quà bí mật...',
      descEn: '10 fully playable bilingual games with live scores, sound effects & star rewards.',
      meta: `${progress.gamesPlayed} lượt đã chơi`,
      tint: 'bg-amber-50/60 border-amber-200 hover:border-amber-400',
      icon: <Gamepad2 className="w-6 h-6 text-amber-700" />,
    },
    {
      id: 'daily',
      titleVi: '5. Thử thách mỗi ngày',
      titleEn: 'Daily Challenge',
      descVi: 'Bộ 9 nhiệm vụ mỗi ngày: 3 Toán, 3 Tiếng Việt, 2 Tiếng Anh và 1 nhiệm vụ giao tiếp nhận +20 sao.',
      descEn: 'Daily 9-part bilingual quest to build steady habits and earn Daily Hero.',
      meta: `${progress.dailyCompletedDates.length} ngày hoàn thành`,
      tint: 'bg-orange-50/50 border-amber-200 hover:border-orange-400',
      icon: <Flame className="w-6 h-6 text-orange-600" />,
    },
    {
      id: 'achievements',
      titleVi: '6. Thành tích của em',
      titleEn: 'My Achievements',
      descVi: 'Xem tổng số sao, 6 huy hiệu danh dự và tiến độ chi tiết theo từng chủ đề Toán – Tiếng Việt.',
      descEn: 'Celebrate personal progress, stars, and 6 encouraging achievement badges.',
      meta: `${progress.stars} sao hiện có`,
      tint: 'bg-sky-50/50 border-sky-200 hover:border-sky-400',
      icon: <Award className="w-6 h-6 text-sky-700" />,
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section — Balanced 2-Column Split */}
      <section className="bg-white border border-sky-200 rounded-3xl overflow-hidden grid lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold text-sky-700">
              {teacherProfile.schoolName} · {teacherProfile.classroomName} – Chương trình GDPT 2018 (Kết nối tri thức)
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-[1.12] tracking-tight">
              MATH &amp; VIETNAMESE ADVENTURE
            </h1>
            <p className="text-base sm:text-lg font-bold text-orange-700">
              CÙNG HỌC TOÁN – CÙNG KHÁM PHÁ TIẾNG VIỆT
            </p>
            <p className="text-sm font-semibold text-slate-800">
              Giáo viên phụ trách – Teacher:{' '}
              <span className="text-sky-800 font-extrabold">{TEACHER_FULL_NAME}</span> ·{' '}
              <span className="text-slate-600 font-medium">{teacherProfile.classroomName}, {teacherProfile.schoolName}</span>
            </p>
            <div className="space-y-2 text-sm sm:text-base text-slate-700 leading-relaxed pt-1">
              <p>
                "Xin chào các bạn nhỏ! Hãy cùng MATHY bước vào thế giới tri thức đầy màu sắc, khám phá Toán học và Tiếng Việt qua những bài học và trò chơi thú vị nhé!"
              </p>
              <div className="flex items-start gap-2">
                <p className="italic text-sky-800 text-sm">
                  "Hello, little learners! Let's explore the wonderful world of Math and Vietnamese!"
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      "Hello, little learners! Let's explore the wonderful world of Math and Vietnamese!",
                      'en-US'
                    )
                  }
                  aria-label="Listen to English greeting"
                  className="shrink-0 w-8 h-8 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSection('math')}
              className="px-6 py-3.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Bắt đầu học · Start Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSection('exams')}
              className="px-5 py-3.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm sm:text-base inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>Đấu trường thi · Exam Challenge</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-sky-50 relative min-h-[280px]">
          <img
            src={GENERATED_IMAGES.hero}
            alt="Thế giới học tập lớp 2 cùng robot MATHY"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm border border-sky-200 rounded-2xl p-3.5 flex items-center gap-3">
            <img
              src={GENERATED_IMAGES.mathy}
              alt="Robot trợ giảng MATHY"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-sky-200 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                Học vui mỗi ngày – Tự tin vươn xa!
              </p>
              <p className="text-xs italic text-sky-800 truncate">
                Learn with joy – Grow with confidence!
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Teacher Showcase, Website Introduction & Classroom Information */}
      <section className="bg-white border border-sky-200 rounded-3xl overflow-hidden grid lg:grid-cols-12 items-stretch">
        {/* Left: Teacher Introduction */}
        <div className="lg:col-span-7 p-7 sm:p-9 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <p className="text-xs font-semibold text-sky-700">
              Giáo viên phụ trách – Teacher · Đồng hành cùng học sinh lớp 2
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-sky-200 bg-sky-50 shrink-0 flex items-center justify-center">
                {!avatarError && teacherProfile.avatarUrl ? (
                  <img
                    src={teacherProfile.avatarUrl}
                    alt={`Cô giáo ${TEACHER_FULL_NAME}`}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover object-[50%_15%]"
                  />
                ) : (
                  <span className="font-display text-3xl font-extrabold text-sky-800">TT</span>
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {TEACHER_FULL_NAME}
                </h2>
                <p className="text-sm sm:text-base font-semibold text-slate-800 leading-snug">
                  {teacherProfile.taglineVi}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <p className="text-sm italic font-medium text-sky-800">
                    {teacherProfile.taglineEn}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakText(`Your teacher, ${TEACHER_FULL_NAME}. Welcome to our Grade 2 class!`, 'en-US')}
                    aria-label="Listen to teacher introduction in English"
                    className="shrink-0 w-7 h-7 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
              <p>{teacherProfile.bioVi}</p>
              <p className="italic text-sky-900/85 text-xs sm:text-sm">{teacherProfile.bioEn}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 text-xs text-slate-600">
            <span>
              Giáo viên phụ trách: <strong className="text-slate-900">{TEACHER_FULL_NAME}</strong>
            </span>
            <button
              type="button"
              onClick={() => setSection('teacher')}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 hover:text-sky-900 cursor-pointer whitespace-nowrap"
            >
              <span>Vào Góc Giáo Viên · Teacher Corner</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Website Introduction & Classroom Information */}
        <div className="lg:col-span-5 bg-sky-50/55 border-t lg:border-t-0 lg:border-l border-sky-100 p-7 sm:p-9 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-orange-700">
                Giới thiệu Website &amp; Thông tin Lớp học · Classroom Info
              </p>
              <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                Không gian học tập lớp 2 thân thiện
              </h3>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              <strong>MATH &amp; VIETNAMESE ADVENTURE</strong> là website học tập song ngữ Anh – Việt môn Toán và Tiếng Việt lớp 2 do cô{' '}
              <strong>{TEACHER_FULL_NAME}</strong> phụ trách, tích hợp bài học tương tác, trò chơi, luyện đề định kỳ và kết nối gia đình – nhà trường.
            </p>

            <dl className="divide-y divide-sky-200/70 text-sm border-t border-b border-sky-200/70">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">Giáo viên phụ trách</dt>
                <dd className="font-bold text-slate-900 text-right">{TEACHER_FULL_NAME}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">Lớp học</dt>
                <dd className="font-semibold text-slate-800 text-right">{teacherProfile.classroomName}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">Trường học</dt>
                <dd className="font-semibold text-slate-800 text-right">{teacherProfile.schoolName}</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">Chương trình</dt>
                <dd className="font-semibold text-slate-800 text-right">GDPT 2018 · Kết nối tri thức</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-slate-500 shrink-0">Năm học</dt>
                <dd className="font-semibold text-slate-800 text-right">{teacherProfile.academicYear}</dd>
              </div>
            </dl>
          </div>

          {teacherProfile.classNoticeVi && (
            <div className="rounded-2xl bg-white border border-sky-200 p-4 space-y-1">
              <p className="text-xs font-bold text-sky-800">
                Lời nhắn từ cô {TEACHER_FULL_NAME}:
              </p>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                "{teacherProfile.classNoticeVi}"
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Exam Practice Arena Banner */}
      <section className="bg-amber-50/70 border border-amber-200 rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-bold text-orange-700">
            Phân hệ Luyện đề &amp; Kiểm tra định kỳ GDPT 2018 · {examAttempts.length} bài thi đã hoàn thành
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            ĐẤU TRƯỜNG TRI THỨC – EXAM CHALLENGE
          </h2>
          <p className="text-sm font-semibold text-orange-800">
            Cùng luyện tập – Tự tin kiểm tra – Chinh phục điểm tốt! ·{' '}
            <span className="italic text-sky-800 font-normal">Practice, Learn and Shine!</span>
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            Gồm 3 khu vực luyện đề chuyên sâu: <strong>Toán (11 chủ đề × 3 mức độ)</strong>,{' '}
            <strong>Tiếng Việt Đọc hiểu</strong> và <strong>Tiếng Việt Viết (Nghe – viết ô ly &amp; Tập làm văn)</strong>, cùng đề Giữa kỳ, Cuối kỳ, Tổng hợp và Lịch sử điểm 10.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSection('exams')}
          className="px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
        >
          <Trophy className="w-5 h-5" />
          <span>Vào Đấu trường thi · Open Exams</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 6 Main Learning Zones */}
      <section className="space-y-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Khám phá 6 Khu vực Học tập
          </h2>
          <p className="text-sm italic text-sky-800 mt-0.5">
            Explore 6 Interactive Bilingual Learning Zones
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mainZones.map((zone) => (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSection(zone.id)}
              className={`text-left rounded-2xl border p-6 transition-all cursor-pointer flex flex-col justify-between gap-5 ${zone.tint}`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                    {zone.icon}
                  </div>
                  <span className="text-xs font-mono font-semibold text-slate-600">{zone.meta}</span>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">{zone.titleVi}</h3>
                  <p className="text-xs italic font-semibold text-sky-800 mt-0.5">{zone.titleEn}</p>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{zone.descVi}</p>
                <p className="text-xs italic text-slate-500 leading-relaxed">{zone.descEn}</p>
              </div>

              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-800">
                <span>Vào khám phá / Explore</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Portals for Teachers, Parents & Practice Room */}
      <section className="grid md:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => setSection('practice')}
          className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-6 space-y-2 cursor-pointer transition-colors"
        >
          <Target className="w-6 h-6 text-sky-700" />
          <h3 className="font-bold text-slate-900 text-lg">Phòng Luyện Tập Song Ngữ</h3>
          <p className="text-xs italic text-sky-800">Dynamic Bilingual Practice Room</p>
          <p className="text-sm text-slate-600">
            Sinh đề luyện tập ngẫu nhiên luôn kèm song ngữ Anh – Việt và chấm điểm tự động.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSection('teacher')}
          className="text-left bg-white border border-slate-200 hover:border-sky-400 rounded-2xl p-6 space-y-2 cursor-pointer transition-colors"
        >
          <GraduationCap className="w-6 h-6 text-orange-700" />
          <h3 className="font-bold text-slate-900 text-lg">Góc Giáo Viên · Teacher Corner</h3>
          <p className="text-xs italic text-sky-800">Manage Lessons, Assign &amp; Present</p>
          <p className="text-sm text-slate-600">
            Tạo câu hỏi song ngữ, giao bài tập, xuất báo cáo CSV và trình chiếu trên màn hình lớp.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSection('parent')}
          className="text-left bg-white border border-slate-200 hover:border-emerald-400 rounded-2xl p-6 space-y-2 cursor-pointer transition-colors"
        >
          <HeartHandshake className="w-6 h-6 text-emerald-700" />
          <h3 className="font-bold text-slate-900 text-lg">Góc Phụ Huynh · Parent Corner</h3>
          <p className="text-xs italic text-sky-800">Weekly Report &amp; Home Companion</p>
          <p className="text-sm text-slate-600">
            Xem báo cáo tiến bộ theo tuần, gợi ý đồng hành và xác nhận nhiệm vụ học tại nhà.
          </p>
        </button>
      </section>
    </div>
  );
}
