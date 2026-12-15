import { Award, CheckCircle2, ClipboardList, Loader2, Mic, RefreshCw, Target, TrendingUp } from 'lucide-react';
import { LEARNING_MODES, type LearningReportData, type StudentGrade } from '../types/tutor';

interface LearningReportCardProps {
  grade: StudentGrade;
  report: LearningReportData | null;
  isGenerating: boolean;
  reportError: string | null;
  hasTranscripts: boolean;
  studentTurnCount: number;
  onGenerateReport: () => void;
  onSpeakReport: () => void;
  onQuickCheck: () => void;
}

export function LearningReportCard({
  grade,
  report,
  isGenerating,
  reportError,
  hasTranscripts,
  studentTurnCount,
  onGenerateReport,
  onSpeakReport,
  onQuickCheck,
}: LearningReportCardProps) {
  return (
    <div className="space-y-4">
      {/* Action Header Card */}
      <div className="rounded-2xl bg-white border border-[#DCE7F5] p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#10243E]">
              My Learning Report · Báo cáo học tập Lớp {grade}
            </h3>
            <p className="text-xs text-[#546B87] mt-0.5 leading-relaxed">
              Nhận xét kết quả từ buổi học hiện tại: điểm mạnh, nội dung cần luyện thêm và lời khuyên từ Susan.
            </p>
          </div>
          <ClipboardList className="w-5 h-5 text-[#1D7AFC] shrink-0 mt-0.5" aria-hidden="true" />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#546B87]">
          <span className="tabular-nums">Số lượt học trong phiên: {studentTurnCount}</span>
          <span aria-hidden="true">·</span>
          <span>Chỉ tổng hợp trong phiên này, không lưu thông tin cá nhân</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={onGenerateReport}
            disabled={isGenerating || !hasTranscripts}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1D7AFC] hover:bg-[#1565D8] disabled:bg-[#BBD4F5] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Susan đang viết nhận xét...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{report ? 'Cập nhật báo cáo' : 'Tạo báo cáo học tập'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSpeakReport}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4F8FD] hover:bg-[#E6F1FE] border border-[#CFE0F5] text-[#1D3A5F] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Mic className="w-4 h-4 text-[#1D7AFC] shrink-0" aria-hidden="true" />
            <span>Nghe Susan nhận xét trực tiếp</span>
          </button>
        </div>

        {reportError && (
          <p role="alert" className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            {reportError}
          </p>
        )}
      </div>

      {/* Empty State when student hasn't practiced yet */}
      {!hasTranscripts && !report && (
        <div className="rounded-2xl bg-white border border-[#DCE7F5] p-5 text-center space-y-3">
          <p className="font-display text-sm font-bold text-[#10243E]">
            Chưa có bài học nào trong phiên này
          </p>
          <p className="text-xs sm:text-sm text-[#4B6380] leading-relaxed max-w-sm mx-auto">
            Con hãy trò chuyện với Susan ở Toán, Tiếng Việt, Tiếng Anh, Trò chơi hoặc Thử thách trước — hoặc nhấn nút bên dưới để làm nhanh 2 câu kiểm tra cùng Susan nhé!
          </p>
          <button
            type="button"
            onClick={onQuickCheck}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F0F7FF] hover:bg-[#E1F0FF] border border-[#BBD8FC] text-[#1D5BB8] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Làm nhanh 2 câu kiểm tra cùng Susan</span>
          </button>
        </div>
      )}

      {/* Structured AI Report Result */}
      {report && (
        <div className="rounded-2xl bg-white border border-[#D4E4F7] p-5 space-y-4 shadow-[0_4px_16px_rgba(29,122,252,0.06)]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EBF2FA]">
            <p className="font-display text-sm font-bold text-[#1D7AFC]">
              {report.englishPraise}
            </p>
            <span className="text-xs font-semibold text-[#617895] tabular-nums">
              Lập lúc {report.generatedAt}
            </span>
          </div>

          <p className="text-sm font-semibold text-[#10243E] leading-relaxed">
            {report.summary}
          </p>

          {report.practicedModes.length > 0 && (
            <div className="text-xs text-[#546B87] font-semibold">
              <span>Chế độ đã học: </span>
              {report.practicedModes.map((m, idx) => (
                <span key={m}>
                  {idx > 0 ? ' · ' : ''}
                  <span className="text-[#10243E]">{LEARNING_MODES[m].vietnameseName}</span>
                </span>
              ))}
            </div>
          )}

          {/* Strengths */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Điểm mạnh con đã làm tốt</span>
            </div>
            <ul className="space-y-1.5 pl-6 list-disc text-sm text-[#1D3554] font-semibold">
              {report.strengths.map((item, idx) => (
                <li key={idx} className="leading-snug">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Areas to Practice */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <Target className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Nội dung con cần luyện thêm</span>
            </div>
            <ul className="space-y-1.5 pl-6 list-disc text-sm text-[#1D3554] font-semibold">
              {report.areasToPractice.map((item, idx) => (
                <li key={idx} className="leading-snug">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Specific Tip */}
          <div className="rounded-xl bg-[#F4F8FD] border border-[#DCE7F5] p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1D7AFC]">
              <TrendingUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Lời khuyên từ Susan để con tiến bộ</span>
            </div>
            <p className="text-sm font-semibold text-[#10243E] leading-relaxed">
              {report.nextTip}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
