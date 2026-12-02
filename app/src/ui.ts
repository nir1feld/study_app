// Tiny helpers for building the DOM without a framework.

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

/** A block of content text (keeps line breaks, auto-detects RTL/LTR per paragraph). */
export function text(content: string, cls = 'content') {
  return h('div', { class: cls, dir: 'auto' }, content);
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
