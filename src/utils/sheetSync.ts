import { CourseData, CourseId } from '../types';

function getApiBase(): string {
  const envUrl = import.meta.env.VITE_SHEET_API_URL?.trim();
  if (envUrl) return envUrl;
  return '/api/lessons';
}

export async function fetchCoursesFromSheet(): Promise<Partial<Record<CourseId, CourseData>>> {
  const base = getApiBase();
  const isDirectAppsScript = base.includes('script.google.com');
  const url = isDirectAppsScript
    ? `${base}${base.includes('?') ? '&' : '?'}action=getLessons`
    : '/api/lessons';

  const res = await fetch(url, {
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
  const base = getApiBase();
  const isDirectAppsScript = base.includes('script.google.com');
  const endpoint = isDirectAppsScript ? base : '/api/lessons';

  const res = await fetch(endpoint, {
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
    const parsed = JSON.parse(text);
    return parsed;
  } catch {
    return { ok: true };
  }
}
