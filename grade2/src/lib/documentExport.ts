import {
  CustomTeacherLesson,
  ExamAttempt,
  ExamPaper,
  ExamQuestion,
  StudentProgress,
  TEACHER_FULL_NAME,
  TeacherProfile,
  WritingExamPaper,
} from '../types';

function escapeHtml(value: string | number | undefined | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateVi(date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `Ngày ${d} tháng ${m} năm ${y}`;
}

export interface PrintableDocumentModel {
  filenameBase: string;
  documentKindVi: string;
  titleVi: string;
  titleEn?: string;
  subtitleVi?: string;
  teacherProfile: TeacherProfile;
  studentHeader?: boolean;
  durationMin?: number;
  sections: {
    headingVi: string;
    headingEn?: string;
    paragraphs?: string[];
    items?: {
      numberLabel: string;
      textVi: string;
      textEn?: string;
      options?: string[];
      extraLines?: number;
      answerKey?: string;
    }[];
    table?: {
      headers: string[];
      rows: (string | number)[][];
    };
  }[];
  footerNoteVi?: string;
}

/**
 * Generates and downloads a UTF-8 Microsoft Word (.doc) document formatted for A4 printing,
 * always featuring official teacher attribution: Đinh Thị Thuỳ Trang.
 */
export function downloadWordDocument(model: PrintableDocumentModel): void {
  const tp = model.teacherProfile;
  const dateLabel = formatDateVi();

  const sectionsHtml = model.sections
    .map((sec) => {
      const paras = (sec.paragraphs || [])
        .map((p) => `<p class="body-p">${escapeHtml(p)}</p>`)
        .join('');

      const items = (sec.items || [])
        .map((item) => {
          const optsHtml =
            item.options && item.options.length > 0
              ? `<div class="opts">${item.options
                  .map((o, idx) => `<span class="opt">${String.fromCharCode(65 + idx)}. ${escapeHtml(o)}</span>`)
                  .join('')}</div>`
              : '';
          const linesHtml =
            item.extraLines && item.extraLines > 0
              ? Array.from({ length: item.extraLines })
                  .map(() => `<div class="write-line">&nbsp;</div>`)
                  .join('')
              : '';
          const keyHtml = item.answerKey
            ? `<p class="answer-key"><em>Đáp án gợi ý:</em> ${escapeHtml(item.answerKey)}</p>`
            : '';

          return `
            <div class="q-item">
              <p class="q-vi"><strong>${escapeHtml(item.numberLabel)}</strong> ${escapeHtml(item.textVi)}</p>
              ${item.textEn ? `<p class="q-en">${escapeHtml(item.textEn)}</p>` : ''}
              ${optsHtml}
              ${linesHtml}
              ${keyHtml}
            </div>
          `;
        })
        .join('');

      const tableHtml = sec.table
        ? `
          <table class="data-table">
            <thead>
              <tr>${sec.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${sec.table.rows
                .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
                .join('')}
            </tbody>
          </table>
        `
        : '';

      return `
        <div class="section-block">
          <h3 class="section-title">${escapeHtml(sec.headingVi)}${sec.headingEn ? ` <span class="en-inline">(${escapeHtml(sec.headingEn)})</span>` : ''}</h3>
          ${paras}
          ${items}
          ${tableHtml}
        </div>
      `;
    })
    .join('');

  const studentBoxHtml = model.studentHeader
    ? `
      <table class="meta-table">
        <tr>
          <td style="width:55%">Họ và tên học sinh: .................................................................</td>
          <td style="width:25%">Lớp: ${escapeHtml(tp.classroomName)}</td>
          <td style="width:20%">Điểm: ........ / 10</td>
        </tr>
        <tr>
          <td colspan="3">Nhận xét của giáo viên: ........................................................................................................................</td>
        </tr>
      </table>
    `
    : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40" lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(model.titleVi)} - ${TEACHER_FULL_NAME}</title>
  <style>
    @page { size: A4; margin: 1.8cm 2cm; }
    body { font-family: "Times New Roman", Times, serif; font-size: 13pt; color: #0f172a; line-height: 1.45; }
    .header-table { width: 100%; border-collapse: collapse; margin-bottom: 12pt; border-bottom: 1.5pt solid #0284c7; padding-bottom: 8pt; }
    .header-table td { vertical-align: top; padding: 3pt 4pt; }
    .brand { font-size: 11pt; font-weight: bold; color: #0369a1; }
    .sub-brand { font-size: 10pt; color: #475569; }
    .doc-kind { text-align: center; font-size: 11pt; font-weight: bold; color: #0369a1; margin: 8pt 0 2pt; text-transform: uppercase; }
    .doc-title { text-align: center; font-size: 16pt; font-weight: bold; color: #0f172a; margin: 2pt 0; }
    .doc-en { text-align: center; font-size: 11.5pt; font-style: italic; color: #0369a1; margin: 0 0 6pt; }
    .doc-sub { text-align: center; font-size: 11pt; color: #334155; margin: 0 0 10pt; }
    .meta-table { width: 100%; border-collapse: collapse; margin: 8pt 0 14pt; border: 1pt solid #94a3b8; }
    .meta-table td { border: 1pt solid #cbd5e1; padding: 6pt 8pt; font-size: 12pt; }
    .section-block { margin-top: 12pt; }
    .section-title { font-size: 13.5pt; font-weight: bold; color: #0c4a6e; border-bottom: 1pt solid #bae6fd; padding-bottom: 3pt; margin: 10pt 0 6pt; }
    .en-inline { font-weight: normal; font-style: italic; font-size: 11.5pt; color: #0369a1; }
    .body-p { margin: 4pt 0; text-align: justify; }
    .q-item { margin: 8pt 0; page-break-inside: avoid; }
    .q-vi { margin: 2pt 0; }
    .q-en { margin: 1pt 0 4pt; font-size: 11.5pt; font-style: italic; color: #0369a1; }
    .opts { margin: 4pt 0 4pt 14pt; }
    .opt { display: inline-block; margin-right: 18pt; margin-bottom: 3pt; }
    .write-line { border-bottom: 1pt dotted #64748b; height: 20pt; margin: 2pt 0; }
    .answer-key { font-size: 11pt; color: #065f46; margin: 3pt 0 0 12pt; }
    .data-table { width: 100%; border-collapse: collapse; margin: 8pt 0; font-size: 11.5pt; }
    .data-table th { background: #e0f2fe; color: #0c4a6e; border: 1pt solid #94a3b8; padding: 6pt; text-align: left; }
    .data-table td { border: 1pt solid #cbd5e1; padding: 5pt 6pt; }
    .signature-table { width: 100%; border-collapse: collapse; margin-top: 22pt; page-break-inside: avoid; }
    .signature-table td { vertical-align: top; text-align: center; width: 50%; padding: 4pt; }
    .footer-note { margin-top: 14pt; border-top: 1pt solid #e2e8f0; padding-top: 6pt; font-size: 10pt; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <table class="header-table">
    <tr>
      <td style="width:55%">
        <div class="brand">MATH &amp; VIETNAMESE ADVENTURE</div>
        <div class="sub-brand">${escapeHtml(tp.schoolName)}</div>
        <div class="sub-brand">${escapeHtml(tp.classroomName)} · ${escapeHtml(tp.academicYear)}</div>
      </td>
      <td style="width:45%; text-align:right;">
        <div class="brand">Giáo viên phụ trách: ${TEACHER_FULL_NAME}</div>
        <div class="sub-brand">Your teacher – ${TEACHER_FULL_NAME}</div>
        <div class="sub-brand">${escapeHtml(dateLabel)}</div>
      </td>
    </tr>
  </table>

  <div class="doc-kind">${escapeHtml(model.documentKindVi)}</div>
  <div class="doc-title">${escapeHtml(model.titleVi)}</div>
  ${model.titleEn ? `<div class="doc-en">${escapeHtml(model.titleEn)}</div>` : ''}
  ${model.subtitleVi || model.durationMin ? `<div class="doc-sub">${escapeHtml(model.subtitleVi || '')}${model.durationMin ? ` · Thời gian làm bài: ${model.durationMin} phút` : ''}</div>` : ''}

  ${studentBoxHtml}
  ${sectionsHtml}

  <table class="signature-table">
    <tr>
      <td>
        <div><strong>Xác nhận của Phụ huynh</strong></div>
        <div style="font-size:10.5pt; font-style:italic; color:#475569;">(Ký và ghi rõ họ tên)</div>
      </td>
      <td>
        <div style="font-size:11pt; font-style:italic;">${escapeHtml(dateLabel)}</div>
        <div><strong>Giáo viên phụ trách – Teacher</strong></div>
        <div style="height:34pt;">&nbsp;</div>
        <div><strong>${TEACHER_FULL_NAME}</strong></div>
      </td>
    </tr>
  </table>

  <div class="footer-note">
    ${escapeHtml(model.footerNoteVi || `MATH & VIETNAMESE ADVENTURE – Học vui mỗi ngày, Tự tin vươn xa! · Giáo viên phụ trách: ${TEACHER_FULL_NAME}`)}
  </div>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${model.filenameBase}-${new Date().toISOString().slice(0, 10)}.doc`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Prints or saves as PDF using an iframe-safe, DOM-built temporary print sheet (zero window.open, zero innerHTML).
 * Always includes official teacher attribution: Đinh Thị Thuỳ Trang.
 */
export function printOfficialDocumentPdf(model: PrintableDocumentModel): void {
  const existing = document.getElementById('mva-custom-print-root');
  if (existing) existing.remove();

  const root = document.createElement('div');
  root.id = 'mva-custom-print-root';
  root.className = 'mva-print-sheet';

  const tp = model.teacherProfile;
  const dateLabel = formatDateVi();

  const header = document.createElement('div');
  header.className = 'mva-ps-header';

  const leftCol = document.createElement('div');
  const brandEl = document.createElement('div');
  brandEl.className = 'mva-ps-brand';
  brandEl.textContent = 'MATH & VIETNAMESE ADVENTURE';
  const schoolEl = document.createElement('div');
  schoolEl.className = 'mva-ps-sub';
  schoolEl.textContent = `${tp.schoolName} · ${tp.classroomName} (${tp.academicYear})`;
  leftCol.append(brandEl, schoolEl);

  const rightCol = document.createElement('div');
  rightCol.className = 'mva-ps-right';
  const teacherEl = document.createElement('div');
  teacherEl.className = 'mva-ps-brand';
  teacherEl.textContent = `Giáo viên phụ trách: ${TEACHER_FULL_NAME}`;
  const teacherEnEl = document.createElement('div');
  teacherEnEl.className = 'mva-ps-sub';
  teacherEnEl.textContent = `Your teacher – ${TEACHER_FULL_NAME} · ${dateLabel}`;
  rightCol.append(teacherEl, teacherEnEl);

  header.append(leftCol, rightCol);
  root.appendChild(header);

  const kindEl = document.createElement('div');
  kindEl.className = 'mva-ps-kind';
  kindEl.textContent = model.documentKindVi;
  root.appendChild(kindEl);

  const titleEl = document.createElement('h1');
  titleEl.className = 'mva-ps-title';
  titleEl.textContent = model.titleVi;
  root.appendChild(titleEl);

  if (model.titleEn) {
    const enEl = document.createElement('div');
    enEl.className = 'mva-ps-en';
    enEl.textContent = model.titleEn;
    root.appendChild(enEl);
  }

  if (model.subtitleVi || model.durationMin) {
    const subEl = document.createElement('div');
    subEl.className = 'mva-ps-subtitle';
    subEl.textContent = `${model.subtitleVi || ''}${model.durationMin ? ` · Thời gian làm bài: ${model.durationMin} phút` : ''}`;
    root.appendChild(subEl);
  }

  if (model.studentHeader) {
    const metaBox = document.createElement('div');
    metaBox.className = 'mva-ps-meta-box';
    const row1 = document.createElement('div');
    row1.textContent = `Họ và tên học sinh: ......................................................................   Lớp: ${tp.classroomName}   Điểm: ...... / 10`;
    const row2 = document.createElement('div');
    row2.textContent = 'Nhận xét của giáo viên: ................................................................................................................';
    metaBox.append(row1, row2);
    root.appendChild(metaBox);
  }

  model.sections.forEach((sec) => {
    const secDiv = document.createElement('div');
    secDiv.className = 'mva-ps-section';

    const h = document.createElement('h2');
    h.className = 'mva-ps-sec-title';
    h.textContent = sec.headingEn ? `${sec.headingVi} (${sec.headingEn})` : sec.headingVi;
    secDiv.appendChild(h);

    (sec.paragraphs || []).forEach((pText) => {
      const p = document.createElement('p');
      p.className = 'mva-ps-p';
      p.textContent = pText;
      secDiv.appendChild(p);
    });

    (sec.items || []).forEach((item) => {
      const qDiv = document.createElement('div');
      qDiv.className = 'mva-ps-q';
      const qVi = document.createElement('p');
      qVi.className = 'mva-ps-q-vi';
      const strong = document.createElement('strong');
      strong.textContent = `${item.numberLabel} `;
      qVi.append(strong, document.createTextNode(item.textVi));
      qDiv.appendChild(qVi);

      if (item.textEn) {
        const qEn = document.createElement('p');
        qEn.className = 'mva-ps-q-en';
        qEn.textContent = item.textEn;
        qDiv.appendChild(qEn);
      }

      if (item.options && item.options.length > 0) {
        const optsDiv = document.createElement('div');
        optsDiv.className = 'mva-ps-opts';
        item.options.forEach((opt, i) => {
          const sp = document.createElement('span');
          sp.textContent = `${String.fromCharCode(65 + i)}. ${opt}`;
          optsDiv.appendChild(sp);
        });
        qDiv.appendChild(optsDiv);
      }

      if (item.extraLines && item.extraLines > 0) {
        for (let i = 0; i < item.extraLines; i += 1) {
          const line = document.createElement('div');
          line.className = 'mva-ps-line';
          qDiv.appendChild(line);
        }
      }

      if (item.answerKey) {
        const ans = document.createElement('p');
        ans.className = 'mva-ps-key';
        ans.textContent = `Đáp án gợi ý: ${item.answerKey}`;
        qDiv.appendChild(ans);
      }

      secDiv.appendChild(qDiv);
    });

    if (sec.table) {
      const table = document.createElement('table');
      table.className = 'mva-ps-table';
      const thead = document.createElement('thead');
      const trH = document.createElement('tr');
      sec.table.headers.forEach((hd) => {
        const th = document.createElement('th');
        th.textContent = hd;
        trH.appendChild(th);
      });
      thead.appendChild(trH);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      sec.table.rows.forEach((r) => {
        const tr = document.createElement('tr');
        r.forEach((cell) => {
          const td = document.createElement('td');
          td.textContent = String(cell);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      secDiv.appendChild(table);
    }

    root.appendChild(secDiv);
  });

  const sigRow = document.createElement('div');
  sigRow.className = 'mva-ps-sign';
  const sigLeft = document.createElement('div');
  const slTitle = document.createElement('strong');
  slTitle.textContent = 'Xác nhận của Phụ huynh';
  const slNote = document.createElement('div');
  slNote.className = 'mva-ps-sub';
  slNote.textContent = '(Ký và ghi rõ họ tên)';
  sigLeft.append(slTitle, slNote);

  const sigRight = document.createElement('div');
  const srDate = document.createElement('div');
  srDate.className = 'mva-ps-sub';
  srDate.textContent = dateLabel;
  const srTitle = document.createElement('strong');
  srTitle.textContent = 'Giáo viên phụ trách – Teacher';
  const srSpace = document.createElement('div');
  srSpace.className = 'mva-ps-sign-space';
  const srName = document.createElement('strong');
  srName.textContent = TEACHER_FULL_NAME;
  sigRight.append(srDate, srTitle, srSpace, srName);

  sigRow.append(sigLeft, sigRight);
  root.appendChild(sigRow);

  const foot = document.createElement('div');
  foot.className = 'mva-ps-footer';
  foot.textContent =
    model.footerNoteVi ||
    `MATH & VIETNAMESE ADVENTURE – Học vui mỗi ngày, Tự tin vươn xa! · Giáo viên phụ trách: ${TEACHER_FULL_NAME}`;
  root.appendChild(foot);

  document.body.appendChild(root);
  document.body.classList.add('mva-printing-custom-sheet');

  const cleanup = () => {
    document.body.classList.remove('mva-printing-custom-sheet');
    const el = document.getElementById('mva-custom-print-root');
    if (el) el.remove();
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  window.print();
  // Fallback cleanup if browser doesn't fire afterprint in sandboxed iframe
  window.setTimeout(cleanup, 4000);
}

/** Build printable/Word model for a Timed ExamPaper (Math, Reading, Combined) */
export function buildExamPaperDocument(
  paper: ExamPaper,
  teacherProfile: TeacherProfile,
  includeAnswerKey = true
): PrintableDocumentModel {
  const sections: PrintableDocumentModel['sections'] = [];

  if (paper.passageTitle && paper.passageSentences && paper.passageSentences.length > 0) {
    sections.push({
      headingVi: `I. BÀI ĐỌC: ${paper.passageTitle}`,
      headingEn: 'Reading Passage',
      paragraphs: [
        ...paper.passageSentences,
        ...(paper.passageSource ? [`(${paper.passageSource})`] : []),
      ],
    });
  }

  sections.push({
    headingVi: paper.passageTitle ? 'II. CÂU HỎI ĐỌC HIỂU & LUYỆN TẬP SONG NGỮ' : 'NỘI DUNG ĐỀ KIỂM TRA SONG NGỮ',
    headingEn: 'Bilingual Questions',
    items: paper.questions.map((q, idx) => ({
      numberLabel: `Câu ${idx + 1}.`,
      textVi: q.questionVi,
      textEn: q.questionEn,
      options:
        q.kind === 'mcq' || q.kind === 'true-false'
          ? (q.options || []).map((o) => (o.labelEn ? `${o.labelVi} (${o.labelEn})` : o.labelVi))
          : q.kind === 'match' && q.matchPairs
          ? q.matchPairs.map((p) => `${p.left}  ↔  ${p.right}`)
          : q.kind === 'order' && q.orderItems
          ? [`Sắp xếp: ${q.orderItems.join(' , ')}`]
          : undefined,
      extraLines: q.kind === 'fill' || q.kind === 'order' ? 1 : 0,
    })),
  });

  if (includeAnswerKey) {
    sections.push({
      headingVi: 'HƯỚNG DẪN CHẤM & ĐÁP ÁN THAM KHẢO (Dành cho Giáo viên / Phụ huynh)',
      headingEn: 'Answer Key',
      items: paper.questions.map((q, idx) => {
        let key = '';
        if ((q.kind === 'mcq' || q.kind === 'true-false') && q.options && typeof q.correctIndex === 'number') {
          const opt = q.options[q.correctIndex];
          key = `${String.fromCharCode(65 + q.correctIndex)}. ${opt?.labelVi || ''}`;
        } else if (q.kind === 'fill') {
          key = q.correctAnswerText || '';
        } else if (q.kind === 'match' && q.matchPairs) {
          key = q.matchPairs.map((p) => `${p.left} → ${p.right}`).join('; ');
        } else if (q.kind === 'order' && q.correctOrder) {
          key = q.correctOrder.join(' → ');
        }
        return {
          numberLabel: `Câu ${idx + 1}:`,
          textVi: `${key} — ${q.explanationVi}`,
        };
      }),
    });
  }

  return {
    filenameBase: `de-kiem-tra-${paper.id}`,
    documentKindVi: 'ĐỀ KIỂM TRA ĐỊNH KỲ LỚP 2 – CHƯƠNG TRÌNH GDPT 2018',
    titleVi: paper.titleVi,
    titleEn: paper.titleEn,
    subtitleVi: paper.subtitleVi,
    durationMin: paper.durationMin,
    studentHeader: true,
    teacherProfile,
    sections,
  };
}

/** Build printable/Word model for a Writing ExamPaper */
export function buildWritingExamDocument(
  paper: WritingExamPaper,
  teacherProfile: TeacherProfile
): PrintableDocumentModel {
  return {
    filenameBase: `de-tieng-viet-viet-${paper.id}`,
    documentKindVi: 'ĐỀ KIỂM TRA TIẾNG VIỆT VIẾT LỚP 2 – GDPT 2018',
    titleVi: paper.titleVi,
    titleEn: paper.titleEn,
    durationMin: paper.durationMin,
    studentHeader: true,
    teacherProfile,
    sections: [
      {
        headingVi: `I. CHÍNH TẢ NGHE – VIẾT (5 điểm): ${paper.dictationTitleVi}`,
        headingEn: 'Dictation & Spelling',
        paragraphs: [
          '1. Đoạn văn nghe – viết (Giáo viên / Phụ huynh đọc chậm cho học sinh viết):',
          paper.dictationTextVi,
        ],
        items: [
          {
            numberLabel: 'Phần bài viết chính tả của học sinh:',
            textVi: '',
            extraLines: 6,
          },
          ...paper.spellingQuestions.map((q, idx) => ({
            numberLabel: `Bài tập chính tả ${idx + 1}.`,
            textVi: q.questionVi,
            textEn: q.questionEn,
            options: (q.options || []).map((o) => o.labelVi),
          })),
        ],
      },
      {
        headingVi: 'II. TẬP LÀM VĂN (5 điểm)',
        headingEn: 'Short Paragraph Writing',
        paragraphs: [
          `Đề bài: ${paper.compositionPromptVi}`,
          `Prompt: ${paper.compositionPromptEn}`,
          'Gợi ý viết 3–5 câu:',
          ...paper.guidingHints.map((h, i) => `${i + 1}. ${h.vi} (${h.en})`),
        ],
        items: [
          {
            numberLabel: 'Bài làm của em:',
            textVi: '',
            extraLines: 8,
          },
        ],
      },
    ],
  };
}

/** Build printable/Word worksheet for Math Topic Bank or Custom Teacher Lessons */
export function buildWorksheetDocument(
  titleVi: string,
  titleEn: string,
  questions: (ExamQuestion | CustomTeacherLesson)[],
  teacherProfile: TeacherProfile
): PrintableDocumentModel {
  return {
    filenameBase: 'phieu-on-tap-lop-2',
    documentKindVi: 'PHIẾU ÔN TẬP SONG NGỮ LỚP 2 – KẾT NỐI TRI THỨC',
    titleVi,
    titleEn,
    studentHeader: true,
    teacherProfile,
    sections: [
      {
        headingVi: `BÀI TẬP ÔN TẬP (${questions.length} câu hỏi song ngữ)`,
        headingEn: 'Bilingual Practice Worksheet',
        items: questions.map((q, idx) => {
          const isExamQ = 'kind' in q;
          const opts = isExamQ
            ? (q.options || []).map((o) => (o.labelEn ? `${o.labelVi} (${o.labelEn})` : o.labelVi))
            : q.options;
          const key = isExamQ
            ? q.kind === 'fill'
              ? q.correctAnswerText || ''
              : q.options && typeof q.correctIndex === 'number'
              ? `${String.fromCharCode(65 + q.correctIndex)}. ${q.options[q.correctIndex]?.labelVi || ''}`
              : ''
            : `${String.fromCharCode(65 + q.correctIndex)}. ${q.options[q.correctIndex] || ''}`;

          return {
            numberLabel: `Bài ${idx + 1}.`,
            textVi: q.questionVi,
            textEn: q.questionEn,
            options: opts.length > 0 ? opts : undefined,
            extraLines: opts.length === 0 ? 2 : 0,
            answerKey: `${key} (${q.explanationVi})`,
          };
        }),
      },
    ],
  };
}

/** Build printable/Word Learning Progress Report (for Teacher Corner & Parent Corner) */
export function buildLearningReportDocument(
  progress: StudentProgress,
  examAttempts: ExamAttempt[],
  teacherProfile: TeacherProfile
): PrintableDocumentModel {
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.correctAnswers / progress.totalAnswered) * 100)
      : 100;

  return {
    filenameBase: 'bao-cao-hoc-tap-lop-2',
    documentKindVi: 'BÁO CÁO KẾT QUẢ HỌC TẬP SONG NGỮ LỚP 2',
    titleVi: `PHIẾU THEO DÕI TIẾN BỘ HỌC TẬP – ${progress.displayName.toUpperCase()}`,
    titleEn: 'Grade 2 Bilingual Learning Progress Report',
    subtitleVi: `Chương trình GDPT 2018 · ${teacherProfile.classroomName}, ${teacherProfile.schoolName}`,
    teacherProfile,
    sections: [
      {
        headingVi: 'I. TỔNG HỢP KẾT QUẢ HỌC TẬP',
        headingEn: 'Learning Summary',
        table: {
          headers: ['Hạng mục đánh giá', 'Kết quả đạt được', 'Ghi chú'],
          rows: [
            ['Học sinh', progress.displayName, `${teacherProfile.classroomName}, ${teacherProfile.schoolName}`],
            ['Giáo viên phụ trách', TEACHER_FULL_NAME, 'Your teacher – Đinh Thị Thuỳ Trang'],
            ['Bài học Toán 2 (Tập một)', `${progress.completedMathLessons.length} / 36 bài`, 'Sách Kết nối tri thức'],
            ['Cụm bài Tiếng Việt 2 (Tập một)', `${progress.completedViLessons.length} / 10 cụm bài`, 'Đọc – Viết – Nói & Nghe'],
            ['Từ vựng Tiếng Anh đã ghi nhớ', `${progress.learnedVocabIds.length} từ`, 'Tích hợp song ngữ'],
            ['Số câu trả lời đúng / Tổng số câu', `${progress.correctAnswers} / ${progress.totalAnswered} (${accuracy}%)`, 'Độ chính xác trung bình'],
            ['Số ngày hoàn thành Thử thách ngày', `${progress.dailyCompletedDates.length} ngày`, `Tổng sao tích lũy: ${progress.stars} ★`],
          ],
        },
      },
      {
        headingVi: 'II. KẾT QUẢ LUYỆN ĐỀ & KIỂM TRA ĐỊNH KỲ',
        headingEn: 'Exam Practice History',
        table:
          examAttempts.length > 0
            ? {
                headers: ['Tên đề kiểm tra', 'Môn', 'Điểm (thang 10)', 'Số câu đúng', 'Xếp loại'],
                rows: examAttempts.slice(0, 12).map((a) => [
                  a.examTitleVi,
                  a.subject === 'math'
                    ? 'Toán'
                    : a.subject === 'reading'
                    ? 'Đọc hiểu'
                    : a.subject === 'writing'
                    ? 'Viết'
                    : 'Tổng hợp',
                  `${a.score10}/10`,
                  `${a.correctCount}/${a.totalCount}`,
                  a.ratingVi,
                ]),
              }
            : undefined,
        paragraphs:
          examAttempts.length === 0
            ? ['Học sinh chưa có lượt nộp bài kiểm tra trong Đấu trường Tri thức.']
            : undefined,
      },
      {
        headingVi: 'III. NHẬN XÉT & NỘI DUNG CẦN RÈN LUYỆN THÊM',
        headingEn: 'Teacher Feedback & Recommendations',
        paragraphs: [
          progress.weakTopics.length > 0
            ? `Các nội dung học sinh cần ôn tập củng cố thêm: ${progress.weakTopics.join(', ')}.`
            : 'Học sinh nắm vững kiến thức các bài đã học, chưa ghi nhận lỗi sai lặp lại. Khuyến khích duy trì Thử thách mỗi ngày và luyện đề định kỳ.',
          `Lời nhắn từ cô ${TEACHER_FULL_NAME}: "${teacherProfile.classNoticeVi || 'Chúc em luôn học vui mỗi ngày và tự tin vươn xa!'}"`,
        ],
      },
    ],
  };
}
