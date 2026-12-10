export type LanguagePreference = 'vi' | 'en';

export type AppSection =
  | 'home'
  | 'math'
  | 'vietnamese'
  | 'english'
  | 'practice'
  | 'exams'
  | 'games'
  | 'daily'
  | 'achievements'
  | 'teacher'
  | 'parent';

export type ExamLevel = 1 | 2 | 3;

export type QuestionKind =
  | 'mcq'
  | 'fill'
  | 'true-false'
  | 'match'
  | 'order';

export interface BilingualQuestion {
  id: string;
  kind: QuestionKind;
  instructionVi: string;
  instructionEn: string;
  questionVi: string;
  questionEn: string;
  /** Highlighted key English words inside questionEn */
  highlightWords?: string[];
  /** Optional visual helper tag (e.g. 'clock:08:30', 'scale:3kg', 'triangles:3', 'numberline:48') */
  visualType?:
    | 'numberline'
    | 'blocks'
    | 'scale'
    | 'jug'
    | 'shapes'
    | 'clock'
    | 'calendar'
    | 'regrouping';
  visualData?: Record<string, string | number>;
  /** For mcq & true-false */
  options?: { labelVi: string; labelEn?: string }[];
  correctIndex?: number;
  /** For fill-in-the-blank */
  correctAnswerText?: string;
  acceptableAnswers?: string[];
  /** For match questions */
  matchPairs?: { left: string; right: string }[];
  /** For ordering questions */
  orderItems?: string[];
  correctOrder?: string[];
  /** MATHY hint (does NOT reveal the answer immediately) */
  hintVi: string;
  hintEn: string;
  /** Step-by-step explanation shown after answering */
  explanationVi: string;
  explanationEn: string;
  topicTag?: string;
}

export interface VocabItem {
  id: string;
  en: string;
  vi: string;
  category: string;
  group: 'classroom' | 'math' | 'vietnamese' | 'sentences';
  exampleEn: string;
  exampleVi: string;
  symbol: string;
}

export interface MathLesson {
  id: string;
  number: number;
  topicId: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  conceptSteps: {
    titleVi: string;
    titleEn: string;
    bodyVi: string;
    bodyEn: string;
  }[];
  interactiveLab:
    | 'number-line'
    | 'ten-frame'
    | 'balance-scale'
    | 'litre-jug'
    | 'regrouping-board'
    | 'shape-builder'
    | 'clock-calendar';
  vocabWords: { en: string; vi: string }[];
  questions: BilingualQuestion[];
}

export interface MathTopic {
  id: string;
  number: number;
  titleVi: string;
  titleEn: string;
  accentColor: 'sky' | 'amber' | 'emerald' | 'orange';
  vocab: string[];
  lessons: MathLesson[];
}

export interface VietnameseLesson {
  id: string;
  week: number;
  topicId: string;
  titleVi: string;
  titleEn: string;
  /** Authentic textbook theme & Grade 2 reading sentences (in Vietnamese) */
  readingTitle: string;
  readingSourceNote: string;
  readingSentences: string[];
  /** Reading comprehension questions (strictly bilingual) */
  readingQuestions: BilingualQuestion[];
  /** Writing activity */
  writing: {
    capitalLetter: string;
    capitalGuideVi: string;
    capitalGuideEn: string;
    dictationPromptVi: string;
    dictationPromptEn: string;
    dictationTextVi: string;
    writingTaskVi: string;
    writingTaskEn: string;
    spellingQuestion: BilingualQuestion;
  };
  /** Language Practice (Luyện từ và câu) */
  practiceQuestions: BilingualQuestion[];
  /** Speaking & Listening */
  speaking: {
    sceneDescriptionVi: string;
    sceneDescriptionEn: string;
    promptVi: string;
    promptEn: string;
    guidingQuestions: { vi: string; en: string }[];
  };
  /** Extensive Reading (clearly labeled as extended material) */
  extensiveReading: {
    titleVi: string;
    genreVi: string;
    excerptVi: string;
    questionVi: string;
    questionEn: string;
  };
}

export interface VietnameseTopic {
  id: string;
  number: number;
  weeksLabel: string;
  titleVi: string;
  titleEn: string;
  accentColor: 'orange' | 'sky' | 'emerald' | 'amber';
  lessons: VietnameseLesson[];
}

export interface StudentProgress {
  displayName: string;
  stars: number;
  correctAnswers: number;
  totalAnswered: number;
  gamesPlayed: number;
  completedMathLessons: string[];
  completedViLessons: string[];
  learnedVocabIds: string[];
  dailyCompletedDates: string[];
  weakTopics: string[];
}

export interface ReadingLogEntry {
  id: string;
  bookTitle: string;
  favoriteDetail: string;
  lessonId: string;
  createdAt: string;
}

export interface ParentConfirmationEntry {
  id: string;
  taskTitle: string;
  parentNote: string;
  confirmedDate: string;
  createdAt: string;
}

export interface CustomTeacherLesson {
  id: string;
  subject: 'math' | 'vietnamese';
  topicName: string;
  titleVi: string;
  titleEn: string;
  difficulty: 'basic' | 'standard' | 'challenge';
  questionVi: string;
  questionEn: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
  explanationEn: string;
  createdAt: string;
}

export interface CustomTeacherAssignment {
  id: string;
  titleVi: string;
  titleEn: string;
  subject: 'math' | 'vietnamese' | 'bilingual';
  targetGroup: string;
  difficulty: 'basic' | 'standard' | 'challenge';
  dueDate: string;
  status: 'active' | 'completed';
  createdAt: string;
}

export interface ExamQuestion extends BilingualQuestion {
  level: ExamLevel;
  strandId: string;
  strandVi: string;
  strandEn: string;
  points?: number;
}

export interface ExamPaper {
  id: string;
  subject: 'math' | 'reading' | 'combined';
  category: 'midterm' | 'final' | 'mock' | 'combined';
  titleVi: string;
  titleEn: string;
  subtitleVi: string;
  subtitleEn: string;
  durationMin: number;
  passageTitle?: string;
  passageSource?: string;
  passageSentences?: string[];
  questions: ExamQuestion[];
}

export interface WritingExamPaper {
  id: string;
  category: 'midterm' | 'final' | 'mock';
  titleVi: string;
  titleEn: string;
  durationMin: number;
  dictationTitleVi: string;
  dictationTextVi: string;
  spellingQuestions: ExamQuestion[];
  compositionPromptVi: string;
  compositionPromptEn: string;
  guidingHints: { vi: string; en: string }[];
  sampleChecklistVi: string[];
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitleVi: string;
  examTitleEn: string;
  subject: 'math' | 'reading' | 'writing' | 'combined';
  category: 'topic' | 'midterm' | 'final' | 'mock' | 'combined';
  score10: number;
  correctCount: number;
  totalCount: number;
  durationSec: number;
  ratingVi: string;
  createdAt: string;
}

export type AnalyticsEventName =
  | 'page_view'
  | 'session_start'
  | 'login'
  | 'lesson_view'
  | 'exercise_start'
  | 'exercise_complete'
  | 'exam_start'
  | 'exam_submit'
  | 'game_start'
  | 'game_complete'
  | 'vocabulary_listen'
  | 'audio_play'
  | 'parent_activity'
  | 'task_complete';

export type AnalyticsRole = 'student' | 'parent' | 'teacher' | 'guest';
export type DeviceType = 'desktop' | 'mobile' | 'tablet';
export type AnalyticsSubject = 'math' | 'vietnamese' | 'english' | 'exam' | 'games' | 'general';

export interface AnalyticsEventRecord {
  id: string;
  eventName: AnalyticsEventName;
  visitorId: string;
  sessionId: string;
  role: AnalyticsRole;
  section: string;
  subject: AnalyticsSubject;
  targetId: string;
  targetLabel: string;
  deviceType: DeviceType;
  browser: string;
  screenBucket: string;
  durationSec: number;
  isCorrect: boolean;
  isRetry: boolean;
  score10: number;
  createdAt: string;
  isDemo?: boolean;
}

export interface AnalyticsPresenceRecord {
  sessionId: string;
  visitorId: string;
  role: AnalyticsRole;
  section: string;
  activityLabel: string;
  deviceType: DeviceType;
  updatedAt: string;
  isDemo?: boolean;
}

export const TEACHER_FULL_NAME = 'Đinh Thị Thuỳ Trang' as const;

export interface TeacherProfile {
  fullName: typeof TEACHER_FULL_NAME;
  roleTitleVi: string;
  roleTitleEn: string;
  taglineVi: string;
  taglineEn: string;
  bioVi: string;
  bioEn: string;
  classroomName: string;
  schoolName: string;
  academicYear: string;
  classNoticeVi: string;
  avatarUrl: string;
  updatedAt?: string;
}

export const GENERATED_IMAGES = {
  mathy: '/src/assets/images/mathy_robot_guide_1796780432875.jpg',
  hero: '/src/assets/images/hero_learning_world_1796780433573.jpg',
  mathBanner: '/src/assets/images/math_adventure_banner_1796780432447.jpg',
  viBanner: '/src/assets/images/vietnamese_adventure_banner_1796780434675.jpg',
  englishGamesBanner: '/src/assets/images/english_games_banner_1796780435482.jpg',
  teacherAvatar: '/src/assets/images/teacher_avatar_portrait_1796934980376.jpg',
} as const;
