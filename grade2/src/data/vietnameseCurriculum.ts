import { BilingualQuestion, VietnameseLesson, VietnameseTopic } from '../types';

/**
 * Sách giáo khoa Tiếng Việt 2 – Tập một – Bộ Kết nối tri thức với cuộc sống (GDPT 2018)
 * 4 Chủ đề lớn (18 tuần học), đầy đủ 5 hoạt động đặc trưng:
 * 1. Đọc (Reading) — giữ nguyên văn bản Tiếng Việt, câu hỏi song ngữ
 * 2. Viết (Writing) — chữ hoa, nghe-viết, luyện viết ô ly, chính tả
 * 3. Luyện tập (Practice) — từ chỉ sự vật, hoạt động, đặc điểm, đặt câu, dấu câu
 * 4. Nói và Nghe (Speaking & Listening) — kèm ghi âm giọng nói
 * 5. Đọc mở rộng (Extensive Reading) — ghi rõ nội dung mở rộng
 */

function vMcq(
  id: string,
  questionVi: string,
  questionEn: string,
  options: { labelVi: string; labelEn?: string }[],
  correctIndex: number,
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string,
  highlightWords?: string[]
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
    highlightWords,
  };
}

function vFill(
  id: string,
  questionVi: string,
  questionEn: string,
  correctAnswerText: string,
  hintVi: string,
  hintEn: string,
  explanationVi: string,
  explanationEn: string,
  acceptableAnswers?: string[]
): BilingualQuestion {
  return {
    id,
    kind: 'fill',
    instructionVi: 'Điền âm, vần hoặc từ thích hợp.',
    instructionEn: 'Fill in the missing sound or word.',
    questionVi,
    questionEn,
    correctAnswerText,
    acceptableAnswers,
    hintVi,
    hintEn,
    explanationVi,
    explanationEn,
  };
}

function vOrder(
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
    instructionVi: 'Sắp xếp các từ thành câu hoàn chỉnh.',
    instructionEn: 'Put the words in order to make a sentence.',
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

export const VIETNAMESE_TOPICS: VietnameseTopic[] = [
  // ===================== CHỦ ĐỀ 1 =====================
  {
    id: 'vi-topic-1',
    number: 1,
    weeksLabel: 'Tuần 1 – 4',
    titleVi: 'Em lớn lên từng ngày',
    titleEn: 'Growing Every Day',
    accentColor: 'orange',
    lessons: [
      {
        id: 'vi-1',
        week: 1,
        topicId: 'vi-topic-1',
        titleVi: 'Tôi là học sinh lớp 2',
        titleEn: 'I Am a Grade 2 Student',
        readingTitle: 'Tôi là học sinh lớp 2 (Lược trích theo SGK Tiếng Việt 2 – Tập 1)',
        readingSourceNote: 'Chủ điểm: Em lớn lên từng ngày · Tuần 1',
        readingSentences: [
          'Ngày khai trường đã đến. Sáng sớm, mẹ mới gọi một câu mà tôi đã vùng dậy, khác hẳn mọi ngày.',
          'Loáng một cái, tôi đã chuẩn bị xong mọi thứ. Bố ngạc nhiên nhìn tôi, còn mẹ cười tủm tỉm.',
          'Tôi rối rít: "Con muốn đến sớm nhất lớp." Tôi háo hức tưởng tượng ra cảnh mình đến đầu tiên, cất tiếng chào thật to những bạn đến sau.',
          'Nhưng vừa đến cổng trường, tôi đã thấy mấy bạn cùng lớp đang ríu rít nói cười ở trong sân.',
          'Thì ra, không chỉ mình tôi muốn đến sớm nhất. Tôi thấy mình lớn bổng lên. Tôi đã là học sinh lớp 2 rồi cơ mà!',
        ],
        readingQuestions: [
          vMcq(
            'v1-r1',
            'Vì sao bạn nhỏ vùng dậy thật sớm trong ngày khai trường?',
            'Why did the student wake up so early on the first day of school?',
            [
              { labelVi: 'Vì bạn muốn đến sớm nhất lớp', labelEn: 'To arrive at class first' },
              { labelVi: 'Vì bạn quên mang sách vở', labelEn: 'Forgot school books' },
              { labelVi: 'Vì trời mưa rất to', labelEn: 'Because it was raining' },
            ],
            0,
            'Đọc lại câu thứ 3 trong bài đọc nhé.',
            'Read sentence 3 in the passage again.',
            'Bạn nhỏ nói: "Con muốn đến sớm nhất lớp."',
            'The student wanted to be the first one in class.',
            ['early', 'first day of school']
          ),
          vMcq(
            'v1-r2',
            'Khi đến cổng trường, bạn nhỏ nhìn thấy điều gì?',
            'What did the student see at the school gate?',
            [
              { labelVi: 'Mấy bạn cùng lớp đang ríu rít nói cười trong sân', labelEn: 'Classmates chatting happily in the yard' },
              { labelVi: 'Sân trường vắng tanh không có ai', labelEn: 'An empty school yard' },
              { labelVi: 'Thầy hiệu trưởng đang đánh trống', labelEn: 'The principal beating the drum' },
            ],
            0,
            'Đọc lại câu thứ 4 của bài.',
            'Look closely at sentence 4.',
            'Mấy bạn cùng lớp đã đến sớm và đang ríu rít nói cười ở trong sân.',
            'Several classmates were already chatting in the schoolyard.',
            ['see', 'school gate']
          ),
        ],
        writing: {
          capitalLetter: 'A',
          capitalGuideVi: 'Chữ hoa A cỡ vừa cao 5 ô ly, gồm 3 nét: nét móc ngược trái, nét móc ngược phải và nét lượn ngang.',
          capitalGuideEn: 'Capital letter A is 5 grid units tall with 3 smooth strokes.',
          dictationPromptVi: 'Nghe và viết câu ứng dụng: "Ánh nắng tràn ngập sân trường."',
          dictationPromptEn: 'Listen and write the Vietnamese sentence neatly.',
          dictationTextVi: 'Ánh nắng tràn ngập sân trường.',
          writingTaskVi: 'Viết 2–3 câu giới thiệu về bản thân em (tên, lớp, sở thích).',
          writingTaskEn: 'Write 2–3 sentences to introduce yourself.',
          spellingQuestion: vFill(
            'v1-w1',
            'Điền chữ "c" hoặc "k" vào chỗ trống: "...ổng trường"',
            'Fill in "c" or "k": "...ổng trường" (school gate)',
            'c',
            'Trước âm "ô", ta dùng chữ "c".',
            'Before "ô", Vietnamese spelling uses "c".',
            'Viết đúng là "cổng trường" (chữ k chỉ đứng trước i, e, ê).',
            'The correct spelling is "cổng trường".',
            ['c', 'C']
          ),
        },
        practiceQuestions: [
          vMcq(
            'v1-p1',
            'Từ nào dưới đây là từ chỉ người?',
            'Which word below names a person?',
            [
              { labelVi: 'học sinh', labelEn: 'student' },
              { labelVi: 'cổng trường', labelEn: 'school gate' },
              { labelVi: 'vùng dậy', labelEn: 'jump up' },
            ],
            0,
            'Học sinh chỉ người, cổng trường chỉ vật, vùng dậy chỉ hoạt động.',
            'Look for the word that refers to a person.',
            '"học sinh" là từ ngữ chỉ người.',
            '"học sinh" (student) is a person word.',
            ['person']
          ),
          vOrder(
            'v1-p2',
            'Sắp xếp các từ sau thành câu giới thiệu đúng.',
            'Arrange the words to make a correct introduction sentence.',
            ['lớp 2.', 'học sinh', 'là', 'Em'],
            ['Em', 'là', 'học sinh', 'lớp 2.'],
            'Bắt đầu bằng chữ viết hoa "Em".',
            'Start with the capitalized word "Em".',
            'Câu đúng là: "Em là học sinh lớp 2."',
            'The correct sentence is: "Em là học sinh lớp 2."'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Ngày đầu năm học mới, các bạn học sinh lớp 2 gặp lại nhau ở sân trường.',
          sceneDescriptionEn: 'Grade 2 students meet again in the schoolyard on the first day.',
          promptVi: 'Em hãy nói 2–3 câu giới thiệu về bản thân mình và kể cảm xúc ngày khai trường.',
          promptEn: 'Introduce yourself in 2–3 sentences and share how you felt on the first day of school.',
          guidingQuestions: [
            { vi: 'Em tên là gì? Em học lớp nào?', en: 'What is your name? What class are you in?' },
            { vi: 'Ngày đầu đi học lớp 2, em cảm thấy thế nào?', en: 'How did you feel on your first day of Grade 2?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Thơ mở rộng: Em vào lớp Hai',
          genreVi: 'Nội dung đọc mở rộng · Thơ thiếu nhi',
          excerptVi: 'Nắng sớm hong sân trường / Cặp mới thơm mùi giấy / Em bước vào lớp Hai / Bao điều hay đang đợi.',
          questionVi: 'Trong bài thơ mở rộng, bạn nhỏ cảm thấy điều gì đang đợi mình ở lớp Hai?',
          questionEn: 'In the extended poem, what is waiting for the student in Grade 2?',
        },
      },
      {
        id: 'vi-2',
        week: 1,
        topicId: 'vi-topic-1',
        titleVi: 'Ngày hôm qua đâu rồi?',
        titleEn: 'Where Did Yesterday Go?',
        readingTitle: 'Ngày hôm qua đâu rồi? (Bế Kiến Quốc – SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Em lớn lên từng ngày · Tuần 1',
        readingSentences: [
          'Em cầm tờ lịch cũ: — Ngày hôm qua đâu rồi? Ra ngoài sân hỏi bố, xoa đầu em, bố cười:',
          'Ngày hôm qua ở lại trên cành hoa trong vườn. Nụ hồng lớn lên mãi, đợi đến ngày tỏa hương.',
          'Ngày hôm qua ở lại trong hạt lúa mẹ trồng. Cánh đồng chờ gặt hái, chín vàng màu ước mong.',
          'Ngày hôm qua ở lại trong vở hồng của con. Con học hành chăm chỉ, là ngày qua vẫn còn.',
        ],
        readingQuestions: [
          vMcq(
            'v2-r1',
            'Bạn nhỏ cầm vật gì và hỏi bố câu hỏi nào?',
            'What did the child hold when asking Dad?',
            [
              { labelVi: 'Tờ lịch cũ — hỏi ngày hôm qua đâu rồi', labelEn: 'An old calendar page — asking where yesterday went' },
              { labelVi: 'Quyển sách Toán — hỏi cách cộng', labelEn: 'A math book' },
              { labelVi: 'Bông hoa hồng — hỏi tên loài hoa', labelEn: 'A rose' },
            ],
            0,
            'Đọc lại khổ thơ đầu tiên.',
            'Check the first verse.',
            'Em cầm tờ lịch cũ và hỏi bố: "Ngày hôm qua đâu rồi?"',
            'The child held an old calendar page and asked where yesterday went.'
          ),
          vMcq(
            'v2-r2',
            'Theo lời bố, ngày hôm qua ở lại trong vở hồng của con khi nào?',
            'According to Dad, when does yesterday stay in the child’s notebook?',
            [
              { labelVi: 'Khi con học hành chăm chỉ', labelEn: 'When the child studies hard' },
              { labelVi: 'Khi con cất vở vào tủ', labelEn: 'When the notebook is put away' },
              { labelVi: 'Khi con đi chơi cả ngày', labelEn: 'When playing all day' },
            ],
            0,
            'Đọc câu thơ cuối cùng của bài.',
            'Read the last line of the poem.',
            '"Con học hành chăm chỉ, là ngày qua vẫn còn."',
            'Yesterday stays when the child studies diligently.'
          ),
        ],
        writing: {
          capitalLetter: 'Ă',
          capitalGuideVi: 'Viết giống chữ hoa A, thêm nét cong nhỏ (dấu trăng) trên đỉnh chữ.',
          capitalGuideEn: 'Write capital A and add the small curved mark on top.',
          dictationPromptVi: 'Nghe – viết khổ thơ cuối: "Ngày hôm qua ở lại / Trong vở hồng của con."',
          dictationPromptEn: 'Listen and write the two lines of the poem.',
          dictationTextVi: 'Ngày hôm qua ở lại trong vở hồng của con.',
          writingTaskVi: 'Viết 2 câu kể về việc em đã làm hôm qua.',
          writingTaskEn: 'Write 2 sentences about what you did yesterday.',
          spellingQuestion: vFill(
            'v2-w1',
            'Điền "d" hoặc "r": "...a ngoài sân"',
            'Fill in "d" or "r": "...a ngoài sân" (go out to the yard)',
            'r',
            'Đi ra ngoài sân bắt đầu bằng âm r.',
            'The word "ra" starts with r.',
            'Viết đúng là "ra ngoài sân".',
            'Correct spelling: "ra ngoài sân".',
            ['r', 'R']
          ),
        },
        practiceQuestions: [
          vMcq(
            'v2-p1',
            'Tìm từ chỉ hoạt động trong câu: "Con học hành chăm chỉ."',
            'Find the action word in the sentence: "Con học hành chăm chỉ."',
            [
              { labelVi: 'học hành', labelEn: 'studying' },
              { labelVi: 'con', labelEn: 'child' },
              { labelVi: 'tờ lịch', labelEn: 'calendar' },
            ],
            0,
            'Từ chỉ hoạt động là việc mà người hoặc vật làm.',
            'An action word tells what someone does.',
            '"học hành" là từ chỉ hoạt động.',
            '"học hành" (studying) is an action word.',
            ['action word']
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Hai bố con trò chuyện ngoài vườn hoa buổi sáng.',
          sceneDescriptionEn: 'Father and child chatting in the morning garden.',
          promptVi: 'Em hãy kể một việc tốt em đã làm ngày hôm qua.',
          promptEn: 'Tell us one good thing you did yesterday.',
          guidingQuestions: [
            { vi: 'Hôm qua em đã giúp bố mẹ việc gì?', en: 'How did you help your parents yesterday?' },
            { vi: 'Em đã học bài nào mới?', en: 'What new lesson did you learn?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Truyện mở rộng: Chiếc đồng hồ quý thời gian',
          genreVi: 'Nội dung đọc mở rộng · Truyện ngắn',
          excerptVi: 'Mỗi buổi sáng, bạn Nhím dậy sớm tưới hoa và đọc hai trang sách. Nhím hiểu rằng từng phút trôi qua thật đáng quý.',
          questionVi: 'Bạn Nhím làm những việc gì vào mỗi buổi sáng?',
          questionEn: 'What does Little Hedgehog do every morning?',
        },
      },
      {
        id: 'vi-3',
        week: 2,
        topicId: 'vi-topic-1',
        titleVi: 'Niềm vui của Bi và Bống · Làm việc thật là vui',
        titleEn: 'Bi and Bong’s Joy · Working Is Fun',
        readingTitle: 'Làm việc thật là vui (Tô Hoài – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Em lớn lên từng ngày · Tuần 2',
        readingSentences: [
          'Quanh ta, mọi vật, mọi người đều làm việc.',
          'Cái đồng hồ tích tắc, tích tắc báo phút, báo giờ. Con gà trống gáy vang ò ó o, báo cho mọi người biết trời sắp sáng.',
          'Con tu hú kêu tu hú, tu hú. Thế là sắp đến mùa vải chín. Chim bắt sâu, bảo vệ mùa màng.',
          'Cành đào nở hoa cho sắc xuân thêm rực rỡ, ngày xuân thêm tưng bừng.',
          'Như mọi vật, mọi người, bé cũng làm việc. Bé làm bài, bé đi học, học xong bé quét nhà, nhặt rau, chơi với em. Bé cũng luôn luôn bận rộn, mà công việc lúc nào cũng nhộn nhịp, cũng vui.',
        ],
        readingQuestions: [
          vMcq(
            'v3-r1',
            'Trong bài đọc, con gà trống làm công việc gì?',
            'What job does the rooster do in the passage?',
            [
              { labelVi: 'Gáy vang báo cho mọi người biết trời sắp sáng', labelEn: 'Crows to tell everyone morning is coming' },
              { labelVi: 'Bắt sâu bảo vệ mùa màng', labelEn: 'Catches bugs to protect crops' },
              { labelVi: 'Báo phút, báo giờ', labelEn: 'Tells minutes and hours' },
            ],
            0,
            'Đọc câu thứ hai trong bài.',
            'Check the second sentence.',
            'Con gà trống gáy vang ò ó o, báo cho mọi người biết trời sắp sáng.',
            'The rooster crows to announce sunrise.'
          ),
          vMcq(
            'v3-r2',
            'Bé làm những công việc nào khi ở nhà?',
            'What chores does the child do at home?',
            [
              { labelVi: 'Quét nhà, nhặt rau, chơi với em', labelEn: 'Sweeping, picking vegetables, playing with sibling' },
              { labelVi: 'Đi câu cá ngoài sông', labelEn: 'Fishing at the river' },
              { labelVi: 'Lái xe ô tô', labelEn: 'Driving a car' },
            ],
            0,
            'Đọc lại đoạn cuối bài đọc.',
            'Read the last paragraph again.',
            'Học xong, bé quét nhà, nhặt rau và chơi với em.',
            'After studying, the child sweeps, prepares vegetables, and plays with the younger sibling.'
          ),
        ],
        writing: {
          capitalLetter: 'Â',
          capitalGuideVi: 'Viết chữ hoa A rồi thêm dấu mũ (^) cân đối phía trên.',
          capitalGuideEn: 'Write capital A and add the hat accent (^) on top.',
          dictationPromptVi: 'Nghe – viết: "Quanh ta, mọi vật, mọi người đều làm việc."',
          dictationPromptEn: 'Listen and write the sentence neatly.',
          dictationTextVi: 'Quanh ta, mọi vật, mọi người đều làm việc.',
          writingTaskVi: 'Viết 2 câu kể những việc em làm ở nhà giúp bố mẹ.',
          writingTaskEn: 'Write 2 sentences about chores you do to help your parents.',
          spellingQuestion: vFill('v3-w1', 'Điền "s" hoặc "x": "bắt ...âu"', 'Fill in "s" or "x": "bắt ...âu" (catch worms)', 's', 'Con sâu viết bằng chữ s.', '"Sâu" begins with s.', 'Viết đúng là "bắt sâu".', 'Correct spelling: "bắt sâu".', ['s', 'S']),
        },
        practiceQuestions: [
          vMcq(
            'v3-p1',
            'Nhóm từ nào gồm toàn các từ chỉ hoạt động?',
            'Which group contains ONLY action words?',
            [
              { labelVi: 'quét nhà, nhặt rau, làm bài', labelEn: 'sweep, pick vegetables, do homework' },
              { labelVi: 'đồng hồ, gà trống, cành đào', labelEn: 'clock, rooster, peach branch' },
              { labelVi: 'rực rỡ, tưng bừng, vui vẻ', labelEn: 'bright, festive, cheerful' },
            ],
            0,
            'Chọn nhóm gồm các việc làm.',
            'Choose the group of things people do.',
            'quét nhà, nhặt rau, làm bài đều là từ chỉ hoạt động.',
            'All three are action words.',
            ['action words']
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Bé vui vẻ quét nhà và tưới cây cùng gia đình.',
          sceneDescriptionEn: 'A child happily sweeping the floor and watering plants.',
          promptVi: 'Em hãy kể về công việc hằng ngày mà em thích làm nhất.',
          promptEn: 'Tell us about your favorite daily chore or activity.',
          guidingQuestions: [
            { vi: 'Em thường làm việc đó vào lúc nào?', en: 'When do you usually do it?' },
            { vi: 'Khi làm xong, em cảm thấy thế nào?', en: 'How do you feel when you finish?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Truyện mở rộng: Bàn tay nhỏ chăm chỉ',
          genreVi: 'Nội dung đọc mở rộng · Truyện ngắn',
          excerptVi: 'Mỗi chiều đi học về, Na xếp dép ngay ngắn lên kệ rồi tưới cho chậu hoa mười giờ ngoài ban công. Mẹ khen Na thật ngăn nắp.',
          questionVi: 'Vì sao mẹ khen bạn Na?',
          questionEn: 'Why did Mom praise Na?',
        },
      },
      {
        id: 'vi-4',
        week: 3,
        topicId: 'vi-topic-1',
        titleVi: 'Em có xinh không? · Một giờ học · Cây xấu hổ · Cầu thủ dự bị',
        titleEn: 'Am I Pretty? · A Class Hour · The Shy Plant · Reserve Player',
        readingTitle: 'Cây xấu hổ (Trần Hoài Dương – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Em lớn lên từng ngày · Tuần 3 – 4',
        readingSentences: [
          'Bỗng dưng gió ào ào nổi lên. Có một tiếng động gì lạ lắm. Những chiếc lá khô lạt xạt lướt trên cỏ.',
          'Cây xấu hổ co rúm mình lại. Nó bỗng thấy xung quanh xôn xao. He hé mắt nhìn: không có gì lạ cả.',
          'Lúc bấy giờ nó mới mở bừng những con mắt lá và quả nhiên không có gì lạ thật.',
          'Nhưng những cây cỏ xung quanh vẫn cứ xôn xao. Thì ra vừa có một con chim xanh biếc, toàn thân lóng lánh như tự tỏa sáng không biết từ đâu bay tới.',
          'Cây xấu hổ tiếc lắm. Không biết bao giờ con chim xanh ấy mới quay trở lại?',
        ],
        readingQuestions: [
          vMcq(
            'v4-r1',
            'Khi nghe thấy tiếng động lạ, cây xấu hổ đã làm gì?',
            'What did the shy plant do when it heard a strange sound?',
            [
              { labelVi: 'Co rúm mình lại', labelEn: 'Curled its leaves up tightly' },
              { labelVi: 'Nở hoa thật to', labelEn: 'Bloomed wide' },
              { labelVi: 'Reo lên mừng rỡ', labelEn: 'Cheered happily' },
            ],
            0,
            'Đọc câu đầu của đoạn 2.',
            'Read sentence 2.',
            'Cây xấu hổ vội co rúm mình lại.',
            'The shy plant curled up its leaves.'
          ),
          vMcq(
            'v4-r2',
            'Vì sao cây xấu hổ cảm thấy tiếc lắm?',
            'Why did the shy plant feel sorry?',
            [
              { labelVi: 'Vì nó nhắm mắt nên không kịp ngắm con chim xanh tuyệt đẹp', labelEn: 'It missed seeing the beautiful blue bird' },
              { labelVi: 'Vì trời đổ mưa rào', labelEn: 'Because it rained' },
              { labelVi: 'Vì lá khô bay mất', labelEn: 'Because dry leaves blew away' },
            ],
            0,
            'Con chim xanh biếc đã bay tới lúc cây xấu hổ nhắm mắt.',
            'What flew by while the plant had its eyes closed?',
            'Cây xấu hổ tiếc vì không kịp ngắm con chim xanh biếc lóng lánh.',
            'It missed seeing the sparkling blue bird.'
          ),
        ],
        writing: {
          capitalLetter: 'B',
          capitalGuideVi: 'Chữ hoa B cao 5 ô ly, gồm nét móc ngược trái và nét cong trên nối nét cong phải.',
          capitalGuideEn: 'Capital B is 5 units tall with a vertical hook and two curved loops.',
          dictationPromptVi: 'Nghe – viết: "Một con chim xanh biếc bay qua bụi cỏ."',
          dictationPromptEn: 'Listen and write the sentence accurately.',
          dictationTextVi: 'Một con chim xanh biếc bay qua bụi cỏ.',
          writingTaskVi: 'Viết 2 câu khuyên bạn hãy mạnh dạn, tự tin trong giờ học.',
          writingTaskEn: 'Write 2 sentences encouraging a friend to be brave and confident in class.',
          spellingQuestion: vFill('v4-w1', 'Điền "ch" hoặc "tr": "con ...im xanh"', 'Fill in "ch" or "tr": "con ...im xanh" (blue bird)', 'ch', 'Con chim viết bằng ch.', 'The word "chim" starts with ch.', 'Viết đúng là "con chim xanh".', 'Correct spelling: "con chim xanh".', ['ch', 'Ch']),
        },
        practiceQuestions: [
          vMcq(
            'v4-p1',
            'Từ nào chỉ đặc điểm màu sắc của con chim trong bài?',
            'Which word describes the color of the bird in the story?',
            [
              { labelVi: 'xanh biếc', labelEn: 'deep blue' },
              { labelVi: 'bay tới', labelEn: 'flew over' },
              { labelVi: 'lá khô', labelEn: 'dry leaves' },
            ],
            0,
            'Tìm từ chỉ màu sắc.',
            'Find the color word.',
            '"xanh biếc" là từ chỉ đặc điểm màu sắc.',
            '"xanh biếc" describes the bird’s bright blue color.'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Một bạn nhỏ mạnh dạn giơ tay phát biểu trong giờ học.',
          sceneDescriptionEn: 'A student bravely raising a hand to speak in class.',
          promptVi: 'Nếu gặp một bạn còn nhút nhát, em sẽ nói gì để khích lệ bạn?',
          promptEn: 'What would you say to encourage a shy classmate?',
          guidingQuestions: [
            { vi: 'Em sẽ nói câu gì để bạn tự tin hơn?', en: 'What kind words can help them feel confident?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Truyện mở rộng: Chiếc kèn nhỏ của Sóc Nâu',
          genreVi: 'Nội dung đọc mở rộng · Truyện thiếu nhi',
          excerptVi: 'Lúc đầu Sóc Nâu rất ngại đứng trước lớp hát. Được các bạn vỗ tay cổ vũ, Sóc Nâu cất giọng thật trong trẻo và tự tin.',
          questionVi: 'Nhờ đâu mà Sóc Nâu trở nên tự tin hơn?',
          questionEn: 'What helped Brown Squirrel become more confident?',
        },
      },
    ],
  },

  // ===================== CHỦ ĐỀ 2 =====================
  {
    id: 'vi-topic-2',
    number: 2,
    weeksLabel: 'Tuần 5 – 8',
    titleVi: 'Đi học vui sao',
    titleEn: 'Going to School Is Fun',
    accentColor: 'sky',
    lessons: [
      {
        id: 'vi-5',
        week: 5,
        topicId: 'vi-topic-2',
        titleVi: 'Cô giáo lớp em · Thời khóa biểu',
        titleEn: 'My Class Teacher · School Timetable',
        readingTitle: 'Cô giáo lớp em (Nguyễn Xuân Sanh – SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Đi học vui sao · Tuần 5',
        readingSentences: [
          'Sáng nào em đến lớp, cũng thấy cô đến rồi. Đáp lời "Chào cô ạ!", cô mỉm cười thật tươi.',
          'Cô dạy em tập viết, gió đưa thoảng hương nhài. Nắng ghé vào cửa lớp, xem chúng em học bài.',
          'Những lời cô giáo giảng, ấm trang vở thơm tho. Yêu thương em ngắm mãi, những điểm mười cô cho.',
        ],
        readingQuestions: [
          vMcq(
            'v5-r1',
            'Khi học sinh lễ phép chào cô, cô giáo đáp lại thế nào?',
            'How does the teacher respond when students greet her?',
            [
              { labelVi: 'Cô mỉm cười thật tươi', labelEn: 'She smiles warmly' },
              { labelVi: 'Cô mở sách đọc ngay', labelEn: 'She opens the book right away' },
              { labelVi: 'Cô đi ra ngoài sân', labelEn: 'She walks outside' },
            ],
            0,
            'Đọc dòng cuối của khổ thơ 1.',
            'Read the end of the first verse.',
            'Đáp lời "Chào cô ạ!", cô mỉm cười thật tươi.',
            'The teacher responds with a bright smile.'
          ),
          vMcq(
            'v5-r2',
            'Thời khóa biểu giúp học sinh biết điều gì?',
            'What does a school timetable help students know?',
            [
              { labelVi: 'Các môn học và tiết học trong từng ngày', labelEn: 'The subjects and lessons for each day' },
              { labelVi: 'Tên tất cả các loài hoa', labelEn: 'Names of all flowers' },
              { labelVi: 'Thời tiết ngày mai', labelEn: 'Tomorrow’s weather' },
            ],
            0,
            'Em thường xem thời khóa biểu trước khi xếp sách vở vào cặp.',
            'Why do you check your timetable before packing your bag?',
            'Thời khóa biểu cho biết các môn học theo từng buổi, từng thứ trong tuần.',
            'A timetable shows the subjects scheduled for each day of the week.'
          ),
        ],
        writing: {
          capitalLetter: 'C',
          capitalGuideVi: 'Chữ hoa C gồm một nét cong dưới và nét cong trái nối liền nhau, cao 5 ô ly.',
          capitalGuideEn: 'Capital C is drawn in one smooth curved stroke, 5 units tall.',
          dictationPromptVi: 'Nghe – viết: "Nắng ghé vào cửa lớp, xem chúng em học bài."',
          dictationPromptEn: 'Listen and write the sentence cleanly.',
          dictationTextVi: 'Nắng ghé vào cửa lớp, xem chúng em học bài.',
          writingTaskVi: 'Viết 2–3 câu kể về cô giáo (hoặc thầy giáo) lớp em.',
          writingTaskEn: 'Write 2–3 sentences about your class teacher.',
          spellingQuestion: vFill('v5-w1', 'Điền "g" hoặc "gh": "Nắng ...é vào cửa lớp"', 'Fill in "g" or "gh": "Nắng ...é vào cửa lớp"', 'gh', 'Trước chữ e, ê, i ta dùng "gh".', 'Before e, ê, i we use "gh".', 'Viết đúng là "ghé vào".', 'Correct spelling: "ghé".', ['gh', 'Gh']),
        },
        practiceQuestions: [
          vMcq(
            'v5-p1',
            'Từ nào dưới đây chỉ sự vật trong lớp học?',
            'Which word names a classroom object?',
            [
              { labelVi: 'trang vở', labelEn: 'notebook page' },
              { labelVi: 'mỉm cười', labelEn: 'smile' },
              { labelVi: 'thơm tho', labelEn: 'fragrant' },
            ],
            0,
            'Tìm từ chỉ đồ vật.',
            'Find the noun for an object.',
            '"trang vở" là từ chỉ sự vật.',
            '"trang vở" (notebook page) is an object word.'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Cô giáo đang ân cần hướng dẫn các bạn nhỏ tập viết chữ.',
          sceneDescriptionEn: 'The teacher kindly guiding students as they practice writing.',
          promptVi: 'Em hãy kể một kỷ niệm vui với thầy cô hoặc bạn bè ở lớp.',
          promptEn: 'Share a happy memory with your teacher or classmates.',
          guidingQuestions: [
            { vi: 'Môn học nào trong thời khóa biểu em thích nhất?', en: 'Which subject on your timetable do you like best?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Thơ mở rộng: Bảng đen và phấn trắng',
          genreVi: 'Nội dung đọc mở rộng · Thơ thiếu nhi',
          excerptVi: 'Viên phấn trắng nhỏ xinh / Theo tay cô lướt nhẹ / Từng nét chữ lung linh / Nở hoa trên trang giấy.',
          questionVi: 'Hình ảnh viên phấn trắng theo tay cô đẹp như thế nào?',
          questionEn: 'How does the poem describe the white chalk in the teacher’s hand?',
        },
      },
      {
        id: 'vi-6',
        week: 7,
        topicId: 'vi-topic-2',
        titleVi: 'Người bạn mới · Danh sách học sinh · Yêu lắm trường ơi! · Em học vẽ',
        titleEn: 'A New Friend · Class List · I Love My School · Learning to Draw',
        readingTitle: 'Yêu lắm trường ơi! (Nguyễn Trọng Hoàn – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Đi học vui sao · Tuần 6 – 8',
        readingSentences: [
          'Em yêu mái trường, có hàng cây mát, xôn xao khúc nhạc, tiếng chim xanh trời.',
          'Mỗi giờ ra chơi, sân trường nhộn nhịp. Hồng hào gương mặt, bạn nào cũng xinh.',
          'Yêu lớp học em, có khung cửa sổ, có bàn tay lá, quạt gió mát vào.',
          'Lời cô ngọt ngào, thấm từng trang sách. Ngày không đến lớp, thấy nhớ nhớ là!',
        ],
        readingQuestions: [
          vMcq(
            'v6-r1',
            'Vào giờ ra chơi, sân trường như thế nào?',
            'What is the schoolyard like at recess time?',
            [
              { labelVi: 'Sân trường nhộn nhịp, gương mặt bạn nào cũng hồng hào, xinh tươi', labelEn: 'Lively and cheerful with smiling faces' },
              { labelVi: 'Sân trường im lặng không một tiếng động', labelEn: 'Completely silent' },
              { labelVi: 'Các bạn đều về nhà', labelEn: 'Everyone goes home' },
            ],
            0,
            'Đọc lại khổ thơ thứ hai.',
            'Read verse 2 again.',
            'Giờ ra chơi sân trường rất nhộn nhịp và vui tươi.',
            'The schoolyard is lively and cheerful during recess.'
          ),
          vMcq(
            'v6-r2',
            'Khi viết tên riêng của người bạn mới trong danh sách học sinh, em cần nhớ quy tắc gì?',
            'What rule must you follow when writing a classmate’s name?',
            [
              { labelVi: 'Viết hoa chữ cái đầu của mỗi tiếng tạo thành tên', labelEn: 'Capitalize the first letter of each part of the name' },
              { labelVi: 'Viết thường tất cả các chữ', labelEn: 'Write all lowercase' },
              { labelVi: 'Chỉ viết hoa tiếng cuối cùng', labelEn: 'Capitalize only the last word' },
            ],
            0,
            'Ví dụ: Nguyễn Minh Anh.',
            'For example: Nguyễn Minh Anh.',
            'Tên riêng người Việt Nam cần viết hoa chữ cái đầu của mỗi tiếng.',
            'Capitalize the first letter of each syllable in a person’s name.'
          ),
        ],
        writing: {
          capitalLetter: 'D',
          capitalGuideVi: 'Chữ hoa D cao 5 ô ly, bắt đầu từ nét lượn hai đầu thẳng xuống rồi vòng cong phải.',
          capitalGuideEn: 'Capital D is 5 units tall with a curved stem and wide loop.',
          dictationPromptVi: 'Nghe – viết: "Em yêu mái trường, có hàng cây mát."',
          dictationPromptEn: 'Listen and write the verse.',
          dictationTextVi: 'Em yêu mái trường, có hàng cây mát.',
          writingTaskVi: 'Viết 3 câu kể về ngôi trường thân yêu của em.',
          writingTaskEn: 'Write 3 sentences about your beloved school.',
          spellingQuestion: vFill('v6-w1', 'Điền "ng" hoặc "ngh": "lời cô ...ọt ngào"', 'Fill in "ng" or "ngh": "lời cô ...ọt ngào"', 'ng', 'Trước âm "o", ta dùng "ng".', 'Before "o", use "ng".', 'Viết đúng là "ngọt ngào" (ngh chỉ đứng trước i, e, ê).', 'Correct spelling: "ngọt ngào".', ['ng', 'Ng']),
        },
        practiceQuestions: [
          vOrder(
            'v6-p1',
            'Sắp xếp các từ thành câu kể về giờ học vẽ.',
            'Order the words to make a sentence about drawing class.',
            ['vẽ', 'Em', 'rất đẹp.', 'bức tranh'],
            ['Em', 'vẽ', 'bức tranh', 'rất đẹp.'],
            'Bắt đầu bằng từ "Em".',
            'Start with "Em".',
            'Câu đúng: "Em vẽ bức tranh rất đẹp."',
            'Correct sentence: "Em vẽ bức tranh rất đẹp."'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Các bạn học sinh cùng nhau vẽ tranh về mái trường trong giờ Mĩ thuật.',
          sceneDescriptionEn: 'Students drawing pictures of their school during Art class.',
          promptVi: 'Em hãy tả lại một góc đẹp nhất ở trường em (sân trường, thư viện hoặc lớp học).',
          promptEn: 'Describe your favorite place at school (schoolyard, library, or classroom).',
          guidingQuestions: [
            { vi: 'Ở đó có những gì đẹp?', en: 'What nice things are there?' },
            { vi: 'Em thường cùng bạn làm gì ở đó?', en: 'What do you do there with your friends?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Truyện mở rộng: Bức tranh cầu vồng',
          genreVi: 'Nội dung đọc mở rộng · Truyện ngắn',
          excerptVi: 'Trong giờ vẽ, An cho bạn mới mượn hộp bút sáp màu. Hai bạn cùng vẽ một chiếc cầu vồng rực rỡ bắc qua mái trường.',
          questionVi: 'An đã làm gì để giúp người bạn mới trong giờ học vẽ?',
          questionEn: 'How did An help the new friend during drawing class?',
        },
      },
    ],
  },

  // ===================== CHỦ ĐỀ 3 =====================
  {
    id: 'vi-topic-3',
    number: 3,
    weeksLabel: 'Tuần 9 – 13',
    titleVi: 'Niềm vui tuổi thơ',
    titleEn: 'Childhood Joy',
    accentColor: 'emerald',
    lessons: [
      {
        id: 'vi-7',
        week: 10,
        topicId: 'vi-topic-3',
        titleVi: 'Gọi bạn · Tớ nhớ cậu · Chữ A và những người bạn',
        titleEn: 'Calling a Friend · I Miss You · Letter A and Friends',
        readingTitle: 'Gọi bạn (Định Hải – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Niềm vui tuổi thơ · Tuần 9 – 11',
        readingSentences: [
          'Tự xa xưa thuở nào, trong rừng xanh sâu thẳm, đôi bạn sống bên nhau: Bê Vàng và Dê Trắng.',
          'Một năm trời hạn hán, suối cạn, cỏ héo khô. Lấy gì nuôi đôi bạn, chờ mưa đến bao giờ?',
          'Bê Vàng đi tìm cỏ, lang thang quên đường về. Dê Trắng thương bạn quá, chạy khắp nẻo tìm Bê.',
          'Đến bây giờ Dê Trắng vẫn gọi hoài: "Bê! Bê!"',
        ],
        readingQuestions: [
          vMcq(
            'v7-r1',
            'Đôi bạn thân sống trong rừng xanh là ai?',
            'Who are the two best friends living in the forest?',
            [
              { labelVi: 'Bê Vàng và Dê Trắng', labelEn: 'Golden Calf and White Goat' },
              { labelVi: 'Thỏ Trắng và Nhím Nâu', labelEn: 'White Rabbit and Brown Hedgehog' },
              { labelVi: 'Sóc Nâu và Gà Trống', labelEn: 'Brown Squirrel and Rooster' },
            ],
            0,
            'Đọc câu đầu tiên của bài thơ.',
            'Check the first verse.',
            'Đôi bạn thân là Bê Vàng và Dê Trắng.',
            'The two friends are Bê Vàng and Dê Trắng.'
          ),
          vMcq(
            'v7-r2',
            'Vì sao Dê Trắng chạy khắp nẻo gọi "Bê! Bê!"?',
            'Why did White Goat run everywhere calling "Bê! Bê!"?',
            [
              { labelVi: 'Vì Dê Trắng rất thương và lo lắng đi tìm Bê Vàng bị lạc', labelEn: 'Because it loved and searched for its lost friend' },
              { labelVi: 'Vì Dê Trắng đang chơi trốn tìm', labelEn: 'Because they were playing hide and seek' },
              { labelVi: 'Vì Dê Trắng muốn gọi trời mưa', labelEn: 'To call the rain' },
            ],
            0,
            'Bê Vàng đi tìm cỏ và quên đường về.',
            'Bê Vàng forgot the way home.',
            'Dê Trắng rất thương bạn nên chạy khắp nơi đi tìm bạn.',
            'Dê Trắng cared deeply and searched everywhere for its friend.'
          ),
        ],
        writing: {
          capitalLetter: 'G',
          capitalGuideVi: 'Chữ hoa G gồm nét cong dưới nối nét cong trái và nét khuyết dưới.',
          capitalGuideEn: 'Capital G combines a top curve and a lower loop.',
          dictationPromptVi: 'Nghe – viết: "Đôi bạn sống bên nhau: Bê Vàng và Dê Trắng."',
          dictationPromptEn: 'Listen and write the sentence with correct capitals.',
          dictationTextVi: 'Đôi bạn sống bên nhau: Bê Vàng và Dê Trắng.',
          writingTaskVi: 'Viết 2–3 câu kể về một người bạn thân của em.',
          writingTaskEn: 'Write 2–3 sentences about your best friend.',
          spellingQuestion: vFill('v7-w1', 'Điền "l" hoặc "n": "...ang thang tìm cỏ"', 'Fill in "l" or "n": "...ang thang"', 'l', 'Lang thang bắt đầu bằng chữ l.', '"Lang thang" begins with l.', 'Viết đúng là "lang thang".', 'Correct spelling: "lang thang".', ['l', 'L']),
        },
        practiceQuestions: [
          vMcq(
            'v7-p1',
            'Từ nào dưới đây thể hiện tình cảm đẹp của tình bạn?',
            'Which word expresses warm friendship feelings?',
            [
              { labelVi: 'thân thiết, yêu thương', labelEn: 'close and caring' },
              { labelVi: 'hạn hán, khô cạn', labelEn: 'dry drought' },
              { labelVi: 'rừng xanh, suối nhỏ', labelEn: 'forest and stream' },
            ],
            0,
            'Tìm từ nói về tình cảm giữa các bạn.',
            'Look for words about feelings between friends.',
            '"thân thiết, yêu thương" là những từ ngữ đẹp về tình bạn.',
            '"thân thiết, yêu thương" express caring friendship.'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Hai người bạn nhỏ cùng chia sẻ truyện tranh dưới tán cây.',
          sceneDescriptionEn: 'Two young friends sharing a picture book under a tree.',
          promptVi: 'Em hãy kể về một người bạn thân của mình.',
          promptEn: 'Tell us about your best friend.',
          guidingQuestions: [
            { vi: 'Bạn thân của em tên là gì?', en: 'What is your best friend’s name?' },
            { vi: 'Hai bạn thường chơi trò chơi gì cùng nhau?', en: 'What games do you play together?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Truyện mở rộng: Chiếc ô chia đôi',
          genreVi: 'Nội dung đọc mở rộng · Truyện về tình bạn',
          excerptVi: 'Chiều tan học trời đổ mưa bất chợt. Minh cầm chiếc ô xanh chạy tới che chung cho Nam về tận ngõ. Hai bạn cười vang suốt dọc đường.',
          questionVi: 'Việc làm của Minh thể hiện điều gì về tình bạn?',
          questionEn: 'What does Minh’s action show about friendship?',
        },
      },
      {
        id: 'vi-8',
        week: 12,
        topicId: 'vi-topic-3',
        titleVi: 'Nhím nâu kết bạn · Thả diều',
        titleEn: 'Brown Hedgehog Makes Friends · Flying Kites',
        readingTitle: 'Thả diều (Trần Đăng Khoa – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Niềm vui tuổi thơ · Tuần 12 – 13',
        readingSentences: [
          'Cánh diều no gió, sáo nó thổi vang. Sao trời trôi qua, diều thành trăng vàng.',
          'Cánh diều no gió, tiếng nó trong ngần. Diều hay chiếc thuyền, trôi trên sông Ngân.',
          'Cánh diều no gió, tiếng nó chơi vơi. Diều là hạt cau, phơi trên nong trời.',
          'Trời như cánh đồng, xong mùa gặt hái. Diều em — lưỡi liềm, ai quên bỏ lại.',
        ],
        readingQuestions: [
          vMcq(
            'v8-r1',
            'Trong bài thơ, cánh diều no gió được so sánh với những hình ảnh đẹp nào?',
            'In the poem, what images is the kite compared to?',
            [
              { labelVi: 'Trăng vàng, chiếc thuyền, hạt cau, lưỡi liềm', labelEn: 'Golden moon, boat, areca nut, sickle' },
              { labelVi: 'Ngôi nhà và bàn học', labelEn: 'A house and a desk' },
              { labelVi: 'Quyển sách và cây bút', labelEn: 'A book and a pen' },
            ],
            0,
            'Đọc kỹ cuối mỗi khổ thơ nhé.',
            'Check the ending of each stanza.',
            'Cánh diều được ví với trăng vàng, chiếc thuyền, hạt cau và lưỡi liềm.',
            'The kite is compared to a golden moon, a boat, an areca nut, and a sickle.'
          ),
          vMcq(
            'v8-r2',
            'Vì sao Nhím Nâu lại có thêm người bạn tốt là Nhím Trắng?',
            'Why did Brown Hedgehog gain a wonderful friend?',
            [
              { labelVi: 'Vì Nhím Nâu đã vượt qua sự rụt rè, mở lòng chia sẻ cùng bạn', labelEn: 'Because Brown Hedgehog was kind and opened up to share' },
              { labelVi: 'Vì Nhím Nâu trốn mãi trong hang', labelEn: 'Because it hid in the cave forever' },
              { labelVi: 'Vì trời có nắng to', labelEn: 'Because it was sunny' },
            ],
            0,
            'Nhím Nâu đã dũng cảm trò chuyện và cùng ở chung với bạn.',
            'Friendship grows when we are friendly and share.',
            'Sự thân thiện và sẻ chia giúp chúng ta có thêm nhiều bạn tốt.',
            'Kindness and sharing help us make wonderful friends.'
          ),
        ],
        writing: {
          capitalLetter: 'H',
          capitalGuideVi: 'Chữ hoa H cao 5 ô ly, gồm nét cong trái, nét khuyết dưới, nét khuyết trên và nét móc phải.',
          capitalGuideEn: 'Capital H is 5 units tall with graceful connected loops.',
          dictationPromptVi: 'Nghe – viết: "Cánh diều no gió, tiếng nó trong ngần."',
          dictationPromptEn: 'Listen and write the line of poetry.',
          dictationTextVi: 'Cánh diều no gió, tiếng nó trong ngần.',
          writingTaskVi: 'Viết 2–3 câu tả một trò chơi tuổi thơ em yêu thích (thả diều, nhảy dây, trốn tìm...).',
          writingTaskEn: 'Write 2–3 sentences describing a childhood game you enjoy.',
          spellingQuestion: vFill('v8-w1', 'Điền "tr" hoặc "ch": "...ăng vàng"', 'Fill in "tr" or "ch": "...ăng vàng" (golden moon)', 'tr', 'Mặt trăng viết bằng tr.', '"Trăng" starts with tr.', 'Viết đúng là "trăng vàng".', 'Correct spelling: "trăng vàng".', ['tr', 'Tr']),
        },
        practiceQuestions: [
          vMcq(
            'v8-p1',
            'Câu nào dưới đây dùng đúng dấu chấm hỏi (?)',
            'Which sentence uses the question mark (?) correctly?',
            [
              { labelVi: 'Cậu có thích thả diều không?', labelEn: 'Do you like flying kites?' },
              { labelVi: 'Cánh diều bay rất cao?', labelEn: 'The kite flies very high?' },
              { labelVi: 'Em đi thả diều cùng anh?', labelEn: 'I fly a kite with my brother?' },
            ],
            0,
            'Dấu chấm hỏi đặt ở cuối câu hỏi.',
            'Use a question mark at the end of a question.',
            '"Cậu có thích thả diều không?" là câu hỏi nên dùng dấu chấm hỏi.',
            'That sentence asks a question, so it ends with ?.'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Các bạn nhỏ chạy thả diều trên bãi cỏ xanh lộng gió.',
          sceneDescriptionEn: 'Children flying colorful kites on a breezy green meadow.',
          promptVi: 'Em hãy kể lại một buổi vui chơi cùng bạn bè mà em nhớ nhất.',
          promptEn: 'Tell a short story about a fun playtime with your friends.',
          guidingQuestions: [
            { vi: 'Các em chơi ở đâu và chơi trò gì?', en: 'Where did you play and what game was it?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Thơ mở rộng: Chiều thả diều',
          genreVi: 'Nội dung đọc mở rộng · Thơ thiếu nhi',
          excerptVi: 'Gió thổi qua triền đê / Diều giấy bay phấp phới / Tiếng cười giòn theo mây / Tuổi thơ vui biết mấy!',
          questionVi: 'Âm thanh nào vang lên theo những cánh diều trong bài thơ?',
          questionEn: 'What joyful sound rises with the kites in the poem?',
        },
      },
    ],
  },

  // ===================== CHỦ ĐỀ 4 =====================
  {
    id: 'vi-topic-4',
    number: 4,
    weeksLabel: 'Tuần 14 – 18',
    titleVi: 'Mái ấm gia đình',
    titleEn: 'My Family',
    accentColor: 'amber',
    lessons: [
      {
        id: 'vi-9',
        week: 14,
        topicId: 'vi-topic-4',
        titleVi: 'Sự tích hoa tỉ muội · Em mang về yêu thương · Mẹ',
        titleEn: 'Legend of the Sister Flower · Bringing Home Love · Mother',
        readingTitle: 'Mẹ (Trần Quốc Minh – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Mái ấm gia đình · Tuần 14 – 15',
        readingSentences: [
          'Lặng rồi cả tiếng con ve, con ve cũng mệt vì hè nắng oi.',
          'Nhà em vẫn tiếng ạ ời, kẽo cà tiếng võng mẹ ngồi mẹ ru.',
          'Lời ru có gió mùa thu, bàn tay mẹ quạt mẹ đưa gió về.',
          'Những ngôi sao thức ngoài kia, chẳng bằng mẹ đã thức vì chúng con. Đêm nay con ngủ giấc tròn, mẹ là ngọn gió của con suốt đời.',
        ],
        readingQuestions: [
          vMcq(
            'v9-r1',
            'Trong đêm hè oi bức, mẹ làm gì để con ngủ ngon giấc?',
            'On a hot summer night, what does Mother do so the child sleeps well?',
            [
              { labelVi: 'Mẹ ngồi đưa võng, hát ru và quạt mát cho con', labelEn: 'Rocks the hammock, sings a lullaby, and fans the child' },
              { labelVi: 'Mẹ đi dạo ngoài vườn', labelEn: 'Walks in the garden' },
              { labelVi: 'Mẹ mở đèn đọc báo', labelEn: 'Reads the newspaper' },
            ],
            0,
            'Đọc câu 2 và câu 3 trong bài thơ.',
            'Read lines 2 and 3 of the poem.',
            'Mẹ ngồi đưa võng, hát ru và quạt gió mát cho con ngủ.',
            'Mother rocks the hammock, sings softly, and fans the child.'
          ),
          vMcq(
            'v9-r2',
            'Trong câu thơ cuối, bạn nhỏ ví mẹ với hình ảnh nào?',
            'In the last line, what does the child compare Mother to?',
            [
              { labelVi: 'Ngọn gió của con suốt đời', labelEn: 'The gentle breeze of my whole life' },
              { labelVi: 'Chiếc lá mùa thu', labelEn: 'An autumn leaf' },
              { labelVi: 'Đám mây trắng', labelEn: 'A white cloud' },
            ],
            0,
            'Đọc câu thơ cuối: "Mẹ là ... của con suốt đời."',
            'Look at the very last line of the poem.',
            'Bạn nhỏ ví: "Mẹ là ngọn gió của con suốt đời."',
            'Mother is compared to a gentle breeze for life.'
          ),
        ],
        writing: {
          capitalLetter: 'M',
          capitalGuideVi: 'Chữ hoa M cao 5 ô ly, gồm 4 nét nối nhịp nhàng: nét móc ngược trái, nét thẳng đứng, nét thẳng xiên và nét móc ngược phải.',
          capitalGuideEn: 'Capital M is 5 units tall with 4 balanced strokes.',
          dictationPromptVi: 'Nghe – viết: "Đêm nay con ngủ giấc tròn, mẹ là ngọn gió của con suốt đời."',
          dictationPromptEn: 'Listen and write the two lines cleanly.',
          dictationTextVi: 'Đêm nay con ngủ giấc tròn, mẹ là ngọn gió của con suốt đời.',
          writingTaskVi: 'Viết 3 câu thể hiện tình cảm yêu thương của em dành cho mẹ.',
          writingTaskEn: 'Write 3 sentences expressing your love for your mother.',
          spellingQuestion: vFill('v9-w1', 'Điền "d" hoặc "gi": "ngọn ...ó mát"', 'Fill in "d" or "gi": "ngọn ...ó mát" (cool breeze)', 'gi', 'Gió viết bằng gi.', '"Gió" starts with gi.', 'Viết đúng là "ngọn gió mát".', 'Correct spelling: "ngọn gió mát".', ['gi', 'Gi']),
        },
        practiceQuestions: [
          vMcq(
            'v9-p1',
            'Nhóm từ nào chỉ những người thân trong gia đình?',
            'Which group lists family members?',
            [
              { labelVi: 'ông, bà, bố, mẹ, chị, em', labelEn: 'grandpa, grandma, dad, mom, sister, sibling' },
              { labelVi: 'bàn, ghế, bảng, phấn', labelEn: 'desk, chair, board, chalk' },
              { labelVi: 'nắng, gió, mây, mưa', labelEn: 'sun, wind, cloud, rain' },
            ],
            0,
            'Chọn nhóm gồm các thành viên trong nhà.',
            'Pick the group of family members.',
            'ông, bà, bố, mẹ, chị, em là các từ chỉ người thân trong gia đình.',
            'Those words all name family members.'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Em ôm mẹ và nói lời cảm ơn mẹ sau bữa cơm tối.',
          sceneDescriptionEn: 'A child hugging Mom and saying thank you after dinner.',
          promptVi: 'Em hãy nói một lời yêu thương, quan tâm gửi tới mẹ hoặc người thân.',
          promptEn: 'Say a warm, loving message to your mother or a family member.',
          guidingQuestions: [
            { vi: 'Em muốn cảm ơn mẹ điều gì nhất?', en: 'What do you want to thank your mother for most?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Thơ mở rộng: Bàn tay của mẹ',
          genreVi: 'Nội dung đọc mở rộng · Thơ về gia đình',
          excerptVi: 'Bàn tay mẹ nấu cơm ngon / Bàn tay mẹ tết tóc tròn cho em / Đi học về thấy mẹ cười / Bao nhiêu mệt nhọc tan vơi nhẹ nhàng.',
          questionVi: 'Bàn tay mẹ trong bài thơ mở rộng đã làm những việc gì?',
          questionEn: 'What loving things do Mother’s hands do in this extended poem?',
        },
      },
      {
        id: 'vi-10',
        week: 16,
        topicId: 'vi-topic-4',
        titleVi: 'Tớ thích bố của tớ · Cánh cửa nhớ bà · Thương ông · Ánh sáng của yêu thương',
        titleEn: 'I Love My Dad · The Door Remembers Grandma · Loving Grandpa · Light of Love',
        readingTitle: 'Thương ông (Tú Mỡ – Lược trích SGK Tiếng Việt 2 Tập 1)',
        readingSourceNote: 'Chủ điểm: Mái ấm gia đình · Tuần 16 – 18',
        readingSentences: [
          'Ông em bước nhẹ lên thềm, chân đau không bước, lòng thêm bồn chồn.',
          'Việt thấy ông đứng ở sân, chạy ra đón lấy, ân cần đỡ tay.',
          'Ông vịn vai cháu bước lên, lòng ông vui sướng, quên liền cơn đau.',
          'Bé Việt tuy nhỏ nhưng luôn biết yêu thương, quan tâm và chăm sóc ông bà.',
        ],
        readingQuestions: [
          vMcq(
            'v10-r1',
            'Khi thấy ông bị đau chân khó bước lên thềm, bé Việt đã làm gì?',
            'When Viet saw Grandpa had a sore leg, what did Viet do?',
            [
              { labelVi: 'Chạy ra đón và ân cần đỡ ông bước lên thềm', labelEn: 'Ran out and kindly helped Grandpa up the steps' },
              { labelVi: 'Đứng nhìn từ xa', labelEn: 'Watched from far away' },
              { labelVi: 'Tiếp tục chơi đồ chơi', labelEn: 'Kept playing with toys' },
            ],
            0,
            'Đọc lại câu thứ 2 của bài.',
            'Read sentence 2 again.',
            'Việt chạy ra đón lấy, ân cần đỡ tay giúp ông bước lên thềm.',
            'Viet ran out and gently helped Grandpa walk up.'
          ),
          vMcq(
            'v10-r2',
            'Câu chuyện khuyên chúng em điều gì?',
            'What lesson does this story teach us?',
            [
              { labelVi: 'Biết kính trọng, yêu thương và giúp đỡ ông bà, cha mẹ', labelEn: 'Respect, love, and help grandparents and parents' },
              { labelVi: 'Không nên đi ra sân', labelEn: 'Do not go outside' },
              { labelVi: 'Chỉ chơi một mình', labelEn: 'Play alone' },
            ],
            0,
            'Nghĩ về tình cảm giữa hai ông cháu.',
            'Think about how Viet treated Grandpa.',
            'Bài học dạy chúng em luôn hiếu thảo, quan tâm đến ông bà và người thân.',
            'It teaches us to love and care for our grandparents and family.'
          ),
        ],
        writing: {
          capitalLetter: 'T',
          capitalGuideVi: 'Chữ hoa T cao 5 ô ly, gồm nét cong trái nhỏ, nét lượn ngang và nét cong trái to.',
          capitalGuideEn: 'Capital T is 5 units tall with a graceful top wave and curved stem.',
          dictationPromptVi: 'Nghe – viết: "Cháu yêu thương và chăm sóc ông bà."',
          dictationPromptEn: 'Listen and write the sentence cleanly.',
          dictationTextVi: 'Cháu yêu thương và chăm sóc ông bà.',
          writingTaskVi: 'Viết 3–4 câu kể về một người thân trong gia đình em (bố, ông hoặc bà).',
          writingTaskEn: 'Write 3–4 sentences about a family member (Dad, Grandpa, or Grandma).',
          spellingQuestion: vFill('v10-w1', 'Điền "c" hoặc "k": "...ính trọng ông bà"', 'Fill in "c" or "k": "...ính trọng" (respect)', 'k', 'Trước chữ "i", ta dùng chữ "k".', 'Before "i", Vietnamese uses "k".', 'Viết đúng là "kính trọng".', 'Correct spelling: "kính trọng".', ['k', 'K']),
        },
        practiceQuestions: [
          vOrder(
            'v10-p1',
            'Sắp xếp các từ thành câu bày tỏ lòng yêu thương gia đình.',
            'Put the words in order to express love for your family.',
            ['rất nhiều.', 'ông bà', 'yêu thương', 'Em'],
            ['Em', 'yêu thương', 'ông bà', 'rất nhiều.'],
            'Bắt đầu bằng chữ "Em".',
            'Start with "Em".',
            'Câu đúng: "Em yêu thương ông bà rất nhiều."',
            'Correct sentence: "Em yêu thương ông bà rất nhiều."'
          ),
        ],
        speaking: {
          sceneDescriptionVi: 'Cả gia đình quây quần trò chuyện ấm áp bên ông bà.',
          sceneDescriptionEn: 'The whole family gathering warmly with grandparents.',
          promptVi: 'Em hãy kể một việc làm thể hiện em biết quan tâm tới ông bà hoặc bố mẹ.',
          promptEn: 'Tell us one way you show care for your grandparents or parents.',
          guidingQuestions: [
            { vi: 'Em thường làm gì khi ông bà hoặc bố mẹ đi làm về mệt?', en: 'What do you do when your parents or grandparents are tired?' },
          ],
        },
        extensiveReading: {
          titleVi: 'Truyện mở rộng: Cốc nước cam của bé Bo',
          genreVi: 'Nội dung đọc mở rộng · Ôn tập cuối Học kì I',
          excerptVi: 'Chiều nắng nóng, bố đi làm về mồ hôi ướt áo. Bé Bo nhanh nhẹn rót một cốc nước cam mát mời bố. Bố ôm Bo cười thật hạnh phúc.',
          questionVi: 'Vì sao bố cảm thấy thật hạnh phúc?',
          questionEn: 'Why did Dad feel so happy?',
        },
      },
    ],
  },
];

export const ALL_VI_LESSONS: VietnameseLesson[] = VIETNAMESE_TOPICS.flatMap((t) => t.lessons);
