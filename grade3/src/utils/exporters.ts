import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { TEACHER_IDENTITY } from '../constants/branding';
import { BilingualQuestion, ExamAttempt, ExamPaper, StudentProgress } from '../types';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function stripVietnameseDiacriticsForPdfFallback(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

/**
 * Exports a Word (.doc) file with crisp A4 layout, Teacher TÁN THỊ DIỆP header/footer,
 * bilingual questions, and optional separate Answer Key & Marking Guide.
 */
export function exportExamToWord(
  exam: ExamPaper,
  includeAnswerKey = false,
  examVariantCode?: string
): void {
  const codeLabel = examVariantCode || exam.code;
  const headerHtml = `
    <table style="width:100%; border-collapse:collapse; margin-bottom:14px; border-bottom:2px solid #0284c7;">
      <tr>
        <td style="width:55%; padding-bottom:8px; vertical-align:top;">
          <div style="font-weight:bold; font-size:12pt; color:#0369a1;">${TEACHER_IDENTITY.websiteName}</div>
          <div style="font-size:10pt; color:#334155;">${TEACHER_IDENTITY.className} · ${TEACHER_IDENTITY.schoolYear}</div>
          <div style="font-size:10.5pt; font-weight:bold; color:#0f172a; margin-top:4px;">
            Giáo viên phụ trách / Teacher: ${TEACHER_IDENTITY.fullNameUpper}
          </div>
        </td>
        <td style="width:45%; text-align:right; padding-bottom:8px; vertical-align:top;">
          <div style="font-weight:bold; font-size:11pt; color:#0f172a;">MÃ ĐỀ / CODE: ${escapeHtml(codeLabel)}</div>
          <div style="font-size:10pt; color:#334155;">Thời gian / Time: ${exam.durationMinutes} phút</div>
          <div style="font-size:10pt; color:#334155;">Thang điểm / Max Score: ${exam.totalPoints} điểm</div>
        </td>
      </tr>
    </table>
    <div style="text-align:center; margin:14px 0 10px 0;">
      <div style="font-size:15pt; font-weight:bold; color:#0f172a;">${escapeHtml(exam.titleVi.toUpperCase())}</div>
      <div style="font-size:11pt; font-style:italic; color:#0369a1; margin-top:3px;">${escapeHtml(exam.titleEn)}</div>
      <div style="font-size:9.5pt; color:#475569; margin-top:4px;">${escapeHtml(exam.structureNoteVi)}</div>
    </div>
    <table style="width:100%; border:1px solid #94a3b8; border-collapse:collapse; margin-bottom:16px;">
      <tr>
        <td style="padding:7px 10px; border:1px solid #94a3b8; width:60%;">Họ và tên học sinh (Student Name): ................................................</td>
        <td style="padding:7px 10px; border:1px solid #94a3b8; width:20%;">Lớp: 3A</td>
        <td style="padding:7px 10px; border:1px solid #94a3b8; width:20%;">Điểm: ........ / ${exam.totalPoints}</td>
      </tr>
    </table>
  `;

  const passageHtml = exam.passageVi
    ? `
      <div style="background:#f8fafc; border:1px solid #cbd5e1; padding:12px 14px; margin-bottom:16px;">
        <div style="font-weight:bold; font-size:11.5pt; margin-bottom:6px; text-align:center;">${escapeHtml(exam.passageTitleVi || 'BÀI ĐỌC THẦM')}</div>
        <div style="font-size:11pt; line-height:1.65; white-space:pre-line;">${escapeHtml(exam.passageVi)}</div>
      </div>
    `
    : '';

  const questionsHtml = exam.questions
    .map((q, idx) => {
      const optionsBlock =
        q.options && q.options.length > 0
          ? `<div style="margin:6px 0 6px 18px;">${q.options
              .map(
                (opt, i) =>
                  `<span style="display:inline-block; min-width:44%; margin-bottom:4px;"><b>${String.fromCharCode(65 + i)}.</b> ${escapeHtml(opt.vi)}${opt.en ? ` <i>(${escapeHtml(opt.en)})</i>` : ''}</span>`
              )
              .join('')}</div>`
          : `<div style="margin:8px 0 12px 0; border-bottom:1px dotted #94a3b8; height:24px;"></div>
             ${q.type === 'essay' || q.type === 'dictation' ? '<div style="margin:8px 0 12px 0; border-bottom:1px dotted #94a3b8; height:24px;"></div><div style="margin:8px 0 12px 0; border-bottom:1px dotted #94a3b8; height:24px;"></div><div style="margin:8px 0 12px 0; border-bottom:1px dotted #94a3b8; height:24px;"></div>' : ''}`;

      return `
        <div style="margin-bottom:13px; page-break-inside:avoid;">
          <div style="font-size:11pt; font-weight:bold; color:#0f172a;">
            Câu ${idx + 1} (${q.points ?? 1} điểm): ${escapeHtml(q.promptVi)}
          </div>
          <div style="font-size:10pt; font-style:italic; color:#0369a1; margin-top:2px;">
            Question ${idx + 1}: ${escapeHtml(q.promptEn)}
          </div>
          ${optionsBlock}
        </div>
      `;
    })
    .join('');

  const answerKeyHtml = includeAnswerKey
    ? `
      <div style="page-break-before:always; margin-top:24px;">
        <h2 style="text-align:center; color:#0369a1; font-size:13pt; margin-bottom:8px;">
          ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM · ANSWER KEY &amp; MARKING GUIDE
        </h2>
        <p style="text-align:center; font-size:10pt; color:#475569; margin-bottom:12px;">
          Giáo viên phụ trách / Teacher: <b>${TEACHER_IDENTITY.fullNameUpper}</b> · Mã đề: ${escapeHtml(codeLabel)}
        </p>
        <table style="width:100%; border-collapse:collapse; font-size:10pt;">
          <thead>
            <tr style="background:#e0f2fe;">
              <th style="border:1px solid #94a3b8; padding:6px; width:10%;">Câu</th>
              <th style="border:1px solid #94a3b8; padding:6px; width:12%;">Điểm</th>
              <th style="border:1px solid #94a3b8; padding:6px; width:26%;">Đáp án đúng</th>
              <th style="border:1px solid #94a3b8; padding:6px;">Hướng dẫn giải song ngữ</th>
            </tr>
          </thead>
          <tbody>
            ${exam.questions
              .map(
                (q, idx) => `
              <tr>
                <td style="border:1px solid #94a3b8; padding:6px; text-align:center;"><b>${idx + 1}</b></td>
                <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${q.points ?? 1}</td>
                <td style="border:1px solid #94a3b8; padding:6px;"><b>${escapeHtml(q.correctAnswer)}</b></td>
                <td style="border:1px solid #94a3b8; padding:6px;">
                  <div>${escapeHtml(q.explanationVi)}</div>
                  <div style="font-style:italic; color:#0369a1;">${escapeHtml(q.explanationEn)}</div>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `
    : '';

  const footerHtml = `
    <div style="margin-top:24px; padding-top:10px; border-top:1px solid #cbd5e1; font-size:9.5pt; color:#475569; display:flex; justify-content:space-between;">
      <span>Giáo viên phụ trách: <b>${TEACHER_IDENTITY.fullNameUpper}</b> · ${TEACHER_IDENTITY.signatureEn}</span>
      <span>${TEACHER_IDENTITY.websiteName}</span>
    </div>
  `;

  const fullDoc = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(exam.titleVi)}</title>
        <style>
          @page { size: A4; margin: 1.8cm; }
          body { font-family: 'Times New Roman', serif; color: #0f172a; }
        </style>
      </head>
      <body>
        ${headerHtml}
        ${passageHtml}
        ${questionsHtml}
        ${answerKeyHtml}
        ${footerHtml}
      </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', fullDoc], { type: 'application/msword;charset=utf-8' });
  const suffix = includeAnswerKey ? 'Kem_Dap_An' : 'De_Thi';
  downloadBlob(blob, `${codeLabel}_${suffix}_Co_Tan_Thi_Diep.doc`);
}

/**
 * Exports a Bilingual Review Worksheet (Phiếu ôn tập) to Word (.doc) with Teacher TÁN THỊ DIỆP branding.
 */
export function exportWorksheetToWord(
  titleVi: string,
  titleEn: string,
  subjectLabel: string,
  questions: BilingualQuestion[]
): void {
  const pseudoExam: ExamPaper = {
    id: 'worksheet',
    code: 'PHIEU-ON-TAP',
    titleVi: `PHIẾU ÔN TẬP: ${titleVi}`,
    titleEn: `REVIEW WORKSHEET: ${titleEn}`,
    subject: 'math',
    category: 'topic',
    durationMinutes: 25,
    totalPoints: questions.length,
    structureNoteVi: `${subjectLabel} · ${TEACHER_IDENTITY.curriculumLabel}`,
    structureNoteEn: 'Bilingual Grade 3 Worksheet',
    questions,
    createdBy: TEACHER_IDENTITY.fullNameUpper,
  };
  exportExamToWord(pseudoExam, true, 'PHIEU-ON-TAP');
}

/**
 * Exports an Exam or Answer Key to PDF (.pdf) via jsPDF + autoTable, stamped with Teacher TÁN THỊ DIỆP.
 */
export function exportExamToPdf(exam: ExamPaper, includeAnswerKey = false, examVariantCode?: string): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const codeLabel = examVariantCode || exam.code;

  doc.setFontSize(12);
  doc.setTextColor(3, 105, 161);
  doc.text(TEACHER_IDENTITY.websiteName, 14, 16);

  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Giao vien phu trach / Teacher: ${stripVietnameseDiacriticsForPdfFallback(TEACHER_IDENTITY.fullNameUpper)}`, 14, 22);
  doc.text(`Code: ${codeLabel} | Time: ${exam.durationMinutes} min | Max Score: ${exam.totalPoints}`, 14, 28);

  doc.setFontSize(13);
  doc.text(stripVietnameseDiacriticsForPdfFallback(exam.titleVi.toUpperCase()), 14, 38);
  doc.setFontSize(10);
  doc.setTextColor(2, 132, 199);
  doc.text(exam.titleEn, 14, 44);

  const rows = exam.questions.map((q, idx) => {
    const opts = q.options
      ? '\n' + q.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${stripVietnameseDiacriticsForPdfFallback(o.vi)}`).join('   ')
      : '';
    return [
      `${idx + 1}`,
      `${stripVietnameseDiacriticsForPdfFallback(q.promptVi)}\n(EN) ${q.promptEn}${opts}`,
      `${q.points ?? 1}`,
      includeAnswerKey ? stripVietnameseDiacriticsForPdfFallback(q.correctAnswer) : '........',
    ];
  });

  autoTable(doc, {
    startY: 50,
    head: [['#', 'Cau hoi song ngu / Bilingual Question', 'Diem', includeAnswerKey ? 'Dap an' : 'Tra loi']],
    body: rows,
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [2, 132, 199] },
    columnStyles: {
      0: { cellWidth: 10 },
      2: { cellWidth: 14, halign: 'center' },
      3: { cellWidth: 32 },
    },
    didDrawPage: (data) => {
      const h = doc.internal.pageSize.getHeight();
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Giao vien phu trach: TAN THI DIEP | Your teacher - Tan Thi Diep | Page ${data.pageNumber}`,
        14,
        h - 10
      );
    },
  });

  const suffix = includeAnswerKey ? 'Dap_An' : 'De_Thi';
  doc.save(`${codeLabel}_${suffix}_Tan_Thi_Diep.pdf`);
}

/**
 * Exports Student Learning Report to Word (.doc) with Teacher TÁN THỊ DIỆP header & signature.
 */
export function exportStudentReportToWord(progress: StudentProgress, attempts: ExamAttempt[]): void {
  const accuracy =
    progress.totalAttemptedAnswers > 0
      ? Math.round((progress.totalCorrectAnswers / progress.totalAttemptedAnswers) * 100)
      : 0;

  const attemptRows =
    attempts.length > 0
      ? attempts
          .map(
            (a) => `
          <tr>
            <td style="border:1px solid #cbd5e1; padding:6px;">${escapeHtml(a.examTitleVi)}</td>
            <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${a.submittedAt.slice(0, 10)}</td>
            <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;"><b>${a.totalScore}/${a.maxTotalScore}</b></td>
            <td style="border:1px solid #cbd5e1; padding:6px;">${escapeHtml(a.teacherFeedback || 'Hoàn thành tốt, tiếp tục rèn luyện!')}</td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="4" style="border:1px solid #cbd5e1; padding:8px; text-align:center;">Chưa có bài kiểm tra nào được nộp.</td></tr>`;

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
      <head><meta charset="utf-8" /><title>Báo cáo học tập – ${escapeHtml(progress.studentName)}</title></head>
      <body style="font-family:'Times New Roman', serif; color:#0f172a; padding:16px;">
        <div style="border-bottom:2px solid #0284c7; padding-bottom:10px; margin-bottom:16px;">
          <div style="font-size:14pt; font-weight:bold; color:#0369a1;">${TEACHER_IDENTITY.websiteName}</div>
          <div style="font-size:11pt;">Giáo viên phụ trách / Teacher: <b>${TEACHER_IDENTITY.fullNameUpper}</b></div>
          <div style="font-size:10pt; font-style:italic; color:#475569;">${TEACHER_IDENTITY.bioVi} (${TEACHER_IDENTITY.signatureEn})</div>
        </div>
        <h1 style="text-align:center; font-size:15pt; margin-bottom:14px;">BÁO CÁO KẾT QUẢ HỌC TẬP SONG NGỮ LỚP 3</h1>
        <p><b>Học sinh:</b> ${escapeHtml(progress.studentName)} &nbsp;|&nbsp; <b>Mã HS:</b> ${escapeHtml(progress.studentId)} &nbsp;|&nbsp; <b>Lớp:</b> ${escapeHtml(progress.className)}</p>
        <p><b>Ngày xuất báo cáo:</b> ${new Date().toLocaleDateString('vi-VN')}</p>
        <table style="width:100%; border-collapse:collapse; margin:14px 0;">
          <tr style="background:#f0f9ff;">
            <th style="border:1px solid #94a3b8; padding:8px;">Bài Toán hoàn thành</th>
            <th style="border:1px solid #94a3b8; padding:8px;">Bài Tiếng Việt hoàn thành</th>
            <th style="border:1px solid #94a3b8; padding:8px;">Từ vựng Tiếng Anh</th>
            <th style="border:1px solid #94a3b8; padding:8px;">Tỷ lệ đúng</th>
            <th style="border:1px solid #94a3b8; padding:8px;">Tổng số sao</th>
          </tr>
          <tr>
            <td style="border:1px solid #94a3b8; padding:8px; text-align:center;">${progress.completedMathLessons.length} / 44</td>
            <td style="border:1px solid #94a3b8; padding:8px; text-align:center;">${progress.completedVnLessons.length} / 32</td>
            <td style="border:1px solid #94a3b8; padding:8px; text-align:center;">${progress.learnedVocabIds.length} từ</td>
            <td style="border:1px solid #94a3b8; padding:8px; text-align:center;">${accuracy}%</td>
            <td style="border:1px solid #94a3b8; padding:8px; text-align:center;">${progress.totalStars} ★</td>
          </tr>
        </table>
        <h3 style="margin-top:16px;">Kết quả Phòng luyện đề (Exam Master Grade 3)</h3>
        <table style="width:100%; border-collapse:collapse;">
          <thead>
            <tr style="background:#e0f2fe;">
              <th style="border:1px solid #cbd5e1; padding:6px;">Tên đề kiểm tra</th>
              <th style="border:1px solid #cbd5e1; padding:6px;">Ngày làm</th>
              <th style="border:1px solid #cbd5e1; padding:6px;">Điểm</th>
              <th style="border:1px solid #cbd5e1; padding:6px;">Nhận xét của giáo viên</th>
            </tr>
          </thead>
          <tbody>${attemptRows}</tbody>
        </table>
        <div style="margin-top:32px; text-align:right;">
          <div style="font-style:italic;">Giáo viên phụ trách / Teacher</div>
          <div style="font-weight:bold; font-size:12pt; margin-top:28px;">${TEACHER_IDENTITY.fullNameUpper}</div>
          <div style="font-size:10pt; color:#0369a1;">${TEACHER_IDENTITY.signatureEn}</div>
        </div>
      </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  downloadBlob(blob, `Bao_Cao_Hoc_Tap_${progress.studentId}_Co_Tan_Thi_Diep.doc`);
}

/**
 * Exports Excel (.xlsx) workbook with Teacher TÁN THỊ DIỆP metadata header row.
 */
export function exportTableToExcel(
  sheetName: string,
  reportTitle: string,
  headers: string[],
  rows: (string | number)[][],
  filename: string
): void {
  const metaRows: (string | number)[][] = [
    [TEACHER_IDENTITY.websiteName],
    [reportTitle],
    [`Giáo viên phụ trách / Teacher: ${TEACHER_IDENTITY.fullNameUpper} (${TEACHER_IDENTITY.signatureEn})`],
    [`Ngày xuất: ${new Date().toLocaleString('vi-VN')}`],
    [],
    headers,
    ...rows,
  ];
  const ws = XLSX.utils.aoa_to_sheet(metaRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

/**
 * Exports Analytics or Gradebook report to PDF (.pdf) with Teacher TÁN THỊ DIỆP header & footer.
 */
export function exportTableToPdf(
  reportTitle: string,
  headers: string[],
  rows: (string | number)[][],
  filename: string
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setFontSize(12);
  doc.setTextColor(3, 105, 161);
  doc.text(TEACHER_IDENTITY.websiteName, 14, 15);
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Giao vien phu trach / Teacher: TAN THI DIEP`, 14, 21);
  doc.setFontSize(12);
  doc.text(stripVietnameseDiacriticsForPdfFallback(reportTitle), 14, 30);

  autoTable(doc, {
    startY: 36,
    head: [headers.map((h) => stripVietnameseDiacriticsForPdfFallback(h))],
    body: rows.map((r) => r.map((c) => stripVietnameseDiacriticsForPdfFallback(String(c)))),
    styles: { fontSize: 9, cellPadding: 2.8 },
    headStyles: { fillColor: [2, 132, 199] },
    didDrawPage: (data) => {
      const h = doc.internal.pageSize.getHeight();
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Giao vien phu trach: TAN THI DIEP | Your teacher - Tan Thi Diep | Page ${data.pageNumber}`,
        14,
        h - 10
      );
    },
  });

  doc.save(filename);
}
