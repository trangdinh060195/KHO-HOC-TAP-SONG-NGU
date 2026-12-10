import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType, signInWithGoogle, signOutUser } from '../lib/firebase';
import { isSoundEnabled, setSoundEnabled as setAudioEnabled } from '../lib/audio';
import { checkIsAdminUser, sendPresenceHeartbeat, trackAnalyticsEvent } from '../lib/analytics';
import {
  AnalyticsSubject,
  AppSection,
  CustomTeacherAssignment,
  CustomTeacherLesson,
  ExamAttempt,
  GENERATED_IMAGES,
  LanguagePreference,
  ParentConfirmationEntry,
  ReadingLogEntry,
  StudentProgress,
  TEACHER_FULL_NAME,
  TeacherProfile,
} from '../types';

const STORAGE_KEY_PROGRESS = 'mva_grade2_progress_v1';
const STORAGE_KEY_LOGS = 'mva_grade2_reading_logs_v1';
const STORAGE_KEY_CONFIRM = 'mva_grade2_parent_confirm_v1';
const STORAGE_KEY_TEACHER_LESSONS = 'mva_grade2_teacher_lessons_v1';
const STORAGE_KEY_TEACHER_ASSIGN = 'mva_grade2_teacher_assignments_v1';
const STORAGE_KEY_EXAMS = 'mva_grade2_exam_attempts_v1';
const STORAGE_KEY_TEACHER_PROFILE = 'mva_grade2_teacher_profile_v1';

export const DEFAULT_TEACHER_PROFILE: TeacherProfile = {
  fullName: TEACHER_FULL_NAME,
  roleTitleVi: 'Giáo viên phụ trách',
  roleTitleEn: 'Teacher',
  taglineVi: 'Giáo viên đồng hành cùng các em trên hành trình khám phá tri thức.',
  taglineEn: `Your teacher – ${TEACHER_FULL_NAME}`,
  bioVi:
    'Cô Đinh Thị Thuỳ Trang – Trường Tiểu học Lê Kim Lăng xây dựng không gian học tập song ngữ Anh – Việt thân thiện cho học sinh lớp 2, bám sát Chương trình GDPT 2018 (bộ sách Kết nối tri thức với cuộc sống) giúp các em yêu thích Toán học, tự tin đọc – viết Tiếng Việt và làm quen tiếng Anh mỗi ngày.',
  bioEn:
    'Teacher Đinh Thị Thuỳ Trang (Lê Kim Lăng Primary School) designs joyful Grade 2 bilingual lessons in Mathematics and Vietnamese so young learners build strong foundations and grow with confidence every day.',
  classroomName: 'Lớp 2',
  schoolName: 'Trường Tiểu học Lê Kim Lăng',
  academicYear: 'Năm học 2026 – 2027',
  classNoticeVi:
    'Mỗi tối các em học sinh lớp 2 hãy ôn 1 bài Toán, đọc to 1 bài Tiếng Việt và hoàn thành Thử thách mỗi ngày cùng cô nhé!',
  avatarUrl: GENERATED_IMAGES.teacherAvatar,
};

const DEFAULT_PROGRESS: StudentProgress = {
  displayName: 'Bạn nhỏ Lớp 2',
  stars: 15,
  correctAnswers: 8,
  totalAnswered: 10,
  gamesPlayed: 1,
  completedMathLessons: ['math-1'],
  completedViLessons: ['vi-1'],
  learnedVocabIds: ['cmd-1', 'cmd-2', 'cmd-3'],
  dailyCompletedDates: [],
  weakTopics: [],
};

const DEFAULT_ASSIGNMENTS: CustomTeacherAssignment[] = [
  {
    id: 'assign-default-1',
    titleVi: 'Ôn tập phép cộng qua 10 trong phạm vi 20 (Bài 7 & 8)',
    titleEn: 'Review addition within 20 crossing 10 (Lessons 7 & 8)',
    subject: 'math',
    targetGroup: 'Lớp 2 – Trường Tiểu học Lê Kim Lăng',
    difficulty: 'standard',
    dueDate: '2026-12-15',
    status: 'active',
    createdAt: '2026-12-08T08:00:00Z',
  },
  {
    id: 'assign-default-2',
    titleVi: 'Đọc bài "Tôi là học sinh lớp 2" và luyện viết chữ hoa A',
    titleEn: 'Read "I am a 2nd Grader" and practice capital letter A',
    subject: 'vietnamese',
    targetGroup: 'Lớp 2 – Trường Tiểu học Lê Kim Lăng',
    difficulty: 'basic',
    dueDate: '2026-12-16',
    status: 'active',
    createdAt: '2026-12-08T08:30:00Z',
  },
];

interface LearningContextValue {
  section: AppSection;
  setSection: (sec: AppSection) => void;
  lang: LanguagePreference;
  setLang: (l: LanguagePreference) => void;
  soundOn: boolean;
  toggleSound: () => void;
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  syncStatus: 'cloud' | 'local';
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  progress: StudentProgress;
  recordAnswer: (isCorrect: boolean, topicTag?: string) => void;
  completeMathLesson: (lessonId: string, earnedStars?: number) => void;
  completeViLesson: (lessonId: string, earnedStars?: number) => void;
  toggleLearnedVocab: (vocabId: string) => void;
  recordGamePlayed: (earnedStars: number) => void;
  completeDailyChallenge: (earnedStars: number) => void;
  updateDisplayName: (name: string) => void;
  readingLogs: ReadingLogEntry[];
  addReadingLog: (entry: Omit<ReadingLogEntry, 'id' | 'createdAt'>) => Promise<void>;
  parentConfirmations: ParentConfirmationEntry[];
  addParentConfirmation: (taskTitle: string, parentNote: string) => Promise<void>;
  teacherLessons: CustomTeacherLesson[];
  addTeacherLesson: (lesson: Omit<CustomTeacherLesson, 'id' | 'createdAt'>) => Promise<void>;
  deleteTeacherLesson: (id: string) => Promise<void>;
  teacherAssignments: CustomTeacherAssignment[];
  addTeacherAssignment: (assignment: Omit<CustomTeacherAssignment, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  markAssignmentDone: (id: string) => Promise<void>;
  examAttempts: ExamAttempt[];
  addExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'createdAt'>) => Promise<void>;
  teacherProfile: TeacherProfile;
  updateTeacherProfile: (patch: Partial<Omit<TeacherProfile, 'fullName'>>) => Promise<{ syncedToCloud: boolean }>;
  mathyMessage: { vi: string; en: string };
  setMathyMessage: (msg: { vi: string; en: string }) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLocal<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage quota
  }
}

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [section, setSection] = useState<AppSection>('home');
  const [lang, setLang] = useState<LanguagePreference>('vi');
  const [soundOn, setSoundOn] = useState<boolean>(isSoundEnabled());
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const sectionEnteredAtRef = useRef<number>(Date.now());
  const prevSectionRef = useRef<AppSection>('home');
  const loggedLoginUidRef = useRef<string | null>(null);

  const [progress, setProgress] = useState<StudentProgress>(() =>
    loadLocal(STORAGE_KEY_PROGRESS, DEFAULT_PROGRESS)
  );
  const [readingLogs, setReadingLogs] = useState<ReadingLogEntry[]>(() =>
    loadLocal(STORAGE_KEY_LOGS, [])
  );
  const [parentConfirmations, setParentConfirmations] = useState<ParentConfirmationEntry[]>(() =>
    loadLocal(STORAGE_KEY_CONFIRM, [])
  );
  const [teacherLessons, setTeacherLessons] = useState<CustomTeacherLesson[]>(() =>
    loadLocal(STORAGE_KEY_TEACHER_LESSONS, [])
  );
  const [teacherAssignments, setTeacherAssignments] = useState<CustomTeacherAssignment[]>(() =>
    loadLocal(STORAGE_KEY_TEACHER_ASSIGN, DEFAULT_ASSIGNMENTS)
  );
  const [examAttempts, setExamAttempts] = useState<ExamAttempt[]>(() =>
    loadLocal(STORAGE_KEY_EXAMS, [])
  );
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile>(() => {
    const saved = loadLocal<Partial<TeacherProfile>>(STORAGE_KEY_TEACHER_PROFILE, {});
    const migratedClassroom =
      !saved.classroomName || saved.classroomName === 'Lớp 2A · Chương trình GDPT 2018'
        ? DEFAULT_TEACHER_PROFILE.classroomName
        : saved.classroomName;
    const migratedSchool =
      !saved.schoolName || saved.schoolName === 'Bộ sách Kết nối tri thức với cuộc sống – Tiểu học'
        ? DEFAULT_TEACHER_PROFILE.schoolName
        : saved.schoolName;
    return {
      ...DEFAULT_TEACHER_PROFILE,
      ...saved,
      classroomName: migratedClassroom,
      schoolName: migratedSchool,
      fullName: TEACHER_FULL_NAME,
    };
  });

  const [mathyMessage, setMathyMessage] = useState<{ vi: string; en: string }>({
    vi: 'Xin chào các bạn nhỏ! Chúng mình cùng học Toán và Tiếng Việt thật vui nhé!',
    en: "Hello, little learners! Let's learn Math and Vietnamese together!",
  });

  const saveTimerRef = useRef<number | null>(null);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      setAudioEnabled(next);
      return next;
    });
  }, []);

  // Session start + periodic presence heartbeat
  useEffect(() => {
    const sessionKey = 'mva_session_started_logged_v1';
    if (!sessionStorage.getItem(sessionKey)) {
      sessionStorage.setItem(sessionKey, '1');
      trackAnalyticsEvent({
        eventName: 'session_start',
        section: 'home',
        subject: 'general',
        targetId: 'session',
        targetLabel: 'Phiên truy cập mới',
      });
    }
    sendPresenceHeartbeat(section, true);
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendPresenceHeartbeat(prevSectionRef.current, false);
      }
    }, 60000);
    return () => window.clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load shared public teacher profile from Firestore once on startup
  useEffect(() => {
    let active = true;
    getDoc(doc(db, 'siteSettings', 'teacherProfile'))
      .then((snap) => {
        if (!active || !snap.exists()) return;
        const d = snap.data();
        const hydrated: TeacherProfile = {
          fullName: TEACHER_FULL_NAME,
          roleTitleVi: typeof d.roleTitleVi === 'string' && d.roleTitleVi.trim() ? d.roleTitleVi : DEFAULT_TEACHER_PROFILE.roleTitleVi,
          roleTitleEn: typeof d.roleTitleEn === 'string' && d.roleTitleEn.trim() ? d.roleTitleEn : DEFAULT_TEACHER_PROFILE.roleTitleEn,
          taglineVi: typeof d.taglineVi === 'string' && d.taglineVi.trim() ? d.taglineVi : DEFAULT_TEACHER_PROFILE.taglineVi,
          taglineEn: typeof d.taglineEn === 'string' && d.taglineEn.trim() ? d.taglineEn : DEFAULT_TEACHER_PROFILE.taglineEn,
          bioVi: typeof d.bioVi === 'string' && d.bioVi.trim() ? d.bioVi : DEFAULT_TEACHER_PROFILE.bioVi,
          bioEn: typeof d.bioEn === 'string' && d.bioEn.trim() ? d.bioEn : DEFAULT_TEACHER_PROFILE.bioEn,
          classroomName: typeof d.classroomName === 'string' && d.classroomName.trim() ? d.classroomName : DEFAULT_TEACHER_PROFILE.classroomName,
          schoolName: typeof d.schoolName === 'string' && d.schoolName.trim() ? d.schoolName : DEFAULT_TEACHER_PROFILE.schoolName,
          academicYear: typeof d.academicYear === 'string' && d.academicYear.trim() ? d.academicYear : DEFAULT_TEACHER_PROFILE.academicYear,
          classNoticeVi: typeof d.classNoticeVi === 'string' ? d.classNoticeVi : DEFAULT_TEACHER_PROFILE.classNoticeVi,
          avatarUrl: typeof d.avatarUrl === 'string' && d.avatarUrl.trim() ? d.avatarUrl : DEFAULT_TEACHER_PROFILE.avatarUrl,
          updatedAt: d.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
        };
        setTeacherProfile(hydrated);
        saveLocal(STORAGE_KEY_TEACHER_PROFILE, hydrated);
      })
      .catch(() => {
        // Offline or not yet seeded in Firestore — keep local / default profile
      });
    return () => {
      active = false;
    };
  }, []);

  // Page view tracking with real engagement dwell time on section change
  useEffect(() => {
    const now = Date.now();
    const prevSec = prevSectionRef.current;
    const dwellSec = Math.min(1800, Math.max(1, Math.round((now - sectionEnteredAtRef.current) / 1000)));
    const subjectMap: Record<AppSection, AnalyticsSubject> = {
      home: 'general',
      math: 'math',
      practice: 'math',
      vietnamese: 'vietnamese',
      english: 'english',
      exams: 'exam',
      games: 'games',
      daily: 'general',
      achievements: 'general',
      teacher: 'general',
      parent: 'general',
    };

    trackAnalyticsEvent({
      eventName: 'page_view',
      section,
      subject: subjectMap[section],
      targetId: section,
      targetLabel: section === prevSec ? `Truy cập ${section}` : `Chuyển tới ${section}`,
      durationSec: section === prevSec ? 5 : dwellSec,
    });
    if (section === 'parent') {
      trackAnalyticsEvent({
        eventName: 'parent_activity',
        section: 'parent',
        subject: 'general',
        targetId: 'parent-view',
        targetLabel: 'Phụ huynh xem báo cáo tiến bộ',
        roleOverride: 'parent',
      });
    }
    sendPresenceHeartbeat(section, true);
    prevSectionRef.current = section;
    sectionEnteredAtRef.current = now;
  }, [section]);

  // Auth listener & Cloud Sync hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      const adminOk = await checkIsAdminUser(firebaseUser);
      setIsAdmin(adminOk);
      setAuthReady(true);

      if (!firebaseUser) {
        loggedLoginUidRef.current = null;
        return;
      }

      if (loggedLoginUidRef.current !== firebaseUser.uid) {
        loggedLoginUidRef.current = firebaseUser.uid;
        trackAnalyticsEvent({
          eventName: 'login',
          section: prevSectionRef.current,
          subject: 'general',
          targetId: adminOk ? 'teacher-admin' : 'student-account',
          targetLabel: adminOk ? 'Đăng nhập Giáo viên quản trị' : 'Đăng nhập tài khoản học tập',
          roleOverride: adminOk ? 'teacher' : 'student',
        });
        sendPresenceHeartbeat(prevSectionRef.current, true);
      }

      const uid = firebaseUser.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const d = snap.data();
          const hydrated: StudentProgress = {
            displayName: typeof d.displayName === 'string' ? d.displayName : firebaseUser.displayName || 'Bạn nhỏ Lớp 2',
            stars: typeof d.stars === 'number' ? d.stars : 0,
            correctAnswers: typeof d.correctAnswers === 'number' ? d.correctAnswers : 0,
            totalAnswered: typeof d.totalAnswered === 'number' ? d.totalAnswered : 0,
            gamesPlayed: typeof d.gamesPlayed === 'number' ? d.gamesPlayed : 0,
            completedMathLessons: Array.isArray(d.completedMathLessons) ? d.completedMathLessons : [],
            completedViLessons: Array.isArray(d.completedViLessons) ? d.completedViLessons : [],
            learnedVocabIds: Array.isArray(d.learnedVocabIds) ? d.learnedVocabIds : [],
            dailyCompletedDates: Array.isArray(d.dailyCompletedDates) ? d.dailyCompletedDates : [],
            weakTopics: Array.isArray(d.weakTopics) ? d.weakTopics : [],
          };
          setProgress(hydrated);
          saveLocal(STORAGE_KEY_PROGRESS, hydrated);
        } else {
          // Initialize user profile document matching exact blueprint keys
          const localProg = loadLocal(STORAGE_KEY_PROGRESS, DEFAULT_PROGRESS);
          const cleanName = (firebaseUser.displayName || localProg.displayName || 'Bạn nhỏ Lớp 2').slice(0, 80);
          await setDoc(userRef, {
            uid,
            displayName: cleanName,
            stars: localProg.stars,
            correctAnswers: localProg.correctAnswers,
            totalAnswered: localProg.totalAnswered,
            gamesPlayed: localProg.gamesPlayed,
            completedMathLessons: localProg.completedMathLessons.slice(0, 50),
            completedViLessons: localProg.completedViLessons.slice(0, 50),
            learnedVocabIds: localProg.learnedVocabIds.slice(0, 200),
            dailyCompletedDates: localProg.dailyCompletedDates.slice(0, 366),
            weakTopics: localProg.weakTopics.slice(0, 30),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProgress({ ...localProg, displayName: cleanName });
        }

        // Load subcollections & teacher authored content (one-time bounded queries)
        const [logsSnap, confirmSnap, examsSnap, lessonsSnap, assignSnap] = await Promise.all([
          getDocs(query(collection(db, 'users', uid, 'readingLogs'), orderBy('createdAt', 'desc'), limit(25))),
          getDocs(query(collection(db, 'users', uid, 'parentConfirmations'), orderBy('createdAt', 'desc'), limit(25))),
          getDocs(query(collection(db, 'users', uid, 'examAttempts'), orderBy('createdAt', 'desc'), limit(30))),
          getDocs(query(collection(db, 'teacherLessons'), where('authorId', '==', uid), limit(30))),
          getDocs(query(collection(db, 'teacherAssignments'), where('authorId', '==', uid), limit(30))),
        ]);

        setReadingLogs(
          logsSnap.docs.map((docSnap) => {
            const x = docSnap.data();
            return {
              id: docSnap.id,
              bookTitle: String(x.bookTitle || ''),
              favoriteDetail: String(x.favoriteDetail || ''),
              lessonId: String(x.lessonId || 'general'),
              createdAt: x.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            };
          })
        );

        setParentConfirmations(
          confirmSnap.docs.map((docSnap) => {
            const x = docSnap.data();
            return {
              id: docSnap.id,
              taskTitle: String(x.taskTitle || ''),
              parentNote: String(x.parentNote || ''),
              confirmedDate: String(x.confirmedDate || ''),
              createdAt: x.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            };
          })
        );

        const loadedExams: ExamAttempt[] = examsSnap.docs.map((docSnap) => {
          const x = docSnap.data();
          const subj = x.subject;
          const cat = x.category;
          return {
            id: docSnap.id,
            examId: String(x.examId || 'exam'),
            examTitleVi: String(x.examTitleVi || ''),
            examTitleEn: String(x.examTitleEn || ''),
            subject: subj === 'reading' || subj === 'writing' || subj === 'combined' ? subj : 'math',
            category: cat === 'topic' || cat === 'midterm' || cat === 'final' || cat === 'combined' ? cat : 'mock',
            score10: Number(x.score10 ?? 0),
            correctCount: Number(x.correctCount ?? 0),
            totalCount: Number(x.totalCount ?? 1),
            durationSec: Number(x.durationSec ?? 0),
            ratingVi: String(x.ratingVi || 'Hoàn thành'),
            createdAt: x.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          };
        });
        setExamAttempts(loadedExams);
        saveLocal(STORAGE_KEY_EXAMS, loadedExams);

        if (!lessonsSnap.empty) {
          setTeacherLessons(
            lessonsSnap.docs.map((docSnap) => {
              const x = docSnap.data();
              return {
                id: docSnap.id,
                subject: x.subject === 'vietnamese' ? 'vietnamese' : 'math',
                topicName: String(x.topicName || ''),
                titleVi: String(x.titleVi || ''),
                titleEn: String(x.titleEn || ''),
                difficulty: x.difficulty || 'standard',
                questionVi: String(x.questionVi || ''),
                questionEn: String(x.questionEn || ''),
                options: Array.isArray(x.options) ? x.options.map(String) : [],
                correctIndex: Number(x.correctIndex || 0),
                explanationVi: String(x.explanationVi || ''),
                explanationEn: String(x.explanationEn || ''),
                createdAt: x.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              };
            })
          );
        }

        if (!assignSnap.empty) {
          setTeacherAssignments(
            assignSnap.docs.map((docSnap) => {
              const x = docSnap.data();
              return {
                id: docSnap.id,
                titleVi: String(x.titleVi || ''),
                titleEn: String(x.titleEn || ''),
                subject: x.subject || 'bilingual',
                targetGroup: String(x.targetGroup || 'Lớp 2'),
                difficulty: x.difficulty || 'standard',
                dueDate: String(x.dueDate || ''),
                status: x.status === 'completed' ? 'completed' : 'active',
                createdAt: x.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              };
            })
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    });

    return () => unsub();
  }, []);

  // Debounced sync of progress updates to Firestore (>= 1.2s)
  const persistProgress = useCallback(
    (next: StudentProgress) => {
      saveLocal(STORAGE_KEY_PROGRESS, next);
      if (!user) return;
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(async () => {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: next.displayName.slice(0, 80) || 'Bạn nhỏ Lớp 2',
            stars: Math.min(100000, Math.max(0, next.stars)),
            correctAnswers: Math.min(100000, Math.max(0, next.correctAnswers)),
            totalAnswered: Math.min(100000, Math.max(0, next.totalAnswered)),
            gamesPlayed: Math.min(100000, Math.max(0, next.gamesPlayed)),
            completedMathLessons: next.completedMathLessons.slice(0, 50),
            completedViLessons: next.completedViLessons.slice(0, 50),
            learnedVocabIds: next.learnedVocabIds.slice(0, 200),
            dailyCompletedDates: next.dailyCompletedDates.slice(0, 366),
            weakTopics: next.weakTopics.slice(0, 30),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }, 1200);
    },
    [user]
  );

  const mutateProgress = useCallback(
    (updater: (prev: StudentProgress) => StudentProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const recordAnswer = useCallback(
    (isCorrect: boolean, topicTag?: string) => {
      const activeSec = prevSectionRef.current;
      const inferredSubject: AnalyticsSubject =
        activeSec === 'math' || activeSec === 'practice'
          ? 'math'
          : activeSec === 'vietnamese'
          ? 'vietnamese'
          : activeSec === 'english'
          ? 'english'
          : activeSec === 'exams'
          ? 'exam'
          : activeSec === 'games'
          ? 'games'
          : 'general';
      trackAnalyticsEvent({
        eventName: 'exercise_complete',
        section: activeSec,
        subject: inferredSubject,
        targetId: topicTag || activeSec,
        targetLabel: topicTag || `Câu hỏi ${activeSec}`,
        isCorrect,
        isRetry: !isCorrect,
        durationSec: 20,
      });

      mutateProgress((prev) => {
        const weak = new Set(prev.weakTopics);
        if (!isCorrect && topicTag) {
          weak.add(topicTag);
        } else if (isCorrect && topicTag && weak.has(topicTag)) {
          weak.delete(topicTag);
        }
        return {
          ...prev,
          stars: prev.stars + (isCorrect ? 2 : 0),
          correctAnswers: prev.correctAnswers + (isCorrect ? 1 : 0),
          totalAnswered: prev.totalAnswered + 1,
          weakTopics: Array.from(weak).slice(0, 30),
        };
      });
    },
    [mutateProgress]
  );

  const completeMathLesson = useCallback(
    (lessonId: string, earnedStars = 10) => {
      trackAnalyticsEvent({
        eventName: 'task_complete',
        section: 'math',
        subject: 'math',
        targetId: lessonId,
        targetLabel: `Hoàn thành bài Toán ${lessonId}`,
        isCorrect: true,
        durationSec: 120,
      });
      mutateProgress((prev) => {
        const already = prev.completedMathLessons.includes(lessonId);
        return {
          ...prev,
          stars: prev.stars + earnedStars,
          completedMathLessons: already
            ? prev.completedMathLessons
            : [...prev.completedMathLessons, lessonId].slice(0, 50),
        };
      });
    },
    [mutateProgress]
  );

  const completeViLesson = useCallback(
    (lessonId: string, earnedStars = 10) => {
      trackAnalyticsEvent({
        eventName: 'task_complete',
        section: 'vietnamese',
        subject: 'vietnamese',
        targetId: lessonId,
        targetLabel: `Hoàn thành bài Tiếng Việt ${lessonId}`,
        isCorrect: true,
        durationSec: 120,
      });
      mutateProgress((prev) => {
        const already = prev.completedViLessons.includes(lessonId);
        return {
          ...prev,
          stars: prev.stars + earnedStars,
          completedViLessons: already
            ? prev.completedViLessons
            : [...prev.completedViLessons, lessonId].slice(0, 50),
        };
      });
    },
    [mutateProgress]
  );

  const toggleLearnedVocab = useCallback(
    (vocabId: string) => {
      trackAnalyticsEvent({
        eventName: 'vocabulary_listen',
        section: 'english',
        subject: 'english',
        targetId: vocabId,
        targetLabel: `Học từ vựng ${vocabId}`,
        isCorrect: true,
        durationSec: 15,
      });
      mutateProgress((prev) => {
        const exists = prev.learnedVocabIds.includes(vocabId);
        const nextIds = exists
          ? prev.learnedVocabIds.filter((id) => id !== vocabId)
          : [...prev.learnedVocabIds, vocabId].slice(0, 200);
        return {
          ...prev,
          stars: exists ? prev.stars : prev.stars + 1,
          learnedVocabIds: nextIds,
        };
      });
    },
    [mutateProgress]
  );

  const recordGamePlayed = useCallback(
    (earnedStars: number) => {
      mutateProgress((prev) => ({
        ...prev,
        stars: prev.stars + Math.max(1, earnedStars),
        gamesPlayed: prev.gamesPlayed + 1,
      }));
    },
    [mutateProgress]
  );

  const completeDailyChallenge = useCallback(
    (earnedStars: number) => {
      const today = new Date().toISOString().slice(0, 10);
      trackAnalyticsEvent({
        eventName: 'task_complete',
        section: 'daily',
        subject: 'general',
        targetId: `daily-${today}`,
        targetLabel: 'Hoàn thành Thử thách mỗi ngày',
        isCorrect: true,
        durationSec: 180,
      });
      mutateProgress((prev) => {
        const exists = prev.dailyCompletedDates.includes(today);
        return {
          ...prev,
          stars: prev.stars + earnedStars,
          dailyCompletedDates: exists
            ? prev.dailyCompletedDates
            : [...prev.dailyCompletedDates, today].slice(0, 366),
        };
      });
    },
    [mutateProgress]
  );

  const updateDisplayName = useCallback(
    (name: string) => {
      const clean = name.trim().slice(0, 80);
      if (!clean) return;
      mutateProgress((prev) => ({ ...prev, displayName: clean }));
    },
    [mutateProgress]
  );

  const addReadingLog = useCallback(
    async (entry: Omit<ReadingLogEntry, 'id' | 'createdAt'>) => {
      const id = `log_${Date.now()}`;
      const newEntry: ReadingLogEntry = {
        id,
        bookTitle: entry.bookTitle.trim().slice(0, 140),
        favoriteDetail: entry.favoriteDetail.trim().slice(0, 400),
        lessonId: entry.lessonId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'general',
        createdAt: new Date().toISOString(),
      };
      setReadingLogs((prev) => {
        const next = [newEntry, ...prev];
        saveLocal(STORAGE_KEY_LOGS, next);
        return next;
      });
      mutateProgress((prev) => ({ ...prev, stars: prev.stars + 5 }));

      if (user) {
        const path = `users/${user.uid}/readingLogs/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'readingLogs', id), {
            userId: user.uid,
            bookTitle: newEntry.bookTitle,
            favoriteDetail: newEntry.favoriteDetail,
            lessonId: newEntry.lessonId,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user, mutateProgress]
  );

  const addParentConfirmation = useCallback(
    async (taskTitle: string, parentNote: string) => {
      const id = `confirm_${Date.now()}`;
      const today = new Date().toISOString().slice(0, 10);
      const newEntry: ParentConfirmationEntry = {
        id,
        taskTitle: taskTitle.trim().slice(0, 160),
        parentNote: parentNote.trim().slice(0, 300),
        confirmedDate: today,
        createdAt: new Date().toISOString(),
      };
      setParentConfirmations((prev) => {
        const next = [newEntry, ...prev];
        saveLocal(STORAGE_KEY_CONFIRM, next);
        return next;
      });
      trackAnalyticsEvent({
        eventName: 'parent_activity',
        section: 'parent',
        subject: 'general',
        targetId: id,
        targetLabel: newEntry.taskTitle,
        roleOverride: 'parent',
        durationSec: 45,
      });

      if (user) {
        const path = `users/${user.uid}/parentConfirmations/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'parentConfirmations', id), {
            userId: user.uid,
            taskTitle: newEntry.taskTitle,
            parentNote: newEntry.parentNote,
            confirmedDate: newEntry.confirmedDate,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user]
  );

  const addExamAttempt = useCallback(
    async (attempt: Omit<ExamAttempt, 'id' | 'createdAt'>) => {
      const id = `exam_${Date.now()}`;
      const cleanExamId = attempt.examId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80) || 'exam_run';
      const cleanScore = Math.min(10, Math.max(0, Math.round(attempt.score10 * 10) / 10));
      const cleanTotal = Math.min(200, Math.max(1, Math.round(attempt.totalCount)));
      const cleanCorrect = Math.min(cleanTotal, Math.max(0, Math.round(attempt.correctCount)));
      const cleanDuration = Math.min(14400, Math.max(0, Math.round(attempt.durationSec)));
      const newEntry: ExamAttempt = {
        id,
        examId: cleanExamId,
        examTitleVi: attempt.examTitleVi.trim().slice(0, 160) || 'Bài luyện đề lớp 2',
        examTitleEn: attempt.examTitleEn.trim().slice(0, 160) || 'Grade 2 Practice Test',
        subject: attempt.subject,
        category: attempt.category,
        score10: cleanScore,
        correctCount: cleanCorrect,
        totalCount: cleanTotal,
        durationSec: cleanDuration,
        ratingVi: attempt.ratingVi.trim().slice(0, 60) || 'Hoàn thành',
        createdAt: new Date().toISOString(),
      };

      setExamAttempts((prev) => {
        const isRetry = prev.some((p) => p.examId === cleanExamId);
        trackAnalyticsEvent({
          eventName: 'exam_submit',
          section: 'exams',
          subject: 'exam',
          targetId: cleanExamId,
          targetLabel: newEntry.examTitleVi,
          durationSec: cleanDuration,
          isCorrect: cleanScore >= 5,
          isRetry,
          score10: cleanScore,
        });
        const next = [newEntry, ...prev].slice(0, 50);
        saveLocal(STORAGE_KEY_EXAMS, next);
        return next;
      });

      const earnedStars = cleanScore >= 9 ? 20 : cleanScore >= 7 ? 15 : 10;
      mutateProgress((prev) => ({
        ...prev,
        stars: prev.stars + earnedStars,
        correctAnswers: prev.correctAnswers + cleanCorrect,
        totalAnswered: prev.totalAnswered + cleanTotal,
      }));

      if (user) {
        const path = `users/${user.uid}/examAttempts/${id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'examAttempts', id), {
            userId: user.uid,
            examId: newEntry.examId,
            examTitleVi: newEntry.examTitleVi,
            examTitleEn: newEntry.examTitleEn,
            subject: newEntry.subject,
            category: newEntry.category,
            score10: newEntry.score10,
            correctCount: newEntry.correctCount,
            totalCount: newEntry.totalCount,
            durationSec: newEntry.durationSec,
            ratingVi: newEntry.ratingVi,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user, mutateProgress]
  );

  const addTeacherLesson = useCallback(
    async (lesson: Omit<CustomTeacherLesson, 'id' | 'createdAt'>) => {
      const id = `tlesson_${Date.now()}`;
      const cleanOptions = lesson.options.map((o) => o.trim().slice(0, 120)).filter(Boolean).slice(0, 4);
      const safeOptions = cleanOptions.length >= 2 ? cleanOptions : ['Đáp án A', 'Đáp án B'];
      const cleanItem: CustomTeacherLesson = {
        id,
        subject: lesson.subject,
        topicName: lesson.topicName.trim().slice(0, 120) || 'Chủ đề mở rộng',
        titleVi: lesson.titleVi.trim().slice(0, 140),
        titleEn: lesson.titleEn.trim().slice(0, 140),
        difficulty: lesson.difficulty,
        questionVi: lesson.questionVi.trim().slice(0, 320),
        questionEn: lesson.questionEn.trim().slice(0, 320),
        options: safeOptions,
        correctIndex: Math.min(safeOptions.length - 1, Math.max(0, lesson.correctIndex)),
        explanationVi: lesson.explanationVi.trim().slice(0, 320) || 'Em hãy xem lại cách làm nhé.',
        explanationEn: lesson.explanationEn.trim().slice(0, 320) || 'Review how we solve this step by step.',
        createdAt: new Date().toISOString(),
      };

      setTeacherLessons((prev) => {
        const next = [cleanItem, ...prev];
        saveLocal(STORAGE_KEY_TEACHER_LESSONS, next);
        return next;
      });

      if (user) {
        const path = `teacherLessons/${id}`;
        try {
          await setDoc(doc(db, 'teacherLessons', id), {
            authorId: user.uid,
            subject: cleanItem.subject,
            topicName: cleanItem.topicName,
            titleVi: cleanItem.titleVi,
            titleEn: cleanItem.titleEn,
            difficulty: cleanItem.difficulty,
            questionVi: cleanItem.questionVi,
            questionEn: cleanItem.questionEn,
            options: cleanItem.options,
            correctIndex: cleanItem.correctIndex,
            explanationVi: cleanItem.explanationVi,
            explanationEn: cleanItem.explanationEn,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user]
  );

  const deleteTeacherLesson = useCallback(
    async (id: string) => {
      setTeacherLessons((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveLocal(STORAGE_KEY_TEACHER_LESSONS, next);
        return next;
      });
      if (user) {
        try {
          await deleteDoc(doc(db, 'teacherLessons', id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `teacherLessons/${id}`);
        }
      }
    },
    [user]
  );

  const addTeacherAssignment = useCallback(
    async (assignment: Omit<CustomTeacherAssignment, 'id' | 'createdAt' | 'status'>) => {
      const id = `tassign_${Date.now()}`;
      const cleanItem: CustomTeacherAssignment = {
        id,
        titleVi: assignment.titleVi.trim().slice(0, 160),
        titleEn: assignment.titleEn.trim().slice(0, 160),
        subject: assignment.subject,
        targetGroup: assignment.targetGroup.trim().slice(0, 80) || 'Cả lớp 2',
        difficulty: assignment.difficulty,
        dueDate: assignment.dueDate.trim().slice(0, 32) || new Date().toISOString().slice(0, 10),
        status: 'active',
        createdAt: new Date().toISOString(),
      };

      setTeacherAssignments((prev) => {
        const next = [cleanItem, ...prev];
        saveLocal(STORAGE_KEY_TEACHER_ASSIGN, next);
        return next;
      });

      if (user) {
        const path = `teacherAssignments/${id}`;
        try {
          await setDoc(doc(db, 'teacherAssignments', id), {
            authorId: user.uid,
            titleVi: cleanItem.titleVi,
            titleEn: cleanItem.titleEn,
            subject: cleanItem.subject,
            targetGroup: cleanItem.targetGroup,
            difficulty: cleanItem.difficulty,
            dueDate: cleanItem.dueDate,
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }
    },
    [user]
  );

  const markAssignmentDone = useCallback(
    async (id: string) => {
      setTeacherAssignments((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, status: 'completed' as const } : a));
        saveLocal(STORAGE_KEY_TEACHER_ASSIGN, next);
        return next;
      });
      if (user && !id.startsWith('assign-default-')) {
        try {
          await updateDoc(doc(db, 'teacherAssignments', id), {
            status: 'completed',
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `teacherAssignments/${id}`);
        }
      }
    },
    [user]
  );

  const updateTeacherProfile = useCallback(
    async (patch: Partial<Omit<TeacherProfile, 'fullName'>>): Promise<{ syncedToCloud: boolean }> => {
      const sanitizeAvatar = (raw?: string): string => {
        const val = (raw ?? '').trim();
        if (!val) return DEFAULT_TEACHER_PROFILE.avatarUrl;
        if (
          val.length <= 60000 &&
          (/^\/src\/assets\/images\/[a-zA-Z0-9_\-.]+$/.test(val) ||
            /^https:\/\/[^\s<>"']+$/.test(val) ||
            /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val))
        ) {
          return val;
        }
        return DEFAULT_TEACHER_PROFILE.avatarUrl;
      };

      const nextProfile: TeacherProfile = {
        fullName: TEACHER_FULL_NAME,
        roleTitleVi: (patch.roleTitleVi ?? teacherProfile.roleTitleVi).trim().slice(0, 100) || DEFAULT_TEACHER_PROFILE.roleTitleVi,
        roleTitleEn: (patch.roleTitleEn ?? teacherProfile.roleTitleEn).trim().slice(0, 100) || DEFAULT_TEACHER_PROFILE.roleTitleEn,
        taglineVi: (patch.taglineVi ?? teacherProfile.taglineVi).trim().slice(0, 200) || DEFAULT_TEACHER_PROFILE.taglineVi,
        taglineEn: (patch.taglineEn ?? teacherProfile.taglineEn).trim().slice(0, 200) || DEFAULT_TEACHER_PROFILE.taglineEn,
        bioVi: (patch.bioVi ?? teacherProfile.bioVi).trim().slice(0, 600) || DEFAULT_TEACHER_PROFILE.bioVi,
        bioEn: (patch.bioEn ?? teacherProfile.bioEn).trim().slice(0, 600) || DEFAULT_TEACHER_PROFILE.bioEn,
        classroomName: (patch.classroomName ?? teacherProfile.classroomName).trim().slice(0, 100) || DEFAULT_TEACHER_PROFILE.classroomName,
        schoolName: (patch.schoolName ?? teacherProfile.schoolName).trim().slice(0, 140) || DEFAULT_TEACHER_PROFILE.schoolName,
        academicYear: (patch.academicYear ?? teacherProfile.academicYear).trim().slice(0, 40) || DEFAULT_TEACHER_PROFILE.academicYear,
        classNoticeVi: (patch.classNoticeVi ?? teacherProfile.classNoticeVi).trim().slice(0, 300),
        avatarUrl: sanitizeAvatar(patch.avatarUrl !== undefined ? patch.avatarUrl : teacherProfile.avatarUrl),
        updatedAt: new Date().toISOString(),
      };

      setTeacherProfile(nextProfile);
      saveLocal(STORAGE_KEY_TEACHER_PROFILE, nextProfile);

      if (user && isAdmin) {
        const path = 'siteSettings/teacherProfile';
        try {
          await setDoc(doc(db, 'siteSettings', 'teacherProfile'), {
            fullName: TEACHER_FULL_NAME,
            roleTitleVi: nextProfile.roleTitleVi,
            roleTitleEn: nextProfile.roleTitleEn,
            taglineVi: nextProfile.taglineVi,
            taglineEn: nextProfile.taglineEn,
            bioVi: nextProfile.bioVi,
            bioEn: nextProfile.bioEn,
            classroomName: nextProfile.classroomName,
            schoolName: nextProfile.schoolName,
            academicYear: nextProfile.academicYear,
            classNoticeVi: nextProfile.classNoticeVi,
            avatarUrl: nextProfile.avatarUrl,
            updatedAt: serverTimestamp(),
          });
          return { syncedToCloud: true };
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
      return { syncedToCloud: false };
    },
    [teacherProfile, user, isAdmin]
  );

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google Sign-In error:', err);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
  }, []);

  return (
    <LearningContext.Provider
      value={{
        section,
        setSection,
        lang,
        setLang,
        soundOn,
        toggleSound,
        user,
        isAdmin,
        authReady,
        syncStatus: user ? 'cloud' : 'local',
        loginWithGoogle,
        logout,
        progress,
        recordAnswer,
        completeMathLesson,
        completeViLesson,
        toggleLearnedVocab,
        recordGamePlayed,
        completeDailyChallenge,
        updateDisplayName,
        readingLogs,
        addReadingLog,
        parentConfirmations,
        addParentConfirmation,
        teacherLessons,
        addTeacherLesson,
        deleteTeacherLesson,
        teacherAssignments,
        addTeacherAssignment,
        markAssignmentDone,
        examAttempts,
        addExamAttempt,
        teacherProfile,
        updateTeacherProfile,
        mathyMessage,
        setMathyMessage,
        searchQuery,
        setSearchQuery,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used inside LearningProvider');
  }
  return ctx;
}
