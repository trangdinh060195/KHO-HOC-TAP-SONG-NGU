import { BilingualQuestion, MathLesson, MathTopic } from '../types';

/**
 * Sách giáo khoa Toán 2 – Tập một – Bộ Kết nối tri thức với cuộc sống (GDPT 2018)
 * Đầy đủ 7 Chủ đề và 36 Bài học với nội dung tương tác song ngữ Anh – Việt.
 */

interface LessonSeed {
  number: number;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
  lab: MathLesson['interactiveLab'];
  conceptSteps: MathLesson['conceptSteps'];
  vocab: { en: string; vi: string }[];
  questions: BilingualQuestion[];
}

function makeLesson(topicId: string, seed: LessonSeed): MathLesson {
  return {
    id: `math-${seed.number}`,
    number: seed.number,
    topicId,
    titleVi: `Bài ${seed.number}: ${seed.titleVi}`,
    titleEn: `Lesson ${seed.number}: ${seed.titleEn}`,
    summaryVi: seed.summaryVi,
    summaryEn: seed.summaryEn,
    interactiveLab: seed.lab,
    conceptSteps: seed.conceptSteps,
    vocabWords: seed.vocab,
    questions: seed.questions.map((q) => ({ ...q, topicTag: topicId })),
  };
}

// Helper to ensure every one of the 36 lessons has 5 verified Grade 2 bilingual questions
function qMcq(
  id: string,
  questionVi: string,
  questionEn: string,
  options: { labelVi: string; labelEn?: string }[],
  correctIndex: number,
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string,
  extra?: Partial<BilingualQuestion>
): BilingualQuestion {
  return {
    id,
    kind: 'mcq',
    instructionVi: 'Chọn đáp án đúng.',
    instructionEn: 'Choose the correct answer.',
    questionVi,
    questionEn,
    options,
    correctIndex,
    hintVi,
    hintEn,
    explanationVi,
    explanationEn,
    ...extra,
  };
}

function qFill(
  id: string,
  questionVi: string,
  questionEn: string,
  correctAnswerText: string,
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string,
  extra?: Partial<BilingualQuestion>
): BilingualQuestion {
  return {
    id,
    kind: 'fill',
    instructionVi: 'Điền số thích hợp vào ô trống.',
    instructionEn: 'Fill in the missing number.',
    questionVi,
    questionEn,
    correctAnswerText,
    hintVi,
    hintEn,
    explanationVi,
    explanationEn,
    ...extra,
  };
}

function qTF(
  id: string,
  questionVi: string,
  questionEn: string,
  isTrue: boolean,
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string
): BilingualQuestion {
  return {
    id,
    kind: 'true-false',
    instructionVi: 'Chọn Đúng hoặc Sai.',
    instructionEn: 'Choose True or False.',
    questionVi,
    questionEn,
    options: [
      { labelVi: 'Đúng', labelEn: 'True' },
      { labelVi: 'Sai', labelEn: 'False' },
    ],
    correctIndex: isTrue ? 0 : 1,
    hintVi,
    hintEn,
    explanationVi,
    explanationEn,
  };
}

function qMatch(
  id: string,
  questionVi: string,
  questionEn: string,
  matchPairs: { left: string; right: string }[],
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string
): BilingualQuestion {
  return {
    id,
    kind: 'match',
    instructionVi: 'Nối phép tính hoặc thông tin tương ứng.',
    instructionEn: 'Match each item with its correct answer.',
    questionVi,
    questionEn,
    matchPairs,
    hintVi,
    hintEn,
    explanationVi,
    explanationEn,
  };
}

function qOrder(
  id: string,
  questionVi: string,
  questionEn: string,
  orderItems: string[],
  correctOrder: string[],
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string
): BilingualQuestion {
  return {
    id,
    kind: 'order',
    instructionVi: 'Sắp xếp các số theo đúng thứ tự.',
    instructionEn: 'Put the numbers in the correct order.',
    questionVi,
    questionEn,
    orderItems,
    correctOrder,
    hintVi,
    hintEn,
    explanationVi,
    explanationEn,
  };
}

export const MATH_TOPICS: MathTopic[] = [
  // ===================== CHỦ ĐỀ 1 =====================
  {
    id: 'math-topic-1',
    number: 1,
    titleVi: 'Ôn tập và bổ sung',
    titleEn: 'Review and Extension',
    accentColor: 'sky',
    vocab: ['Number', 'Tens', 'Ones', 'Before', 'After', 'Add', 'Subtract', 'Equal', 'More', 'Fewer'],
    lessons: [
      makeLesson('math-topic-1', {
        number: 1,
        titleVi: 'Ôn tập các số đến 100',
        titleEn: 'Review Numbers up to 100',
        summaryVi: 'Đọc, viết, phân tích số chục và số đơn vị, so sánh các số đến 100.',
        summaryEn: 'Read, write, break into tens and ones, and compare numbers up to 100.',
        lab: 'number-line',
        conceptSteps: [
          {
            titleVi: 'Cấu tạo số có hai chữ số',
            titleEn: 'Tens and Ones',
            bodyVi: 'Số 64 gồm 6 chục và 4 đơn vị. Ta viết: 64 = 60 + 4.',
            bodyEn: '64 has 6 tens and 4 ones. We write: 64 = 60 + 4.',
          },
          {
            titleVi: 'So sánh hai số',
            titleEn: 'Comparing Numbers',
            bodyVi: 'So sánh hàng chục trước. Nếu hàng chục bằng nhau, so sánh hàng đơn vị.',
            bodyEn: 'Compare the tens first. If tens are equal, compare the ones.',
          },
        ],
        vocab: [
          { en: 'Number', vi: 'Con số' },
          { en: 'Tens', vi: 'Hàng chục' },
          { en: 'Ones', vi: 'Hàng đơn vị' },
          { en: 'Equal', vi: 'Bằng nhau' },
        ],
        questions: [
          qMcq(
            'm1-q1',
            'Số 75 gồm mấy chục và mấy đơn vị?',
            'How many tens and ones are in the number 75?',
            [
              { labelVi: '7 chục và 5 đơn vị', labelEn: '7 tens and 5 ones' },
              { labelVi: '5 chục và 7 đơn vị', labelEn: '5 tens and 7 ones' },
              { labelVi: '70 chục và 5 đơn vị', labelEn: '70 tens and 5 ones' },
              { labelVi: '7 chục và 0 đơn vị', labelEn: '7 tens and 0 ones' },
            ],
            0,
            'Chữ số đứng trước là hàng chục, chữ số đứng sau là hàng đơn vị.',
            'The first digit is tens, and the second digit is ones.',
            'Số 75 có chữ số 7 ở hàng chục và chữ số 5 ở hàng đơn vị.',
            '75 has 7 in the tens place and 5 in the ones place.',
            { highlightWords: ['tens', 'ones', 'number'] }
          ),
          qMcq(
            'm1-q2',
            'Điền dấu thích hợp vào chỗ chấm: 35 ... 53',
            'Fill in the correct sign: 35 ... 53',
            [
              { labelVi: '<', labelEn: 'less than' },
              { labelVi: '>', labelEn: 'greater than' },
              { labelVi: '=', labelEn: 'equal to' },
            ],
            0,
            'Hãy so sánh chữ số hàng chục: 3 chục và 5 chục.',
            'Compare the tens digits first: 3 tens and 5 tens.',
            'Vì 3 chục < 5 chục nên 35 < 53.',
            'Since 3 tens is less than 5 tens, 35 < 53.',
            { highlightWords: ['Fill', 'sign'] }
          ),
          qFill(
            'm1-q3',
            'Viết số gồm 8 chục và 2 đơn vị.',
            'Write the number with 8 tens and 2 ones.',
            '82',
            'Ghép 8 ở hàng chục và 2 ở hàng đơn vị.',
            'Put 8 in the tens place and 2 in the ones place.',
            '8 chục và 2 đơn vị tạo thành số 82.',
            '8 tens and 2 ones make 82.',
            { highlightWords: ['Write', 'tens', 'ones'] }
          ),
          qOrder(
            'm1-q4',
            'Sắp xếp các số sau theo thứ tự từ bé đến lớn: 42, 19, 67, 35.',
            'Put these numbers in order from smallest to largest: 42, 19, 67, 35.',
            ['42', '19', '67', '35'],
            ['19', '35', '42', '67'],
            'Tìm số có hàng chục bé nhất trước (1 chục).',
            'Find the number with the smallest tens digit first (1 ten).',
            'Thứ tự từ bé đến lớn là: 19, 35, 42, 67.',
            'From smallest to largest: 19, 35, 42, 67.'
          ),
          qTF(
            'm1-q5',
            'Số tròn chục lớn nhất có hai chữ số là 90. Đúng hay sai?',
            'The largest two-digit round ten is 90. True or False?',
            true,
            'Các số tròn chục có hai chữ số là 10, 20, ..., 90.',
            'Two-digit round tens are 10, 20, ..., 90.',
            'Đúng! Số 100 có ba chữ số, nên số tròn chục có hai chữ số lớn nhất là 90.',
            'True! 100 has three digits, so 90 is the largest two-digit round ten.'
          ),
        ],
      }),
      makeLesson('math-topic-1', {
        number: 2,
        titleVi: 'Tia số. Số liền trước, số liền sau',
        titleEn: 'Number Line, Before and After',
        summaryVi: 'Nhận biết tia số, tìm số liền trước và số liền sau của một số.',
        summaryEn: 'Explore the number line and find the number before and after.',
        lab: 'number-line',
        conceptSteps: [
          {
            titleVi: 'Số liền trước và số liền sau',
            titleEn: 'Before and After',
            bodyVi: 'Muốn tìm số liền trước ta trừ 1. Muốn tìm số liền sau ta cộng 1.',
            bodyEn: 'Subtract 1 to find the number before. Add 1 to find the number after.',
          },
        ],
        vocab: [
          { en: 'Number line', vi: 'Tia số' },
          { en: 'Before', vi: 'Liền trước' },
          { en: 'After', vi: 'Liền sau' },
        ],
        questions: [
          qFill(
            'm2-q1',
            'Quan sát tia số và tìm số còn thiếu thay cho dấu ?.',
            'Look at the number line and find the missing number.',
            '49',
            'Đếm tiếp thêm 1 sau số 48 trên tia số.',
            'Count on 1 more after 48 on the number line.',
            'Số liền sau của 48 là 48 + 1 = 49.',
            'The number right after 48 is 48 + 1 = 49.',
            { visualType: 'numberline', visualData: { start: 45, missing: 49 }, highlightWords: ['number line', 'missing'] }
          ),
          qMcq(
            'm2-q2',
            'Số liền trước của 60 là số nào?',
            'What is the number before 60?',
            [
              { labelVi: '59' },
              { labelVi: '61' },
              { labelVi: '50' },
              { labelVi: '58' },
            ],
            0,
            'Lấy 60 bớt đi 1 đơn vị.',
            'Subtract 1 from 60.',
            '60 - 1 = 59. Vậy số liền trước của 60 là 59.',
            '60 - 1 = 59. So the number before 60 is 59.',
            { highlightWords: ['before'] }
          ),
          qFill(
            'm2-q3',
            'Số liền sau của 79 là số nào?',
            'What is the number after 79?',
            '80',
            'Lấy 79 thêm 1 đơn vị.',
            'Add 1 to 79.',
            '79 + 1 = 80. Vậy số liền sau của 79 là 80.',
            '79 + 1 = 80. The number after 79 is 80.',
            { highlightWords: ['after'] }
          ),
          qMatch(
            'm2-q4',
            'Nối mỗi mô tả với số đúng.',
            'Match each description with the correct number.',
            [
              { left: 'Liền trước 30', right: '29' },
              { left: 'Liền sau 45', right: '46' },
              { left: 'Liền trước 100', right: '99' },
            ],
            'Liền trước trừ 1, liền sau cộng 1.',
            'Before means minus 1; after means plus 1.',
            '30 - 1 = 29; 45 + 1 = 46; 100 - 1 = 99.',
            '30 - 1 = 29; 45 + 1 = 46; 100 - 1 = 99.'
          ),
          qTF(
            'm2-q5',
            'Trên tia số, số ở bên phải luôn lớn hơn số ở bên trái. Đúng hay sai?',
            'On a number line, a number on the right is always greater than a number on the left. True or False?',
            true,
            'Hãy nhìn thứ tự các số 0, 1, 2, 3... trên tia số.',
            'Look at 0, 1, 2, 3... moving from left to right.',
            'Đúng! Tia số tăng dần từ trái sang phải.',
            'True! Numbers increase from left to right on a number line.'
          ),
        ],
      }),
      makeLesson('math-topic-1', {
        number: 3,
        titleVi: 'Các thành phần của phép cộng, phép trừ',
        titleEn: 'Parts of Addition and Subtraction',
        summaryVi: 'Nhận biết số hạng, tổng trong phép cộng; số bị trừ, số trừ, hiệu trong phép trừ.',
        summaryEn: 'Identify addends and sum in addition; minuend, subtrahend, and difference in subtraction.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Phép cộng: Số hạng + Số hạng = Tổng',
            titleEn: 'Addition: Addend + Addend = Sum',
            bodyVi: 'Trong phép tính 24 + 13 = 37, thì 24 và 13 là các số hạng, 37 là tổng.',
            bodyEn: 'In 24 + 13 = 37, 24 and 13 are addends, and 37 is the sum.',
          },
          {
            titleVi: 'Phép trừ: Số bị trừ − Số trừ = Hiệu',
            titleEn: 'Subtraction: Minuend − Subtrahend = Difference',
            bodyVi: 'Trong 58 − 25 = 33, thì 58 là số bị trừ, 25 là số trừ, 33 là hiệu.',
            bodyEn: 'In 58 − 25 = 33, 58 is the minuend, 25 is the subtrahend, and 33 is the difference.',
          },
        ],
        vocab: [
          { en: 'Add', vi: 'Cộng' },
          { en: 'Subtract', vi: 'Trừ' },
          { en: 'Sum', vi: 'Tổng' },
          { en: 'Difference', vi: 'Hiệu' },
        ],
        questions: [
          qMcq(
            'm3-q1',
            'Trong phép cộng 32 + 15 = 47, số 47 được gọi là gì?',
            'In 32 + 15 = 47, what is 47 called?',
            [
              { labelVi: 'Tổng', labelEn: 'Sum' },
              { labelVi: 'Số hạng', labelEn: 'Addend' },
              { labelVi: 'Hiệu', labelEn: 'Difference' },
              { labelVi: 'Số trừ', labelEn: 'Subtrahend' },
            ],
            0,
            'Kết quả của phép cộng có tên là gì nhỉ?',
            'What do we call the result of addition?',
            '47 là kết quả của phép cộng nên gọi là Tổng.',
            '47 is the answer of addition, so it is called the Sum.',
            { highlightWords: ['called'] }
          ),
          qMcq(
            'm3-q2',
            'Trong phép trừ 68 − 24 = 44, số 68 được gọi là gì?',
            'In 68 − 24 = 44, what is 68 called?',
            [
              { labelVi: 'Số bị trừ', labelEn: 'Minuend' },
              { labelVi: 'Số trừ', labelEn: 'Subtrahend' },
              { labelVi: 'Hiệu', labelEn: 'Difference' },
              { labelVi: 'Tổng', labelEn: 'Sum' },
            ],
            0,
            'Số đứng đầu tiên trước dấu trừ là số bị lấy bớt đi.',
            'The first number before the minus sign is the starting number.',
            '68 đứng trước dấu trừ nên gọi là Số bị trừ.',
            '68 comes before the minus sign, so it is the Minuend.'
          ),
          qFill(
            'm3-q3',
            'Tính tổng của hai số hạng 40 và 25.',
            'Find the sum of 40 and 25.',
            '65',
            'Tìm tổng nghĩa là làm phép cộng: 40 + 25.',
            'To find the sum, add 40 + 25.',
            '40 + 25 = 65.',
            '40 + 25 = 65.',
            { highlightWords: ['sum'] }
          ),
          qFill(
            'm3-q4',
            'Tìm hiệu biết số bị trừ là 76 và số trừ là 32.',
            'Find the difference when 76 minus 32.',
            '44',
            'Tìm hiệu nghĩa là làm phép trừ: 76 − 32.',
            'To find the difference, subtract 76 − 32.',
            '76 − 32 = 44.',
            '76 − 32 = 44.',
            { highlightWords: ['difference', 'minus'] }
          ),
          qMatch(
            'm3-q5',
            'Nối tên thành phần với số tương ứng trong 50 − 20 = 30.',
            'Match each term with the number in 50 − 20 = 30.',
            [
              { left: 'Số bị trừ', right: '50' },
              { left: 'Số trừ', right: '20' },
              { left: 'Hiệu', right: '30' },
            ],
            'Số bị trừ − Số trừ = Hiệu.',
            'Minuend − Subtrahend = Difference.',
            '50 là số bị trừ, 20 là số trừ, 30 là hiệu.',
            '50 is the minuend, 20 is the subtrahend, and 30 is the difference.'
          ),
        ],
      }),
      makeLesson('math-topic-1', {
        number: 4,
        titleVi: 'Hơn, kém nhau bao nhiêu',
        titleEn: 'How Many More or Fewer?',
        summaryVi: 'Giải bài toán tìm phần hơn, phần kém giữa hai số lượng bằng phép trừ.',
        summaryEn: 'Solve how many more or fewer problems using subtraction.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Tìm phần hơn hoặc kém',
            titleEn: 'Finding How Many More or Fewer',
            bodyVi: 'Muốn biết số lớn hơn số bé bao nhiêu đơn vị, ta lấy số lớn trừ đi số bé.',
            bodyEn: 'To find how many more or fewer, subtract the smaller number from the larger number.',
          },
        ],
        vocab: [
          { en: 'More', vi: 'Nhiều hơn' },
          { en: 'Fewer', vi: 'Ít hơn' },
          { en: 'How many', vi: 'Bao nhiêu' },
        ],
        questions: [
          qMcq(
            'm4-q1',
            'Mai có 15 nhãn vở, Nam có 11 nhãn vở. Hỏi Mai có nhiều hơn Nam bao nhiêu nhãn vở?',
            'Mai has 15 stickers. Nam has 11 stickers. How many more stickers does Mai have than Nam?',
            [
              { labelVi: '4 nhãn vở', labelEn: '4 stickers' },
              { labelVi: '5 nhãn vở', labelEn: '5 stickers' },
              { labelVi: '26 nhãn vở', labelEn: '26 stickers' },
              { labelVi: '3 nhãn vở', labelEn: '3 stickers' },
            ],
            0,
            'Lấy số nhãn vở của Mai trừ đi số nhãn vở của Nam.',
            'Subtract Nam’s stickers from Mai’s stickers.',
            '15 − 11 = 4 (nhãn vở).',
            '15 − 11 = 4 stickers.',
            { highlightWords: ['more', 'How many'] }
          ),
          qFill(
            'm4-q2',
            'Trên bàn có 18 bút chì và 12 cục tẩy. Số cục tẩy ít hơn số bút chì bao nhiêu cái?',
            'There are 18 pencils and 12 erasers on the desk. How many fewer erasers than pencils are there?',
            '6',
            'Tính 18 − 12.',
            'Calculate 18 − 12.',
            '18 − 12 = 6. Số cục tẩy ít hơn 6 cái.',
            '18 − 12 = 6 fewer erasers.',
            { highlightWords: ['fewer'] }
          ),
          qMcq(
            'm4-q3',
            'Bút chì dài 16 cm, bút sáp dài 10 cm. Bút chì dài hơn bút sáp mấy xăng-ti-mét?',
            'A pencil is 16 cm long. A crayon is 10 cm long. How many cm longer is the pencil?',
            [
              { labelVi: '6 cm' },
              { labelVi: '5 cm' },
              { labelVi: '26 cm' },
              { labelVi: '7 cm' },
            ],
            0,
            'Lấy độ dài bút chì trừ độ dài bút sáp.',
            'Subtract 10 cm from 16 cm.',
            '16 − 10 = 6 (cm).',
            '16 − 10 = 6 cm.'
          ),
          qFill(
            'm4-q4',
            'Tổ Một có 9 bạn, Tổ Hai có 14 bạn. Tổ Hai nhiều hơn Tổ Một bao nhiêu bạn?',
            'Group 1 has 9 students. Group 2 has 14 students. How many more students are in Group 2?',
            '5',
            'Lấy 14 trừ 9.',
            'Subtract 9 from 14.',
            '14 − 9 = 5 (bạn).',
            '14 − 9 = 5 students.'
          ),
          qTF(
            'm4-q5',
            '28 lớn hơn 20 là 8 đơn vị. Đúng hay sai?',
            '28 is 8 more than 20. True or False?',
            true,
            'Kiểm tra phép trừ 28 − 20.',
            'Check 28 − 20.',
            'Đúng! Vì 28 − 20 = 8.',
            'True! Because 28 − 20 = 8.'
          ),
        ],
      }),
      makeLesson('math-topic-1', {
        number: 5,
        titleVi: 'Ôn tập phép cộng, phép trừ (không nhớ) trong phạm vi 100',
        titleEn: 'Review Addition & Subtraction (No Regrouping) within 100',
        summaryVi: 'Đặt tính và tính cộng, trừ không nhớ các số trong phạm vi 100.',
        summaryEn: 'Add and subtract two-digit numbers without regrouping within 100.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Đặt tính thẳng cột',
            titleEn: 'Line Up Tens and Ones',
            bodyVi: 'Viết chữ số hàng đơn vị thẳng hàng đơn vị, hàng chục thẳng hàng chục. Cộng hoặc trừ từ phải sang trái.',
            bodyEn: 'Line up ones under ones and tens under tens. Calculate from right to left.',
          },
        ],
        vocab: [
          { en: 'Calculate', vi: 'Tính toán' },
          { en: 'Plus', vi: 'Cộng (+)' },
          { en: 'Minus', vi: 'Trừ (−)' },
        ],
        questions: [
          qFill(
            'm5-q1',
            'Tính: 25 + 14 = ?',
            'Calculate: 25 + 14 = ?',
            '39',
            'Cộng đơn vị: 5 + 4 = 9. Cộng chục: 2 + 1 = 3.',
            'Add ones: 5 + 4 = 9. Add tens: 2 + 1 = 3.',
            '25 + 14 = 39.',
            '25 + 14 = 39.',
            { highlightWords: ['Calculate'] }
          ),
          qMcq(
            'm5-q2',
            'Kết quả của phép tính 87 − 35 là bao nhiêu?',
            'What is 87 − 35?',
            [
              { labelVi: '52' },
              { labelVi: '53' },
              { labelVi: '42' },
              { labelVi: '62' },
            ],
            0,
            '7 trừ 5 bằng 2; 8 trừ 3 bằng 5.',
            '7 minus 5 is 2; 8 minus 3 is 5.',
            '87 − 35 = 52.',
            '87 − 35 = 52.'
          ),
          qFill(
            'm5-q3',
            'Lan có 12 bông hoa. Mẹ cho Lan thêm 5 bông hoa. Hỏi Lan có tất cả bao nhiêu bông hoa?',
            'Lan has 12 flowers. Her mother gives her 5 more flowers. How many flowers does Lan have altogether?',
            '17',
            'Có thêm nghĩa là làm phép cộng: 12 + 5.',
            'Add 12 and 5 to find how many altogether.',
            '12 + 5 = 17 (bông hoa).',
            '12 + 5 = 17 flowers.',
            { highlightWords: ['more', 'altogether'] }
          ),
          qMatch(
            'm5-q4',
            'Nối phép tính với kết quả đúng.',
            'Match each calculation with its answer.',
            [
              { left: '41 + 26', right: '67' },
              { left: '78 − 24', right: '54' },
              { left: '30 + 49', right: '79' },
            ],
            'Tính từng hàng đơn vị trước rồi đến hàng chục.',
            'Calculate the ones place first, then the tens place.',
            '41 + 26 = 67; 78 − 24 = 54; 30 + 49 = 79.',
            '41 + 26 = 67; 78 − 24 = 54; 30 + 49 = 79.'
          ),
          qTF(
            'm5-q5',
            '64 − 21 = 43. Đúng hay sai?',
            '64 − 21 = 43. True or False?',
            true,
            'Kiểm tra: 4 − 1 = 3 và 6 − 2 = 4.',
            'Check: 4 − 1 = 3 and 6 − 2 = 4.',
            'Đúng! 64 − 21 = 43.',
            'True! 64 − 21 = 43.'
          ),
        ],
      }),
      makeLesson('math-topic-1', {
        number: 6,
        titleVi: 'Luyện tập chung',
        titleEn: 'General Practice (Topic 1)',
        summaryVi: 'Tổng hợp kiến thức Chủ đề 1: số đến 100, tia số, thành phần phép tính và bài toán hơn kém.',
        summaryEn: 'Review Topic 1: numbers to 100, number lines, operation parts, and comparison problems.',
        lab: 'number-line',
        conceptSteps: [
          {
            titleVi: 'Ghi nhớ Chủ đề 1',
            titleEn: 'Topic 1 Checklist',
            bodyVi: 'Kiểm tra kỹ hàng chục, hàng đơn vị và đọc cẩn thận yêu cầu "nhiều hơn", "ít hơn", "liền trước", "liền sau".',
            bodyEn: 'Check tens and ones carefully, and notice keywords: more, fewer, before, and after.',
          },
        ],
        vocab: [
          { en: 'Practice', vi: 'Luyện tập' },
          { en: 'Compare', vi: 'So sánh' },
        ],
        questions: [
          qMcq(
            'm6-q1',
            'Số liền sau của 89 là số nào?',
            'What is the number right after 89?',
            [
              { labelVi: '90' },
              { labelVi: '88' },
              { labelVi: '91' },
              { labelVi: '80' },
            ],
            0,
            'Lấy 89 cộng thêm 1.',
            'Add 1 to 89.',
            '89 + 1 = 90.',
            '89 + 1 = 90.'
          ),
          qFill(
            'm6-q2',
            'Tính: 53 + 34 = ?',
            'Calculate: 53 + 34 = ?',
            '87',
            '3 + 4 = 7; 5 + 3 = 8.',
            '3 + 4 = 7; 5 + 3 = 8.',
            '53 + 34 = 87.',
            '53 + 34 = 87.'
          ),
          qMcq(
            'm6-q3',
            'Bình có 26 viên bi, An có 21 viên bi. Bình có nhiều hơn An mấy viên bi?',
            'Binh has 26 marbles. An has 21 marbles. How many more marbles does Binh have?',
            [
              { labelVi: '5 viên bi', labelEn: '5 marbles' },
              { labelVi: '4 viên bi', labelEn: '4 marbles' },
              { labelVi: '6 viên bi', labelEn: '6 marbles' },
              { labelVi: '47 viên bi', labelEn: '47 marbles' },
            ],
            0,
            'Tính 26 − 21.',
            'Calculate 26 − 21.',
            '26 − 21 = 5 (viên bi).',
            '26 − 21 = 5 marbles.'
          ),
          qOrder(
            'm6-q4',
            'Sắp xếp các số từ lớn đến bé: 28, 74, 51, 90.',
            'Order the numbers from largest to smallest: 28, 74, 51, 90.',
            ['28', '74', '51', '90'],
            ['90', '74', '51', '28'],
            'Chọn số có hàng chục lớn nhất trước.',
            'Pick the number with the largest tens digit first.',
            'Thứ tự từ lớn đến bé là: 90, 74, 51, 28.',
            'From largest to smallest: 90, 74, 51, 28.'
          ),
          qFill(
            'm6-q5',
            'Trong phép trừ 95 − 42 = 53, hiệu là số nào?',
            'In 95 − 42 = 53, what is the difference?',
            '53',
            'Hiệu là kết quả đứng sau dấu bằng (=).',
            'The difference is the answer after the equals sign.',
            'Hiệu của phép trừ là 53.',
            'The difference is 53.'
          ),
        ],
      }),
    ],
  },

  // ===================== CHỦ ĐỀ 2 =====================
  {
    id: 'math-topic-2',
    number: 2,
    titleVi: 'Phép cộng, phép trừ trong phạm vi 20',
    titleEn: 'Addition and Subtraction within 20',
    accentColor: 'amber',
    vocab: ['Addition', 'Subtraction', 'Plus', 'Minus', 'Sum', 'Difference', 'More', 'Less', 'Answer'],
    lessons: [
      makeLesson('math-topic-2', {
        number: 7,
        titleVi: 'Phép cộng (qua 10) trong phạm vi 20',
        titleEn: 'Addition Crossing 10 within 20',
        summaryVi: 'Tách số để gộp cho đủ 10 rồi cộng với phần còn lại (ví dụ: 9 + 5 = 9 + 1 + 4 = 14).',
        summaryEn: 'Make 10 first, then add the remaining ones (e.g., 9 + 5 = 9 + 1 + 4 = 14).',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Chiến lược tách số cho đủ 10',
            titleEn: 'Make-Ten Strategy',
            bodyVi: 'Tính 8 + 5: Tách 5 thành 2 và 3. Gộp 8 + 2 = 10, sau đó 10 + 3 = 13.',
            bodyEn: 'For 8 + 5: Split 5 into 2 and 3. Make 8 + 2 = 10, then 10 + 3 = 13.',
          },
        ],
        vocab: [
          { en: 'Addition', vi: 'Phép cộng' },
          { en: 'Make ten', vi: 'Gộp cho đủ 10' },
          { en: 'Answer', vi: 'Đáp án' },
        ],
        questions: [
          qFill('m7-q1', 'Tính nhẩm: 9 + 5 = ?', 'Calculate mentally: 9 + 5 = ?', '14', 'Tách 5 = 1 + 4, rồi 9 + 1 = 10, 10 + 4 = ?', 'Split 5 into 1 and 4: 9 + 1 = 10, then add 4.', '9 + 5 = 14.', '9 + 5 = 14.'),
          qMcq('m7-q2', 'Tính: 8 + 6 = ?', 'Calculate: 8 + 6 = ?', [{ labelVi: '14' }, { labelVi: '13' }, { labelVi: '15' }, { labelVi: '12' }], 0, '8 cộng 2 bằng 10, còn lại 4.', '8 plus 2 makes 10, with 4 left over.', '8 + 6 = 8 + 2 + 4 = 14.', '8 + 6 = 10 + 4 = 14.'),
          qFill('m7-q3', 'Điền số còn thiếu: 7 + ... = 13', 'Fill in the missing number: 7 + ... = 13', '6', '7 thêm 3 là 10, thêm 3 nữa là 13.', '7 plus 3 is 10, plus 3 more is 13.', '7 + 6 = 13.', '7 + 6 = 13.'),
          qMatch('m7-q4', 'Nối phép cộng với kết quả đúng.', 'Match each addition with its sum.', [{ left: '9 + 7', right: '16' }, { left: '8 + 4', right: '12' }, { left: '6 + 5', right: '11' }], 'Hãy gộp cho đủ 10 ở mỗi phép tính.', 'Make 10 in each calculation.', '9 + 7 = 16; 8 + 4 = 12; 6 + 5 = 11.', '9 + 7 = 16; 8 + 4 = 12; 6 + 5 = 11.'),
          qTF('m7-q5', '7 + 8 = 15. Đúng hay sai?', '7 + 8 = 15. True or False?', true, '7 + 3 = 10, cộng thêm 5.', '7 + 3 = 10, then add 5.', 'Đúng! 7 + 8 = 15.', 'True! 7 + 8 = 15.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 8,
        titleVi: 'Bảng cộng (qua 10)',
        titleEn: 'Addition Table (Crossing 10)',
        summaryVi: 'Thuộc bảng cộng qua 10 và vận dụng tính nhẩm nhanh.',
        summaryEn: 'Master the crossing-10 addition table for quick mental math.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Quy luật bảng cộng qua 10',
            titleEn: 'Patterns in the Addition Table',
            bodyVi: 'Khi đổi chỗ các số hạng trong một tổng thì tổng không thay đổi: 9 + 4 = 4 + 9 = 13.',
            bodyEn: 'Changing the order of addends gives the same sum: 9 + 4 = 4 + 9 = 13.',
          },
        ],
        vocab: [{ en: 'Plus', vi: 'Cộng' }, { en: 'Sum', vi: 'Tổng' }],
        questions: [
          qFill('m8-q1', 'Tính: 9 + 8 = ?', 'Calculate: 9 + 8 = ?', '17', '9 + 1 = 10, còn 7.', '9 + 1 = 10, plus 7.', '9 + 8 = 17.', '9 + 8 = 17.'),
          qMcq('m8-q2', 'Phép tính nào có tổng bằng 15?', 'Which calculation has a sum of 15?', [{ labelVi: '8 + 7' }, { labelVi: '8 + 6' }, { labelVi: '9 + 5' }, { labelVi: '7 + 7' }], 0, 'Tính nhẩm từng phép cộng nhé.', 'Add each pair carefully.', '8 + 7 = 15.', '8 + 7 = 15.'),
          qFill('m8-q3', 'Tính: 6 + 9 = ?', 'Calculate: 6 + 9 = ?', '15', '6 + 9 cũng bằng 9 + 6.', '6 + 9 equals 9 + 6.', '6 + 9 = 15.', '6 + 9 = 15.'),
          qMatch('m8-q4', 'Nối phép cộng với tổng đúng.', 'Match each addition with its sum.', [{ left: '7 + 6', right: '13' }, { left: '9 + 9', right: '18' }, { left: '5 + 7', right: '12' }], 'Gộp tròn 10 rồi cộng tiếp.', 'Make 10 and add the rest.', '7 + 6 = 13; 9 + 9 = 18; 5 + 7 = 12.', '7 + 6 = 13; 9 + 9 = 18; 5 + 7 = 12.'),
          qTF('m8-q5', '8 + 9 lớn hơn 9 + 7. Đúng hay sai?', '8 + 9 is greater than 9 + 7. True or False?', true, 'So sánh 17 và 16.', 'Compare 17 and 16.', 'Đúng! 8 + 9 = 17 > 16 = 9 + 7.', 'True! 17 > 16.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 9,
        titleVi: 'Bài toán về thêm, bớt một số đơn vị',
        titleEn: 'Word Problems: Adding and Taking Away',
        summaryVi: 'Nhận diện bài toán có lời văn dạng "thêm" (cộng) và "bớt" (trừ).',
        summaryEn: 'Solve story problems about adding more or taking away.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Từ khóa giải toán',
            titleEn: 'Story Problem Clues',
            bodyVi: 'Thêm vào, bay đến, mua thêm → Phép cộng. Bớt đi, bay đi, cho đi → Phép trừ.',
            bodyEn: 'Added, arrived, bought more → Addition. Left, flew away, gave away → Subtraction.',
          },
        ],
        vocab: [{ en: 'More', vi: 'Thêm' }, { en: 'Less', vi: 'Bớt' }],
        questions: [
          qFill('m9-q1', 'Trên cành có 8 con chim. Có thêm 5 con chim bay đến. Hỏi trên cành có tất cả bao nhiêu con chim?', 'There are 8 birds on a branch. 5 more birds fly in. How many birds are there in all?', '13', 'Bay đến thêm nghĩa là làm phép cộng 8 + 5.', '5 more birds arrive, so add 8 + 5.', '8 + 5 = 13 (con chim).', '8 + 5 = 13 birds.'),
          qMcq('m9-q2', 'Trong rổ có 14 quả cam. Mẹ biếu bà 4 quả cam. Trong rổ còn lại bao nhiêu quả cam?', 'There are 14 oranges in a basket. Mom gives 4 oranges to Grandma. How many oranges are left?', [{ labelVi: '10 quả cam', labelEn: '10 oranges' }, { labelVi: '18 quả cam', labelEn: '18 oranges' }, { labelVi: '9 quả cam', labelEn: '9 oranges' }, { labelVi: '11 quả cam', labelEn: '11 oranges' }], 0, 'Biếu đi là bớt đi, ta làm phép trừ.', 'Giving away means subtraction.', '14 − 4 = 10 (quả cam).', '14 − 4 = 10 oranges.'),
          qFill('m9-q3', 'An có 9 quyển truyện. Bố mua thêm cho An 7 quyển truyện. An có tất cả mấy quyển truyện?', 'An has 9 storybooks. Dad buys 7 more books. How many storybooks does An have now?', '16', 'Tính 9 + 7.', 'Add 9 + 7.', '9 + 7 = 16 (quyển truyện).', '9 + 7 = 16 storybooks.'),
          qMcq('m9-q4', 'Xe buýt có 15 hành khách. Đến bến có 5 người xuống xe. Trên xe còn lại mấy người?', 'A bus has 15 passengers. 5 people get off. How many people remain on the bus?', [{ labelVi: '10 người', labelEn: '10 people' }, { labelVi: '20 người', labelEn: '20 people' }, { labelVi: '11 người', labelEn: '11 people' }, { labelVi: '9 người', labelEn: '9 people' }], 0, 'Xuống xe là bớt đi: 15 − 5.', 'Getting off means subtracting 5 from 15.', '15 − 5 = 10 (người).', '15 − 5 = 10 people.'),
          qTF('m9-q5', 'Hà có 7 bông hoa, hái thêm 6 bông hoa thì Hà có 13 bông hoa. Đúng hay sai?', 'Ha has 7 flowers and picks 6 more, so she has 13 flowers. True or False?', true, 'Tính 7 + 6.', 'Check 7 + 6.', 'Đúng! 7 + 6 = 13.', 'True! 7 + 6 = 13.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 10,
        titleVi: 'Luyện tập chung (Phép cộng qua 10)',
        titleEn: 'General Practice (Addition within 20)',
        summaryVi: 'Củng cố kỹ năng cộng qua 10 và giải bài toán thêm, bớt.',
        summaryEn: 'Practice addition crossing 10 and adding/taking away word problems.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Tính nhẩm nhanh và kiểm tra lại',
            titleEn: 'Check Your Work',
            bodyVi: 'Với phép tính có hai dấu cộng (ví dụ 6 + 4 + 5), ta tính từ trái sang phải.',
            bodyEn: 'With two additions (like 6 + 4 + 5), calculate from left to right.',
          },
        ],
        vocab: [{ en: 'Check', vi: 'Kiểm tra' }, { en: 'Solve', vi: 'Giải toán' }],
        questions: [
          qFill('m10-q1', 'Tính: 6 + 4 + 7 = ?', 'Calculate: 6 + 4 + 7 = ?', '17', '6 + 4 = 10, rồi cộng thêm 7.', '6 + 4 = 10, then add 7.', '6 + 4 + 7 = 10 + 7 = 17.', '6 + 4 + 7 = 17.'),
          qMcq('m10-q2', 'Điền dấu thích hợp: 8 + 5 ... 9 + 4', 'Choose the correct sign: 8 + 5 ... 9 + 4', [{ labelVi: '=' }, { labelVi: '>' }, { labelVi: '<' }], 0, 'Tính cả hai vế: 8 + 5 và 9 + 4.', 'Calculate both sides: 8 + 5 and 9 + 4.', '8 + 5 = 13 và 9 + 4 = 13 nên điền dấu =.', 'Both equal 13, so use =.'),
          qFill('m10-q3', 'Lớp 2A trồng 7 cây hoa, lớp 2B trồng 9 cây hoa. Cả hai lớp trồng bao nhiêu cây hoa?', 'Class 2A plants 7 flowers. Class 2B plants 9 flowers. How many flowers in total?', '16', 'Tính 7 + 9.', 'Add 7 + 9.', '7 + 9 = 16 (cây hoa).', '7 + 9 = 16 flowers.'),
          qMatch('m10-q4', 'Nối phép tính có kết quả bằng nhau.', 'Match calculations with the same sum.', [{ left: '9 + 3', right: '8 + 4' }, { left: '7 + 8', right: '9 + 6' }, { left: '6 + 5', right: '7 + 4' }], 'Tính tổng từng phép tính trước.', 'Find each sum first.', '9+3 = 8+4 = 12; 7+8 = 9+6 = 15; 6+5 = 7+4 = 11.', '12 = 12; 15 = 15; 11 = 11.'),
          qFill('m10-q5', 'Điền số: 8 + ... = 15', 'Fill in the blank: 8 + ... = 15', '7', '8 + 2 = 10, thêm 5 là 15.', '8 + 2 = 10, plus 5 more is 15.', '8 + 7 = 15.', '8 + 7 = 15.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 11,
        titleVi: 'Phép trừ (qua 10) trong phạm vi 20',
        titleEn: 'Subtraction Crossing 10 within 20',
        summaryVi: 'Tách số trừ để trừ về 10 rồi trừ tiếp phần còn lại (ví dụ: 13 − 5 = 13 − 3 − 2 = 8).',
        summaryEn: 'Subtract down to 10 first, then subtract the rest (e.g., 13 − 5 = 13 − 3 − 2 = 8).',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Trừ để được 10 rồi trừ tiếp',
            titleEn: 'Subtract Back to 10',
            bodyVi: 'Tính 12 − 5: Tách 5 thành 2 và 3. Lấy 12 − 2 = 10, sau đó 10 − 3 = 7.',
            bodyEn: 'For 12 − 5: Split 5 into 2 and 3. Take 12 − 2 = 10, then 10 − 3 = 7.',
          },
        ],
        vocab: [{ en: 'Subtraction', vi: 'Phép trừ' }, { en: 'Minus', vi: 'Trừ' }],
        questions: [
          qFill('m11-q1', 'Tính: 13 − 5 = ?', 'Calculate: 13 − 5 = ?', '8', '13 − 3 = 10, sau đó trừ tiếp 2.', '13 − 3 = 10, then subtract 2 more.', '13 − 5 = 8.', '13 − 5 = 8.'),
          qMcq('m11-q2', 'Kết quả của 15 − 7 là bao nhiêu?', 'What is 15 − 7?', [{ labelVi: '8' }, { labelVi: '7' }, { labelVi: '9' }, { labelVi: '6' }], 0, '15 − 5 = 10, rồi 10 − 2 = ?', '15 − 5 = 10, then 10 − 2 = ?', '15 − 7 = 8.', '15 − 7 = 8.'),
          qFill('m11-q3', 'Tính: 11 − 4 = ?', 'Calculate: 11 − 4 = ?', '7', '11 − 1 = 10, sau đó 10 − 3.', '11 − 1 = 10, then 10 − 3.', '11 − 4 = 7.', '11 − 4 = 7.'),
          qMatch('m11-q4', 'Nối phép trừ với hiệu đúng.', 'Match each subtraction with its difference.', [{ left: '14 − 6', right: '8' }, { left: '12 − 7', right: '5' }, { left: '16 − 9', right: '7' }], 'Trừ về 10 trước nhé.', 'Subtract to 10 first.', '14 − 6 = 8; 12 − 7 = 5; 16 − 9 = 7.', '14 − 6 = 8; 12 − 7 = 5; 16 − 9 = 7.'),
          qTF('m11-q5', '17 − 8 = 9. Đúng hay sai?', '17 − 8 = 9. True or False?', true, 'Kiểm tra ngược: 9 + 8 có bằng 17 không?', 'Check with addition: does 9 + 8 equal 17?', 'Đúng! Vì 9 + 8 = 17 nên 17 − 8 = 9.', 'True! 9 + 8 = 17, so 17 − 8 = 9.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 12,
        titleVi: 'Bảng trừ (qua 10)',
        titleEn: 'Subtraction Table (Crossing 10)',
        summaryVi: 'Ghi nhớ bảng trừ qua 10 và mối quan hệ giữa phép cộng và phép trừ.',
        summaryEn: 'Learn the crossing-10 subtraction table and fact families.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Mối liên hệ cộng – trừ',
            titleEn: 'Fact Families',
            bodyVi: 'Từ 8 + 6 = 14, ta suy ra ngay 14 − 8 = 6 và 14 − 6 = 8.',
            bodyEn: 'From 8 + 6 = 14, we know 14 − 8 = 6 and 14 − 6 = 8.',
          },
        ],
        vocab: [{ en: 'Difference', vi: 'Hiệu' }, { en: 'Subtract', vi: 'Trừ đi' }],
        questions: [
          qFill('m12-q1', 'Tính: 16 − 8 = ?', 'Calculate: 16 − 8 = ?', '8', 'Nhớ lại 8 + 8 = 16.', 'Remember 8 + 8 = 16.', '16 − 8 = 8.', '16 − 8 = 8.'),
          qMcq('m12-q2', 'Phép trừ nào có hiệu bằng 6?', 'Which subtraction has a difference of 6?', [{ labelVi: '15 − 9' }, { labelVi: '14 − 7' }, { labelVi: '13 − 8' }, { labelVi: '12 − 5' }], 0, 'Thử tính từng phép trừ.', 'Check each subtraction.', '15 − 9 = 6.', '15 − 9 = 6.'),
          qFill('m12-q3', 'Điền số: 14 − ... = 5', 'Fill in the blank: 14 − ... = 5', '9', '5 cộng mấy bằng 14?', '5 plus what equals 14?', '14 − 9 = 5.', '14 − 9 = 5.'),
          qMatch('m12-q4', 'Nối phép trừ với kết quả.', 'Match each subtraction with its answer.', [{ left: '11 − 6', right: '5' }, { left: '13 − 4', right: '9' }, { left: '15 − 8', right: '7' }], 'Dùng bảng trừ qua 10 nhé.', 'Use the subtraction table.', '11−6=5; 13−4=9; 15−8=7.', '11−6=5; 13−4=9; 15−8=7.'),
          qTF('m12-q5', '18 − 9 = 9. Đúng hay sai?', '18 − 9 = 9. True or False?', true, '9 + 9 = 18.', '9 + 9 = 18.', 'Đúng! 18 − 9 = 9.', 'True! 18 − 9 = 9.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 13,
        titleVi: 'Bài toán về nhiều hơn, ít hơn một số đơn vị',
        titleEn: 'Word Problems: More Than and Fewer Than',
        summaryVi: 'Giải bài toán tìm số lớn (biết nhiều hơn) và tìm số bé (biết ít hơn).',
        summaryEn: 'Solve word problems finding a quantity that is more than or fewer than another.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Cách chọn phép tính đúng',
            titleEn: 'Choosing Add or Subtract',
            bodyVi: 'Tìm số nhiều hơn → Cộng thêm phần hơn. Tìm số ít hơn → Trừ bớt phần kém.',
            bodyEn: 'Finding a greater amount → Add. Finding a smaller amount → Subtract.',
          },
        ],
        vocab: [{ en: 'More than', vi: 'Nhiều hơn' }, { en: 'Fewer than', vi: 'Ít hơn' }],
        questions: [
          qFill('m13-q1', 'Ngăn trên có 9 quyển sách. Ngăn dưới có nhiều hơn ngăn trên 4 quyển sách. Hỏi ngăn dưới có mấy quyển sách?', 'The top shelf has 9 books. The bottom shelf has 4 more books. How many books are on the bottom shelf?', '13', 'Ngăn dưới nhiều hơn nên lấy 9 + 4.', 'More books means add 9 + 4.', '9 + 4 = 13 (quyển sách).', '9 + 4 = 13 books.'),
          qMcq('m13-q2', 'Huy có 14 cái kẹo. Minh có ít hơn Huy 6 cái kẹo. Hỏi Minh có bao nhiêu cái kẹo?', 'Huy has 14 candies. Minh has 6 fewer candies than Huy. How many candies does Minh have?', [{ labelVi: '8 cái kẹo', labelEn: '8 candies' }, { labelVi: '20 cái kẹo', labelEn: '20 candies' }, { labelVi: '9 cái kẹo', labelEn: '9 candies' }, { labelVi: '7 cái kẹo', labelEn: '7 candies' }], 0, 'Ít hơn thì làm phép trừ: 14 − 6.', 'Fewer candies means subtract 14 − 6.', '14 − 6 = 8 (cái kẹo).', '14 − 6 = 8 candies.'),
          qFill('m13-q3', 'Đàn gà có 7 con gà trống. Số gà mái nhiều hơn gà trống 8 con. Hỏi có bao nhiêu con gà mái?', 'There are 7 roosters. There are 8 more hens than roosters. How many hens are there?', '15', 'Tính 7 + 8.', 'Calculate 7 + 8.', '7 + 8 = 15 (con gà mái).', '7 + 8 = 15 hens.'),
          qFill('m13-q4', 'Lan gấp được 12 ngôi sao. Hoa gấp được ít hơn Lan 5 ngôi sao. Hoa gấp được mấy ngôi sao?', 'Lan folds 12 paper stars. Hoa folds 5 fewer stars than Lan. How many stars does Hoa fold?', '7', 'Tính 12 − 5.', 'Calculate 12 − 5.', '12 − 5 = 7 (ngôi sao).', '12 − 5 = 7 stars.'),
          qTF('m13-q5', 'Số lớn hơn 6 là 7 đơn vị chính là 13. Đúng hay sai?', 'The number that is 7 more than 6 is 13. True or False?', true, 'Tính 6 + 7.', 'Check 6 + 7.', 'Đúng! 6 + 7 = 13.', 'True! 6 + 7 = 13.'),
        ],
      }),
      makeLesson('math-topic-2', {
        number: 14,
        titleVi: 'Luyện tập chung (Phạm vi 20)',
        titleEn: 'General Practice (Within 20)',
        summaryVi: 'Tổng ôn phép cộng, phép trừ qua 10 và giải toán có lời văn trong phạm vi 20.',
        summaryEn: 'Review all addition, subtraction, and word problems within 20.',
        lab: 'ten-frame',
        conceptSteps: [
          {
            titleVi: 'Ôn tập tổng hợp',
            titleEn: 'Full Topic 2 Review',
            bodyVi: 'Vận dụng thành thạo cả bảng cộng và bảng trừ qua 10 để tính nhanh.',
            bodyEn: 'Use both addition and subtraction facts fluently.',
          },
        ],
        vocab: [{ en: 'Mental math', vi: 'Tính nhẩm' }, { en: 'Answer', vi: 'Kết quả' }],
        questions: [
          qFill('m14-q1', 'Tính: 14 − 6 + 5 = ?', 'Calculate: 14 − 6 + 5 = ?', '13', 'Tính 14 − 6 = 8, sau đó 8 + 5.', '14 − 6 = 8, then 8 + 5.', '14 − 6 + 5 = 8 + 5 = 13.', '14 − 6 + 5 = 13.'),
          qMcq('m14-q2', 'So sánh: 15 − 8 ... 12 − 4', 'Compare: 15 − 8 ... 12 − 4', [{ labelVi: '<' }, { labelVi: '>' }, { labelVi: '=' }], 0, '15 − 8 = 7 còn 12 − 4 = 8.', '15 − 8 = 7 and 12 − 4 = 8.', 'Vì 7 < 8 nên 15 − 8 < 12 − 4.', 'Since 7 < 8, 15 − 8 < 12 − 4.'),
          qFill('m14-q3', 'Mẹ có 16 quả trứng, mẹ dùng 7 quả để làm bánh. Mẹ còn lại mấy quả trứng?', 'Mom has 16 eggs and uses 7 eggs to bake. How many eggs are left?', '9', 'Tính 16 − 7.', 'Subtract 16 − 7.', '16 − 7 = 9 (quả trứng).', '16 − 7 = 9 eggs.'),
          qMatch('m14-q4', 'Nối phép tính với đáp án đúng.', 'Match each expression with its result.', [{ left: '9 + 6', right: '15' }, { left: '17 − 9', right: '8' }, { left: '7 + 5', right: '12' }], 'Tính từng phép tính thật cẩn thận.', 'Solve each one step by step.', '9+6=15; 17−9=8; 7+5=12.', '9+6=15; 17−9=8; 7+5=12.'),
          qFill('m14-q5', 'Điền số: ... + 8 = 17', 'Fill in the missing number: ... + 8 = 17', '9', 'Lấy 17 − 8 để tìm số hạng chưa biết.', 'Subtract 17 − 8.', '9 + 8 = 17.', '9 + 8 = 17.'),
        ],
      }),
    ],
  },

  // ===================== CHỦ ĐỀ 3 =====================
  {
    id: 'math-topic-3',
    number: 3,
    titleVi: 'Làm quen với khối lượng, dung tích',
    titleEn: 'Mass and Capacity',
    accentColor: 'emerald',
    vocab: ['Mass', 'Weight', 'Kilogram', 'Capacity', 'Litre', 'Heavy', 'Light', 'Full', 'Empty'],
    lessons: [
      makeLesson('math-topic-3', {
        number: 15,
        titleVi: 'Ki-lô-gam',
        titleEn: 'Kilogram (kg)',
        summaryVi: 'Nhận biết đơn vị đo khối lượng ki-lô-gam (kg), đọc cân và thực hiện phép tính với kg.',
        summaryEn: 'Learn the kilogram (kg) unit, read balance scales, and calculate mass.',
        lab: 'balance-scale',
        conceptSteps: [
          {
            titleVi: 'Đơn vị Ki-lô-gam (kg)',
            titleEn: 'Kilogram Unit (kg)',
            bodyVi: 'Ki-lô-gam viết tắt là kg. Khi hai đĩa cân thăng bằng, khối lượng hai bên bằng nhau.',
            bodyEn: 'Kilogram is written as kg. When a scale is balanced, both sides have equal mass.',
          },
        ],
        vocab: [
          { en: 'Mass', vi: 'Khối lượng' },
          { en: 'Kilogram', vi: 'Ki-lô-gam (kg)' },
          { en: 'Heavy', vi: 'Nặng' },
          { en: 'Light', vi: 'Nhẹ' },
        ],
        questions: [
          qMcq('m15-q1', 'Quan sát cân thăng bằng. Quả dưa hấu nặng bao nhiêu ki-lô-gam?', 'Look at the balanced scale. How many kilograms does the watermelon weigh?', [{ labelVi: '3 kg' }, { labelVi: '2 kg' }, { labelVi: '4 kg' }, { labelVi: '5 kg' }], 0, 'Nhìn vào quả cân ở đĩa bên phải khi cân thăng bằng.', 'Look at the weight on the right pan when the scale is level.', 'Cân thăng bằng với quả cân 3 kg nên quả dưa nặng 3 kg.', 'The scale balances with 3 kg, so the watermelon weighs 3 kg.', { visualType: 'scale', visualData: { left: 'Dưa hấu', kg: 3 }, highlightWords: ['kilograms', 'weigh'] }),
          qFill('m15-q2', 'Tính: 12 kg + 8 kg = ... kg (chỉ nhập số)', 'Calculate: 12 kg + 8 kg = ... kg (enter the number)', '20', 'Cộng 12 + 8.', 'Add 12 + 8.', '12 kg + 8 kg = 20 kg.', '12 kg + 8 kg = 20 kg.'),
          qMcq('m15-q3', 'Bao gạo nặng 15 kg, túi đường nặng 2 kg. Cả hai vật nặng bao nhiêu kg?', 'A bag of rice is 15 kg. A bag of sugar is 2 kg. What is their total weight?', [{ labelVi: '17 kg' }, { labelVi: '13 kg' }, { labelVi: '18 kg' }, { labelVi: '16 kg' }], 0, 'Làm phép cộng 15 + 2.', 'Add 15 + 2.', '15 + 2 = 17 (kg).', '15 + 2 = 17 kg.'),
          qTF('m15-q4', 'Con mèo nặng 3 kg nhẹ hơn con chó nặng 7 kg. Đúng hay sai?', 'A 3 kg cat is lighter than a 7 kg dog. True or False?', true, 'So sánh 3 kg và 7 kg.', 'Compare 3 kg and 7 kg.', 'Đúng! Vì 3 < 7 nên con mèo nhẹ hơn.', 'True! 3 kg is lighter than 7 kg.'),
          qFill('m15-q5', 'Tính: 25 kg − 10 kg = ... kg (chỉ nhập số)', 'Calculate: 25 kg − 10 kg = ... kg (enter the number)', '15', 'Trừ 25 − 10.', 'Subtract 25 − 10.', '25 kg − 10 kg = 15 kg.', '25 kg − 10 kg = 15 kg.'),
        ],
      }),
      makeLesson('math-topic-3', {
        number: 16,
        titleVi: 'Lít',
        titleEn: 'Litre (l)',
        summaryVi: 'Nhận biết dung tích, đơn vị lít (l), so sánh nhiều hơn/ít hơn và cộng trừ với lít.',
        summaryEn: 'Understand capacity, the litre (l) unit, full/empty, and litre calculations.',
        lab: 'litre-jug',
        conceptSteps: [
          {
            titleVi: 'Đơn vị Lít (l)',
            titleEn: 'Litre Unit (l)',
            bodyVi: 'Lít là đơn vị đo dung tích chất lỏng (nước, sữa...), viết tắt là l.',
            bodyEn: 'Litre (l) measures how much liquid a container can hold.',
          },
        ],
        vocab: [
          { en: 'Capacity', vi: 'Dung tích' },
          { en: 'Litre', vi: 'Lít (l)' },
          { en: 'Full', vi: 'Đầy' },
          { en: 'Empty', vi: 'Rỗng' },
        ],
        questions: [
          qMcq('m16-q1', 'Đơn vị "lít" được viết tắt là chữ gì?', 'How do we write the short symbol for "litre"?', [{ labelVi: 'l' }, { labelVi: 'kg' }, { labelVi: 'cm' }, { labelVi: 'm' }], 0, 'Chữ cái đầu tiên của từ lít.', 'The first letter of litre.', 'Lít viết tắt là l.', 'Litre is abbreviated as l.'),
          qFill('m16-q2', 'Can to đựng 10 l nước, can nhỏ đựng 5 l nước. Cả hai can đựng bao nhiêu lít nước? (nhập số)', 'The big jug holds 10 l of water. The small jug holds 5 l. How many litres in total?', '15', 'Tính 10 + 5.', 'Add 10 + 5.', '10 l + 5 l = 15 l.', '10 l + 5 l = 15 l.'),
          qMcq('m16-q3', 'Bình sữa có 14 l. Rót ra 6 l để uống. Trong bình còn lại mấy lít sữa?', 'A milk container has 14 l. 6 l are poured out. How many litres remain?', [{ labelVi: '8 l' }, { labelVi: '9 l' }, { labelVi: '20 l' }, { labelVi: '7 l' }], 0, 'Rót ra nghĩa là bớt đi: 14 − 6.', 'Pouring out means subtract 14 − 6.', '14 − 6 = 8 (l).', '14 − 6 = 8 litres.'),
          qTF('m16-q4', 'Xô đựng 8 l nước chứa nhiều nước hơn ấm đựng 2 l nước. Đúng hay sai?', 'An 8-litre bucket holds more water than a 2-litre kettle. True or False?', true, 'So sánh 8 l và 2 l.', 'Compare 8 l and 2 l.', 'Đúng! 8 l > 2 l.', 'True! 8 l > 2 l.'),
          qFill('m16-q5', 'Tính: 18 l − 9 l = ... l (chỉ nhập số)', 'Calculate: 18 l − 9 l = ... l (enter the number)', '9', 'Tính 18 − 9.', 'Subtract 18 − 9.', '18 l − 9 l = 9 l.', '18 l − 9 l = 9 l.'),
        ],
      }),
      makeLesson('math-topic-3', {
        number: 17,
        titleVi: 'Thực hành và trải nghiệm với các đơn vị ki-lô-gam, lít',
        titleEn: 'Hands-on Practice with Kilograms and Litres',
        summaryVi: 'Ước lượng khối lượng, dung tích đồ vật quen thuộc trong đời sống hằng ngày.',
        summaryEn: 'Estimate mass and capacity of everyday objects.',
        lab: 'balance-scale',
        conceptSteps: [
          {
            titleVi: 'Ứng dụng thực tế',
            titleEn: 'Everyday Measurements',
            bodyVi: 'Cân trái cây, gạo bằng ki-lô-gam (kg); đong nước, sữa, dầu ăn bằng lít (l).',
            bodyEn: 'Measure fruit and rice in kg; measure water, milk, and juice in litres (l).',
          },
        ],
        vocab: [{ en: 'Weight', vi: 'Cân nặng' }, { en: 'Measure', vi: 'Đo lường' }],
        questions: [
          qMcq('m17-q1', 'Để đo lượng nước trong một bình lớn, ta dùng đơn vị nào?', 'Which unit do we use to measure water in a big bottle?', [{ labelVi: 'Lít (l)', labelEn: 'Litre (l)' }, { labelVi: 'Ki-lô-gam (kg)', labelEn: 'Kilogram (kg)' }, { labelVi: 'Xăng-ti-mét (cm)', labelEn: 'Centimetre (cm)' }], 0, 'Nước là chất lỏng.', 'Water is a liquid.', 'Ta dùng đơn vị Lít (l) để đo chất lỏng.', 'We use Litre (l) for liquids.'),
          qMcq('m17-q2', 'Cặp sách của học sinh lớp 2 thường nặng khoảng bao nhiêu?', 'About how heavy is a Grade 2 student’s schoolbag?', [{ labelVi: 'Khoảng 2 kg', labelEn: 'About 2 kg' }, { labelVi: 'Khoảng 50 kg', labelEn: 'About 50 kg' }, { labelVi: 'Khoảng 100 kg', labelEn: 'About 100 kg' }], 0, 'Em thử nhấc cặp sách của mình hằng ngày xem!', 'Think about carrying your backpack to school.', 'Cặp sách lớp 2 thường nặng khoảng 2 kg.', 'A Grade 2 schoolbag weighs about 2 kg.'),
          qFill('m17-q3', 'Rót đầy 3 ca 1 lít vào một chiếc xô. Trong xô có mấy lít nước? (nhập số)', 'Pour three full 1-litre cups into a bucket. How many litres of water are in the bucket?', '3', '1 + 1 + 1 = ?', 'Count 1 + 1 + 1.', 'Trong xô có 3 lít nước.', 'There are 3 litres of water.'),
          qMatch('m17-q4', 'Nối đồ vật với đơn vị đo phù hợp.', 'Match each item with its measurement unit.', [{ left: 'Túi gạo', right: 'kg' }, { left: 'Can dầu ăn', right: 'l' }, { left: 'Chiếc bút chì', right: 'cm' }], 'Khối lượng dùng kg, chất lỏng dùng l, độ dài dùng cm.', 'Mass uses kg, liquid uses l, length uses cm.', 'Túi gạo: kg; Can dầu ăn: l; Bút chì: cm.', 'Rice: kg; Cooking oil: l; Pencil: cm.'),
          qTF('m17-q5', 'Bình rỗng chứa 0 lít nước. Đúng hay sai?', 'An empty bottle holds 0 litres of water. True or False?', true, 'Rỗng nghĩa là không có nước bên trong.', 'Empty means nothing inside.', 'Đúng! Bình rỗng có 0 lít nước.', 'True! An empty bottle has 0 litres.'),
        ],
      }),
      makeLesson('math-topic-3', {
        number: 18,
        titleVi: 'Luyện tập chung (Khối lượng, dung tích)',
        titleEn: 'General Practice (Mass & Capacity)',
        summaryVi: 'Ôn tập tổng hợp bài toán về ki-lô-gam và lít.',
        summaryEn: 'Review calculations and word problems with kilograms and litres.',
        lab: 'litre-jug',
        conceptSteps: [
          {
            titleVi: 'Ghi nhớ đơn vị khi viết đáp số',
            titleEn: 'Always Check the Unit',
            bodyVi: 'Khi cộng trừ số đo, hãy giữ nguyên đơn vị kg hoặc l ở kết quả.',
            bodyEn: 'Keep the same unit (kg or l) in your answer.',
          },
        ],
        vocab: [{ en: 'Heavy', vi: 'Nặng' }, { en: 'Full', vi: 'Đầy' }],
        questions: [
          qFill('m18-q1', 'Tính: 9 kg + 7 kg = ... kg (nhập số)', 'Calculate: 9 kg + 7 kg = ... kg', '16', '9 + 7 = ?', 'Add 9 + 7.', '9 kg + 7 kg = 16 kg.', '9 kg + 7 kg = 16 kg.'),
          qFill('m18-q2', 'Tính: 15 l − 6 l = ... l (nhập số)', 'Calculate: 15 l − 6 l = ... l', '9', '15 − 6 = ?', 'Subtract 15 − 6.', '15 l − 6 l = 9 l.', '15 l − 6 l = 9 l.'),
          qMcq('m18-q3', 'Mẹ mua 4 kg cam và 5 kg táo. Mẹ mua tất cả bao nhiêu ki-lô-gam quả?', 'Mom buys 4 kg of oranges and 5 kg of apples. How many kg of fruit in total?', [{ labelVi: '9 kg' }, { labelVi: '10 kg' }, { labelVi: '8 kg' }, { labelVi: '1 kg' }], 0, 'Lấy 4 + 5.', 'Add 4 + 5.', '4 + 5 = 9 (kg).', '4 + 5 = 9 kg.'),
          qMcq('m18-q4', 'Thùng A có 12 l nước, thùng B có ít hơn thùng A 5 l nước. Thùng B có bao nhiêu lít nước?', 'Tank A has 12 l of water. Tank B has 5 l fewer than Tank A. How many litres are in Tank B?', [{ labelVi: '7 l' }, { labelVi: '17 l' }, { labelVi: '8 l' }, { labelVi: '6 l' }], 0, 'Ít hơn nên trừ: 12 − 5.', 'Fewer means subtract 12 − 5.', '12 − 5 = 7 (l).', '12 − 5 = 7 litres.'),
          qTF('m18-q5', '6 kg + 8 kg = 14 kg. Đúng hay sai?', '6 kg + 8 kg = 14 kg. True or False?', true, 'Tính 6 + 8.', 'Check 6 + 8.', 'Đúng! 6 + 8 = 14 kg.', 'True! 6 + 8 = 14 kg.'),
        ],
      }),
    ],
  },

  // ===================== CHỦ ĐỀ 4 =====================
  {
    id: 'math-topic-4',
    number: 4,
    titleVi: 'Phép cộng, phép trừ (có nhớ) trong phạm vi 100',
    titleEn: 'Addition and Subtraction with Regrouping within 100',
    accentColor: 'orange',
    vocab: ['Regrouping', 'Carry', 'Borrow', 'Tens', 'Ones', 'Calculate', 'Solve'],
    lessons: [
      makeLesson('math-topic-4', {
        number: 19,
        titleVi: 'Phép cộng (có nhớ) số có hai chữ số với số có một chữ số',
        titleEn: '2-Digit + 1-Digit Addition with Regrouping',
        summaryVi: 'Cộng hàng đơn vị được từ 10 trở lên thì viết đơn vị, nhớ 1 chục sang hàng chục.',
        summaryEn: 'When ones add to 10 or more, carry 1 ten to the tens column.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Ví dụ: 29 + 5',
            titleEn: 'Example: 29 + 5',
            bodyVi: '9 + 5 = 14, viết 4 nhớ 1. 2 thêm 1 bằng 3, viết 3. Vậy 29 + 5 = 34.',
            bodyEn: '9 + 5 = 14: write 4, carry 1 ten. 2 + 1 = 3. So 29 + 5 = 34.',
          },
        ],
        vocab: [{ en: 'Regrouping', vi: 'Có nhớ' }, { en: 'Carry', vi: 'Nhớ sang hàng chục' }],
        questions: [
          qFill('m19-q1', 'Tính: 28 + 6 = ?', 'Calculate: 28 + 6 = ?', '34', '8 + 6 = 14 viết 4 nhớ 1; 2 thêm 1 là 3.', '8 + 6 = 14 (write 4, carry 1); 2 + 1 = 3.', '28 + 6 = 34.', '28 + 6 = 34.'),
          qMcq('m19-q2', 'Kết quả của 47 + 8 là bao nhiêu?', 'What is 47 + 8?', [{ labelVi: '55' }, { labelVi: '45' }, { labelVi: '54' }, { labelVi: '56' }], 0, '7 + 8 = 15 viết 5 nhớ 1.', '7 + 8 = 15, carry 1 ten.', '47 + 8 = 55.', '47 + 8 = 55.'),
          qFill('m19-q3', 'Tính: 69 + 4 = ?', 'Calculate: 69 + 4 = ?', '73', '9 + 4 = 13 viết 3 nhớ 1.', '9 + 4 = 13, carry 1.', '69 + 4 = 73.', '69 + 4 = 73.'),
          qMatch('m19-q4', 'Nối phép cộng với kết quả đúng.', 'Match each addition with its answer.', [{ left: '35 + 7', right: '42' }, { left: '56 + 8', right: '64' }, { left: '74 + 9', right: '83' }], 'Đừng quên cộng thêm 1 nhớ vào hàng chục nhé!', 'Remember to add the carried 1 ten!', '35+7=42; 56+8=64; 74+9=83.', '35+7=42; 56+8=64; 74+9=83.'),
          qTF('m19-q5', 'Bạn Minh tính 38 + 5 = 33. Cách tính của Minh đúng hay sai?', 'Minh writes 38 + 5 = 33. Is Minh right or wrong?', false, 'Minh quên cộng 1 nhớ vào hàng chục rồi!', 'Check if Minh forgot to carry 1 ten.', 'Sai! 8 + 5 = 13 viết 3 nhớ 1; 3 + 1 = 4, kết quả đúng là 43.', 'False! 38 + 5 = 43.'),
        ],
      }),
      makeLesson('math-topic-4', {
        number: 20,
        titleVi: 'Phép cộng (có nhớ) số có hai chữ số với số có hai chữ số',
        titleEn: '2-Digit + 2-Digit Addition with Regrouping',
        summaryVi: 'Đặt tính thẳng cột và cộng có nhớ hai số có hai chữ số trong phạm vi 100.',
        summaryEn: 'Add two 2-digit numbers with regrouping within 100.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Ví dụ: 36 + 27',
            titleEn: 'Example: 36 + 27',
            bodyVi: '6 + 7 = 13, viết 3 nhớ 1. 3 + 2 = 5, thêm 1 bằng 6. Kết quả là 63.',
            bodyEn: '6 + 7 = 13 (write 3, carry 1). 3 + 2 + 1 = 6. Answer: 63.',
          },
        ],
        vocab: [{ en: 'Carry', vi: 'Nhớ 1' }, { en: 'Calculate', vi: 'Đặt tính rồi tính' }],
        questions: [
          qFill('m20-q1', 'Tính: 36 + 27 = ?', 'Calculate: 36 + 27 = ?', '63', '6 + 7 = 13 viết 3 nhớ 1; 3 + 2 + 1 = 6.', '6 + 7 = 13 (carry 1); 3 + 2 + 1 = 6.', '36 + 27 = 63.', '36 + 27 = 63.'),
          qMcq('m20-q2', 'Tính: 48 + 35 = ?', 'Calculate: 48 + 35 = ?', [{ labelVi: '83' }, { labelVi: '73' }, { labelVi: '82' }, { labelVi: '93' }], 0, '8 + 5 = 13 viết 3 nhớ 1.', '8 + 5 = 13, carry 1 ten.', '48 + 35 = 83.', '48 + 35 = 83.'),
          qFill('m20-q3', 'Đội Một trồng 29 cây, Đội Hai trồng 34 cây. Cả hai đội trồng bao nhiêu cây?', 'Team 1 plants 29 trees. Team 2 plants 34 trees. How many trees in all?', '63', 'Tính 29 + 34.', 'Add 29 + 34.', '29 + 34 = 63 (cây).', '29 + 34 = 63 trees.'),
          qMatch('m20-q4', 'Nối phép tính với tổng đúng.', 'Match each addition with its sum.', [{ left: '25 + 37', right: '62' }, { left: '46 + 28', right: '74' }, { left: '59 + 16', right: '75' }], 'Cộng đơn vị trước, nhớ 1 sang hàng chục.', 'Add ones first, carry 1 ten.', '25+37=62; 46+28=74; 59+16=75.', '25+37=62; 46+28=74; 59+16=75.'),
          qTF('m20-q5', '54 + 46 = 100. Đúng hay sai?', '54 + 46 = 100. True or False?', true, '4 + 6 = 10 viết 0 nhớ 1; 5 + 4 + 1 = 10.', '4 + 6 = 10 (carry 1); 5 + 4 + 1 = 10.', 'Đúng! 54 + 46 = 100.', 'True! 54 + 46 = 100.'),
        ],
      }),
      makeLesson('math-topic-4', {
        number: 21,
        titleVi: 'Luyện tập chung (Phép cộng có nhớ)',
        titleEn: 'General Practice (Addition with Regrouping)',
        summaryVi: 'Luyện đặt tính, tìm số còn thiếu và giải toán có lời văn về phép cộng có nhớ.',
        summaryEn: 'Practice regrouping addition and multi-step word problems.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Kiểm tra phép cộng có nhớ',
            titleEn: 'Double-Check Carrying',
            bodyVi: 'Luôn kiểm tra xem tổng hàng đơn vị có lớn hơn hoặc bằng 10 không để nhớ 1 chục.',
            bodyEn: 'Check if ones add up to 10 or more so you remember to carry 1 ten.',
          },
        ],
        vocab: [{ en: 'Solve', vi: 'Giải' }, { en: 'Total', vi: 'Tổng cộng' }],
        questions: [
          qFill('m21-q1', 'Tính: 67 + 25 = ?', 'Calculate: 67 + 25 = ?', '92', '7 + 5 = 12 viết 2 nhớ 1.', '7 + 5 = 12, carry 1.', '67 + 25 = 92.', '67 + 25 = 92.'),
          qMcq('m21-q2', 'Số nào cộng với 18 thì được 52?', 'What number plus 18 equals 52?', [{ labelVi: '34' }, { labelVi: '44' }, { labelVi: '32' }, { labelVi: '24' }], 0, 'Thử thay từng đáp án vào: 34 + 18 = ?', 'Try testing 34 + 18.', '34 + 18 = 52.', '34 + 18 = 52.'),
          qFill('m21-q3', 'Thư viện có 45 quyển truyện tranh và 38 quyển truyện cổ tích. Có tất cả bao nhiêu quyển truyện?', 'The library has 45 comic books and 38 fairy tale books. How many books altogether?', '83', 'Tính 45 + 38.', 'Add 45 + 38.', '45 + 38 = 83 (quyển truyện).', '45 + 38 = 83 books.'),
          qTF('m21-q4', '39 + 24 > 60. Đúng hay sai?', '39 + 24 > 60. True or False?', true, 'Tính 39 + 24 = 63.', '39 + 24 = 63.', 'Đúng! Vì 63 > 60.', 'True! 63 > 60.'),
          qFill('m21-q5', 'Tính: 19 + 46 = ?', 'Calculate: 19 + 46 = ?', '65', '9 + 6 = 15 viết 5 nhớ 1.', '9 + 6 = 15, carry 1.', '19 + 46 = 65.', '19 + 46 = 65.'),
        ],
      }),
      makeLesson('math-topic-4', {
        number: 22,
        titleVi: 'Phép trừ (có nhớ) số có hai chữ số cho số có một chữ số',
        titleEn: '2-Digit − 1-Digit Subtraction with Regrouping',
        summaryVi: 'Mượn 1 chục khi chữ số hàng đơn vị của số bị trừ bé hơn số trừ.',
        summaryEn: 'Borrow 1 ten when the ones digit is too small to subtract.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Ví dụ: 32 − 7',
            titleEn: 'Example: 32 − 7',
            bodyVi: '2 không trừ được 7, lấy 12 − 7 = 5, viết 5 nhớ 1. 3 trừ 1 bằng 2, viết 2. Vậy 32 − 7 = 25.',
            bodyEn: '2 cannot minus 7: borrow 1 ten to make 12 − 7 = 5. Tens: 3 − 1 = 2. Answer: 25.',
          },
        ],
        vocab: [{ en: 'Borrow', vi: 'Mượn (nhớ 1 chục)' }, { en: 'Tens', vi: 'Hàng chục' }],
        questions: [
          qFill('m22-q1', 'Tính: 32 − 7 = ?', 'Calculate: 32 − 7 = ?', '25', '12 − 7 = 5; 3 bớt 1 còn 2.', '12 − 7 = 5; 3 minus 1 is 2.', '32 − 7 = 25.', '32 − 7 = 25.'),
          qMcq('m22-q2', 'Kết quả của 54 − 8 là bao nhiêu?', 'What is 54 − 8?', [{ labelVi: '46' }, { labelVi: '56' }, { labelVi: '44' }, { labelVi: '45' }], 0, '14 − 8 = 6; 5 bớt 1 còn 4.', '14 − 8 = 6; 5 − 1 = 4.', '54 − 8 = 46.', '54 − 8 = 46.'),
          qFill('m22-q3', 'Tính: 70 − 6 = ?', 'Calculate: 70 − 6 = ?', '64', '10 − 6 = 4; 7 bớt 1 còn 6.', '10 − 6 = 4; 7 − 1 = 6.', '70 − 6 = 64.', '70 − 6 = 64.'),
          qMatch('m22-q4', 'Nối phép trừ với kết quả đúng.', 'Match each subtraction with its answer.', [{ left: '41 − 5', right: '36' }, { left: '63 − 9', right: '54' }, { left: '82 − 4', right: '78' }], 'Đừng quên trừ 1 chục đã mượn nhé.', 'Remember to reduce the tens digit by 1.', '41−5=36; 63−9=54; 82−4=78.', '41−5=36; 63−9=54; 82−4=78.'),
          qTF('m22-q5', '45 − 9 = 36. Đúng hay sai?', '45 − 9 = 36. True or False?', true, 'Kiểm tra ngược: 36 + 9 = 45.', 'Check: 36 + 9 = 45.', 'Đúng! 45 − 9 = 36.', 'True! 45 − 9 = 36.'),
        ],
      }),
      makeLesson('math-topic-4', {
        number: 23,
        titleVi: 'Phép trừ (có nhớ) số có hai chữ số cho số có hai chữ số',
        titleEn: '2-Digit − 2-Digit Subtraction with Regrouping',
        summaryVi: 'Đặt tính và trừ có nhớ hai số có hai chữ số trong phạm vi 100.',
        summaryEn: 'Subtract two 2-digit numbers with regrouping within 100.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Ví dụ: 52 − 28',
            titleEn: 'Example: 52 − 28',
            bodyVi: '12 − 8 = 4, viết 4 nhớ 1. 2 thêm 1 bằng 3; 5 − 3 = 2. Vậy 52 − 28 = 24.',
            bodyEn: '12 − 8 = 4 (borrow 1 ten). Tens: 5 − 1 − 2 = 2. Answer: 24.',
          },
        ],
        vocab: [{ en: 'Regrouping', vi: 'Có nhớ' }, { en: 'Difference', vi: 'Hiệu' }],
        questions: [
          qFill('m23-q1', 'Tính: 52 − 28 = ?', 'Calculate: 52 − 28 = ?', '24', '12 − 8 = 4 nhớ 1; 5 − 3 = 2.', '12 − 8 = 4 (borrow 1); 4 − 2 = 2.', '52 − 28 = 24.', '52 − 28 = 24.'),
          qMcq('m23-q2', 'Tính: 73 − 46 = ?', 'Calculate: 73 − 46 = ?', [{ labelVi: '27' }, { labelVi: '37' }, { labelVi: '26' }, { labelVi: '33' }], 0, '13 − 6 = 7 nhớ 1; 7 − 5 = 2.', '13 − 6 = 7; 6 − 4 = 2.', '73 − 46 = 27.', '73 − 46 = 27.'),
          qFill('m23-q3', 'Cửa hàng có 60 quả bóng. Đã bán 25 quả bóng. Hỏi cửa hàng còn lại mấy quả bóng?', 'A shop has 60 balls and sells 25 balls. How many balls are left?', '35', 'Tính 60 − 25.', 'Subtract 60 − 25.', '60 − 25 = 35 (quả bóng).', '60 − 25 = 35 balls.'),
          qMatch('m23-q4', 'Nối phép trừ với đáp án đúng.', 'Match each subtraction with its answer.', [{ left: '84 − 39', right: '45' }, { left: '91 − 54', right: '37' }, { left: '62 − 18', right: '44' }], 'Kiểm tra lại bằng cách cộng ngược nhé!', 'Check your answer by adding back!', '84−39=45; 91−54=37; 62−18=44.', '84−39=45; 91−54=37; 62−18=44.'),
          qTF('m23-q5', '100 − 35 = 65. Đúng hay sai?', '100 − 35 = 65. True or False?', true, 'Kiểm tra: 65 + 35 = 100.', 'Check: 65 + 35 = 100.', 'Đúng! 100 − 35 = 65.', 'True! 100 − 35 = 65.'),
        ],
      }),
      makeLesson('math-topic-4', {
        number: 24,
        titleVi: 'Luyện tập chung (Cộng trừ có nhớ phạm vi 100)',
        titleEn: 'General Practice (Regrouping within 100)',
        summaryVi: 'Ôn tập tổng hợp cộng trừ có nhớ và giải bài toán thực tế.',
        summaryEn: 'Review regrouping addition and subtraction within 100.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Mẹo kiểm tra nhanh',
            titleEn: 'Smart Check Tip',
            bodyVi: 'Sau khi trừ xong, lấy Hiệu cộng với Số trừ; nếu đúng bằng Số bị trừ là em làm chính xác!',
            bodyEn: 'After subtracting, add the difference and subtrahend to check if you get the starting number.',
          },
        ],
        vocab: [{ en: 'Check', vi: 'Kiểm tra' }, { en: 'Solve', vi: 'Giải quyết' }],
        questions: [
          qFill('m24-q1', 'Tính: 46 + 38 = ?', 'Calculate: 46 + 38 = ?', '84', '6 + 8 = 14 viết 4 nhớ 1.', '6 + 8 = 14, carry 1.', '46 + 38 = 84.', '46 + 38 = 84.'),
          qFill('m24-q2', 'Tính: 81 − 47 = ?', 'Calculate: 81 − 47 = ?', '34', '11 − 7 = 4 nhớ 1; 8 − 5 = 3.', '11 − 7 = 4; 7 − 4 = 3.', '81 − 47 = 34.', '81 − 47 = 34.'),
          qMcq('m24-q3', 'Vườn nhà bà có 42 cây cam. Số cây chanh ít hơn cây cam 16 cây. Vườn có bao nhiêu cây chanh?', 'Grandma’s garden has 42 orange trees and 16 fewer lemon trees. How many lemon trees are there?', [{ labelVi: '26 cây', labelEn: '26 trees' }, { labelVi: '36 cây', labelEn: '36 trees' }, { labelVi: '58 cây', labelEn: '58 trees' }, { labelVi: '28 cây', labelEn: '28 trees' }], 0, 'Tính 42 − 16.', 'Calculate 42 − 16.', '42 − 16 = 26 (cây chanh).', '42 − 16 = 26 lemon trees.'),
          qMcq('m24-q4', 'Tìm lỗi sai trong phép tính: 65 − 28 = 47.', 'Find the mistake in 65 − 28 = 47.', [{ labelVi: 'Quên trừ 1 chục đã mượn (đúng là 37)', labelEn: 'Forgot to borrow 1 ten (correct answer is 37)' }, { labelVi: 'Tính sai hàng đơn vị', labelEn: 'Wrong ones digit' }, { labelVi: 'Phép tính này đúng', labelEn: 'It is correct' }], 0, '15 − 8 = 7 nhớ 1, hàng chục phải là 6 − 1 − 2.', 'Check the tens place: 6 − 1 − 2 = 3.', '65 − 28 = 37, không phải 47.', '65 − 28 = 37, not 47.'),
          qTF('m24-q5', '27 + 45 = 72. Đúng hay sai?', '27 + 45 = 72. True or False?', true, '7 + 5 = 12 viết 2 nhớ 1; 2 + 4 + 1 = 7.', '7 + 5 = 12 (carry 1); 2 + 4 + 1 = 7.', 'Đúng! 27 + 45 = 72.', 'True! 27 + 45 = 72.'),
        ],
      }),
    ],
  },

  // ===================== CHỦ ĐỀ 5 =====================
  {
    id: 'math-topic-5',
    number: 5,
    titleVi: 'Làm quen với hình phẳng',
    titleEn: 'Getting to Know 2D Shapes',
    accentColor: 'sky',
    vocab: ['Point', 'Line', 'Line Segment', 'Curve', 'Straight Line', 'Quadrilateral', 'Shape', 'Draw', 'Connect'],
    lessons: [
      makeLesson('math-topic-5', {
        number: 25,
        titleVi: 'Điểm, đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng',
        titleEn: 'Points, Line Segments, Lines, Curves & Collinear Points',
        summaryVi: 'Nhận biết điểm, đoạn thẳng, đường thẳng, đường cong và kiểm tra ba điểm thẳng hàng bằng thước.',
        summaryEn: 'Recognize points, line segments, straight lines, curves, and three points on a line.',
        lab: 'shape-builder',
        conceptSteps: [
          {
            titleVi: 'Ba điểm thẳng hàng',
            titleEn: 'Three Points on a Straight Line',
            bodyVi: 'Khi ba điểm A, B, C cùng nằm trên một đường thẳng, ta nói ba điểm A, B, C thẳng hàng.',
            bodyEn: 'When points A, B, and C lie on the same straight line, they are in a straight row.',
          },
        ],
        vocab: [
          { en: 'Point', vi: 'Điểm' },
          { en: 'Line segment', vi: 'Đoạn thẳng' },
          { en: 'Straight line', vi: 'Đường thẳng' },
          { en: 'Curve', vi: 'Đường cong' },
        ],
        questions: [
          qMcq('m25-q1', 'Quan sát hình bên. Ba điểm A, B, C có thẳng hàng không?', 'Look at the picture. Are points A, B, and C on a straight line?', [{ labelVi: 'Có, ba điểm A, B, C thẳng hàng', labelEn: 'Yes, they are on a straight line' }, { labelVi: 'Không thẳng hàng', labelEn: 'No, they are not' }], 0, 'Cả ba điểm cùng nằm trên một đường thẳng.', 'Check if all three points sit on the same straight line.', 'Ba điểm A, B, C cùng nằm trên một đường thẳng nên chúng thẳng hàng.', 'A, B, and C all lie on one straight line.', { visualType: 'shapes', visualData: { mode: 'collinear' }, highlightWords: ['points', 'straight line'] }),
          qMcq('m25-q2', 'Nối hai điểm A và B bằng thước thẳng ta được gì?', 'When we connect point A and point B with a ruler, what do we get?', [{ labelVi: 'Đoạn thẳng AB', labelEn: 'Line segment AB' }, { labelVi: 'Đường cong AB', labelEn: 'Curve AB' }, { labelVi: 'Hình tròn', labelEn: 'Circle' }], 0, 'Nó thẳng và có hai đầu mút A, B.', 'It is straight with two endpoints A and B.', 'Nối hai điểm A và B ta được đoạn thẳng AB.', 'Connecting A and B makes line segment AB.'),
          qMcq('m25-q3', 'Đồ vật nào sau đây gợi hình ảnh đường cong?', 'Which object shows a curve?', [{ labelVi: 'Cầu vồng', labelEn: 'A rainbow' }, { labelVi: 'Mép thước kẻ thẳng', labelEn: 'Edge of a ruler' }, { labelVi: 'Cạnh bàn học', labelEn: 'Edge of a desk' }], 0, 'Hình nào uốn cong mềm mại không thẳng?', 'Which one bends smoothly?', 'Cầu vồng có dạng đường cong.', 'A rainbow is curved.'),
          qMatch('m25-q4', 'Nối từ tiếng Anh với nghĩa tiếng Việt.', 'Match each English geometry word with Vietnamese.', [{ left: 'Point', right: 'Điểm' }, { left: 'Line segment', right: 'Đoạn thẳng' }, { left: 'Curve', right: 'Đường cong' }], 'Nhớ lại từ vựng vừa học nhé.', 'Recall the shapes vocabulary.', 'Point = Điểm; Line segment = Đoạn thẳng; Curve = Đường cong.', 'Point = Điểm; Line segment = Đoạn thẳng; Curve = Đường cong.'),
          qTF('m25-q5', 'Ta dùng thước thẳng để kiểm tra ba điểm có thẳng hàng hay không. Đúng hay sai?', 'We can use a straight ruler to check if three points are in a straight line. True or False?', true, 'Đặt mép thước đi qua các điểm.', 'Place the ruler edge across the points.', 'Đúng! Nếu cả ba điểm chạm mép thước thẳng thì chúng thẳng hàng.', 'True! If all 3 points touch the ruler edge, they are aligned.'),
        ],
      }),
      makeLesson('math-topic-5', {
        number: 26,
        titleVi: 'Đường gấp khúc. Hình tứ giác',
        titleEn: 'Broken Lines and Quadrilaterals',
        summaryVi: 'Nhận biết đường gấp khúc, tính độ dài đường gấp khúc và nhận biết hình tứ giác (4 cạnh).',
        summaryEn: 'Identify broken lines, find their total length, and recognize 4-sided quadrilaterals.',
        lab: 'shape-builder',
        conceptSteps: [
          {
            titleVi: 'Hình tứ giác (Quadrilateral)',
            titleEn: 'Quadrilateral (4 Sides)',
            bodyVi: 'Hình tứ giác là hình có 4 cạnh và 4 đỉnh (như hình vuông, hình chữ nhật, tứ giác MNPQ).',
            bodyEn: 'A quadrilateral is a flat shape with 4 straight sides and 4 corners.',
          },
        ],
        vocab: [{ en: 'Quadrilateral', vi: 'Hình tứ giác' }, { en: 'Side', vi: 'Cạnh' }],
        questions: [
          qMcq('m26-q1', 'Quan sát hình MNPQ. Đây là hình gì?', 'Look at shape MNPQ. What shape is it?', [{ labelVi: 'Hình tứ giác', labelEn: 'Quadrilateral' }, { labelVi: 'Hình tam giác', labelEn: 'Triangle' }, { labelVi: 'Hình tròn', labelEn: 'Circle' }], 0, 'Hãy đếm số cạnh của hình MNPQ.', 'Count the straight sides of MNPQ.', 'Hình MNPQ có 4 cạnh (MN, NP, PQ, QM) nên là hình tứ giác.', 'MNPQ has 4 sides, so it is a quadrilateral.', { visualType: 'shapes', visualData: { mode: 'quadrilateral' }, highlightWords: ['shape'] }),
          qFill('m26-q2', 'Đường gấp khúc ABC có AB = 4 cm, BC = 6 cm. Độ dài đường gấp khúc ABC là mấy cm? (nhập số)', 'Broken line ABC has AB = 4 cm and BC = 6 cm. What is its total length in cm?', '10', 'Cộng độ dài các đoạn thẳng: 4 + 6.', 'Add the segment lengths: 4 + 6.', '4 + 6 = 10 (cm).', '4 + 6 = 10 cm.'),
          qFill('m26-q3', 'Một hình tứ giác có mấy cạnh?', 'How many sides does a quadrilateral have?', '4', 'Tứ nghĩa là bốn.', 'Quad means four.', 'Hình tứ giác có 4 cạnh.', 'A quadrilateral has 4 sides.'),
          qFill('m26-q4', 'Đường gấp khúc gồm 3 đoạn thẳng dài 3 cm, 5 cm và 4 cm. Tổng độ dài là mấy cm?', 'A broken line has 3 segments: 3 cm, 5 cm, and 4 cm. What is the total length in cm?', '12', 'Tính 3 + 5 + 4.', 'Add 3 + 5 + 4.', '3 + 5 + 4 = 12 (cm).', '3 + 5 + 4 = 12 cm.'),
          qTF('m26-q5', 'Hình vuông và hình chữ nhật đều là hình tứ giác. Đúng hay sai?', 'Squares and rectangles are both quadrilaterals. True or False?', true, 'Cả hai hình đều có mấy cạnh nhỉ?', 'How many sides do squares and rectangles have?', 'Đúng! Cả hình vuông và hình chữ nhật đều có 4 cạnh.', 'True! Both have 4 straight sides.'),
        ],
      }),
      makeLesson('math-topic-5', {
        number: 27,
        titleVi: 'Thực hành gấp, cắt, ghép, xếp hình. Vẽ đoạn thẳng',
        titleEn: 'Folding, Cutting, Arranging Shapes & Drawing Segments',
        summaryVi: 'Ghép các hình tam giác, tứ giác để tạo hình mới và dùng thước kẻ có vạch cm vẽ đoạn thẳng.',
        summaryEn: 'Combine shapes to build new figures and draw line segments with a ruler.',
        lab: 'shape-builder',
        conceptSteps: [
          {
            titleVi: 'Cách vẽ đoạn thẳng dài 5 cm',
            titleEn: 'Drawing a 5 cm Line Segment',
            bodyVi: 'Chấm điểm A ở vạch 0 cm, chấm điểm B ở vạch 5 cm, rồi nối A với B theo mép thước.',
            bodyEn: 'Mark point A at 0 cm, mark point B at 5 cm, then connect A to B along the ruler.',
          },
        ],
        vocab: [{ en: 'Draw', vi: 'Vẽ' }, { en: 'Connect', vi: 'Nối' }, { en: 'Triangle', vi: 'Hình tam giác' }],
        questions: [
          qMcq('m27-q1', 'Hình bên có bao nhiêu hình tam giác?', 'How many triangles are there in the picture?', [{ labelVi: '3 hình tam giác', labelEn: '3 triangles' }, { labelVi: '2 hình tam giác', labelEn: '2 triangles' }, { labelVi: '1 hình tam giác', labelEn: '1 triangle' }, { labelVi: '4 hình tam giác', labelEn: '4 triangles' }], 0, 'Đếm 2 hình tam giác nhỏ và 1 hình tam giác lớn ghép bởi cả hai!', 'Count the 2 small triangles plus the 1 big triangle!', 'Có 2 tam giác nhỏ + 1 tam giác lớn = 3 hình tam giác.', '2 small triangles + 1 large triangle = 3 triangles.', { visualType: 'shapes', visualData: { mode: 'triangles' }, highlightWords: ['triangles', 'picture'] }),
          qMcq('m27-q2', 'Để vẽ đoạn thẳng dài 6 cm, ta đặt điểm đầu ở vạch 0 cm và điểm cuối ở vạch nào?', 'To draw a 6 cm segment starting at 0 cm, where do we mark the end point?', [{ labelVi: 'Vạch 6 cm', labelEn: '6 cm mark' }, { labelVi: 'Vạch 5 cm', labelEn: '5 cm mark' }, { labelVi: 'Vạch 7 cm', labelEn: '7 cm mark' }], 0, 'Từ vạch 0 đến vạch 6 có độ dài đúng 6 cm.', 'From 0 to 6 is 6 cm.', 'Đặt điểm cuối tại vạch 6 cm.', 'Mark the end point at 6 cm.'),
          qTF('m27-q3', 'Ghép 2 hình tam giác vuông bằng nhau có thể tạo thành 1 hình tứ giác. Đúng hay sai?', 'Two equal triangles can be combined to make a quadrilateral. True or False?', true, 'Hãy tưởng tượng cắt chéo một tờ giấy hình vuông.', 'Imagine cutting a square diagonally into two triangles.', 'Đúng! Hai hình tam giác ghép lại có thể tạo thành hình vuông hoặc hình chữ nhật.', 'True! They can form a square or rectangle.'),
          qFill('m27-q4', 'Đoạn thẳng AB bắt đầu ở vạch 0 cm và kết thúc ở vạch 8 cm. AB dài mấy cm?', 'Segment AB starts at 0 cm and ends at 8 cm. How many cm long is AB?', '8', 'Đọc số đo ở vạch kết thúc.', 'Read the measurement at the end mark.', 'Đoạn thẳng AB dài 8 cm.', 'AB is 8 cm long.'),
          qMcq('m27-q5', 'Nếu gấp đôi một tờ giấy hình vuông theo đường chéo, ta được hình gì?', 'If you fold a square paper in half diagonally, what shape do you get?', [{ labelVi: 'Hình tam giác', labelEn: 'Triangle' }, { labelVi: 'Hình tròn', labelEn: 'Circle' }, { labelVi: 'Hình ngôi sao', labelEn: 'Star' }], 0, 'Hình mới có 3 cạnh và 3 góc.', 'The folded shape has 3 sides.', 'Ta được một hình tam giác.', 'You get a triangle.'),
        ],
      }),
      makeLesson('math-topic-5', {
        number: 28,
        titleVi: 'Luyện tập chung (Hình phẳng)',
        titleEn: 'General Practice (2D Shapes)',
        summaryVi: 'Ôn tập điểm, đoạn thẳng, đường gấp khúc, ba điểm thẳng hàng và hình tứ giác.',
        summaryEn: 'Review points, line segments, broken lines, and quadrilaterals.',
        lab: 'shape-builder',
        conceptSteps: [
          {
            titleVi: 'Nhận diện nhanh các hình phẳng',
            titleEn: '2D Shape Summary',
            bodyVi: 'Tam giác có 3 cạnh, Tứ giác có 4 cạnh, Đường gấp khúc gồm nhiều đoạn thẳng nối tiếp nhau.',
            bodyEn: 'Triangle = 3 sides, Quadrilateral = 4 sides, Broken line = connected segments.',
          },
        ],
        vocab: [{ en: 'Shape', vi: 'Hình dạng' }, { en: 'Triangle', vi: 'Hình tam giác' }],
        questions: [
          qFill('m28-q1', 'Tính độ dài đường gấp khúc gồm 3 đoạn thẳng dài 6 cm, 4 cm, 5 cm (nhập số).', 'Find the length of a broken line with segments 6 cm, 4 cm, and 5 cm.', '15', 'Cộng 6 + 4 + 5.', 'Add 6 + 4 + 5.', '6 + 4 + 5 = 15 (cm).', '6 + 4 + 5 = 15 cm.'),
          qMcq('m28-q2', 'Hình nào dưới đây có 4 cạnh?', 'Which shape below has 4 sides?', [{ labelVi: 'Hình tứ giác', labelEn: 'Quadrilateral' }, { labelVi: 'Hình tam giác', labelEn: 'Triangle' }, { labelVi: 'Hình tròn', labelEn: 'Circle' }], 0, 'Tứ giác nghĩa là có 4 cạnh.', 'Quad means four.', 'Hình tứ giác có 4 cạnh.', 'A quadrilateral has 4 sides.'),
          qMatch('m28-q3', 'Nối tên hình tiếng Anh với tiếng Việt.', 'Match English shape names with Vietnamese.', [{ left: 'Triangle', right: 'Hình tam giác' }, { left: 'Quadrilateral', right: 'Hình tứ giác' }, { left: 'Straight line', right: 'Đường thẳng' }], 'Ôn lại từ vựng Chủ đề 5.', 'Review Topic 5 vocabulary.', 'Triangle = Tam giác; Quadrilateral = Tứ giác; Straight line = Đường thẳng.', 'Matched correctly!'),
          qTF('m28-q4', 'Một hình tam giác có 3 đỉnh và 3 cạnh. Đúng hay sai?', 'A triangle has 3 corners and 3 sides. True or False?', true, 'Đếm các cạnh của hình tam giác.', 'Count a triangle’s sides.', 'Đúng! Hình tam giác có 3 cạnh và 3 đỉnh.', 'True! A triangle has 3 sides and 3 corners.'),
          qFill('m28-q5', 'Đường gấp khúc MNP có MN = 7 cm, NP = 8 cm. Độ dài đường gấp khúc MNP là mấy cm?', 'Broken line MNP has MN = 7 cm and NP = 8 cm. What is its length in cm?', '15', 'Tính 7 + 8.', 'Add 7 + 8.', '7 + 8 = 15 (cm).', '7 + 8 = 15 cm.'),
        ],
      }),
    ],
  },

  // ===================== CHỦ ĐỀ 6 =====================
  {
    id: 'math-topic-6',
    number: 6,
    titleVi: 'Ngày – giờ, giờ – phút, ngày – tháng',
    titleEn: 'Time, Days and Months',
    accentColor: 'amber',
    vocab: ['Time', 'Clock', 'Hour', 'Minute', 'Day', 'Week', 'Month', 'Today', 'Tomorrow', 'Yesterday'],
    lessons: [
      makeLesson('math-topic-6', {
        number: 29,
        titleVi: 'Ngày – giờ, giờ – phút',
        titleEn: 'Days – Hours, Hours – Minutes',
        summaryVi: 'Biết 1 ngày có 24 giờ, 1 giờ có 60 phút và đọc đồng hồ khi kim phút chỉ số 12, 3, 6.',
        summaryEn: 'Learn 1 day = 24 hours, 1 hour = 60 minutes, and read the clock.',
        lab: 'clock-calendar',
        conceptSteps: [
          {
            titleVi: 'Cách xem đồng hồ',
            titleEn: 'Reading the Clock',
            bodyVi: 'Kim ngắn chỉ giờ, kim dài chỉ phút. Kim dài chỉ số 12 là giờ đúng; chỉ số 3 là 15 phút; chỉ số 6 là 30 phút (giờ rưỡi).',
            bodyEn: 'Short hand = hour. Long hand = minute. At 12 = o’clock, at 3 = 15 minutes, at 6 = 30 minutes.',
          },
        ],
        vocab: [{ en: 'Clock', vi: 'Đồng hồ' }, { en: 'Hour', vi: 'Giờ' }, { en: 'Minute', vi: 'Phút' }],
        questions: [
          qMcq('m29-q1', 'Quan sát đồng hồ bên. Đồng hồ chỉ mấy giờ?', 'Look at the clock. What time does it show?', [{ labelVi: '8 giờ 30 phút (8 giờ rưỡi)', labelEn: '8:30 (half past eight)' }, { labelVi: '8 giờ đúng', labelEn: "8 o'clock" }, { labelVi: '6 giờ 40 phút', labelEn: '6:40' }, { labelVi: '9 giờ 30 phút', labelEn: '9:30' }], 0, 'Kim ngắn nằm giữa số 8 và 9, kim dài chỉ số 6.', 'The short hand is past 8, and the long hand points to 6.', 'Kim dài chỉ số 6 là 30 phút. Đồng hồ chỉ 8 giờ 30 phút.', 'The clock shows 8:30.', { visualType: 'clock', visualData: { hour: 8, minute: 30 }, highlightWords: ['clock', 'time'] }),
          qFill('m29-q2', 'Một ngày có bao nhiêu giờ? (nhập số)', 'How many hours are in one day?', '24', 'Đếm từ 1 giờ sáng đến 12 giờ đêm.', 'Count all hours from morning through night.', 'Một ngày có 24 giờ.', 'There are 24 hours in a day.'),
          qFill('m29-q3', 'Một giờ có bao nhiêu phút? (nhập số)', 'How many minutes are in one hour?', '60', 'Kim phút đi hết 1 vòng đồng hồ là 60 phút.', 'One full circle of the minute hand is 60 minutes.', '1 giờ = 60 phút.', '1 hour = 60 minutes.'),
          qMcq('m29-q4', '2 giờ chiều còn gọi là mấy giờ trong ngày?', 'What is 2 o’clock in the afternoon in 24-hour time?', [{ labelVi: '14 giờ', labelEn: '14:00' }, { labelVi: '12 giờ', labelEn: '12:00' }, { labelVi: '16 giờ', labelEn: '16:00' }], 0, 'Lấy 12 + 2.', 'Add 12 + 2.', '2 giờ chiều là 14 giờ.', '2 PM is 14:00.'),
          qTF('m29-q5', 'Khi kim ngắn chỉ số 7 và kim dài chỉ số 12 là 7 giờ đúng. Đúng hay sai?', 'When the short hand is on 7 and the long hand is on 12, it is 7 o’clock. True or False?', true, 'Kim dài ở số 12 là giờ đúng.', 'Long hand at 12 means o’clock.', 'Đúng! Đó là 7 giờ đúng.', 'True! It is 7 o’clock.'),
        ],
      }),
      makeLesson('math-topic-6', {
        number: 30,
        titleVi: 'Ngày – tháng',
        titleEn: 'Days and Months',
        summaryVi: 'Xem tờ lịch tháng, nhận biết thứ, ngày, tháng và số ngày trong tháng.',
        summaryEn: 'Read a monthly calendar and identify days of the week, dates, and months.',
        lab: 'clock-calendar',
        conceptSteps: [
          {
            titleVi: 'Một tuần lễ và các tháng',
            titleEn: 'Weeks and Months',
            bodyVi: 'Một tuần có 7 ngày (Thứ Hai đến Chủ Nhật). Một năm có 12 tháng.',
            bodyEn: 'One week has 7 days. One year has 12 months.',
          },
        ],
        vocab: [{ en: 'Day', vi: 'Ngày' }, { en: 'Week', vi: 'Tuần' }, { en: 'Month', vi: 'Tháng' }, { en: 'Today', vi: 'Hôm nay' }],
        questions: [
          qFill('m30-q1', 'Một tuần lễ có bao nhiêu ngày?', 'How many days are in a week?', '7', 'Thứ Hai, Ba, Tư, Năm, Sáu, Bảy và Chủ Nhật.', 'Monday through Sunday.', 'Một tuần lễ có 7 ngày.', 'There are 7 days in a week.'),
          qMcq('m30-q2', 'Nếu hôm nay là Thứ Tư thì ngày mai là thứ mấy?', 'If today is Wednesday, what day is tomorrow?', [{ labelVi: 'Thứ Năm', labelEn: 'Thursday' }, { labelVi: 'Thứ Ba', labelEn: 'Tuesday' }, { labelVi: 'Thứ Sáu', labelEn: 'Friday' }], 0, 'Ngày mai là ngày liền sau hôm nay.', 'Tomorrow comes right after today.', 'Sau Thứ Tư là Thứ Năm.', 'After Wednesday comes Thursday.', { highlightWords: ['today', 'tomorrow'] }),
          qMcq('m30-q3', 'Nếu hôm nay là ngày 15 thì hôm qua là ngày mấy?', 'If today is the 15th, what date was yesterday?', [{ labelVi: 'Ngày 14', labelEn: 'The 14th' }, { labelVi: 'Ngày 16', labelEn: 'The 16th' }, { labelVi: 'Ngày 13', labelEn: 'The 13th' }], 0, 'Hôm qua là ngày liền trước: 15 − 1.', 'Yesterday is one day before: 15 − 1.', 'Hôm qua là ngày 14.', 'Yesterday was the 14th.', { highlightWords: ['yesterday'] }),
          qFill('m30-q4', 'Thứ Hai tuần này là ngày 8. Hỏi Thứ Hai tuần sau là ngày mấy?', 'This Monday is the 8th. What date is next Monday?', '15', 'Cộng thêm 7 ngày: 8 + 7.', 'Add 7 days: 8 + 7.', '8 + 7 = 15. Thứ Hai tuần sau là ngày 15.', 'Next Monday is the 15th.'),
          qTF('m30-q5', 'Một năm có 12 tháng. Đúng hay sai?', 'One year has 12 months. True or False?', true, 'Từ Tháng 1 đến Tháng 12.', 'From January to December.', 'Đúng! Một năm có 12 tháng.', 'True! A year has 12 months.'),
        ],
      }),
      makeLesson('math-topic-6', {
        number: 31,
        titleVi: 'Thực hành và trải nghiệm xem đồng hồ, xem lịch',
        titleEn: 'Hands-on Practice: Clocks and Calendars',
        summaryVi: 'Sắp xếp các hoạt động trong ngày theo giờ và tra cứu sự kiện trên tờ lịch.',
        summaryEn: 'Match daily routines with clock times and read calendar dates.',
        lab: 'clock-calendar',
        conceptSteps: [
          {
            titleVi: 'Thời gian biểu hằng ngày',
            titleEn: 'Daily Schedule',
            bodyVi: 'Biết xem giờ giúp em đi học đúng giờ, học bài và nghỉ ngơi khoa học.',
            bodyEn: 'Reading the clock helps you arrive at school on time and plan your day.',
          },
        ],
        vocab: [{ en: 'Morning', vi: 'Buổi sáng' }, { en: 'Afternoon', vi: 'Buổi chiều' }, { en: 'Evening', vi: 'Buổi tối' }],
        questions: [
          qMcq('m31-q1', 'Đồng hồ bên chỉ giờ bạn Lan vào lớp buổi sáng. Đó là mấy giờ?', 'This clock shows when Lan starts morning class. What time is it?', [{ labelVi: '7 giờ 30 phút', labelEn: '7:30' }, { labelVi: '7 giờ 15 phút', labelEn: '7:15' }, { labelVi: '8 giờ đúng', labelEn: '8:00' }], 0, 'Kim ngắn qua số 7, kim dài chỉ số 6.', 'Short hand past 7, long hand on 6.', 'Đồng hồ chỉ 7 giờ 30 phút.', 'It is 7:30.', { visualType: 'clock', visualData: { hour: 7, minute: 30 } }),
          qMcq('m31-q2', 'Em thường ăn cơm tối lúc mấy giờ?', 'What time do we usually have dinner?', [{ labelVi: '19 giờ (7 giờ tối)', labelEn: '7:00 PM' }, { labelVi: '12 giờ trưa', labelEn: '12:00 PM' }, { labelVi: '7 giờ sáng', labelEn: '7:00 AM' }], 0, 'Buổi tối bắt đầu từ khoảng 18–19 giờ.', 'Dinner is in the evening.', 'Gia đình thường ăn tối lúc 19 giờ (7 giờ tối).', 'Dinner is usually around 7:00 PM.'),
          qOrder('m31-q3', 'Sắp xếp các hoạt động trong ngày theo thứ tự thời gian.', 'Put daily activities in time order.', ['Đi ngủ (21:00)', 'Đi học (7:30)', 'Ăn trưa (11:30)', 'Thức dậy (6:30)'], ['Thức dậy (6:30)', 'Đi học (7:30)', 'Ăn trưa (11:30)', 'Đi ngủ (21:00)'], 'Bắt đầu từ sáng sớm đến buổi tối.', 'Start from early morning to bedtime.', 'Thứ tự đúng: Thức dậy → Đi học → Ăn trưa → Đi ngủ.', 'Wake up → School → Lunch → Bedtime.'),
          qFill('m31-q4', 'Em bắt đầu học bài lúc 19 giờ và học xong lúc 20 giờ. Em đã học trong mấy giờ?', 'You start studying at 19:00 and finish at 20:00. How many hours did you study?', '1', '20 − 19 = ?', 'Calculate 20 − 19.', '20 − 19 = 1 giờ.', '1 hour.'),
          qTF('m31-q5', 'Ngày 20 tháng 11 là Ngày Nhà giáo Việt Nam. Đúng hay sai?', 'November 20th is Vietnamese Teachers’ Day. True or False?', true, 'Ngày lễ tri ân thầy cô giáo ở Việt Nam.', 'The special day to thank teachers in Vietnam.', 'Đúng! 20/11 là Ngày Nhà giáo Việt Nam.', 'True! November 20th is Teachers’ Day in Vietnam.'),
        ],
      }),
      makeLesson('math-topic-6', {
        number: 32,
        titleVi: 'Luyện tập chung (Thời gian và Lịch)',
        titleEn: 'General Practice (Time & Calendar)',
        summaryVi: 'Ôn tập xem giờ, quy đổi giờ buổi chiều/tối và xem lịch tháng.',
        summaryEn: 'Review reading clocks, 24-hour times, and calendar skills.',
        lab: 'clock-calendar',
        conceptSteps: [
          {
            titleVi: 'Đổi giờ buổi chiều – tối',
            titleEn: 'Afternoon & Evening Hours',
            bodyVi: 'Muốn đổi giờ chiều/tối sang hệ 24 giờ, ta cộng thêm 12 (ví dụ: 5 giờ chiều = 17 giờ).',
            bodyEn: 'Add 12 to afternoon/evening hours (e.g., 5 PM = 17:00).',
          },
        ],
        vocab: [{ en: 'Yesterday', vi: 'Hôm qua' }, { en: 'Tomorrow', vi: 'Ngày mai' }],
        questions: [
          qMcq('m32-q1', 'Đồng hồ chỉ mấy giờ?', 'What time does the clock show?', [{ labelVi: '9 giờ 15 phút', labelEn: '9:15' }, { labelVi: '9 giờ 30 phút', labelEn: '9:30' }, { labelVi: '3 giờ 45 phút', labelEn: '3:45' }], 0, 'Kim dài chỉ số 3 là 15 phút.', 'Long hand at 3 means 15 minutes.', 'Đồng hồ chỉ 9 giờ 15 phút.', 'The clock shows 9:15.', { visualType: 'clock', visualData: { hour: 9, minute: 15 } }),
          qFill('m32-q2', '4 giờ chiều còn gọi là mấy giờ? (nhập số)', 'What is 4 PM in 24-hour time?', '16', 'Lấy 12 + 4.', 'Add 12 + 4.', '12 + 4 = 16 giờ.', '16:00.'),
          qMatch('m32-q3', 'Nối từ tiếng Anh với nghĩa tiếng Việt.', 'Match English time words with Vietnamese.', [{ left: 'Today', right: 'Hôm nay' }, { left: 'Tomorrow', right: 'Ngày mai' }, { left: 'Yesterday', right: 'Hôm qua' }], 'Ôn từ vựng về ngày.', 'Review days vocabulary.', 'Today = Hôm nay; Tomorrow = Ngày mai; Yesterday = Hôm qua.', 'Matched accurately!'),
          qFill('m32-q4', 'Ngày 10 là Thứ Sáu. Hỏi ngày 12 là thứ mấy? (ghi: Chủ Nhật)', 'If the 10th is Friday, what day is the 12th?', 'Chủ Nhật', 'Ngày 11 là Thứ Bảy, ngày 12 là...', '11th is Saturday, so 12th is Sunday.', 'Ngày 12 là Chủ Nhật.', 'The 12th is Sunday (Chủ Nhật).', { acceptableAnswers: ['chủ nhật', 'chu nhat', 'sunday'] }),
          qTF('m32-q5', '8 giờ tối là 20 giờ. Đúng hay sai?', '8 PM is 20:00. True or False?', true, 'Tính 12 + 8.', 'Check 12 + 8.', 'Đúng! 12 + 8 = 20 giờ.', 'True! 12 + 8 = 20:00.'),
        ],
      }),
    ],
  },

  // ===================== CHỦ ĐỀ 7 =====================
  {
    id: 'math-topic-7',
    number: 7,
    titleVi: 'Ôn tập Học kì I',
    titleEn: 'Semester 1 Review',
    accentColor: 'emerald',
    vocab: ['Review', 'Calculate', 'Measure', 'Shape', 'Clock', 'Solve'],
    lessons: [
      makeLesson('math-topic-7', {
        number: 33,
        titleVi: 'Ôn tập phép cộng, phép trừ trong phạm vi 20, 100',
        titleEn: 'Review Addition & Subtraction within 20 and 100',
        summaryVi: 'Tổng hợp kỹ năng tính nhẩm qua 10 và đặt tính cộng trừ có nhớ trong phạm vi 100.',
        summaryEn: 'Review mental math within 20 and regrouping calculations within 100.',
        lab: 'regrouping-board',
        conceptSteps: [
          {
            titleVi: 'Tổng ôn tính toán HK1',
            titleEn: 'Calculation Mastery',
            bodyVi: 'Luôn kiểm tra kỹ dấu (+ hay −) và nhớ/mượn 1 chục khi cần.',
            bodyEn: 'Always check the sign (+ or −) and regroup carefully.',
          },
        ],
        vocab: [{ en: 'Review', vi: 'Ôn tập' }, { en: 'Sum', vi: 'Tổng' }, { en: 'Difference', vi: 'Hiệu' }],
        questions: [
          qFill('m33-q1', 'Tính: 8 + 7 = ?', 'Calculate: 8 + 7 = ?', '15', '8 + 2 = 10, thêm 5.', '8 + 2 = 10, plus 5.', '8 + 7 = 15.', '8 + 7 = 15.'),
          qFill('m33-q2', 'Tính: 16 − 9 = ?', 'Calculate: 16 − 9 = ?', '7', '16 − 6 = 10, trừ tiếp 3.', '16 − 6 = 10, minus 3.', '16 − 9 = 7.', '16 − 9 = 7.'),
          qFill('m33-q3', 'Tính: 47 + 36 = ?', 'Calculate: 47 + 36 = ?', '83', '7 + 6 = 13 viết 3 nhớ 1; 4 + 3 + 1 = 8.', '7 + 6 = 13 (carry 1); 4 + 3 + 1 = 8.', '47 + 36 = 83.', '47 + 36 = 83.'),
          qFill('m33-q4', 'Tính: 92 − 48 = ?', 'Calculate: 92 − 48 = ?', '44', '12 − 8 = 4 nhớ 1; 9 − 5 = 4.', '12 − 8 = 4 (borrow 1); 8 − 4 = 4.', '92 − 48 = 44.', '92 − 48 = 44.'),
          qMcq('m33-q5', 'Lớp 2A có 35 học sinh, trong đó có 18 bạn nữ. Hỏi lớp 2A có bao nhiêu bạn nam?', 'Class 2A has 35 students. 18 are girls. How many boys are in Class 2A?', [{ labelVi: '17 bạn nam', labelEn: '17 boys' }, { labelVi: '18 bạn nam', labelEn: '18 boys' }, { labelVi: '27 bạn nam', labelEn: '27 boys' }], 0, 'Tính 35 − 18.', 'Subtract 35 − 18.', '35 − 18 = 17 (bạn nam).', '35 − 18 = 17 boys.'),
        ],
      }),
      makeLesson('math-topic-7', {
        number: 34,
        titleVi: 'Ôn tập hình phẳng',
        titleEn: 'Review 2D Shapes',
        summaryVi: 'Ôn tập điểm, đoạn thẳng, ba điểm thẳng hàng, đường gấp khúc và hình tứ giác.',
        summaryEn: 'Review points, line segments, broken lines, triangles, and quadrilaterals.',
        lab: 'shape-builder',
        conceptSteps: [
          {
            titleVi: 'Tổng ôn hình học HK1',
            titleEn: 'Geometry Check',
            bodyVi: 'Đếm cẩn thận cả hình đơn lẻ và hình ghép khi tìm số hình tam giác, tứ giác.',
            bodyEn: 'Count both single shapes and combined shapes carefully.',
          },
        ],
        vocab: [{ en: 'Triangle', vi: 'Tam giác' }, { en: 'Quadrilateral', vi: 'Tứ giác' }],
        questions: [
          qMcq('m34-q1', 'Hình bên có bao nhiêu hình tam giác?', 'How many triangles are in this picture?', [{ labelVi: '3' }, { labelVi: '2' }, { labelVi: '4' }], 0, 'Đếm 2 hình nhỏ và 1 hình lớn.', 'Count 2 small + 1 large triangle.', 'Có tất cả 3 hình tam giác.', 'There are 3 triangles.', { visualType: 'shapes', visualData: { mode: 'triangles' } }),
          qFill('m34-q2', 'Đường gấp khúc có 3 đoạn dài 5 cm, 5 cm và 6 cm. Tổng độ dài là mấy cm?', 'A broken line has 3 segments of 5 cm, 5 cm, and 6 cm. What is its total length?', '16', 'Tính 5 + 5 + 6.', 'Add 5 + 5 + 6.', '5 + 5 + 6 = 16 (cm).', '5 + 5 + 6 = 16 cm.'),
          qMcq('m34-q3', 'Hình MNPQ bên có tên là gì?', 'What is the name of shape MNPQ?', [{ labelVi: 'Hình tứ giác', labelEn: 'Quadrilateral' }, { labelVi: 'Hình tam giác', labelEn: 'Triangle' }, { labelVi: 'Đường cong', labelEn: 'Curve' }], 0, 'Hình có 4 cạnh.', 'It has 4 sides.', 'MNPQ là hình tứ giác.', 'MNPQ is a quadrilateral.', { visualType: 'shapes', visualData: { mode: 'quadrilateral' } }),
          qTF('m34-q4', 'Ba điểm A, B, C cùng nằm trên một đường thẳng gọi là ba điểm thẳng hàng.', 'Three points on the same straight line are collinear (in a straight row).', true, 'Đúng định nghĩa đã học ở Bài 25.', 'Recall Lesson 25.', 'Đúng!', 'True!'),
          qFill('m34-q5', 'Một hình tứ giác có mấy đỉnh?', 'How many corners does a quadrilateral have?', '4', 'Số đỉnh bằng số cạnh.', 'Corners equal sides.', 'Hình tứ giác có 4 đỉnh.', 'A quadrilateral has 4 corners.'),
        ],
      }),
      makeLesson('math-topic-7', {
        number: 35,
        titleVi: 'Ôn tập đo lường',
        titleEn: 'Review Measurement',
        summaryVi: 'Ôn tập tổng hợp ki-lô-gam (kg), lít (l), xem đồng hồ và xem lịch.',
        summaryEn: 'Review kilograms, litres, clocks, and calendars.',
        lab: 'balance-scale',
        conceptSteps: [
          {
            titleVi: 'Các đơn vị đo đã học',
            titleEn: 'Units We Learned',
            bodyVi: 'Độ dài: cm; Khối lượng: kg; Dung tích: l; Thời gian: giờ, phút, ngày, tháng.',
            bodyEn: 'Length: cm; Mass: kg; Capacity: l; Time: hour, minute, day, month.',
          },
        ],
        vocab: [{ en: 'Kilogram', vi: 'Ki-lô-gam' }, { en: 'Litre', vi: 'Lít' }, { en: 'Clock', vi: 'Đồng hồ' }],
        questions: [
          qFill('m35-q1', 'Tính: 18 kg + 15 kg = ... kg (nhập số)', 'Calculate: 18 kg + 15 kg = ... kg', '33', '8 + 5 = 13 viết 3 nhớ 1.', '8 + 5 = 13, carry 1.', '18 kg + 15 kg = 33 kg.', '33 kg.'),
          qFill('m35-q2', 'Tính: 30 l − 12 l = ... l (nhập số)', 'Calculate: 30 l − 12 l = ... l', '18', '10 − 2 = 8 nhớ 1; 3 − 2 = 1.', '30 − 12 = 18.', '30 l − 12 l = 18 l.', '18 l.'),
          qMcq('m35-q3', 'Quan sát đồng hồ. Mấy giờ rồi?', 'Look at the clock. What time is it?', [{ labelVi: '10 giờ đúng', labelEn: "10 o'clock" }, { labelVi: '12 giờ 10 phút', labelEn: '12:10' }, { labelVi: '10 giờ 30 phút', labelEn: '10:30' }], 0, 'Kim ngắn chỉ 10, kim dài chỉ 12.', 'Short hand on 10, long hand on 12.', 'Đồng hồ chỉ 10 giờ đúng.', "It is 10 o'clock.", { visualType: 'clock', visualData: { hour: 10, minute: 0 } }),
          qMcq('m35-q4', 'Cân thăng bằng bên cho biết quả bí nặng bao nhiêu?', 'How much does the squash weigh on the balanced scale?', [{ labelVi: '5 kg' }, { labelVi: '3 kg' }, { labelVi: '4 kg' }], 0, 'Xem số trên quả cân bên phải.', 'Read the weight on the right pan.', 'Quả bí nặng 5 kg.', 'It weighs 5 kg.', { visualType: 'scale', visualData: { left: 'Quả bí', kg: 5 } }),
          qTF('m35-q5', '1 giờ bằng 60 phút. Đúng hay sai?', '1 hour equals 60 minutes. True or False?', true, 'Nhớ lại Bài 29.', 'Recall Lesson 29.', 'Đúng! 1 giờ = 60 phút.', 'True! 1 hour = 60 minutes.'),
        ],
      }),
      makeLesson('math-topic-7', {
        number: 36,
        titleVi: 'Ôn tập chung — Kiểm tra tổng hợp Học kì I',
        titleEn: 'Semester 1 Comprehensive Assessment',
        summaryVi: 'Bài kiểm tra tổng hợp toàn bộ 6 mạch kiến thức Toán 2 Tập 1.',
        summaryEn: 'Complete interactive review test covering all Grade 2 Semester 1 Math topics.',
        lab: 'clock-calendar',
        conceptSteps: [
          {
            titleVi: 'Sẵn sàng chinh phục Học kì I!',
            titleEn: 'Ready for the Semester 1 Challenge!',
            bodyVi: 'Hoàn thành 6 câu hỏi tổng hợp để nhận Huy hiệu Ngôi sao Toán học!',
            bodyEn: 'Finish all 6 review questions to earn extra stars!',
          },
        ],
        vocab: [{ en: 'Champion', vi: 'Nhà vô địch' }, { en: 'Well done', vi: 'Làm tốt lắm' }],
        questions: [
          qMcq('m36-q1', 'Số liền trước của 100 là số nào?', 'What is the number before 100?', [{ labelVi: '99' }, { labelVi: '98' }, { labelVi: '90' }, { labelVi: '101' }], 0, '100 − 1 = ?', 'Subtract 1 from 100.', 'Số liền trước của 100 là 99.', '99 is right before 100.'),
          qFill('m36-q2', 'Tính: 38 + 47 = ?', 'Calculate: 38 + 47 = ?', '85', '8 + 7 = 15 viết 5 nhớ 1.', '8 + 7 = 15, carry 1.', '38 + 47 = 85.', '38 + 47 = 85.'),
          qFill('m36-q3', 'Tính: 74 − 29 = ?', 'Calculate: 74 − 29 = ?', '45', '14 − 9 = 5 nhớ 1; 7 − 3 = 4.', '14 − 9 = 5; 6 − 2 = 4.', '74 − 29 = 45.', '74 − 29 = 45.'),
          qMcq('m36-q4', 'Lan có 24 nhãn vở, Mai có nhiều hơn Lan 9 nhãn vở. Mai có bao nhiêu nhãn vở?', 'Lan has 24 stickers. Mai has 9 more stickers than Lan. How many stickers does Mai have?', [{ labelVi: '33 nhãn vở', labelEn: '33 stickers' }, { labelVi: '15 nhãn vở', labelEn: '15 stickers' }, { labelVi: '32 nhãn vở', labelEn: '32 stickers' }], 0, 'Tính 24 + 9.', 'Add 24 + 9.', '24 + 9 = 33 (nhãn vở).', '24 + 9 = 33 stickers.'),
          qMcq('m36-q5', 'Đồng hồ chỉ mấy giờ?', 'What time does the clock show?', [{ labelVi: '3 giờ 30 phút', labelEn: '3:30' }, { labelVi: '3 giờ đúng', labelEn: '3:00' }, { labelVi: '6 giờ 15 phút', labelEn: '6:15' }], 0, 'Kim ngắn qua số 3, kim dài chỉ số 6.', 'Short hand past 3, long hand at 6.', 'Đồng hồ chỉ 3 giờ 30 phút.', 'The clock shows 3:30.', { visualType: 'clock', visualData: { hour: 3, minute: 30 } }),
          qFill('m36-q6', 'Can lớn có 20 l nước mắm, rót sang can nhỏ 7 l. Can lớn còn lại mấy lít?', 'A large jug has 20 l of sauce. 7 l are poured out. How many litres are left?', '13', 'Tính 20 − 7.', 'Subtract 20 − 7.', '20 − 7 = 13 (l).', '20 − 7 = 13 litres.'),
        ],
      }),
    ],
  },
];

export const ALL_MATH_LESSONS: MathLesson[] = MATH_TOPICS.flatMap((t) => t.lessons);

/**
 * Dynamic Bilingual Question Generator for the Practice Room & Games.
 * Guarantees EVERY generated question includes both Vietnamese and English versions!
 */
export function generateDynamicBilingualMathQuestion(mode: 'within20' | 'within100' | 'measure' | 'mixed'): BilingualQuestion {
  const id = `dyn_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
  const pick = mode === 'mixed'
    ? (['within20', 'within100', 'measure'] as const)[Math.floor(Math.random() * 3)]
    : mode;

  if (pick === 'within20') {
    const isAdd = Math.random() > 0.45;
    if (isAdd) {
      const a = 6 + Math.floor(Math.random() * 4); // 6..9
      const b = 11 - a + Math.floor(Math.random() * 5); // crosses 10, sum <= 18
      const ans = a + b;
      const opts = Array.from(new Set([ans, ans + 1, ans - 1, ans + 2]))
        .slice(0, 4)
        .sort(() => Math.random() - 0.5);
      return qMcq(
        id,
        `Tính nhẩm: ${a} + ${b} = ?`,
        `Calculate mentally: ${a} + ${b} = ?`,
        opts.map((n) => ({ labelVi: String(n) })),
        opts.indexOf(ans),
        `Gộp ${a} với ${10 - a} cho đủ 10, rồi cộng phần còn lại.`,
        `Make 10 with ${a} + ${10 - a}, then add the rest.`,
        `${a} + ${b} = ${ans}.`,
        `${a} + ${b} = ${ans}.`,
        { highlightWords: ['Calculate'] }
      );
    } else {
      const b = 5 + Math.floor(Math.random() * 5); // 5..9
      const ans = 3 + Math.floor(Math.random() * 7); // 3..9
      const a = b + ans; // 11..18
      return qFill(
        id,
        `Tính nhanh phép trừ: ${a} − ${b} = ?`,
        `Calculate the subtraction: ${a} − ${b} = ?`,
        String(ans),
        `Trừ về 10 trước rồi trừ tiếp nhé!`,
        `Subtract down to 10 first, then subtract the rest.`,
        `${a} − ${b} = ${ans}.`,
        `${a} − ${b} = ${ans}.`,
        { highlightWords: ['subtraction'] }
      );
    }
  }

  if (pick === 'measure') {
    const useKg = Math.random() > 0.5;
    const unit = useKg ? 'kg' : 'l';
    const unitNameVi = useKg ? 'ki-lô-gam' : 'lít';
    const unitNameEn = useKg ? 'kilograms' : 'litres';
    const a = 8 + Math.floor(Math.random() * 15);
    const b = 5 + Math.floor(Math.random() * 12);
    const ans = a + b;
    const opts = Array.from(new Set([ans, ans + 2, ans - 1, ans + 10]))
      .slice(0, 4)
      .sort(() => Math.random() - 0.5);
    return qMcq(
      id,
      `Tính tổng số đo (${unitNameVi}): ${a} ${unit} + ${b} ${unit} = ?`,
      `Find the total (${unitNameEn}): ${a} ${unit} + ${b} ${unit} = ?`,
      opts.map((n) => ({ labelVi: `${n} ${unit}` })),
      opts.indexOf(ans),
      `Cộng ${a} và ${b}, giữ nguyên đơn vị ${unit}.`,
      `Add ${a} and ${b}, and keep the unit ${unit}.`,
      `${a} ${unit} + ${b} ${unit} = ${ans} ${unit}.`,
      `${a} ${unit} + ${b} ${unit} = ${ans} ${unit}.`,
      { highlightWords: ['total', unitNameEn] }
    );
  }

  // within100 with regrouping
  const isAdd = Math.random() > 0.5;
  if (isAdd) {
    const tens1 = 2 + Math.floor(Math.random() * 4); // 2..5
    const ones1 = 5 + Math.floor(Math.random() * 5); // 5..9
    const tens2 = 1 + Math.floor(Math.random() * 3); // 1..3
    const ones2 = 11 - ones1 + Math.floor(Math.random() * (ones1 - 2)); // crosses 10
    const a = tens1 * 10 + ones1;
    const b = tens2 * 10 + Math.min(9, ones2);
    const ans = a + b;
    const opts = Array.from(new Set([ans, ans - 10, ans + 1, ans - 1]))
      .slice(0, 4)
      .sort(() => Math.random() - 0.5);
    return qMcq(
      id,
      `Đặt tính rồi tính: ${a} + ${b} = ?`,
      `Calculate: ${a} + ${b} = ?`,
      opts.map((n) => ({ labelVi: String(n) })),
      opts.indexOf(ans),
      `Cộng hàng đơn vị rồi nhớ 1 chục sang hàng chục.`,
      `Add the ones first, then carry 1 ten to the tens place.`,
      `${a} + ${b} = ${ans}.`,
      `${a} + ${b} = ${ans}.`,
      { highlightWords: ['Calculate'] }
    );
  } else {
    const tens1 = 5 + Math.floor(Math.random() * 4); // 5..8
    const ones1 = 1 + Math.floor(Math.random() * 4); // 1..4
    const tens2 = 1 + Math.floor(Math.random() * 3); // 1..3
    const ones2 = 6 + Math.floor(Math.random() * 4); // 6..9
    const a = tens1 * 10 + ones1;
    const b = tens2 * 10 + ones2;
    const ans = a - b;
    return qFill(
      id,
      `Tính phép trừ có nhớ: ${a} − ${b} = ?`,
      `Subtract with regrouping: ${a} − ${b} = ?`,
      String(ans),
      `Lấy ${10 + ones1} − ${ones2} ở hàng đơn vị, nhớ trả 1 vào hàng chục.`,
      `Borrow 1 ten: ${10 + ones1} − ${ones2}, then subtract the tens.`,
      `${a} − ${b} = ${ans}.`,
      `${a} − ${b} = ${ans}.`,
      { highlightWords: ['Subtract', 'regrouping'] }
    );
  }
}
