// Tiny helpers for building the DOM without a framework.
import katex from 'katex';
import 'katex/dist/katex.min.css';

type Child = Node | string | number | null | undefined | false;
type Props = Record<string, unknown>;

/**
 * h('button', { class: 'btn', onclick: () => ... }, 'text', otherElement)
 * Like a mini React.createElement, but returns a real DOM element.
 * Strings are inserted as text (never as HTML), so content can't break the page.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props | null = null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2), value as EventListener);
    } else if (key === 'class') {
      el.className = String(value);
    } else if (value === true) {
      el.setAttribute(key, '');
    } else {
      el.setAttribute(key, String(value));
    }
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
  return el;
}

/** Like el.replaceChildren(...), but skips null/false (handy for optional parts). */
export function setChildren(el: Element, ...children: Child[]) {
  el.replaceChildren(...children.filter((c): c is Node | string | number => c !== null && c !== undefined && c !== false).map((c) => (c instanceof Node ? c : String(c))));
}

// ---- mixed Hebrew / English text ----------------------------------------------
// dir="auto" picks the direction from the FIRST letter, so "BFS: מה…" became LTR.
// Instead: a line with any Hebrew is RTL, and each English/math run inside it is
// wrapped in <bdi dir="ltr"> so punctuation around it stays on the correct side.

const HEBREW = /[֐-׿]/;
const NON_HEBREW_RUN = /[^֐-׿]+/g;
const EDGE_PUNCT = /[\s.,:;!?״׳"'“”\-–—→←⇒⇐]/; // belongs to the Hebrew sentence, not the run

// Arrows are not mirrored by the browser in RTL text, so "א ⇒ ב" would point backwards.
// Arrows that sit in Hebrew context are flipped to point in the reading direction.
const MIRROR: Record<string, string> = { '→': '←', '←': '→', '⇒': '⇐', '⇐': '⇒' };
const mirrorArrows = (s: string) => s.replace(/[→←⇒⇐]/g, (c) => MIRROR[c]);
const HAS_LTR_CONTENT = /[A-Za-z0-9Ͱ-Ͽ]/; // Latin, digits, Greek (δ, π…)

const count = (s: string, ch: string) => s.split(ch).length - 1;

/**
 * Split a non-Hebrew run at separators that belong to the Hebrew sentence
 * (", " "; " ": " " – "), but never inside brackets — so "s→a (2), s→c (4)" becomes
 * two items read right-to-left, while "(c(u), c(v))" stays together.
 */
function splitTopLevel(line: string, from: number, to: number): [number, number][] {
  const parts: [number, number][] = [];
  let depth = 0;
  let start = from;
  for (let i = from; i < to; i++) {
    const c = line[i];
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth = Math.max(0, depth - 1);
    else if (depth === 0) {
      const sep = /^(, |; |: | – | — )/.exec(line.slice(i, to));
      if (sep) { parts.push([start, i]); start = i + sep[0].length; i = start - 1; }
    }
  }
  parts.push([start, to]);
  return parts;
}

/** Shrink [start, end) until it has no Hebrew-side punctuation or stray brackets at its edges. */
function trimRun(line: string, start: number, end: number): [number, number] {
  for (let changed = true; changed && start < end; ) {
    changed = false;
    while (start < end && EDGE_PUNCT.test(line[start])) { start++; changed = true; }
    while (end > start && EDGE_PUNCT.test(line[end - 1])) { end--; changed = true; }
    for (const [open, close] of [['(', ')'], ['[', ']']]) {
      let seg = line.slice(start, end);
      if (seg.endsWith(open) || (seg.endsWith(close) && count(seg, open) < count(seg, close))) { end--; changed = true; }
      seg = line.slice(start, end);
      if (seg.startsWith(close) || (seg.startsWith(open) && count(seg, open) > count(seg, close))) { start++; changed = true; }
    }
  }
  return [start, end];
}

// ---- math: $...$ in the content is rendered by KaTeX ----------------------------
// The old flashcards guessed where math starts and ends inside Hebrew text, and often
// guessed wrong. Now the data marks math explicitly: "ההגבר הוא $A_v=-g_m R_D$".
// KaTeX turns it into real math (fractions, subscripts) inside <bdi dir="ltr">, so the
// browser treats the whole formula as one LTR block in the RTL sentence.

/** "$$...$$" alone on a line = centered display formula. */
const DISPLAY_MATH = /^\s*\$\$(.+)\$\$\s*$/;
/** Inline math: $...$ (a literal dollar sign can be written as \$). */
const INLINE_MATH = /(?<!\\)\$(.+?)(?<!\\)\$/g;

function mathNode(tex: string, display = false): HTMLElement {
  const el = h(display ? 'div' : 'bdi', { dir: 'ltr', class: display ? 'math-display' : 'math' });
  try {
    katex.render(tex, el, { displayMode: display, throwOnError: false, output: 'html' });
  } catch {
    el.textContent = tex; // never lose content because of a typo in the TeX
  }
  return el;
}

/** One line: math segments go to KaTeX, the text between them to the bidi heuristic. */
export function richInline(line: string): (Node | string)[] {
  if (!line.includes('$')) return bidiInline(line);
  const out: (Node | string)[] = [];
  let last = 0;
  for (const m of line.matchAll(INLINE_MATH)) {
    out.push(...bidiInline(line.slice(last, m.index).replaceAll('\\$', '$')), mathNode(m[1]));
    last = m.index! + m[0].length;
  }
  out.push(...bidiInline(line.slice(last).replaceAll('\\$', '$')));
  return out;
}

/** One line of text as nodes with English/math runs isolated. */
export function bidiInline(line: string): (Node | string)[] {
  if (!HEBREW.test(line)) return [line];
  const out: (Node | string)[] = [];
  let last = 0;
  for (const m of line.matchAll(NON_HEBREW_RUN))
    for (const [from, to] of splitTopLevel(line, m.index!, m.index! + m[0].length)) {
      const [start, end] = trimRun(line, from, to);
      const seg = line.slice(start, end);
      if (!HAS_LTR_CONTENT.test(seg)) continue;
      out.push(mirrorArrows(line.slice(last, start)), h('bdi', { dir: 'ltr' }, seg));
      last = end;
    }
  out.push(mirrorArrows(line.slice(last)));
  return out;
}

/** Direction for one line: RTL if it contains Hebrew, otherwise LTR. */
// (Math is ignored when deciding: a Hebrew sentence that starts with a formula is still RTL.)
export const lineDir = (line: string) => (HEBREW.test(line.replace(INLINE_MATH, '')) ? 'rtl' : 'ltr');

/** A block of content text: one element per line, each with its own direction. */
export function text(content: string, cls = 'content') {
  return h('div', { class: cls },
    ...content.split('\n').map((line) => {
      if (!line.trim()) return h('div', { class: 'blank-line' });
      const display = DISPLAY_MATH.exec(line);
      if (display) return mathNode(display[1], true);
      return h('div', { dir: lineDir(line) }, ...richInline(line));
    }),
  );
}

/** Short single-line text (choices, labels) with math support, no wrapper div per line. */
export function inline(content: string): HTMLElement {
  return h('span', { dir: lineDir(content) }, ...richInline(content));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- navigation -------------------------------------------------------------
// Each screen is a function that returns an element. We keep a stack of screens
// and sync it with browser history, so Android's back gesture goes to the
// previous screen instead of closing the app.

type Screen = () => HTMLElement;
const stack: Screen[] = [];
let root: HTMLElement;

function render() {
  root.replaceChildren(stack[stack.length - 1]());
  window.scrollTo(0, 0);
}

export function startNavigation(rootEl: HTMLElement, first: Screen) {
  root = rootEl;
  stack.push(first);
  window.addEventListener('popstate', () => {
    if (stack.length > 1) stack.pop();
    render();
  });
  render();
}

export function go(screen: Screen) {
  stack.push(screen);
  history.pushState(null, '');
  render();
}

export function back() {
  history.back(); // triggers popstate -> pops the stack
}

/** Re-render the current screen (e.g. after progress changed). */
export function refresh() {
  render();
}
