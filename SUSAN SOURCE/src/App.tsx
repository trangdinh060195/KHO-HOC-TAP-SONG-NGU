import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Gamepad2,
  Globe,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Square,
  Target,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HelpMaterialsModal } from './components/HelpMaterialsModal';
import { RoboCharacter } from './components/RoboCharacter';
import { SubtitlePanel } from './components/SubtitlePanel';
import { useRoboLiveSession } from './hooks/useRoboLiveSession';
import {
  CHALLENGE_LEVELS,
  LEARNING_MODES,
  MODE_ORDER,
  SPEECH_SPEED_OPTIONS,
  VOICE_ACCENT_OPTIONS,
  VOICE_OPTIONS,
  type ChallengeLevel,
  type LearningMode,
  type LearningReportData,
  type RoboVoiceName,
  type SpeechSpeed,
  type StudentGrade,
  type TeacherMaterial,
  type TextbookSeries,
  type VoiceAccent,
} from './types/tutor';

const MATERIALS_STORAGE_KEY = 'susan_teacher_materials_v2';
const TEXTBOOK_STORAGE_KEY = 'susan_textbook_series_v2';
const ACCENT_STORAGE_KEY = 'susan_voice_accent_v2';
const SPEED_STORAGE_KEY = 'susan_speech_speed_v2';

function ModeIcon({ mode, className }: { mode: LearningMode; className?: string }) {
  if (mode === 'math') return <Calculator className={className} aria-hidden="true" />;
  if (mode === 'vietnamese') return <BookOpen className={className} aria-hidden="true" />;
  if (mode === 'english') return <Globe className={className} aria-hidden="true" />;
  if (mode === 'games') return <Gamepad2 className={className} aria-hidden="true" />;
  if (mode === 'challenge') return <Target className={className} aria-hidden="true" />;
  return <ClipboardCheck className={className} aria-hidden="true" />;
}

export default function App() {
  const [mode, setMode] = useState<LearningMode>('math');
  const [challengeLevel, setChallengeLevel] = useState<ChallengeLevel>('recognize');
  const [grade, setGrade] = useState<StudentGrade>(2);
  const [voiceName, setVoiceName] = useState<RoboVoiceName>('Zephyr');
  const [voiceAccent, setVoiceAccent] = useState<VoiceAccent>(() => {
    try {
      const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
      return saved === 'central' ? 'central' : 'standard';
    } catch {
      return 'standard';
    }
  });
  const [speechSpeed, setSpeechSpeed] = useState<SpeechSpeed>(() => {
    try {
      const saved = localStorage.getItem(SPEED_STORAGE_KEY);
      return saved === 'slow' || saved === 'fast' ? saved : 'normal';
    } catch {
      return 'normal';
    }
  });
  const [textOnlyMode, setTextOnlyMode] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const [textbook, setTextbook] = useState<TextbookSeries>(() => {
    try {
      const saved = localStorage.getItem(TEXTBOOK_STORAGE_KEY);
      return saved === 'gdpt2018' ? 'gdpt2018' : 'knttvcs';
    } catch {
      return 'knttvcs';
    }
  });

  const [teacherMaterials, setTeacherMaterials] = useState<TeacherMaterial[]>(() => {
    try {
      const saved = localStorage.getItem(MATERIALS_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [report, setReport] = useState<LearningReportData | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TEXTBOOK_STORAGE_KEY, textbook);
    } catch {
      // Ignore storage quota errors
    }
  }, [textbook]);

  useEffect(() => {
    try {
      localStorage.setItem(MATERIALS_STORAGE_KEY, JSON.stringify(teacherMaterials));
    } catch {
      // Ignore storage quota errors
    }
  }, [teacherMaterials]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, voiceAccent);
    } catch {
      // Ignore storage quota errors
    }
  }, [voiceAccent]);

  useEffect(() => {
    try {
      localStorage.setItem(SPEED_STORAGE_KEY, speechSpeed);
    } catch {
      // Ignore storage quota errors
    }
  }, [speechSpeed]);

  const {
    phase,
    emotion,
    isMicMuted,
    isSoundEnabled,
    setIsSoundEnabled,
    volume,
    setVolume,
    micLevel,
    roboLevel,
    isThinking,
    replayingId,
    isReplayLoading,
    hasReplayableReply,
    errorMessage,
    transcripts,
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    toggleMic,
    sendTextMessage,
    sendImageMessage,
    replayMessage,
    replayLastReply,
    clearTranscripts,
  } = useRoboLiveSession({
    mode,
    challengeLevel,
    grade,
    voiceName,
    voiceAccent,
    speechSpeed,
    textbook,
    teacherMaterials,
    textOnlyMode,
  });

  const modeConfig = LEARNING_MODES[mode];
  const activeTierConfig =
    CHALLENGE_LEVELS.find((t) => t.id === challengeLevel) ?? CHALLENGE_LEVELS[0];

  const isSessionActive =
    phase === 'connecting' ||
    phase === 'listening' ||
    phase === 'speaking' ||
    phase === 'paused';

  const handleModeChange = (nextMode: LearningMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (isSessionActive) {
      endSession();
    }
  };

  const handleChallengeLevelChange = (nextLevel: ChallengeLevel) => {
    if (nextLevel === challengeLevel) return;
    setChallengeLevel(nextLevel);
    if (isSessionActive && mode === 'challenge') {
      endSession();
    }
  };

  const handleGradeChange = (nextGrade: StudentGrade) => {
    if (nextGrade === grade) return;
    setGrade(nextGrade);
    if (isSessionActive) {
      endSession();
    }
  };

  const handleVoiceChange = (nextVoice: RoboVoiceName) => {
    if (nextVoice === voiceName) return;
    setVoiceName(nextVoice);
    if (isSessionActive) {
      endSession();
    }
  };

  const handleVoiceAccentChange = (nextAccent: VoiceAccent) => {
    if (nextAccent === voiceAccent) return;
    setVoiceAccent(nextAccent);
    if (isSessionActive) {
      endSession();
    }
  };

  const handleSpeechSpeedChange = (nextSpeed: SpeechSpeed) => {
    if (nextSpeed === speechSpeed) return;
    setSpeechSpeed(nextSpeed);
    if (isSessionActive) {
      endSession();
    }
  };

  const handleAddMaterial = (mat: Omit<TeacherMaterial, 'id' | 'addedAt'>) => {
    setTeacherMaterials((prev) => [
      {
        ...mat,
        id: `mat-${Date.now()}`,
        addedAt: new Date().toLocaleDateString('vi-VN'),
      },
      ...prev,
    ]);
  };

  const handleRemoveMaterial = (id: string) => {
    setTeacherMaterials((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGenerateReport = useCallback(async () => {
    if (transcripts.length === 0) return;
    setIsGeneratingReport(true);
    setReportError(null);
    try {
      const response = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade,
          transcripts: transcripts.map((t) => ({
            speaker: t.speaker,
            text: t.text,
            mode: t.mode,
          })),
        }),
      });
      const data = (await response.json()) as LearningReportData & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Không thể tạo báo cáo học tập lúc này.');
      }
      setReport(data);
    } catch (err: unknown) {
      setReportError(
        err instanceof Error ? err.message : 'Đã có lỗi khi tạo báo cáo học tập.'
      );
    } finally {
      setIsGeneratingReport(false);
    }
  }, [grade, transcripts]);

  const handleClearTranscripts = () => {
    clearTranscripts();
    setReport(null);
    setReportError(null);
  };

  // Explicit dual-coded status copy (icon + clear Vietnamese text)
  const renderPhaseStatus = () => {
    if (replayingId !== null) {
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0284C7]">
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Susan đang đọc lại câu trả lời...</span>
        </div>
      );
    }
    if (textOnlyMode) {
      if (isThinking) {
        return (
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0D9488]">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            <span>Susan đang suy nghĩ và kiểm tra bài...</span>
          </div>
        );
      }
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0D9488]">
          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Chế độ chỉ đọc chữ · Gõ câu hỏi hoặc gửi ảnh bài tập bên cạnh</span>
        </div>
      );
    }
    if (phase === 'connecting') {
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0284C7]">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>Đang kết nối giọng nói với Susan...</span>
        </div>
      );
    }
    if (phase === 'speaking') {
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0284C7]">
          <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Susan đang giảng bài cùng con...</span>
        </div>
      );
    }
    if (phase === 'listening') {
      if (isMicMuted) {
        return (
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-amber-700">
            <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Micro đang tắt · Nhấn nút Micro để nói tiếp</span>
          </div>
        );
      }
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0D9488]">
          <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Susan đang lắng nghe con nói...</span>
        </div>
      );
    }
    if (phase === 'paused') {
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-amber-700">
          <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Đang tạm dừng · Nhấn Tiếp tục khi con sẵn sàng</span>
        </div>
      );
    }
    if (phase === 'ended') {
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-emerald-700">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Well done! Con học rất chăm chỉ!</span>
        </div>
      );
    }
    if (phase === 'error') {
      return (
        <div className="flex items-center justify-center gap-2 text-sm font-bold text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Chưa kết nối được giọng nói</span>
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#3B5574]">
        <Mic className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
        <span>Are you ready? Nhấn Micro để trò chuyện cùng Susan</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F9FC] text-[#10243E]">
      {/* Compact 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/94 backdrop-blur-md border-b border-[#D4E6F2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0" aria-hidden="true">
              <rect x="4" y="6" width="28" height="24" rx="10" fill="#0284C7" />
              <rect x="8" y="11" width="20" height="14" rx="6" fill="#0F2948" />
              <circle cx="14" cy="18" r="3" fill="#5EEAD4" />
              <circle cx="22" cy="18" r="3" fill="#5EEAD4" />
              <circle cx="18" cy="3.5" r="2.6" fill="#FBBF24" />
            </svg>
            <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-[#10243E] whitespace-nowrap shrink-0">
              SUSAN · AI TEACHER
            </span>
          </div>

          {/* Zone 2: Help & Teacher Materials Trigger */}
          <nav aria-label="Tiện ích giáo viên và trợ giúp" className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsHelpOpen(true)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-[#254162] hover:bg-[#EAF5FC] hover:text-[#0284C7] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#0D9488] shrink-0" aria-hidden="true" />
              <span>Trợ giúp</span>
              {teacherMaterials.length > 0 && (
                <span className="hidden sm:inline text-[#0284C7] tabular-nums">
                  · {teacherMaterials.length} tài liệu
                </span>
              )}
            </button>
          </nav>

          {/* Zone 3: Grade Selector (Lớp 2 / Lớp 3) */}
          <div
            role="group"
            aria-label="Chọn khối lớp"
            className="flex items-center gap-1 p-1 bg-[#EEF6FB] rounded-xl border border-[#D4E6F2] shrink-0"
          >
            {([2, 3] as StudentGrade[]).map((g) => {
              const active = grade === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGradeChange(g)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0284C7] text-white shadow-sm'
                      : 'text-[#4B6380] hover:text-[#10243E]'
                  }`}
                >
                  Lớp {g}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-5">
        {/* 6 Learning Modes Easy-Selection Grid */}
        <nav aria-label="6 chế độ hoạt động của Robot Susan">
          <div
            role="tablist"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
          >
            {MODE_ORDER.map((m, index) => {
              const cfg = LEARNING_MODES[m];
              const active = mode === m;
              return (
                <button
                  key={m}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => handleModeChange(m)}
                  className={`min-h-[72px] p-3 rounded-2xl border text-left transition-all duration-150 flex flex-col justify-between gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-[0_8px_20px_rgba(2,132,199,0.24)]'
                      : 'bg-white border-[#D4E6F2] text-[#10243E] hover:border-[#7DD3FC] hover:bg-[#F7FCFE]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <ModeIcon
                      mode={m}
                      className={`w-4 h-4 shrink-0 ${active ? 'text-[#FEF08A]' : 'text-[#0D9488]'}`}
                    />
                    <span
                      className={`text-[11px] font-bold tabular-nums ${
                        active ? 'text-sky-100' : 'text-[#7B92AE]'
                      }`}
                    >
                      0{index + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xs sm:text-[13px] font-extrabold leading-tight truncate">
                      {cfg.englishName}
                    </p>
                    <p
                      className={`text-[11px] font-semibold leading-tight mt-0.5 truncate ${
                        active ? 'text-sky-100' : 'text-[#546B87]'
                      }`}
                    >
                      {cfg.vietnameseName}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Two-Column Tutor Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* LEFT STAGE: 3D Chibi SUSAN Robot + Voice & Audio Controls */}
          <section
            aria-label="Nhân vật Robot Susan và bảng điều khiển giọng nói"
            className="lg:col-span-6 flex flex-col justify-between bg-white rounded-3xl border border-[#D4E6F2] shadow-[0_8px_28px_rgba(14,116,144,0.06)] p-5 sm:p-6"
          >
            {/* Active Mode Title & Unboxed Curriculum Context */}
            <div className="text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-[#546B87]">
                <span>{modeConfig.englishName}</span>
                <span aria-hidden="true">·</span>
                <span>Lớp {grade}</span>
                <span aria-hidden="true">·</span>
                <span>{textbook === 'knttvcs' ? 'SGK Kết nối tri thức' : 'GDPT 2018'}</span>
                {mode === 'challenge' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#0284C7]">{activeTierConfig.label}</span>
                  </>
                )}
              </div>
              <h1 className="mt-1.5 font-display text-2xl sm:text-[26px] font-extrabold text-[#10243E] tracking-tight text-balance">
                {modeConfig.vietnameseName}
              </h1>
              <p className="mt-1 text-sm text-[#4B6380] max-w-md mx-auto leading-relaxed">
                {modeConfig.description}
              </p>
            </div>

            {/* Expressive 3D Chibi SUSAN Character (7 Animated States) */}
            <div className="my-2 sm:my-3 flex flex-col items-center justify-center">
              <RoboCharacter
                emotion={emotion}
                mode={mode}
                micLevel={micLevel}
                roboLevel={roboLevel}
                isPaused={phase === 'paused'}
              />

              <div className="mt-1 min-h-[28px] flex items-center justify-center text-center">
                {renderPhaseStatus()}
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-2.5 w-full max-w-md px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-semibold text-center leading-relaxed"
                >
                  {errorMessage}
                </div>
              )}
            </div>

            {/* Voice Conversation Controls + Audio Utility Deck */}
            <div className="space-y-3.5">
              {/* Primary Mic & Session Controls */}
              {textOnlyMode ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTextOnlyMode(false)}
                    className="min-h-[52px] px-5 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Bật lại trò chuyện giọng nói</span>
                  </button>
                  <button
                    type="button"
                    onClick={replayLastReply}
                    disabled={!hasReplayableReply || isReplayLoading}
                    className="min-h-[52px] px-4 py-2.5 rounded-2xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#CFE4F5] text-[#0369A1] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{replayingId === '__last__' ? 'Dừng nghe' : 'Nghe lại'}</span>
                  </button>
                </div>
              ) : !isSessionActive ? (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => startSession()}
                    className="flex-1 sm:flex-none min-w-[220px] min-h-[58px] px-6 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] text-white font-display font-bold text-base shadow-[0_10px_22px_rgba(2,132,199,0.28)] flex items-center justify-center gap-2.5 transition-all cursor-pointer"
                  >
                    <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>
                      {mode === 'report'
                        ? 'Nghe Susan nhận xét'
                        : 'Bắt đầu học cùng Susan'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={replayLastReply}
                    disabled={!hasReplayableReply || isReplayLoading}
                    className="min-h-[58px] px-4 py-3 rounded-2xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#CFE4F5] text-[#0369A1] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-45 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                    title="Nghe lại câu nói gần nhất của Susan"
                  >
                    {isReplayLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                    ) : replayingId === '__last__' ? (
                      <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                    ) : (
                      <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{replayingId === '__last__' ? 'Dừng' : 'Nghe lại'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2.5">
                  {/* Live Controls Row: Pause/Resume — Big Mic — Replay — End */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full">
                    <button
                      type="button"
                      onClick={phase === 'paused' ? resumeSession : pauseSession}
                      disabled={phase === 'connecting'}
                      className={`min-h-[50px] px-4 rounded-2xl border font-bold text-sm flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                        phase === 'paused'
                          ? 'bg-[#0D9488] hover:bg-[#0F766E] border-[#0D9488] text-white'
                          : 'bg-[#F4F9FC] hover:bg-[#E6F4FA] border-[#CFE2F2] text-[#1D3A5F]'
                      }`}
                    >
                      {phase === 'paused' ? (
                        <>
                          <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Tiếp tục</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Tạm dừng</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={toggleMic}
                      disabled={phase === 'connecting'}
                      aria-label={isMicMuted ? 'Bật micro để nói' : 'Tắt tạm micro'}
                      className={`relative w-18 h-18 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer disabled:opacity-60 ${
                        isMicMuted || phase === 'paused'
                          ? 'bg-amber-100 text-amber-800 border-2 border-amber-300 hover:bg-amber-200'
                          : 'bg-[#0284C7] text-white shadow-[0_10px_24px_rgba(2,132,199,0.36)] hover:bg-[#0369A1]'
                      }`}
                    >
                      {!isMicMuted && phase === 'listening' && micLevel > 0.03 && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border-4 border-teal-300/75 pointer-events-none transition-transform duration-75"
                          style={{ transform: `scale(${1 + micLevel * 0.32})` }}
                        />
                      )}
                      {phase === 'connecting' ? (
                        <Loader2 className="w-7 h-7 animate-spin" />
                      ) : isMicMuted ? (
                        <MicOff className="w-7 h-7" />
                      ) : (
                        <Mic className="w-7 h-7" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={replayLastReply}
                      disabled={!hasReplayableReply || isReplayLoading}
                      className="min-h-[50px] px-3.5 rounded-2xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#CFE4F5] text-[#0369A1] font-bold text-sm flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Nghe lại</span>
                    </button>

                    <button
                      type="button"
                      onClick={endSession}
                      className="min-h-[50px] px-4 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-sm flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
                    >
                      <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                      <span>Kết thúc</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Audio Controls: Sound Mute, Volume Slider, Text-Only Mode, Voice Style */}
              <div className="pt-3 border-t border-[#E6F1F8] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Sound On/Off + Volume Slider */}
                  <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                    <button
                      type="button"
                      onClick={() => setIsSoundEnabled((prev) => !prev)}
                      className={`min-h-[38px] min-w-[38px] px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                        isSoundEnabled
                          ? 'bg-[#F0F9FF] border-[#CFE4F5] text-[#0369A1]'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                      aria-pressed={!isSoundEnabled}
                      aria-label={isSoundEnabled ? 'Tắt âm thanh loa' : 'Bật âm thanh loa'}
                    >
                      {isSoundEnabled ? (
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <VolumeX className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{isSoundEnabled ? 'Loa bật' : 'Đã tắt loa'}</span>
                    </button>

                    <label className="flex items-center gap-2 flex-1 min-w-[120px]">
                      <span className="text-xs font-bold text-[#546B87] whitespace-nowrap tabular-nums">
                        Âm lượng: {isSoundEnabled ? Math.round(volume * 100) : 0}%
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={isSoundEnabled ? Math.round(volume * 100) : 0}
                        onChange={(e) => {
                          const next = Number(e.target.value) / 100;
                          setVolume(next);
                          if (next > 0 && !isSoundEnabled) setIsSoundEnabled(true);
                        }}
                        className="flex-1 accent-[#0284C7] cursor-pointer"
                        aria-label="Điều chỉnh âm lượng giọng đọc của Susan"
                      />
                    </label>
                  </div>

                  {/* Text-Only Mode Toggle */}
                  <button
                    type="button"
                    onClick={() => setTextOnlyMode((prev) => !prev)}
                    aria-pressed={textOnlyMode}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      textOnlyMode
                        ? 'bg-[#CCFBF1] border-[#14B8A6] text-[#0F766E]'
                        : 'bg-white border-[#D4E6F2] text-[#4B6380] hover:text-[#10243E]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{textOnlyMode ? 'Đang chỉ đọc chữ' : 'Chỉ đọc chữ'}</span>
                  </button>
                </div>

                {/* Reading Speed Selector */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#546B87]">
                    Tốc độ đọc:
                  </span>
                  <div
                    role="group"
                    aria-label="Chọn tốc độ đọc của Susan"
                    className="flex items-center gap-1 p-1 bg-[#F4F9FC] rounded-xl border border-[#DCEBF5]"
                  >
                    {SPEECH_SPEED_OPTIONS.map((opt) => {
                      const active = speechSpeed === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSpeechSpeedChange(opt.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-bold tabular-nums transition-all whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-white text-[#0284C7] shadow-sm'
                              : 'text-[#546B87] hover:text-[#10243E]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Vietnamese Accent Selector */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#546B87]">
                    Giọng tiếng Việt:
                  </span>
                  <div
                    role="group"
                    aria-label="Chọn âm sắc tiếng Việt của Susan"
                    className="flex items-center gap-1 p-1 bg-[#F4F9FC] rounded-xl border border-[#DCEBF5]"
                  >
                    {VOICE_ACCENT_OPTIONS.map((accent) => {
                      const active = voiceAccent === accent.id;
                      return (
                        <button
                          key={accent.id}
                          type="button"
                          onClick={() => handleVoiceAccentChange(accent.id)}
                          aria-pressed={active}
                          className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-white text-[#0D9488] shadow-sm'
                              : 'text-[#546B87] hover:text-[#10243E]'
                          }`}
                        >
                          {accent.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Voice Persona Selector */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#546B87]">
                    Giọng đọc của Susan:
                  </span>
                  <div
                    role="group"
                    aria-label="Chọn giọng đọc của Susan"
                    className="flex items-center gap-1 p-1 bg-[#F4F9FC] rounded-xl border border-[#DCEBF5]"
                  >
                    {VOICE_OPTIONS.map((v) => {
                      const active = voiceName === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleVoiceChange(v.id)}
                          aria-pressed={active}
                          title={v.hint}
                          className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-white text-[#0284C7] shadow-sm'
                              : 'text-[#546B87] hover:text-[#10243E]'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT PANEL: Live Conversation, Per-Message Replay, Photo Upload, Challenge, Games & Report */}
          <div className="lg:col-span-6">
            <SubtitlePanel
              mode={mode}
              challengeLevel={challengeLevel}
              grade={grade}
              phase={phase}
              isThinking={isThinking}
              replayingId={replayingId}
              isReplayLoading={isReplayLoading}
              transcripts={transcripts}
              report={report}
              isGeneratingReport={isGeneratingReport}
              reportError={reportError}
              onChallengeLevelChange={handleChallengeLevelChange}
              onSendText={sendTextMessage}
              onSendImage={sendImageMessage}
              onReplayMessage={replayMessage}
              onClear={handleClearTranscripts}
              onGenerateReport={handleGenerateReport}
              onSpeakReport={() => {
                if (textOnlyMode) setTextOnlyMode(false);
                startSession();
              }}
            />
          </div>
        </div>

        {/* Quiet Pedagogical & Compliance Commitments Footer Strip */}
        <footer className="pt-4 border-t border-[#D4E6F2] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-[#546B87] text-center">
          <span>Bám sát Thông tư 32/2018/TT-BGDĐT · Kết nối tri thức với cuộc sống</span>
          <span aria-hidden="true">·</span>
          <span>Vietnamese First – English Naturally</span>
          <span aria-hidden="true">·</span>
          <span>Học sinh hiểu bài – Biết tự làm – Tự tin giao tiếp song ngữ</span>
        </footer>
      </main>

      {/* Help & Teacher Curriculum Material Modal */}
      <HelpMaterialsModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        textbook={textbook}
        onTextbookChange={setTextbook}
        materials={teacherMaterials}
        onAddMaterial={handleAddMaterial}
        onRemoveMaterial={handleRemoveMaterial}
      />
    </div>
  );
}
