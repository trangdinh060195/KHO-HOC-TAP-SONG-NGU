export const TEACHER_IDENTITY = {
  fullNameUpper: 'TÁN THỊ DIỆP',
  fullNameTitle: 'Tán Thị Diệp',
  roleLabelVi: 'Giáo viên phụ trách',
  roleLabelEn: 'Teacher',
  bioVi: 'Giáo viên đồng hành cùng các em trên hành trình khám phá tri thức.',
  signatureEn: 'Your teacher – Tán Thị Diệp',
  className: 'Lớp 3A – Trường Tiểu học',
  schoolYear: 'Năm học 2026 – 2027',
  curriculumLabel: 'Chương trình GDPT 2018 · Bộ sách Kết nối tri thức với cuộc sống (Tập 1)',
  websiteName: 'MATH & VIETNAMESE ADVENTURE 3',
  websiteSubtitleVi: 'CÙNG HỌC TOÁN – KHÁM PHÁ TIẾNG VIỆT',
  websiteSubtitleEn: 'Learn Math – Explore Vietnamese',
  schedule: [
    { day: 'Thứ Hai – Thứ Sáu', subject: 'Toán 3 (5 tiết/tuần)', focus: 'Số học, Bảng nhân chia, Hình học & Đo lường' },
    { day: 'Thứ Hai – Thứ Sáu', subject: 'Tiếng Việt 3 (7 tiết/tuần)', focus: 'Đọc hiểu, Luyện từ & câu, Viết, Nói & Nghe' },
    { day: 'Hằng ngày', subject: 'Tích hợp Tiếng Anh A1 & Thử thách ngày', focus: 'Từ vựng song ngữ, phát âm & trò chơi tư duy' },
  ],
} as const;

export const VISUAL_ASSETS = {
  teacherPortrait: '/src/assets/images/teacher_tan_thi_diep_1796936545758.jpg',
  heroCampus: '/src/assets/images/hero_adventure_campus_1796936548707.jpg',
  robotMathy: '/src/assets/images/robot_mathy_mascot_1796936548352.jpg',
  mathBanner: '/src/assets/images/math_adventure_banner_1796936549065.jpg',
  vietnameseBanner: '/src/assets/images/vietnamese_adventure_banner_1796936549293.jpg',
} as const;

export const POSITIVE_FEEDBACK = [
  { vi: 'Chính xác rồi!', en: 'Excellent!' },
  { vi: 'Em làm rất tốt!', en: 'Well done!' },
  { vi: 'Tuyệt vời lắm!', en: 'Great job!' },
];

export const RETRY_FEEDBACK = [
  { vi: 'Em hãy thử lại nhé!', en: 'Try again!' },
  { vi: 'Không sao, chúng mình cùng tìm hiểu lại nào!', en: "It's okay, let's learn together!" },
];
