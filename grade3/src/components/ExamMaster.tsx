import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  Upload,
} from 'lucide-react';
import { TEACHER_IDENTITY } from '../constants/branding';
import { BUILTIN_EXAMS, TOPIC_REVIEW_GROUPS } from '../data/examBank';
import { MATH_LESSONS } from '../data/mathCurriculum';
import { VN_LESSONS } from '../data/vietnameseCurriculum';
import {
  BilingualQuestion,
  CognitiveLevel,
  ExamAttempt,
  ExamPaper,
  StudentProgress,
  UserRole,
} from '../types';
import {
  exportExamToPdf,
  exportExamToWord,
  exportStudentReportToWord,
  exportTableToExcel,
  exportWorksheetToWord,
} from '../utils/exporters';
import { BilingualQuestionBox } from './BilingualQuestionBox';
import { ExamRunner } from './ExamRunner';

interface ExamMasterProps {
  role: UserRole;
  progress: StudentProgress;
  attempts: ExamAttempt[];
  customExams: ExamPaper[];
  customQuestions: BilingualQuestion[];
  onStartExam: (exam: ExamPaper) => void;
  onSubmitAttempt: (attempt: ExamAttempt, starsEarned: number) => void;
  onAddCustomExam: (exam: ExamPaper) => void;
  onAddCustomQuestion: (question: BilingualQuestion) => void;
  onGradeAttempt: (attemptId: string, manualScore: number, feedback: string) => void;
  onAudioPlay: (text: string) => void;
}

type ExamTab = 'topic' | 'practice' | 'mock' | 'periodic' | 'results' | 'teacher';

export const ExamMaster: React.FC<ExamMasterProps> = ({
  role,
  progress,
  attempts,
  customExams,
  customQuestions,
  onStartExam,
  onSubmitAttempt,
  onAddCustomExam,
  onAddCustomQuestion,
  onGradeAttempt,
  onAudioPlay,
}) => {
  const [activeTab, setActiveTab] = useState<ExamTab>('mock');
  const [runningExam, setRunningExam] = useState<ExamPaper | null>(null);

  // Tab 1: Topic Review active set
  const [activeReviewGroup, setActiveReviewGroup] = useState<string | null>(null);

  // Tab 2: Unlimited Practice by type
  const [pracSubject, setPracSubject] = useState<'math' | 'vietnamese'>('math');
  const [pracLevel, setPracLevel] = useState<'all' | CognitiveLevel>('all');
  const [pracCount, setPracCount] = useState(5);
  const [pracSeed, setPracSeed] = useState(1);

  // Tab 6: Teacher Question & Exam Builder
  const [newQSubject, setNewQSubject] = useState<'math' | 'vietnamese'>('math');
  const [newQVi, setNewQVi] = useState('');
  const [newQEn, setNewQEn] = useState('');
  const [newQOpts, setNewQOpts] = useState('A, B, C, D');
  const [newQAns, setNewQAns] = useState('');
  const [newQExpVi, setNewQExpVi] = useState('');
  const [matrixTitle, setMatrixTitle] = useState('Đề kiểm tra tự chọn lớp 3A – Cô Tán Thị Diệp');
  const [matrixMathCount, setMatrixMathCount] = useState(6);
  const [matrixDuration, setMatrixDuration] = useState(35);
  const [pasteText, setPasteText] = useState('');
  const [teacherToast, setTeacherToast] = useState<string | null>(null);
  const [gradingMap, setGradingMap] = useState<Record<string, { score: string; feedback: string }>>({});

  const allExams = useMemo(() => [...BUILTIN_EXAMS, ...customExams], [customExams]);

  const allPoolQuestions = useMemo<BilingualQuestion[]>(() => {
    const mathQs = MATH_LESSONS.flatMap((l) => l.questions);
    const vnQs = VN_LESSONS.flatMap((l) => [
      ...l.readingQuestions,
      ...l.wordsAndSentencesQuestions,
      ...l.writing.spellingExercises,
    ]);
    return [...mathQs, ...vnQs, ...customQuestions];
  }, [customQuestions]);

  const practiceSet = useMemo(() => {
    const filtered = allPoolQuestions.filter(
      (q) =>
        q.subject === pracSubject &&
        (pracLevel === 'all' || q.level === pracLevel || (!q.level && pracLevel === 'comprehension'))
    );
    const offset = (pracSeed * 7) % Math.max(1, filtered.length);
    const rotated = [...filtered.slice(offset), ...filtered.slice(0, offset)];
    return rotated.slice(0, pracCount);
  }, [allPoolQuestions, pracSubject, pracLevel, pracCount, pracSeed]);

  const reviewQuestions = useMemo(() => {
    if (!activeReviewGroup) return [];
    const group = TOPIC_REVIEW_GROUPS.find((g) => g.id === activeReviewGroup);
    if (!group) return [];
    if (group.subject === 'math') {
      const idx = Number(group.id.replace('rev-m', '')) - 1;
      const start = idx * 6;
      return MATH_LESSONS.slice(start, start + 6).flatMap((l) => l.questions.slice(0, 1));
    }
    const idx = Number(group.id.replace('rev-v', '')) - 1;
    const start = idx * 6;
    return VN_LESSONS.slice(start, start + 6).map((l) =>
      idx === 0
        ? l.readingQuestions[0]
        : idx === 1
        ? l.wordsAndSentencesQuestions[0]
        : l.writing.spellingExercises[0]
    );
  }, [activeReviewGroup]);

  const launchExam = (exam: ExamPaper) => {
    onStartExam(exam);
    setRunningExam(exam);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (runningExam) {
    return (
      <ExamRunner
        exam={runningExam}
        progress={progress}
        onExit={() => setRunningExam(null)}
        onSubmitAttempt={onSubmitAttempt}
        onAudioPlay={onAudioPlay}
      />
    );
  }

  const handleAddQuestion = () => {
    if (!newQVi.trim() || !newQAns.trim()) return;
    const opts = newQOpts
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const q: BilingualQuestion = {
      id: `cq_${Date.now()}`,
      subject: newQSubject,
      type: opts.length >= 2 ? 'mcq' : 'fill-number',
      level: 'comprehension',
      points: 1,
      promptVi: newQVi.trim(),
      promptEn: newQEn.trim() || 'Answer the question below.',
      options: opts.length >= 2 ? opts.map((o, i) => ({ id: `o${i}`, vi: o })) : undefined,
      correctAnswer: newQAns.trim(),
      hintVi: 'Đọc kĩ đề bài và tính cẩn thận nhé!',
      hintEn: 'Read carefully and check your answer!',
      explanationVi: newQExpVi.trim() || `Đáp án đúng là ${newQAns.trim()}.`,
      explanationEn: `The correct answer is ${newQAns.trim()}.`,
    };
    onAddCustomQuestion(q);
    setNewQVi('');
    setNewQEn('');
    setNewQAns('');
    setNewQExpVi('');
    setTeacherToast('Đã thêm câu hỏi song ngữ vào ngân hàng đề của cô Tán Thị Diệp!');
  };

  const handleBuildMatrixExam = () => {
    const pool = MATH_LESSONS.flatMap((l) => l.questions.slice(0, 1));
    const chosen = pool
      .slice()
      .sort(() => Math.random() - 0.5)
      .slice(0, matrixMathCount)
      .map((q, idx) => ({ ...q, id: `mx_${Date.now()}_${idx}`, points: Number((10 / matrixMathCount).toFixed(1)) }));

    const exam: ExamPaper = {
      id: `custom_exam_${Date.now()}`,
      code: `DE-3A-${Math.floor(100 + Math.random() * 899)}`,
      titleVi: matrixTitle.trim() || 'Đề kiểm tra Toán 3 tự chọn',
      titleEn: 'Custom Grade 3 Bilingual Exam',
      subject: 'math',
      category: 'periodic',
      durationMinutes: matrixDuration,
      totalPoints: 10,
      structureNoteVi: `Đề sinh tự động theo ma trận (${matrixMathCount} câu · ${matrixDuration} phút)`,
      structureNoteEn: 'Generated from teacher exam matrix',
      questions: chosen,
      createdBy: TEACHER_IDENTITY.fullNameUpper,
      isCustom: true,
    };
    onAddCustomExam(exam);
    setTeacherToast(`Đã tạo đề mới mã ${exam.code}! Có thể thi ngay hoặc xuất Word/PDF.`);
  };

  const handleParseTextExam = () => {
    const lines = pasteText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    const qs: BilingualQuestion[] = lines.map((line, i) => {
      const [promptPart, ansPart] = line.split('|').map((s) => s.trim());
      return {
        id: `imp_${Date.now()}_${i}`,
        subject: 'math',
        type: 'fill-word',
        points: Number((10 / lines.length).toFixed(1)),
        promptVi: promptPart,
        promptEn: `Question ${i + 1}: Solve the problem above.`,
        correctAnswer: ansPart || '1',
        hintVi: 'Kiểm tra lại từng bước tính.',
        hintEn: 'Check each calculation step.',
        explanationVi: `Đáp án mẫu: ${ansPart || 'Xem hướng dẫn của cô Tán Thị Diệp.'}`,
        explanationEn: 'Refer to Teacher Tán Thị Diệp solution.',
      };
    });
    const exam: ExamPaper = {
      id: `imp_exam_${Date.now()}`,
      code: `NHAP-${Math.floor(100 + Math.random() * 899)}`,
      titleVi: `Đề kiểm tra nhập nhanh (${qs.length} câu)`,
      titleEn: `Imported Exam (${qs.length} questions)`,
      subject: 'math',
      category: 'periodic',
      durationMinutes: 30,
      totalPoints: 10,
      structureNoteVi: 'Đề tạo từ nội dung giáo viên dán vào',
      structureNoteEn: 'Imported by teacher',
      questions: qs,
      createdBy: TEACHER_IDENTITY.fullNameUpper,
      isCustom: true,
    };
    onAddCustomExam(exam);
    setPasteText('');
    setTeacherToast(`Đã chuyển đổi thành công ${qs.length} câu thành đề thi tương tác ${exam.code}!`);
  };

  const handleGenerateVariant = (base: ExamPaper) => {
    const shuffled = base.questions.slice().sort(() => Math.random() - 0.5);
    const variantCode = `${base.code}-M${Math.floor(101 + Math.random() * 89)}`;
    exportExamToWord({ ...base, questions: shuffled }, true, variantCode);
    setTeacherToast(`Đã trộn và tải xuống đề tương đương mã ${variantCode} kèm đáp án!`);
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-indigo-700">
          EXAM MASTER GRADE 3 · Giáo viên phụ trách: {TEACHER_IDENTITY.fullNameUpper}
        </div>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Phòng luyện đề & Kiểm tra định kỳ Lớp 3
        </h1>
        <p className="text-sm italic text-sky-700">
          Topic Review · Practice Generator · 10 Math HK1 + VN Reading & Writing · Word/PDF Exports
        </p>
      </div>

      {/* 6 Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'topic' as ExamTab, label: '1. Ôn tập theo chủ đề' },
          { id: 'practice' as ExamTab, label: '2. Luyện theo dạng bài' },
          { id: 'mock' as ExamTab, label: `3. Luyện đề tổng hợp (${allExams.length})` },
          { id: 'periodic' as ExamTab, label: '4. Kiểm tra định kỳ (Bấm giờ)' },
          { id: 'results' as ExamTab, label: `5. Xem kết quả (${attempts.length})` },
          { id: 'teacher' as ExamTab, label: '6. Góc giáo viên kiểm tra' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: TOPIC REVIEW */}
      {activeTab === 'topic' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TOPIC_REVIEW_GROUPS.map((grp) => (
              <div
                key={grp.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                  activeReviewGroup === grp.id
                    ? 'border-indigo-500 bg-indigo-50/40'
                    : 'border-slate-200 bg-white hover:border-sky-300'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-sky-700">
                    {grp.subject === 'math' ? 'Toán 3' : 'Tiếng Việt 3'} · {grp.questionCount} câu gợi ý
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{grp.titleVi}</h3>
                  <p className="text-xs italic text-sky-700">{grp.titleEn}</p>
                  <p className="mt-1.5 text-xs text-slate-600">{grp.descriptionVi}</p>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveReviewGroup(grp.id)}
                    className="rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
                  >
                    Luyện chuyên đề
                  </button>
                </div>
              </div>
            ))}
          </div>

          {activeReviewGroup && reviewQuestions.length > 0 && (
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Bài ôn tập chuyên đề ({reviewQuestions.length} câu song ngữ)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const g = TOPIC_REVIEW_GROUPS.find((x) => x.id === activeReviewGroup)!;
                    exportWorksheetToWord(g.titleVi, g.titleEn, 'Chuyên đề ôn tập Lớp 3', reviewQuestions);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-bold text-sky-800 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Tải phiếu ôn tập Word</span>
                </button>
              </div>
              {reviewQuestions.map((q, idx) => (
                <BilingualQuestionBox key={q.id} question={q} index={idx} onAudioPlay={onAudioPlay} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRACTICE BY TYPE */}
      {activeTab === 'practice' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-wrap items-end gap-4">
            <label className="text-xs font-bold text-slate-700">
              Môn học
              <select
                value={pracSubject}
                onChange={(e) => setPracSubject(e.target.value as 'math' | 'vietnamese')}
                className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium"
              >
                <option value="math">Toán lớp 3</option>
                <option value="vietnamese">Tiếng Việt lớp 3</option>
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Mức độ tư duy
              <select
                value={pracLevel}
                onChange={(e) => setPracLevel(e.target.value as 'all' | CognitiveLevel)}
                className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium"
              >
                <option value="all">Tất cả mức độ</option>
                <option value="recognition">Nhận biết (Cơ bản)</option>
                <option value="comprehension">Thông hiểu</option>
                <option value="application">Vận dụng</option>
              </select>
            </label>
            <label className="text-xs font-bold text-slate-700">
              Số câu luyện tập
              <select
                value={pracCount}
                onChange={(e) => setPracCount(Number(e.target.value))}
                className="mt-1 block rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium font-mono-num"
              >
                <option value={5}>5 câu</option>
                <option value={8}>8 câu</option>
                <option value={10}>10 câu</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => setPracSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Tạo bộ câu hỏi mới</span>
            </button>
          </div>

          <div className="space-y-4">
            {practiceSet.map((q, idx) => (
              <BilingualQuestionBox key={`${pracSeed}-${q.id}`} question={q} index={idx} onAudioPlay={onAudioPlay} />
            ))}
          </div>
        </div>
      )}

      {/* TAB 3 & 4: MOCK TESTS & PERIODIC EXAMS */}
      {(activeTab === 'mock' || activeTab === 'periodic') && (
        <div className="space-y-4">
          {activeTab === 'periodic' && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 text-sm text-indigo-950">
              <b>Chế độ Kiểm tra định kỳ nghiêm túc:</b> Có đồng hồ đếm ngược, tự động lưu nháp, ẩn toàn bộ đáp án trong lúc làm bài, tự động nộp khi hết giờ và chấm điểm + phân tích lỗ hổng kiến thức ngay sau khi nộp.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allExams.map((exam) => (
              <div
                key={exam.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:border-indigo-300 transition"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 font-mono-num">
                    <span className="text-indigo-700">{exam.code}</span>
                    <span>{exam.durationMinutes} phút · {exam.totalPoints} điểm · {exam.questions.length} câu</span>
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-slate-900">{exam.titleVi}</h3>
                  <p className="text-xs italic text-sky-700">{exam.titleEn}</p>
                  <p className="mt-2 text-xs text-slate-600">{exam.structureNoteVi}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => launchExam(exam)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Làm bài thi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportExamToWord(exam, false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-sky-600" />
                    <span>Word (Đề)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportExamToWord(exam, true)}
                    className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Word + Đáp án</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => exportExamToPdf(exam, false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: RESULTS */}
      {activeTab === 'results' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-slate-900">
              Lịch sử làm bài kiểm tra của {progress.studentName}
            </h2>
            <button
              type="button"
              onClick={() => exportStudentReportToWord(progress, attempts)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Xuất Báo cáo kết quả Word</span>
            </button>
          </div>

          {attempts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              Chưa có bài kiểm tra nào được nộp. Hãy chọn một đề ở mục <b>Luyện đề tổng hợp</b> để bắt đầu nhé!
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Đề kiểm tra</th>
                    <th className="px-4 py-3">Ngày nộp</th>
                    <th className="px-4 py-3 text-center">Điểm số</th>
                    <th className="px-4 py-3">Trạng thái & Nhận xét cô Tán Thị Diệp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attempts.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{a.examTitleVi}</div>
                        <div className="text-xs italic text-sky-700">{a.examTitleEn}</div>
                      </td>
                      <td className="px-4 py-3 font-mono-num text-xs text-slate-600">
                        {a.submittedAt.slice(0, 16).replace('T', ' ')}
                      </td>
                      <td className="px-4 py-3 text-center font-mono-num font-extrabold text-emerald-700">
                        {a.totalScore} / {a.maxTotalScore}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {a.status === 'pending-review' && (
                          <span className="font-bold text-amber-700">Chờ cô chấm phần tự luận · </span>
                        )}
                        {a.teacherFeedback || 'Chấm tự động hoàn tất.'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: TEACHER ASSESSMENT TOOLS */}
      {activeTab === 'teacher' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase text-sky-800">
                Công cụ kiểm tra đánh giá · {TEACHER_IDENTITY.roleLabelVi}: {TEACHER_IDENTITY.fullNameUpper}
              </div>
              <p className="text-sm text-slate-700">
                {role === 'teacher' || role === 'admin'
                  ? 'Cô đang ở quyền Giáo viên/Quản trị — đầy đủ quyền tạo đề, trộn mã đề tương đương, chấm tự luận và xuất bảng điểm Excel.'
                  : 'Mẹo: Chuyển sang vai trò "Giáo viên (Cô Tán Thị Diệp)" ở thanh trên cùng để dùng toàn bộ công cụ quản lý lớp.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                exportTableToExcel(
                  'BangDiemLop3A',
                  'BẢNG ĐIỂM KIỂM TRA LỚP 3A – EXAM MASTER GRADE 3',
                  ['Mã HS', 'Họ và tên', 'Đề thi', 'Ngày nộp', 'Điểm', 'Thang điểm', 'Nhận xét'],
                  attempts.map((a) => [
                    a.studentId,
                    a.studentName,
                    a.examTitleVi,
                    a.submittedAt.slice(0, 10),
                    a.totalScore,
                    a.maxTotalScore,
                    a.teacherFeedback || a.status,
                  ]),
                  'Bang_Diem_Lop_3A_Co_Tan_Thi_Diep.xlsx'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>Xuất Bảng điểm Excel (.xlsx)</span>
            </button>
          </div>

          {teacherToast && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-sm font-semibold text-emerald-900 flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {teacherToast}
              </span>
              <button type="button" onClick={() => setTeacherToast(null)} className="text-xs underline cursor-pointer">
                Đóng
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Add Custom Question */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Plus className="h-4 w-4 text-sky-600" />
                <span>Thêm câu hỏi song ngữ mới</span>
              </h3>
              <select
                value={newQSubject}
                onChange={(e) => setNewQSubject(e.target.value as 'math' | 'vietnamese')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="math">Môn Toán 3</option>
                <option value="vietnamese">Môn Tiếng Việt 3</option>
              </select>
              <input
                value={newQVi}
                onChange={(e) => setNewQVi(e.target.value)}
                placeholder="Nội dung câu hỏi tiếng Việt..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={newQEn}
                onChange={(e) => setNewQEn(e.target.value)}
                placeholder="English translation (A1)..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={newQOpts}
                onChange={(e) => setNewQOpts(e.target.value)}
                placeholder="Các đáp án trắc nghiệm cách nhau dấu phẩy (để trống nếu tự điền)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={newQAns}
                onChange={(e) => setNewQAns(e.target.value)}
                placeholder="Đáp án đúng chính xác..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={newQExpVi}
                onChange={(e) => setNewQExpVi(e.target.value)}
                placeholder="Giải thích ngắn gọn..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={handleAddQuestion}
                className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700 cursor-pointer"
              >
                Lưu vào ngân hàng câu hỏi
              </button>
            </div>

            {/* Matrix Exam Generator & Text Importer */}
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Shuffle className="h-4 w-4 text-indigo-600" />
                  <span>Tạo đề theo ma trận & Trộn mã đề tương đương</span>
                </h3>
                <input
                  value={matrixTitle}
                  onChange={(e) => setMatrixTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold text-slate-600">
                    Số câu hỏi
                    <input
                      type="number"
                      min={4}
                      max={15}
                      value={matrixMathCount}
                      onChange={(e) => setMatrixMathCount(Number(e.target.value) || 6)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono-num"
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-600">
                    Thời gian (phút)
                    <input
                      type="number"
                      min={15}
                      max={60}
                      value={matrixDuration}
                      onChange={(e) => setMatrixDuration(Number(e.target.value) || 35)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono-num"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleBuildMatrixExam}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
                  >
                    Sinh đề ma trận mới
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenerateVariant(BUILTIN_EXAMS[0])}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 cursor-pointer"
                  >
                    Trộn & Tải mã đề tương đương (Word)
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Upload className="h-4 w-4 text-amber-600" />
                  <span>Nhập nhanh đề từ văn bản (Mỗi dòng: Câu hỏi | Đáp án)</span>
                </h3>
                <textarea
                  rows={3}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={'Tính 7 × 8 = ? | 56\nTìm 1/3 của 27 | 9'}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm"
                />
                <button
                  type="button"
                  onClick={handleParseTextExam}
                  className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 cursor-pointer"
                >
                  Chuyển thành đề kiểm tra tương tác
                </button>
              </div>
            </div>
          </div>

          {/* Pending Essay/Dictation Grading */}
          {attempts.some((a) => a.maxManualScore > 0) && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Chấm bài tự luận & nhận xét của Cô {TEACHER_IDENTITY.fullNameUpper}
              </h3>
              {attempts
                .filter((a) => a.maxManualScore > 0)
                .map((att) => {
                  const state = gradingMap[att.id] || {
                    score: String(att.manualScore ?? ''),
                    feedback: att.teacherFeedback ?? '',
                  };
                  return (
                    <div key={att.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                      <div className="flex flex-wrap justify-between text-xs font-bold">
                        <span>{att.studentName} · {att.examTitleVi}</span>
                        <span className="font-mono-num text-sky-700">
                          Tự động: {att.autoScore}/{att.maxAutoScore} · Tự luận tối đa: {att.maxManualScore}đ
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 bg-white rounded-lg p-3 border border-slate-200">
                        {Object.values(att.answers).filter((v) => v.length > 20).join('\n---\n') || '(Chưa nhập bài viết)'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          max={att.maxManualScore}
                          placeholder={`Điểm tự luận (0–${att.maxManualScore})`}
                          value={state.score}
                          onChange={(e) =>
                            setGradingMap((p) => ({ ...p, [att.id]: { ...state, score: e.target.value } }))
                          }
                          className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono-num"
                        />
                        <input
                          placeholder="Nhận xét động viên từ cô Tán Thị Diệp..."
                          value={state.feedback}
                          onChange={(e) =>
                            setGradingMap((p) => ({ ...p, [att.id]: { ...state, feedback: e.target.value } }))
                          }
                          className="flex-1 min-w-[200px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const num = Math.min(att.maxManualScore, Math.max(0, Number(state.score) || 0));
                            onGradeAttempt(att.id, num, state.feedback || 'Cô khen con viết chăm chỉ, rõ ý!');
                            setTeacherToast(`Đã lưu điểm tự luận cho ${att.studentName}!`);
                          }}
                          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                        >
                          Lưu điểm
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
