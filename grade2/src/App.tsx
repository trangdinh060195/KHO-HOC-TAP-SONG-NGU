import React from 'react';
import {
  Award,
  GraduationCap,
  HeartHandshake,
  LogIn,
  LogOut,
  Search,
  Star,
  Target,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearningProvider, useLearning } from './context/LearningContext';
import { HomeSection } from './components/HomeSection';
import { MathAdventureSection } from './components/MathAdventureSection';
import { VietnameseAdventureSection } from './components/VietnameseAdventureSection';
import { EnglishCornerSection } from './components/EnglishCornerSection';
import { LearningGamesSection } from './components/LearningGamesSection';
import { DailyChallengeSection } from './components/DailyChallengeSection';
import { AchievementsSection } from './components/AchievementsSection';
import { TeacherCornerSection } from './components/TeacherCornerSection';
import { ParentCornerSection } from './components/ParentCornerSection';
import { ExamChallengeSection } from './components/ExamChallengeSection';
import { MathyAssistant } from './components/MathyAssistant';
import { AppSection, TEACHER_FULL_NAME } from './types';

function AppShell() {
  const {
    section,
    setSection,
    lang,
    setLang,
    soundOn,
    toggleSound,
    user,
    syncStatus,
    loginWithGoogle,
    logout,
    progress,
    teacherProfile,
    searchQuery,
    setSearchQuery,
  } = useLearning();

  const navItems: { id: AppSection; vi: string; en: string }[] = [
    { id: 'home', vi: 'Trang chủ', en: 'Home' },
    { id: 'math', vi: 'Toán học', en: 'Math' },
    { id: 'vietnamese', vi: 'Tiếng Việt', en: 'Vietnamese' },
    { id: 'english', vi: 'Tiếng Anh', en: 'English' },
    { id: 'games', vi: 'Trò chơi', en: 'Games' },
  ];

  const handleNav = (id: AppSection) => {
    setSection(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFCFF] text-slate-900">
      {/* Strict 3-Zone Top Navigation Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-display text-base sm:text-lg font-extrabold tracking-tight text-sky-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            MATH &amp; VIETNAMESE ADVENTURE
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  section === item.id
                    ? 'border-sky-600 text-sky-900'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {lang === 'vi' ? item.vi : item.en}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleNav('daily')}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {lang === 'vi' ? 'Thử thách ngày' : 'Daily Challenge'}
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Utility & Quick Portal Bar (below header) */}
      <div className="bg-sky-50/70 border-b border-sky-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Mobile primary nav + secondary portals */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex md:hidden items-center gap-1 mr-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    section === item.id ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {lang === 'vi' ? item.vi : item.en}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleNav('practice')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                section === 'practice' ? 'bg-sky-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:border-sky-300'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Luyện tập' : 'Practice'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('exams')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                section === 'exams'
                  ? 'bg-orange-600 text-white'
                  : 'bg-orange-50 text-orange-900 border border-orange-200 hover:border-orange-400'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Đấu trường thi' : 'Exam Challenge'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('achievements')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                section === 'achievements' ? 'bg-amber-500 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-300'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Thành tích' : 'Achievements'}</span>
              <span className="font-mono text-amber-600 font-bold inline-flex items-center gap-0.5 ml-0.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                {progress.stars}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('teacher')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                section === 'teacher' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-400'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Giáo viên' : 'Teacher'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('parent')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                section === 'parent' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Phụ huynh' : 'Parent'}</span>
            </button>
          </div>

          {/* Right Utilities: Search, Language Toggle, Sound Toggle, Google Cloud Sync */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'vi' ? 'Tìm bài học...' : 'Search lessons...'}
                className="pl-8 pr-3 py-1.5 w-40 sm:w-48 rounded-lg bg-white border border-slate-200 text-xs focus:border-sky-400 focus:outline-none"
              />
            </div>

            {/* Bilingual Language Switcher */}
            <div className="flex p-0.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang('vi')}
                className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap ${
                  lang === 'vi' ? 'bg-sky-600 text-white' : 'text-slate-600'
                }`}
              >
                VIỆT NAM
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap ${
                  lang === 'en' ? 'bg-sky-600 text-white' : 'text-slate-600'
                }`}
              >
                ENGLISH
              </button>
            </div>

            {/* Audio Toggle */}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-sky-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5 text-sky-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
              <span>{soundOn ? 'Âm thanh' : 'Tắt âm'}</span>
            </button>

            {/* Firebase Cloud Sync Auth Button */}
            {user ? (
              <button
                type="button"
                onClick={logout}
                title="Đăng xuất tài khoản đồng bộ"
                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>{user.displayName?.split(' ')[0] || 'Đã đồng bộ'}</span>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={loginWithGoogle}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-sky-200 hover:bg-sky-50 text-sky-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{syncStatus === 'local' ? 'Lưu đám mây' : 'Đăng nhập'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 pb-24">
        {section === 'home' && <HomeSection />}
        {section === 'math' && <MathAdventureSection />}
        {section === 'practice' && <MathAdventureSection practiceOnly />}
        {section === 'exams' && <ExamChallengeSection />}
        {section === 'vietnamese' && <VietnameseAdventureSection />}
        {section === 'english' && <EnglishCornerSection />}
        {section === 'games' && <LearningGamesSection />}
        {section === 'daily' && <DailyChallengeSection />}
        {section === 'achievements' && <AchievementsSection />}
        {section === 'teacher' && <TeacherCornerSection />}
        {section === 'parent' && <ParentCornerSection />}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-slate-600">
          <div className="space-y-1">
            <p className="font-bold text-slate-900 text-sm">
              MATH &amp; VIETNAMESE ADVENTURE – Cùng học, cùng khám phá
            </p>
            <p>
              Học vui mỗi ngày – Tự tin vươn xa! · Learn with joy – Grow with confidence!
            </p>
            <p className="text-slate-700 font-semibold pt-0.5">
              Giáo viên phụ trách – Teacher: <span className="text-sky-800">{TEACHER_FULL_NAME}</span> ·{' '}
              <span className="italic font-normal text-sky-800">Your teacher – {TEACHER_FULL_NAME}</span>
            </p>
          </div>
          <div className="md:text-right space-y-1 text-slate-500">
            <p className="font-semibold text-slate-700">
              {teacherProfile.classroomName}, {teacherProfile.schoolName} · {teacherProfile.academicYear}
            </p>
            <p>
              Bám sát Chương trình GDPT 2018 · Toán 2 &amp; Tiếng Việt 2 Tập một (Kết nối tri thức với cuộc sống)
            </p>
          </div>
        </div>
      </footer>

      {/* Floating MATHY Robot Assistant */}
      <MathyAssistant />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LearningProvider>
        <AppShell />
      </LearningProvider>
    </ErrorBoundary>
  );
}
