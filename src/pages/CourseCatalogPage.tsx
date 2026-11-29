import React, { useState } from 'react';
import { BookOpen, PlayCircle, CheckCircle2, Layers } from 'lucide-react';
import { CourseData, ProgressMap, UserAccount } from '../types';

interface CourseCatalogPageProps {
  user: UserAccount;
  courses: CourseData[];
  progress: ProgressMap;
  labels: Record<string, string>;
  onSelectCourse: (courseId: string) => void;
}

export const CourseCatalogPage: React.FC<CourseCatalogPageProps> = ({
  user,
  courses,
  progress,
  labels,
  onSelectCourse,
}) => {
  const [filterDirection, setFilterDirection] = useState<'all' | 'vi' | 'zh'>('all');

  // Lọc khóa học theo quyền được cấp của học viên (admin hoặc '*' xem tất cả)
  const accessibleCourses = courses.filter((c) => {
    if (user.role === 'admin' || user.assignedCourses.includes('*')) return true;
    return user.assignedCourses.includes(c.courseId);
  });

  const displayedCourses = accessibleCourses.filter((c) => {
    if (filterDirection === 'all') return true;
    return c.uiLang === filterDirection;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Bộ lọc chiều học */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2DA] pb-5">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#B83B33]">
            Xin chào, {user.fullName}
          </span>
          <h1 className="text-2xl font-bold text-[#1C1B19] tracking-tight">
            {labels.myCoursesHeading}
          </h1>
          <p className="text-sm text-[#6E6A63]">
            {labels.myCoursesSub}
          </p>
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
            Tất cả ({accessibleCourses.length})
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

      {/* Lưới thẻ khóa học chuẩn Editorial */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {displayedCourses.map((course) => {
          const totalLessons = course.lessons.length;
          const completedLessons = course.lessons.filter(
            (l) => progress[`${user.username}:${course.courseId}:${l.id}`]?.completed
          ).length;
          const percent =
            totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

          return (
            <div
              key={course.courseId}
              className="bg-white border border-[#E6E2DA] rounded-lg p-6 flex flex-col justify-between space-y-5 hover:border-[#DCD7CD] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B83B33]">
                    {course.directionLabel}
                  </span>
                  <span className="text-[11px] text-[#6E6A63] bg-[#F8F7F4] border border-[#E6E2DA] px-2 py-0.5 rounded">
                    {course.levelTag}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#1C1B19] leading-snug">
                  {course.title}
                </h2>

                <p className="text-xs text-[#6E6A63] leading-relaxed">
                  {course.description}
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#E6E2DA]">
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

                {/* Thanh tiến độ */}
                <div className="w-full h-1.5 bg-[#E6E2DA] rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-[#B83B33] transition-all duration-300"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCourse(course.courseId)}
                  className="btn-tactile w-full bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2"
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
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
