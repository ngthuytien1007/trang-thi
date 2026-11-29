import { CourseData, UserAccount } from '../types';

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

  if (!res.ok) {
    return { ok: false, error: `Lỗi kết nối máy chủ (HTTP ${res.status})` };
  }

  return res.json();
}

export async function fetchRemoteCourses(): Promise<Record<string, CourseData>> {
  const res = await fetch('/api/lessons', {
    method: 'GET',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  if (!json || json.ok === false || !json.courses) {
    throw new Error(json?.error || 'Invalid courses payload');
  }

  return json.courses as Record<string, CourseData>;
}

export async function submitLessonScore(payload: {
  username: string;
  studentName: string;
  courseId: string;
  lessonId: string;
  score: string;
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

  if (!res.ok) {
    return { ok: false, error: `HTTP ${res.status}` };
  }

  return res.json();
}
