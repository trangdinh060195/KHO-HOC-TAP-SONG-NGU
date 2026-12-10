import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  ChevronDown,
  Compass,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Menu,
  UserCircle2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AchievementsView } from './components/AchievementsView';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { DailyChallenge } from './components/DailyChallenge';
import { EnglishCorner } from './components/EnglishCorner';
import { ExamMaster } from './components/ExamMaster';
import { HomePage } from './components/HomePage';
import { LearningGames } from './components/LearningGames';
import { MathAdventure } from './components/MathAdventure';
import { MathyAssistant } from './components/MathyAssistant';
import { ParentCorner } from './components/ParentCorner';
import { TeacherCorner } from './components/TeacherCorner';
import { VietnameseAdventure } from './components/VietnameseAdventure';
import { TEACHER_IDENTITY } from './constants/branding';
import {
  AnalyticsEvent,
  AppSection,
  BilingualQuestion,
  ClassAnnouncement,
  ExamAttempt,
  ExamPaper,
  StudentProgress,
  TeacherAssignment,
  UserRole,
} from './types';
import { isSoundMuted, setSoundMuted } from './utils/audio';
import {
  loadAnalyticsEvents,
  loadAnnouncements,
  loadAssignments,
  loadCustomExams,
  loadCustomQuestions,
  loadExamAttempts,
  loadLessonNotes,
  loadProgress,
  loadUserRole,
  saveAnnouncements,
  saveAssignments,
  saveCustomExams,
  saveCustomQuestions,
  saveExamAttempts,
  saveLessonNotes,
  saveProgress,
  saveUserRole,
  trackEvent,
} from './utils/storage';

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Học sinh',
  parent: 'Phụ huynh',
  teacher: 'Giáo viên (Cô Tán Thị Diệp)',
  admin: 'Quản trị viên',
  guest: 'Khách',
};

export default function App() {
  const [section, setSection] = useState<AppSection>('home');
  const [role, setRole] = useState<UserRole>(() => loadUserRole());
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [attempts, setAttempts] = useState<ExamAttempt[]>(() => loadExamAttempts());
  const [customExams, setCustomExams] = useState<ExamPaper[]>(() => loadCustomExams());
  const [customQuestions, setCustomQuestions] = useState<BilingualQuestion[]>(() => loadCustomQuestions());
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(() => loadAssignments());
  const [announcements, setAnnouncements] = useState<ClassAnnouncement[]>(() => loadAnnouncements());
  const [lessonNotes, setLessonNotes] = useState<Record<string, string>>(() => loadLessonNotes());
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => loadAnalyticsEvents());

  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [muted, setMuted] = useState(() => isSoundMuted());

  const logEvent = useCallback(
    (
      type: AnalyticsEvent['type'],
      details: Partial<Pick<AnalyticsEvent, 'section' | 'subject' | 'itemId' | 'itemTitle' | 'score' | 'isCorrect' | 'durationSec'>> = {}
    ) => {
      trackEvent(type, role, details);
      setEvents(loadAnalyticsEvents());
    },
    [role]
  );

  // Track initial session_start
  useEffect(() => {
    trackEvent('session_start', role, { section: 'home', subject: 'general' });
    setEvents(loadAnalyticsEvents());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track section page_view
  useEffect(() => {
    const subject =
      section === 'math'
        ? 'math'
        : section === 'vietnamese'
        ? 'vietnamese'
        : section === 'english'
        ? 'english'
        : 'general';
    trackEvent('page_view', role, { section, subject });
    setEvents(loadAnalyticsEvents());
  }, [section, role]);

  const navigate = (next: AppSection) => {
    if (next === 'analytics' && role !== 'teacher' && role !== 'admin') {
      // Automatically switch to teacher view if user opens analytics from Teacher Corner
      setRole('teacher');
      saveUserRole('teacher');
    }
    setSection(next);
    setMobileMenuOpen(false);
    setRoleMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    saveUserRole(nextRole);
    trackEvent('login', nextRole, { section, subject: 'general', itemTitle: ROLE_LABELS[nextRole] });
    setEvents(loadAnalyticsEvents());
    setRoleMenuOpen(false);
    if (section === 'analytics' && nextRole !== 'teacher' && nextRole !== 'admin') {
      setSection('home');
    }
  };

  const updateProgress = useCallback((updater: (prev: StudentProgress) => StudentProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const handleCompleteMathLesson = (lessonId: string, starsEarned: number) => {
    updateProgress((p) => ({
      ...p,
      completedMathLessons: p.completedMathLessons.includes(lessonId)
        ? p.completedMathLessons
        : [...p.completedMathLessons, lessonId],
      totalStars: p.totalStars + starsEarned,
    }));
    logEvent('task_complete', { section: 'math', subject: 'math', itemId: lessonId, itemTitle: `Hoàn thành ${lessonId}` });
  };

  const handleCompleteVnLesson = (lessonId: string, starsEarned: number) => {
    updateProgress((p) => ({
      ...p,
      completedVnLessons: p.completedVnLessons.includes(lessonId)
        ? p.completedVnLessons
        : [...p.completedVnLessons, lessonId],
      totalStars: p.totalStars + starsEarned,
    }));
    logEvent('task_complete', { section: 'vietnamese', subject: 'vietnamese', itemId: lessonId, itemTitle: `Hoàn thành ${lessonId}` });
  };

  const handleRecordAnswer = (
    subject: 'math' | 'vietnamese' | 'english',
    isCorrect: boolean,
    itemId: string,
    itemTitle: string
  ) => {
    updateProgress((p) => ({
      ...p,
      totalAttemptedAnswers: p.totalAttemptedAnswers + 1,
      totalCorrectAnswers: p.totalCorrectAnswers + (isCorrect ? 1 : 0),
      totalStars: p.totalStars + (isCorrect ? 1 : 0),
    }));
    logEvent('exercise_complete', { section, subject, itemId, itemTitle, isCorrect });
  };

  const handleSaveWriting = (lessonId: string, lessonTitleVi: string, text: string) => {
    updateProgress((p) => ({
      ...p,
      totalStars: p.totalStars + 5,
      writingSubmissions: [
        {
          id: `wr_${Date.now()}`,
          lessonId,
          lessonTitleVi,
          text,
          submittedAt: new Date().toISOString(),
        },
        ...p.writingSubmissions,
      ],
    }));
    logEvent('exercise_complete', { section: 'vietnamese', subject: 'vietnamese', itemId: lessonId, itemTitle: `Nộp bài viết: ${lessonTitleVi}` });
  };

  const handleCommentWriting = (submissionId: string, comment: string, score: number) => {
    updateProgress((p) => ({
      ...p,
      writingSubmissions: p.writingSubmissions.map((w) =>
        w.id === submissionId ? { ...w, teacherComment: comment, score } : w
      ),
    }));
  };

  const handleMarkVocabLearned = (vocabId: string) => {
    updateProgress((p) => ({
      ...p,
      learnedVocabIds: p.learnedVocabIds.includes(vocabId)
        ? p.learnedVocabIds
        : [...p.learnedVocabIds, vocabId],
      totalStars: p.learnedVocabIds.includes(vocabId) ? p.totalStars : p.totalStars + 1,
    }));
  };

  const handleGameComplete = useCallback(
    (gameId: string, title: string, score: number, starsEarned: number) => {
      updateProgress((p) => {
        const prev = p.completedGames[gameId] || { plays: 0, bestScore: 0 };
        return {
          ...p,
          totalStars: p.totalStars + starsEarned,
          completedGames: {
            ...p.completedGames,
            [gameId]: { plays: prev.plays + 1, bestScore: Math.max(prev.bestScore, score) },
          },
        };
      });
      logEvent('game_complete', { section: 'games', subject: 'general', itemId: gameId, itemTitle: title, score });
    },
    [logEvent, updateProgress]
  );

  const handleSubmitAttempt = (attempt: ExamAttempt, starsEarned: number) => {
    setAttempts((prev) => {
      const next = [attempt, ...prev];
      saveExamAttempts(next);
      return next;
    });
    updateProgress((p) => ({ ...p, totalStars: p.totalStars + starsEarned }));
    logEvent('exam_submit', {
      section: 'exams',
      subject: attempt.subject === 'math' ? 'math' : 'vietnamese',
      itemId: attempt.examId,
      itemTitle: attempt.examTitleVi,
      score: attempt.totalScore,
      durationSec: attempt.durationSeconds,
    });
  };

  const handleGradeAttempt = (attemptId: string, manualScore: number, feedback: string) => {
    setAttempts((prev) => {
      const next = prev.map((a) =>
        a.id === attemptId
          ? {
              ...a,
              manualScore,
              totalScore: Math.round((a.autoScore + manualScore) * 10) / 10,
              teacherFeedback: feedback,
              gradedBy: TEACHER_IDENTITY.fullNameUpper,
              status: 'teacher-graded' as const,
            }
          : a
      );
      saveExamAttempts(next);
      return next;
    });
  };

  const handleReloadFromBackup = () => {
    setProgress(loadProgress());
    setAttempts(loadExamAttempts());
    setCustomExams(loadCustomExams());
    setCustomQuestions(loadCustomQuestions());
    setAssignments(loadAssignments());
    setAnnouncements(loadAnnouncements());
    setLessonNotes(loadLessonNotes());
    setEvents(loadAnalyticsEvents());
  };

  const primaryNav: { id: AppSection; label: string }[] = [
    { id: 'home', label: 'Trang chủ' },
    { id: 'math', label: 'Toán 3' },
    { id: 'vietnamese', label: 'Tiếng Việt 3' },
    { id: 'games', label: 'Trò chơi' },
    { id: 'exams', label: 'Luyện đề' },
  ];

  const secondaryNav: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'english', label: 'Góc tiếng Anh', icon: Globe2 },
    { id: 'daily', label: 'Thử thách ngày', icon: Compass },
    { id: 'achievements', label: 'Thành tích', icon: Award },
    { id: 'teacher', label: 'Góc giáo viên', icon: GraduationCap },
    { id: 'parent', label: 'Góc phụ huynh', icon: HeartHandshake },
  ];

  const canViewAnalytics = role === 'teacher' || role === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* TOP BAR: Strictly 3 single-line zones with gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-sm font-extrabold text-white shadow-xs">
              3A
            </span>
            <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
              Math &amp; VN 3
            </span>
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Điều hướng chính">
            {primaryNav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`whitespace-nowrap text-sm font-bold transition cursor-pointer ${
                  section === item.id
                    ? 'text-sky-700 underline decoration-2 underline-offset-8'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action (Role Menu + Mobile Drawer toggle) */}
          <div className="relative flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRoleMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <UserCircle2 className="h-4 w-4 text-sky-600" />
              <span className="hidden sm:inline">{ROLE_LABELS[role]}</span>
              <span className="sm:hidden">Vai trò</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Mở menu"
              className="md:hidden rounded-xl border border-slate-200 p-2 text-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 top-12 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-40">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Chuyển vai trò sử dụng
                </div>
                {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleRoleChange(r)}
                    className={`w-full rounded-xl px-3 py-2 text-left text-xs font-bold transition cursor-pointer ${
                      role === r ? 'bg-sky-50 text-sky-800' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
                <div className="my-1.5 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    const next = !muted;
                    setMuted(next);
                    setSoundMuted(next);
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <span>Âm thanh hiệu ứng</span>
                  {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-sky-600" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {primaryNav.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`block w-full rounded-xl px-3 py-2 text-left text-sm font-bold ${
                  section === item.id ? 'bg-sky-50 text-sky-700' : 'text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Secondary Workspace Sub-Nav (Analytics visible ONLY for Teacher/Admin) */}
      <div className="border-b border-slate-200/80 bg-white/70 print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-1.5 shrink-0">
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    section === item.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {canViewAnalytics && (
              <button
                type="button"
                onClick={() => navigate('analytics')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  section === 'analytics'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5 text-sky-500" />
                <span>Thống kê website</span>
              </button>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-3 text-xs text-slate-500 shrink-0 whitespace-nowrap">
            <span>
              GV: <b className="text-slate-800">{TEACHER_IDENTITY.fullNameUpper}</b>
            </span>
            <span>·</span>
            <span className="font-mono-num font-bold text-amber-600">{progress.totalStars} ★</span>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 pt-7">
        {section === 'home' && (
          <HomePage
            onNavigate={navigate}
            progress={progress}
            announcements={announcements}
            assignments={assignments}
          />
        )}

        {section === 'math' && (
          <MathAdventure
            progress={progress}
            lessonNotes={lessonNotes}
            onCompleteLesson={handleCompleteMathLesson}
            onRecordAnswer={(ok, id, title) => handleRecordAnswer('math', ok, id, title)}
            onLessonOpen={(lesson) =>
              logEvent('lesson_view', {
                section: 'math',
                subject: 'math',
                itemId: lesson.id,
                itemTitle: `Bài ${lesson.number}: ${lesson.titleVi}`,
              })
            }
            onAudioPlay={(text) =>
              logEvent('audio_play', { section: 'math', subject: 'english', itemTitle: text.slice(0, 48) })
            }
          />
        )}

        {section === 'vietnamese' && (
          <VietnameseAdventure
            progress={progress}
            lessonNotes={lessonNotes}
            onCompleteLesson={handleCompleteVnLesson}
            onRecordAnswer={(ok, id, title) => handleRecordAnswer('vietnamese', ok, id, title)}
            onSaveWriting={handleSaveWriting}
            onLessonOpen={(lesson) =>
              logEvent('lesson_view', {
                section: 'vietnamese',
                subject: 'vietnamese',
                itemId: lesson.id,
                itemTitle: `Bài ${lesson.number}: ${lesson.titleVi}`,
              })
            }
            onAudioPlay={(text) =>
              logEvent('audio_play', { section: 'vietnamese', subject: 'vietnamese', itemTitle: text.slice(0, 48) })
            }
          />
        )}

        {section === 'english' && (
          <EnglishCorner
            progress={progress}
            onMarkVocabLearned={handleMarkVocabLearned}
            onVocabListen={(word) =>
              logEvent('vocabulary_listen', { section: 'english', subject: 'english', itemTitle: word })
            }
            onEarnStars={(stars) => updateProgress((p) => ({ ...p, totalStars: p.totalStars + stars }))}
          />
        )}

        {section === 'games' && (
          <LearningGames
            progress={progress}
            onGameStart={(gameId, title) =>
              logEvent('game_start', { section: 'games', subject: 'general', itemId: gameId, itemTitle: title })
            }
            onGameComplete={handleGameComplete}
          />
        )}

        {section === 'exams' && (
          <ExamMaster
            role={role}
            progress={progress}
            attempts={attempts}
            customExams={customExams}
            customQuestions={customQuestions}
            onStartExam={(exam) =>
              logEvent('exam_start', {
                section: 'exams',
                subject: exam.subject === 'math' ? 'math' : 'vietnamese',
                itemId: exam.id,
                itemTitle: exam.titleVi,
              })
            }
            onSubmitAttempt={handleSubmitAttempt}
            onAddCustomExam={(exam) => {
              setCustomExams((prev) => {
                const next = [exam, ...prev];
                saveCustomExams(next);
                return next;
              });
            }}
            onAddCustomQuestion={(q) => {
              setCustomQuestions((prev) => {
                const next = [q, ...prev];
                saveCustomQuestions(next);
                return next;
              });
            }}
            onGradeAttempt={handleGradeAttempt}
            onAudioPlay={(text) =>
              logEvent('audio_play', { section: 'exams', subject: 'english', itemTitle: text.slice(0, 48) })
            }
          />
        )}

        {section === 'daily' && (
          <DailyChallenge
            progress={progress}
            onCompleteDaily={(dateKey, starsEarned) => {
              updateProgress((p) => ({
                ...p,
                dailyChallengesDone: p.dailyChallengesDone.includes(dateKey)
                  ? p.dailyChallengesDone
                  : [...p.dailyChallengesDone, dateKey],
                totalStars: p.totalStars + starsEarned,
              }));
              logEvent('task_complete', { section: 'daily', subject: 'general', itemTitle: `Thử thách ngày ${dateKey}` });
            }}
            onRecordAnswer={(ok, id, title) => handleRecordAnswer('math', ok, id, title)}
            onAudioPlay={(text) =>
              logEvent('audio_play', { section: 'daily', subject: 'english', itemTitle: text.slice(0, 48) })
            }
          />
        )}

        {section === 'achievements' && <AchievementsView progress={progress} attempts={attempts} />}

        {section === 'teacher' && (
          <TeacherCorner
            progress={progress}
            attempts={attempts}
            assignments={assignments}
            announcements={announcements}
            lessonNotes={lessonNotes}
            onAddAssignment={(asg) => {
              setAssignments((prev) => {
                const next = [asg, ...prev];
                saveAssignments(next);
                return next;
              });
            }}
            onAddAnnouncement={(ann) => {
              setAnnouncements((prev) => {
                const next = [ann, ...prev];
                saveAnnouncements(next);
                return next;
              });
            }}
            onSaveLessonNote={(lessonId, note) => {
              setLessonNotes((prev) => {
                const next = { ...prev, [lessonId]: note };
                saveLessonNotes(next);
                return next;
              });
            }}
            onCommentWriting={handleCommentWriting}
            onNavigate={navigate}
            onReloadFromBackup={handleReloadFromBackup}
          />
        )}

        {section === 'parent' && (
          <ParentCorner
            progress={progress}
            attempts={attempts}
            assignments={assignments}
            onToggleParentConfirm={(id) => {
              setAssignments((prev) => {
                const next = prev.map((a) =>
                  a.id === id ? { ...a, parentConfirmed: !a.parentConfirmed } : a
                );
                saveAssignments(next);
                return next;
              });
              logEvent('parent_activity', { section: 'parent', subject: 'general', itemTitle: 'Phụ huynh xác nhận bài tập' });
            }}
            onAddParentNote={(text) => {
              updateProgress((p) => ({
                ...p,
                parentNotes: [
                  { id: `pn_${Date.now()}`, date: new Date().toISOString().slice(0, 10), text, confirmed: true },
                  ...p.parentNotes,
                ],
              }));
              logEvent('parent_activity', { section: 'parent', subject: 'general', itemTitle: 'Phụ huynh ghi chú học tập' });
            }}
          />
        )}

        {section === 'analytics' && canViewAnalytics && (
          <AnalyticsDashboard realEvents={events} progress={progress} attempts={attempts} />
        )}
      </main>

      {/* GLOBAL FOOTER WITH TEACHER TÁN THỊ DIỆP IDENTITY */}
      <footer className="mt-12 border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="font-extrabold text-slate-900">{TEACHER_IDENTITY.websiteName}</div>
            <div className="text-xs font-semibold text-sky-700 mt-0.5">
              {TEACHER_IDENTITY.websiteSubtitleVi} · {TEACHER_IDENTITY.websiteSubtitleEn}
            </div>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              {TEACHER_IDENTITY.curriculumLabel}
            </p>
          </div>

          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {TEACHER_IDENTITY.roleLabelVi} – {TEACHER_IDENTITY.roleLabelEn}
            </div>
            <div className="mt-1 text-base font-extrabold text-slate-900">
              {TEACHER_IDENTITY.fullNameUpper}
            </div>
            <p className="mt-1 text-xs text-slate-600">{TEACHER_IDENTITY.bioVi}</p>
            <p className="mt-0.5 text-xs italic font-semibold text-sky-700">{TEACHER_IDENTITY.signatureEn}</p>
          </div>

          <div className="md:text-right">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Thông tin lớp học</div>
            <div className="mt-1 text-sm font-bold text-slate-800">{TEACHER_IDENTITY.className}</div>
            <div className="text-xs text-slate-500">{TEACHER_IDENTITY.schoolYear}</div>
            <div className="mt-2 text-xs text-slate-400">
              Mọi đề thi, phiếu ôn tập &amp; báo cáo xuất Word/PDF/Excel đều gắn tên giáo viên {TEACHER_IDENTITY.fullNameUpper}.
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Robot MATHY Companion */}
      <MathyAssistant
        activeSection={section}
        studentName={progress.studentName}
        totalStars={progress.totalStars}
      />
    </div>
  );
}
