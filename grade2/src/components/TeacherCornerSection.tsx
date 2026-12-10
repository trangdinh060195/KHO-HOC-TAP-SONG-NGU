import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Monitor,
  PlusCircle,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import { DEFAULT_TEACHER_PROFILE, useLearning } from '../context/LearningContext';
import { ALL_MATH_LESSONS } from '../data/mathCurriculum';
import { ALL_VI_LESSONS } from '../data/vietnameseCurriculum';
import { playFeedbackSound, speakText } from '../lib/audio';
import {
  buildLearningReportDocument,
  buildWorksheetDocument,
  downloadWordDocument,
  printOfficialDocumentPdf,
} from '../lib/documentExport';
import { GENERATED_IMAGES, TEACHER_FULL_NAME } from '../types';
import { AdminAnalyticsDashboard } from './AdminAnalyticsDashboard';

type TeacherTab = 'profile' | 'lessons' | 'assignments' | 'analytics' | 'admin-analytics' | 'present';

export function TeacherCornerSection() {
  const {
    syncStatus,
    isAdmin,
    loginWithGoogle,
    progress,
    examAttempts,
    teacherProfile,
    updateTeacherProfile,
    teacherLessons,
    addTeacherLesson,
    deleteTeacherLesson,
    teacherAssignments,
    addTeacherAssignment,
    markAssignmentDone,
  } = useLearning();

  const [tab, setTab] = useState<TeacherTab>('profile');
  const [avatarBroken, setAvatarBroken] = useState(false);

  // Teacher Profile & Classroom Editor form state
  const [profAvatar, setProfAvatar] = useState(teacherProfile.avatarUrl);
  const [profTaglineVi, setProfTaglineVi] = useState(teacherProfile.taglineVi);
  const [profTaglineEn, setProfTaglineEn] = useState(teacherProfile.taglineEn);
  const [profBioVi, setProfBioVi] = useState(teacherProfile.bioVi);
  const [profBioEn, setProfBioEn] = useState(teacherProfile.bioEn);
  const [profClassroom, setProfClassroom] = useState(teacherProfile.classroomName);
  const [profSchool, setProfSchool] = useState(teacherProfile.schoolName);
  const [profYear, setProfYear] = useState(teacherProfile.academicYear);
  const [profNotice, setProfNotice] = useState(teacherProfile.classNoticeVi);
  const [avatarUploadError, setAvatarUploadError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setProfAvatar(teacherProfile.avatarUrl);
    setProfTaglineVi(teacherProfile.taglineVi);
    setProfTaglineEn(teacherProfile.taglineEn);
    setProfBioVi(teacherProfile.bioVi);
    setProfBioEn(teacherProfile.bioEn);
    setProfClassroom(teacherProfile.classroomName);
    setProfSchool(teacherProfile.schoolName);
    setProfYear(teacherProfile.academicYear);
    setProfNotice(teacherProfile.classNoticeVi);
    setAvatarBroken(false);
  }, [teacherProfile]);

  // Create custom bilingual question form
  const [subject, setSubject] = useState<'math' | 'vietnamese'>('math');
  const [topicName, setTopicName] = useState('Chủ đề 2: Phép cộng trong phạm vi 20');
  const [titleVi, setTitleVi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [difficulty, setDifficulty] = useState<'basic' | 'standard' | 'challenge'>('standard');
  const [questionVi, setQuestionVi] = useState('');
  const [questionEn, setQuestionEn] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanationVi, setExplanationVi] = useState('');
  const [explanationEn, setExplanationEn] = useState('');
  const [savedToast, setSavedToast] = useState('');

  // Create assignment form
  const [assignTitleVi, setAssignTitleVi] = useState('');
  const [assignTitleEn, setAssignTitleEn] = useState('');
  const [assignSubject, setAssignSubject] = useState<'math' | 'vietnamese' | 'bilingual'>('bilingual');
  const [assignTarget, setAssignTarget] = useState('Lớp 2 – Trường Tiểu học Lê Kim Lăng');
  const [assignDiff, setAssignDiff] = useState<'basic' | 'standard' | 'challenge'>('standard');
  const [assignDue, setAssignDue] = useState('2026-12-20');

  // Projector presentation state
  const [presenting, setPresenting] = useState(false);
  const [presentSubject, setPresentSubject] = useState<'math' | 'vietnamese'>('math');
  const [presentIdx, setPresentIdx] = useState(0);

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleVi.trim() || !titleEn.trim() || !questionVi.trim() || !questionEn.trim() || !optA.trim() || !optB.trim()) {
      return;
    }
    const opts = [optA, optB, optC].map((s) => s.trim()).filter(Boolean);
    await addTeacherLesson({
      subject,
      topicName,
      titleVi,
      titleEn,
      difficulty,
      questionVi,
      questionEn,
      options: opts,
      correctIndex: Math.min(opts.length - 1, correctIndex),
      explanationVi: explanationVi || 'Em hãy kiểm tra lại các bước tính toán nhé.',
      explanationEn: explanationEn || 'Check each step carefully.',
    });
    setTitleVi('');
    setTitleEn('');
    setQuestionVi('');
    setQuestionEn('');
    setOptA('');
    setOptB('');
    setOptC('');
    setExplanationVi('');
    setExplanationEn('');
    setSavedToast('Đã lưu bài tập song ngữ mới thành công!');
    playFeedbackSound('correct');
    setTimeout(() => setSavedToast(''), 3000);
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitleVi.trim() || !assignTitleEn.trim()) return;
    await addTeacherAssignment({
      titleVi: assignTitleVi,
      titleEn: assignTitleEn,
      subject: assignSubject,
      targetGroup: assignTarget,
      difficulty: assignDiff,
      dueDate: assignDue,
    });
    setAssignTitleVi('');
    setAssignTitleEn('');
    setSavedToast('Đã giao nhiệm vụ học tập mới!');
    playFeedbackSound('correct');
    setTimeout(() => setSavedToast(''), 3000);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setAvatarUploadError('Vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarUploadError('Ảnh quá lớn (tối đa 5MB). Vui lòng chọn ảnh nhỏ hơn.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 200;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = Math.max(0, (img.height - minSide) * 0.25);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        if (compressed.length > 58000) {
          setProfAvatar(canvas.toDataURL('image/jpeg', 0.58));
        } else {
          setProfAvatar(compressed);
        }
        setAvatarBroken(false);
      };
      img.onerror = () => setAvatarUploadError('Không đọc được tệp ảnh. Vui lòng thử ảnh khác.');
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateTeacherProfile({
        avatarUrl: profAvatar,
        taglineVi: profTaglineVi,
        taglineEn: profTaglineEn,
        bioVi: profBioVi,
        bioEn: profBioEn,
        classroomName: profClassroom,
        schoolName: profSchool,
        academicYear: profYear,
        classNoticeVi: profNotice,
      });
      setSavedToast(
        res.syncedToCloud
          ? `Đã cập nhật và đồng bộ hồ sơ cô ${TEACHER_FULL_NAME} lên hệ thống cho toàn lớp!`
          : `Đã lưu cập nhật hồ sơ cô ${TEACHER_FULL_NAME} trên thiết bị này (đăng nhập tài khoản quản trị để đồng bộ trực tuyến).`
      );
      playFeedbackSound('correct');
      setTimeout(() => setSavedToast(''), 4000);
    } finally {
      setSavingProfile(false);
    }
  };

  const exportCsvReport = () => {
    const accuracy =
      progress.totalAnswered > 0
        ? Math.round((progress.correctAnswers / progress.totalAnswered) * 100)
        : 100;
    const rows = [
      ['Giáo viên phụ trách – Teacher', TEACHER_FULL_NAME, 'Lớp học', teacherProfile.classroomName, 'Trường học', teacherProfile.schoolName, ''],
      ['Học sinh', 'Tổng sao', 'Bài Toán hoàn thành', 'Bài Tiếng Việt hoàn thành', 'Câu đúng', 'Tỉ lệ %', 'Từ Tiếng Anh'],
      [
        progress.displayName,
        String(progress.stars),
        `${progress.completedMathLessons.length}/36`,
        `${progress.completedViLessons.length}/10`,
        String(progress.correctAnswers),
        `${accuracy}%`,
        String(progress.learnedVocabIds.length),
      ],
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-lop2-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Fullscreen Classroom Projector Overlay
  if (presenting) {
    const mathItem = ALL_MATH_LESSONS[presentIdx % ALL_MATH_LESSONS.length];
    const viItem = ALL_VI_LESSONS[presentIdx % ALL_VI_LESSONS.length];

    return (
      <div className="fixed inset-0 z-50 bg-[#0F172A] text-white p-6 sm:p-12 flex flex-col justify-between overflow-y-auto">
        <div className="flex items-center justify-between gap-4 border-b border-slate-700 pb-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold text-sky-300">
              Trình chiếu Lớp học · GV phụ trách: {TEACHER_FULL_NAME}
            </span>
            <div className="flex gap-1 bg-slate-800 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setPresentSubject('math');
                  setPresentIdx(0);
                }}
                className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                  presentSubject === 'math' ? 'bg-sky-500 text-white' : 'text-slate-300'
                }`}
              >
                Toán 2
              </button>
              <button
                type="button"
                onClick={() => {
                  setPresentSubject('vietnamese');
                  setPresentIdx(0);
                }}
                className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                  presentSubject === 'vietnamese' ? 'bg-orange-500 text-white' : 'text-slate-300'
                }`}
              >
                Tiếng Việt 2
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPresenting(false)}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Thoát trình chiếu / Exit</span>
          </button>
        </div>

        <div className="max-w-4xl mx-auto w-full py-10 space-y-8">
          {presentSubject === 'math' ? (
            <>
              <div className="space-y-2">
                <p className="text-sky-300 text-sm font-semibold">Toán 2 – Tập một · Kết nối tri thức</p>
                <h2 className="text-3xl sm:text-5xl font-extrabold">{mathItem.titleVi}</h2>
                <p className="text-xl sm:text-2xl italic text-sky-200">{mathItem.titleEn}</p>
              </div>
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-8 space-y-4">
                <p className="text-2xl sm:text-3xl font-bold leading-snug">
                  🇻🇳 {mathItem.questions[0]?.questionVi}
                </p>
                <div className="flex items-center justify-between gap-4">
                  <p className="text-xl sm:text-2xl italic text-sky-200">
                    🇬🇧 {mathItem.questions[0]?.questionEn}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakText(mathItem.questions[0]?.questionEn || '', 'en-US')}
                    className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold inline-flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>Listen</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <p className="text-orange-300 text-sm font-semibold">Tiếng Việt 2 – Tập một · Tuần {viItem.week}</p>
                <h2 className="text-3xl sm:text-5xl font-extrabold">{viItem.titleVi}</h2>
                <p className="text-xl sm:text-2xl italic text-sky-200">{viItem.titleEn}</p>
              </div>
              <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-8 space-y-4">
                <p className="text-xl sm:text-2xl leading-relaxed text-slate-100">
                  {viItem.readingSentences.slice(0, 2).join(' ')}
                </p>
                <div className="pt-4 border-t border-slate-700 space-y-2">
                  <p className="text-xl font-bold text-amber-200">🇻🇳 {viItem.readingQuestions[0]?.questionVi}</p>
                  <p className="text-lg italic text-sky-200">🇬🇧 {viItem.readingQuestions[0]?.questionEn}</p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-700 pt-4">
          <button
            type="button"
            onClick={() => setPresentIdx((i) => Math.max(0, i - 1))}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-semibold cursor-pointer"
          >
            ← Bài trước / Previous
          </button>
          <span className="font-mono text-sm text-slate-400">
            Slide {presentIdx + 1} / {presentSubject === 'math' ? ALL_MATH_LESSONS.length : ALL_VI_LESSONS.length}
          </span>
          <button
            type="button"
            onClick={() => setPresentIdx((i) => i + 1)}
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 font-semibold cursor-pointer"
          >
            Bài tiếp theo / Next →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-sky-200 bg-sky-50 shrink-0 flex items-center justify-center">
            {!avatarBroken && teacherProfile.avatarUrl ? (
              <img
                src={teacherProfile.avatarUrl}
                alt={`Cô giáo ${TEACHER_FULL_NAME}`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarBroken(true)}
                className="w-full h-full object-cover object-[50%_15%]"
              />
            ) : (
              <span className="font-display text-xl font-extrabold text-sky-800">TT</span>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-sky-700">
              Góc Giáo Viên – Teacher Corner · {teacherProfile.classroomName}, {teacherProfile.schoolName}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Giáo viên phụ trách: {TEACHER_FULL_NAME}
            </h2>
            <p className="text-sm text-slate-700 mt-0.5">{teacherProfile.taglineVi}</p>
            <p className="text-xs italic text-sky-800 mt-0.5">{teacherProfile.taglineEn}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setTab('admin-analytics')}
              className="px-4 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Thống kê Website (Admin)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setPresenting(true)}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Monitor className="w-4 h-4" />
            <span>Trình chiếu màn hình lớn / Present</span>
          </button>
        </div>
      </div>

      {/* Explicit Cloud Sync vs Local Demo Notice */}
      {syncStatus === 'local' && (
        <div className="no-print bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-amber-950">
            <strong>Chế độ lưu cục bộ (Demo):</strong> Dữ liệu đang lưu trên trình duyệt này. Đăng nhập Google để đồng bộ trực tuyến lên cơ sở dữ liệu Firebase.
          </p>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Đăng nhập đồng bộ / Sign In
          </button>
        </div>
      )}

      {/* Teacher Sub-tabs */}
      <div className="no-print flex flex-wrap gap-1.5 p-1.5 bg-slate-100 rounded-xl">
        {(
          [
            ['profile', '1. Hồ sơ Giáo viên & Lớp học'],
            ['lessons', '2. Tạo bài tập song ngữ'],
            ['assignments', '3. Giao nhiệm vụ'],
            ['analytics', '4. Kết quả & Xuất báo cáo'],
            ['admin-analytics', '5. Thống kê Website (Admin)'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
              tab === id ? 'bg-white text-sky-800 shadow-sm' : 'text-slate-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {savedToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
          {savedToast}
        </div>
      )}

      {/* TAB 0: TEACHER PROFILE & CLASSROOM IDENTITY EDITOR */}
      {tab === 'profile' && (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Live Dignified Preview Card */}
          <div className="lg:col-span-5 bg-white border border-sky-200 rounded-2xl p-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-sky-700">Xem trước hiển thị trên Website · Live Preview</p>
              <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                Thẻ giới thiệu Giáo viên phụ trách
              </h3>
            </div>

            <div className="rounded-2xl bg-sky-50/60 border border-sky-200 p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border border-sky-200 bg-white shrink-0 flex items-center justify-center">
                  {!avatarBroken && profAvatar ? (
                    <img
                      src={profAvatar}
                      alt={`Ảnh đại diện cô ${TEACHER_FULL_NAME}`}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarBroken(true)}
                      className="w-full h-full object-cover object-[50%_15%]"
                    />
                  ) : (
                    <span className="font-display text-2xl font-extrabold text-sky-800">TT</span>
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-semibold text-sky-700">Giáo viên phụ trách – Teacher</p>
                  <p className="text-xl font-extrabold text-slate-900 leading-tight">{TEACHER_FULL_NAME}</p>
                  <p className="text-xs italic text-sky-800">{profTaglineEn}</p>
                </div>
              </div>
              <p className="text-sm font-semibold text-slate-800">{profTaglineVi}</p>
              <p className="text-xs text-slate-700 leading-relaxed">{profBioVi}</p>
              <div className="pt-3 border-t border-sky-200/80 text-xs text-slate-600 space-y-1">
                <p>
                  <strong className="text-slate-800">Lớp học:</strong> {profClassroom}
                </p>
                <p>
                  <strong className="text-slate-800">Trường học:</strong> {profSchool} ({profYear})
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600 space-y-1.5">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-sky-700" />
                <span>Nhận diện thống nhất trên toàn website</span>
              </p>
              <p>
                Họ tên <strong>{TEACHER_FULL_NAME}</strong> được đồng bộ cố định tại Trang chủ, Phần giới thiệu website, Góc giáo viên, Khu vực thông tin lớp học, Chân trang (Footer) và tất cả Đề kiểm tra / Phiếu ôn tập / Báo cáo xuất ra Word &amp; PDF.
              </p>
            </div>
          </div>

          {/* Right: Update Avatar & Intro Form */}
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Cập nhật ảnh đại diện &amp; Thông tin giới thiệu
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Giáo viên có thể tải ảnh đại diện mới, chỉnh sửa lời giới thiệu và thông tin lớp học bất kỳ lúc nào.
              </p>
            </div>

            {/* Locked Official Teacher Name */}
            <div className="rounded-xl bg-sky-50/70 border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="block text-xs font-semibold text-sky-800">Họ tên giáo viên chính thức (cố định dấu tiếng Việt)</span>
                <span className="text-base font-extrabold text-slate-900">{TEACHER_FULL_NAME}</span>
              </div>
              <span className="text-xs text-sky-800 font-semibold">Đã khóa nhận diện</span>
            </div>

            {/* Avatar Upload Controls */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700">Ảnh đại diện giáo viên · Teacher Portrait</span>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                  <Camera className="w-4 h-4" />
                  <span>Tải ảnh từ máy (JPG/PNG)</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setProfAvatar(GENERATED_IMAGES.teacherAvatar);
                    setAvatarBroken(false);
                    setAvatarUploadError('');
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-sky-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Dùng ảnh minh họa mặc định</span>
                </button>
              </div>
              <input
                type="url"
                value={profAvatar.startsWith('data:') ? '' : profAvatar}
                onChange={(e) => {
                  setProfAvatar(e.target.value);
                  setAvatarBroken(false);
                }}
                placeholder="Hoặc dán liên kết ảnh HTTPS (https://...)"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs"
              />
              {avatarUploadError && <p className="text-xs font-semibold text-orange-700">{avatarUploadError}</p>}
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Thông điệp đồng hành (Tiếng Việt)</span>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={profTaglineVi}
                  onChange={(e) => setProfTaglineVi(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Khẩu hiệu song ngữ (English)</span>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={profTaglineEn}
                  onChange={(e) => setProfTaglineEn(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-sky-300 text-sm"
                />
              </label>
            </div>

            <label className="text-xs font-semibold text-slate-700 space-y-1 block">
              <span>Giới thiệu giáo viên (Tiếng Việt)</span>
              <textarea
                rows={3}
                required
                maxLength={600}
                value={profBioVi}
                onChange={(e) => setProfBioVi(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </label>

            <label className="text-xs font-semibold text-slate-700 space-y-1 block">
              <span>Teacher Introduction (English)</span>
              <textarea
                rows={2}
                required
                maxLength={600}
                value={profBioEn}
                onChange={(e) => setProfBioEn(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-sky-300 text-sm"
              />
            </label>

            <div className="grid sm:grid-cols-3 gap-3">
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Tên lớp học</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={profClassroom}
                  onChange={(e) => setProfClassroom(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Trường học</span>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={profSchool}
                  onChange={(e) => setProfSchool(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Năm học</span>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={profYear}
                  onChange={(e) => setProfYear(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </label>
            </div>

            <label className="text-xs font-semibold text-slate-700 space-y-1 block">
              <span>Lời nhắn lớp học hằng tuần · Classroom Notice</span>
              <input
                type="text"
                maxLength={300}
                value={profNotice}
                onChange={(e) => setProfNotice(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setProfAvatar(DEFAULT_TEACHER_PROFILE.avatarUrl);
                  setProfTaglineVi(DEFAULT_TEACHER_PROFILE.taglineVi);
                  setProfTaglineEn(DEFAULT_TEACHER_PROFILE.taglineEn);
                  setProfBioVi(DEFAULT_TEACHER_PROFILE.bioVi);
                  setProfBioEn(DEFAULT_TEACHER_PROFILE.bioEn);
                  setProfClassroom(DEFAULT_TEACHER_PROFILE.classroomName);
                  setProfSchool(DEFAULT_TEACHER_PROFILE.schoolName);
                  setProfYear(DEFAULT_TEACHER_PROFILE.academicYear);
                  setProfNotice(DEFAULT_TEACHER_PROFILE.classNoticeVi);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-400 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Khôi phục nội dung mẫu
              </button>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{savingProfile ? 'Đang lưu...' : 'Lưu hồ sơ Giáo viên'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 1: CREATE & MANAGE CUSTOM BILINGUAL QUESTIONS */}
      {tab === 'lessons' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateLesson} className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-sky-600" />
              <span>Tạo câu hỏi / bài tập song ngữ mới</span>
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Môn học · Subject</span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value as 'math' | 'vietnamese')}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="math">Toán 2 – Mathematics</option>
                  <option value="vietnamese">Tiếng Việt 2 – Vietnamese</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700 space-y-1 block">
                <span>Mức độ · Difficulty</span>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'basic' | 'standard' | 'challenge')}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                >
                  <option value="basic">Cơ bản / Basic</option>
                  <option value="standard">Tiêu chuẩn / Standard</option>
                  <option value="challenge">Nâng cao / Challenge</option>
                </select>
              </label>
            </div>

            <input
              type="text"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              maxLength={120}
              placeholder="Tên chủ đề (VD: Chủ đề 4 - Phép cộng có nhớ)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={titleVi}
                onChange={(e) => setTitleVi(e.target.value)}
                maxLength={140}
                placeholder="Tiêu đề bài (Tiếng Việt) *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                maxLength={140}
                placeholder="Lesson Title (English) *"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <textarea
              rows={2}
              required
              value={questionVi}
              onChange={(e) => setQuestionVi(e.target.value)}
              maxLength={320}
              placeholder="🇻🇳 Nội dung câu hỏi bằng Tiếng Việt *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <textarea
              rows={2}
              required
              value={questionEn}
              onChange={(e) => setQuestionEn(e.target.value)}
              maxLength={320}
              placeholder="🇬🇧 Corresponding English question (required for bilingual compliance) *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-sky-300 text-sm"
            />

            <div className="grid sm:grid-cols-3 gap-2">
              <input type="text" required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Đáp án A *" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Đáp án B *" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="text" value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Đáp án C" className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>

            <label className="text-xs font-semibold text-slate-700 flex items-center gap-3">
              <span>Đáp án đúng / Correct option:</span>
              <select
                value={correctIndex}
                onChange={(e) => setCorrectIndex(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm"
              >
                <option value={0}>Đáp án A</option>
                <option value={1}>Đáp án B</option>
                <option value={2}>Đáp án C</option>
              </select>
            </label>

            <div className="grid sm:grid-cols-2 gap-3">
              <input type="text" value={explanationVi} onChange={(e) => setExplanationVi(e.target.value)} placeholder="Giải thích tiếng Việt" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="text" value={explanationEn} onChange={(e) => setExplanationEn(e.target.value)} placeholder="English explanation" className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm cursor-pointer"
            >
              Lưu vào ngân hàng câu hỏi / Save Question
            </button>
          </form>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-900">
                Bài tập giáo viên đã tạo ({teacherLessons.length})
              </h3>
              {teacherLessons.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      downloadWordDocument(
                        buildWorksheetDocument(
                          'PHIẾU ÔN TẬP SONG NGỮ LỚP 2 (BÀI TẬP GIÁO VIÊN SOẠN)',
                          'Grade 2 Custom Bilingual Practice Worksheet',
                          teacherLessons,
                          teacherProfile
                        )
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Xuất Word</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      printOfficialDocumentPdf(
                        buildWorksheetDocument(
                          'PHIẾU ÔN TẬP SONG NGỮ LỚP 2 (BÀI TẬP GIÁO VIÊN SOẠN)',
                          'Grade 2 Custom Bilingual Practice Worksheet',
                          teacherLessons,
                          teacherProfile
                        )
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>In / PDF</span>
                  </button>
                </div>
              )}
            </div>
            {teacherLessons.length === 0 ? (
              <p className="text-sm text-slate-500">
                Chưa có câu hỏi tùy chỉnh. Hãy tạo câu hỏi song ngữ đầu tiên ở bên trái!
              </p>
            ) : (
              <div className="space-y-3">
                {teacherLessons.map((item) => (
                  <div key={item.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-sky-700 font-semibold">
                          {item.subject === 'math' ? 'Toán 2' : 'Tiếng Việt 2'} · {item.difficulty}
                        </p>
                        <h4 className="font-bold text-slate-900 text-sm">{item.titleVi}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteTeacherLesson(item.id)}
                        aria-label="Xóa câu hỏi"
                        className="p-1.5 rounded-lg hover:bg-orange-100 text-slate-500 hover:text-orange-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-800">🇻🇳 {item.questionVi}</p>
                    <p className="text-xs italic text-sky-800">🇬🇧 {item.questionEn}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS */}
      {tab === 'assignments' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form onSubmit={handleCreateAssignment} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Giao nhiệm vụ học tập mới</h3>
            <input type="text" required value={assignTitleVi} onChange={(e) => setAssignTitleVi(e.target.value)} maxLength={160} placeholder="Nội dung nhiệm vụ (Tiếng Việt) *" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
            <input type="text" required value={assignTitleEn} onChange={(e) => setAssignTitleEn(e.target.value)} maxLength={160} placeholder="Assignment description (English) *" className="w-full px-3.5 py-2.5 rounded-xl border border-sky-300 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={assignSubject} onChange={(e) => setAssignSubject(e.target.value as 'math' | 'vietnamese' | 'bilingual')} className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                <option value="bilingual">Song ngữ (Toán + TV)</option>
                <option value="math">Toán 2</option>
                <option value="vietnamese">Tiếng Việt 2</option>
              </select>
              <select value={assignDiff} onChange={(e) => setAssignDiff(e.target.value as 'basic' | 'standard' | 'challenge')} className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm">
                <option value="basic">Cơ bản</option>
                <option value="standard">Tiêu chuẩn</option>
                <option value="challenge">Nâng cao</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input type="text" value={assignTarget} onChange={(e) => setAssignTarget(e.target.value)} placeholder="Nhóm / Học sinh" className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="date" value={assignDue} onChange={(e) => setAssignDue(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 text-sm" />
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm cursor-pointer">
              Giao nhiệm vụ / Assign Task
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Danh sách nhiệm vụ đã giao ({teacherAssignments.length})</h3>
            <div className="space-y-3">
              {teacherAssignments.map((a) => (
                <div key={a.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {a.targetGroup} · Hạn: {a.dueDate} · Mức: {a.difficulty}
                    </p>
                    <p className="font-bold text-slate-900 text-sm mt-0.5">🇻🇳 {a.titleVi}</p>
                    <p className="text-xs italic text-sky-800">🇬🇧 {a.titleEn}</p>
                  </div>
                  {a.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Hoàn thành
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markAssignmentDone(a.id)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      Đánh dấu xong
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ANALYTICS & CSV EXPORT */}
      {tab === 'analytics' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Theo dõi tiến độ &amp; Phân tích lỗi sai</h3>
              <p className="text-xs italic text-sky-800">
                Student Progress Overview &amp; Exportable Reports · Giáo viên phụ trách: {TEACHER_FULL_NAME}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadWordDocument(buildLearningReportDocument(progress, examAttempts, teacherProfile))
                }
                className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" />
                <span>Xuất báo cáo Word (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  printOfficialDocumentPdf(buildLearningReportDocument(progress, examAttempts, teacherProfile))
                }
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                <span>In / Xuất PDF</span>
              </button>
              <button
                type="button"
                onClick={exportCsvReport}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Xuất CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 pr-4">Học sinh</th>
                  <th className="py-3 px-4">Toán 2</th>
                  <th className="py-3 px-4">Tiếng Việt 2</th>
                  <th className="py-3 px-4">Đúng / Tổng</th>
                  <th className="py-3 px-4">Từ Tiếng Anh</th>
                  <th className="py-3 pl-4">Sao</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                <tr className="border-b border-slate-100">
                  <td className="py-3.5 pr-4 font-sans font-bold text-slate-900">{progress.displayName}</td>
                  <td className="py-3.5 px-4 text-sky-700">{progress.completedMathLessons.length}/36</td>
                  <td className="py-3.5 px-4 text-orange-700">{progress.completedViLessons.length}/10</td>
                  <td className="py-3.5 px-4 text-emerald-700">{progress.correctAnswers}/{progress.totalAnswered}</td>
                  <td className="py-3.5 px-4">{progress.learnedVocabIds.length}</td>
                  <td className="py-3.5 pl-4 font-bold text-amber-700">{progress.stars}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="rounded-xl bg-orange-50/70 border border-orange-200 p-5 space-y-2">
            <h4 className="font-bold text-orange-950 text-sm">Nội dung học sinh cần rèn thêm (Lỗi sai ghi nhận):</h4>
            {progress.weakTopics.length === 0 ? (
              <p className="text-sm text-emerald-800">
                Hiện tại chưa ghi nhận lỗi sai lặp lại. Học sinh đang làm bài rất chắc chắn!
              </p>
            ) : (
              <p className="text-sm text-orange-900">
                Các mục cần ôn tập: {progress.weakTopics.join(' · ')}
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ADMIN-ONLY WEBSITE ANALYTICS DASHBOARD */}
      {tab === 'admin-analytics' && <AdminAnalyticsDashboard />}
    </div>
  );
}
