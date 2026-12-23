// ============================================================================
// Equivalent-circuits lab (Electronic Circuits 044137).
//   1. Stage walkthrough: original circuit → AC ground → small-signal model →
//      simplified → two-port equivalent. Sliders change gm, ro, RD, RS and the
//      app compares the formula-sheet answer with a full numerical solve.
//   2. "Why small signal?": the square-law curve, its tangent, and the distortion
//      you get when the input swing is not small.
//   3. Miller's theorem: a capacitor across an inverting amp looks (1 − Av) times bigger.
//   4. Challenge: random stage + values, you compute Av, Rin, Rout.
// ============================================================================

import { drawSchematic, frameFor, type Part } from '../circuit/schematic';
import type { CourseInfo } from '../types';
import { go, h, inline, setChildren, text } from '../ui';
import { screen, topbar } from '../screens/common';
import { DEFAULT_PARAMS, equivalentStep, measure, STAGES, type Stage, type StageParams } from './stages';

// ---- number formatting --------------------------------------------------------------
const sig = (x: number, d = 3) => (Math.abs(x) >= 100 ? x.toFixed(0) : Number(x.toPrecision(d)).toString());
export function fmtOhm(r: number): string {
  if (!Number.isFinite(r)) return '∞';
  if (Math.abs(r) >= 1e6) return sig(r / 1e6) + ' MΩ';
  if (Math.abs(r) >= 1e3) return sig(r / 1e3) + ' kΩ';
  return sig(r) + ' Ω';
}
const fmtGain = (a: number) => (a >= 0 ? '' : '−') + sig(Math.abs(a));

// ---- a slider row (optionally logarithmic) ------------------------------------------
function slider(opts: {
  label: string; min: number; max: number; value: number; log?: boolean;
  fmt: (v: number) => string; onInput: (v: number) => void;
}) {
  const toPos = (v: number) => (opts.log ? Math.log(v / opts.min) / Math.log(opts.max / opts.min) : (v - opts.min) / (opts.max - opts.min)) * 1000;
  const fromPos = (p: number) => (opts.log ? opts.min * Math.pow(opts.max / opts.min, p / 1000) : opts.min + ((opts.max - opts.min) * p) / 1000);
  const val = h('span', { class: 'slider-val', dir: 'ltr' }, opts.fmt(opts.value));
  const input = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: Math.round(toPos(opts.value)), oninput: () => {
    const v = fromPos(Number(input.value));
    val.textContent = opts.fmt(v);
    opts.onInput(v);
  } });
  return h('label', { class: 'slider-row' }, h('span', { class: 'slider-label' }, inline(opts.label)), input, val);
}

// ---- home --------------------------------------------------------------------------
export function equivalentLabHome(_course: CourseInfo): HTMLElement {
  const card = (title: string, blurb: string, open: () => HTMLElement) =>
    h('button', { class: 'card', onclick: () => go(open) },
      h('div', { class: 'card-title' }, inline(title)), h('div', { class: 'muted small' }, inline(blurb)));

  return screen(
    topbar('מעבדת מעגלים שקולים'),
    text(String.raw`מעגל שקול = מעגל פשוט יותר שמתנהג בדיוק אותו דבר מבחינת מה שמעניין אותנו (כאן: האות הקטן).
המטרה: להפוך כל מגבר עם טרנזיסטורים לשלושה מספרים — $A_v$, $R_{in}$, $R_{out}$ — שאיתם קל לעבוד.`, 'content muted'),
    h('h2', null, 'דרגות הגבר בסיסיות (דף נוסחאות, סעיף 11)'),
    h('div', { class: 'cards' }, ...STAGES.map((s) => card(s.name, s.tex.Av.replace(/^/, '$').replace(/$/, '$').replace(/\\overset.*$/, '$'), () => stageScreen(s)))),
    h('h2', null, 'להבין למה זה עובד'),
    h('div', { class: 'cards' },
      card('למה "אות קטן"? — ליניאריזציה', 'עקומת $I_D(V_{GS})$, המשיק בנקודת העבודה, ומה קורה כשהאות גדול מדי', linearizationScreen),
      card('משפט מילר', 'קבל בין כניסה ליציאה של מגבר מהפך נראה גדול פי $(1-A_v)$', millerScreen),
    ),
    h('h2', null, 'תרגול'),
    h('div', { class: 'cards' },
      card('🎯 אתגר: חשבו בעצמכם', 'דרגה אקראית עם ערכים — מחשבים $A_v$, $R_{in}$, $R_{out}$ ובודקים', challengeScreen),
    ),
  );
}

// ---- stage walkthrough ---------------------------------------------------------------
function stageScreen(stage: Stage): HTMLElement {
  const p: StageParams = { ...DEFAULT_PARAMS };
  let lambdaZero = false;
  let i = 0;
  const steps = () => [...stage.steps, equivalentStep(stage, params())];
  const params = (): StageParams => ({ ...p, ro: lambdaZero ? Infinity : p.ro });

  const sch = h('div', { class: 'schematic-box' });
  const stepText = h('div', { class: 'step-text' });
  const nav = h('div', { class: 'controls' });
  const results = h('div', { class: 'results-box' });

  function renderStep() {
    const st = steps()[i];
    setChildren(sch, drawSchematic(st.parts, 11, 9, frameFor(steps().map((s) => s.parts))));
    setChildren(stepText, h('h2', null, inline(st.title)), text(st.text));
    setChildren(nav,
      h('button', { class: 'btn secondary', disabled: i === 0, onclick: () => { i--; renderStep(); } }, '→ הקודם'),
      h('span', { class: 'muted', dir: 'ltr' }, `${i + 1} / ${steps().length}`),
      h('button', { class: 'btn', disabled: i === steps().length - 1, onclick: () => { i++; renderStep(); } }, 'הבא ←'),
    );
  }

  function renderResults() {
    const q = params();
    const m = measure(stage, q);
    const row = (name: string, tex: string, f: number, num: number, fmt: (x: number) => string) => {
      const same = (!Number.isFinite(f) && !Number.isFinite(num)) || Math.abs(f - num) <= 1e-6 * Math.max(1, Math.abs(f));
      return h('tr', null,
        h('td', null, inline('$' + name + '$')),
        h('td', { dir: 'ltr' }, fmt(f)),
        h('td', { dir: 'ltr' }, fmt(num), same ? ' ✓' : ' ✗'),
        h('td', { class: 'small' }, inline('$' + tex.replace(/^[^=]*=/, '') + '$')),
      );
    };
    setChildren(results,
      h('table', { class: 'res-table' },
        h('thead', null, h('tr', null, h('th', null, ''), h('th', null, 'נוסחה'), h('th', null, 'פתרון מלא'), h('th', null, 'ביטוי'))),
        h('tbody', null,
          row('A_v', stage.tex.Av.replace(/\\ \\overset.*$/, ''), stage.formula.Av(q), m.Av, fmtGain),
          row('R_{in}', stage.tex.Rin.replace(/\\approx.*$/, ''), stage.formula.Rin(q), m.Rin, fmtOhm),
          row('R_{out}', stage.tex.Rout, stage.formula.Rout(q), m.Rout, fmtOhm),
        ),
      ),
      h('p', { class: 'muted small' }, inline('"פתרון מלא": המחשב פותר את כל מעגל האות הקטן בחוקי קירכהוף, כמו שעושה SPICE. הסימן ✓ אומר שהמעגל השקול נותן בדיוק אותה תוצאה.')),
    );
    if (i === steps().length - 1) renderStep(); // the last step shows R_in symbol depending on values
  }

  const sliders = h('div', { class: 'sliders' },
    slider({ label: '$g_m$', min: 0.1e-3, max: 10e-3, value: p.gm, log: true, fmt: (v) => sig(v * 1e3) + ' mA/V', onInput: (v) => { p.gm = v; renderResults(); } }),
    slider({ label: '$r_o$', min: 5e3, max: 500e3, value: p.ro, log: true, fmt: fmtOhm, onInput: (v) => { p.ro = v; renderResults(); } }),
    stage.uses.includes('RD') ? slider({ label: '$R_D$', min: 1e3, max: 100e3, value: p.RD, log: true, fmt: fmtOhm, onInput: (v) => { p.RD = v; renderResults(); } }) : null,
    stage.uses.includes('RS') ? slider({ label: '$R_S$', min: 100, max: 10e3, value: p.RS, log: true, fmt: fmtOhm, onInput: (v) => { p.RS = v; renderResults(); } }) : null,
    h('label', { class: 'check-row' },
      h('input', { type: 'checkbox', onchange: (e: Event) => { lambdaZero = (e.target as HTMLInputElement).checked; renderResults(); } }),
      inline(' $\\lambda=0$ (בלי $r_o$, כמו בשורה השנייה בטבלה)')),
  );

  renderStep();
  renderResults();
  return screen(
    topbar(stage.short),
    h('h2', { class: 'stage-name' }, inline(stage.name)),
    sch, stepText, nav,
    h('section', null, h('h2', null, 'שחקו עם הערכים'), sliders, results),
  );
}

// ---- why small signal: linearization ----------------------------------------------
function linearizationScreen(): HTMLElement {
  const k = 2e-3, VT = 0.5; // A/V², V — illustrative values
  let V0 = 1.0, a = 0.1;
  const plotBox = h('div', { class: 'plot-box' });
  const timeBox = h('div', { class: 'plot-box' });
  const info = h('div', { class: 'step-text' });

  const ID = (v: number) => (v > VT ? (k / 2) * (v - VT) ** 2 : 0);

  function svgPlot(w: number, hgt: number, draw: (sx: (x: number) => number, sy: (y: number) => number) => string, xr: [number, number], yr: [number, number], xl: string, yl: string) {
    const pad = 34;
    const sx = (x: number) => pad + ((x - xr[0]) / (xr[1] - xr[0])) * (w - pad - 8);
    const sy = (y: number) => hgt - pad + 8 - ((y - yr[0]) / (yr[1] - yr[0])) * (hgt - pad - 8);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${hgt}`);
    svg.setAttribute('class', 'plot');
    svg.innerHTML = `<line x1="${sx(xr[0])}" y1="${sy(yr[0])}" x2="${sx(xr[1])}" y2="${sy(yr[0])}" class="axis"/>
      <line x1="${sx(xr[0])}" y1="${sy(yr[0])}" x2="${sx(xr[0])}" y2="${sy(yr[1])}" class="axis"/>
      <text x="${w - 8}" y="${hgt - 6}" text-anchor="end" class="axis-label">${xl}</text>
      <text x="4" y="14" class="axis-label">${yl}</text>` + draw(sx, sy);
    return svg;
  }

  function render() {
    const Vov = V0 - VT;
    const gm = k * Vov, I0 = ID(V0);
    const yMax = ID(2) * 1e3;
    const curve = Array.from({ length: 121 }, (_, j) => j * (2 / 120));
    const plot = svgPlot(320, 220, (sx, sy) => {
      const path = curve.map((v, j) => `${j ? 'L' : 'M'}${sx(v)},${sy(ID(v) * 1e3)}`).join('');
      const t0 = V0 - 0.6, t1 = V0 + 0.6;
      const tan = `M${sx(t0)},${sy((I0 + gm * (t0 - V0)) * 1e3)}L${sx(t1)},${sy((I0 + gm * (t1 - V0)) * 1e3)}`;
      return `<rect x="${sx(V0 - a)}" y="${sy(yMax)}" width="${sx(V0 + a) - sx(V0 - a)}" height="${sy(0) - sy(yMax)}" class="swing"/>
        <path d="${path}" class="curve"/><path d="${tan}" class="tangent"/>
        <circle cx="${sx(V0)}" cy="${sy(I0 * 1e3)}" r="4" class="qpoint"/>`;
    }, [0, 2], [0, yMax], 'V_GS [V]', 'I_D [mA]');

    // time domain: actual vs linear model, two periods
    const ts = Array.from({ length: 161 }, (_, j) => j / 80);
    const actual = ts.map((t) => ID(V0 + a * Math.sin(2 * Math.PI * t)) * 1e3);
    const linear = ts.map((t) => (I0 + gm * a * Math.sin(2 * Math.PI * t)) * 1e3);
    const lo = Math.min(...actual, ...linear), hi = Math.max(...actual, ...linear);
    const tplot = svgPlot(320, 170, (sx, sy) => {
      const p = (ys: number[]) => ts.map((t, j) => `${j ? 'L' : 'M'}${sx(t)},${sy(ys[j])}`).join('');
      return `<path d="${p(linear)}" class="tangent"/><path d="${p(actual)}" class="curve"/>`;
    }, [0, 2], [lo - 0.02, hi + 0.02], 't', 'i_D [mA]');
    setChildren(plotBox, plot);
    setChildren(timeBox, tplot, h('div', { class: 'legend small' },
      h('span', { class: 'lg-curve' }, '— הזרם האמיתי'), ' ', h('span', { class: 'lg-tan' }, '— ', inline('המודל הליניארי ($g_m$)'))));
    // second-harmonic distortion of a square law: (k/2)a²/2 relative to k·Vov·a  =  a / (4·Vov)
    const hd2 = Vov > 0 ? (100 * a) / (4 * Vov) : Infinity;
    const cut = V0 - a < VT;
    setChildren(info, text(String.raw`$V_{ov}=V_{GS}-V_T=${sig(Vov)}\,V$, ו-$g_m=k\,V_{ov}=${sig(gm * 1e3)}\,mA/V$ — השיפוע של המשיק.
פיתוח: $i_D=\frac k2(V_{ov}+v_{gs})^2=I_D+\underbrace{k V_{ov}}_{g_m}v_{gs}+\frac k2 v_{gs}^2$.
המודל הליניארי זורק את האיבר $\frac k2 v_{gs}^2$ — וזה בסדר רק כש-$v_{gs}\ll 2V_{ov}$.
עיוות הרמוניה שנייה: $\frac{a}{4V_{ov}}\approx ${sig(hd2, 2)}\%$` + (cut ? '\n⚠ הנדנוד מוריד את $V_{GS}$ מתחת ל-$V_T$: הטרנזיסטור נכנס לקטעון והאות נחתך.' : '')));
  }

  render();
  return screen(
    topbar('למה "אות קטן"?'),
    text(String.raw`הטרנזיסטור לא ליניארי: $I_D=\frac k2(V_{GS}-V_T)^2$. אבל אם מסתכלים על שינויים קטנים סביב נקודת עבודה, העקומה כמעט ישרה — המשיק שלה. השיפוע של המשיק הוא $g_m$, וזה כל רעיון "סכמת התמורה לאות קטן".
הזיזו את נקודת העבודה ואת גודל האות וראו מתי המשיק כבר לא מתאר את העקומה. (ערכים להמחשה: $k=2\,mA/V^2$, $V_T=0.5$ V.)`, 'content muted'),
    plotBox,
    h('div', { class: 'sliders' },
      slider({ label: 'נקודת עבודה $V_{GS}$', min: 0.6, max: 1.6, value: V0, fmt: (v) => sig(v) + ' V', onInput: (v) => { V0 = v; render(); } }),
      slider({ label: 'משרעת האות $a$', min: 0.005, max: 0.5, value: a, log: true, fmt: (v) => sig(v * 1e3) + ' mV', onInput: (v) => { a = v; render(); } }),
    ),
    timeBox, info,
  );
}

// ---- Miller ---------------------------------------------------------------------
function millerScreen(): HTMLElement {
  let Av = -10, C = 1e-12, Rsig = 10e3;
  const before = h('div', { class: 'schematic-box' });
  const after = h('div', { class: 'schematic-box' });
  const info = h('div', { class: 'step-text' });
  const fmtC = (c: number) => (Math.abs(c) >= 1e-9 ? sig(c * 1e9) + ' nF' : sig(c * 1e12) + ' pF');

  const amp: Part[] = [{ t: 'amp', at: [4.5, 4], label: 'A_v' }];
  setChildren(before, drawSchematic([
    { t: 'port', at: [1.5, 4], label: 'v_1' }, { t: 'wire', pts: [[1.5, 4], [4.5, 4]] }, ...amp,
    { t: 'wire', pts: [[6.1, 4], [9, 4]] }, { t: 'port', at: [9, 4], label: 'v_2', side: 'right' },
    { t: 'wire', pts: [[3, 4], [3, 1.5], [4.3, 1.5]] }, { t: 'cap', a: [4.3, 1.5], b: [6.7, 1.5], label: 'C_{12}', hl: true },
    { t: 'wire', pts: [[6.7, 1.5], [7.6, 1.5], [7.6, 4]] }, { t: 'dot', at: [3, 4] }, { t: 'dot', at: [7.6, 4] },
  ], 11, 6.5));
  setChildren(after, drawSchematic([
    { t: 'port', at: [1.5, 3], label: 'v_1' }, { t: 'wire', pts: [[1.5, 3], [4.5, 3]] }, { t: 'amp', at: [4.5, 3], label: 'A_v' },
    { t: 'wire', pts: [[6.1, 3], [9, 3]] }, { t: 'port', at: [9, 3], label: 'v_2', side: 'right' },
    { t: 'cap', a: [3, 3], b: [3, 5.6], label: 'C_1', hl: true }, { t: 'gnd', at: [3, 6.05] }, { t: 'dot', at: [3, 3] },
    { t: 'cap', a: [7.6, 3], b: [7.6, 5.6], label: 'C_2', hl: true }, { t: 'gnd', at: [7.6, 6.05] }, { t: 'dot', at: [7.6, 3] },
  ], 11, 6.5));

  function render() {
    const C1 = C * (1 - Av), C2 = C * (1 - 1 / Av);
    const f = 1 / (2 * Math.PI * Rsig * C1);
    const fmtF = (x: number) => (x >= 1e9 ? sig(x / 1e9) + ' GHz' : x >= 1e6 ? sig(x / 1e6) + ' MHz' : x >= 1e3 ? sig(x / 1e3) + ' kHz' : sig(x) + ' Hz');
    setChildren(info, text(String.raw`$C_1=C_{12}(1-A_v)=${fmtC(C1)}$     $C_2=C_{12}(1-\tfrac1{A_v})=${fmtC(C2)}$
למה? המתח על $C_{12}$ הוא $v_1-v_2=v_1(1-A_v)$. במגבר מהפך עם $A_v=${fmtGain(Av)}$ זה פי $${sig(1 - Av)}$ מהמתח בכניסה — אז נכנס פי $${sig(1 - Av)}$ יותר זרם, כאילו הקבל גדול כל כך.
עם התנגדות מקור $R_{sig}$ הקוטב בכניסה (ZVTC): $f_p\approx\frac{1}{2\pi R_{sig}C_1}=${fmtF(f)}$ — הגבר גבוה "קונה" רוחב סרט נמוך.`));
  }

  render();
  return screen(
    topbar('משפט מילר'),
    text(String.raw`משפט מילר (דף נוסחאות סעיף 13): עכבה $Z_{12}$ שמחוברת בין הכניסה ליציאה של מגבר עם הגבר $A_v$ שקולה לשתי עכבות לאדמה:
$$Z_1=\frac{Z_{12}}{1-A_v}\qquad Z_2=\frac{Z_{12}}{1-\frac1{A_v}}$$
לקבל ($Z=\frac1{sC}$) זה אומר: $C_1=C_{12}(1-A_v)$ — וזו הסיבה ש-$C_{gd}$ קטן הורס את התגובה לתדר של מגבר CS.`, 'content muted'),
    h('h2', null, 'לפני'), before, h('h2', null, 'אחרי — המעגל השקול'), after,
    h('div', { class: 'sliders' },
      slider({ label: '$A_v$', min: -100, max: -0.5, value: Av, fmt: (v) => fmtGain(v), onInput: (v) => { Av = v; render(); } }),
      slider({ label: '$C_{12}$', min: 0.1e-12, max: 10e-12, value: C, log: true, fmt: fmtC, onInput: (v) => { C = v; render(); } }),
      slider({ label: '$R_{sig}$', min: 100, max: 1e6, value: Rsig, log: true, fmt: fmtOhm, onInput: (v) => { Rsig = v; render(); } }),
    ),
    info,
  );
}

// ---- challenge -------------------------------------------------------------------
function challengeScreen(): HTMLElement {
  const body = h('div');
  let score = 0, tries = 0;
  const pick = <T>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

  /** Parse "12.5", "12.5k", "1.2M", "inf", "∞". Resistances in kΩ if no suffix given. */
  function parse(s: string, isR: boolean): number {
    const t = s.trim().toLowerCase().replace(/ω|ohm|Ω/g, '');
    if (/^(inf|∞|infinity)$/.test(t)) return Infinity;
    const m = /^(−|-)?\s*([\d.]+)\s*(k|m|meg)?$/.exec(t);
    if (!m) return NaN;
    let v = Number(m[2]) * (m[1] ? -1 : 1);
    if (isR) v *= m[3] === 'm' || m[3] === 'meg' ? 1e6 : m[3] === 'k' || !m[3] ? 1e3 : 1;
    return v;
  }
  const close = (a: number, b: number) => (!Number.isFinite(a) && !Number.isFinite(b)) || Math.abs(a - b) <= 0.02 * Math.abs(b);

  function next() {
    const stage = pick(STAGES);
    const p: StageParams = {
      gm: pick([1, 2, 4, 5]) * 1e-3,
      ro: pick([Infinity, 20e3, 50e3, 100e3]),
      RD: pick([5, 10, 20]) * 1e3,
      RS: pick([0.5, 1, 2]) * 1e3,
    };
    const ans = { Av: stage.formula.Av(p), Rin: stage.formula.Rin(p), Rout: stage.formula.Rout(p) };
    const given = [`$g_m=${p.gm * 1e3}\\,mA/V$`, Number.isFinite(p.ro) ? `$r_o=${p.ro / 1e3}\\,k\\Omega$` : '$\\lambda=0$ (אין $r_o$)',
      stage.uses.includes('RD') ? `$R_D=${p.RD / 1e3}\\,k\\Omega$` : '', stage.uses.includes('RS') ? `$R_S=${p.RS / 1e3}\\,k\\Omega$` : ''].filter(Boolean).join('   ');

    const field = (label: string, ph: string) => {
      const input = h('input', { class: 'num-input', dir: 'ltr', inputmode: 'decimal', placeholder: ph });
      return { input, row: h('label', { class: 'slider-row' }, h('span', { class: 'slider-label' }, inline(label)), input) };
    };
    const fAv = field('$A_v$', 'e.g. -13.3'), fRin = field('$R_{in}$ [kΩ]', 'kΩ or inf'), fRout = field('$R_{out}$ [kΩ]', 'kΩ');
    const out = h('div');

    setChildren(body,
      h('p', { class: 'meta' }, h('span', null, 'ניקוד: ', h('bdi', { dir: 'ltr' }, `${score} / ${tries}`))),
      h('h2', null, inline(stage.name)),
      h('div', { class: 'schematic-box' }, drawSchematic(stage.steps[0].parts, 11, 9, frameFor([stage.steps[0].parts]))),
      text(given + '\nחשבו את $A_v$, $R_{in}$, $R_{out}$ (עכבות ב-kΩ, אינסוף = inf). סטייה של עד 2% מתקבלת.', 'content prompt'),
      h('div', { class: 'sliders' }, fAv.row, fRin.row, fRout.row),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => {
          const res = [
            ['A_v', parse(fAv.input.value, false), ans.Av, fmtGain],
            ['R_{in}', parse(fRin.input.value, true), ans.Rin, fmtOhm],
            ['R_{out}', parse(fRout.input.value, true), ans.Rout, fmtOhm],
          ] as const;
          const allOk = res.every(([, g, a]) => close(g, a));
          tries++; if (allOk) score++;
          setChildren(out,
            h('div', { class: 'verdict ' + (allOk ? 'good' : 'bad') }, allOk ? 'נכון! ✓' : 'לא בדיוק — הנה הפתרון:'),
            ...res.map(([n, g, a, f]) => h('div', { class: close(g, a) ? 'ok-line' : 'bad-line' },
              inline(`$${n}$: `), 'שלך ', h('bdi', { dir: 'ltr' }, Number.isNaN(g) ? '—' : f(g)), ', נכון ', h('bdi', { dir: 'ltr' }, f(a)))),
            text(`$${stage.tex.Av}$\n$${stage.tex.Rin}$\n$${stage.tex.Rout}$`, 'content explanation'),
            h('button', { class: 'btn', onclick: next }, 'שאלה הבאה'),
          );
        } }, 'בדיקה'),
        h('button', { class: 'btn secondary', onclick: () => go(() => stageScreen(stage)) }, 'פתח את הדרגה במעבדה'),
      ),
      out,
    );
  }

  next();
  return screen(topbar('אתגר: מעגלים שקולים'), body);
}
