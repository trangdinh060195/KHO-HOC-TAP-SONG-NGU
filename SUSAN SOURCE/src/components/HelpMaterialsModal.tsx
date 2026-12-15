import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BookMarked,
  CheckCircle2,
  FileUp,
  HelpCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { TeacherMaterial, TextbookSeries } from '../types/tutor';

interface HelpMaterialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  textbook: TextbookSeries;
  onTextbookChange: (series: TextbookSeries) => void;
  materials: TeacherMaterial[];
  onAddMaterial: (material: Omit<TeacherMaterial, 'id' | 'addedAt'>) => void;
  onRemoveMaterial: (id: string) => void;
}

export function HelpMaterialsModal({
  isOpen,
  onClose,
  textbook,
  onTextbookChange,
  materials,
  onAddMaterial,
  onRemoveMaterial,
}: HelpMaterialsModalProps) {
  const [activeTab, setActiveTab] = useState<'guide' | 'materials'>('guide');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<'math' | 'vietnamese' | 'english' | 'general'>('math');
  const [content, setContent] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    if (!/\.(txt|md|csv)$/i.test(file.name)) {
      setUploadError('Vui lòng tải lên tệp văn bản (.txt hoặc .md), hoặc dán nội dung bài học trực tiếp bên dưới.');
      return;
    }
    try {
      const text = await file.text();
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ''));
      }
      setContent(text.slice(0, 2000));
    } catch {
      setUploadError('Không đọc được nội dung tệp vừa chọn.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;
    onAddMaterial({
      title: title.trim() || 'Tài liệu bài học giáo viên tải lên',
      subject,
      content: trimmedContent.slice(0, 2000),
    });
    setTitle('');
    setContent('');
    setUploadError(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Trợ giúp và Tài liệu giảng dạy của giáo viên"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-white rounded-3xl border border-[#D4E6F2] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E5F0F8] shrink-0">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#0284C7] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-lg font-extrabold text-[#10243E]">
              Trợ giúp &amp; Tài liệu giáo viên
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#DCE7F5] text-[#4B6380] hover:bg-[#F4F9FC] hover:text-[#10243E] transition-colors cursor-pointer"
            aria-label="Đóng cửa sổ trợ giúp"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean Segmented Tab Switcher */}
        <div className="px-5 pt-3 pb-2 bg-[#F8FCFF] border-b border-[#E5F0F8] shrink-0">
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EAF4FB] rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'guide'
                  ? 'bg-white text-[#0284C7] shadow-sm'
                  : 'text-[#4B6380] hover:text-[#10243E]'
              }`}
            >
              <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hướng dẫn sử dụng</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('materials')}
              className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'materials'
                  ? 'bg-white text-[#0284C7] shadow-sm'
                  : 'text-[#4B6380] hover:text-[#10243E]'
              }`}
            >
              <BookMarked className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tài liệu SGK &amp; Giáo viên ({materials.length})</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {activeTab === 'guide' ? (
            <>
              <div className="space-y-2">
                <h3 className="font-display text-sm font-extrabold text-[#10243E]">
                  Cách học cùng Robot SUSAN
                </h3>
                <ul className="space-y-2 text-sm text-[#314A68] font-semibold leading-relaxed">
                  <li>
                    <span className="font-bold text-[#0284C7]">1. Trò chuyện bằng giọng nói:</span>{' '}
                    Chọn 1 trong 6 chế độ học, nhấn nút <strong>Bắt đầu học cùng Susan</strong> và nói tiếng Việt hoặc tiếng Anh trực tiếp.
                  </li>
                  <li>
                    <span className="font-bold text-[#0284C7]">2. Gửi ảnh bài tập:</span>{' '}
                    Nhấn nút <strong>Ảnh bài tập</strong> ở góc dưới khung hội thoại để chụp hoặc chọn trang bài tập. Susan sẽ đọc đúng đề và hướng dẫn từng bước; nếu ảnh mờ, Susan sẽ hỏi lại thay vì tự đoán.
                  </li>
                  <li>
                    <span className="font-bold text-[#0284C7]">3. Nghe lại &amp; Chỉ đọc chữ:</span>{' '}
                    Nhấn <strong>Nghe lại</strong> để nghe Susan đọc lại câu vừa nói, kéo thanh âm lượng hoặc bật <strong>Chỉ đọc chữ</strong> khi học ở nơi yên tĩnh.
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-[#F4F9FC] border border-[#D8E9F5] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0D9488]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Cơ chế kiểm soát độ chính xác 6 bước (GDPT 2018)</span>
                </div>
                <p className="text-xs sm:text-sm text-[#3F5876] leading-relaxed font-semibold">
                  Trước mỗi câu hỏi hoặc giải thích, Susan luôn đối chiếu: chuẩn Thông tư 32/2018/TT-BGDĐT lớp 2, đúng nội dung giai đoạn học, dữ kiện đầy đủ không mâu thuẫn, kiểm tra phép tính chính xác tuyệt đối, giải thích dễ hiểu bằng tiếng Việt trước và lồng ghép tiếng Anh tự nhiên.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Textbook Series Selection */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#546B87]">
                  Bộ sách giáo khoa ưu tiên
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onTextbookChange('knttvcs')}
                    className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      textbook === 'knttvcs'
                        ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0C4A6E]'
                        : 'bg-white border-[#DCE7F5] text-[#314A68] hover:bg-[#F8FCFF]'
                    }`}
                  >
                    <p className="text-sm font-bold">Kết nối tri thức với cuộc sống</p>
                    <p className="text-xs opacity-80">Ưu tiên chuẩn SGK KNTTVCS lớp 2</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTextbookChange('gdpt2018')}
                    className={`min-h-[48px] px-4 py-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      textbook === 'gdpt2018'
                        ? 'bg-[#E0F2FE] border-[#0284C7] text-[#0C4A6E]'
                        : 'bg-white border-[#DCE7F5] text-[#314A68] hover:bg-[#F8FCFF]'
                    }`}
                  >
                    <p className="text-sm font-bold">Chương trình GDPT 2018 chung</p>
                    <p className="text-xs opacity-80">Chuẩn yêu cầu cần đạt Thông tư 32</p>
                  </button>
                </div>
              </div>

              {/* Add Teacher Material Form */}
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl bg-[#F8FCFF] border border-[#D8E9F5] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#10243E]">
                    Bổ sung tài liệu bài học cho Susan
                  </p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".txt,.md,.csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#CFE2F2] text-xs font-bold text-[#0284C7] hover:bg-[#E0F2FE] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tải tệp .txt / .md</span>
                  </button>
                </div>

                {uploadError && (
                  <p className="text-xs font-semibold text-rose-700">{uploadError}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Tên bài học (VD: Tuần 12 - Phép trừ có nhớ)"
                    className="sm:col-span-2 min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-[#CFE2F2] text-sm font-semibold text-[#10243E] focus:outline-none focus:border-[#0284C7]"
                  />
                  <select
                    value={subject}
                    onChange={(e) =>
                      setSubject(
                        e.target.value as 'math' | 'vietnamese' | 'english' | 'general'
                      )
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl bg-white border border-[#CFE2F2] text-sm font-bold text-[#10243E] focus:outline-none focus:border-[#0284C7]"
                    aria-label="Chọn môn học cho tài liệu"
                  >
                    <option value="math">Toán</option>
                    <option value="vietnamese">Tiếng Việt</option>
                    <option value="english">Tiếng Anh</option>
                    <option value="general">Tổng hợp</option>
                  </select>
                </div>

                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Dán nội dung bài học, đoạn đọc hiểu, từ vựng hoặc đề bài từ SGK Kết nối tri thức để Susan ưu tiên giảng dạy..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#CFE2F2] text-sm font-semibold text-[#10243E] focus:outline-none focus:border-[#0284C7]"
                />

                <button
                  type="submit"
                  disabled={!content.trim()}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:bg-[#BBD4F5] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Cập nhật kiến thức cho Susan</span>
                </button>
              </form>

              {/* Saved Teacher Materials List */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#546B87]">
                  Tài liệu giáo viên đã tải lên ({materials.length})
                </p>
                {materials.length === 0 ? (
                  <p className="text-xs text-[#617895] bg-[#F8FCFF] border border-[#E5F0F8] rounded-xl px-4 py-3 font-semibold">
                    Chưa có tài liệu riêng. Susan hiện đang giảng dạy theo chuẩn SGK{' '}
                    {textbook === 'knttvcs' ? 'Kết nối tri thức với cuộc sống' : 'GDPT 2018'}.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {materials.map((mat) => (
                      <div
                        key={mat.id}
                        className="flex items-start justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#DCE7F5]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#10243E] truncate">
                            {mat.title}
                          </p>
                          <p className="text-xs text-[#546B87] mt-0.5 line-clamp-2">
                            {mat.content}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveMaterial(mat.id)}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#617895] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                          aria-label={`Xóa tài liệu ${mat.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
