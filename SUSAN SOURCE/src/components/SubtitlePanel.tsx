import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Send,
  Trash2,
  Volume2,
  MessageSquareText,
  Gamepad2,
  Layers,
  ImagePlus,
  X,
  RotateCcw,
  Square,
  Loader2,
} from 'lucide-react';
import { LearningReportCard } from './LearningReportCard';
import type {
  ChallengeLevel,
  LearningMode,
  LearningReportData,
  SessionPhase,
  StudentGrade,
  TranscriptEntry,
} from '../types/tutor';
import {
  CHALLENGE_LEVELS,
  LEARNING_GAMES,
  LEARNING_MODES,
} from '../types/tutor';

async function fileToResizedJpeg(
  file: File
): Promise<{ base64: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được ảnh bài tập.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ.'));
      img.onload = () => {
        const maxDim = 1024;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ base64, previewUrl: dataUrl });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

interface SubtitlePanelProps {
  mode: LearningMode;
  challengeLevel: ChallengeLevel;
  grade: StudentGrade;
  phase: SessionPhase;
  isThinking: boolean;
  replayingId: string | null;
  isReplayLoading: boolean;
  transcripts: TranscriptEntry[];
  report: LearningReportData | null;
  isGeneratingReport: boolean;
  reportError: string | null;
  onChallengeLevelChange: (level: ChallengeLevel) => void;
  onSendText: (text: string) => void;
  onSendImage: (base64Jpeg: string, previewUrl: string, caption?: string) => void;
  onReplayMessage: (entryId: string, text: string) => void;
  onClear: () => void;
  onGenerateReport: () => void;
  onSpeakReport: () => void;
}

export function SubtitlePanel({
  mode,
  challengeLevel,
  grade,
  phase,
  isThinking,
  replayingId,
  isReplayLoading,
  transcripts,
  report,
  isGeneratingReport,
  reportError,
  onChallengeLevelChange,
  onSendText,
  onSendImage,
  onReplayMessage,
  onClear,
  onGenerateReport,
  onSpeakReport,
}: SubtitlePanelProps) {
  const [largeText, setLargeText] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [pendingImage, setPendingImage] = useState<{
    base64: string;
    previewUrl: string;
  } | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const modeConfig = LEARNING_MODES[mode];
  const starters = modeConfig.starters[grade];
  const studentTurnCount = transcripts.filter((t) => t.speaker === 'student').length;

  useEffect(() => {
    if (mode === 'report') return;
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [isThinking, mode, transcripts]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError(null);
    if (!file.type.startsWith('image/')) {
      setImageError('Vui lòng chọn tệp hình ảnh (JPG, PNG) chụp trang bài tập nhé!');
      return;
    }
    try {
      const processed = await fileToResizedJpeg(file);
      setPendingImage(processed);
    } catch (err: unknown) {
      setImageError(err instanceof Error ? err.message : 'Không tải được ảnh bài tập.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draftText.trim();
    if (pendingImage) {
      onSendImage(pendingImage.base64, pendingImage.previewUrl, cleaned || undefined);
      setPendingImage(null);
      setDraftText('');
      setImageError(null);
      return;
    }
    if (!cleaned) return;
    onSendText(cleaned);
    setDraftText('');
  };

  return (
    <section
      aria-label="Khu vực hội thoại và phụ đề trực tiếp"
      className="flex flex-col bg-white rounded-3xl border border-[#D4E6F2] shadow-[0_8px_28px_rgba(14,116,144,0.06)] overflow-hidden min-h-[500px] lg:h-[690px]"
    >
      {/* Subtitle Panel Header */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E5F0F8] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquareText className="w-5 h-5 text-[#0284C7] shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-[#10243E] truncate">
              {mode === 'report' ? 'Báo cáo & Hội thoại' : 'Khu vực hội thoại'}
            </h2>
            <p className="text-xs text-[#546B87] truncate">
              {mode === 'challenge'
                ? 'Chọn mức thử thách và xem phụ đề song ngữ'
                : mode === 'report'
                  ? 'Nhận xét điểm mạnh, cần luyện thêm và lời khuyên'
                  : 'Phụ đề trực tiếp, nghe lại từng câu và gửi ảnh bài tập'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLargeText((prev) => !prev)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4E6F2] text-xs font-bold text-[#254162] hover:bg-[#F4F9FC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-pressed={largeText}
          >
            {largeText ? 'Chữ vừa' : 'Chữ to'}
          </button>

          {transcripts.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#D4E6F2] text-[#546B87] hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
              aria-label="Xóa hội thoại"
              title="Xóa hội thoại"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mode 5: Smart Challenge 3-Tier Difficulty Bar */}
      {mode === 'challenge' && (
        <div className="px-4 py-3 border-b border-[#E5F0F8] bg-[#F7FCFE] shrink-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#546B87] mb-2">
            <Layers className="w-3.5 h-3.5 text-[#0284C7]" aria-hidden="true" />
            <span>Chọn mức độ thử thách thông minh</span>
          </div>
          <div
            role="radiogroup"
            aria-label="Chọn 3 mức thử thách thông minh"
            className="grid grid-cols-3 gap-1.5"
          >
            {CHALLENGE_LEVELS.map((tier) => {
              const active = challengeLevel === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChallengeLevelChange(tier.id)}
                  className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-sm'
                      : 'bg-white border-[#D4E6F2] text-[#10243E] hover:border-[#7DD3FC]'
                  }`}
                >
                  <p className="text-xs font-bold leading-tight truncate">{tier.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 truncate ${
                      active ? 'text-sky-100' : 'text-[#546B87]'
                    }`}
                  >
                    {tier.englishLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Scrollable Body */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-5 space-y-4 bg-[#FAFDFF]"
      >
        {/* Mode 6: My Learning Report Card */}
        {mode === 'report' && (
          <LearningReportCard
            grade={grade}
            report={report}
            isGenerating={isGeneratingReport}
            reportError={reportError}
            hasTranscripts={transcripts.length > 0}
            studentTurnCount={studentTurnCount}
            onGenerateReport={onGenerateReport}
            onSpeakReport={onSpeakReport}
            onQuickCheck={() =>
              onSendText(
                `Susan ơi, cho con làm nhanh 2 câu kiểm tra Toán và Tiếng Việt lớp ${grade} để nhận xét điểm mạnh cho con nhé!`
              )
            }
          />
        )}

        {/* Transcripts or Mode-Specific Empty State */}
        {transcripts.length === 0 ? (
          mode === 'report' ? null : (
            <div className="flex flex-col justify-center py-1">
              <div className="text-center max-w-md mx-auto mb-5">
                <p className="font-display text-base font-bold text-[#10243E]">
                  Hello, little friends! Xin chào các bạn nhỏ!
                </p>
                <p className="mt-1.5 text-sm text-[#4B6380] leading-relaxed">
                  Mình là <span className="font-bold text-[#0284C7]">SUSAN</span> – robot giáo viên song ngữ bám sát chương trình GDPT 2018. Con hãy nói trực tiếp, gõ câu hỏi hoặc gửi ảnh bài tập nhé!
                </p>
              </div>

              {mode === 'games' ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#546B87] px-1">
                    Chọn 1 trong 9 trò chơi học tập cùng Susan
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {LEARNING_GAMES.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => onSendText(game.prompt)}
                        className="text-left min-h-[56px] px-3.5 py-2.5 rounded-2xl bg-white border border-[#D4E6F2] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-all duration-150 cursor-pointer flex items-start justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#10243E] leading-snug">
                            {game.name}
                          </p>
                          <p className="text-xs text-[#546B87] mt-0.5 leading-snug">
                            {game.subtitle}
                          </p>
                        </div>
                        <Gamepad2
                          className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ) : mode === 'challenge' ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#546B87] px-1">
                    Chọn nhanh một thử thách theo 3 mức phân hóa · Lớp {grade}
                  </p>
                  {CHALLENGE_LEVELS.map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        onChallengeLevelChange(tier.id);
                        onSendText(tier.starterPrompt(grade));
                      }}
                      className="w-full text-left min-h-[60px] px-4 py-3 rounded-2xl bg-white border border-[#D4E6F2] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-all duration-150 cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#10243E]">
                          {tier.label}{' '}
                          <span className="text-xs font-semibold text-[#546B87]">
                            · {tier.englishLabel}
                          </span>
                        </p>
                        <p className="text-xs text-[#4B6380] mt-0.5 leading-snug">
                          {tier.description}
                        </p>
                      </div>
                      <Volume2 className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-[#546B87] px-1">
                    Gợi ý mở đầu · {modeConfig.vietnameseName} · Lớp {grade}
                  </p>
                  {starters.map((starter) => (
                    <button
                      key={starter}
                      type="button"
                      onClick={() => onSendText(starter)}
                      className="w-full text-left min-h-[48px] px-4 py-3 rounded-2xl bg-white border border-[#D4E6F2] hover:border-[#0284C7] hover:bg-[#F0F9FF] text-[#10243E] text-sm font-semibold transition-all duration-150 cursor-pointer flex items-center justify-between gap-3"
                    >
                      <span className="leading-snug">{starter}</span>
                      <Volume2 className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        ) : (
          <div className="space-y-4">
            {mode === 'report' && (
              <p className="text-xs font-bold text-[#546B87] pt-2 border-t border-[#E5F0F8]">
                Nhật ký phụ đề buổi học hôm nay
              </p>
            )}
            {transcripts.map((entry) => {
              const isSusan = entry.speaker === 'robo';
              const isThisReplaying = replayingId === entry.id;
              return (
                <div
                  key={entry.id}
                  className={`flex flex-col ${isSusan ? 'items-start' : 'items-end'}`}
                >
                  <div className="flex items-center gap-2 text-xs text-[#617895] mb-1 px-1">
                    <span className="font-bold text-[#254162]">
                      {isSusan ? 'Susan trả lời' : 'Con nói'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{entry.timestamp}</span>
                    {!entry.isFinal && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#0284C7] font-semibold">Đang nói...</span>
                      </>
                    )}
                  </div>

                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3 leading-relaxed ${
                      largeText ? 'text-lg' : 'text-[15px]'
                    } ${
                      isSusan
                        ? 'bg-white border border-[#CBE2F2] text-[#10243E] rounded-tl-md shadow-[0_2px_10px_rgba(14,116,144,0.06)]'
                        : 'bg-[#0284C7] text-white rounded-tr-md shadow-[0_2px_10px_rgba(2,132,199,0.2)]'
                    }`}
                  >
                    {entry.imageUrl && (
                      <img
                        src={entry.imageUrl}
                        alt="Hình ảnh bài tập học sinh gửi cho Susan"
                        referrerPolicy="no-referrer"
                        className="mb-2.5 max-h-48 w-auto rounded-xl border border-white/30 object-contain bg-white"
                      />
                    )}
                    <p className="whitespace-pre-wrap break-words font-semibold">
                      {entry.text}
                    </p>

                    {/* Per-message Replay button for every Susan reply */}
                    {isSusan && entry.isFinal && entry.text.trim().length > 0 && (
                      <div className="mt-2 pt-2 border-t border-[#EDF5FA] flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => onReplayMessage(entry.id, entry.text)}
                          disabled={isReplayLoading && !isThisReplaying}
                          className={`min-h-[34px] px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
                            isThisReplaying
                              ? 'bg-[#E0F2FE] text-[#0369A1]'
                              : 'text-[#4B6380] hover:bg-[#F4F9FC] hover:text-[#0284C7]'
                          }`}
                        >
                          {isThisReplaying && isReplayLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : isThisReplaying ? (
                            <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{isThisReplaying ? 'Dừng nghe' : 'Nghe lại'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isThinking && (
              <div className="flex flex-col items-start">
                <div className="text-xs font-bold text-[#0D9488] mb-1 px-1">
                  Susan đang suy nghĩ và kiểm tra bài...
                </div>
                <div className="rounded-2xl rounded-tl-md bg-white border border-[#CBE2F2] px-4 py-3 flex items-center gap-2 text-sm font-semibold text-[#4B6380]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
                  <span>Đợi Susan một chút nhé!</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Starters Bar when conversation already started */}
      {transcripts.length > 0 && phase !== 'connecting' && mode !== 'report' && (
        <div className="px-4 py-2.5 border-t border-[#E5F0F8] bg-white flex items-center gap-2 overflow-x-auto">
          {mode === 'games'
            ? LEARNING_GAMES.slice(0, 4).map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => onSendText(game.prompt)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0369A1] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {game.name}
                </button>
              ))
            : mode === 'challenge'
              ? CHALLENGE_LEVELS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      onChallengeLevelChange(tier.id);
                      onSendText(tier.starterPrompt(grade));
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0369A1] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {tier.label}
                  </button>
                ))
              : starters.slice(0, 2).map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => onSendText(starter)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0369A1] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {starter}
                  </button>
                ))}
        </div>
      )}

      {/* Pending Homework Photo Preview */}
      {(pendingImage || imageError) && (
        <div className="px-4 pt-2.5 pb-1 border-t border-[#E5F0F8] bg-[#F7FCFE]">
          {imageError && (
            <p role="alert" className="text-xs font-semibold text-rose-700 mb-1.5">
              {imageError}
            </p>
          )}
          {pendingImage && (
            <div className="flex items-center justify-between gap-3 p-2 rounded-2xl bg-white border border-[#D4E6F2]">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={pendingImage.previewUrl}
                  alt="Ảnh bài tập chuẩn bị gửi cho Susan"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover border border-[#D4E6F2] shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#10243E] truncate">
                    Đã chọn ảnh bài tập
                  </p>
                  <p className="text-[11px] text-[#546B87] truncate">
                    Nhấn Gửi để Susan đọc đề và hướng dẫn từng bước
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingImage(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#546B87] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                aria-label="Bỏ ảnh bài tập đã chọn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Text + Homework Photo Upload Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 px-4 py-3 border-t border-[#E5F0F8] bg-white shrink-0"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Chọn hoặc chụp ảnh bài tập gửi cho Susan"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={phase === 'connecting' || isThinking}
          className="min-h-[44px] min-w-[44px] px-3 rounded-2xl bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#CFE4F5] text-[#0369A1] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          title="Chụp hoặc gửi ảnh bài tập cho Susan"
          aria-label="Gửi ảnh bài tập"
        >
          <ImagePlus className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Ảnh bài tập</span>
        </button>

        <input
          type="text"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          placeholder={
            pendingImage
              ? 'Thêm lời nhắn cho ảnh bài tập (không bắt buộc)...'
              : mode === 'math'
                ? 'Gõ phép tính hoặc câu hỏi (VD: 25 + 13)...'
                : mode === 'english'
                  ? 'Gõ từ tiếng Anh hoặc câu hỏi cho Susan...'
                  : mode === 'games'
                    ? 'Gõ tên trò chơi hoặc câu trả lời của con...'
                    : mode === 'challenge'
                      ? 'Gõ câu trả lời thử thách của con...'
                      : mode === 'report'
                        ? 'Hỏi Susan về điểm mạnh hoặc bài cần ôn...'
                        : 'Gõ câu hỏi hoặc câu văn gửi cho Susan...'
          }
          className="flex-1 min-h-[44px] px-4 py-2 rounded-2xl bg-[#F4F9FC] border border-[#D4E6F2] text-sm font-semibold text-[#10243E] placeholder:text-[#7B92AE] focus:outline-none focus:border-[#0284C7] focus:bg-white transition-colors"
          aria-label="Nhập câu hỏi hoặc đề bài gửi cho Susan"
        />
        <button
          type="submit"
          disabled={(!draftText.trim() && !pendingImage) || phase === 'connecting' || isThinking}
          className="min-h-[44px] min-w-[44px] px-4 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-[#BBD4F5] text-white font-bold text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Gửi cho Susan"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Gửi</span>
        </button>
      </form>
    </section>
  );
}
