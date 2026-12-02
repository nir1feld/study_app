// Home: list of courses + progress backup.
import { loadCourses } from '../data';
import { exportProgress, importProgress } from '../progress';
import type { CourseInfo } from '../types';
import { go, h, refresh } from '../ui';
import { screen, topbar } from './common';
import { courseScreen } from './course';

let courses: CourseInfo[] | null = null;

export function homeScreen(): HTMLElement {
  const list = h('div', { class: 'cards' });
  const el = screen(topbar('הקורסים שלי', false), list, backupSection());

  if (courses) fill();
  else {
    list.append(h('p', { class: 'muted' }, 'טוען…'));
    loadCourses()
      .then((c) => { courses = c; fill(); })
      .catch((e) => list.replaceChildren(h('p', { class: 'error' }, String(e))));
  }

  function fill() {
    list.replaceChildren(
      ...courses!.map((c) =>
        h('button', { class: 'card', onclick: () => go(() => courseScreen(c)) },
          h('div', { class: 'card-title' }, c.name),
          h('div', { class: 'muted' }, [c.code, examCountdown(c.examDate)].filter(Boolean).join(' · ')),
        ),
      ),
    );
  }
  return el;
}

function examCountdown(examDate?: string): string {
  if (!examDate) return '';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(examDate + 'T00:00:00').getTime() - today.getTime()) / 86_400_000);
  if (days > 1) return `עוד ${days} ימים למבחן`;
  if (days === 1) return 'המבחן מחר!';
  if (days === 0) return 'המבחן היום — בהצלחה!';
  return '';
}

function backupSection() {
  const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      importProgress(await file.text());
      alert('ההתקדמות שוחזרה');
      refresh();
    } catch (e) {
      alert(String(e));
    }
  } });

  const exportBtn = h('button', { class: 'btn secondary', onclick: () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `study-progress-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
  } }, 'גיבוי התקדמות');

  const importBtn = h('button', { class: 'btn secondary', onclick: () => fileInput.click() }, 'שחזור מגיבוי');

  return h('section', { class: 'backup' },
    h('h2', null, 'גיבוי'),
    h('p', { class: 'muted' }, 'ההתקדמות נשמרת רק במכשיר הזה. אפשר לשמור קובץ גיבוי ולשחזר ממנו (גם במכשיר אחר).'),
    h('div', { class: 'row' }, exportBtn, importBtn),
    fileInput,
  );
}
