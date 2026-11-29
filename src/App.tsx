import React, { useState, useEffect } from 'react';
import viLocales from './locales/vi.json';
import zhLocales from './locales/zh.json';
import { MARKET_COURSES } from './data/courses';
import { CourseData, ProgressMap, UserAccount } from './types';
import { Navbar, ActivePage } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { CourseCatalogPage } from './pages/CourseCatalogPage';
import { ClassroomPage } from './pages/ClassroomPage';
import { GradesPage } from './pages/GradesPage';
import { fetchRemoteCourses } from './utils/api';
import { stopAllAudio } from './utils/audio';

const STORAGE_USER_KEY = 'trangthi_auth_user_v1';
const STORAGE_PROGRESS_KEY = 'trangthi_progress_v2';

export function App() {
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [courses, setCourses] = useState<CourseData[]>(MARKET_COURSES);
  const [activePage, setActivePage] = useState<ActivePage>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Tự động đồng bộ thêm khóa học từ Google Sheets nếu có
  useEffect(() => {
    fetchRemoteCourses()
      .then((remoteMap) => {
        const remoteList = Object.values(remoteMap);
        if (remoteList.length > 0) {
          setCourses((prev) => {
            const merged = [...prev];
            remoteList.forEach((rc) => {
              const idx = merged.findIndex((c) => c.courseId === rc.courseId);
              if (idx >= 0) merged[idx] = rc;
              else merged.push(rc);
            });
            return merged;
          });
        }
      })
      .catch(() => {
        // Dùng danh sách khóa học mặc định nếu chưa có dữ liệu trên Sheet
      });
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
  }, [progress]);

  const handleLoginSuccess = (acc: UserAccount) => {
    setUser(acc);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(acc));
    setActivePage('courses');
  };

  const handleLogout = () => {
    stopAllAudio();
    setUser(null);
    setSelectedCourseId(null);
    localStorage.removeItem(STORAGE_USER_KEY);
  };

  const activeCourse = courses.find((c) => c.courseId === selectedCourseId) || null;
  const labels =
    activePage === 'classroom' && activeCourse?.uiLang === 'zh'
      ? zhLocales
      : viLocales;

  if (!user) {
    return <LoginPage labels={viLocales} onLoginSuccess={handleLoginSuccess} />;
  }

  const handleMarkLessonComplete = (
    lessonId: string,
    score?: number,
    total?: number
  ) => {
    if (!activeCourse) return;
    const key = `${user.username}:${activeCourse.courseId}:${lessonId}`;
    setProgress((prev) => {
      const existing = prev[key];
      const nextScore =
        typeof score === 'number'
          ? existing
            ? Math.max(existing.bestScore, score)
            : score
          : existing?.bestScore ?? 0;
      const nextTotal =
        typeof total === 'number' ? total : existing?.totalQuestions ?? 0;

      return {
        ...prev,
        [key]: {
          completed: true,
          bestScore: nextScore,
          totalQuestions: nextTotal,
          lastUpdated: new Date().toISOString(),
        },
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1C1B19] flex flex-col">
      <Navbar
        user={user}
        activePage={activePage}
        labels={labels}
        onNavigate={(page) => {
          stopAllAudio();
          setActivePage(page);
        }}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        {activePage === 'courses' && (
          <CourseCatalogPage
            user={user}
            courses={courses}
            progress={progress}
            labels={labels}
            onSelectCourse={(cId) => {
              stopAllAudio();
              setSelectedCourseId(cId);
              setActivePage('classroom');
            }}
          />
        )}

        {activePage === 'classroom' && activeCourse && (
          <ClassroomPage
            user={user}
            course={activeCourse}
            progress={progress}
            labels={labels}
            onMarkLessonComplete={handleMarkLessonComplete}
            onBackToCourses={() => {
              stopAllAudio();
              setActivePage('courses');
            }}
          />
        )}

        {activePage === 'grades' && (
          <GradesPage
            user={user}
            courses={courses}
            progress={progress}
            labels={labels}
            onOpenCourse={(cId) => {
              stopAllAudio();
              setSelectedCourseId(cId);
              setActivePage('classroom');
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;
