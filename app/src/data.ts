// Loads course data (JSON) from ./courses/...
import type { CourseIndex, CourseInfo, Question, QuestionBank } from './types';

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${import.meta.env.BASE_URL}courses/${path}`);
  if (!res.ok) throw new Error(`לא הצלחתי לטעון ${path} (${res.status})`);
  return (await res.json()) as T;
}

export async function loadCourses(): Promise<CourseInfo[]> {
  const index = await getJson<CourseIndex>('courses.json');
  return Promise.all(index.courses.map((id) => getJson<CourseInfo>(`${id}/course.json`)));
}

const KNOWN_TYPES = new Set(['multiple-choice', 'which-algorithm', 'flashcard', 'fill-step', 'spot-mistake', 'exam', 'concept']);

export async function loadQuestions(courseId: string): Promise<Question[]> {
  const bank = await getJson<QuestionBank>(`${courseId}/questions.json`);
  // Skip (and report) anything malformed instead of crashing the whole app.
  return bank.questions.filter((q) => {
    const ok = q && typeof q.id === 'string' && KNOWN_TYPES.has(q.type);
    if (!ok) console.warn('Skipping invalid question', q);
    return ok;
  });
}
