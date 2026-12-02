// Flashcards: tap to flip, then say whether you knew it.
import { topicLabel } from '../labels';
import { prioritize, record } from '../progress';
import type { CourseInfo, FlashcardQuestion } from '../types';
import { back, h, text } from '../ui';
import { screen, topbar } from './common';

export function flashcardsScreen(course: CourseInfo, pool: FlashcardQuestion[]): HTMLElement {
  const area = h('div');
  const el = screen(topbar('כרטיסיות'), area);

  let deck: FlashcardQuestion[] = [];
  let i = 0;
  let known = 0;

  function start() {
    deck = prioritize(pool);
    i = 0;
    known = 0;
    show();
  }

  function show() {
    const q = deck[i];
    let flipped = false;
    const answer = h('div', { class: 'row' });
    const card = h('button', { class: 'flashcard', onclick: () => {
      if (flipped) return;
      flipped = true;
      card.classList.add('flipped');
      card.append(h('hr'), text(q.back, 'content'));
      answer.append(
        h('button', { class: 'btn good', onclick: () => answerWith(true) }, '✓ ידעתי'),
        h('button', { class: 'btn bad', onclick: () => answerWith(false) }, '✗ לא ידעתי'),
      );
    } },
      text(q.front, 'content front'),
      h('div', { class: 'muted small flip-hint' }, 'הקישו כדי להפוך'),
    );

    function answerWith(ok: boolean) {
      record(q.id, ok);
      if (ok) known++;
      i++;
      if (i < deck.length) show(); else results();
    }

    area.replaceChildren(
      h('div', { class: 'meta' },
        h('span', null, `${i + 1} / ${deck.length}`),
        h('span', null, `${topicLabel(course, q.topic)} · ${q.source.label}`),
      ),
      card,
      answer,
    );
    window.scrollTo(0, 0);
  }

  function results() {
    area.replaceChildren(
      h('div', { class: 'results' },
        h('div', { class: 'big-score' }, `${known} / ${deck.length}`),
        h('p', null, 'כרטיסיות שלא ידעת יופיעו ראשונות בפעם הבאה.'),
        h('button', { class: 'btn', onclick: start }, 'עוד סבב'),
        h('button', { class: 'btn secondary', onclick: back }, 'חזרה לקורס'),
      ),
    );
  }

  start();
  return el;
}
