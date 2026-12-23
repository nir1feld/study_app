// Course screen: the course's goal, progress per topic, filters, and mode selection.
// Current courses lead with practice (quiz, timed exam); past courses lead with
// review (topic summaries, flashcards).
import { loadQuestions } from '../data';
import { SOURCE_LABELS } from '../labels';
import { findLab } from '../labs/registry';
import { topicProgress } from '../progress';
import type { ConceptCard, CourseInfo, ExamQuestion, FlashcardQuestion, Question, QuizQuestion, SourceKind } from '../types';
import { go, h, setChildren, text } from '../ui';
import { screen, topbar } from './common';
import { conceptsScreen } from './concepts';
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
  const el = screen(topbar(course.name), goalSection(course), body);

  const cached = questionCache.get(course.id);
  if (cached) renderBody(cached);
  else
    loadQuestions(course.id)
      .then((qs) => { questionCache.set(course.id, qs); renderBody(qs); })
      .catch((e) => body.replaceChildren(h('p', { class: 'error' }, String(e))));

  function renderBody(all: Question[]) {
    if (!filters.has(course.id)) filters.set(course.id, { topics: new Set(), sources: new Set() });
    const f = filters.get(course.id)!;
    const past = course.status === 'past';

    const matches = (q: Question) =>
      (f.topics.size === 0 || f.topics.has(q.topic)) && (f.sources.size === 0 || f.sources.has(q.source.kind));
    const filtered = all.filter(matches);
    const quizQs = filtered.filter((q): q is QuizQuestion => QUIZ_TYPES.has(q.type));
    const cards = filtered.filter((q): q is FlashcardQuestion => q.type === 'flashcard');
    const exams = filtered.filter((q): q is ExamQuestion => q.type === 'exam');
    const concepts = filtered.filter((q): q is ConceptCard => q.type === 'concept');
    const graded = all.filter((q) => q.type !== 'concept'); // summaries are read, not scored

    const toggle = <T>(set: Set<T>, v: T) => () => {
      set.has(v) ? set.delete(v) : set.add(v);
      renderBody(all);
    };

    // Only show topics / sources that actually have content.
    const topics = course.topics.filter((t) => all.some((q) => q.topic === t.id));
    const sources = (Object.keys(SOURCE_LABELS) as SourceKind[]).filter((s) => all.some((q) => q.source.kind === s));

    const btn = (label: string, count: number, open: () => HTMLElement) =>
      h('button', { class: 'btn', disabled: count === 0, onclick: () => go(open) }, `${label} (${count})`);

    const summariesBtn = btn('📖 סיכומי נושאים', concepts.length, () => conceptsScreen(course, concepts));
    const cardsBtn = btn('🃏 כרטיסיות', cards.length, () => flashcardsScreen(course, cards));
    const quizBtn = btn('תרגול שאלות', quizQs.length, () => quizScreen(course, quizQs));
    const examBtn = exams.length ? btn('⏱ מבחן בזמן', exams.length, () => examListScreen(course, exams)) : null;
    const labBtns = [
      ...(course.labs ?? []).map(findLab).filter((l) => l !== undefined).map((l) =>
        h('button', { class: 'btn lab-btn', onclick: () => go(() => l.open(course)) }, l.title)),
      course.lab ? h('button', { class: 'btn lab-btn', onclick: () => go(() => labHomeScreen(course)) }, '🧪 מעבדת אלגוריתמים') : null,
    ];

    setChildren(body,
      h('section', { class: 'modes' },
        // past course: review first; current course: practice first
        ...(past ? [summariesBtn, cardsBtn, ...labBtns, quizBtn] : [...labBtns, quizBtn, cardsBtn, summariesBtn, examBtn]),
      ),
      graded.length ? h('section', null,
        h('h2', null, past ? 'מה אני עוד זוכר' : 'התקדמות לפי נושא'),
        ...topics.filter((t) => graded.some((q) => q.topic === t.id)).map((t) => {
          const p = topicProgress(graded, t.id);
          const pct = p.total ? Math.round((100 * p.mastered) / p.total) : 0;
          return h('div', { class: 'progress-row' },
            h('div', { class: 'progress-label' }, h('span', null, t.label), h('span', { class: 'muted' }, `${p.mastered}/${p.total}`)),
            h('div', { class: 'bar' }, h('div', { class: 'bar-fill', style: `width:${pct}%` })),
          );
        }),
      ) : null,
      topics.length > 1 || sources.length > 1 ? h('section', null,
        h('h2', null, 'סינון'),
        h('div', { class: 'chips' },
          ...topics.map((t) => h('button', { class: 'chip' + (f.topics.has(t.id) ? ' on' : ''), onclick: toggle(f.topics, t.id) }, t.label)),
        ),
        h('div', { class: 'chips' },
          ...sources.map((s) => h('button', { class: 'chip' + (f.sources.has(s) ? ' on' : ''), onclick: toggle(f.sources, s) }, SOURCE_LABELS[s])),
        ),
        h('p', { class: 'muted small' }, 'בלי בחירה = הכול'),
      ) : null,
    );
  }

  return el;
}

/** "What is this course for?" — collapsible, open the first time. */
function goalSection(course: CourseInfo): HTMLElement | null {
  const g = course.goal;
  if (!g) return null;
  const key = `study-app:goal-seen:${course.id}`;
  const seen = localStorage.getItem(key) === '1';
  localStorage.setItem(key, '1');
  return h('details', { class: 'goal', open: !seen },
    h('summary', null, '🎯 בשביל מה הקורס הזה?'),
    text(g.summary),
    h('h3', null, 'איפה זה בעולם האמיתי'),
    h('ul', null, ...g.uses.map((u) => h('li', null, text(u, 'content')))),
    g.storyline?.length
      ? h('div', null, h('h3', null, 'איך החומר נבנה'), h('ol', { class: 'storyline' }, ...g.storyline.map((s) => h('li', null, text(s, 'content')))))
      : null,
  );
}
