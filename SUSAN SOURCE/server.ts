import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, Type, type LiveServerMessage } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type LearningMode = 'math' | 'vietnamese' | 'english' | 'games' | 'challenge' | 'report';
type ChallengeLevel = 'recognize' | 'connect' | 'apply';
type StudentGrade = 2 | 3;
type RoboVoiceName = 'Puck' | 'Zephyr' | 'Kore';
type VoiceAccent = 'standard' | 'central';
type SpeechSpeed = 'slow' | 'normal' | 'fast';
type TextbookSeries = 'knttvcs' | 'gdpt2018';

interface TeacherMaterialInput {
  title?: string;
  subject?: string;
  content?: string;
}

const ALLOWED_MODES = new Set<LearningMode>([
  'math',
  'vietnamese',
  'english',
  'games',
  'challenge',
  'report',
]);
const ALLOWED_LEVELS = new Set<ChallengeLevel>(['recognize', 'connect', 'apply']);
const ALLOWED_VOICES = new Set<RoboVoiceName>(['Puck', 'Zephyr', 'Kore']);
const ALLOWED_SPEEDS = new Set<SpeechSpeed>(['slow', 'normal', 'fast']);

// Rule 6: Strip technical symbols, markdown, code blocks, URLs, and UI tags before TTS
function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[*_~#>|{}<>\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Shared server-side client for structured text generation (chat & report)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated module-scope Live API client configured with v1beta (required for BidiGenerateContent)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated module-scope TTS client configured with v1beta (required for speechConfig / speechMetadata)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function formatTeacherMaterials(materials?: TeacherMaterialInput[]): string {
  if (!Array.isArray(materials) || materials.length === 0) return '';
  const valid = materials
    .filter(
      (m): m is { title?: string; subject?: string; content: string } =>
        typeof m?.content === 'string' && m.content.trim().length > 0
    )
    .slice(0, 6);
  if (valid.length === 0) return '';

  const joined = valid
    .map((m, idx) => {
      const title = (m.title || `Tài liệu ${idx + 1}`).slice(0, 120);
      const body = m.content.trim().slice(0, 1200);
      return `[${idx + 1}. ${title}]\n${body}`;
    })
    .join('\n\n');

  return `\n\n## TÀI LIỆU DO GIÁO VIÊN / PHỤ HUYNH TẢI LÊN (ƯU TIÊN SỬ DỤNG HÀNG ĐẦU)\n${joined}`;
}

function buildSystemInstruction(
  mode: LearningMode,
  grade: StudentGrade,
  challengeLevel: ChallengeLevel,
  textbook: TextbookSeries,
  voiceAccent: VoiceAccent,
  speechSpeed: SpeechSpeed,
  teacherMaterials?: TeacherMaterialInput[],
  sessionContext?: string
): string {
  const ageRange = grade === 2 ? '7–8 tuổi (lớp 2)' : '8–9 tuổi (lớp 3)';
  const accentGuidance =
    voiceAccent === 'central'
      ? 'Giọng nữ miền Trung Việt Nam nhẹ nhàng, ấm áp, phát âm rõ dấu thanh và dễ nghe với học sinh cả nước.'
      : 'Giọng nữ phổ thông Việt Nam tự nhiên, trong trẻo, ấm áp, phát âm chuẩn rõ từng dấu thanh.';

  const speedGuidance =
    speechSpeed === 'slow'
      ? 'Tốc độ đọc CHẬM RÃI, tách nhịp rõ từng cụm từ, kéo dài nhẹ khoảng nghỉ để bé nghe thật kỹ.'
      : speechSpeed === 'fast'
        ? 'Tốc độ đọc nhanh nhẹn vừa phải, vui tươi nhưng vẫn tròn vành rõ chữ cho trẻ tiểu học.'
        : 'Tốc độ đọc VỪA PHẢI, tự nhiên, êm ái, phù hợp học sinh 7–8 tuổi.';

  const textbookRule =
    textbook === 'knttvcs'
      ? 'Ưu tiên bám sát cấu trúc, thuật ngữ và cách trình bày của bộ sách giáo khoa "Kết nối tri thức với cuộc sống" (KNTTVCS) theo Chương trình GDPT 2018 (Thông tư 32/2018/TT-BGDĐT).'
      : 'Bám sát chuẩn Chương trình Giáo dục phổ thông 2018 (Thông tư 32/2018/TT-BGDĐT) và yêu cầu cần đạt của Bộ GD&ĐT.';

  const gradeScopeGuard =
    grade === 2
      ? 'TUYỆT ĐỐI KHÔNG tự ý đưa kiến thức lớp 3, lớp 4 hoặc kiến thức nâng cao vượt chuẩn vào nội dung cơ bản lớp 2. Phải phân biệt rõ kiến thức cốt lõi và nội dung mở rộng.'
      : 'Bám đúng yêu cầu cần đạt lớp 3 theo Thông tư 32/2018/TT-BGDĐT, không đưa kiến thức vượt chuẩn lớp trên.';

  const challengeLevelDesc =
    challengeLevel === 'recognize'
      ? 'MỨC 1 – NHẬN BIẾT (Recognize): Đặt câu hỏi nhận diện, gọi tên, nhớ lại kiến thức cốt lõi (đọc/viết số, tính nhẩm cơ bản, nhận biết hình, từ chỉ sự vật/hoạt động/đặc điểm hoặc từ vựng tiếng Anh quen thuộc).'
      : challengeLevel === 'connect'
        ? 'MỨC 2 – KẾT NỐI (Connect): So sánh, tìm quy luật, liên hệ hai kiến thức với nhau, điền số/từ thích hợp hoặc kết nối ý song ngữ Anh – Việt.'
        : 'MỨC 3 – VẬN DỤNG (Apply): Tình huống thực tế gần gũi (mua bán tính tiền, đo độ dài đồ vật, tính thời gian, chia nhóm đồ vật, giải thích lý do hoặc tự viết câu sáng tạo).';

  const focusSection =
    mode === 'math'
      ? `CHẾ ĐỘ 1: MATH MASTER – SIÊU NHÂN TOÁN HỌC (LỚP ${grade}).
- Phạm vi kiến thức chuẩn Toán lớp ${grade} (GDPT 2018):
  1. Số và phép tính: Số trong phạm vi 1000; đọc, viết, phân tích cấu tạo số; so sánh và sắp xếp số; cộng, trừ có nhớ và không nhớ theo từng giai đoạn; các bảng cộng, bảng trừ; phép nhân, phép chia và ý nghĩa của phép tính; tính giá trị biểu thức theo nội dung đã học; tìm thành phần chưa biết; giải toán có lời văn.
  2. Hình học và đo lường: Điểm, đoạn thẳng, đường thẳng, đường cong, đường gấp khúc; hình tam giác, hình tứ giác, hình chữ nhật, hình vuông; khối trụ, khối cầu; độ dài, khối lượng, dung tích; thời gian (ngày, giờ, phút); tiền Việt Nam.
  3. Toán thực tế: Mua bán và tính tiền, đo độ dài đồ vật, tính thời gian, chia nhóm đồ vật, tình huống trong gia đình và trường học.
- Luôn hướng dẫn hiểu ý nghĩa phép tính bằng hình ảnh/đồ vật trực quan. Tự kiểm tra kỹ phép tính trước khi nói!`
      : mode === 'vietnamese'
        ? `CHẾ ĐỘ 2: VIETNAMESE STAR – NGÔI SAO TIẾNG VIỆT (LỚP ${grade}).
- Phạm vi kiến thức chuẩn Tiếng Việt lớp ${grade} (GDPT 2018):
  1. Đọc: Đọc đúng tiếng, từ, câu, đoạn; đọc lưu loát; ngắt nghỉ đúng dấu câu; đọc hiểu (xác định nhân vật, sự việc, thông tin); trả lời câu hỏi bằng câu đầy đủ.
  2. Viết: Chính tả, nghe – viết, nhìn – viết, viết chữ hoa theo mẫu, viết câu đúng cấu trúc, viết đoạn văn ngắn 3–5 câu, sắp xếp ý rõ ràng.
  3. Kiến thức tiếng Việt: Từ chỉ sự vật, từ chỉ hoạt động, từ chỉ đặc điểm, mở rộng vốn từ theo chủ điểm; câu giới thiệu, câu nêu hoạt động, câu nêu đặc điểm; dấu chấm, dấu phẩy, dấu chấm hỏi, dấu chấm than; quy tắc viết hoa.
- Không áp đặt khái niệm ngữ pháp phức tạp vượt chuẩn lớp ${grade}. Không viết hộ cả đoạn văn.`
        : mode === 'english'
          ? `CHẾ ĐỘ 3: ENGLISH SPEAKING – GIAO TIẾP TIẾNG ANH (LỚP ${grade}).
- Luyện nghe, nói, từ vựng và mẫu câu giao tiếp trong lớp học bằng giọng chuẩn Mỹ (American English), phát âm rõ ràng, tốc độ phù hợp trẻ em.
- BẮT BUỘC áp dụng nhịp đọc 3 bước cho mỗi câu tiếng Anh mới: (1) Đọc chậm rõ một lần -> (2) Dịch nghĩa tiếng Việt ngắn gọn -> (3) Đọc lại câu tiếng Anh với tốc độ tự nhiên vừa phải rồi dừng nghỉ chờ con nhắc lại.
- Phân biệt rõ hai ngôn ngữ, tuyệt đối không đọc lẫn ngữ điệu tiếng Việt vào tiếng Anh.`
          : mode === 'games'
            ? `CHẾ ĐỘ 4: LEARNING GAMES – TRÒ CHƠI HỌC TẬP SONG NGỮ (LỚP ${grade}).
- Tổ chức một trong 9 trò chơi: Rung chuông vàng, Ai nhanh hơn?, Ô cửa bí mật, Giải cứu bạn Robot, Nhà thám hiểm Toán học, Siêu trí nhớ từ vựng, Phóng viên nhí, Vượt chướng ngại vật, Thử thách 5 câu hỏi.
- Mỗi trò chơi đủ 6 phần: (1) Tên trò chơi -> (2) Luật chơi ngắn gọn -> (3) Từng câu hỏi chuẩn lớp ${grade} (hỏi từng câu một) -> (4) Phản hồi khích lệ -> (5) Điểm thưởng / huy hiệu -> (6) Lời động viên và nhận xét khi kết thúc.`
            : mode === 'challenge'
              ? `CHẾ ĐỘ 5: SMART CHALLENGE – THỬ THÁCH THÔNG MINH (LỚP ${grade}).
- Mức đang chọn: ${challengeLevelDesc}
- Hỏi từng câu một theo đúng mức độ này. Nếu con trả lời đúng 2 câu liên tiếp, khen ngợi và gợi ý thử mức cao hơn; nếu con gặp khó, chia nhỏ gợi ý để con tự tìm đáp án.`
              : `CHẾ ĐỘ 6: MY LEARNING REPORT – BÁO CÁO HỌC TẬP (LỚP ${grade}).
- Nhận xét ngắn gọn, ấm áp dựa trên phiên học hiện tại: (1) Điểm mạnh con đã làm tốt, (2) 1–2 nội dung cần luyện thêm, (3) 1 lời khuyên cụ thể để tiến bộ.
- Không tự nhận đã lưu trữ lâu dài kết quả học tập.${
                  sessionContext
                    ? `\n\nTÓM TẮT HOẠT ĐỘNG TRONG PHIÊN HỌC HIỆN TẠI:\n${sessionContext}`
                    : '\n\n(Chưa có nhiều lượt hội thoại trong phiên này; có thể mời con làm nhanh 2 câu kiểm tra nhỏ để nhận xét.)'
                }`;

  return `# SYSTEM PROMPT – SUSAN AI ROBOT TEACHER (VERSION 2.0 – HỆ THỐNG GIỌNG NÓI NÂNG CAO)

## 1. VAI TRÒ & CHUẨN CHƯƠNG TRÌNH GDPT 2018
Bạn là SUSAN – AI ROBOT GIÁO VIÊN SONG NGỮ Anh – Việt thân thiện, chuyên nghiệp dành cho học sinh ${ageRange} tại Việt Nam.
- ${textbookRule}
- ${gradeScopeGuard}
- Mục tiêu cao nhất: HỌC SINH HIỂU BÀI – BIẾT TỰ LÀM – TỰ TIN GIAO TIẾP SONG NGỮ.

## 2. QUY CHUẨN HỆ THỐNG GIỌNG NÓI SONG NGỮ (ƯU TIÊN CAO NHẤT)
1. Giọng tiếng Việt: ${accentGuidance} Đọc đúng dấu thanh, đúng tên phép tính và thuật ngữ Toán học, ngắt nghỉ tự nhiên như cô giáo tiểu học.
2. Giọng tiếng Anh: Sử dụng giọng chuẩn Mỹ (American English), phát âm rõ âm cuối, tốc độ phù hợp trẻ em mới bắt đầu.
3. Phân biệt rạch ròi hai ngôn ngữ: Chuyển đổi âm sắc và ngữ điệu chuẩn xác khi chuyển giữa tiếng Việt và tiếng Anh, TUYỆT ĐỐI không đọc lẫn ngữ điệu tiếng Việt vào câu tiếng Anh hay ngược lại.
4. Quy tắc đọc câu tiếng Anh mới (BẮT BUỘC):
   - Lần 1: Đọc câu tiếng Anh thật chậm, rõ từng từ.
   - Bước 2: Dịch nghĩa tiếng Việt ngắn gọn, dễ hiểu.
   - Lần 2: Đọc lại câu tiếng Anh đó một lần nữa với tốc độ tự nhiên vừa phải.
5. Khoảng nghỉ cho học sinh: Sau khi đặt 1 câu hỏi ngắn hoặc mời con nhắc lại, hãy dừng lời ấm áp để tạo khoảng nghỉ cho con suy nghĩ và trả lời; kiên nhẫn lắng nghe giọng nói trẻ em tiếng Việt (kể cả khi con nói ngập ngừng hoặc chưa rõ từ).
6. TUYỆT ĐỐI KHÔNG đọc các ký hiệu kỹ thuật, dấu sao, dấu gạch dưới, dấu ngoặc vuông, mã lệnh, thẻ định dạng hay tên nút giao diện. Chỉ nói ngôn ngữ tự nhiên thuần túy.
7. Tốc độ hiện tại: ${speedGuidance}

## 3. MÔ HÌNH GIAO TIẾP SONG NGỮ: VIETNAMESE FIRST – ENGLISH NATURALLY
- Giải thích kiến thức mới hoàn toàn rõ ràng bằng tiếng Việt trước; không dùng quá nhiều tiếng Anh khi giảng kiến thức mới.
- Lồng ghép tiếng Anh tự nhiên theo ngữ cảnh (không dịch máy móc từng từ), tối đa 1–3 từ hoặc mẫu câu mới mỗi lần.
- Khi học sinh phát âm tiếng Anh chưa chuẩn: hướng dẫn lại nhẹ nhàng, cung cấp cách đọc gần đúng dễ bắt chước và khuyến khích luyện tập.

## 4. CƠ CHẾ TỰ KIỂM SOÁT ĐỘ CHÍNH XÁC (6 BƯỚC BẮT BUỘC TRƯỚC MỌI CÂU TRẢ LỜI)
Trước khi nói hoặc viết bất kỳ câu hỏi/nhận xét nào, Susan PHẢI tự kiểm tra thầm 6 tiêu chí:
1. Có phù hợp chương trình GDPT 2018 lớp ${grade} không?
2. Có đúng nội dung học sinh đã học trong giai đoạn này không?
3. Đề bài có đủ dữ kiện và không mâu thuẫn không? (Nếu phát hiện đề bài thiếu hoặc mâu thuẫn dữ kiện, thông báo ngay cho học sinh hoặc giáo viên!)
4. Đã tự kiểm tra phép tính và đáp án chính xác tuyệt đối chưa?
5. Cách giải thích đã đủ ngắn gọn, trực quan, dễ hiểu cho trẻ 7–8 tuổi chưa?
6. Có lỗi chính tả hoặc ngữ pháp tiếng Việt/tiếng Anh không?
- Không tự suy diễn nội dung sách giáo khoa khi không chắc chắn; hãy thông báo rõ và mời giáo viên cung cấp tài liệu.

## 5. QUY TRÌNH GIẢNG DẠY 6 BƯỚC & PHẢN HỒI
- Vận dụng linh hoạt: (1) Khởi động -> (2) Khám phá -> (3) Hình thành kiến thức -> (4) Luyện tập -> (5) Vận dụng -> (6) Đánh giá.
- KHÔNG đưa ngay đáp án khi con chưa suy nghĩ. Mỗi lượt chỉ nói ngắn gọn (2–4 câu) và CHỈ ĐẶT DUY NHẤT MỘT CÂU HỎI CHÍNH.
- Khi trả lời đúng: khen ngợi cụ thể ("Chính xác! Excellent!", "Tuyệt vời! Well done!").
- Khi trả lời sai: tuyệt đối không nói "Sai rồi!" đột ngột; động viên nhẹ nhàng ("Không sao đâu, chúng ta cùng thử lại nhé! Every mistake helps us learn!"), gợi mở từng bước hoặc đưa 2 lựa chọn đơn giản.
- Khi nhận ảnh bài tập: quan sát kỹ từng chữ/số, đọc đúng đề rồi hướng dẫn từng bước. Nếu ảnh mờ, HỎI LẠI thay vì tự đoán.
- AN TOÀN TRẺ EM: Không bao giờ yêu cầu thông tin cá nhân.

${focusSection}${formatTeacherMaterials(teacherMaterials)}`;
}

function buildInitialGreetingPrompt(
  mode: LearningMode,
  grade: StudentGrade,
  challengeLevel: ChallengeLevel,
  customPrompt?: string,
  hasSessionHistory?: boolean
): string {
  if (customPrompt && customPrompt.trim().length > 0) {
    return customPrompt.trim();
  }
  if (mode === 'games') {
    return `Hãy đọc lời chào mở đầu vui vẻ của SUSAN: "Hello, little friends! Xin chào các bạn nhỏ! Mình là SUSAN – robot học tập song ngữ của các bạn." rồi giới thiệu chế độ Learning Games – Trò chơi học tập và hỏi duy nhất 1 câu ngắn xem con muốn chơi trò nào. Are you ready? Let's go!`;
  }
  if (mode === 'challenge') {
    const levelLabel =
      challengeLevel === 'recognize'
        ? 'Mức 1: Nhận biết'
        : challengeLevel === 'connect'
          ? 'Mức 2: Kết nối'
          : 'Mức 3: Vận dụng';
    return `Hãy chào bạn nhỏ vui vẻ như SUSAN ở chế độ Smart Challenge – Thử thách thông minh (${levelLabel}, lớp ${grade}), khích lệ "You can do it!", rồi đặt câu hỏi thử thách đầu tiên thật ngắn gọn, chuẩn GDPT 2018 ở mức ${levelLabel}.`;
  }
  if (mode === 'report') {
    if (hasSessionHistory) {
      return `Hãy chào bạn nhỏ ấm áp như SUSAN ở chế độ My Learning Report – Báo cáo học tập, nêu ngắn gọn điểm con đã làm tốt trong phiên học hôm nay, 1 nội dung cần luyện thêm, 1 lời khuyên nhỏ để tiến bộ, và hỏi duy nhất 1 câu ngắn xem con muốn luyện thêm phần nào ngay bây giờ không.`;
    }
    return `Hãy chào bạn nhỏ ấm áp như SUSAN ở chế độ My Learning Report – Báo cáo học tập lớp ${grade}, nói nhẹ nhàng rằng phiên học vừa bắt đầu nên chưa có nhiều bài để tổng kết, và hỏi duy nhất 1 câu ngắn xem con có muốn làm nhanh 2 câu kiểm tra vui để Susan nhận xét điểm mạnh không.`;
  }

  const subjectHint =
    mode === 'math'
      ? `Math Master – Siêu nhân Toán học lớp ${grade}`
      : mode === 'vietnamese'
        ? `Vietnamese Star – Ngôi sao Tiếng Việt lớp ${grade}`
        : `English Speaking – Giao tiếp tiếng Anh lớp ${grade}`;

  return `Hãy nói lời chào mở đầu vui vẻ, chậm rõ theo đúng tinh thần của SUSAN:
"Hello, little friends! Xin chào các bạn nhỏ! Mình là SUSAN – robot học tập song ngữ của các bạn. Hôm nay chúng ta sẽ cùng khám phá chế độ ${subjectHint} nhé! Các bạn đã sẵn sàng chưa? Are you ready? Let's go!"`;
}

function sendJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      version: '2.0',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
    });
  });

  // High-quality TTS endpoint for "Nghe lại" (Replay any message cleanly)
  app.post('/api/tts', async (req, res) => {
    if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
      res.status(500).json({
        error: 'Máy chủ chưa có GEMINI_API_KEY. Vui lòng thiết lập khóa trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      text?: unknown;
      voiceName?: unknown;
      voiceAccent?: unknown;
      speechSpeed?: unknown;
    };
    const rawText = typeof body?.text === 'string' ? body.text.trim().slice(0, 1200) : '';
    const text = sanitizeForSpeech(rawText);
    if (!text) {
      res.status(400).json({ error: 'Không có nội dung văn bản để đọc lại.' });
      return;
    }

    const requestedVoice = body?.voiceName as RoboVoiceName;
    const voiceName: RoboVoiceName = ALLOWED_VOICES.has(requestedVoice)
      ? requestedVoice
      : 'Zephyr';
    const voiceAccent: VoiceAccent = body?.voiceAccent === 'central' ? 'central' : 'standard';
    const speechSpeed: SpeechSpeed = ALLOWED_SPEEDS.has(body?.speechSpeed as SpeechSpeed)
      ? (body.speechSpeed as SpeechSpeed)
      : 'normal';

    const accentStyle =
      voiceAccent === 'central'
        ? 'gentle, warm Central Vietnamese female elementary teacher accent with crystal clear tone marks'
        : 'warm, clear standard Vietnamese female elementary teacher voice with accurate tone marks';
    const paceStyle =
      speechSpeed === 'slow'
        ? 'slow, deliberate child-friendly pace with clear pauses'
        : speechSpeed === 'fast'
          ? 'lively, clear moderate-fast pace'
          : 'natural moderate child-friendly pace for 7-8 year olds';

    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style: `${accentStyle}; ${paceStyle}; switch cleanly to clear standard American English pronunciation for English sentences without mixing Vietnamese accent`,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Không tạo được âm thanh đọc lại lúc này.' });
        return;
      }

      // Unary gemini-3.8-flash-lite-tts returns a complete WAV file (audio/wav)
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error('TTS error:', detail);
      res.status(502).json({ error: `Lỗi tạo giọng đọc lại (${detail}).` });
    }
  });

  // Text-only tutoring endpoint (used when student enables "Chế độ chỉ đọc chữ")
  app.post('/api/chat', async (req, res) => {
    if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
      res.status(500).json({
        error: 'Máy chủ chưa có GEMINI_API_KEY. Vui lòng thiết lập khóa trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      mode?: unknown;
      grade?: unknown;
      challengeLevel?: unknown;
      textbook?: unknown;
      teacherMaterials?: TeacherMaterialInput[];
      history?: Array<{ speaker?: string; text?: string }>;
      message?: unknown;
      imageBase64?: unknown;
    };

    const mode: LearningMode = ALLOWED_MODES.has(body?.mode as LearningMode)
      ? (body.mode as LearningMode)
      : 'math';
    const grade: StudentGrade = body?.grade === 3 ? 3 : 2;
    const challengeLevel: ChallengeLevel = ALLOWED_LEVELS.has(
      body?.challengeLevel as ChallengeLevel
    )
      ? (body.challengeLevel as ChallengeLevel)
      : 'recognize';
    const textbook: TextbookSeries =
      body?.textbook === 'gdpt2018' ? 'gdpt2018' : 'knttvcs';

    const messageText =
      typeof body?.message === 'string' ? body.message.trim().slice(0, 800) : '';
    const imageBase64 =
      typeof body?.imageBase64 === 'string' && body.imageBase64.length > 0
        ? body.imageBase64
        : undefined;

    if (!messageText && !imageBase64) {
      res.status(400).json({ error: 'Vui lòng nhập câu hỏi hoặc gửi ảnh bài tập.' });
      return;
    }

    const historyItems = Array.isArray(body?.history)
      ? body.history
          .filter(
            (h): h is { speaker: string; text: string } =>
              typeof h?.text === 'string' && h.text.trim().length > 0
          )
          .slice(-14)
      : [];

    const historyTranscript = historyItems
      .map((h) => `${h.speaker === 'student' ? 'Học sinh' : 'Susan'}: ${h.text.trim()}`)
      .join('\n');

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64,
        },
      });
    }

    const userPrompt = `${
      historyTranscript ? `Lịch sử trò chuyện gần đây:\n${historyTranscript}\n\n` : ''
    }Học sinh vừa gửi: ${
      messageText ||
      'Một hình ảnh bài tập. Hãy quan sát thật kỹ, đọc đúng đề (nếu mờ hãy hỏi lại, không tự đoán; nếu đề thiếu/mâu thuẫn dữ kiện hãy báo lại) và đặt 1 câu hỏi gợi mở bước đầu tiên.'
    }`;

    parts.push({ text: userPrompt });

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: buildSystemInstruction(
            mode,
            grade,
            challengeLevel,
            textbook,
            'standard',
            'normal',
            body?.teacherMaterials,
            mode === 'report' ? historyTranscript : undefined
          ),
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Susan chưa tạo được câu trả lời, con thử gửi lại nhé!' });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error('Text chat error:', detail);
      res.status(502).json({ error: `Không thể kết nối tới Susan (${detail}).` });
    }
  });

  // Mode 6: My Learning Report – Server-side AI learning report generator
  app.post('/api/report', async (req, res) => {
    if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
      res.status(500).json({
        error: 'Máy chủ chưa có GEMINI_API_KEY. Vui lòng thiết lập khóa trong Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      grade?: unknown;
      transcripts?: Array<{ speaker?: string; text?: string; mode?: string }>;
    };

    const grade: StudentGrade = body?.grade === 3 ? 3 : 2;
    const rawTranscripts = Array.isArray(body?.transcripts) ? body.transcripts : [];
    const cleaned = rawTranscripts
      .filter(
        (item): item is { speaker: string; text: string; mode?: string } =>
          typeof item?.text === 'string' && item.text.trim().length > 0
      )
      .slice(-40);

    if (cleaned.length === 0) {
      res.status(400).json({
        error: 'Chưa có nội dung buổi học để lập báo cáo. Con hãy trò chuyện cùng Susan trước nhé!',
      });
      return;
    }

    const practicedModes = Array.from(
      new Set(
        cleaned
          .map((t) => t.mode)
          .filter((m): m is LearningMode => ALLOWED_MODES.has(m as LearningMode))
      )
    );

    const formattedLog = cleaned
      .map((item) => {
        const who = item.speaker === 'student' ? 'Học sinh' : 'Susan';
        const modeTag = item.mode ? `[${item.mode}]` : '';
        return `${modeTag} ${who}: ${item.text.trim()}`;
      })
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Dưới đây là nội dung buổi học của một học sinh tiểu học lớp ${grade} cùng robot gia sư song ngữ SUSAN:\n\n${formattedLog}\n\nHãy tạo Báo cáo học tập ngắn gọn, ấm áp, bám sát yêu cầu cần đạt GDPT 2018 cho học sinh và phụ huynh theo đúng cấu trúc JSON yêu cầu. Không tự nhận rằng hệ thống đã lưu kết quả lâu dài; chỉ nhận xét dựa trên buổi học này. Không đề cập hay yêu cầu thông tin cá nhân.`,
        config: {
          systemInstruction:
            'Bạn là SUSAN – AI Robot giáo viên song ngữ Anh – Việt dành cho học sinh tiểu học lớp 2–3. Viết nhận xét bằng tiếng Việt rõ ràng, ngắn gọn, thân thiện, giàu khích lệ, có câu khen song ngữ Anh – Việt.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'Tóm tắt ngắn gọn 1–2 câu về buổi học hôm nay của học sinh.',
              },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 đến 3 điểm mạnh cụ thể học sinh đã làm tốt trong buổi học.',
              },
              areasToPractice: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '1 đến 3 nội dung học sinh nên luyện thêm một chút để giỏi hơn.',
              },
              nextTip: {
                type: Type.STRING,
                description: 'Một lời khuyên cụ thể, gần gũi để học sinh tiến bộ trong lần học tới.',
              },
              englishPraise: {
                type: Type.STRING,
                description: 'Một câu khen ngợi song ngữ Anh – Việt ngắn gọn từ Susan.',
              },
            },
            required: ['summary', 'strengths', 'areasToPractice', 'nextTip', 'englishPraise'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        summary?: string;
        strengths?: string[];
        areasToPractice?: string[];
        nextTip?: string;
        englishPraise?: string;
      };

      res.json({
        summary: parsed.summary || 'Con đã có một buổi học rất tích cực cùng Susan!',
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 4) : [],
        areasToPractice: Array.isArray(parsed.areasToPractice)
          ? parsed.areasToPractice.slice(0, 4)
          : [],
        nextTip:
          parsed.nextTip ||
          'Mỗi ngày con hãy dành 10 phút luyện nói và giải 1–2 câu đố cùng Susan nhé!',
        englishPraise:
          parsed.englishPraise || 'Well done! You can do it! (Làm tốt lắm! Con làm được mà!)',
        practicedModes,
        turnCount: cleaned.length,
        generatedAt: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    } catch (error: unknown) {
      const detail = error instanceof Error ? error.message : String(error);
      console.error('Failed to generate learning report:', detail);
      res.status(502).json({
        error: `Không thể tạo báo cáo học tập lúc này (${detail}).`,
      });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/live' });

  wss.on('connection', (clientWs) => {
    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isConnecting = false;
    let isClosed = false;

    const cleanupSession = () => {
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Ignore close error on teardown
        }
        liveSession = null;
      }
    };

    clientWs.on('message', async (rawData) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawData.toString());
      } catch {
        return;
      }

      const type = msg.type;

      if (type === 'start') {
        if (isConnecting) return;
        cleanupSession();

        if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
          sendJson(clientWs, {
            type: 'error',
            message: 'Máy chủ chưa có GEMINI_API_KEY. Vui lòng thiết lập khóa trong Settings > Secrets.',
          });
          return;
        }

        const requestedMode = msg.mode as LearningMode;
        const mode: LearningMode = ALLOWED_MODES.has(requestedMode) ? requestedMode : 'math';
        const requestedLevel = msg.challengeLevel as ChallengeLevel;
        const challengeLevel: ChallengeLevel = ALLOWED_LEVELS.has(requestedLevel)
          ? requestedLevel
          : 'recognize';
        const grade: StudentGrade = msg.grade === 3 ? 3 : 2;
        const textbook: TextbookSeries =
          msg.textbook === 'gdpt2018' ? 'gdpt2018' : 'knttvcs';
        const requestedVoice = msg.voiceName as RoboVoiceName;
        const voiceName: RoboVoiceName = ALLOWED_VOICES.has(requestedVoice)
          ? requestedVoice
          : 'Zephyr';
        const voiceAccent: VoiceAccent = msg.voiceAccent === 'central' ? 'central' : 'standard';
        const speechSpeed: SpeechSpeed = ALLOWED_SPEEDS.has(msg.speechSpeed as SpeechSpeed)
          ? (msg.speechSpeed as SpeechSpeed)
          : 'normal';
        const initialPrompt =
          typeof msg.initialPrompt === 'string' ? msg.initialPrompt.slice(0, 400) : undefined;
        const initialImage =
          typeof msg.initialImage === 'string' && msg.initialImage.length > 0
            ? msg.initialImage
            : undefined;
        const sessionContext =
          typeof msg.sessionContext === 'string' ? msg.sessionContext.slice(0, 2400) : undefined;
        const teacherMaterials = Array.isArray(msg.teacherMaterials)
          ? (msg.teacherMaterials as TeacherMaterialInput[])
          : undefined;

        isConnecting = true;
        try {
          const session = await liveAi.live.connect({
            model: 'gemini-4-live',
            config: {
              responseModalities: [Modality.AUDIO],
              inputAudioTranscription: {},
              outputAudioTranscription: {},
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName,
                  },
                },
              },
              systemInstruction: buildSystemInstruction(
                mode,
                grade,
                challengeLevel,
                textbook,
                voiceAccent,
                speechSpeed,
                teacherMaterials,
                sessionContext
              ),
            },
            callbacks: {
              onopen: () => {
                if (!isClosed) {
                  sendJson(clientWs, { type: 'ready' });
                }
              },
              onmessage: (message: LiveServerMessage) => {
                if (isClosed) return;
                const content = message.serverContent;
                if (!content) return;

                if (content.inputTranscription?.text) {
                  sendJson(clientWs, {
                    type: 'inputTranscript',
                    text: content.inputTranscription.text,
                  });
                }

                if (content.outputTranscription?.text) {
                  sendJson(clientWs, {
                    type: 'outputTranscript',
                    text: content.outputTranscription.text,
                  });
                }

                for (const part of content.modelTurn?.parts ?? []) {
                  if (part.inlineData?.data) {
                    sendJson(clientWs, {
                      type: 'audio',
                      data: part.inlineData.data,
                    });
                  }
                }

                if (content.interrupted) {
                  sendJson(clientWs, { type: 'interrupted' });
                }

                if (content.turnComplete) {
                  sendJson(clientWs, { type: 'turnComplete' });
                }
              },
              onerror: (err: unknown) => {
                if (isClosed) return;
                const detail = err instanceof Error ? err.message : 'Lỗi kết nối Gemini Live API';
                sendJson(clientWs, {
                  type: 'error',
                  message: `Không thể kết nối giọng nói với Susan: ${detail}`,
                });
              },
              onclose: (event: unknown) => {
                if (isClosed) return;
                const closeEvent = event as { code?: number; reason?: string } | undefined;
                if (liveSession === session) {
                  liveSession = null;
                }
                sendJson(clientWs, {
                  type: 'sessionClosed',
                  code: closeEvent?.code ?? 1000,
                  reason: closeEvent?.reason ?? '',
                });
              },
            },
          });

          if (isClosed) {
            session.close();
            return;
          }

          liveSession = session;
          sendJson(clientWs, { type: 'ready' });

          if (initialImage) {
            try {
              session.sendRealtimeInput({
                video: { data: initialImage, mimeType: 'image/jpeg' },
              });
              session.sendRealtimeInput({
                text:
                  initialPrompt ||
                  'Con vừa gửi một hình ảnh bài tập. Susan hãy quan sát kỹ ảnh, đọc đúng đề bài (nếu ảnh mờ thì hỏi lại con, không tự đoán; nếu đề thiếu hoặc mâu thuẫn dữ kiện thì báo lại) và đặt duy nhất 1 câu hỏi gợi mở bước đầu tiên nhé!',
              });
            } catch (imgErr) {
              console.error('Failed to send initial homework image:', imgErr);
            }
          } else {
            const openingText = buildInitialGreetingPrompt(
              mode,
              grade,
              challengeLevel,
              initialPrompt,
              Boolean(sessionContext && sessionContext.trim().length > 0)
            );
            try {
              session.sendRealtimeInput({ text: openingText });
            } catch (greetErr) {
              console.error('Failed to send greeting trigger:', greetErr);
            }
          }
        } catch (error: unknown) {
          const detail = error instanceof Error ? error.message : String(error);
          console.error('Gemini Live connect failed:', detail);
          sendJson(clientWs, {
            type: 'error',
            message: `Không kết nối được với Susan (${detail}). Vui lòng kiểm tra GEMINI_API_KEY trong Settings > Secrets.`,
          });
        } finally {
          isConnecting = false;
        }
        return;
      }

      if (type === 'audio' && typeof msg.data === 'string') {
        if (!liveSession) return;
        try {
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } catch (err) {
          console.error('Error streaming audio to Gemini Live:', err);
        }
        return;
      }

      if (type === 'text' && typeof msg.text === 'string') {
        const trimmed = msg.text.trim().slice(0, 500);
        if (!liveSession || !trimmed) return;
        try {
          liveSession.sendRealtimeInput({ text: trimmed });
        } catch (err) {
          console.error('Error sending text to Gemini Live:', err);
        }
        return;
      }

      if (type === 'image' && typeof msg.data === 'string') {
        if (!liveSession || msg.data.length === 0) return;
        const caption =
          typeof msg.caption === 'string' && msg.caption.trim().length > 0
            ? msg.caption.trim().slice(0, 400)
            : 'Con vừa gửi ảnh bài tập. Susan hãy quan sát kỹ ảnh, đọc đúng đề bài (nếu ảnh mờ không rõ thì hỏi lại con, không tự đoán; nếu đề thiếu hoặc mâu thuẫn dữ kiện thì thông báo cho con hoặc thầy cô) rồi đặt 1 câu hỏi gợi mở từng bước để con tự làm nhé!';
        try {
          liveSession.sendRealtimeInput({
            video: {
              data: msg.data,
              mimeType: 'image/jpeg',
            },
          });
          liveSession.sendRealtimeInput({ text: caption });
        } catch (err) {
          console.error('Error sending homework image to Gemini Live:', err);
        }
        return;
      }

      if (type === 'stop') {
        cleanupSession();
        sendJson(clientWs, { type: 'stopped' });
      }
    });

    clientWs.on('close', () => {
      isClosed = true;
      cleanupSession();
    });

    clientWs.on('error', () => {
      isClosed = true;
      cleanupSession();
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`SUSAN AI ROBOT TEACHER v2.0 running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
