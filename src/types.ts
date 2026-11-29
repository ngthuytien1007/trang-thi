export type UiLang = 'vi' | 'zh';
export type UserRole = 'student' | 'admin';

export interface UserAccount {
  username: string;
  fullName: string;
  role: UserRole;
  assignedCourses: string[]; // ['*'] cho admin hoặc danh sách courseId cụ thể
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
  section?: string; // Chương / Phần giống Udemy
  title: string;
  subtitle: string;
  duration?: string;
  videoUrl?: string; // Hỗ trợ YouTube, Google Drive, .mp4
  summaryNotes?: string;
  vocab: VocabItem[];
  dialogues?: DialogueItem[];
  quizzes: QuizItem[];
}

export interface CourseData {
  courseId: string;
  directionLabel: string; // VD: "Tiếng Việt → 中文" hoặc "中文 → Tiếng Việt"
  levelTag: string;
  title: string;
  description: string;
  uiLang: UiLang;
  speechLang: string;
  hasHanziPractice: boolean;
  lessons: Lesson[];
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number;
  totalQuestions: number;
  lastUpdated: string;
}

export type ProgressMap = Record<string, LessonProgress>;
