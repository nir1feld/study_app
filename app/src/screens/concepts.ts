// Topic summaries ("concept" cards): read-only explainers, one per screen-scroll,
// grouped by topic. Each has the idea, an intuition, an example and web links.
import { topicLabel } from '../labels';
import type { ConceptCard, CourseInfo } from '../types';
import { h, inline, text } from '../ui';
import { screen, topbar } from './common';

export function conceptsScreen(course: CourseInfo, cards: ConceptCard[]): HTMLElement {
  const byTopic = course.topics
    .map((t) => ({ t, cards: cards.filter((c) => c.topic === t.id) }))
    .filter((g) => g.cards.length);

  return screen(
    topbar('סיכומי נושאים'),
    // a small table of contents: jump to a topic
    h('div', { class: 'chips' }, ...byTopic.map((g) =>
      h('a', { class: 'chip', href: '#topic-' + g.t.id, onclick: (e: Event) => {
        e.preventDefault(); // don't touch history (back gesture should leave the screen)
        document.getElementById('topic-' + g.t.id)?.scrollIntoView({ behavior: 'smooth' });
      } }, g.t.label))),
    ...byTopic.map((g) => h('section', { id: 'topic-' + g.t.id },
      h('h2', null, topicLabel(course, g.t.id)),
      ...g.cards.map(conceptCard),
    )),
  );
}

function conceptCard(c: ConceptCard): HTMLElement {
  return h('article', { class: 'concept' },
    h('h3', null, inline(c.title)),
    text(c.body),
    c.intuition ? h('div', { class: 'concept-part intuition' }, h('div', { class: 'concept-tag' }, '💡 אינטואיציה'), text(c.intuition)) : null,
    c.example ? h('div', { class: 'concept-part example' }, h('div', { class: 'concept-tag' }, '✏️ דוגמה'), text(c.example)) : null,
    c.links?.length
      ? h('div', { class: 'concept-links small' }, '🔗 להרחבה: ',
          ...c.links.flatMap((l, i) => [i ? ' · ' : '', h('a', { href: l.url, target: '_blank', rel: 'noopener' }, l.title)]))
      : null,
    h('div', { class: 'muted small' }, 'מקור: ' + c.source.label),
  );
}
