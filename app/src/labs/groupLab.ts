// ============================================================================
// Group lab (Modern Algebra 104134).
//   1. Permutations: type σ and τ in cycle notation → two-line form, στ vs τσ
//      (with a trace of where each number goes), order, parity, inverse.
//   2. Z_n / U_n: the operation table; tap an element to see <a>, its order,
//      its cosets (colours) and Lagrange / Euler checks.
//   3. Euclid: the division table, gcd, Bezout coefficients and inverses mod n.
//   4. Challenge: random permutation / element — compute order, parity, inverse.
// All math lives in ./algebra.ts.
// ============================================================================

import type { CourseInfo } from '../types';
import { go, h, inline, setChildren, text } from '../ui';
import { screen, topbar } from '../screens/common';
import * as A from './algebra';

const card = (title: string, blurb: string, open: () => HTMLElement) =>
  h('button', { class: 'card', onclick: () => go(open) },
    h('div', { class: 'card-title' }, inline(title)), h('div', { class: 'muted small' }, inline(blurb)));

export function groupLabHome(_course: CourseInfo): HTMLElement {
  return screen(
    topbar('מעבדת חבורות'),
    text(String.raw`חבורה היא קבוצה עם פעולה שמקיימת סגירות, קיבוציות, איבר יחידה והפכי. כאן אפשר "לגעת" בחבורות מהקורס: תמורות ב-$S_n$, ו-$\mathbb{Z}_n$, $U_n$ — ולראות את המשפטים קורים.`, 'content muted'),
    h('div', { class: 'cards' },
      card('🔀 תמורות', 'כתיב מעגלי, הרכבה $\\sigma\\tau$ מול $\\tau\\sigma$, סדר, זוגיות והפכי', permScreen),
      card('🔢 $\\mathbb{Z}_n$ ו-$U_n$', 'טבלת הפעולה, $\\langle a\\rangle$, קוסטים, לגרנז׳ ואוילר', modScreen),
      card('➗ אוקלידס', 'ממג״ב, מקדמי בזו והפכי מודולו $n$ — צעד אחרי צעד', euclidScreen),
      card('🎯 אתגר', 'תמורה או איבר אקראי — מחשבים בעצמכם ובודקים', challengeScreen),
    ),
  );
}

// ---- shared bits ---------------------------------------------------------------------
const tex = (s: string) => inline(s);
/** Cycle notation as math, e.g. (1\ 2\ 4)(3\ 5). */
const cyc = (p: A.Perm) => A.formatCycles(p).replace(/ /g, '\\ ');

/** Two-line notation as a small table (always left-to-right). */
function twoLine(p: A.Perm): HTMLElement {
  const top = h('tr', null), bot = h('tr', null);
  for (let i = 1; i < p.length; i++) {
    top.append(h('td', null, String(i)));
    bot.append(h('td', { class: p[i] === i ? 'muted' : '' }, String(p[i])));
  }
  return h('table', { class: 'two-line', dir: 'ltr' }, top, bot);
}

function numberSelect(label: string, from: number, to: number, value: number, onChange: (v: number) => void) {
  const sel = h('select', { class: 'num-input', onchange: () => onChange(Number(sel.value)) },
    ...Array.from({ length: to - from + 1 }, (_, k) => h('option', { value: from + k, selected: from + k === value }, String(from + k))));
  return h('label', { class: 'inline-field' }, inline(label), ' ', sel);
}

// ---- 1. permutations -----------------------------------------------------------------
function permScreen(): HTMLElement {
  let n = 5;
  const sIn = h('input', { class: 'num-input wide', dir: 'ltr', value: '(1 2 4)', oninput: () => update() });
  const tIn = h('input', { class: 'num-input wide', dir: 'ltr', value: '(4 3 5)', oninput: () => update() });
  const out = h('div', null);

  function facts(name: string, p: A.Perm) {
    const s = A.sign(p);
    return h('div', { class: 'perm-facts' },
      h('div', { class: 'perm-name' }, tex(`$${name}=${cyc(p)}$`)),
      twoLine(p),
      text(`סדר: $o(${name})=${A.order(p)}$${A.cycles(p).length > 1 ? ` (ה-lcm של אורכי המעגלים ${A.cycles(p).map((c) => c.length).join(', ')})` : ''}\n`
        + `זוגיות: ${s === 1 ? 'זוגית' : 'אי-זוגית'}, $\\operatorname{sgn}(${name})=${s === 1 ? '+1' : '-1'}$\n`
        + `הפכי: $${name.length > 7 ? `(${name})` : name}^{-1}=${cyc(A.inverse(p))}$`, 'content small'),
    );
  }

  function trace(sigma: A.Perm, tau: A.Perm) {
    const rows = [];
    for (let i = 1; i < sigma.length; i++) {
      rows.push(h('tr', null, h('td', null, String(i)), h('td', null, '→'), h('td', null, String(tau[i])), h('td', null, '→'), h('td', { class: 'strong' }, String(sigma[tau[i]]))));
    }
    return h('table', { class: 'trace', dir: 'ltr' },
      h('tr', null, h('th', null, 'i'), h('th', null, ''), h('th', null, 'τ(i)'), h('th', null, ''), h('th', null, 'σ(τ(i))')), ...rows);
  }

  function update() {
    let sigma: A.Perm, tau: A.Perm;
    try { sigma = A.parseCycles(sIn.value, n); } catch (e) { setChildren(out, h('p', { class: 'bad-line' }, 'σ: ' + (e as Error).message)); return; }
    try { tau = A.parseCycles(tIn.value, n); } catch (e) { setChildren(out, h('p', { class: 'bad-line' }, 'τ: ' + (e as Error).message)); return; }
    const st = A.compose(sigma, tau), ts = A.compose(tau, sigma);
    setChildren(out,
      facts('\\sigma', sigma), facts('\\tau', tau),
      h('h2', null, inline('הרכבה: $\\sigma\\tau$ — קודם $\\tau$ ואז $\\sigma$')),
      trace(sigma, tau),
      facts('\\sigma\\tau', st),
      text(A.equal(st, ts)
        ? String.raw`כאן $\tau\sigma=\sigma\tau$ — התמורות מתחלפות (למשל כשהמעגלים זרים).`
        : String.raw`ובסדר ההפוך: $\tau\sigma=${cyc(ts)}$ — שונה! $S_n$ לא קומוטטיבית ($n\ge3$).`, 'content'),
    );
  }

  const nSel = numberSelect('$n=$', 2, 9, n, (v) => { n = v; update(); });
  update();
  return screen(
    topbar('תמורות'),
    text(String.raw`כתבו תמורות בכתיב מעגלי, למשל (1 2 4)(3 5). מכפלה של מעגלים מחושבת מימין לשמאל, כמו בהרצאה: $(1\ 2\ 4)(4\ 3\ 5)=(1\ 2\ 4\ 3\ 5)$. את הזהות כותבים e.`, 'content muted'),
    h('div', { class: 'controls-col' }, nSel,
      h('label', { class: 'inline-field' }, inline('$\\sigma=$'), ' ', sIn),
      h('label', { class: 'inline-field' }, inline('$\\tau=$'), ' ', tIn)),
    out,
  );
}

// ---- 2. Z_n and U_n ------------------------------------------------------------------
const COSET_COLORS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'];

function modScreen(): HTMLElement {
  let kind: 'Z' | 'U' = 'U';
  let n = 10;
  let a = 9; // ⟨9⟩ = {1, 9} in U_10 — the lecture's coset example
  const tableBox = h('div', { class: 'cayley-box' });
  const info = h('div', { class: 'content' });
  const kindBtns = h('div', { class: 'seg' });

  function render() {
    const G = A.modGroup(kind, n);
    if (!G.elements.includes(a)) a = G.elements[Math.min(1, G.elements.length - 1)];
    const H = A.generated(G, a);
    const cs = A.cosets(G, H);
    const colorOf = new Map<number, string>();
    cs.forEach((c, k) => c.forEach((x) => colorOf.set(x, COSET_COLORS[k % COSET_COLORS.length])));

    setChildren(kindBtns,
      h('button', { class: 'chip' + (kind === 'Z' ? ' on' : ''), onclick: () => { kind = 'Z'; render(); } }, inline('$\\mathbb{Z}_n$ (חיבור)')),
      h('button', { class: 'chip' + (kind === 'U' ? ' on' : ''), onclick: () => { kind = 'U'; render(); } }, inline('$U_n$ (כפל)')));

    // operation table: header row/column = elements, tap a header to pick a
    const table = h('table', { class: 'cayley', dir: 'ltr' });
    table.append(h('tr', null, h('th', null, G.symbol), ...G.elements.map((x) =>
      h('th', { class: 'pick' + (x === a ? ' on' : ''), onclick: () => { a = x; render(); } }, String(x)))));
    for (const x of G.elements) {
      table.append(h('tr', null,
        h('th', { class: 'pick' + (x === a ? ' on' : ''), onclick: () => { a = x; render(); } }, String(x)),
        ...G.elements.map((y) => { const v = G.op(x, y); return h('td', { class: colorOf.get(v) + (v === G.identity ? ' id' : '') }, String(v)); })));
    }
    setChildren(tableBox, table);

    const name = kind === 'Z' ? `\\mathbb{Z}_{${n}}` : `U_{${n}}`;
    const pow = (k: number) => (kind === 'Z' ? `${k}\\cdot${a}` : `${a}^{${k}}`);
    const gens = A.generators(G);
    const lines = [
      `גודל החבורה: $|${name}|=${G.elements.length}${kind === 'U' ? `=\\varphi(${n})` : ''}$. לחצו על איבר בשורה/עמודה הראשונה.`,
      `$\\langle ${a}\\rangle=\\{${H.join(',')}\\}$ — החזקות ${H.map((x, k) => `$${pow(k)}=${x}$`).slice(1, 6).join(', ')}${H.length > 6 ? ', …' : ''}`,
      `$o(${a})=${H.length}$, ו-$${H.length}\\mid${G.elements.length}$ ✓ (לגרנז׳: סדר של איבר מחלק את סדר החבורה)`,
      `יש $${cs.length}$ קוסטים של $\\langle ${a}\\rangle$ (כל צבע בטבלה = קוסט), כל אחד בגודל $${H.length}$: $${cs.length}\\cdot${H.length}=${G.elements.length}$.`,
      gens.length ? `$${name}$ ציקלית; יוצרים: $${gens.join(', ')}$` : `$${name}$ לא ציקלית — אין איבר מסדר $${G.elements.length}$.`,
    ];
    if (kind === 'U' && n > 1) lines.push(`אוילר: $${a}^{\\varphi(${n})}=${a}^{${A.phi(n)}}\\equiv1 \\pmod{${n}}$ — כי $o(${a})\\mid\\varphi(${n})$.`);
    setChildren(info, ...lines.map((l) => text(l, 'content')));
  }

  const nSel = numberSelect('$n=$', 2, 16, n, (v) => { n = v; render(); });
  render();
  return screen(topbar('חבורות מודולו n'), h('div', { class: 'controls-col' }, kindBtns, nSel), tableBox, info);
}

// ---- 3. Euclid -----------------------------------------------------------------------
function euclidScreen(): HTMLElement {
  const aIn = h('input', { class: 'num-input', type: 'number', dir: 'ltr', value: '240', oninput: () => update() });
  const bIn = h('input', { class: 'num-input', type: 'number', dir: 'ltr', value: '46', oninput: () => update() });
  const out = h('div', null);

  function update() {
    const a = Math.floor(Math.abs(Number(aIn.value))), b = Math.floor(Math.abs(Number(bIn.value)));
    if (!Number.isFinite(a) || !Number.isFinite(b) || (a === 0 && b === 0) || a > 1e9 || b > 1e9) { setChildren(out, h('p', { class: 'bad-line' }, 'הכניסו שני מספרים שלמים חיוביים')); return; }
    const r = A.extendedEuclid(a, b);
    const table = h('table', { class: 'trace', dir: 'ltr' },
      ...r.rows.map((row) => h('tr', null, h('td', null, inline(`$${row.a}=${row.q}\\cdot${row.b}+${row.r}$`)))));
    const inv = r.g === 1 ? A.mod(r.s, b) : null;
    setChildren(out, table,
      text(`$\\gcd(${a},${b})=${r.g}$ — השארית האחרונה שאינה 0.\n`
        + `מקדמי בזו (מהצבה לאחור): $${r.s}\\cdot${a}+(${r.t})\\cdot${b}=${r.g}$\n`
        + (b > 1 ? (inv !== null
          ? `לכן $${a}$ הפיך מודולו $${b}$: $${a}^{-1}\\equiv${inv}\\pmod{${b}}$ (בדיקה: $${a}\\cdot${inv}=${a * inv}\\equiv1$).`
          : `$\\gcd\\ne1$, ולכן $${a}$ לא הפיך מודולו $${b}$ (הוא מחלק אפס או 0 ב-$\\mathbb{Z}_{${b}}$).`) : ''), 'content'));
  }
  update();
  return screen(topbar('האלגוריתם של אוקלידס'),
    text(String.raw`חילוק עם שארית שוב ושוב: $\gcd(a,b)=\gcd(b,r)$. ההצבה לאחור נותנת $s,t$ עם $sa+tb=\gcd(a,b)$ — ומשם ההפכי מודולו $n$.`, 'content muted'),
    h('div', { class: 'controls-col' },
      h('label', { class: 'inline-field' }, inline('$a=$'), ' ', aIn),
      h('label', { class: 'inline-field' }, inline('$b=$'), ' ', bIn)),
    out);
}

// ---- 4. challenge --------------------------------------------------------------------
function challengeScreen(): HTMLElement {
  let score = 0, tries = 0;
  const body = h('div', null);
  const ri = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

  interface Task { prompt: string; fields: { label: string; answer: number; hint?: string }[]; explain: string }

  function makeTask(): Task {
    const kind = ri(0, 2);
    if (kind === 0) {
      const n = ri(5, 9);
      let p = A.randomPerm(n);
      while (A.cycles(p).length === 0) p = A.randomPerm(n);
      const two = Array.from({ length: n }, (_, i) => p[i + 1]).join(' ');
      return {
        prompt: `נתונה התמורה ב-$S_{${n}}$ (שורה תחתונה של הכתיב הדו-שורתי, עבור $1..${n}$): $${two.replace(/ /g, '\\ ')}$.\nמה הסדר שלה, ומה הסימן שלה ($1$ או $-1$)?`,
        fields: [{ label: '$o(\\sigma)$', answer: A.order(p) }, { label: '$\\operatorname{sgn}(\\sigma)$', answer: A.sign(p) }],
        explain: `מעגלים: $\\sigma=${cyc(p)}$. הסדר = lcm של אורכי המעגלים; הסימן = $(-1)^{\\sum(k_i-1)}$.`,
      };
    }
    if (kind === 1) {
      const ns = [7, 9, 10, 11, 13, 14, 15, 16, 17, 18, 20];
      const n = ns[ri(0, ns.length - 1)];
      const G = A.modGroup('U', n);
      const a = G.elements[ri(1, G.elements.length - 1)];
      return {
        prompt: `מה הסדר של $${a}$ בחבורה $U_{${n}}$?`,
        fields: [{ label: `$o(${a})$`, answer: A.elementOrder(G, a) }],
        explain: `$\\langle ${a}\\rangle=\\{${A.generated(G, a).join(',')}\\}$. הסדר חייב לחלק את $\\varphi(${n})=${A.phi(n)}$.`,
      };
    }
    const ns = [11, 13, 17, 19, 23, 26, 27, 29, 31];
    const n = ns[ri(0, ns.length - 1)];
    let a = ri(2, n - 1);
    while (A.gcd(a, n) !== 1) a = ri(2, n - 1);
    const inv = A.inverseMod(a, n)!;
    return {
      prompt: `מצאו את ההפכי של $${a}$ מודולו $${n}$ (מספר בין $0$ ל-$${n - 1}$).`,
      fields: [{ label: `$${a}^{-1}$`, answer: inv }],
      explain: `אוקלידס המורחב נותן $s\\cdot${a}+t\\cdot${n}=1$, ו-$s\\equiv${inv}$. בדיקה: $${a}\\cdot${inv}=${a * inv}\\equiv1\\pmod{${n}}$.`,
    };
  }

  function next() {
    const t = makeTask();
    const inputs = t.fields.map(() => h('input', { class: 'num-input', type: 'text', inputmode: 'numeric', dir: 'ltr' }));
    const out = h('div', null);
    setChildren(body,
      h('p', { class: 'meta' }, 'ניקוד: ', h('bdi', { dir: 'ltr' }, `${score} / ${tries}`)),
      text(t.prompt, 'content'),
      h('div', { class: 'controls-col' }, ...t.fields.map((f, k) => h('label', { class: 'inline-field' }, inline(f.label), ' ', inputs[k]))),
      h('div', { class: 'controls' },
        h('button', { class: 'btn', onclick: () => {
          const ok = t.fields.map((f, k) => Number(inputs[k].value.trim().replace('−', '-')) === f.answer && inputs[k].value.trim() !== '');
          const all = ok.every(Boolean);
          tries++; if (all) score++;
          setChildren(out,
            h('div', { class: 'verdict ' + (all ? 'good' : 'bad') }, all ? 'נכון! ✓' : 'לא בדיוק — הנה הפתרון:'),
            ...t.fields.map((f, k) => h('div', { class: ok[k] ? 'ok-line' : 'bad-line' }, inline(f.label + ': '), 'שלך ', h('bdi', { dir: 'ltr' }, inputs[k].value || '—'), ', נכון ', h('bdi', { dir: 'ltr' }, String(f.answer)))),
            text(t.explain, 'content explanation'),
            h('button', { class: 'btn', onclick: next }, 'שאלה הבאה'));
        } }, 'בדיקה')),
      out);
  }
  next();
  return screen(topbar('אתגר: חבורות'), body);
}
