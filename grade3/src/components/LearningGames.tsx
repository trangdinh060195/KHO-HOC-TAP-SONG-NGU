import React, { useEffect, useState } from 'react';
import { ArrowLeft, HelpCircle, Play, RotateCcw, Sparkles, Timer, Trophy, Volume2 } from 'lucide-react';
import { ENGLISH_VOCABULARY } from '../data/englishCorner';
import { StudentProgress } from '../types';
import { playCelebrateSound, playErrorSound, playSuccessSound, speakText } from '../utils/audio';

interface LearningGamesProps {
  progress: StudentProgress;
  onGameStart: (gameId: string, title: string) => void;
  onGameComplete: (gameId: string, title: string, score: number, starsEarned: number) => void;
}

interface GameQuestion {
  promptVi: string;
  promptEn: string;
  options: string[];
  answer: string;
  hintVi: string;
  listenEn?: string;
}

interface GameDefinition {
  id: string;
  titleEn: string;
  titleVi: string;
  subject: 'math' | 'vietnamese' | 'mixed';
  descVi: string;
  durationSec: number;
  buildRound: () => GameQuestion[];
}

function makeQuickMath(): GameQuestion[] {
  const pairs: [string, string, number, number[]][] = [
    ['145 + 230 = ?', 'Calculate 145 + 230:', 375, [365, 375, 385, 355]],
    ['600 − 245 = ?', 'Calculate 600 − 245:', 355, [345, 355, 365, 455]],
    ['420 + 180 = ?', 'Calculate 420 + 180:', 600, [500, 600, 620, 580]],
    ['850 − 320 = ?', 'Calculate 850 − 320:', 530, [520, 530, 540, 430]],
    ['275 + 125 = ?', 'Calculate 275 + 125:', 400, [390, 400, 410, 380]],
    ['900 − 450 = ?', 'Calculate 900 − 450:', 450, [440, 450, 550, 350]],
  ];
  return pairs.map(([vi, en, ans, opts]) => ({
    promptVi: `Tính nhanh: ${vi}`,
    promptEn: en,
    options: opts.map(String),
    answer: String(ans),
    hintVi: 'Cộng hoặc trừ từ hàng đơn vị sang hàng chục, hàng trăm nhé!',
  }));
}

function makeMultiplicationRace(): GameQuestion[] {
  const qs: [number, number][] = [
    [6, 7],
    [7, 8],
    [8, 6],
    [9, 7],
    [6, 9],
    [8, 9],
  ];
  return qs.map(([a, b]) => {
    const ans = a * b;
    return {
      promptVi: `Đua tốc độ bảng nhân: ${a} × ${b} = ?`,
      promptEn: `Multiplication Race: What is ${a} times ${b}?`,
      options: [String(ans - a), String(ans), String(ans + a), String(ans + 2)],
      answer: String(ans),
      hintVi: `Nhẩm lại bảng nhân ${a}: ${a} × ${b - 1} = ${a * (b - 1)}, cộng thêm ${a}.`,
    };
  });
}

function makeDivisionChallenge(): GameQuestion[] {
  const qs: [number, number, number][] = [
    [42, 6, 7],
    [56, 7, 8],
    [72, 8, 9],
    [63, 9, 7],
    [48, 6, 8],
    [54, 9, 6],
  ];
  return qs.map(([a, b, ans]) => ({
    promptVi: `Thử thách phép chia: ${a} : ${b} = ?`,
    promptEn: `Division Challenge: What is ${a} divided by ${b}?`,
    options: [String(ans - 1), String(ans), String(ans + 1), String(ans + 2)],
    answer: String(ans),
    hintVi: `Tìm số nhân với ${b} để được ${a}.`,
  }));
}

function makeNumberHunter(): GameQuestion[] {
  return [
    {
      promptVi: 'Số nào lớn nhất trong các số: 489, 512, 498, 509?',
      promptEn: 'Which number is the largest: 489, 512, 498, 509?',
      options: ['489', '512', '498', '509'],
      answer: '512',
      hintVi: 'So sánh hàng trăm trước (5 > 4), rồi so sánh hàng chục.',
    },
    {
      promptVi: 'Số liền sau của 699 là số nào?',
      promptEn: 'What number comes right after 699?',
      options: ['698', '700', '701', '690'],
      answer: '700',
      hintVi: 'Số liền sau bằng số đã cho cộng thêm 1.',
    },
    {
      promptVi: 'Giá trị của chữ số 7 trong số 745 là:',
      promptEn: 'What is the value of digit 7 in 745?',
      options: ['7', '70', '700', '74'],
      answer: '700',
      hintVi: 'Chữ số 7 đứng ở hàng trăm.',
    },
    {
      promptVi: '1/4 của 32 quả bóng là bao nhiêu quả?',
      promptEn: 'What is 1/4 of 32 balls?',
      options: ['6', '7', '8', '9'],
      answer: '8',
      hintVi: 'Lấy 32 chia đều cho 4.',
    },
    {
      promptVi: 'Tìm số còn thiếu: 120, 140, 160, ..., 200',
      promptEn: 'Find the missing number: 120, 140, 160, ..., 200',
      options: ['170', '180', '190', '175'],
      answer: '180',
      hintVi: 'Mỗi số tăng thêm 20 đơn vị.',
    },
  ];
}

function makeShapeDetective(): GameQuestion[] {
  return [
    {
      promptVi: 'Hình tròn có bán kính 5 cm. Đường kính của hình tròn đó là:',
      promptEn: 'A circle has radius 5 cm. What is its diameter?',
      options: ['5 cm', '10 cm', '15 cm', '20 cm'],
      answer: '10 cm',
      hintVi: 'Đường kính gấp 2 lần bán kính.',
    },
    {
      promptVi: 'Hình vuông có mấy góc vuông?',
      promptEn: 'How many right angles does a square have?',
      options: ['2', '3', '4', '6'],
      answer: '4',
      hintVi: 'Dùng ê ke kiểm tra 4 góc của hình vuông.',
    },
    {
      promptVi: 'Khối lập phương có tất cả bao nhiêu mặt?',
      promptEn: 'How many faces does a cube have?',
      options: ['4', '6', '8', '12'],
      answer: '6',
      hintVi: 'Giống như một viên xúc xắc có 6 mặt vuông.',
    },
    {
      promptVi: 'M là trung điểm đoạn thẳng AB dài 18 cm. Đoạn AM dài:',
      promptEn: 'M is the midpoint of AB = 18 cm. Length of AM is:',
      options: ['6 cm', '8 cm', '9 cm', '12 cm'],
      answer: '9 cm',
      hintVi: 'Trung điểm chia đoạn thẳng thành 2 phần bằng nhau.',
    },
    {
      promptVi: 'Hình tứ giác có mấy cạnh?',
      promptEn: 'How many sides does a quadrilateral have?',
      options: ['3', '4', '5', '6'],
      answer: '4',
      hintVi: 'Tứ nghĩa là 4.',
    },
  ];
}

function makeMeasurementMaster(): GameQuestion[] {
  return [
    {
      promptVi: '3 cm 5 mm bằng bao nhiêu mi-li-mét?',
      promptEn: 'How many millimetres equal 3 cm 5 mm?',
      options: ['35 mm', '305 mm', '53 mm', '15 mm'],
      answer: '35 mm',
      hintVi: '1 cm = 10 mm nên 3 cm = 30 mm.',
    },
    {
      promptVi: '1 kg bằng bao nhiêu gam?',
      promptEn: 'How many grams equal 1 kilogram?',
      options: ['10 g', '100 g', '1 000 g', '500 g'],
      answer: '1 000 g',
      hintVi: '1 kg = 1 000 g.',
    },
    {
      promptVi: '1 lít nước rót ra 350 ml thì còn lại bao nhiêu ml?',
      promptEn: 'Pour 350 ml out of 1 litre. How many ml remain?',
      options: ['550 ml', '650 ml', '750 ml', '450 ml'],
      answer: '650 ml',
      hintVi: '1 lít = 1 000 ml; 1 000 − 350 = 650 ml.',
    },
    {
      promptVi: 'Đơn vị đo nhiệt độ thường dùng ở Việt Nam là:',
      promptEn: 'Which unit measures temperature?',
      options: ['cm', 'kg', '°C', 'ml'],
      answer: '°C',
      hintVi: 'Độ C (Degrees Celsius).',
    },
    {
      promptVi: 'Hộp sữa nặng 200 g. Hỏi 4 hộp sữa như thế nặng bao nhiêu gam?',
      promptEn: 'One milk box weighs 200 g. How heavy are 4 boxes?',
      options: ['600 g', '800 g', '900 g', '400 g'],
      answer: '800 g',
      hintVi: '200 × 4 = 800 g.',
    },
  ];
}

function makeWordHunter(): GameQuestion[] {
  return [
    {
      promptVi: 'Từ nào chỉ ĐẶC ĐIỂM (tính chất)?',
      promptEn: 'Which Vietnamese word describes a quality (adjective)?',
      options: ['quyển sách', 'chạy nhảy', 'xanh biếc', 'cô giáo'],
      answer: 'xanh biếc',
      hintVi: 'Từ chỉ màu sắc, hình dáng là từ chỉ đặc điểm.',
    },
    {
      promptVi: 'Từ nào chỉ HOẠT ĐỘNG?',
      promptEn: 'Which Vietnamese word is an action word (verb)?',
      options: ['đọc sách', 'bàn học', 'rực rỡ', 'ngôi trường'],
      answer: 'đọc sách',
      hintVi: 'Hoạt động là việc làm của người hoặc vật.',
    },
    {
      promptVi: 'Từ nào viết ĐÚNG chính tả (s/x)?',
      promptEn: 'Which word has the correct Vietnamese spelling?',
      options: ['dòng sông', 'dòng xông', 'ngôi xao', 'sanh biếc'],
      answer: 'dòng sông',
      hintVi: 'Dòng sông, ngôi sao, xanh biếc.',
    },
    {
      promptVi: 'Từ nào chỉ SỰ VẬT trong trường học?',
      promptEn: 'Which word names a school object (noun)?',
      options: ['chăm chỉ', 'viên phấn', 'ca hát', 'vui tươi'],
      answer: 'viên phấn',
      hintVi: 'Sự vật là đồ vật, người, cây cối, con vật.',
    },
    {
      promptVi: 'Từ nào viết đúng chính tả (ch/tr)?',
      promptEn: 'Pick the correctly spelled Vietnamese word:',
      options: ['bầu chời', 'bầu trời', 'chăm chỉ học', 'cây che'],
      answer: 'bầu trời',
      hintVi: 'Bầu trời, cây tre.',
    },
  ];
}

function makeSentenceBuilder(): GameQuestion[] {
  return [
    {
      promptVi: 'Chọn câu viết ĐÚNG dấu câu và ý nghĩa:',
      promptEn: 'Choose the sentence with correct punctuation and order:',
      options: [
        'Em rất yêu quý cô giáo Tán Thị Diệp.',
        'Cô giáo yêu quý em rất.',
        'Em rất yêu quý cô giáo?',
        'yêu quý em cô giáo rất.',
      ],
      answer: 'Em rất yêu quý cô giáo Tán Thị Diệp.',
      hintVi: 'Câu kể bắt đầu bằng chữ hoa và kết thúc bằng dấu chấm.',
    },
    {
      promptVi: 'Câu nào có sử dụng biện pháp SO SÁNH?',
      promptEn: 'Which sentence uses a simile (comparison)?',
      options: [
        'Mặt trời đỏ rực như một quả cầu lửa.',
        'Hôm nay trời rất mát mẻ.',
        'Em đi học lúc bảy giờ sáng.',
        'Bạn Lan đang đọc truyện.',
      ],
      answer: 'Mặt trời đỏ rực như một quả cầu lửa.',
      hintVi: 'Tìm từ so sánh "như".',
    },
    {
      promptVi: 'Cuối câu hỏi ta dùng dấu câu nào?',
      promptEn: 'Which punctuation mark ends a question?',
      options: ['Dấu chấm (.)', 'Dấu phẩy (,)', 'Dấu chấm hỏi (?)', 'Dấu hai chấm (:)'],
      answer: 'Dấu chấm hỏi (?)',
      hintVi: 'Câu dùng để hỏi kết thúc bằng dấu chấm hỏi.',
    },
    {
      promptVi: 'Câu cảm bộc lộ niềm vui: "Ôi, khu vườn đẹp quá!" dùng dấu gì ở cuối?',
      promptEn: 'Which mark ends an exclamation sentence?',
      options: ['Dấu chấm than (!)', 'Dấu chấm hỏi (?)', 'Dấu phẩy (,)', 'Dấu gạch ngang (-)'],
      answer: 'Dấu chấm than (!)',
      hintVi: 'Câu cảm bộc lộ cảm xúc dùng dấu chấm than (!).',
    },
  ];
}

function makeReadingChallenge(): GameQuestion[] {
  return [
    {
      promptVi: 'Đọc câu: "Buổi sáng, mặt trời nhô lên sau lũy tre làng, chim hót líu lo." — Cảnh vật diễn ra vào lúc nào?',
      promptEn: 'Reading: When does this scene take place?',
      options: ['Buổi sáng', 'Buổi trưa', 'Buổi chiều', 'Ban đêm'],
      answer: 'Buổi sáng',
      hintVi: 'Chú ý hai chữ đầu tiên của câu văn.',
    },
    {
      promptVi: 'Đọc câu: "Nam gấp sách lại, cất gọn vào cặp rồi giúp mẹ nhặt rau." — Bạn Nam là người thế nào?',
      promptEn: 'What kind of boy is Nam in this sentence?',
      options: ['Ngăn nắp và biết giúp đỡ mẹ', 'Ham chơi quên học', 'Hay quên đồ dùng', 'Chỉ thích ngủ nướng'],
      answer: 'Ngăn nắp và biết giúp đỡ mẹ',
      hintVi: 'Cất gọn sách vở là ngăn nắp; nhặt rau giúp mẹ là chăm ngoan.',
    },
    {
      promptVi: 'Trong bài "Ngày gặp lại", các bạn học sinh vui nhất điều gì khi trở lại trường?',
      promptEn: 'In "Reunion Day", why are students happiest returning to school?',
      options: [
        'Gặp lại thầy cô, bạn bè và kể chuyện mùa hè',
        'Được nghỉ học thêm một tháng',
        'Không cần mang sách vở',
        'Chỉ ngồi im không nói chuyện',
      ],
      answer: 'Gặp lại thầy cô, bạn bè và kể chuyện mùa hè',
      hintVi: 'Niềm vui ngày tựu trường là gặp lại thầy cô và bạn bè.',
    },
    {
      promptVi: 'Câu tục ngữ "Học thầy không tày học bạn" khuyên chúng ta điều gì?',
      promptEn: 'What does this Vietnamese proverb teach us?',
      options: [
        'Ngoài học thầy cô, cần biết học hỏi điều hay từ bạn bè',
        'Không cần nghe lời thầy cô',
        'Chỉ cần chơi với bạn',
        'Không nên chia sẻ bài học',
      ],
      answer: 'Ngoài học thầy cô, cần biết học hỏi điều hay từ bạn bè',
      hintVi: 'Cùng nhau học tập giúp cả lớp cùng tiến bộ.',
    },
  ];
}

function makeListenAndChoose(): GameQuestion[] {
  return ENGLISH_VOCABULARY.slice(0, 6).map((item, idx) => {
    const distractors = ENGLISH_VOCABULARY.filter((v) => v.id !== item.id).slice(idx + 2, idx + 5);
    const opts = [item.vi, ...distractors.map((d) => d.vi)].sort();
    return {
      promptVi: `Bấm loa để nghe từ tiếng Anh và chọn nghĩa đúng! (Gợi ý biểu tượng: ${item.iconSymbol})`,
      promptEn: `Listen to the English word and choose its Vietnamese meaning!`,
      options: opts,
      answer: item.vi,
      hintVi: `Từ tiếng Anh bắt đầu bằng chữ "${item.en[0]}".`,
      listenEn: item.en,
    };
  });
}

function makeMagicBox(): GameQuestion[] {
  return [
    {
      promptVi: 'Hộp bí mật chứa một số: Lấy số đó nhân 6 được 48. Số trong hộp là:',
      promptEn: 'Magic Box: A secret number × 6 = 48. What is inside the box?',
      options: ['6', '7', '8', '9'],
      answer: '8',
      hintVi: '48 : 6 = 8.',
    },
    {
      promptVi: 'Hộp bí mật chứa phép tính: (25 + 15) × 3 = ?',
      promptEn: 'Magic Box: Evaluate (25 + 15) × 3:',
      options: ['90', '100', '120', '150'],
      answer: '120',
      hintVi: 'Trong ngoặc trước: 25 + 15 = 40; 40 × 3 = 120.',
    },
    {
      promptVi: 'Hộp bí mật Tiếng Việt: Từ tiếng Anh "Library" có nghĩa là gì?',
      promptEn: 'Magic Box: What does "Library" mean in Vietnamese?',
      options: ['Thư viện', 'Sân chơi', 'Nhà bếp', 'Bệnh viện'],
      answer: 'Thư viện',
      hintVi: 'Nơi có rất nhiều sách truyện trong trường học.',
    },
    {
      promptVi: 'Hộp bí mật: Một đàn gà có 36 con, đã bán đi 1/3 số gà. Số gà đã bán là:',
      promptEn: 'Magic Box: 1/3 of 36 chickens were sold. How many were sold?',
      options: ['9', '12', '18', '24'],
      answer: '12',
      hintVi: '36 : 3 = 12 con.',
    },
  ];
}

function makeMixedQuiz(): GameQuestion[] {
  return [
    {
      promptVi: '[Toán] Giá trị của biểu thức 100 − 12 × 5 là:',
      promptEn: '[Math] Evaluate 100 − 12 × 5:',
      options: ['40', '440', '60', '50'],
      answer: '40',
      hintVi: 'Tính 12 × 5 = 60 trước, rồi 100 − 60 = 40.',
    },
    {
      promptVi: '[Tiếng Việt] Từ nào đồng nghĩa với "chăm chỉ"?',
      promptEn: '[Vietnamese] Which word means "hard-working"?',
      options: ['siêng năng', 'lười biếng', 'ồn ào', 'vội vàng'],
      answer: 'siêng năng',
      hintVi: 'Học sinh siêng năng, chăm chỉ.',
    },
    {
      promptVi: '[Tiếng Anh] "Raise your hand" nghĩa là gì?',
      promptEn: '[English] What does "Raise your hand" mean?',
      options: ['Giơ tay phát biểu', 'Mở sách ra', 'Ngồi xuống', 'Đóng cửa lại'],
      answer: 'Giơ tay phát biểu',
      hintVi: 'Hand là bàn tay.',
    },
    {
      promptVi: '[Toán] 205 × 4 = ?',
      promptEn: '[Math] Calculate 205 × 4:',
      options: ['810', '820', '805', '840'],
      answer: '820',
      hintVi: '4 × 5 = 20 viết 0 nhớ 2; 4 × 0 + 2 = 2; 4 × 2 = 8.',
    },
    {
      promptVi: '[Tiếng Việt] Tên riêng của cô giáo phụ trách lớp mình được viết hoa như thế nào?',
      promptEn: '[Vietnamese] How do we capitalize our teacher’s full name?',
      options: ['Tán Thị Diệp', 'tán thị diệp', 'Tán thị diệp', 'tán Thị Diệp'],
      answer: 'Tán Thị Diệp',
      hintVi: 'Viết hoa chữ cái đầu của mỗi tiếng tạo thành tên riêng người.',
    },
  ];
}

const ALL_12_GAMES: GameDefinition[] = [
  { id: 'quick-math', titleEn: 'QUICK MATH', titleVi: 'Tính nhanh siêu tốc', subject: 'math', descVi: 'Cộng trừ nhẩm nhanh trong phạm vi 1 000.', durationSec: 90, buildRound: makeQuickMath },
  { id: 'multiplication-race', titleEn: 'MULTIPLICATION RACE', titleVi: 'Đường đua bảng nhân', subject: 'math', descVi: 'Chinh phục bảng nhân 6, 7, 8, 9 cực nhanh.', durationSec: 90, buildRound: makeMultiplicationRace },
  { id: 'division-challenge', titleEn: 'DIVISION CHALLENGE', titleVi: 'Thử thách phép chia', subject: 'math', descVi: 'Luyện phản xạ bảng chia 6–9 chính xác.', durationSec: 90, buildRound: makeDivisionChallenge },
  { id: 'number-hunter', titleEn: 'NUMBER HUNTER', titleVi: 'Thợ săn con số', subject: 'math', descVi: 'So sánh số, giá trị chữ số, một phần mấy.', durationSec: 120, buildRound: makeNumberHunter },
  { id: 'shape-detective', titleEn: 'SHAPE DETECTIVE', titleVi: 'Thám tử hình học', subject: 'math', descVi: 'Bán kính, đường kính, góc vuông, trung điểm, khối.', durationSec: 120, buildRound: makeShapeDetective },
  { id: 'measurement-master', titleEn: 'MEASUREMENT MASTER', titleVi: 'Bậc thầy đo lường', subject: 'math', descVi: 'Đổi và tính toán với mm, g, ml, °C.', durationSec: 120, buildRound: makeMeasurementMaster },
  { id: 'word-hunter', titleEn: 'WORD HUNTER', titleVi: 'Săn tìm từ ngữ', subject: 'vietnamese', descVi: 'Từ chỉ sự vật, hoạt động, đặc điểm & chính tả.', durationSec: 120, buildRound: makeWordHunter },
  { id: 'sentence-builder', titleEn: 'SENTENCE BUILDER', titleVi: 'Kiến trúc sư câu văn', subject: 'vietnamese', descVi: 'Dấu câu chuẩn, sắp xếp câu và biện pháp so sánh.', durationSec: 120, buildRound: makeSentenceBuilder },
  { id: 'reading-challenge', titleEn: 'READING CHALLENGE', titleVi: 'Thử thách đọc hiểu', subject: 'vietnamese', descVi: 'Đọc nhanh hiểu sâu ý nghĩa đoạn văn lớp 3.', durationSec: 150, buildRound: makeReadingChallenge },
  { id: 'listen-and-choose', titleEn: 'LISTEN AND CHOOSE', titleVi: 'Nghe tiếng Anh chọn nghĩa', subject: 'mixed', descVi: 'Nghe phát âm tiếng Anh chuẩn và chọn nghĩa đúng.', durationSec: 120, buildRound: makeListenAndChoose },
  { id: 'magic-box', titleEn: 'MAGIC BOX', titleVi: 'Chiếc hộp bí mật', subject: 'mixed', descVi: 'Giải mã ẩn số Toán học & Tiếng Việt thú vị.', durationSec: 120, buildRound: makeMagicBox },
  { id: 'math-vn-quiz', titleEn: 'MATH & VIETNAMESE QUIZ', titleVi: 'Đấu trường tổng hợp', subject: 'mixed', descVi: 'Kết hợp Toán 3, Tiếng Việt 3 và Tiếng Anh A1.', durationSec: 150, buildRound: makeMixedQuiz },
];

export const LearningGames: React.FC<LearningGamesProps> = ({
  progress,
  onGameStart,
  onGameComplete,
}) => {
  const [activeGame, setActiveGame] = useState<GameDefinition | null>(null);
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!activeGame || finished) return;
    if (timeLeft <= 0) {
      setFinished(true);
      onGameComplete(activeGame.id, activeGame.titleEn, score, score * 2);
      return;
    }
    const timer = window.setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [activeGame, finished, timeLeft, score, onGameComplete]);

  const startGame = (game: GameDefinition) => {
    const round = game.buildRound();
    setActiveGame(game);
    setQuestions(round);
    setQIdx(0);
    setScore(0);
    setTimeLeft(game.durationSec);
    setPicked(null);
    setShowHint(false);
    setFinished(false);
    onGameStart(game.id, game.titleEn);
    if (round[0]?.listenEn) {
      speakText(round[0].listenEn, 'en-US');
    }
  };

  if (activeGame) {
    const current = questions[qIdx];

    const handlePick = (opt: string) => {
      if (picked) return;
      setPicked(opt);
      const ok = opt === current.answer;
      if (ok) {
        playSuccessSound();
        setScore((s) => s + 1);
      } else {
        playErrorSound();
      }
    };

    const handleNext = () => {
      if (qIdx + 1 >= questions.length) {
        setFinished(true);
        playCelebrateSound();
        onGameComplete(activeGame.id, activeGame.titleEn, score, Math.max(2, score * 2));
      } else {
        const nextIdx = qIdx + 1;
        setQIdx(nextIdx);
        setPicked(null);
        setShowHint(false);
        if (questions[nextIdx]?.listenEn) {
          speakText(questions[nextIdx].listenEn!, 'en-US');
        }
      }
    };

    return (
      <div className="max-w-3xl mx-auto space-y-6 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại 12 trò chơi</span>
          </button>

          <div className="flex items-center gap-4 text-sm font-bold font-mono-num">
            <span className="inline-flex items-center gap-1.5 text-sky-700">
              <Timer className="h-4 w-4" />
              {timeLeft}s
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-600">
              <Trophy className="h-4 w-4" />
              {score}/{questions.length}
            </span>
          </div>
        </div>

        {finished ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center space-y-4 shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
              <Trophy className="h-9 w-9" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Well done! Hoàn thành {activeGame.titleEn}!
            </h2>
            <p className="text-base text-slate-700 font-mono-num">
              Kết quả của em: <b className="text-emerald-700">{score} / {questions.length}</b> câu đúng · Thưởng <b className="text-amber-600">+{Math.max(2, score * 2)} ★</b>
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => startGame(activeGame)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-700 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Chơi lại · Play Again</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveGame(null)}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Chọn trò chơi khác
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-sky-200 bg-white p-6 sm:p-8 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  {activeGame.titleEn} · {activeGame.titleVi}
                </div>
                <div className="text-xs text-slate-500 font-mono-num">
                  Câu {qIdx + 1} / {questions.length}
                </div>
              </div>
              <button
                type="button"
                onClick={() => speakText(current.listenEn || current.promptEn, 'en-US')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100 cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                <span>{current.listenEn ? 'Nghe từ tiếng Anh' : 'Listen EN'}</span>
              </button>
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-slate-900 leading-snug">{current.promptVi}</h2>
              <p className="mt-1 text-sm italic text-sky-700">{current.promptEn}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {current.options.map((opt, idx) => {
                const isSelected = picked === opt;
                const isRight = opt === current.answer;
                let cls = 'border-slate-200 bg-slate-50 hover:border-sky-400 hover:bg-sky-50 text-slate-900';
                if (picked) {
                  if (isRight) cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  else if (isSelected) cls = 'border-rose-400 bg-rose-50 text-rose-900';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handlePick(opt)}
                    className={`rounded-xl border p-4 text-left text-base font-bold transition cursor-pointer ${cls}`}
                  >
                    <span className="font-mono-num text-slate-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" />
                <span>{showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}</span>
              </button>

              {picked && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{qIdx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo →'}</span>
                </button>
              )}
            </div>

            {showHint && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
                Gợi ý: {current.hintVi}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Vừa học vừa chơi · 12 Playable Bilingual Games
        </div>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Thế giới 12 trò chơi học tập
        </h1>
        <p className="text-sm italic text-sky-700">
          Choose any of the 12 Math, Vietnamese & English games to practice and earn stars!
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ALL_12_GAMES.map((game, idx) => {
          const stats = progress.completedGames[game.id];
          return (
            <div
              key={game.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-400 hover:shadow-sm transition"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 font-mono-num">
                  <span className="text-sky-700">GAME #{idx + 1}</span>
                  <span>{game.subject === 'math' ? 'Toán 3' : game.subject === 'vietnamese' ? 'Tiếng Việt 3' : 'Song ngữ'}</span>
                </div>
                <h3 className="mt-2 text-lg font-extrabold text-slate-900">{game.titleEn}</h3>
                <div className="text-sm font-semibold text-amber-700">{game.titleVi}</div>
                <p className="mt-2 text-sm text-slate-600">{game.descVi}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs text-slate-500 font-mono-num">
                  {stats ? `Đã chơi: ${stats.plays} · Cao nhất: ${stats.bestScore}` : 'Chưa chơi'}
                </div>
                <button
                  type="button"
                  onClick={() => startGame(game)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Chơi ngay</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
