export type LearningMode =
  | 'math'
  | 'vietnamese'
  | 'english'
  | 'games'
  | 'challenge'
  | 'report';

export type ChallengeLevel = 'recognize' | 'connect' | 'apply';

export type StudentGrade = 2 | 3;

export type RoboVoiceName = 'Zephyr' | 'Kore' | 'Puck';

export type VoiceAccent = 'standard' | 'central';

export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export type TextbookSeries = 'knttvcs' | 'gdpt2018';

export type RoboEmotionState =
  | 'idle'
  | 'speaking'
  | 'listening'
  | 'thinking'
  | 'happy'
  | 'encouraging'
  | 'celebrating';

export type SessionPhase =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'paused'
  | 'ended'
  | 'error';

export interface TranscriptEntry {
  id: string;
  speaker: 'student' | 'robo';
  text: string;
  timestamp: string;
  isFinal: boolean;
  mode: LearningMode;
  imageUrl?: string;
}

export interface TeacherMaterial {
  id: string;
  title: string;
  subject: 'math' | 'vietnamese' | 'english' | 'general';
  content: string;
  addedAt: string;
}

export interface LearningReportData {
  summary: string;
  strengths: string[];
  areasToPractice: string[];
  nextTip: string;
  englishPraise: string;
  practicedModes: LearningMode[];
  turnCount: number;
  generatedAt: string;
}

export interface LearningGameItem {
  id: string;
  name: string;
  subtitle: string;
  prompt: string;
}

export interface ChallengeTierConfig {
  id: ChallengeLevel;
  label: string;
  englishLabel: string;
  description: string;
  starterPrompt: (grade: StudentGrade) => string;
}

export const CHALLENGE_LEVELS: ChallengeTierConfig[] = [
  {
    id: 'recognize',
    label: 'Mức 1: Nhận biết',
    englishLabel: 'Recognize',
    description: 'Nhớ kiến thức cơ bản, nhận diện số, hình, từ loại và mẫu câu quen thuộc.',
    starterPrompt: (grade) =>
      `Susan ơi, bắt đầu Thử thách thông minh mức Nhận biết lớp ${grade} cho con nhé!`,
  },
  {
    id: 'connect',
    label: 'Mức 2: Kết nối',
    englishLabel: 'Connect',
    description: 'So sánh, liên hệ Toán – Tiếng Việt, tìm quy luật và ghép ý thông minh.',
    starterPrompt: (grade) =>
      `Susan ơi, cho con làm Thử thách thông minh mức Kết nối lớp ${grade} nhé!`,
  },
  {
    id: 'apply',
    label: 'Mức 3: Vận dụng',
    englishLabel: 'Apply',
    description: 'Giải quyết tình huống thực tế, tìm nhiều cách giải và diễn đạt sáng tạo.',
    starterPrompt: (grade) =>
      `Susan ơi, thử tài con với Thử thách thông minh mức Vận dụng lớp ${grade} nhé!`,
  },
];

export const LEARNING_GAMES: LearningGameItem[] = [
  {
    id: 'rung-chuong-vang',
    name: 'Rung chuông vàng',
    subtitle: 'Trả lời nhanh câu hỏi Toán & Tiếng Việt song ngữ',
    prompt: 'Susan ơi, cho con chơi trò chơi Rung chuông vàng nhé!',
  },
  {
    id: 'ai-nhanh-hon',
    name: 'Ai nhanh hơn?',
    subtitle: 'Tính nhẩm và phản xạ từ vựng thật nhanh',
    prompt: 'Susan ơi, mình cùng chơi trò Ai nhanh hơn nhé!',
  },
  {
    id: 'o-cua-bi-mat',
    name: 'Ô cửa bí mật',
    subtitle: 'Mở từng ô cửa khám phá câu đố thú vị',
    prompt: 'Susan ơi, tổ chức trò chơi Ô cửa bí mật cho con nhé!',
  },
  {
    id: 'giai-cuu-robot',
    name: 'Giải cứu bạn Robot',
    subtitle: 'Giải câu đố để mở khóa giải cứu bạn nhỏ',
    prompt: 'Susan ơi, con muốn chơi trò Giải cứu bạn Robot!',
  },
  {
    id: 'nha-tham-hiem-toan-hoc',
    name: 'Nhà thám hiểm Toán học',
    subtitle: 'Vượt thử thách số học và hình học kỳ thú',
    prompt: 'Susan ơi, cho con tham gia trò Nhà thám hiểm Toán học nhé!',
  },
  {
    id: 'sieu-tri-nho-tu-vung',
    name: 'Siêu trí nhớ từ vựng',
    subtitle: 'Ghi nhớ từ vựng Anh – Việt thật vui',
    prompt: 'Susan ơi, mình chơi trò Siêu trí nhớ từ vựng song ngữ nhé!',
  },
  {
    id: 'phong-vien-nhi',
    name: 'Phóng viên nhí',
    subtitle: 'Tập đặt câu hỏi và trả lời tự tin bằng Việt – Anh',
    prompt: 'Susan ơi, cho con đóng vai Phóng viên nhí nhé!',
  },
  {
    id: 'vuot-chuong-ngai-vat',
    name: 'Vượt chướng ngại vật',
    subtitle: 'Vượt từng thử thách nhỏ để nhận huy hiệu',
    prompt: 'Susan ơi, mình chơi trò Vượt chướng ngại vật nhé!',
  },
  {
    id: 'thu-thach-5-cau-hoi',
    name: 'Thử thách 5 câu hỏi',
    subtitle: 'Chinh phục 5 câu hỏi thú vị nhận điểm thưởng',
    prompt: 'Susan ơi, bắt đầu Thử thách 5 câu hỏi cho con nhé!',
  },
];

export interface ModeConfig {
  id: LearningMode;
  englishName: string;
  vietnameseName: string;
  shortLabel: string;
  tagline: string;
  description: string;
  starters: Record<StudentGrade, string[]>;
}

export const LEARNING_MODES: Record<LearningMode, ModeConfig> = {
  math: {
    id: 'math',
    englishName: 'Math Master',
    vietnameseName: 'Siêu nhân Toán học',
    shortLabel: 'Math Master',
    tagline: 'Siêu nhân Toán học · Luyện tính toán và tư duy logic',
    description:
      'Luyện số trong phạm vi 1000, bảng cộng trừ, nhân chia, hình học, đo lường và toán thực tế chuẩn GDPT 2018.',
    starters: {
      2: [
        'Susan ơi, mình cùng tính 25 cộng 13 từng bước nhé!',
        'Dạy con nhận biết đường gấp khúc, hình tam giác và khối trụ, khối cầu nhé Susan!',
        'Đố con một bài toán thực tế về mua bán, tính tiền lớp 2 đi Susan!',
      ],
      3: [
        'Susan ơi, giúp con giải toán có lời văn lớp 3 từng bước kèm tiếng Anh tự nhiên nhé!',
        'Đố con một bài tính nhanh phép nhân và chia lớp 3 đi Susan!',
        'Hướng dẫn con giải bài toán thực tế về thời gian và tiền Việt Nam nhé Susan!',
      ],
    },
  },
  vietnamese: {
    id: 'vietnamese',
    englishName: 'Vietnamese Star',
    vietnameseName: 'Ngôi sao Tiếng Việt',
    shortLabel: 'Vietnamese Star',
    tagline: 'Ngôi sao Tiếng Việt · Đọc hiểu, từ ngữ, câu và đoạn văn',
    description:
      'Luyện đọc lưu loát, đọc hiểu, chính tả, từ chỉ sự vật – hoạt động – đặc điểm, câu và viết đoạn văn ngắn.',
    starters: {
      2: [
        'Susan ơi, giúp con tìm từ chỉ hoạt động và tập nói câu tiếng Anh tương ứng nhé!',
        'Gợi ý từng bước để con viết đoạn văn 3–5 câu kể về người bạn thân nhé!',
        'Đố con một đoạn đọc hiểu ngắn lớp 2 rồi hỏi con trả lời bằng câu đầy đủ nhé!',
      ],
      3: [
        'Susan ơi, giúp con luyện dùng dấu chấm, dấu phẩy và dấu chấm than nhé!',
        'Gợi ý từng ý để con viết đoạn văn kể về một ngày đi học vui nhé!',
        'Cùng con tìm từ chỉ đặc điểm kèm câu giao tiếp tiếng Anh tương ứng đi Susan!',
      ],
    },
  },
  english: {
    id: 'english',
    englishName: 'English Speaking',
    vietnameseName: 'Giao tiếp tiếng Anh',
    shortLabel: 'English Speaking',
    tagline: 'Giao tiếp tiếng Anh · Nghe, nói và mẫu câu lớp học',
    description:
      'Luyện nghe, nói phát âm chậm rõ chuẩn tiếng Anh, có khoảng dừng để con nhắc lại và giải thích tiếng Việt rõ ràng.',
    starters: {
      2: [
        'Hello Susan! Dạy con vài câu giao tiếp tiếng Anh trong lớp học nhé!',
        'Susan ơi, cùng con tập đếm số và nói tên đồ vật bằng tiếng Anh nhé!',
        'Mình cùng luyện nói câu tiếng Anh về các hoạt động hằng ngày đi Susan!',
      ],
      3: [
        'Hello Susan! Can we practice talking about school and daily activities?',
        'Dạy con 3 mẫu câu hỏi đáp tiếng Anh dễ nhớ kèm dịch tiếng Việt nhé!',
        'Cùng con luyện phát âm chậm và rõ các từ vựng chủ đề gia đình nhé Susan!',
      ],
    },
  },
  games: {
    id: 'games',
    englishName: 'Learning Games',
    vietnameseName: 'Trò chơi học tập',
    shortLabel: 'Learning Games',
    tagline: 'Trò chơi học tập · Học Toán & Tiếng Việt song ngữ qua trò chơi',
    description:
      'Tổ chức 9 trò chơi Toán và Tiếng Việt song ngữ vui nhộn với luật chơi ngắn gọn, điểm thưởng và huy hiệu.',
    starters: {
      2: [
        'Susan ơi, cho con chơi trò Rung chuông vàng lớp 2 nhé!',
        'Susan ơi, mình cùng chơi trò Ô cửa bí mật nhé!',
        'Susan ơi, bắt đầu Thử thách 5 câu hỏi cho con nhé!',
      ],
      3: [
        'Susan ơi, cho con chơi trò Rung chuông vàng lớp 3 nhé!',
        'Susan ơi, mình cùng chơi trò Nhà thám hiểm Toán học nhé!',
        'Susan ơi, bắt đầu Thử thách 5 câu hỏi cho con nhé!',
      ],
    },
  },
  challenge: {
    id: 'challenge',
    englishName: 'Smart Challenge',
    vietnameseName: 'Thử thách thông minh',
    shortLabel: 'Smart Challenge',
    tagline: 'Thử thách thông minh · Phân hóa 3 mức Nhận biết – Kết nối – Vận dụng',
    description:
      'Chinh phục câu hỏi phân hóa theo 3 mức độ năng lực từ cơ bản đến vận dụng thực tế cùng gợi mở từng bước.',
    starters: {
      2: [
        'Susan ơi, bắt đầu Thử thách thông minh mức Nhận biết lớp 2 cho con nhé!',
        'Susan ơi, cho con thử sức với câu hỏi mức Kết nối lớp 2 nhé!',
        'Susan ơi, đố con một tình huống thực tế mức Vận dụng lớp 2 đi!',
      ],
      3: [
        'Susan ơi, bắt đầu Thử thách thông minh mức Nhận biết lớp 3 cho con nhé!',
        'Susan ơi, cho con thử sức với câu hỏi mức Kết nối lớp 3 nhé!',
        'Susan ơi, đố con một tình huống thực tế mức Vận dụng lớp 3 đi!',
      ],
    },
  },
  report: {
    id: 'report',
    englishName: 'My Learning Report',
    vietnameseName: 'Báo cáo học tập',
    shortLabel: 'Learning Report',
    tagline: 'Báo cáo học tập · Nhận xét điểm mạnh và nội dung cần luyện thêm',
    description:
      'Tổng hợp nhận xét từ buổi học hôm nay, chỉ ra điều con đã làm tốt, nội dung cần cố gắng và lời khuyên tiến bộ.',
    starters: {
      2: [
        'Susan ơi, nhận xét giúp con xem hôm nay con đã làm tốt điều gì và cần luyện thêm gì nhé!',
        'Susan ơi, cho con một bài kiểm tra nhanh 2 câu để đánh giá xem con học chắc chưa nhé!',
      ],
      3: [
        'Susan ơi, nhận xét giúp con xem hôm nay con đã làm tốt điều gì và cần luyện thêm gì nhé!',
        'Susan ơi, cho con một bài kiểm tra nhanh 2 câu để đánh giá xem con học chắc chưa nhé!',
      ],
    },
  },
};

export const MODE_ORDER: LearningMode[] = [
  'math',
  'vietnamese',
  'english',
  'games',
  'challenge',
  'report',
];

export const VOICE_OPTIONS: { id: RoboVoiceName; label: string; hint: string }[] = [
  { id: 'Zephyr', label: 'Nữ trong trẻo', hint: 'Giọng cô giáo ấm áp, rõ ràng' },
  { id: 'Kore', label: 'Nữ dịu dàng', hint: 'Nhẹ nhàng, chậm rãi dễ nghe' },
  { id: 'Puck', label: 'Vui nhộn', hint: 'Sôi nổi, đáng yêu' },
];

export const VOICE_ACCENT_OPTIONS: { id: VoiceAccent; label: string }[] = [
  { id: 'standard', label: 'Phổ thông' },
  { id: 'central', label: 'Miền Trung dịu nhẹ' },
];

export const SPEECH_SPEED_OPTIONS: {
  id: SpeechSpeed;
  label: string;
  rate: number;
}[] = [
  { id: 'slow', label: 'Chậm (0.85x)', rate: 0.85 },
  { id: 'normal', label: 'Vừa (1.0x)', rate: 1.0 },
  { id: 'fast', label: 'Nhanh (1.15x)', rate: 1.15 },
];
