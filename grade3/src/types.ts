export type UserRole = 'student' | 'parent' | 'teacher' | 'admin' | 'guest';

export type AppSection =
  | 'home'
  | 'math'
  | 'vietnamese'
  | 'english'
  | 'games'
  | 'exams'
  | 'daily'
  | 'achievements'
  | 'teacher'
  | 'parent'
  | 'analytics';

export interface BilingualText {
  vi: string;
  en: string;
}

export type QuestionType =
  | 'mcq'
  | 'fill-number'
  | 'fill-word'
  | 'true-false'
  | 'order'
  | 'dictation'
  | 'essay';

export type CognitiveLevel = 'recognition' | 'comprehension' | 'application';

export interface BilingualQuestion {
  id: string;
  subject: 'math' | 'vietnamese' | 'english';
  topicId?: string;
  lessonId?: string;
  type: QuestionType;
  level?: CognitiveLevel;
  points?: number;
  promptVi: string;
  promptEn: string;
  passageVi?: string;
  options?: { id: string; vi: string; en?: string }[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  hintVi: string;
  hintEn: string;
  explanationVi: string;
  explanationEn: string;
  dictationTextVi?: string;
  orderTokens?: string[];
  isExtended?: boolean;
}

export type MathVisualModelType =
  | 'place-value'
  | 'multiplication-grid'
  | 'geometry-canvas'
  | 'measurement-lab'
  | 'expression-stepper'
  | 'fraction-parts';

export interface MathLesson {
  id: string;
  number: number;
  topicId: string;
  titleVi: string;
  titleEn: string;
  objectivesVi: string[];
  objectivesEn: string[];
  keyKnowledgeVi: string[];
  keyKnowledgeEn: string[];
  visualModel: MathVisualModelType;
  visualDefaultParam?: number;
  vocabulary: { en: string; vi: string; exampleEn: string }[];
  exampleVi: string;
  exampleEn: string;
  exampleStepsVi: string[];
  exampleStepsEn: string[];
  questions: BilingualQuestion[];
}

export interface MathTopic {
  id: string;
  number: number;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  accentColor: 'sky' | 'amber' | 'emerald' | 'violet' | 'orange' | 'teal' | 'indigo';
  vocabulary: string[];
}

export interface VnLesson {
  id: string;
  number: number;
  week: number;
  topicId: string;
  titleVi: string;
  titleEn: string;
  readingTitleVi: string;
  readingPassageVi: string;
  readingNoteVi: string;
  difficultWords: { word: string; meaningVi: string; enHint: string }[];
  readingQuestions: BilingualQuestion[];
  wordsAndSentencesQuestions: BilingualQuestion[];
  writing: {
    capitalLetter: string;
    capitalGuideVi: string;
    capitalGuideEn: string;
    dictationTitleVi: string;
    dictationTextVi: string;
    spellingExercises: BilingualQuestion[];
    paragraphPromptVi: string;
    paragraphPromptEn: string;
    sampleOutlineVi: string[];
  };
  speakingAndListening: {
    promptVi: string;
    promptEn: string;
    guidingQuestions: BilingualText[];
  };
  extensiveReading: {
    titleVi: string;
    genreVi: string;
    contentVi: string;
    question: BilingualQuestion;
  };
}

export interface VnTopic {
  id: string;
  number: number;
  weeksLabel: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  accentColor: 'orange' | 'sky' | 'rose' | 'emerald';
}

export interface EnglishVocabItem {
  id: string;
  category:
    | 'numbers-math'
    | 'shapes-measurement'
    | 'school-classroom'
    | 'family-friends'
    | 'animals-nature'
    | 'activities-feelings'
    | 'community-experiences';
  en: string;
  vi: string;
  phonetic: string;
  exampleEn: string;
  exampleVi: string;
  iconSymbol: string;
}

export interface ClassroomCommand {
  id: string;
  en: string;
  vi: string;
  exampleEn: string;
  exampleVi: string;
}

export interface ExamPaper {
  id: string;
  code: string;
  titleVi: string;
  titleEn: string;
  subject: 'math' | 'vietnamese-reading' | 'vietnamese-writing';
  category: 'midterm' | 'final' | 'topic' | 'periodic';
  durationMinutes: number;
  totalPoints: number;
  structureNoteVi: string;
  structureNoteEn: string;
  passageTitleVi?: string;
  passageVi?: string;
  questions: BilingualQuestion[];
  createdBy: string;
  isCustom?: boolean;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitleVi: string;
  examTitleEn: string;
  subject: 'math' | 'vietnamese-reading' | 'vietnamese-writing';
  studentName: string;
  studentId: string;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  answers: Record<string, string>;
  autoScore: number;
  maxAutoScore: number;
  manualScore?: number;
  maxManualScore: number;
  totalScore: number;
  maxTotalScore: number;
  correctCount: number;
  totalGradedCount: number;
  weakTopics: string[];
  teacherFeedback?: string;
  gradedBy?: string;
  status: 'auto-graded' | 'pending-review' | 'teacher-graded';
}

export interface TeacherAssignment {
  id: string;
  titleVi: string;
  titleEn: string;
  subject: 'math' | 'vietnamese' | 'english' | 'exam';
  target: 'all-class' | 'group-a' | 'individual';
  targetLabel: string;
  dueDate: string;
  level: CognitiveLevel;
  referenceId?: string;
  noteVi: string;
  createdAt: string;
  createdBy: string;
  parentConfirmed?: boolean;
  studentCompleted?: boolean;
}

export interface StudentProgress {
  studentId: string;
  studentName: string;
  className: string;
  completedMathLessons: string[];
  completedVnLessons: string[];
  learnedVocabIds: string[];
  completedGames: Record<string, { plays: number; bestScore: number }>;
  dailyChallengesDone: string[];
  totalStars: number;
  totalCorrectAnswers: number;
  totalAttemptedAnswers: number;
  writingSubmissions: {
    id: string;
    lessonId: string;
    lessonTitleVi: string;
    text: string;
    submittedAt: string;
    teacherComment?: string;
    score?: number;
  }[];
  parentNotes: {
    id: string;
    date: string;
    text: string;
    confirmed: boolean;
  }[];
}

export type AnalyticsEventType =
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
  | 'audio_play'
  | 'vocabulary_listen'
  | 'parent_activity'
  | 'task_complete';

export interface AnalyticsEvent {
  id: string;
  type: AnalyticsEventType;
  timestamp: string;
  visitorId: string;
  sessionId: string;
  role: UserRole;
  device: 'desktop' | 'tablet' | 'mobile';
  browser: string;
  screenBucket: string;
  section?: AppSection;
  subject?: 'math' | 'vietnamese' | 'english' | 'general';
  itemId?: string;
  itemTitle?: string;
  score?: number;
  isCorrect?: boolean;
  durationSec?: number;
  isDemo?: boolean;
}

export interface ClassAnnouncement {
  id: string;
  date: string;
  titleVi: string;
  contentVi: string;
  author: string;
}
