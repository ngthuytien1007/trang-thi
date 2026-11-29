import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  PlayCircle,
  BookOpen,
  PenTool,
  Headphones,
  HelpCircle,
  Volume2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  Sparkles,
} from 'lucide-react';
import { CourseData, Lesson, ProgressMap, UserAccount } from '../types';
import { parseVideoSource } from '../utils/video';
import { playPronunciation, stopAllAudio } from '../utils/audio';
import { Flashcard } from '../components/Flashcard';
import { HanziPad } from '../components/HanziPad';
import { AudioQuiz } from '../components/AudioQuiz';

interface ClassroomPageProps {
  user: UserAccount;
  course: CourseData;
  allCourses: CourseData[];
  progress: ProgressMap;
  labels: Record<string, string>;
  onMarkLessonComplete: (lessonId: string, score?: number, total?: number, wrong?: string) => void;
  onOpenUpgrade: () => void;
  onSwitchCourse: (courseId: string) => void;
  onBackToCourses: () => void;
}

export const ClassroomPage: React.FC<ClassroomPageProps> = ({
  user,
  course,
  allCourses,
  progress,
  labels,
  onMarkLessonComplete,
  onOpenUpgrade,
  onSwitchCourse,
  onBackToCourses,
}) => {
  const isAdmin = user.role === 'admin';
  const lessons = course.lessons.filter((l) => isAdmin || !l.isHidden);

  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'vocab' | 'practice' | 'quiz'>('vocab');

  const activeLesson: Lesson = lessons[activeLessonIdx] || lessons[0];
  const hasFullAccess =
    isAdmin ||
    user.assignedCourses.includes('*') ||
    user.assignedCourses.includes(course.courseId);

  const isLessonUnlocked = (lesson: Lesson, idx: number) =>
    hasFullAccess || lesson.isFreePreview === true || idx === 0;

  const currentUnlocked = isLessonUnlocked(activeLesson, activeLessonIdx);
  const parsedVideo = parseVideoSource(activeLesson?.videoUrl);

  const completedCount = lessons.filter(
    (l) => progress[`${user.username}:${course.courseId}:${l.id}`]?.completed
  ).length;
  const progressPercent =
    lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const isCurrentCompleted = Boolean(
    progress[`${user.username}:${course.courseId}:${activeLesson.id}`]?.completed
  );

  const handleSelectLesson = (idx: number) => {
    const target = lessons[idx];
    if (!target) return;
    if (!isLessonUnlocked(target, idx)) {
      onOpenUpgrade();
      return;
    }
    stopAllAudio();
    setActiveLessonIdx(idx);
    setActiveTab('vocab');
  };

  // Gợi ý khóa học liên quan ở bài cuối
  const relatedCourses = allCourses.filter(
    (c) => (course.relatedCourseIds || []).includes(c.courseId) && !c.isHidden
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Breadcrumb Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E2DA] pb-4">
        <div>
          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              onBackToCourses();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6A63] hover:text-[#1C1B19] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{labels.backToCourses}</span>
          </button>
          <h1 className="text-lg font-bold text-[#1C1B19]">{course.title}</h1>
        </div>

        <div className="flex items-center gap-3 bg-white border border-[#E6E2DA] px-3.5 py-2 rounded-md self-start sm:self-auto">
          <div className="text-xs">
            <span className="text-[#6E6A63]">{labels.courseProgressLabel}: </span>
            <strong className="text-[#1C1B19]">
              {completedCount}/{lessons.length} ({progressPercent}%)
            </strong>
          </div>
          <div className="w-20 h-1.5 bg-[#E6E2DA] rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#B83B33] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bố cục 2 cột chuẩn Udemy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {!currentUnlocked ? (
            <div className="bg-white border border-[#E6E2DA] rounded-lg p-8 text-center space-y-4">
              <Lock className="w-8 h-8 text-[#B83B33] mx-auto" strokeWidth={1.5} />
              <h2 className="text-lg font-bold text-[#1C1B19]">
                Bài học này dành cho học viên đã mở khóa
              </h2>
              <p className="text-xs text-[#6E6A63] max-w-md mx-auto leading-relaxed">
                Bạn đã trải nghiệm xong phần học thử. Hãy mở khóa toàn bộ giáo trình hoặc đăng ký gói Combo tiết kiệm 35% để học tiếp.
              </p>
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="btn-tactile bg-[#B83B33] text-white border-[#962D26] px-5 py-2.5 rounded-md text-xs font-semibold"
              >
                Xem gói mở khóa & Combo ưu đãi
              </button>
            </div>
          ) : (
            <>
              {/* Video Player */}
              {parsedVideo.kind !== 'none' && (
                <div className="bg-[#1C1B19] border border-[#E6E2DA] rounded-lg overflow-hidden aspect-video">
                  {parsedVideo.kind === 'mp4' ? (
                    <video
                      key={parsedVideo.directUrl}
                      src={parsedVideo.directUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <iframe
                      key={parsedVideo.embedUrl}
                      src={parsedVideo.embedUrl}
                      title={activeLesson.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  )}
                </div>
              )}

              {/* Tiêu đề & Ghi chú bài giảng */}
              <div className="bg-white border border-[#E6E2DA] rounded-lg p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    {activeLesson.section && (
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B83B33]">
                        {activeLesson.section}
                      </span>
                    )}
                    <h2 className="text-lg font-bold text-[#1C1B19]">
                      {activeLesson.title}
                    </h2>
                    <p className="text-xs text-[#6E6A63] leading-relaxed">
                      {activeLesson.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onMarkLessonComplete(activeLesson.id)}
                    className={`btn-tactile px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 shrink-0 self-start ${
                      isCurrentCompleted
                        ? 'bg-[#2A6F5E]/10 border-[#2A6F5E] text-[#2A6F5E]'
                        : 'bg-[#F8F7F4] text-[#1C1B19]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {isCurrentCompleted ? labels.completedStatus : labels.markCompletedBtn}
                    </span>
                  </button>
                </div>

                {activeLesson.summaryNotes && (
                  <div className="pt-3 border-t border-[#E6E2DA] text-xs text-[#1C1B19]/85 bg-[#F8F7F4] p-3.5 rounded-md leading-relaxed">
                    {activeLesson.summaryNotes}
                  </div>
                )}
              </div>

              {/* 3 Tab học tập */}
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
                  {course.hasHanziPractice ? (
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
                  isChineseTarget={course.hasHanziPractice}
                  speechLang={course.speechLang}
                  labels={labels}
                />
              )}

              {activeTab === 'practice' && (
                <>
                  {course.hasHanziPractice ? (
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
                                    lang: course.speechLang,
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
                                    lang: course.speechLang,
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
                  user={user}
                  courseId={course.courseId}
                  lessonId={activeLesson.id}
                  quizzes={activeLesson.quizzes}
                  isChineseTarget={course.hasHanziPractice}
                  speechLang={course.speechLang}
                  labels={labels}
                  onCompleteQuiz={(score, total, wrongSummary) =>
                    onMarkLessonComplete(activeLesson.id, score, total, wrongSummary)
                  }
                />
              )}

              {/* Gợi ý khóa học liên quan khi ở bài cuối hoặc chưa mở toàn khóa */}
              {relatedCourses.length > 0 && (
                <div className="bg-white border border-[#E6E2DA] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#B83B33]">
                      <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                      Lộ trình học tiếp gợi ý
                    </span>
                    <p className="text-xs font-semibold text-[#1C1B19]">
                      {relatedCourses[0].title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSwitchCourse(relatedCourses[0].courseId)}
                    className="btn-tactile bg-[#F8F7F4] px-3 py-2 rounded-md text-xs font-medium text-[#1C1B19] hover:border-[#B83B33] shrink-0"
                  >
                    Xem khóa liên quan
                  </button>
                </div>
              )}

              {/* Nút Bài trước / Bài tiếp theo */}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={activeLessonIdx === 0}
                  onClick={() => handleSelectLesson(activeLessonIdx - 1)}
                  className="btn-tactile bg-white px-4 py-2 rounded-md text-xs font-medium text-[#1C1B19] flex items-center gap-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4 text-[#6E6A63]" strokeWidth={1.5} />
                  <span>{labels.prevLessonBtn}</span>
                </button>

                <button
                  type="button"
                  disabled={activeLessonIdx >= lessons.length - 1}
                  onClick={() => handleSelectLesson(activeLessonIdx + 1)}
                  className="btn-tactile bg-white px-4 py-2 rounded-md text-xs font-medium text-[#1C1B19] flex items-center gap-1.5 disabled:opacity-40"
                >
                  <span>{labels.nextLessonBtn}</span>
                  <ChevronRight className="w-4 h-4 text-[#6E6A63]" strokeWidth={1.5} />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Cột Danh mục bài giảng bên phải */}
        <aside className="lg:col-span-4 bg-white border border-[#E6E2DA] rounded-lg overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3.5 border-b border-[#E6E2DA] bg-[#F8F7F4]/60 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1B19]">
              {labels.curriculumTitle}
            </h3>
            <span className="text-xs text-[#6E6A63]">
              {completedCount}/{lessons.length}
            </span>
          </div>

          <div className="divide-y divide-[#E6E2DA] max-h-[540px] overflow-y-auto">
            {lessons.map((lesson, idx) => {
              const isCurrent = idx === activeLessonIdx;
              const unlocked = isLessonUnlocked(lesson, idx);
              const record = progress[`${user.username}:${course.courseId}:${lesson.id}`];

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(idx)}
                  className={`w-full text-left p-4 transition-colors flex items-start gap-3 ${
                    isCurrent
                      ? 'bg-[#B83B33]/[0.06] border-l-[3px] border-l-[#B83B33]'
                      : 'hover:bg-[#F8F7F4]'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {!unlocked ? (
                      <Lock className="w-4 h-4 text-[#6E6A63]" strokeWidth={1.5} />
                    ) : record?.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2A6F5E]" strokeWidth={1.5} />
                    ) : isCurrent ? (
                      <PlayCircle className="w-4 h-4 text-[#B83B33]" strokeWidth={1.5} />
                    ) : (
                      <Circle className="w-4 h-4 text-[#6E6A63]" strokeWidth={1.5} />
                    )}
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <p
                      className={`text-xs font-semibold leading-snug ${
                        isCurrent ? 'text-[#B83B33]' : 'text-[#1C1B19]'
                      }`}
                    >
                      {lesson.title}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E6A63]">
                      {lesson.duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" strokeWidth={1.5} />
                          {lesson.duration}
                        </span>
                      )}
                      {!hasFullAccess && unlocked && (
                        <span className="text-[#2A6F5E] font-medium">• Học thử</span>
                      )}
                      {record && record.totalQuestions > 0 && (
                        <span>
                          • Điểm:{' '}
                          <strong className="text-[#1C1B19]">
                            {record.bestScore}/{record.totalQuestions}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {!hasFullAccess && (
            <div className="p-4 bg-[#F8F7F4] border-t border-[#E6E2DA]">
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="btn-tactile w-full bg-[#B83B33] text-white border-[#962D26] py-2 px-3 rounded-md text-xs font-semibold"
              >
                Mở khóa toàn bộ khóa học
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
