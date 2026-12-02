// Course screen: progress per topic, filters, and mode selection.
import { loadQuestions } from '../data';
import { SOURCE_LABELS } from '../labels';
import { topicProgress } from '../progress';
import type { CourseInfo, ExamQuestion, FlashcardQuestion, Question, QuizQuestion, SourceKind } from '../types';
import { go, h } from '../ui';
import { screen, topbar } from './common';
import { examListScreen } from './exam';
import { flashcardsScreen } from './flashcards';
import { labHomeScreen } from './lab';
import { quizScreen } from './quiz';

const questionCache = new Map<string, Question[]>();
// Filters are remembered per course while the app is open. Empty set = everything.
const filters = new Map<string, { topics: Set<string>; sources: Set<SourceKind> }>();

const QUIZ_TYPES = new Set(['multiple-choice', 'which-algorithm', 'fill-step', 'spot-mistake']);

export function courseScreen(course: CourseInfo): HTMLElement {
  const body = h('div', null, h('p', { class: 'muted' }, 'טוען שאלות…'));
  const el = screen(topbar(course.name), body);

  const cached = questionCache.get(course.id);
  if (cached) renderBody(cached);
  else
    loadQuestions(course.id)
      .then((qs) => { questionCache.set(course.id, qs); renderBody(qs); })
      .catch((e) => body.replaceChildren(h('p', { class: 'error' }, String(e))));

  function renderBody(all: Question[]) {
    if (!filters.has(course.id)) filters.set(course.id, { topics: new Set(), sources: new Set() });
    const f = filters.get(course.id)!;

    const matches = (q: Question) =>
      (f.topics.size === 0 || f.topics.has(q.topic)) && (f.sources.size === 0 || f.sources.has(q.source.kind));
    const filtered = all.filter(matches);
    const quizQs = filtered.filter((q): q is QuizQuestion => QUIZ_TYPES.has(q.type));
    const cards = filtered.filter((q): q is FlashcardQuestion => q.type === 'flashcard');
    const exams = filtered.filter((q): q is ExamQuestion => q.type === 'exam');

    const toggle = <T>(set: Set<T>, v: T) => () => {
      set.has(v) ? set.delete(v) : set.add(v);
      renderBody(all);
    };

    // Only show topics / sources that actually have questions.
    const topics = course.topics.filter((t) => all.some((q) => q.topic === t.id));
    const sources = (Object.keys(SOURCE_LABELS) as SourceKind[]).filter((s) => all.some((q) => q.source.kind === s));

    body.replaceChildren(
      h('section', null,
        h('h2', null, 'התקדמות לפי נושא'),
        ...topics.map((t) => {
          const p = topicProgress(all, t.id);
          const pct = p.total ? Math.round((100 * p.mastered) / p.total) : 0;
          return h('div', { class: 'progress-row' },
            h('div', { class: 'progress-label' }, h('span', null, t.label), h('span', { class: 'muted' }, `${p.mastered}/${p.total}`)),
            h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: `width:${pct}%` })),
          );
        }),
      ),
      h('section', null,
        h('h2', null, 'סינון'),
        h('div', { class: 'chips' },
          ...topics.map((t) => h('button', { class: 'chip' + (f.topics.has(t.id) ? ' on' : ''), onclick: toggle(f.topics, t.id) }, t.label)),
        ),
        h('div', { class: 'chips' },
          ...sources.map((s) => h('button', { class: 'chip' + (f.sources.has(s) ? ' on' : ''), onclick: toggle(f.sources, s) }, SOURCE_LABELS[s])),
        ),
        h('p', { class: 'muted small' }, 'בלי בחירה = הכול'),
      ),
      h('section', { class: 'modes' },
        h('button', { class: 'btn', disabled: quizQs.length === 0, onclick: () => go(() => quizScreen(course, quizQs)) },
          `תרגול שאלות (${quizQs.length})`),
        h('button', { class: 'btn', disabled: cards.length === 0, onclick: () => go(() => flashcardsScreen(course, cards)) },
          `כרטיסיות (${cards.length})`),
        course.lab ? h('button', { class: 'btn', onclick: () => go(() => labHomeScreen(course)) }, '🧪 מעבדת אלגוריתמים') : null,
        h('button', { class: 'btn', disabled: exams.length === 0, onclick: () => go(() => examListScreen(course, exams)) },
          `⏱ מבחן בזמן (${exams.length})`),
      ),
    );
  }

  return el;
}
