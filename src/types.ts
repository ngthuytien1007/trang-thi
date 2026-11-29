export type UiLang = 'vi' | 'zh';
export type UserRole = 'student' | 'admin' | 'guest';

export interface UserAccount {
  username: string;
  password?: string;
  fullName: string;
  role: UserRole;
  contact?: string; // SĐT / Zalo / WeChat
  notes?: string; // Ghi chú trình độ / mục tiêu / học phí
  assignedCourses: string[]; // ['*'] cho admin, [] cho học thử, hoặc ['zh-comm-vi', ...]
  createdAt?: string;
}

export interface VocabItem {
  target: string;
  phonetic: string;
  meaning: string;
  example?: string;
  examplePhonetic?: string;
  exampleMeaning?: string;
  audioUrl?: string;
  enableWriting: boolean;
}

export interface DialogueItem {
  speaker: string;
  text: string;
  phonetic: string;
  translation: string;
  audioUrl?: string;
}

export interface QuizItem {
  type: 'listening' | 'reading';
  question: string;
  promptText?: string;
  audioClip?: string;
  speechText?: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface Lesson {
  id: string;
  section?: string;
  title: string;
  subtitle: string;
  duration?: string;
  videoUrl?: string;
  summaryNotes?: string;
  isFreePreview?: boolean; // Cho phép học thử miễn phí không cần mở khóa
  isHidden?: boolean; // Ẩn bài học (nháp) đối với học viên
  vocab: VocabItem[];
  dialogues?: DialogueItem[];
  quizzes: QuizItem[];
}

export interface CourseData {
  courseId: string;
  directionLabel: string;
  levelTag: string;
  title: string;
  description: string;
  uiLang: UiLang;
  speechLang: string;
  hasHanziPractice: boolean;
  price?: number; // Giá bán lẻ VNĐ
  originalPrice?: number;
  relatedCourseIds?: string[]; // Gợi ý khóa học tiếp theo / liên quan
  isHidden?: boolean; // Ẩn khóa học đối với học viên
  lessons: Lesson[];
}

export interface CourseCombo {
  comboId: string;
  badge: string;
  title: string;
  description: string;
  courseIds: string[];
  comboPrice: number;
  originalTotalPrice: number;
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number;
  totalQuestions: number;
  lastUpdated: string;
}

export type ProgressMap = Record<string, LessonProgress>;

export interface ScoreReportRow {
  timestamp: string;
  username: string;
  studentName: string;
  courseId: string;
  lessonId: string;
  score: string;
  wrongDetails: string;
}
