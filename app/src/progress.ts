// Progress tracking, saved in the browser's localStorage (stays on this device, works offline).
//
// Each question has a "box" (Leitner system): a wrong answer sends it to box 0,
// a right answer moves it up one box. Low boxes are shown first and more often.
import type { Question } from './types';

export interface QuestionStat {
  seen: number;
  correct: number;
  wrong: number;
  box: number;  // 0..MAX_BOX
  last: number; // timestamp of the last answer
}

const KEY = 'study-app:progress:v1';
const MAX_BOX = 5;
export const MASTERED_BOX = 3;

let cache: Record<string, QuestionStat> | null = null;

function all(): Record<string, QuestionStat> {
  if (!cache) {
    try {
      cache = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    } catch {
      cache = {};
    }
  }
  return cache!;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(all()));
  } catch (e) {
    console.error('Could not save progress', e);
  }
}

export function getStat(id: string): QuestionStat | undefined {
  return all()[id];
}

export function record(id: string, correct: boolean) {
  const s = all()[id] ?? { seen: 0, correct: 0, wrong: 0, box: 1, last: 0 };
  s.seen++;
  if (correct) {
    s.correct++;
    s.box = Math.min(s.box + 1, MAX_BOX);
  } else {
    s.wrong++;
    s.box = 0;
  }
  s.last = Date.now();
  all()[id] = s;
  save();
}

/**
 * Order questions for a session: wrong ones (box 0) first, then new ones,
 * then the rest by box. Random inside each box so sessions don't repeat exactly.
 */
export function prioritize<T extends Question>(questions: T[]): T[] {
  const key = (q: T) => (getStat(q.id)?.box ?? 0.5) + Math.random() * 0.9;
  return questions
    .map((q) => ({ q, k: key(q) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.q);
}

export function topicProgress(questions: Question[], topic: string) {
  const qs = questions.filter((q) => q.topic === topic);
  const seen = qs.filter((q) => getStat(q.id)).length;
  const mastered = qs.filter((q) => (getStat(q.id)?.box ?? 0) >= MASTERED_BOX).length;
  return { total: qs.length, seen, mastered };
}

// ---- backup ---------------------------------------------------------------

export function exportProgress(): string {
  return JSON.stringify({ app: 'study-app', version: 1, exported: new Date().toISOString(), progress: all() }, null, 2);
}

export function importProgress(json: string) {
  const data = JSON.parse(json);
  if (data?.app !== 'study-app' || typeof data.progress !== 'object') throw new Error('קובץ גיבוי לא תקין');
  cache = data.progress;
  save();
}

/** Ask the browser not to delete our data when the device is low on space. */
export function requestPersistentStorage() {
  navigator.storage?.persist?.().catch(() => {});
}
