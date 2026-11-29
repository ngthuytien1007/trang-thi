import { CourseData, ScoreReportRow, UserAccount } from '../types';

export async function loginWithAccount(
  username: string,
  password: string
): Promise<{ ok: boolean; user?: UserAccount; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'login',
      username: username.trim(),
      password: password.trim(),
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function registerStudentAccount(payload: {
  username: string;
  password: string;
  fullName: string;
  contact: string;
  notes?: string;
  assignedCourses?: string[];
  role?: 'student' | 'admin';
}): Promise<{ ok: boolean; user?: UserAccount; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'register',
      ...payload,
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function fetchAllUsersAdmin(): Promise<{
  ok: boolean;
  users?: UserAccount[];
  error?: string;
}> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'listUsers' }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function saveUserAdmin(
  user: UserAccount
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'upsertUser',
      user,
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function fetchRemoteCourses(): Promise<Record<string, CourseData>> {
  const res = await fetch('/api/lessons', {
    method: 'GET',
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json || json.ok === false || !json.courses) {
    throw new Error(json?.error || 'Invalid courses payload');
  }
  return json.courses as Record<string, CourseData>;
}

export async function saveCourseToSheet(
  courseData: CourseData
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/lessons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'saveCourse',
      courseId: courseData.courseId,
      courseData,
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function deleteCourseFromSheet(
  courseId: string
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/lessons', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'deleteCourse',
      courseId,
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function submitLessonScore(payload: {
  username: string;
  studentName: string;
  courseId: string;
  lessonId: string;
  score: string;
  wrongDetails: string;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'submitScore',
      ...payload,
      timestamp: new Date().toISOString(),
    }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}

export async function fetchScoreReportsAdmin(): Promise<{
  ok: boolean;
  reports?: ScoreReportRow[];
  error?: string;
}> {
  const res = await fetch('/api/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'listScores' }),
  });
  if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
  return res.json();
}
