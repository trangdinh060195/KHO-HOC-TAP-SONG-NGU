import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Gamepad2, RotateCcw, Sparkles, Timer, Trophy, Volume2 } from 'lucide-react';
import { useLearning } from '../context/LearningContext';
import { trackAnalyticsEvent } from '../lib/analytics';
import { playFeedbackSound, speakText } from '../lib/audio';
import { BilingualQuestionHeader } from './BilingualBlock';

type GameId =
  | 'quick-math'
  | 'math-matching'
  | 'number-hunter'
  | 'word-hunter'
  | 'magic-box'
  | 'sentence-builder'
  | 'reading-challenge'
  | 'listen-choose'
  | 'puzzle-time'
  | 'knowledge-arena';

interface GameMeta {
  id: GameId;
  num: number;
  titleEn: string;
  titleVi: string;
  ruleVi: string;
  ruleEn: string;
  accent: string;
}

const GAMES_CATALOG: GameMeta[] = [
  {
    id: 'quick-math',
    num: 1,
    titleEn: 'QUICK MATH',
    titleVi: 'Tính nhanh',
    ruleVi: 'Trả lời nhanh nhất có thể các phép cộng, trừ lớp 2 trong 60 giây.',
    ruleEn: 'Answer Grade 2 addition and subtraction questions as fast as you can in 60 seconds.',
    accent: 'border-sky-200 bg-sky-50/50',
  },
  {
    id: 'math-matching',
    num: 2,
    titleEn: 'MATH MATCHING',
    titleVi: 'Ghép phép tính',
    ruleVi: 'Chọn từng phép tính bên trái và nối với kết quả đúng ở bên phải.',
    ruleEn: 'Tap a calculation on the left, then tap its matching answer on the right.',
    accent: 'border-amber-200 bg-amber-50/50',
  },
  {
    id: 'number-hunter',
    num: 3,
    titleEn: 'NUMBER HUNTER',
    titleVi: 'Thợ săn số',
    ruleVi: 'Đọc yêu cầu song ngữ và săn đúng con số bí mật trong các bong bóng số.',
    ruleEn: 'Read the bilingual clue and catch the exact target number.',
    accent: 'border-emerald-200 bg-emerald-50/50',
  },
  {
    id: 'word-hunter',
    num: 4,
    titleEn: 'WORD HUNTER',
    titleVi: 'Thợ săn từ ngữ',
    ruleVi: 'Tìm đúng từ chỉ sự vật, từ chỉ hoạt động hoặc từ chỉ đặc điểm.',
    ruleEn: 'Hunt for the Vietnamese word matching the requested category.',
    accent: 'border-orange-200 bg-orange-50/50',
  },
  {
    id: 'magic-box',
    num: 5,
    titleEn: 'MAGIC BOX',
    titleVi: 'Hộp quà bí mật',
    ruleVi: 'Mở từng hộp quà bí mật để giải câu đố Toán – Tiếng Việt và nhận sao!',
    ruleEn: 'Open mystery boxes, solve the bilingual riddle, and collect stars!',
    accent: 'border-amber-200 bg-amber-50/50',
  },
  {
    id: 'sentence-builder',
    num: 6,
    titleEn: 'SENTENCE BUILDER',
    titleVi: 'Xây dựng câu',
    ruleVi: 'Nhấn các mảnh từ theo đúng thứ tự để ghép thành câu Tiếng Việt hoàn chỉnh.',
    ruleEn: 'Tap the shuffled word tiles in order to build a complete Vietnamese sentence.',
    accent: 'border-sky-200 bg-sky-50/50',
  },
  {
    id: 'reading-challenge',
    num: 7,
    titleEn: 'READING CHALLENGE',
    titleVi: 'Thử thách đọc hiểu',
    ruleVi: 'Đọc nhanh đoạn truyện ngắn lớp 2 và chọn câu trả lời chính xác.',
    ruleEn: 'Read the short Vietnamese mini-story and answer the bilingual question.',
    accent: 'border-orange-200 bg-orange-50/50',
  },
  {
    id: 'listen-choose',
    num: 8,
    titleEn: 'LISTEN AND CHOOSE',
    titleVi: 'Nghe và chọn',
    ruleVi: 'Nhấn nút nghe phát âm tiếng Anh và chọn đúng hình ảnh – từ tương ứng.',
    ruleEn: 'Listen to the slow English pronunciation and choose the matching card.',
    accent: 'border-emerald-200 bg-emerald-50/50',
  },
  {
    id: 'puzzle-time',
    num: 9,
    titleEn: 'PUZZLE TIME',
    titleVi: 'Ghép hình tư duy',
    ruleVi: 'Quan sát quy luật số và hình phẳng lớp 2 để tìm mảnh ghép còn thiếu.',
    ruleEn: 'Spot the Grade 2 number or 2D shape pattern and pick the missing piece.',
    accent: 'border-sky-200 bg-sky-50/50',
  },
  {
    id: 'knowledge-arena',
    num: 10,
    titleEn: 'MATH & VIETNAMESE QUIZ',
    titleVi: 'Đấu trường tri thức',
    ruleVi: 'Vượt qua 6 thử thách kết hợp Toán, Tiếng Việt và Tiếng Anh để ghi điểm cao!',
    ruleEn: 'Clear 6 mixed Math, Vietnamese, and English rounds to win bonus stars!',
    accent: 'border-amber-200 bg-amber-50/50',
  },
];

// --- Data for the 10 playable games ---
function makeQuickMathRound() {
  const isAdd = Math.random() > 0.45;
  const a = isAdd ? 7 + Math.floor(Math.random() * 28) : 14 + Math.floor(Math.random() * 35);
  const b = isAdd ? 5 + Math.floor(Math.random() * 19) : 5 + Math.floor(Math.random() * 9);
  const ans = isAdd ? a + b : a - b;
  const opts = Array.from(new Set([ans, ans + 1, ans - 1, ans + 10]))
    .slice(0, 4)
    .sort(() => Math.random() - 0.5);
  return {
    qVi: `Tính nhanh: ${a} ${isAdd ? '+' : '−'} ${b} = ?`,
    qEn: `Quickly calculate: ${a} ${isAdd ? '+' : '−'} ${b} = ?`,
    opts,
    ans,
  };
}

const MATCH_SETS = [
  [
    { left: '8 + 7', right: '15' },
    { left: '14 − 6', right: '8' },
    { left: '25 + 14', right: '39' },
    { left: '42 − 12', right: '30' },
  ],
  [
    { left: '9 + 6', right: '15' },
    { left: '17 − 8', right: '9' },
    { left: '36 + 24', right: '60' },
    { left: '50 − 15', right: '35' },
  ],
];

const NUMBER_HUNTS = [
  { qVi: 'Săn số liền sau của 49!', qEn: 'Hunt the number right after 49!', target: 50, pool: [48, 50, 51, 40, 59, 49] },
  { qVi: 'Săn số gồm 7 chục và 3 đơn vị!', qEn: 'Hunt the number with 7 tens and 3 ones!', target: 73, pool: [37, 70, 73, 63, 74, 83] },
  { qVi: 'Săn tổng của 9 + 8!', qEn: 'Hunt the sum of 9 + 8!', target: 17, pool: [16, 18, 15, 17, 19, 14] },
  { qVi: 'Săn số liền trước của 100!', qEn: 'Hunt the number right before 100!', target: 99, pool: [90, 98, 99, 10, 89, 91] },
  { qVi: 'Săn hiệu của 15 − 7!', qEn: 'Hunt the difference of 15 − 7!', target: 8, pool: [7, 8, 9, 6, 12, 5] },
];

const WORD_HUNTS = [
  { qVi: 'Tìm TỪ CHỈ HOẠT ĐỘNG trong nhóm từ dưới đây:', qEn: 'Find the ACTION WORD below:', target: 'đọc sách', pool: ['quyển vở', 'đọc sách', 'xinh đẹp', 'bảng đen'] },
  { qVi: 'Tìm TỪ CHỈ SỰ VẬT trong nhóm từ dưới đây:', qEn: 'Find the OBJECT / NOUN word below:', target: 'cái trống trường', pool: ['chạy nhảy', 'nhộn nhịp', 'cái trống trường', 'ca hát'] },
  { qVi: 'Tìm TỪ CHỈ ĐẶC ĐIỂM trong nhóm từ dưới đây:', qEn: 'Find the DESCRIBING WORD (adjective) below:', target: 'chăm chỉ', pool: ['chăm chỉ', 'viết bài', 'cô giáo', 'thước kẻ'] },
  { qVi: 'Tìm TỪ CHỈ NGƯỜI THÂN TRONG GIA ĐÌNH:', qEn: 'Find the FAMILY MEMBER word below:', target: 'ông bà', pool: ['cánh diều', 'ông bà', 'quét nhà', 'xanh biếc'] },
];

const MAGIC_BOXES = [
  { qVi: 'Hộp 1: 1 ngày có bao nhiêu giờ?', qEn: 'Box 1: How many hours are in one day?', opts: ['24 giờ', '12 giờ', '60 giờ'], ans: 0 },
  { qVi: 'Hộp 2: Hình tứ giác có mấy cạnh?', qEn: 'Box 2: How many sides does a quadrilateral have?', opts: ['3 cạnh', '4 cạnh', '5 cạnh'], ans: 1 },
  { qVi: 'Hộp 3: Trong bài "Gọi bạn", Dê Trắng đi tìm ai?', qEn: 'Box 3: In "Calling a Friend", who did White Goat look for?', opts: ['Bê Vàng', 'Nhím Nâu', 'Gà Trống'], ans: 0 },
  { qVi: 'Hộp 4: Tính 28 + 15 = ?', qEn: 'Box 4: Calculate 28 + 15 = ?', opts: ['33', '43', '42'], ans: 1 },
  { qVi: 'Hộp 5: Từ "Kilogram" nghĩa tiếng Việt là gì?', qEn: 'Box 5: What does "Kilogram" mean in Vietnamese?', opts: ['Lít', 'Ki-lô-gam', 'Giờ'], ans: 1 },
  { qVi: 'Hộp 6: Tính 16 − 9 = ?', qEn: 'Box 6: Calculate 16 − 9 = ?', opts: ['7', '8', '6'], ans: 0 },
];

const SENTENCE_ROUNDS = [
  { qVi: 'Ghép thành câu giới thiệu bản thân:', qEn: 'Build a sentence to introduce yourself:', words: ['lớp 2.', 'học sinh', 'là', 'Em'], answer: ['Em', 'là', 'học sinh', 'lớp 2.'] },
  { qVi: 'Ghép thành câu về cô giáo:', qEn: 'Build a sentence about the teacher:', words: ['mỉm cười', 'Cô giáo', 'rất tươi.'], answer: ['Cô giáo', 'mỉm cười', 'rất tươi.'] },
  { qVi: 'Ghép thành câu về tình bạn:', qEn: 'Build a sentence about friendship:', words: ['cùng nhau', 'Chúng em', 'đọc sách.'], answer: ['Chúng em', 'cùng nhau', 'đọc sách.'] },
  { qVi: 'Ghép thành câu về gia đình:', qEn: 'Build a sentence about family:', words: ['rất nhiều.', 'bố mẹ', 'yêu thương', 'Em'], answer: ['Em', 'yêu thương', 'bố mẹ', 'rất nhiều.'] },
];

const READING_MINI_ROUNDS = [
  {
    passage: 'Sáng Chủ Nhật, bé Na ra vườn tưới nước cho khóm hoa hồng. Một chú ong vàng bay tới hút mật và kêu vo ve thật vui tai.',
    qVi: 'Sáng Chủ Nhật, bé Na đã làm việc gì?',
    qEn: 'What did Na do on Sunday morning?',
    opts: ['Tưới nước cho khóm hoa hồng', 'Đi thả diều ngoài đồng', 'Vẽ tranh trong lớp'],
    ans: 0,
  },
  {
    passage: 'Giờ ra chơi, Minh và Nam cùng nhau chơi đá cầu trên sân trường rợp bóng cây phượng. Các bạn vỗ tay reo hò cổ vũ rất sôi nổi.',
    qVi: 'Minh và Nam chơi trò chơi gì vào giờ ra chơi?',
    qEn: 'What game did Minh and Nam play during recess?',
    opts: ['Nhảy dây', 'Đá cầu', 'Trốn tìm'],
    ans: 1,
  },
  {
    passage: 'Hôm nay lớp 2A có tiết Toán về xem đồng hồ. Cô giáo khen bạn Lan đọc rất chính xác giờ đúng và giờ rưỡi.',
    qVi: 'Bạn Lan được cô giáo khen về điều gì?',
    qEn: 'What did the teacher praise Lan for?',
    opts: ['Hát rất hay', 'Đọc chính xác giờ đúng và giờ rưỡi', 'Vẽ rất nhanh'],
    ans: 1,
  },
];

const LISTEN_CHOOSE_ROUNDS = [
  { speak: 'Rectangle', qVi: 'Nghe và chọn từ tiếng Anh vừa đọc:', qEn: 'Listen and choose the matching word:', opts: [{ label: 'Hình chữ nhật (Rectangle)', sym: '▭' }, { label: 'Hình tam giác (Triangle)', sym: '🔺' }, { label: 'Đồng hồ (Clock)', sym: '⏰' }], ans: 0 },
  { speak: 'Kilogram', qVi: 'Nghe và chọn đơn vị đo vừa đọc:', qEn: 'Listen and choose the measurement unit:', opts: [{ label: 'Lít (Litre)', sym: '🥛' }, { label: 'Ki-lô-gam (Kilogram)', sym: '⚖️' }, { label: 'Giờ (Hour)', sym: '⏱️' }], ans: 1 },
  { speak: 'Notebook', qVi: 'Nghe và chọn đồ dùng học tập vừa đọc:', qEn: 'Listen and choose the school item:', opts: [{ label: 'Bút chì (Pencil)', sym: '✏️' }, { label: 'Cặp sách (Schoolbag)', sym: '🎒' }, { label: 'Quyển vở (Notebook)', sym: '📓' }], ans: 2 },
  { speak: 'Raise your hand', qVi: 'Nghe và chọn câu lệnh lớp học vừa đọc:', qEn: 'Listen and choose the classroom instruction:', opts: [{ label: 'Giơ tay (Raise your hand)', sym: '🙋' }, { label: 'Lắng nghe (Listen)', sym: '🎧' }, { label: 'Đọc bài (Read)', sym: '📖' }], ans: 0 },
  { speak: 'Family', qVi: 'Nghe và chọn chủ đề vừa đọc:', qEn: 'Listen and choose the word you hear:', opts: [{ label: 'Bạn bè (Friends)', sym: '🤝' }, { label: 'Gia đình (Family)', sym: '🏡' }, { label: 'Thiên nhiên (Nature)', sym: '🌸' }], ans: 1 },
];

const PUZZLE_ROUNDS = [
  { qVi: 'Tìm số còn thiếu theo quy luật: 10, 20, 30, ?, 50', qEn: 'Find the missing number in the pattern: 10, 20, 30, ?, 50', opts: ['35', '40', '45'], ans: 1 },
  { qVi: 'Tìm hình tiếp theo trong dãy: 🔺 🔷 🔺 🔷 🔺 ?', qEn: 'What shape comes next: 🔺 🔷 🔺 🔷 🔺 ?', opts: ['🔷 (Tứ giác / Quadrilateral)', '🔺 (Tam giác / Triangle)', '⭕ (Hình tròn / Circle)'], ans: 0 },
  { qVi: 'Ghép 2 hình tam giác vuông bằng nhau có thể tạo thành hình gì?', qEn: 'Combining two equal right triangles can make which shape?', opts: ['Hình chữ nhật / hình vuông', 'Hình tròn', 'Đường cong'], ans: 0 },
  { qVi: 'Tìm số còn thiếu theo quy luật cộng thêm 5: 5, 10, 15, 20, ?', qEn: 'Find the next number (+5 pattern): 5, 10, 15, 20, ?', opts: ['22', '25', '30'], ans: 1 },
];

const ARENA_ROUNDS = [
  { qVi: '[Toán] Tính: 37 + 25 = ?', qEn: '[Math] Calculate: 37 + 25 = ?', opts: ['62', '52', '63', '72'], ans: 0 },
  { qVi: '[Tiếng Việt] Chữ "k" thường đứng trước các nguyên âm nào?', qEn: '[Vietnamese] Which vowels come after the letter "k"?', opts: ['a, o, u', 'i, e, ê', 'ă, â, ơ'], ans: 1 },
  { qVi: '[Tiếng Anh] "Well done" có nghĩa là gì?', qEn: '[English] What does "Well done" mean?', opts: ['Thử lại', 'Làm tốt lắm', 'Giơ tay'], ans: 1 },
  { qVi: '[Toán] 1 giờ bằng bao nhiêu phút?', qEn: '[Math] How many minutes are in 1 hour?', opts: ['24 phút', '60 phút', '30 phút'], ans: 1 },
  { qVi: '[Tiếng Việt] Trong câu "Bé quét nhà.", từ chỉ hoạt động là từ nào?', qEn: '[Vietnamese] Find the action word in "Bé quét nhà."', opts: ['Bé', 'quét', 'nhà'], ans: 1 },
  { qVi: '[Toán] 18 l − 9 l = ?', qEn: '[Math] Calculate: 18 l − 9 l = ?', opts: ['9 l', '8 l', '10 l'], ans: 0 },
];

export function LearningGamesSection() {
  const { recordGamePlayed, recordAnswer, setMathyMessage } = useLearning();
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [score, setScore] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Game 1: Quick Math Timer
  const [timeLeft, setTimeLeft] = useState(60);
  const [qmRound, setQmRound] = useState(makeQuickMathRound);

  // Game 2: Math Matching
  const [matchSetIdx, setMatchSetIdx] = useState(0);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedMap, setMatchedMap] = useState<Record<string, string>>({});

  // Game 5: Magic Box opened states
  const [openedBoxes, setOpenedBoxes] = useState<number[]>([]);
  const [currentBox, setCurrentBox] = useState<number | null>(null);

  // Game 6: Sentence Builder
  const [builtWords, setBuiltWords] = useState<string[]>([]);

  const gameStartedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (activeGame !== 'quick-math' || finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      const meta = GAMES_CATALOG.find((g) => g.id === 'quick-math');
      trackAnalyticsEvent({
        eventName: 'game_complete',
        section: 'games',
        subject: 'games',
        targetId: 'quick-math',
        targetLabel: meta?.titleVi || 'Tính nhanh',
        durationSec: 60,
        isCorrect: true,
      });
      recordGamePlayed(Math.max(5, score));
      playFeedbackSound('celebrate');
      return;
    }
    const timer = window.setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearInterval(timer);
  }, [activeGame, finished, timeLeft, score, recordGamePlayed]);

  const launchGame = (id: GameId) => {
    const meta = GAMES_CATALOG.find((g) => g.id === id);
    gameStartedAtRef.current = Date.now();
    trackAnalyticsEvent({
      eventName: 'game_start',
      section: 'games',
      subject: 'games',
      targetId: id,
      targetLabel: meta?.titleVi || id,
      durationSec: 5,
    });
    setActiveGame(id);
    setScore(0);
    setRoundIdx(0);
    setFinished(false);
    setFeedback('idle');
    setTimeLeft(60);
    setQmRound(makeQuickMathRound());
    setMatchSetIdx(0);
    setSelectedLeft(null);
    setMatchedMap({});
    setOpenedBoxes([]);
    setCurrentBox(null);
    setBuiltWords([]);
    if (meta) {
      setMathyMessage({
        vi: `Cùng chơi ${meta.titleVi} nào! ${meta.ruleVi}`,
        en: `Let's play ${meta.titleEn}! ${meta.ruleEn}`,
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishGame = (finalStars: number) => {
    const meta = GAMES_CATALOG.find((g) => g.id === activeGame);
    const elapsed = Math.max(5, Math.round((Date.now() - gameStartedAtRef.current) / 1000));
    if (activeGame) {
      trackAnalyticsEvent({
        eventName: 'game_complete',
        section: 'games',
        subject: 'games',
        targetId: activeGame,
        targetLabel: meta?.titleVi || activeGame,
        durationSec: elapsed,
        isCorrect: true,
      });
    }
    setFinished(true);
    recordGamePlayed(finalStars);
    playFeedbackSound('celebrate');
  };

  const advanceLinear = (maxRounds: number, correct: boolean) => {
    recordAnswer(correct, `game-${activeGame}`);
    if (correct) {
      setScore((s) => s + 1);
      setFeedback('correct');
      playFeedbackSound('correct');
      setTimeout(() => {
        setFeedback('idle');
        if (roundIdx + 1 < maxRounds) {
          setRoundIdx((r) => r + 1);
        } else {
          finishGame(10);
        }
      }, 750);
    } else {
      setFeedback('wrong');
      playFeedbackSound('wrong');
    }
  };

  if (!activeGame) {
    return (
      <div className="space-y-8">
        <div className="bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-sky-700">10 Trò chơi tương tác song ngữ · Play &amp; Learn</p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
              Thế Giới Trò Chơi Học Tập – Learning Games
            </h2>
            <p className="text-sm italic text-sky-800 mt-1">
              10 fully playable bilingual Math, Vietnamese &amp; English games with live scoring and sound!
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Gamepad2 className="w-5 h-5 text-sky-600" />
            <span>Chọn một trò chơi để bắt đầu ngay!</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {GAMES_CATALOG.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => launchGame(game.id)}
              className={`text-left rounded-2xl border p-6 transition-all hover:shadow-sm hover:border-sky-400 cursor-pointer flex flex-col justify-between gap-4 bg-white ${game.accent}`}
            >
              <div className="space-y-2">
                <p className="text-xs font-mono font-semibold text-sky-800">
                  Trò chơi {String(game.num).padStart(2, '0')} · Game {String(game.num).padStart(2, '0')}
                </p>
                <h3 className="text-lg font-extrabold text-slate-900">{game.titleVi}</h3>
                <p className="text-xs font-bold tracking-wide text-sky-800">{game.titleEn}</p>
                <p className="text-xs text-slate-700 pt-1">{game.ruleVi}</p>
                <p className="text-xs italic text-slate-500">{game.ruleEn}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 pt-2 border-t border-slate-200/70">
                <Gamepad2 className="w-4 h-4" />
                <span>Chơi ngay / Play Now</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const meta = GAMES_CATALOG.find((g) => g.id === activeGame)!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveGame(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-sky-300 text-slate-700 font-semibold text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>10 Trò chơi / All Games</span>
        </button>

        <div className="flex items-center gap-4 text-sm font-mono font-bold text-slate-800">
          {activeGame === 'quick-math' && (
            <span className="inline-flex items-center gap-1.5 text-orange-700 tabular-nums">
              <Timer className="w-4 h-4" />
              {timeLeft}s
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-amber-700 tabular-nums">
            <Trophy className="w-4 h-4" />
            Điểm / Score: {score}
          </span>
        </div>
      </div>

      {/* Rules Header */}
      <div className="bg-white border border-sky-200 rounded-2xl p-5 sm:p-6">
        <h2 className="text-2xl font-extrabold text-slate-900">
          {meta.titleVi} — <span className="text-sky-700">{meta.titleEn}</span>
        </h2>
        <p className="text-sm text-slate-700 mt-1">🇻🇳 Luật chơi: {meta.ruleVi}</p>
        <p className="text-xs italic text-sky-800">🇬🇧 Rules: {meta.ruleEn}</p>
      </div>

      {finished ? (
        <div className="bg-white border border-emerald-200 rounded-2xl p-8 text-center space-y-5">
          <Sparkles className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Xuất sắc! Em đã hoàn thành {meta.titleVi}!
          </h3>
          <p className="text-base italic text-emerald-800">
            Excellent! You finished {meta.titleEn} with {score} points!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => launchGame(activeGame)}
              className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại / Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveGame(null)}
              className="px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold cursor-pointer"
            >
              Chọn trò chơi khác / More Games
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* 1. QUICK MATH */}
          {activeGame === 'quick-math' && (
            <div className="space-y-6">
              <BilingualQuestionHeader questionVi={qmRound.qVi} questionEn={qmRound.qEn} large />
              <div className="grid grid-cols-2 gap-3">
                {qmRound.opts.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      const ok = opt === qmRound.ans;
                      recordAnswer(ok, 'game-quick-math');
                      if (ok) {
                        setScore((s) => s + 1);
                        playFeedbackSound('correct');
                        setQmRound(makeQuickMathRound());
                        setFeedback('correct');
                      } else {
                        playFeedbackSound('wrong');
                        setFeedback('wrong');
                      }
                    }}
                    className="min-h-[64px] rounded-xl border-2 border-slate-200 hover:border-sky-400 bg-sky-50/40 font-mono text-2xl font-bold text-slate-900 cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {feedback !== 'idle' && (
                <p className={`text-sm font-bold ${feedback === 'correct' ? 'text-emerald-700' : 'text-orange-700'}`}>
                  {feedback === 'correct'
                    ? '🇻🇳 Chính xác! Tiếp tục nào! · 🇬🇧 Correct! Keep going!'
                    : '🇻🇳 Chưa đúng, thử lại nhé! · 🇬🇧 Try again!'}
                </p>
              )}
            </div>
          )}

          {/* 2. MATH MATCHING */}
          {activeGame === 'math-matching' && (
            <div className="space-y-5">
              <BilingualQuestionHeader
                questionVi={`Vòng ${matchSetIdx + 1}/2: Hãy nối mỗi phép tính với kết quả đúng.`}
                questionEn={`Round ${matchSetIdx + 1}/2: Match each calculation with its correct answer.`}
              />
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  {MATCH_SETS[matchSetIdx].map((pair) => {
                    const done = matchedMap[pair.left] === pair.right;
                    return (
                      <button
                        key={pair.left}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          setSelectedLeft(pair.left);
                          playFeedbackSound('click');
                        }}
                        className={`w-full min-h-[54px] rounded-xl border-2 font-mono text-lg font-bold cursor-pointer ${
                          done
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : selectedLeft === pair.left
                            ? 'bg-sky-100 border-sky-600 text-sky-950'
                            : 'bg-white border-slate-200 hover:border-sky-300'
                        }`}
                      >
                        {pair.left} {done ? `= ${pair.right}` : ''}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-3">
                  {[...MATCH_SETS[matchSetIdx]]
                    .sort((a, b) => a.right.localeCompare(b.right))
                    .map((pair) => {
                      const alreadyMatched = Object.values(matchedMap).includes(pair.right);
                      return (
                        <button
                          key={pair.right}
                          type="button"
                          disabled={alreadyMatched}
                          onClick={() => {
                            if (!selectedLeft) return;
                            const targetPair = MATCH_SETS[matchSetIdx].find((p) => p.left === selectedLeft);
                            if (targetPair && targetPair.right === pair.right) {
                              const nextMap = { ...matchedMap, [selectedLeft]: pair.right };
                              setMatchedMap(nextMap);
                              setSelectedLeft(null);
                              setScore((s) => s + 1);
                              playFeedbackSound('correct');
                              if (Object.keys(nextMap).length === MATCH_SETS[matchSetIdx].length) {
                                if (matchSetIdx + 1 < MATCH_SETS.length) {
                                  setTimeout(() => {
                                    setMatchSetIdx((i) => i + 1);
                                    setMatchedMap({});
                                  }, 600);
                                } else {
                                  finishGame(10);
                                }
                              }
                            } else {
                              playFeedbackSound('wrong');
                              setFeedback('wrong');
                            }
                          }}
                          className={`w-full min-h-[54px] rounded-xl border-2 font-mono text-lg font-bold cursor-pointer ${
                            alreadyMatched
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                              : 'bg-amber-50/40 border-amber-200 hover:border-amber-400 text-slate-900'
                          }`}
                        >
                          {pair.right}
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* 3. NUMBER HUNTER */}
          {activeGame === 'number-hunter' && NUMBER_HUNTS[roundIdx] && (
            <div className="space-y-6">
              <BilingualQuestionHeader
                indexLabel={`Vòng ${roundIdx + 1}/${NUMBER_HUNTS.length}:`}
                questionVi={NUMBER_HUNTS[roundIdx].qVi}
                questionEn={NUMBER_HUNTS[roundIdx].qEn}
              />
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                {NUMBER_HUNTS[roundIdx].pool.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => advanceLinear(NUMBER_HUNTS.length, num === NUMBER_HUNTS[roundIdx].target)}
                    className="aspect-square rounded-full bg-sky-50 border-2 border-sky-300 hover:bg-sky-600 hover:text-white font-mono text-2xl font-extrabold text-sky-900 transition-colors cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
              </div>
              {feedback !== 'idle' && (
                <p className={`text-sm font-bold text-center ${feedback === 'correct' ? 'text-emerald-700' : 'text-orange-700'}`}>
                  {feedback === 'correct' ? '🇻🇳 Săn trúng rồi! · 🇬🇧 Great catch!' : '🇻🇳 Chưa đúng số rồi, thử lại nhé! · 🇬🇧 Try again!'}
                </p>
              )}
            </div>
          )}

          {/* 4. WORD HUNTER */}
          {activeGame === 'word-hunter' && WORD_HUNTS[roundIdx] && (
            <div className="space-y-6">
              <BilingualQuestionHeader
                indexLabel={`Vòng ${roundIdx + 1}/${WORD_HUNTS.length}:`}
                questionVi={WORD_HUNTS[roundIdx].qVi}
                questionEn={WORD_HUNTS[roundIdx].qEn}
              />
              <div className="grid sm:grid-cols-2 gap-3">
                {WORD_HUNTS[roundIdx].pool.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => advanceLinear(WORD_HUNTS.length, w === WORD_HUNTS[roundIdx].target)}
                    className="min-h-[60px] px-5 py-3 rounded-xl bg-orange-50/50 border-2 border-orange-200 hover:border-orange-500 text-lg font-bold text-slate-900 cursor-pointer"
                  >
                    {w}
                  </button>
                ))}
              </div>
              {feedback !== 'idle' && (
                <p className={`text-sm font-bold ${feedback === 'correct' ? 'text-emerald-700' : 'text-orange-700'}`}>
                  {feedback === 'correct' ? '🇻🇳 Tuyệt vời! · 🇬🇧 Excellent!' : '🇻🇳 Chưa đúng từ rồi, thử lại nhé! · 🇬🇧 Try again!'}
                </p>
              )}
            </div>
          )}

          {/* 5. MAGIC BOX */}
          {activeGame === 'magic-box' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {MAGIC_BOXES.map((_, idx) => {
                  const done = openedBoxes.includes(idx);
                  const active = currentBox === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={done}
                      onClick={() => {
                        setCurrentBox(idx);
                        setFeedback('idle');
                        playFeedbackSound('click');
                      }}
                      className={`h-20 rounded-2xl border-2 font-bold text-sm flex flex-col items-center justify-center cursor-pointer transition-colors ${
                        done
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : active
                          ? 'bg-amber-200 border-amber-500 text-amber-950'
                          : 'bg-amber-50 border-amber-300 hover:bg-amber-100 text-amber-900'
                      }`}
                    >
                      <span className="text-2xl">{done ? '⭐' : '🎁'}</span>
                      <span className="text-xs">Hộp {idx + 1}</span>
                    </button>
                  );
                })}
              </div>

              {currentBox !== null ? (
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <BilingualQuestionHeader
                    questionVi={MAGIC_BOXES[currentBox].qVi}
                    questionEn={MAGIC_BOXES[currentBox].qEn}
                  />
                  <div className="grid sm:grid-cols-3 gap-3">
                    {MAGIC_BOXES[currentBox].opts.map((opt, oIdx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (oIdx === MAGIC_BOXES[currentBox].ans) {
                            const nextOpened = [...openedBoxes, currentBox];
                            setOpenedBoxes(nextOpened);
                            setScore((s) => s + 1);
                            setFeedback('correct');
                            playFeedbackSound('correct');
                            setCurrentBox(null);
                            if (nextOpened.length === MAGIC_BOXES.length) {
                              finishGame(12);
                            }
                          } else {
                            setFeedback('wrong');
                            playFeedbackSound('wrong');
                          }
                        }}
                        className="min-h-[54px] px-4 py-3 rounded-xl border-2 border-slate-200 hover:border-amber-400 font-bold text-slate-900 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-sm text-slate-600">
                  Hãy chọn một hộp quà bí mật ở trên để mở câu đố! · Tap a mystery box above to open a riddle!
                </p>
              )}
            </div>
          )}

          {/* 6. SENTENCE BUILDER */}
          {activeGame === 'sentence-builder' && SENTENCE_ROUNDS[roundIdx] && (
            <div className="space-y-5">
              <BilingualQuestionHeader
                indexLabel={`Câu ${roundIdx + 1}/${SENTENCE_ROUNDS.length}:`}
                questionVi={SENTENCE_ROUNDS[roundIdx].qVi}
                questionEn={SENTENCE_ROUNDS[roundIdx].qEn}
              />
              <div className="min-h-[60px] p-4 rounded-xl bg-sky-50 border border-sky-200 flex flex-wrap gap-2 items-center">
                {builtWords.length === 0 ? (
                  <span className="text-sm text-slate-500">Nhấn các từ bên dưới để ghép câu...</span>
                ) : (
                  builtWords.map((w, i) => (
                    <button
                      key={`${w}-${i}`}
                      type="button"
                      onClick={() => setBuiltWords((prev) => prev.filter((_, idx) => idx !== i))}
                      className="px-4 py-2 rounded-lg bg-sky-600 text-white font-semibold cursor-pointer"
                    >
                      {w}
                    </button>
                  ))
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                {SENTENCE_ROUNDS[roundIdx].words.map((w) => {
                  const used = builtWords.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      disabled={used}
                      onClick={() => {
                        const next = [...builtWords, w];
                        setBuiltWords(next);
                        playFeedbackSound('click');
                        if (next.length === SENTENCE_ROUNDS[roundIdx].answer.length) {
                          const ok = next.every((val, i) => val === SENTENCE_ROUNDS[roundIdx].answer[i]);
                          if (ok) {
                            setTimeout(() => setBuiltWords([]), 700);
                            advanceLinear(SENTENCE_ROUNDS.length, true);
                          } else {
                            setFeedback('wrong');
                            playFeedbackSound('wrong');
                          }
                        }
                      }}
                      className={`px-5 py-3 rounded-xl border-2 font-bold cursor-pointer ${
                        used ? 'bg-slate-100 text-slate-400 border-slate-100' : 'bg-white border-slate-200 hover:border-sky-400'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
              {feedback === 'wrong' && (
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-orange-700">Chưa đúng thứ tự rồi, thử lại nhé! · Try again!</p>
                  <button
                    type="button"
                    onClick={() => {
                      setBuiltWords([]);
                      setFeedback('idle');
                    }}
                    className="px-4 py-2 rounded-lg bg-orange-100 text-orange-900 text-xs font-semibold cursor-pointer"
                  >
                    Xếp lại / Reset
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 7. READING CHALLENGE */}
          {activeGame === 'reading-challenge' && READING_MINI_ROUNDS[roundIdx] && (
            <div className="space-y-5">
              <div className="p-5 rounded-xl bg-amber-50/70 border border-amber-200 text-lg leading-relaxed text-slate-900">
                {READING_MINI_ROUNDS[roundIdx].passage}
              </div>
              <BilingualQuestionHeader
                indexLabel={`Câu ${roundIdx + 1}/${READING_MINI_ROUNDS.length}:`}
                questionVi={READING_MINI_ROUNDS[roundIdx].qVi}
                questionEn={READING_MINI_ROUNDS[roundIdx].qEn}
              />
              <div className="grid gap-3">
                {READING_MINI_ROUNDS[roundIdx].opts.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => advanceLinear(READING_MINI_ROUNDS.length, idx === READING_MINI_ROUNDS[roundIdx].ans)}
                    className="min-h-[54px] px-5 py-3 rounded-xl border-2 border-slate-200 hover:border-orange-400 text-left font-semibold text-slate-900 cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 8. LISTEN AND CHOOSE */}
          {activeGame === 'listen-choose' && LISTEN_CHOOSE_ROUNDS[roundIdx] && (
            <div className="space-y-6">
              <BilingualQuestionHeader
                indexLabel={`Câu ${roundIdx + 1}/${LISTEN_CHOOSE_ROUNDS.length}:`}
                questionVi={LISTEN_CHOOSE_ROUNDS[roundIdx].qVi}
                questionEn={LISTEN_CHOOSE_ROUNDS[roundIdx].qEn}
              />
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => speakText(LISTEN_CHOOSE_ROUNDS[roundIdx].speak, 'en-US')}
                  className="px-7 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <Volume2 className="w-6 h-6" />
                  <span>Nhấn để nghe phát âm / Tap to Listen</span>
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                {LISTEN_CHOOSE_ROUNDS[roundIdx].opts.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => advanceLinear(LISTEN_CHOOSE_ROUNDS.length, idx === LISTEN_CHOOSE_ROUNDS[roundIdx].ans)}
                    className="p-5 rounded-2xl border-2 border-slate-200 hover:border-emerald-500 bg-white flex flex-col items-center gap-2 text-center cursor-pointer"
                  >
                    <span className="text-4xl">{opt.sym}</span>
                    <span className="font-bold text-sm text-slate-900">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 9. PUZZLE TIME */}
          {activeGame === 'puzzle-time' && PUZZLE_ROUNDS[roundIdx] && (
            <div className="space-y-5">
              <BilingualQuestionHeader
                indexLabel={`Mảnh ghép ${roundIdx + 1}/${PUZZLE_ROUNDS.length}:`}
                questionVi={PUZZLE_ROUNDS[roundIdx].qVi}
                questionEn={PUZZLE_ROUNDS[roundIdx].qEn}
              />
              <div className="grid sm:grid-cols-3 gap-3">
                {PUZZLE_ROUNDS[roundIdx].opts.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => advanceLinear(PUZZLE_ROUNDS.length, idx === PUZZLE_ROUNDS[roundIdx].ans)}
                    className="min-h-[60px] px-4 py-3 rounded-xl border-2 border-slate-200 hover:border-sky-500 font-bold text-slate-900 cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 10. MATH & VIETNAMESE QUIZ ARENA */}
          {activeGame === 'knowledge-arena' && ARENA_ROUNDS[roundIdx] && (
            <div className="space-y-5">
              <BilingualQuestionHeader
                indexLabel={`Đấu trường ${roundIdx + 1}/${ARENA_ROUNDS.length}:`}
                questionVi={ARENA_ROUNDS[roundIdx].qVi}
                questionEn={ARENA_ROUNDS[roundIdx].qEn}
              />
              <div className="grid sm:grid-cols-2 gap-3">
                {ARENA_ROUNDS[roundIdx].opts.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => advanceLinear(ARENA_ROUNDS.length, idx === ARENA_ROUNDS[roundIdx].ans)}
                    className="min-h-[56px] px-5 py-3 rounded-xl border-2 border-slate-200 hover:border-amber-500 font-bold text-slate-900 text-left cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
