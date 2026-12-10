import React, { useMemo, useState } from 'react';
import { CheckCircle2, Sparkles, Volume2 } from 'lucide-react';
import { ENGLISH_VOCABULARY } from '../data/englishCorner';
import { MATH_LESSONS } from '../data/mathCurriculum';
import { VN_LESSONS } from '../data/vietnameseCurriculum';
import { BilingualQuestion, StudentProgress } from '../types';
import { playCelebrateSound, speakText } from '../utils/audio';
import { BilingualQuestionBox } from './BilingualQuestionBox';

interface DailyChallengeProps {
  progress: StudentProgress;
  onCompleteDaily: (dateKey: string, starsEarned: number) => void;
  onRecordAnswer: (isCorrect: boolean, itemId: string, itemTitle: string) => void;
  onAudioPlay: (text: string) => void;
}

export const DailyChallenge: React.FC<DailyChallengeProps> = ({
  progress,
  onCompleteDaily,
  onRecordAnswer,
  onAudioPlay,
}) => {
  const todayKey = new Date().toISOString().slice(0, 10);
  const alreadyDone = progress.dailyChallengesDone.includes(todayKey);
  const [answeredIds, setAnsweredIds] = useState<Record<string, boolean>>({});
  const [reflectionText, setReflectionText] = useState('');

  const dailyQuestions = useMemo<BilingualQuestion[]>(() => {
    const daySeed = Number(todayKey.replace(/-/g, '')) % 15;
    // 3 Math questions
    const mathQs = [0, 1, 2].map((i) => {
      const lesson = MATH_LESSONS[(daySeed + i * 7) % MATH_LESSONS.length];
      return { ...lesson.questions[0], id: `daily-m-${i}` };
    });
    // 3 Vietnamese questions
    const vnQs = [0, 1, 2].map((i) => {
      const lesson = VN_LESSONS[(daySeed + i * 5) % VN_LESSONS.length];
      const q = i === 0 ? lesson.readingQuestions[0] : lesson.wordsAndSentencesQuestions[0] || lesson.writing.spellingExercises[0];
      return { ...q, id: `daily-v-${i}` };
    });
    // 2 English questions
    const enQs: BilingualQuestion[] = [0, 1].map((i) => {
      const item = ENGLISH_VOCABULARY[(daySeed + i * 4) % ENGLISH_VOCABULARY.length];
      const dist = ENGLISH_VOCABULARY.filter((v) => v.id !== item.id).slice(i * 3, i * 3 + 3);
      return {
        id: `daily-e-${i}`,
        subject: 'english',
        type: 'mcq',
        promptVi: `Từ tiếng Anh "${item.en}" (${item.phonetic}) có nghĩa là gì?`,
        promptEn: `What is the Vietnamese meaning of "${item.en}"?`,
        options: [item, ...dist]
          .sort((a, b) => a.vi.localeCompare(b.vi))
          .map((o) => ({ id: o.id, vi: o.vi })),
        correctAnswer: item.vi,
        hintVi: `Ví dụ: ${item.exampleEn}`,
        hintEn: item.exampleEn,
        explanationVi: `${item.en} nghĩa là "${item.vi}". Ví dụ: ${item.exampleVi}`,
        explanationEn: `${item.en} means "${item.vi}".`,
      };
    });
    return [...mathQs, ...vnQs, ...enQs];
  }, [todayKey]);

  const completedCount = Object.keys(answeredIds).length + (reflectionText.trim().length >= 10 ? 1 : 0);

  return (
    <div className="space-y-6 pb-8">
      <div className="rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50/70 via-white to-sky-50/60 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-orange-700 font-mono-num">
            Thử thách ngày {todayKey} · 3 Toán · 3 Tiếng Việt · 2 Tiếng Anh · 1 Tư duy
          </div>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Thử thách mỗi ngày – Daily Challenge
          </h1>
          <p className="text-sm italic text-sky-700">
            Complete all 9 fun tasks today to earn 15 bonus stars!
          </p>
        </div>
        <div className="text-right font-mono-num">
          <div className="text-2xl font-extrabold text-orange-600">{completedCount} / 9</div>
          <div className="text-xs text-slate-500">Nhiệm vụ hôm nay</div>
        </div>
      </div>

      {/* 8 auto-graded questions */}
      <div className="space-y-4">
        {dailyQuestions.map((q, idx) => (
          <div key={q.id} className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
              {idx < 3
                ? `Toán học ${idx + 1}/3 · Math`
                : idx < 6
                ? `Tiếng Việt ${idx - 2}/3 · Vietnamese`
                : `Tiếng Anh ${idx - 5}/2 · English`}
            </div>
            <BilingualQuestionBox
              question={q}
              index={idx}
              onAnswered={(ok) => {
                setAnsweredIds((prev) => ({ ...prev, [q.id]: ok }));
                onRecordAnswer(ok, q.id, 'Thử thách mỗi ngày');
              }}
              onAudioPlay={onAudioPlay}
            />
          </div>
        ))}

        {/* Task 9: Thinking & Communication */}
        <div className="rounded-2xl border border-amber-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Nhiệm vụ 9/9 · Tư duy & Giao tiếp (Thinking & Communication)
            </div>
            <button
              type="button"
              onClick={() =>
                speakText(
                  'Tell one kind thing you did today or one fun thing you learned in Grade 3.',
                  'en-US'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 cursor-pointer"
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Listen EN</span>
            </button>
          </div>
          <p className="text-base font-bold text-slate-900">
            Hãy kể 1 việc tốt em đã làm hôm nay hoặc 1 điều thú vị em vừa học được ở lớp 3 (2–3 câu):
          </p>
          <p className="text-sm italic text-sky-700">
            Share one kind thing you did today or one fun thing you learned in Grade 3!
          </p>
          <textarea
            rows={3}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="Hôm nay em đã..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Claim daily reward */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-7 w-7 text-emerald-600 shrink-0" />
          <div>
            <div className="text-base font-bold text-emerald-950">
              {alreadyDone
                ? 'Tuyệt vời! Em đã nhận thưởng Thử thách ngày hôm nay!'
                : 'Hoàn thành thử thách hôm nay để nhận +15 ngôi sao ★'}
            </div>
            <div className="text-xs italic text-emerald-800">
              Your teacher – Tán Thị Diệp is proud of your daily habit!
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            playCelebrateSound();
            onCompleteDaily(todayKey, alreadyDone ? 3 : 15);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          <span>{alreadyDone ? 'Ghi nhận ôn thêm (+3 ★)' : 'Nhận thưởng +15 ★'}</span>
        </button>
      </div>
    </div>
  );
};
