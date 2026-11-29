import React, { useState } from 'react';
import {
  BookOpen,
  PlayCircle,
  CheckCircle2,
  Layers,
  Sparkles,
  Unlock,
  EyeOff,
} from 'lucide-react';
import { CourseCombo, CourseData, ProgressMap, UserAccount } from '../types';

interface CourseCatalogPageProps {
  user: UserAccount;
  courses: CourseData[];
  combos: CourseCombo[];
  progress: ProgressMap;
  labels: Record<string, string>;
  onSelectCourse: (courseId: string) => void;
  onOpenUpgradeForCourse: (course: CourseData) => void;
}

export const CourseCatalogPage: React.FC<CourseCatalogPageProps> = ({
  user,
  courses,
  combos,
  progress,
  labels,
  onSelectCourse,
  onOpenUpgradeForCourse,
}) => {
  const [filterDirection, setFilterDirection] = useState<'all' | 'vi' | 'zh'>('all');

  const isAdmin = user.role === 'admin';
  const visibleCourses = courses.filter((c) => isAdmin || !c.isHidden);

  const displayedCourses = visibleCourses.filter((c) => {
    if (filterDirection === 'all') return true;
    return c.uiLang === filterDirection;
  });

  const hasFullCourseAccess = (courseId: string) => {
    if (isAdmin || user.assignedCourses.includes('*')) return true;
    return user.assignedCourses.includes(courseId);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header & Bộ lọc chiều học */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2DA] pb-5">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#B83B33]">
            Xin chào, {user.fullName}
          </span>
          <h1 className="text-2xl font-bold text-[#1C1B19] tracking-tight">
            {labels.myCoursesHeading}
          </h1>
          <p className="text-sm text-[#6E6A63]">{labels.myCoursesSub}</p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-md border border-[#E6E2DA] self-start">
          <button
            type="button"
            onClick={() => setFilterDirection('all')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              filterDirection === 'all'
                ? 'bg-[#B83B33] text-white'
                : 'text-[#6E6A63] hover:text-[#1C1B19]'
            }`}
          >
            Tất cả ({visibleCourses.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterDirection('vi')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              filterDirection === 'vi'
                ? 'bg-[#B83B33] text-white'
                : 'text-[#6E6A63] hover:text-[#1C1B19]'
            }`}
          >
            Học Tiếng Trung
          </button>
          <button
            type="button"
            onClick={() => setFilterDirection('zh')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              filterDirection === 'zh'
                ? 'bg-[#B83B33] text-white'
                : 'text-[#6E6A63] hover:text-[#1C1B19]'
            }`}
          >
            学习越南语
          </button>
        </div>
      </div>

      {/* Khu vực Gói Combo Tiết Kiệm */}
      {!isAdmin && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {combos.map((cb) => {
            const firstCourse = visibleCourses.find((c) => c.courseId === cb.courseIds[0]);
            return (
              <div
                key={cb.comboId}
                className="bg-white border border-[#B83B33]/40 rounded-lg p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#B83B33] bg-[#B83B33]/10 px-2.5 py-0.5 rounded">
                    <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                    {cb.badge}
                  </span>
                  <h2 className="text-base font-bold text-[#1C1B19] leading-snug">
                    {cb.title}
                  </h2>
                  <p className="text-xs text-[#6E6A63] leading-relaxed">
                    {cb.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E6E2DA]">
                  <div>
                    <span className="text-lg font-bold text-[#B83B33]">
                      {cb.comboPrice.toLocaleString('vi-VN')}đ
                    </span>
                    <span className="text-xs text-[#6E6A63] line-through ml-2">
                      {cb.originalTotalPrice.toLocaleString('vi-VN')}đ
                    </span>
                  </div>

                  {firstCourse && (
                    <button
                      type="button"
                      onClick={() => onOpenUpgradeForCourse(firstCourse)}
                      className="btn-tactile bg-[#1C1B19] text-white border-[#1C1B19] px-3.5 py-2 rounded-md text-xs font-medium"
                    >
                      Nhận ưu đãi Combo
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Danh sách các khóa học */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {displayedCourses.map((course) => {
          const publicLessons = course.lessons.filter((l) => isAdmin || !l.isHidden);
          const totalLessons = publicLessons.length;
          const completedLessons = publicLessons.filter(
            (l) => progress[`${user.username}:${course.courseId}:${l.id}`]?.completed
          ).length;
          const percent =
            totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
          const unlocked = hasFullCourseAccess(course.courseId);

          return (
            <div
              key={course.courseId}
              className="bg-white border border-[#E6E2DA] rounded-lg p-6 flex flex-col justify-between space-y-5 hover:border-[#DCD7CD] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B83B33]">
                    {course.directionLabel}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {course.isHidden && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#1C1B19] text-white px-2 py-0.5 rounded">
                        <EyeOff className="w-3 h-3" strokeWidth={1.5} />
                        Đang ẩn
                      </span>
                    )}
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2A6F5E] bg-[#2A6F5E]/10 px-2 py-0.5 rounded">
                        <Unlock className="w-3 h-3" strokeWidth={1.5} />
                        Đã mở toàn khóa
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-[#B83B33] bg-[#B83B33]/10 px-2 py-0.5 rounded">
                        Học thử miễn phí Bài 1
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-lg font-bold text-[#1C1B19] leading-snug">
                  {course.title}
                </h2>

                <p className="text-xs text-[#6E6A63] leading-relaxed">
                  {course.description}
                </p>
              </div>

              <div className="space-y-4 pt-3 border-t border-[#E6E2DA]">
                <div className="flex items-center justify-between text-xs text-[#6E6A63]">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {totalLessons} {labels.lessonsCountLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#1C1B19]">
                    {percent === 100 && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2A6F5E]" strokeWidth={1.5} />
                    )}
                    {completedLessons}/{totalLessons} ({percent}%)
                  </span>
                </div>

                <div className="w-full h-1.5 bg-[#E6E2DA] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#B83B33] transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectCourse(course.courseId)}
                    className="btn-tactile flex-1 bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    {completedLessons > 0 ? (
                      <>
                        <PlayCircle className="w-4 h-4" strokeWidth={1.5} />
                        <span>{labels.continueCourseBtn}</span>
                      </>
                    ) : (
                      <>
                        <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                        <span>{labels.enterCourseBtn}</span>
                      </>
                    )}
                  </button>

                  {!unlocked && (
                    <button
                      type="button"
                      onClick={() => onOpenUpgradeForCourse(course)}
                      className="btn-tactile bg-white text-[#1C1B19] py-2.5 px-3 rounded-md text-xs font-medium hover:border-[#B83B33]"
                    >
                      Mở khóa
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
