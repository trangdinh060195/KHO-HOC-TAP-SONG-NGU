import { ClassroomCommand, EnglishVocabItem } from '../types';

export const ENGLISH_CATEGORIES: {
  id: EnglishVocabItem['category'];
  labelEn: string;
  labelVi: string;
}[] = [
  { id: 'numbers-math', labelEn: 'Numbers & Mathematics', labelVi: 'Số đếm & Toán học' },
  { id: 'shapes-measurement', labelEn: 'Shapes & Measurement', labelVi: 'Hình học & Đo lường' },
  { id: 'school-classroom', labelEn: 'School & Classroom', labelVi: 'Trường học & Lớp học' },
  { id: 'family-friends', labelEn: 'Family & Friends', labelVi: 'Gia đình & Bạn bè' },
  { id: 'animals-nature', labelEn: 'Animals & Nature', labelVi: 'Động vật & Thiên nhiên' },
  { id: 'activities-feelings', labelEn: 'Activities & Feelings', labelVi: 'Hoạt động & Cảm xúc' },
  { id: 'community-experiences', labelEn: 'Community & Experiences', labelVi: 'Cộng đồng & Trải nghiệm' },
];

export const ENGLISH_VOCABULARY: EnglishVocabItem[] = [
  // Numbers & Math
  { id: 'v1', category: 'numbers-math', en: 'Number', vi: 'Con số', phonetic: '/ˈnʌm.bər/', exampleEn: 'Write a three-digit number.', exampleVi: 'Hãy viết một số có ba chữ số.', iconSymbol: '123' },
  { id: 'v2', category: 'numbers-math', en: 'Hundreds', vi: 'Hàng trăm', phonetic: '/ˈhʌn.drədz/', exampleEn: '542 has five hundreds.', exampleVi: 'Số 542 có 5 trăm.', iconSymbol: '100' },
  { id: 'v3', category: 'numbers-math', en: 'Addition', vi: 'Phép cộng', phonetic: '/əˈdɪʃ.ən/', exampleEn: 'Addition puts numbers together.', exampleVi: 'Phép cộng gộp các số lại với nhau.', iconSymbol: '+' },
  { id: 'v4', category: 'numbers-math', en: 'Subtraction', vi: 'Phép trừ', phonetic: '/səbˈtræk.ʃən/', exampleEn: 'Use subtraction to find what is left.', exampleVi: 'Dùng phép trừ để tìm phần còn lại.', iconSymbol: '−' },
  { id: 'v5', category: 'numbers-math', en: 'Multiplication', vi: 'Phép nhân', phonetic: '/ˌmʌl.tɪ.plɪˈkeɪ.ʃən/', exampleEn: 'Practice your multiplication table.', exampleVi: 'Hãy luyện tập bảng nhân.', iconSymbol: '×' },
  { id: 'v6', category: 'numbers-math', en: 'Division', vi: 'Phép chia', phonetic: '/dɪˈvɪʒ.ən/', exampleEn: 'Division shares into equal groups.', exampleVi: 'Phép chia chia thành các nhóm bằng nhau.', iconSymbol: '÷' },
  { id: 'v7', category: 'numbers-math', en: 'Remainder', vi: 'Số dư', phonetic: '/rɪˈmeɪn.dər/', exampleEn: '17 divided by 5 leaves remainder 2.', exampleVi: '17 chia 5 còn dư 2.', iconSymbol: 'R' },
  { id: 'v8', category: 'numbers-math', en: 'Expression', vi: 'Biểu thức', phonetic: '/ɪkˈspreʃ.ən/', exampleEn: 'Find the value of the expression.', exampleVi: 'Tính giá trị của biểu thức.', iconSymbol: '()' },
  { id: 'v9', category: 'numbers-math', en: 'One half', vi: 'Một phần hai (1/2)', phonetic: '/wʌn hɑːf/', exampleEn: 'One half of 16 is 8.', exampleVi: 'Một phần hai của 16 là 8.', iconSymbol: '½' },

  // Shapes & Measurement
  { id: 'v10', category: 'shapes-measurement', en: 'Midpoint', vi: 'Trung điểm', phonetic: '/ˈmɪd.pɔɪnt/', exampleEn: 'M is the midpoint of segment AB.', exampleVi: 'M là trung điểm của đoạn thẳng AB.', iconSymbol: '•' },
  { id: 'v11', category: 'shapes-measurement', en: 'Circle', vi: 'Hình tròn', phonetic: '/ˈsɜː.kəl/', exampleEn: 'Draw a circle with a compass.', exampleVi: 'Vẽ hình tròn bằng compa.', iconSymbol: '◯' },
  { id: 'v12', category: 'shapes-measurement', en: 'Radius', vi: 'Bán kính', phonetic: '/ˈreɪ.di.əs/', exampleEn: 'The radius is half the diameter.', exampleVi: 'Bán kính bằng một nửa đường kính.', iconSymbol: 'r' },
  { id: 'v13', category: 'shapes-measurement', en: 'Right angle', vi: 'Góc vuông', phonetic: '/raɪt ˈæŋ.ɡəl/', exampleEn: 'A square has four right angles.', exampleVi: 'Hình vuông có bốn góc vuông.', iconSymbol: '∟' },
  { id: 'v14', category: 'shapes-measurement', en: 'Cube', vi: 'Khối lập phương', phonetic: '/kjuːb/', exampleEn: 'A cube has six square faces.', exampleVi: 'Khối lập phương có 6 mặt hình vuông.', iconSymbol: '⬡' },
  { id: 'v15', category: 'shapes-measurement', en: 'Millimetre', vi: 'Mi-li-mét (mm)', phonetic: '/ˈmɪl.ɪ.miː.tər/', exampleEn: '1 centimetre equals 10 millimetres.', exampleVi: '1 xăng-ti-mét bằng 10 mi-li-mét.', iconSymbol: 'mm' },
  { id: 'v16', category: 'shapes-measurement', en: 'Gram', vi: 'Gam (g)', phonetic: '/ɡræm/', exampleEn: 'The orange weighs 200 grams.', exampleVi: 'Quả cam nặng 200 gam.', iconSymbol: 'g' },
  { id: 'v17', category: 'shapes-measurement', en: 'Millilitre', vi: 'Mi-li-lít (ml)', phonetic: '/ˈmɪl.ɪ.liː.tər/', exampleEn: 'Drink 200 millilitres of milk.', exampleVi: 'Uống 200 mi-li-lít sữa.', iconSymbol: 'ml' },
  { id: 'v18', category: 'shapes-measurement', en: 'Temperature', vi: 'Nhiệt độ (°C)', phonetic: '/ˈtem.prə.tʃər/', exampleEn: 'The temperature is 26 degrees Celsius.', exampleVi: 'Nhiệt độ là 26 độ C.', iconSymbol: '°C' },

  // School & Classroom
  { id: 'v19', category: 'school-classroom', en: 'Teacher', vi: 'Giáo viên', phonetic: '/ˈtiː.tʃər/', exampleEn: 'Your teacher is Tán Thị Diệp.', exampleVi: 'Giáo viên của các em là cô Tán Thị Diệp.', iconSymbol: 'Aa' },
  { id: 'v20', category: 'school-classroom', en: 'Library', vi: 'Thư viện', phonetic: '/ˈlaɪ.brər.i/', exampleEn: 'We read books in the school library.', exampleVi: 'Chúng em đọc sách ở thư viện trường.', iconSymbol: 'Bk' },
  { id: 'v21', category: 'school-classroom', en: 'Notebook', vi: 'Quyển vở', phonetic: '/ˈnəʊt.bʊk/', exampleEn: 'Write neatly in your notebook.', exampleVi: 'Hãy viết sạch đẹp vào quyển vở.', iconSymbol: 'Nb' },
  { id: 'v22', category: 'school-classroom', en: 'Timetable', vi: 'Thời khóa biểu', phonetic: '/ˈtaɪm.teɪ.bəl/', exampleEn: 'Check your timetable for Monday.', exampleVi: 'Xem thời khóa biểu thứ Hai của em.', iconSymbol: 'Tt' },

  // Family & Friends
  { id: 'v23', category: 'family-friends', en: 'Grandparents', vi: 'Ông bà', phonetic: '/ˈɡræn.peə.rənts/', exampleEn: 'I visit my grandparents in the summer.', exampleVi: 'Em về thăm ông bà vào mùa hè.', iconSymbol: 'Gp' },
  { id: 'v24', category: 'family-friends', en: 'Parents', vi: 'Cha mẹ', phonetic: '/ˈpeə.rənts/', exampleEn: 'My parents love and help me every day.', exampleVi: 'Cha mẹ yêu thương và giúp đỡ em mỗi ngày.', iconSymbol: 'Fm' },
  { id: 'v25', category: 'family-friends', en: 'Best friend', vi: 'Người bạn thân', phonetic: '/best frend/', exampleEn: 'Write three sentences about your best friend.', exampleVi: 'Viết ba câu về người bạn thân của em.', iconSymbol: 'Fr' },
  { id: 'v26', category: 'family-friends', en: 'Loving home', vi: 'Mái nhà yêu thương', phonetic: '/ˈlʌv.ɪŋ həʊm/', exampleEn: 'Our family shares a loving home.', exampleVi: 'Gia đình em sống trong mái nhà yêu thương.', iconSymbol: 'Hm' },

  // Animals & Nature
  { id: 'v27', category: 'animals-nature', en: 'Forest', vi: 'Cánh rừng', phonetic: '/ˈfɒr.ɪst/', exampleEn: 'Sunlight shines through the green forest.', exampleVi: 'Ánh nắng chiếu qua cánh rừng xanh.', iconSymbol: 'Tr' },
  { id: 'v28', category: 'animals-nature', en: 'Ocean / Sea', vi: 'Biển cả', phonetic: '/ˈəʊ.ʃən/', exampleEn: 'My first trip to the sea was exciting.', exampleVi: 'Lần đầu ra biển thật thú vị.', iconSymbol: '≈' },
  { id: 'v29', category: 'animals-nature', en: 'River', vi: 'Dòng sông', phonetic: '/ˈrɪv.ər/', exampleEn: 'The river flows peacefully past the village.', exampleVi: 'Dòng sông chảy êm đềm qua làng.', iconSymbol: '~' },
  { id: 'v30', category: 'animals-nature', en: 'Puppy', vi: 'Chú cún nhỏ', phonetic: '/ˈpʌp.i/', exampleEn: 'Our little puppy waits by the door.', exampleVi: 'Chú cún nhỏ đợi bên ngưỡng cửa.', iconSymbol: 'Pp' },

  // Activities & Feelings
  { id: 'v31', category: 'activities-feelings', en: 'Swimming', vi: 'Bơi lội', phonetic: '/ˈswɪm.ɪŋ/', exampleEn: 'I keep a diary about learning swimming.', exampleVi: 'Em viết nhật kí tập bơi.', iconSymbol: 'Sw' },
  { id: 'v32', category: 'activities-feelings', en: 'Cooking', vi: 'Nấu ăn', phonetic: '/ˈkʊk.ɪŋ/', exampleEn: 'Cooking with Mom is fun.', exampleVi: 'Tập nấu ăn cùng mẹ thật vui.', iconSymbol: 'Ck' },
  { id: 'v33', category: 'activities-feelings', en: 'Proud', vi: 'Tự hào', phonetic: '/praʊd/', exampleEn: 'I feel proud when I solve a hard problem.', exampleVi: 'Em cảm thấy tự hào khi giải được bài khó.', iconSymbol: '★' },
  { id: 'v34', category: 'activities-feelings', en: 'Excited', vi: 'Hào hứng', phonetic: '/ɪkˈsaɪ.tɪd/', exampleEn: 'Students are excited on the first day of school.', exampleVi: 'Học sinh hào hứng trong ngày tựu trường.', iconSymbol: '!' },

  // Community & Experiences
  { id: 'v35', category: 'community-experiences', en: 'Community', vi: 'Cộng đồng', phonetic: '/kəˈmjuː.nə.ti/', exampleEn: 'Everyone helps keep our community clean.', exampleVi: 'Mọi người cùng giữ gìn cộng đồng sạch đẹp.', iconSymbol: 'Cm' },
  { id: 'v36', category: 'community-experiences', en: 'Neighbour', vi: 'Hàng xóm', phonetic: '/ˈneɪ.bər/', exampleEn: 'Our neighbours are kind and helpful.', exampleVi: 'Hàng xóm nhà em rất tốt bụng.', iconSymbol: 'Nb' },
  { id: 'v37', category: 'community-experiences', en: 'Experience', vi: 'Trải nghiệm', phonetic: '/ɪkˈspɪə.ri.əns/', exampleEn: 'Share a wonderful summer experience.', exampleVi: 'Chia sẻ một trải nghiệm mùa hè thú vị.', iconSymbol: 'Ex' },
  { id: 'v38', category: 'community-experiences', en: 'Warm coat', vi: 'Chiếc áo ấm', phonetic: '/wɔːm kəʊt/', exampleEn: 'We share warm coats with friends in winter.', exampleVi: 'Chúng em chia sẻ áo ấm với bạn vùng cao.', iconSymbol: 'Wc' },
];

export const CLASSROOM_COMMANDS: ClassroomCommand[] = [
  { id: 'c1', en: 'Listen', vi: 'Lắng nghe', exampleEn: 'Listen to the teacher carefully.', exampleVi: 'Lắng nghe cô giáo cẩn thận.' },
  { id: 'c2', en: 'Look', vi: 'Quan sát', exampleEn: 'Look at the picture on the screen.', exampleVi: 'Quan sát bức tranh trên màn hình.' },
  { id: 'c3', en: 'Read', vi: 'Đọc', exampleEn: 'Read the passage aloud.', exampleVi: 'Đọc thành tiếng đoạn văn.' },
  { id: 'c4', en: 'Repeat', vi: 'Nhắc lại', exampleEn: 'Repeat the new word after me.', exampleVi: 'Nhắc lại từ mới theo cô nhé.' },
  { id: 'c5', en: 'Write', vi: 'Viết', exampleEn: 'Write three sentences in your notebook.', exampleVi: 'Viết ba câu vào vở của em.' },
  { id: 'c6', en: 'Speak', vi: 'Nói', exampleEn: 'Speak clearly about your family.', exampleVi: 'Nói rõ ràng về gia đình của em.' },
  { id: 'c7', en: 'Choose', vi: 'Chọn', exampleEn: 'Choose the correct answer A, B, C, or D.', exampleVi: 'Chọn đáp án đúng A, B, C hoặc D.' },
  { id: 'c8', en: 'Match', vi: 'Nối', exampleEn: 'Match each calculation with its answer.', exampleVi: 'Nối mỗi phép tính với kết quả đúng.' },
  { id: 'c9', en: 'Circle', vi: 'Khoanh tròn', exampleEn: 'Circle the action words.', exampleVi: 'Khoanh tròn các từ chỉ hoạt động.' },
  { id: 'c10', en: 'Underline', vi: 'Gạch chân', exampleEn: 'Underline the comparison image.', exampleVi: 'Gạch chân hình ảnh so sánh.' },
  { id: 'c11', en: 'Calculate', vi: 'Tính toán', exampleEn: 'Calculate: 125 + 234 = ?', exampleVi: 'Tính: 125 + 234 = ?' },
  { id: 'c12', en: 'Multiply', vi: 'Nhân', exampleEn: 'Multiply 24 by 3.', exampleVi: 'Nhân 24 với 3.' },
  { id: 'c13', en: 'Divide', vi: 'Chia', exampleEn: 'Divide 72 by 8.', exampleVi: 'Chia 72 cho 8.' },
  { id: 'c14', en: 'Measure', vi: 'Đo', exampleEn: 'Measure the pencil in millimetres.', exampleVi: 'Đo chiếc bút chì bằng mi-li-mét.' },
  { id: 'c15', en: 'Compare', vi: 'So sánh', exampleEn: 'Compare 6 cm and 65 mm.', exampleVi: 'So sánh 6 cm và 65 mm.' },
  { id: 'c16', en: 'Complete', vi: 'Hoàn thành', exampleEn: 'Complete the missing numbers in the table.', exampleVi: 'Hoàn thành các số còn thiếu trong bảng.' },
  { id: 'c17', en: 'Explain', vi: 'Giải thích', exampleEn: 'Explain how you found the answer.', exampleVi: 'Giải thích cách em tìm ra đáp án.' },
  { id: 'c18', en: 'Check your answer', vi: 'Kiểm tra đáp án', exampleEn: 'Check your answer before submitting.', exampleVi: 'Kiểm tra đáp án trước khi nộp bài.' },
  { id: 'c19', en: 'Try again', vi: 'Thử lại', exampleEn: 'Try again! You can do it!', exampleVi: 'Thử lại nhé! Em làm được mà!' },
];
