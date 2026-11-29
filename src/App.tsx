import React, { useState, useEffect, Suspense, lazy } from 'react';
import viLocales from './locales/vi.json';
import zhLocales from './locales/zh.json';
import { COURSE_COMBOS, MARKET_COURSES } from './data/courses';
import { CourseData, ProgressMap, UserAccount } from './types';
import { Navbar, ActivePage } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { CourseCatalogPage } from './pages/CourseCatalogPage';
import { ClassroomPage } from './pages/ClassroomPage';
import { GradesPage } from './pages/GradesPage';
import { AdminEditorPage } from './pages/AdminEditorPage';
import { AdminStudentsPage } from './pages/AdminStudentsPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { UpgradeModal } from './components/UpgradeModal';
import { fetchRemoteCourses } from './utils/api';
import { stopAllAudio } from './utils/audio';
import fptDanangConfig from './config/campaigns/fpt-danang.json';

const STORAGE_USER_KEY = 'trangthi_auth_user_v2';
const STORAGE_PROGRESS_KEY = 'trangthi_progress_v3';
const STORAGE_COURSES_KEY = 'trangthi_courses_cache_v3';

const CampaignLandingPage = lazy(() => import('./pages/CampaignLandingPage'));

const CAMPAIGN_CONFIGS = {
  'fpt-danang': fptDanangConfig,
};

function StudentApp() {
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [courses, setCourses] = useState<CourseData[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COURSES_KEY);
      return raw ? JSON.parse(raw) : MARKET_COURSES;
    } catch {
      return MARKET_COURSES;
    }
  });

  const [activePage, setActivePage] = useState<ActivePage>('courses');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [upgradeCourse, setUpgradeCourse] = useState<CourseData | null>(null);

  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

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
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_COURSES_KEY, JSON.stringify(courses));
  }, [courses]);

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
            combos={COURSE_COMBOS}
            progress={progress}
            labels={labels}
            onSelectCourse={(cId) => {
              stopAllAudio();
              setSelectedCourseId(cId);
              setActivePage('classroom');
            }}
            onOpenUpgradeForCourse={(c) => setUpgradeCourse(c)}
          />
        )}

        {activePage === 'classroom' && activeCourse && (
          <ClassroomPage
            user={user}
            course={activeCourse}
            allCourses={courses}
            progress={progress}
            labels={labels}
            onMarkLessonComplete={handleMarkLessonComplete}
            onOpenUpgrade={() => setUpgradeCourse(activeCourse)}
            onSwitchCourse={(cId) => {
              stopAllAudio();
              setSelectedCourseId(cId);
            }}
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

        {activePage === 'admin-editor' && user.role === 'admin' && (
          <AdminEditorPage
            courses={courses}
            onCoursesUpdated={(next) => setCourses(next)}
          />
        )}

        {activePage === 'admin-students' && user.role === 'admin' && (
          <AdminStudentsPage courses={courses} />
        )}

        {activePage === 'admin-reports' && user.role === 'admin' && (
          <AdminReportsPage courses={courses} />
        )}
      </main>

      {upgradeCourse && (
        <UpgradeModal
          isOpen={Boolean(upgradeCourse)}
          user={user}
          course={upgradeCourse}
          combos={COURSE_COMBOS}
          onClose={() => setUpgradeCourse(null)}
        />
      )}
    </div>
  );
}

export function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const lpMatch = path.match(/^\/lp\/([a-z0-9-]+)$/i);

  if (lpMatch) {
    const slug = lpMatch[1].toLowerCase() as keyof typeof CAMPAIGN_CONFIGS;
    const activeConfig = CAMPAIGN_CONFIGS[slug];

    if (activeConfig) {
      return (
        <Suspense fallback={<div className="p-8 text-center text-sm">Đang tải trang...</div>}>
          <CampaignLandingPage config={activeConfig} />
        </Suspense>
      );
    }
  }

  return <StudentApp />;
}

export default App;