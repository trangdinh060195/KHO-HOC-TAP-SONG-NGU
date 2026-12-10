import React from 'react';
import { Award, Download, Lock, Star } from 'lucide-react';
import { TEACHER_IDENTITY } from '../constants/branding';
import { ExamAttempt, StudentProgress } from '../types';
import { exportStudentReportToWord } from '../utils/exporters';

interface AchievementsViewProps {
  progress: StudentProgress;
  attempts: ExamAttempt[];
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ progress, attempts }) => {
  const accuracy =
    progress.totalAttemptedAnswers > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalAttemptedAnswers) * 100)
      : 0;
  const totalGamePlays = Object.values(progress.completedGames).reduce((s, g) => s + g.plays, 0);

  const badges = [
    {
      id: 'math-star',
      titleEn: 'Math Star',
      titleVi: 'Ngôi sao Toán học',
      condition: 'Hoàn thành từ 3 bài Toán 3 trở lên',
      unlocked: progress.completedMathLessons.length >= 3 || progress.totalStars >= 20,
      icon: '★',
    },
    {
      id: 'mul-master',
      titleEn: 'Multiplication Master',
      titleVi: 'Bậc thầy Bảng nhân chia',
      condition: 'Chơi Multiplication Race hoặc hoàn thành bài bảng nhân',
      unlocked:
        Boolean(progress.completedGames['multiplication-race']) ||
        progress.completedMathLessons.some((id) => ['math-9', 'math-10', 'math-11', 'math-12'].includes(id)),
      icon: '×',
    },
    {
      id: 'geo-explorer',
      titleEn: 'Geometry Explorer',
      titleVi: 'Nhà thám hiểm Hình học',
      condition: 'Chơi Shape Detective hoặc học Chủ đề Hình học',
      unlocked:
        Boolean(progress.completedGames['shape-detective']) ||
        progress.completedMathLessons.some((id) => ['math-17', 'math-18', 'math-19', 'math-20'].includes(id)),
      icon: '◯',
    },
    {
      id: 'reading-star',
      titleEn: 'Reading Star',
      titleVi: 'Ngôi sao Đọc hiểu',
      condition: 'Hoàn thành từ 2 bài Tiếng Việt 3 trở lên',
      unlocked: progress.completedVnLessons.length >= 2,
      icon: '📖',
    },
    {
      id: 'writing-star',
      titleEn: 'Writing Star',
      titleVi: 'Cây bút chăm ngoan',
      condition: 'Nộp ít nhất 1 đoạn văn gửi cô Tán Thị Diệp',
      unlocked: progress.writingSubmissions.length >= 1,
      icon: '✎',
    },
    {
      id: 'english-explorer',
      titleEn: 'English Explorer',
      titleVi: 'Nhà thám hiểm Tiếng Anh',
      condition: 'Đánh dấu học thuộc từ 5 từ vựng A1 trở lên',
      unlocked: progress.learnedVocabIds.length >= 5,
      icon: 'EN',
    },
    {
      id: 'super-learner',
      titleEn: 'Super Learner',
      titleVi: 'Học sinh Siêu chăm chỉ',
      condition: 'Hoàn thành Thử thách mỗi ngày hoặc đạt 50+ sao',
      unlocked: progress.dailyChallengesDone.length >= 1 || progress.totalStars >= 50,
      icon: '🏆',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Tiến bộ cá nhân tích cực · Personal Growth (No Stressful Ranking)
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Thành tích của em – My Achievements
          </h1>
          <p className="text-sm italic text-sky-700">
            {progress.studentName} ({progress.className}) · {TEACHER_IDENTITY.signatureEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportStudentReportToWord(progress, attempts)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Xuất Báo cáo học tập Word (.doc)</span>
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Tổng ngôi sao', value: `${progress.totalStars} ★`, sub: 'Total Stars', accent: 'text-amber-600' },
          { label: 'Toán 3', value: `${progress.completedMathLessons.length}/44`, sub: 'Math Lessons', accent: 'text-sky-700' },
          { label: 'Tiếng Việt 3', value: `${progress.completedVnLessons.length}/32`, sub: 'VN Lessons', accent: 'text-orange-600' },
          { label: 'Độ chính xác', value: `${accuracy}%`, sub: `${progress.totalCorrectAnswers}/${progress.totalAttemptedAnswers} câu`, accent: 'text-emerald-700' },
          { label: 'Trò chơi & Đề thi', value: `${totalGamePlays + attempts.length}`, sub: `${totalGamePlays} game · ${attempts.length} đề`, accent: 'text-indigo-700' },
        ].map((kpi, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
            <div className={`mt-1 text-2xl sm:text-3xl font-extrabold font-mono-num ${kpi.accent}`}>
              {kpi.value}
            </div>
            <div className="mt-0.5 text-xs text-slate-400">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* 7 Badges */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Award className="h-5 w-5 text-amber-500" />
            <span>Bộ sưu tập 7 Huy hiệu học tập ({unlockedCount}/7)</span>
          </div>
          <span className="text-xs italic text-sky-700">Collect all 7 positive badges!</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-4 transition ${
                b.unlocked
                  ? 'border-amber-300 bg-gradient-to-br from-amber-50/80 to-white'
                  : 'border-slate-200 bg-slate-50/70 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg font-extrabold ${
                    b.unlocked ? 'bg-amber-400 text-white' : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {b.icon}
                </span>
                {b.unlocked ? (
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                ) : (
                  <Lock className="h-4 w-4 text-slate-400" />
                )}
              </div>
              <div className="mt-3 font-extrabold text-slate-900 text-base">{b.titleEn}</div>
              <div className="text-xs font-semibold text-amber-800">{b.titleVi}</div>
              <p className="mt-1.5 text-xs text-slate-600">{b.condition}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Encouraging note */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-5 text-sm text-slate-800">
        <div className="font-bold text-sky-900">Lời nhắn động viên từ Cô {TEACHER_IDENTITY.fullNameUpper}</div>
        <p className="mt-1">
          “Mỗi ngày tiến bộ thêm một chút là điều đáng tự hào nhất. Không cần so sánh với bạn khác, chỉ cần em hôm nay chăm chỉ và tự tin hơn hôm qua là cô rất vui rồi!” — <i>{TEACHER_IDENTITY.signatureEn}</i>
        </p>
      </div>
    </div>
  );
};
