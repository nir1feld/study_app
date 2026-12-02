import { h, back } from '../ui';

/** Top bar with an optional back button (→ points "back" in RTL). */
export function topbar(title: string, withBack = true) {
  return h(
    'header',
    { class: 'topbar' },
    withBack ? h('button', { class: 'icon-btn', 'aria-label': 'חזרה', onclick: back }, '→') : null,
    h('h1', null, title),
  );
}

export function screen(...children: (HTMLElement | null)[]) {
  return h('main', { class: 'screen' }, ...children);
}
