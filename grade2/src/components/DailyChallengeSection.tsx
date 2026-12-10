import React, { useState } from 'react';
import { CheckCircle2, Flame, Mic, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { BilingualQuestion } from '../types';
import { QuestionCard } from './QuestionCard';
import { useLearning } from '../context/LearningContext';
import { playFeedbackSound, speakText } from '../lib/audio';

const DAILY_QUESTIONS: BilingualQuestion[] = [
  // 3 Math Questions
  {
    id: 'daily-m1',
    kind: 'fill',
    instructionVi: 'Nhiệm vụ Toán 1/3 · Tính phép cộng có nhớ.',
    instructionEn: 'Math Mission 1/3 · Add with regrouping.',
    questionVi: 'Tính: 36 + 27 = ?',
    questionEn: 'Calculate: 36 + 27 = ?',
    highlightWords: ['Calculate'],
    correctAnswerText: '63',
    hintVi: '6 + 7 = 13 viết 3 nhớ 1; 3 + 2 + 1 = ?',
    hintEn: '6 + 7 = 13 (write 3, carry 1 ten); 3 + 2 + 1 = ?',
    explanationVi: '36 + 27 = 63.',
    explanationEn: '36 + 27 = 63.',
  },
  {
    id: 'daily-m2',
    kind: 'mcq',
    instructionVi: 'Nhiệm vụ Toán 2/3 · Giải toán có lời văn.',
    instructionEn: 'Math Mission 2/3 · Word problem.',
    questionVi: 'Trong rổ có 15 quả cam. Mẹ lấy ra 6 quả cam để vắt nước. Trong rổ còn lại bao nhiêu quả cam?',
    questionEn: 'There are 15 oranges in a basket. Mom takes 6 oranges to make juice. How many oranges are left?',
    highlightWords: ['How many', 'left'],
    options: [
      { labelVi: '9 quả cam', labelEn: '9 oranges' },
      { labelVi: '8 quả cam', labelEn: '8 oranges' },
      { labelVi: '21 quả cam', labelEn: '21 oranges' },
      { labelVi: '10 quả cam', labelEn: '10 oranges' },
    ],
    correctIndex: 0,
    hintVi: 'Lấy ra bớt nghĩa là làm phép trừ 15 − 6.',
    hintEn: 'Taking away means subtract 15 − 6.',
    explanationVi: '15 − 6 = 9 (quả cam).',
    explanationEn: '15 − 6 = 9 oranges.',
  },
  {
    id: 'daily-m3',
    kind: 'mcq',
    instructionVi: 'Nhiệm vụ Toán 3/3 · Xem đồng hồ.',
    instructionEn: 'Math Mission 3/3 · Tell the time.',
    questionVi: 'Quan sát đồng hồ bên. Đồng hồ chỉ mấy giờ?',
    questionEn: 'Look at the clock. What time is it?',
    highlightWords: ['clock', 'time'],
    visualType: 'clock',
    visualData: { hour: 7, minute: 30 },
    options: [
      { labelVi: '7 giờ 30 phút', labelEn: '7:30' },
      { labelVi: '7 giờ đúng', labelEn: '7:00' },
      { labelVi: '6 giờ 35 phút', labelEn: '6:35' },
    ],
    correctIndex: 0,
    hintVi: 'Kim ngắn qua số 7, kim dài chỉ số 6 là 30 phút.',
    hintEn: 'The short hand is past 7, and the long hand at 6 means 30 minutes.',
    explanationVi: 'Đồng hồ chỉ 7 giờ 30 phút (7 giờ rưỡi).',
    explanationEn: 'The clock shows 7:30.',
  },
  // 3 Vietnamese Questions
  {
    id: 'daily-v1',
    kind: 'mcq',
    instructionVi: 'Nhiệm vụ Tiếng Việt 1/3 · Đọc hiểu đoạn văn.',
    instructionEn: 'Vietnamese Mission 1/3 · Reading comprehension.',
    questionVi: 'Đọc đoạn sau: "Sáng sớm, Lan tự gấp chăn màn gọn gàng rồi tưới cây ngoài ban công." — Bạn Lan là người như thế nào?',
    questionEn: 'Read the passage above. What kind of student is Lan?',
    highlightWords: ['student'],
    options: [
      { labelVi: 'Chăm chỉ, ngăn nắp và tự giác', labelEn: 'Hard-working and tidy' },
      { labelVi: 'Ngủ nướng dậy muộn', labelEn: 'Sleeps in late' },
      { labelVi: 'Quên làm bài tập', labelEn: 'Forgets homework' },
    ],
    correctIndex: 0,
    hintVi: 'Lan tự gấp chăn màn và tưới cây mỗi sáng.',
    hintEn: 'Lan neatly folds her blanket and waters plants by herself.',
    explanationVi: 'Bạn Lan rất chăm chỉ, ngăn nắp và biết tự lập.',
    explanationEn: 'Lan is tidy, diligent, and independent.',
  },
  {
    id: 'daily-v2',
    kind: 'mcq',
    instructionVi: 'Nhiệm vụ Tiếng Việt 2/3 · Tìm từ chỉ hoạt động.',
    instructionEn: 'Vietnamese Mission 2/3 · Find action words.',
    questionVi: 'Trong câu "Đàn chim đang hót vang trên cành cây.", từ nào là từ chỉ hoạt động?',
    questionEn: 'Find the action word in the sentence: "Đàn chim đang hót vang trên cành cây."',
    highlightWords: ['action word'],
    options: [
      { labelVi: 'hót', labelEn: 'sing / chirp' },
      { labelVi: 'đàn chim', labelEn: 'flock of birds' },
      { labelVi: 'cành cây', labelEn: 'tree branch' },
    ],
    correctIndex: 0,
    hintVi: 'Đàn chim đang làm gì nhỉ?',
    hintEn: 'What are the birds doing?',
    explanationVi: '"hót" là từ chỉ hoạt động của đàn chim.',
    explanationEn: '"hót" (chirping/singing) is the action word.',
  },
  {
    id: 'daily-v3',
    kind: 'fill',
    instructionVi: 'Nhiệm vụ Tiếng Việt 3/3 · Chính tả c / k.',
    instructionEn: 'Vietnamese Mission 3/3 · Spelling c or k.',
    questionVi: 'Điền chữ "c" hoặc "k" vào chỗ chấm: "...ể chuyện cổ tích"',
    questionEn: 'Fill in "c" or "k": "...ể chuyện cổ tích" (tell a fairy tale)',
    correctAnswerText: 'k',
    acceptableAnswers: ['k', 'K'],
    hintVi: 'Trước chữ "ê", ta viết bằng chữ gì?',
    hintEn: 'Before "ê", Vietnamese uses "k".',
    explanationVi: 'Viết đúng là "kể chuyện cổ tích".',
    explanationEn: 'Correct spelling: "kể chuyện cổ tích".',
  },
  // 2 English Questions
  {
    id: 'daily-e1',
    kind: 'mcq',
    instructionVi: 'Nhiệm vụ Tiếng Anh 1/2 · Từ vựng hình học.',
    instructionEn: 'English Mission 1/2 · Shape vocabulary.',
    questionVi: 'Từ tiếng Anh "Rectangle" tương ứng với hình nào dưới đây?',
    questionEn: 'Which shape matches the English word "Rectangle"?',
    highlightWords: ['Rectangle', 'shape'],
    options: [
      { labelVi: 'Hình chữ nhật', labelEn: 'Rectangle (4 sides)' },
      { labelVi: 'Hình tam giác', labelEn: 'Triangle (3 sides)' },
      { labelVi: 'Hình tròn', labelEn: 'Circle' },
    ],
    correctIndex: 0,
    hintVi: 'Nhấn nút Listen để nghe từ Rectangle nhé!',
    hintEn: 'A notebook or door looks like a rectangle.',
    explanationVi: 'Rectangle nghĩa là Hình chữ nhật.',
    explanationEn: 'Rectangle means Hình chữ nhật.',
  },
  {
    id: 'daily-e2',
    kind: 'mcq',
    instructionVi: 'Nhiệm vụ Tiếng Anh 2/2 · Câu lệnh lớp học.',
    instructionEn: 'English Mission 2/2 · Classroom instruction.',
    questionVi: 'Khi cô giáo nói "Listen and repeat", em cần làm gì?',
    questionEn: 'What should you do when the teacher says "Listen and repeat"?',
    highlightWords: ['Listen', 'repeat'],
    options: [
      { labelVi: 'Lắng nghe và nhắc lại', labelEn: 'Listen and say it again' },
      { labelVi: 'Đứng lên và chạy', labelEn: 'Stand up and run' },
      { labelVi: 'Đóng sách vở lại', labelEn: 'Close your book' },
    ],
    correctIndex: 0,
    hintVi: 'Listen = Lắng nghe, Repeat = Nhắc lại.',
    hintEn: 'Listen with your ears, then repeat with your voice.',
    explanationVi: '"Listen and repeat" nghĩa là Lắng nghe và nhắc lại.',
    explanationEn: '"Listen and repeat" means Lắng nghe và nhắc lại.',
  },
];

export function DailyChallengeSection() {
  const { progress, recordAnswer, completeDailyChallenge } = useLearning();
  const [step, setStep] = useState(0); // 0..7 are 8 quiz questions, 8 is speaking/thinking task, 9 is completed summary
  const [correctCount, setCorrectCount] = useState(0);
  const [speakingText, setSpeakingText] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const alreadyCompletedToday = progress.dailyCompletedDates.includes(today);

  const handleFinishAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!speakingText.trim()) return;
    completeDailyChallenge(20);
    setStep(9);
    playFeedbackSound('celebrate');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-amber-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-800">
            3 Toán · 3 Tiếng Việt · 2 Tiếng Anh · 1 Giao tiếp · Thưởng +20 Sao
          </p>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Thử Thách Mỗi Ngày – Daily Challenge
          </h2>
          <p className="text-sm italic text-sky-800 mt-1">
            Complete today’s 9-part bilingual mission to earn the Daily Hero badge!
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
          <Flame className="w-5 h-5 text-orange-500" />
          <span>Chuỗi ngày chăm chỉ: <strong className="font-mono">{progress.dailyCompletedDates.length}</strong> ngày</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4">
        <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
          <span>Tiến độ thử thách hôm nay · Today’s Progress</span>
          <span className="font-mono font-bold text-sky-700">
            {Math.min(step, 9)} / 9 nhiệm vụ
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${Math.min(100, Math.round((step / 9) * 100))}%` }}
          />
        </div>
      </div>

      {step < DAILY_QUESTIONS.length ? (
        <QuestionCard
          question={DAILY_QUESTIONS[step]}
          indexNumber={step + 1}
          totalQuestions={9}
          onAnswered={(ok) => {
            recordAnswer(ok, 'daily-challenge');
            if (ok) setCorrectCount((c) => c + 1);
          }}
          onNext={() => setStep((s) => s + 1)}
        />
      ) : step === DAILY_QUESTIONS.length ? (
        <form onSubmit={handleFinishAll} className="bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-sky-700">Nhiệm vụ 9/9 · Giao tiếp &amp; Tư duy / Communication</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                🇻🇳 Hãy viết hoặc nói một câu giới thiệu về bản thân em (tên, lớp, điều em thích).
              </h3>
              <p className="text-sm italic text-sky-800 mt-1">
                🇬🇧 Introduce yourself in 1–2 sentences (your name, your class, and what you like).
              </p>
            </div>
            <button
              type="button"
              onClick={() => speakText('Introduce yourself! Say your name, your class, and what you like.', 'en-US')}
              className="shrink-0 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen</span>
            </button>
          </div>

          <textarea
            rows={3}
            value={speakingText}
            onChange={(e) => setSpeakingText(e.target.value)}
            placeholder="Ví dụ: Xin chào! Em tên là Minh, học sinh lớp 2A. Em thích học Toán và thả diều..."
            className="w-full p-4 rounded-xl border-2 border-slate-200 focus:border-sky-500 focus:outline-none text-base"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Mic className="w-4 h-4 text-orange-500" />
              <span>Em hãy đọc to câu vừa viết cho bố mẹ hoặc thầy cô nghe nhé!</span>
            </span>
            <button
              type="submit"
              disabled={!speakingText.trim()}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold cursor-pointer"
            >
              Hoàn thành Thử thách (+20 Sao) / Finish Challenge
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-5">
          <Sparkles className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Chúc mừng Người hùng Chăm chỉ!
          </h3>
          <p className="text-base italic text-emerald-800">
            Congratulations, Daily Hero! You earned +20 Stars today!
          </p>
          <p className="text-sm text-slate-700">
            Số câu trả lời đúng: <strong className="font-mono text-emerald-700">{correctCount}/8</strong> + Hoàn thành nhiệm vụ giao tiếp!
          </p>
          {alreadyCompletedToday && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              Đã ghi nhận hoàn thành ngày {today}
            </p>
          )}
          <div>
            <button
              type="button"
              onClick={() => {
                setStep(0);
                setCorrectCount(0);
                setSpeakingText('');
              }}
              className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Luyện lại thử thách / Replay</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
