import {
  AnalyticsEvent,
  AnalyticsEventType,
  AppSection,
  BilingualQuestion,
  ClassAnnouncement,
  ExamAttempt,
  ExamPaper,
  StudentProgress,
  TeacherAssignment,
  UserRole,
} from '../types';
import { TEACHER_IDENTITY } from '../constants/branding';

const KEYS = {
  PROGRESS: 'mva3_progress_v1',
  ATTEMPTS: 'mva3_exam_attempts_v1',
  CUSTOM_EXAMS: 'mva3_custom_exams_v1',
  CUSTOM_QUESTIONS: 'mva3_custom_questions_v1',
  ASSIGNMENTS: 'mva3_assignments_v1',
  ANNOUNCEMENTS: 'mva3_announcements_v1',
  LESSON_NOTES: 'mva3_teacher_lesson_notes_v1',
  EVENTS: 'mva3_analytics_events_v1',
  VISITOR_ID: 'mva3_visitor_id_v1',
  SESSION_ID: 'mva3_session_id_v1',
  ROLE: 'mva3_user_role_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota overflow silently
  }
}

export function getVisitorId(): string {
  let id = localStorage.getItem(KEYS.VISITOR_ID);
  if (!id) {
    id = `vis_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(KEYS.VISITOR_ID, id);
  }
  return id;
}

export function getSessionId(): string {
  let id = sessionStorage.getItem(KEYS.SESSION_ID);
  if (!id) {
    id = `ses_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    sessionStorage.setItem(KEYS.SESSION_ID, id);
  }
  return id;
}

export function detectDevice(): 'desktop' | 'tablet' | 'mobile' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function detectBrowser(): string {
  if (typeof navigator === 'undefined') return 'Unknown';
  const ua = navigator.userAgent;
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Safari')) return 'Safari';
  if (ua.includes('Firefox')) return 'Firefox';
  return 'Other';
}

export function getScreenBucket(): string {
  if (typeof window === 'undefined') return '1440px+';
  const w = window.innerWidth;
  if (w < 640) return '< 640px (Mobile)';
  if (w < 1024) return '640–1023px (Tablet)';
  if (w < 1440) return '1024–1439px (Laptop)';
  return '1440px+ (Desktop)';
}

export const DEFAULT_PROGRESS: StudentProgress = {
  studentId: 'HS3A-01',
  studentName: 'Nguyễn Minh An',
  className: 'Lớp 3A',
  completedMathLessons: [],
  completedVnLessons: [],
  learnedVocabIds: [],
  completedGames: {},
  dailyChallengesDone: [],
  totalStars: 0,
  totalCorrectAnswers: 0,
  totalAttemptedAnswers: 0,
  writingSubmissions: [],
  parentNotes: [
    {
      id: 'pn-1',
      date: new Date().toISOString().slice(0, 10),
      text: 'Con đã luyện đọc bài Ngày gặp lại và ôn bảng nhân 3 cùng mẹ 15 phút buổi tối.',
      confirmed: true,
    },
  ],
};

export const DEFAULT_ASSIGNMENTS: TeacherAssignment[] = [
  {
    id: 'asg-1',
    titleVi: 'Ôn tập Bảng nhân 6, bảng chia 6 và 5 câu hỏi song ngữ',
    titleEn: 'Review Multiplication & Division Table of 6 with 5 bilingual questions',
    subject: 'math',
    target: 'all-class',
    targetLabel: 'Toàn lớp 3A',
    dueDate: '2026-12-18',
    level: 'comprehension',
    referenceId: 'math-9',
    noteVi: 'Các em chú ý bấm nút loa để nghe phát âm tiếng Anh từng câu hỏi nhé! – Cô Tán Thị Diệp',
    createdAt: '2026-12-10',
    createdBy: TEACHER_IDENTITY.fullNameUpper,
    parentConfirmed: false,
    studentCompleted: false,
  },
  {
    id: 'asg-2',
    titleVi: 'Luyện đọc hiểu & viết đoạn văn: Bài 1 – Ngày gặp lại',
    titleEn: 'Reading Comprehension & Writing: Lesson 1 – Reunion Day',
    subject: 'vietnamese',
    target: 'all-class',
    targetLabel: 'Toàn lớp 3A',
    dueDate: '2026-12-19',
    level: 'comprehension',
    referenceId: 'vn-1',
    noteVi: 'Các em viết đoạn văn 4–5 câu kể về kỉ niệm ngày tựu trường của mình.',
    createdAt: '2026-12-10',
    createdBy: TEACHER_IDENTITY.fullNameUpper,
    parentConfirmed: false,
    studentCompleted: false,
  },
  {
    id: 'asg-3',
    titleVi: 'Thi thử Đề Toán cuối học kì I – Đề số 1 (40 phút)',
    titleEn: 'Semester 1 Math Mock Exam – Test 1 (40 minutes)',
    subject: 'exam',
    target: 'all-class',
    targetLabel: 'Toàn lớp 3A',
    dueDate: '2026-12-22',
    level: 'application',
    referenceId: 'exam-math-1',
    noteVi: 'Phụ huynh hỗ trợ nhắc con làm bài nghiêm túc trong 40 phút không xem đáp án trước.',
    createdAt: '2026-12-10',
    createdBy: TEACHER_IDENTITY.fullNameUpper,
    parentConfirmed: false,
    studentCompleted: false,
  },
];

export const DEFAULT_ANNOUNCEMENTS: ClassAnnouncement[] = [
  {
    id: 'ann-1',
    date: '2026-12-10',
    titleVi: 'Chào mừng các em lớp 3A đến với lớp học song ngữ Toán – Tiếng Việt!',
    contentVi:
      'Cô Tán Thị Diệp chúc các em mỗi ngày đều có thêm niềm vui khi khám phá Toán học, Tiếng Việt và làm quen với các câu hỏi tiếng Anh đơn giản. Hãy hoàn thành Thử thách mỗi ngày để tích lũy sao nhé!',
    author: `Cô ${TEACHER_IDENTITY.fullNameTitle}`,
  },
  {
    id: 'ann-2',
    date: '2026-12-10',
    titleVi: 'Kế hoạch ôn tập kiểm tra cuối học kì I',
    contentVi:
      'Tuần này các em vào Phòng luyện đề (Exam Master Grade 3) để luyện Bộ 10 đề Toán HK1, Đề Đọc hiểu (30 phút) và Đề Viết (40 phút). Phụ huynh có thể theo dõi kết quả tại Góc phụ huynh.',
    author: `Cô ${TEACHER_IDENTITY.fullNameTitle}`,
  },
];

export function loadProgress(): StudentProgress {
  return safeRead<StudentProgress>(KEYS.PROGRESS, DEFAULT_PROGRESS);
}

export function saveProgress(progress: StudentProgress): void {
  safeWrite(KEYS.PROGRESS, progress);
}

export function loadExamAttempts(): ExamAttempt[] {
  return safeRead<ExamAttempt[]>(KEYS.ATTEMPTS, []);
}

export function saveExamAttempts(attempts: ExamAttempt[]): void {
  safeWrite(KEYS.ATTEMPTS, attempts);
}

export function loadCustomExams(): ExamPaper[] {
  return safeRead<ExamPaper[]>(KEYS.CUSTOM_EXAMS, []);
}

export function saveCustomExams(exams: ExamPaper[]): void {
  safeWrite(KEYS.CUSTOM_EXAMS, exams);
}

export function loadCustomQuestions(): BilingualQuestion[] {
  return safeRead<BilingualQuestion[]>(KEYS.CUSTOM_QUESTIONS, []);
}

export function saveCustomQuestions(questions: BilingualQuestion[]): void {
  safeWrite(KEYS.CUSTOM_QUESTIONS, questions);
}

export function loadAssignments(): TeacherAssignment[] {
  return safeRead<TeacherAssignment[]>(KEYS.ASSIGNMENTS, DEFAULT_ASSIGNMENTS);
}

export function saveAssignments(assignments: TeacherAssignment[]): void {
  safeWrite(KEYS.ASSIGNMENTS, assignments);
}

export function loadAnnouncements(): ClassAnnouncement[] {
  return safeRead<ClassAnnouncement[]>(KEYS.ANNOUNCEMENTS, DEFAULT_ANNOUNCEMENTS);
}

export function saveAnnouncements(announcements: ClassAnnouncement[]): void {
  safeWrite(KEYS.ANNOUNCEMENTS, announcements);
}

export function loadLessonNotes(): Record<string, string> {
  return safeRead<Record<string, string>>(KEYS.LESSON_NOTES, {});
}

export function saveLessonNotes(notes: Record<string, string>): void {
  safeWrite(KEYS.LESSON_NOTES, notes);
}

export function loadUserRole(): UserRole {
  return safeRead<UserRole>(KEYS.ROLE, 'student');
}

export function saveUserRole(role: UserRole): void {
  safeWrite(KEYS.ROLE, role);
}

export function loadAnalyticsEvents(): AnalyticsEvent[] {
  return safeRead<AnalyticsEvent[]>(KEYS.EVENTS, []);
}

export function trackEvent(
  type: AnalyticsEventType,
  role: UserRole,
  details: Partial<Pick<AnalyticsEvent, 'section' | 'subject' | 'itemId' | 'itemTitle' | 'score' | 'isCorrect' | 'durationSec'>> = {}
): AnalyticsEvent {
  const existing = loadAnalyticsEvents();
  const now = Date.now();
  // Deduplicate identical page_view within 1.5s
  const last = existing[existing.length - 1];
  if (
    last &&
    last.type === type &&
    last.section === details.section &&
    last.itemId === details.itemId &&
    now - new Date(last.timestamp).getTime() < 1500
  ) {
    return last;
  }

  const evt: AnalyticsEvent = {
    id: `ev_${now}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    timestamp: new Date(now).toISOString(),
    visitorId: getVisitorId(),
    sessionId: getSessionId(),
    role,
    device: detectDevice(),
    browser: detectBrowser(),
    screenBucket: getScreenBucket(),
    ...details,
    isDemo: false,
  };

  const trimmed = [...existing.slice(-1499), evt];
  safeWrite(KEYS.EVENTS, trimmed);
  return evt;
}

export function exportFullBackupJson(): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    teacher: TEACHER_IDENTITY.fullNameUpper,
    app: TEACHER_IDENTITY.websiteName,
    progress: loadProgress(),
    attempts: loadExamAttempts(),
    customExams: loadCustomExams(),
    customQuestions: loadCustomQuestions(),
    assignments: loadAssignments(),
    announcements: loadAnnouncements(),
    lessonNotes: loadLessonNotes(),
    events: loadAnalyticsEvents(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importFullBackupJson(jsonText: string): boolean {
  try {
    const data = JSON.parse(jsonText);
    if (data.progress) saveProgress(data.progress);
    if (Array.isArray(data.attempts)) saveExamAttempts(data.attempts);
    if (Array.isArray(data.customExams)) saveCustomExams(data.customExams);
    if (Array.isArray(data.customQuestions)) saveCustomQuestions(data.customQuestions);
    if (Array.isArray(data.assignments)) saveAssignments(data.assignments);
    if (Array.isArray(data.announcements)) saveAnnouncements(data.announcements);
    if (data.lessonNotes) saveLessonNotes(data.lessonNotes);
    if (Array.isArray(data.events)) safeWrite(KEYS.EVENTS, data.events);
    return true;
  } catch {
    return false;
  }
}
