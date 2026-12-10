import React, { useState } from 'react';
import { Award, CheckCircle2, Edit3, Star } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { MATH_TOPICS } from '../data/mathCurriculum';
import { VIETNAMESE_TOPICS } from '../data/vietnameseCurriculum';
import { ENGLISH_CORNER_ITEMS } from '../data/englishCornerData';

export function AchievementsSection() {
  const { progress, updateDisplayName, readingLogs } = useLearning();
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(progress.displayName);

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.correctAnswers / progress.totalAnswered) * 100)
      : 100;

  const badges = [
    {
      id: 'math-star',
      titleEn: 'Math Star',
      titleVi: 'Ngôi sao Toán học',
      requirementVi: 'Hoàn thành từ 3 bài Toán lớp 2 trở lên',
      unlocked: progress.completedMathLessons.length >= 3,
      symbol: '🧮',
    },
    {
      id: 'reading-star',
      titleEn: 'Reading Star',
      titleVi: 'Ngôi sao đọc sách',
      requirementVi: 'Hoàn thành từ 2 bài Tiếng Việt hoặc ghi 1 phiếu đọc sách',
      unlocked: progress.completedViLessons.length >= 2 || readingLogs.length >= 1,
      symbol: '📖',
    },
    {
      id: 'writing-star',
      titleEn: 'Writing Star',
      titleVi: 'Ngôi sao viết chữ',
      requirementVi: 'Luyện viết trong các bài Tiếng Việt và đạt từ 20 sao',
      unlocked: progress.completedViLessons.length >= 1 && progress.stars >= 20,
      symbol: '✏️',
    },
    {
      id: 'english-explorer',
      titleEn: 'English Explorer',
      titleVi: 'Nhà khám phá tiếng Anh',
      requirementVi: 'Học thuộc ít nhất 10 từ vựng hoặc câu lệnh tiếng Anh',
      unlocked: progress.learnedVocabIds.length >= 10,
      symbol: '🌍',
    },
    {
      id: 'super-learner',
      titleEn: 'Super Learner',
      titleVi: 'Siêu học sinh',
      requirementVi: 'Đạt tổng từ 50 sao trở lên qua bài học và trò chơi',
      unlocked: progress.stars >= 50,
      symbol: '🌟',
    },
    {
      id: 'daily-hero',
      titleEn: 'Daily Hero',
      titleVi: 'Người hùng chăm chỉ',
      requirementVi: 'Hoàn thành ít nhất 1 bộ Thử thách mỗi ngày',
      unlocked: progress.dailyCompletedDates.length >= 1,
      symbol: '🏅',
    },
  ];

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateDisplayName(nameInput);
    setEditingName(false);
  };

  return (
    <div className="space-y-8">
      {/* Personal Profile Header — Encouraging individual growth, NO stressful leaderboards */}
      <div className="bg-white border border-amber-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-800">
            Hành trình tiến bộ cá nhân · Personal Learning Journey
          </p>
          {editingName ? (
            <form onSubmit={saveName} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={80}
                className="px-3.5 py-2 rounded-xl border border-sky-300 text-lg font-bold text-slate-900"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-sky-600 text-white text-sm font-semibold cursor-pointer"
              >
                Lưu / Save
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
                Thành tích của {progress.displayName}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setNameInput(progress.displayName);
                  setEditingName(true);
                }}
                aria-label="Đổi tên học sinh"
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-sm italic text-sky-800">
            My Achievements · Every small step forward counts!
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 text-center shrink-0">
          <span className="block text-xs font-semibold text-amber-800">Tổng số sao · Total Stars</span>
          <span className="inline-flex items-center gap-2 font-mono text-4xl font-extrabold text-amber-700 tabular-nums mt-1">
            <Star className="w-7 h-7 fill-amber-400 text-amber-500" />
            {progress.stars}
          </span>
        </div>
      </div>

      {/* 6 Personal Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { labelVi: 'Bài Toán đã xong', labelEn: 'Math Lessons', val: `${progress.completedMathLessons.length}/36`, color: 'text-sky-700' },
          { labelVi: 'Bài Tiếng Việt', labelEn: 'Vietnamese', val: `${progress.completedViLessons.length}/10`, color: 'text-orange-700' },
          { labelVi: 'Câu trả lời đúng', labelEn: 'Correct Answers', val: String(progress.correctAnswers), color: 'text-emerald-700' },
          { labelVi: 'Tỉ lệ chính xác', labelEn: 'Accuracy', val: `${accuracy}%`, color: 'text-sky-800' },
          { labelVi: 'Trò chơi đã chơi', labelEn: 'Games Played', val: String(progress.gamesPlayed), color: 'text-amber-700' },
          { labelVi: 'Từ Tiếng Anh', labelEn: 'English Words', val: `${progress.learnedVocabIds.length}/${ENGLISH_CORNER_ITEMS.length}`, color: 'text-emerald-800' },
        ].map((stat) => (
          <div key={stat.labelEn} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1">
            <p className="text-xs font-semibold text-slate-600">{stat.labelVi}</p>
            <p className="text-[11px] italic text-slate-400">{stat.labelEn}</p>
            <p className={`font-mono text-2xl font-extrabold tabular-nums pt-1 ${stat.color}`}>{stat.val}</p>
          </div>
        ))}
      </div>

      {/* 6 Badges */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-600" />
          <div>
            <h3 className="text-xl font-bold text-slate-900">Bộ sưu tập 6 Huy hiệu</h3>
            <p className="text-xs italic text-sky-800">Achievement Badges Collection</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-5 flex items-start gap-4 ${
                b.unlocked
                  ? 'bg-white border-amber-300'
                  : 'bg-slate-50/70 border-slate-200 opacity-75'
              }`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${
                  b.unlocked ? 'bg-amber-50 border border-amber-200' : 'bg-slate-100 grayscale'
                }`}
              >
                {b.symbol}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-slate-900 text-base">{b.titleVi}</h4>
                  {b.unlocked && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                </div>
                <p className="text-xs font-semibold italic text-sky-800">{b.titleEn}</p>
                <p className="text-xs text-slate-600">{b.requirementVi}</p>
                <p className="text-[11px] font-semibold pt-1 text-emerald-700">
                  {b.unlocked ? 'Đã đạt được · Earned!' : 'Đang chinh phục · In progress'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Topic-by-Topic Progress */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Tiến độ 7 Chủ đề Toán 2 · Math Progress</h3>
          <div className="space-y-3">
            {MATH_TOPICS.map((t) => {
              const doneCount = t.lessons.filter((l) => progress.completedMathLessons.includes(l.id)).length;
              const pct = Math.round((doneCount / t.lessons.length) * 100);
              return (
                <div key={t.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      CĐ {t.number}: {t.titleVi}
                    </span>
                    <span className="font-mono text-sky-700 tabular-nums">
                      {doneCount}/{t.lessons.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Tiến độ 4 Chủ đề Tiếng Việt 2 · Vietnamese Progress</h3>
          <div className="space-y-3">
            {VIETNAMESE_TOPICS.map((t) => {
              const doneCount = t.lessons.filter((l) => progress.completedViLessons.includes(l.id)).length;
              const pct = Math.round((doneCount / t.lessons.length) * 100);
              return (
                <div key={t.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">
                      CĐ {t.number}: {t.titleVi} ({t.weeksLabel})
                    </span>
                    <span className="font-mono text-orange-700 tabular-nums">
                      {doneCount}/{t.lessons.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
