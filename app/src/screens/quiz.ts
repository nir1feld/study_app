// Quiz mode: one question at a time → check → explanation → next.
import { TYPE_LABELS, topicLabel } from '../labels';
import { prioritize, record } from '../progress';
import type { Choice, CourseInfo, QuizQuestion } from '../types';
import { back, bidiInline, h, lineDir, setChildren, shuffle, text } from '../ui';
import { screen, topbar } from './common';

const SESSION_SIZE = 15;

/** Every question type renders to an element plus a check() that grades it. */
interface Rendered {
  el: HTMLElement;
  /** null = the user hasn't answered yet; otherwise whether the answer was right. */
  check(): boolean | null;
}

export function quizScreen(course: CourseInfo, pool: QuizQuestion[]): HTMLElement {
  const area = h('div');
  const el = screen(topbar('תרגול'), area);

  let session: QuizQuestion[] = [];
  let i = 0;
  let score = 0;
  const wrongOnes: QuizQuestion[] = [];

  function start(questions: QuizQuestion[]) {
    session = prioritize(questions).slice(0, SESSION_SIZE);
    i = 0;
    score = 0;
    wrongOnes.length = 0;
    showQuestion();
  }

  function showQuestion() {
    const q = session[i];
    const r = renderQuestion(q);
    const msg = h('p', { class: 'muted small' });
    const after = h('div');

    const checkBtn = h('button', { class: 'btn', onclick: () => {
      const ok = r.check();
      if (ok === null) { msg.textContent = 'בחר/י תשובה קודם'; return; }
      record(q.id, ok);
      if (ok) score++; else wrongOnes.push(q);
      checkBtn.remove();
      msg.remove();
      after.replaceChildren(h('div', null,
        h('div', { class: 'verdict ' + (ok ? 'good' : 'bad') }, ok ? '✓ נכון!' : '✗ לא נכון'),
        q.explanation ? text(q.explanation, 'content explanation') : null,
        h('button', { class: 'btn', onclick: next }, i + 1 < session.length ? 'הבא ←' : 'סיום'),
      ));
      after.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } }, 'בדיקה');

    area.replaceChildren(
      h('div', { class: 'meta' },
        h('span', null, `${i + 1} / ${session.length}`),
        h('span', null, `${topicLabel(course, q.topic)} · ${TYPE_LABELS[q.type]} · ${q.source.label}`),
      ),
      r.el,
      checkBtn,
      msg,
      after,
    );
    window.scrollTo(0, 0);
  }

  function next() {
    i++;
    if (i < session.length) showQuestion();
    else showResults();
  }

  function showResults() {
    const retry = [...wrongOnes];
    area.replaceChildren(
      h('div', { class: 'results' },
        h('div', { class: 'big-score' }, `${score} / ${session.length}`),
        h('p', null, score === session.length ? 'מושלם! 🎉' : 'שאלות שטעית בהן יחזרו מוקדם יותר בפעם הבאה.'),
        retry.length ? h('button', { class: 'btn', onclick: () => start(retry) }, `תרגול חוזר על הטעויות (${retry.length})`) : null,
        h('button', { class: 'btn secondary', onclick: () => start(pool) }, 'סבב חדש'),
        h('button', { class: 'btn secondary', onclick: back }, 'חזרה לקורס'),
      ),
    );
  }

  start(pool);
  return el;
}

// ---- renderers per question type ---------------------------------------------

function renderQuestion(q: QuizQuestion): Rendered {
  switch (q.type) {
    case 'multiple-choice': {
      const list = choiceList(q.choices, q.multiSelect);
      const hint = q.multiSelect ? h('p', { class: 'muted small' }, 'סמנו את כל הטענות הנכונות (ייתכן שאף אחת / כולן)') : null;
      return { el: h('div', null, text(q.prompt, 'content prompt'), hint, list.el), check: list.check };
    }
    case 'which-algorithm': {
      const list = choiceList(shuffle(q.choices), false);
      return { el: h('div', null, text(q.prompt, 'content prompt'), list.el), check: list.check };
    }
    case 'fill-step': {
      const blankEl = h('li', { class: 'blank' }, '❓ השלב החסר');
      const steps = h('ol', { class: 'steps' },
        ...q.steps.map((s, idx) => (idx === q.blank ? blankEl : h('li', { dir: lineDir(s) }, ...bidiInline(s)))));
      const list = choiceList(shuffle(q.choices), false);
      return {
        el: h('div', null, text(q.prompt, 'content prompt'), steps, h('p', { class: 'muted small' }, 'מה השלב החסר?'), list.el),
        check() {
          const ok = list.check();
          if (ok !== null) {
            setChildren(blankEl, ...bidiInline(q.steps[q.blank]));
            blankEl.setAttribute('dir', lineDir(q.steps[q.blank]));
            blankEl.classList.add('revealed');
          }
          return ok;
        },
      };
    }
    case 'spot-mistake': {
      let selected = -1;
      let locked = false;
      const lines = q.lines.map((line, idx) =>
        h('button', { class: 'line', onclick: () => {
          if (locked) return;
          selected = idx;
          lines.forEach((b, j) => b.classList.toggle('selected', j === idx));
        } }, h('span', { class: 'line-no' }, String(idx + 1)), h('span', { dir: lineDir(line) }, ...bidiInline(line))),
      );
      return {
        el: h('div', null, text(q.prompt, 'content prompt'), h('p', { class: 'muted small' }, 'הקישו על השורה השגויה'), h('div', { class: 'lines' }, ...lines)),
        check() {
          if (selected < 0) return null;
          locked = true;
          lines[q.mistakeLine].classList.add('correct');
          if (selected !== q.mistakeLine) lines[selected].classList.add('wrong');
          return selected === q.mistakeLine;
        },
      };
    }
  }
}

/** A list of tappable choices (single or multi select) that marks itself when checked. */
function choiceList(choices: Choice[], multi: boolean): Rendered {
  const selected = new Set<number>();
  let locked = false;

  const items = choices.map((c, idx) =>
    h('button', { class: 'choice', onclick: () => {
      if (locked) return;
      if (multi) {
        if (selected.has(idx)) selected.delete(idx); else selected.add(idx);
      } else {
        selected.clear();
        selected.add(idx);
      }
      items.forEach((b, j) => b.classList.toggle('selected', selected.has(j)));
    } }, h('span', { class: 'mark' }), text(c.text, 'choice-text')),
  );

  return {
    el: h('div', { class: 'choices' + (multi ? ' multi' : '') }, ...items),
    check() {
      if (selected.size === 0) return null;
      locked = true;
      choices.forEach((c, j) => {
        const b = items[j];
        if (c.correct) b.classList.add(selected.has(j) ? 'correct' : 'missed');
        else if (selected.has(j)) b.classList.add('wrong');
        if (c.explanation) b.append(text(c.explanation, 'choice-expl'));
      });
      return choices.every((c, j) => c.correct === selected.has(j));
    },
  };
}
