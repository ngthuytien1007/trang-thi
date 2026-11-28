import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Volume2,
  BookOpen,
  PenTool,
  HelpCircle,
  Headphones,
} from 'lucide-react';
import zhForViRaw from './data/zh-for-vi.json';
import viForZhRaw from './data/vi-for-zh.json';
import viLocales from './locales/vi.json';
import zhLocales from './locales/zh.json';
import {
  CourseData,
  CourseId,
  Lesson,
  ProgressMap,
} from './types';
import { Header } from './components/Header';
import { Flashcard } from './components/Flashcard';
import { HanziPad } from './components/HanziPad';
import { AudioQuiz } from './components/AudioQuiz';
import { SubmitModal } from './components/SubmitModal';
import { LessonEditor } from './components/LessonEditor';
import { playPronunciation, stopAllAudio } from './utils/audio';
import { fetchCoursesFromSheet } from './utils/sheetSync';

const DEFAULT_COURSES: Record<CourseId, CourseData> = {
  'zh-for-vi': zhForViRaw as CourseData,
  'vi-for-zh': viForZhRaw as CourseData,
};

const STORAGE_COURSES_KEY = 'mvp_custom_courses_v1';

const LOCALES: Record<'vi' | 'zh', Record<string, string>> = {
  vi: viLocales,
  zh: zhLocales,
};

export function App() {
  const [courses, setCourses] = useState<Record<CourseId, CourseData>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_COURSES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed['zh-for-vi'] && parsed['vi-for-zh']) {
          return parsed;
        }
      }
    } catch {
      // Fallback to bundled JSON
    }
    return DEFAULT_COURSES;
  });

  const [isSyncing, setIsSyncing] = useState(false);

  const [courseId, setCourseId] = useState<CourseId | null>(() => {
    const saved = localStorage.getItem('mvp_selected_course');
    return saved === 'zh-for-vi' || saved === 'vi-for-zh' ? saved : null;
  });

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'vocab' | 'practice' | 'quiz'>('vocab');
  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem('mvp_lesson_progress');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [submitModal, setSubmitModal] = useState<{
    open: boolean;
    score: number;
    total: number;
  }>({ open: false, score: 0, total: 0 });

  const syncFromSheet = useCallback(async () => {
    setIsSyncing(true);
    try {
      const remote = await fetchCoursesFromSheet();
      setCourses((prev) => {
        const next: Record<CourseId, CourseData> = {
          'zh-for-vi': remote['zh-for-vi'] || prev['zh-for-vi'],
          'vi-for-zh': remote['vi-for-zh'] || prev['vi-for-zh'],
        };
        localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(next));
        return next;
      });
    } catch {
      // Giữ dữ liệu cache/mặc định nếu chưa cấu hình Sheet hoặc mất mạng
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncFromSheet();
  }, [syncFromSheet]);

  useEffect(() => {
    localStorage.setItem('mvp_lesson_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(courses));
  }, [courses]);

  const handleUpdateCourse = (targetId: CourseId, updated: CourseData) => {
    setCourses((prev) => ({
      ...prev,
      [targetId]: updated,
    }));
  };

  const handleResetDefaults = (targetId: CourseId) => {
    setCourses((prev) => ({
      ...prev,
      [targetId]: DEFAULT_COURSES[targetId],
    }));
  };

  const handleSelectCourse = (id: CourseId) => {
    stopAllAudio();
    setCourseId(id);
    setActiveLessonId(null);
    setActiveTab('vocab');
    localStorage.setItem('mvp_selected_course', id);
  };

  const handleSwitchCourse = () => {
    stopAllAudio();
    setCourseId(null);
    setActiveLessonId(null);
    localStorage.removeItem('mvp_selected_course');
  };

  const currentCourse = courseId ? courses[courseId] : null;
  const labels = currentCourse ? LOCALES[currentCourse.uiLang] : LOCALES.vi;

  const activeLesson: Lesson | undefined = currentCourse?.lessons.find(
    (l) => l.id === activeLessonId
  );

  const handleCompleteQuiz = (score: number, total: number) => {
    if (!courseId || !activeLesson) return;
    const key = `${courseId}:${activeLesson.id}`;
    setProgress((prev) => {
      const existing = prev[key];
      const bestScore = existing ? Math.max(existing.bestScore, score) : score;
      return {
        ...prev,
        [key]: {
          completed: true,
          bestScore,
          totalQuestions: total,
          lastUpdated: new Date().toISOString(),
        },
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1C1B19] flex flex-col">
      <Header
        courseId={courseId}
        labels={labels}
        isEditorOpen={isEditorOpen}
        isSyncing={isSyncing}
        onSyncNow={syncFromSheet}
        onToggleEditor={() => {
          stopAllAudio();
          setIsEditorOpen((prev) => !prev);
        }}
        onSwitchCourse={handleSwitchCourse}
        onGoHome={() => {
          stopAllAudio();
          setIsEditorOpen(false);
          setActiveLessonId(null);
        }}
      />

      <main className="flex-1 w-full max-w-xl mx-auto p-6">
        {isEditorOpen ? (
          <LessonEditor
            courses={courses}
            initialCourseId={courseId || 'zh-for-vi'}
            onUpdateCourse={handleUpdateCourse}
            onResetDefaults={handleResetDefaults}
            onClose={() => setIsEditorOpen(false)}
          />
        ) : (
          <>
            {/* MÀN HÌNH 1: CHỌN CHIỀU HỌC */}
            {!currentCourse && (
              <div className="space-y-6 pt-4">
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold text-[#1C1B19] tracking-tight">
                    {LOCALES.vi.selectCourseTitle} / {LOCALES.zh.selectCourseTitle}
                  </h1>
                  <p className="text-sm text-[#6E6A63] leading-relaxed">
                    {LOCALES.vi.selectCourseDesc}
                  </p>
                </div>

                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={() => handleSelectCourse('zh-for-vi')}
                    className="btn-tactile w-full bg-white rounded-lg p-6 text-left hover:border-[#B83B33] flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#B83B33]">
                        Tiếng Việt → 中文
                      </span>
                      <h2 className="text-lg font-semibold text-[#1C1B19]">
                        {LOCALES.vi.courseZhForViTitle}
                      </h2>
                      <p className="text-sm text-[#6E6A63] leading-relaxed">
                        {LOCALES.vi.courseZhForViSub}
                      </p>
                    </div>
                    <ChevronRight
                      className="w-5 h-5 text-[#6E6A63] shrink-0 mt-1"
                      strokeWidth={1.5}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectCourse('vi-for-zh')}
                    className="btn-tactile w-full bg-white rounded-lg p-6 text-left hover:border-[#B83B33] flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#B83B33]">
                        中文 → Tiếng Việt
                      </span>
                      <h2 className="text-lg font-semibold text-[#1C1B19]">
                        {LOCALES.zh.courseViForZhTitle}
                      </h2>
                      <p className="text-sm text-[#6E6A63] leading-relaxed">
                        {LOCALES.zh.courseViForZhSub}
                      </p>
                    </div>
                    <ChevronRight
                      className="w-5 h-5 text-[#6E6A63] shrink-0 mt-1"
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* MÀN HÌNH 2: DANH SÁCH BÀI HỌC */}
            {currentCourse && !activeLesson && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <span className="text-xs font-medium text-[#B83B33]">
                    {currentCourse.courseId === 'zh-for-vi'
                      ? 'Tiếng Trung cho người Việt'
                      : '越南语学习课程'}
                  </span>
                  <h1 className="text-xl font-bold text-[#1C1B19]">
                    {labels.lessonsHeading}
                  </h1>
                </div>

                <div className="space-y-3">
                  {currentCourse.lessons.map((lesson) => {
                    const key = `${currentCourse.courseId}:${lesson.id}`;
                    const record = progress[key];

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => {
                          stopAllAudio();
                          setActiveLessonId(lesson.id);
                          setActiveTab('vocab');
                        }}
                        className="btn-tactile w-full bg-white rounded-lg p-5 text-left hover:border-[#B83B33] flex items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            {record?.completed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2A6F5E]">
                                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                {labels.completedBadge}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs text-[#6E6A63]">
                                <Circle className="w-3.5 h-3.5" strokeWidth={1.5} />
                                {labels.notStartedBadge}
                              </span>
                            )}

                            {record && (
                              <span className="text-xs text-[#6E6A63]">
                                • {labels.bestScoreLabel}:{' '}
                                <strong className="text-[#1C1B19]">
                                  {record.bestScore}/{record.totalQuestions}
                                </strong>
                              </span>
                            )}
                          </div>

                          <h2 className="text-base font-semibold text-[#1C1B19]">
                            {lesson.title}
                          </h2>
                          <p className="text-xs text-[#6E6A63] leading-relaxed">
                            {lesson.subtitle}
                          </p>
                        </div>

                        <ChevronRight
                          className="w-5 h-5 text-[#6E6A63] shrink-0"
                          strokeWidth={1.5}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MÀN HÌNH 3: CHI TIẾT BÀI HỌC 3 TAB */}
            {currentCourse && activeLesson && (
              <div className="space-y-6">
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      setActiveLessonId(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6A63] hover:text-[#1C1B19] mb-3"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{labels.backToLessons}</span>
                  </button>

                  <h1 className="text-lg font-bold text-[#1C1B19]">
                    {activeLesson.title}
                  </h1>
                  <p className="text-xs text-[#6E6A63] mt-0.5">
                    {activeLesson.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-lg border border-[#E6E2DA]">
                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      setActiveTab('vocab');
                    }}
                    className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      activeTab === 'vocab'
                        ? 'bg-[#B83B33] text-white'
                        : 'text-[#6E6A63] hover:text-[#1C1B19]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{labels.tabVocab}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      setActiveTab('practice');
                    }}
                    className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      activeTab === 'practice'
                        ? 'bg-[#B83B33] text-white'
                        : 'text-[#6E6A63] hover:text-[#1C1B19]'
                    }`}
                  >
                    {currentCourse.courseId === 'zh-for-vi' ? (
                      <PenTool className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <Headphones className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                    <span>{labels.tabPractice}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      setActiveTab('quiz');
                    }}
                    className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                      activeTab === 'quiz'
                        ? 'bg-[#B83B33] text-white'
                        : 'text-[#6E6A63] hover:text-[#1C1B19]'
                    }`}
                  >
                    <HelpCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{labels.tabQuiz}</span>
                  </button>
                </div>

                {activeTab === 'vocab' && (
                  <Flashcard
                    vocabList={activeLesson.vocab}
                    courseId={currentCourse.courseId}
                    speechLang={currentCourse.speechLang}
                    labels={labels}
                  />
                )}

                {activeTab === 'practice' && (
                  <>
                    {currentCourse.courseId === 'zh-for-vi' ? (
                      <HanziPad vocabList={activeLesson.vocab} labels={labels} />
                    ) : (
                      <div className="space-y-3">
                        {(activeLesson.dialogues || []).map((item, idx) => (
                          <div
                            key={idx}
                            className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#B83B33]">
                                {item.speaker}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    playPronunciation({
                                      audioUrl: item.audioUrl,
                                      fallbackText: item.text,
                                      lang: currentCourse.speechLang,
                                      rate: 1.0,
                                    })
                                  }
                                  className="btn-tactile bg-[#F8F7F4] px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1"
                                >
                                  <Volume2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  <span>{labels.listenNormal}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    playPronunciation({
                                      audioUrl: item.audioUrl,
                                      fallbackText: item.text,
                                      lang: currentCourse.speechLang,
                                      rate: 0.75,
                                    })
                                  }
                                  className="btn-tactile bg-[#F8F7F4] px-2.5 py-1 rounded-md text-xs font-medium"
                                >
                                  {labels.listenSlow}
                                </button>
                              </div>
                            </div>

                            <p className="text-base font-semibold text-[#1C1B19]">
                              {item.text}
                            </p>
                            <p className="text-xs text-[#6E6A63]">{item.phonetic}</p>
                            <p className="text-sm text-[#1C1B19]/85 pt-1 border-t border-[#E6E2DA]">
                              {item.translation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {activeTab === 'quiz' && (
                  <AudioQuiz
                    quizzes={activeLesson.quizzes}
                    courseId={currentCourse.courseId}
                    speechLang={currentCourse.speechLang}
                    labels={labels}
                    onCompleteQuiz={handleCompleteQuiz}
                    onOpenSubmitModal={(score, total) =>
                      setSubmitModal({ open: true, score, total })
                    }
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      {currentCourse && activeLesson && (
        <SubmitModal
          isOpen={submitModal.open}
          onClose={() => setSubmitModal((prev) => ({ ...prev, open: false }))}
          courseId={currentCourse.courseId}
          lessonId={activeLesson.id}
          score={submitModal.score}
          total={submitModal.total}
          labels={labels}
        />
      )}
    </div>
  );
}

export default App;
