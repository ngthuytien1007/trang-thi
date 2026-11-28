import { CourseData, CourseId } from '../types';

export async function fetchCoursesFromSheet(): Promise<Partial<Record<CourseId, CourseData>>> {
  const res = await fetch('/api/lessons', {
    method: 'GET',
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  if (!json || json.ok === false || !json.courses) {
    throw new Error(json?.error || 'Invalid lessons payload');
  }

  return json.courses as Partial<Record<CourseId, CourseData>>;
}

export async function saveCourseToSheet(params: {
  secretCode: string;
  courseId: CourseId;
  courseData: CourseData;
}): Promise<{ ok: boolean; error?: string }> {
  const { secretCode, courseId, courseData } = params;

  const res = await fetch('/api/lessons', {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      action: 'saveCourse',
      secretCode,
      courseId,
      courseData,
      updatedAt: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `HTTP ${res.status}` };
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: true };
  }
}
