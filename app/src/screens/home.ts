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
    const card = (c: CourseInfo) =>
      h('button', { class: 'card' + (c.status === 'past' ? ' past' : ''), onclick: () => go(() => courseScreen(c)) },
        h('div', { class: 'card-title' }, c.name),
        h('div', { class: 'muted' }, [c.code, c.semester].filter(Boolean).join(' · ')),
      );
    const current = courses!.filter((c) => c.status !== 'past');
    const past = courses!.filter((c) => c.status === 'past');
    list.replaceChildren(
      h('h2', null, 'הסמסטר'), ...current.map(card),
      past.length ? h('h2', null, 'חזרה על קורסים קודמים') : '',
      ...past.map(card),
    );
  }
  return el;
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
