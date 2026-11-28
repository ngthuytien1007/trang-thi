export type CourseId = 'zh-for-vi' | 'vi-for-zh';
export type UiLang = 'vi' | 'zh';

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
}

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  audioUrl?: string;
  vocab: VocabItem[];
  dialogues?: DialogueItem[];
  quizzes: QuizItem[];
}

export interface CourseData {
  courseId: CourseId;
  uiLang: UiLang;
  speechLang: string;
  lessons: Lesson[];
}

export interface LessonProgress {
  completed: boolean;
  bestScore: number;
  totalQuestions: number;
  lastUpdated: string;
}

export type ProgressMap = Record<string, LessonProgress>;
