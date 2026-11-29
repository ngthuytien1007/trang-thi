import React from 'react';
import { Award, CheckCircle2, BookOpen } from 'lucide-react';
import { CourseData, ProgressMap, UserAccount } from '../types';

interface GradesPageProps {
  user: UserAccount;
  courses: CourseData[];
  progress: ProgressMap;
  labels: Record<string, string>;
  onOpenCourse: (courseId: string) => void;
}

export const GradesPage: React.FC<GradesPageProps> = ({
  user,
  courses,
  progress,
  labels,
  onOpenCourse,
}) => {
  const rows: Array<{
    courseId: string;
    courseTitle: string;
    lessonTitle: string;
    completed: boolean;
    bestScore: number;
    totalQuestions: number;
    lastUpdated: string;
  }> = [];

  courses.forEach((course) => {
    course.lessons.forEach((lesson) => {
      const rec = progress[`${user.username}:${course.courseId}:${lesson.id}`];
      if (rec) {
        rows.push({
          courseId: course.courseId,
          courseTitle: course.title,
          lessonTitle: lesson.title,
          completed: rec.completed,
          bestScore: rec.bestScore,
          totalQuestions: rec.totalQuestions,
          lastUpdated: rec.lastUpdated,
        });
      }
    });
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-1 border-b border-[#E6E2DA] pb-5">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#B83B33]">
          {user.fullName} ({user.username})
        </span>
        <h1 className="text-2xl font-bold text-[#1C1B19]">
          {labels.gradesHeading}
        </h1>
        <p className="text-sm text-[#6E6A63]">{labels.gradesSub}</p>
      </div>

      {rows.length === 0 ? (
        <div className="bg-white border border-[#E6E2DA] rounded-lg p-8 text-center space-y-3">
          <Award className="w-8 h-8 text-[#6E6A63] mx-auto" strokeWidth={1.5} />
          <p className="text-sm text-[#6E6A63]">{labels.noGradesYet}</p>
        </div>
      ) : (
        <div className="bg-white border border-[#E6E2DA] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E2DA] bg-[#F8F7F4] text-[11px] uppercase tracking-wider text-[#6E6A63]">
                  <th className="py-3 px-4 font-semibold">Khóa học</th>
                  <th className="py-3 px-4 font-semibold">Bài giảng</th>
                  <th className="py-3 px-4 font-semibold">Điểm cao nhất</th>
                  <th className="py-3 px-4 font-semibold">Trạng thái</th>
                  <th className="py-3 px-4 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2DA] text-xs">
                {rows.map((r, i) => (
                  <tr key={i} className="hover:bg-[#F8F7F4]/60">
                    <td className="py-3.5 px-4 font-medium text-[#1C1B19]">
                      {r.courseTitle}
                    </td>
                    <td className="py-3.5 px-4 text-[#6E6A63]">{r.lessonTitle}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#B83B33]">
                      {r.totalQuestions > 0 ? `${r.bestScore}/${r.totalQuestions}` : '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[#2A6F5E] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {labels.completedStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenCourse(r.courseId)}
                        className="btn-tactile bg-[#F8F7F4] px-2.5 py-1 rounded text-xs font-medium inline-flex items-center gap-1"
                      >
                        <BookOpen className="w-3 h-3" strokeWidth={1.5} />
                        <span>Mở khóa</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
