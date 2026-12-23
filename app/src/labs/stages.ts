// ============================================================================
// The four basic MOSFET amplifier stages from the course formula sheet (סעיף 11),
// each with:
//   - its small-signal netlist (solved numerically by circuit/mna.ts),
//   - the formula-sheet expressions for Av, Rin, Rout,
//   - the step-by-step drawings for "original circuit → small-signal equivalent".
// Text uses $...$ for math (rendered by KaTeX).
// ============================================================================

import type { Element } from '../circuit/mna';
import { solve } from '../circuit/mna';
import type { Part } from '../circuit/schematic';

export interface StageParams {
  gm: number; // S
  ro: number; // Ω (Infinity = λ = 0)
  RD: number; // Ω
  RS: number; // Ω
}

export interface Step { title: string; text: string; parts: Part[] }

export interface Stage {
  id: string;
  name: string;
  short: string;
  uses: ('RD' | 'RS')[];
  /** Formula-sheet results (the "hand" answer). */
  formula: { Av: (p: StageParams) => number; Rin: (p: StageParams) => number; Rout: (p: StageParams) => number };
  tex: { Av: string; Rin: string; Rout: string };
  inputNode: string;
  netlist: (p: StageParams) => Element[];
  steps: Step[]; // without the final "equivalent" step, which is shared
}

const par = (...rs: number[]) => 1 / rs.reduce((s, r) => s + 1 / r, 0); // a ‖ b ‖ …  (∞ works: 1/∞ = 0)

/** Adds r_o only when it is finite (λ = 0 means no r_o at all). */
const ro = (p: StageParams, a: string, b: string): Element[] => (Number.isFinite(p.ro) ? [{ kind: 'R', a, b, r: p.ro }] : []);

// ---- small drawing helpers (grid units) -------------------------------------------
const W = (...pts: [number, number][]): Part => ({ t: 'wire', pts });

// Common Source -----------------------------------------------------------------------
const CS: Stage = {
  id: 'cs',
  name: 'מקור משותף (Common Source)',
  short: 'CS',
  uses: ['RD'],
  formula: {
    Av: (p) => -p.gm * par(p.RD, p.ro),
    Rin: () => Infinity,
    Rout: (p) => par(p.RD, p.ro),
  },
  tex: { Av: String.raw`A_v=-g_m(R_D\|r_o)`, Rin: String.raw`R_{in}=\infty`, Rout: String.raw`R_{out}=R_D\|r_o` },
  inputNode: 'g',
  netlist: (p) => [
    { kind: 'G', a: 'out', b: '0', cp: 'g', cn: '0', g: p.gm },
    ...ro(p, 'out', '0'),
    { kind: 'R', a: 'out', b: '0', r: p.RD },
  ],
  steps: [
    {
      title: 'המעגל המקורי',
      text: String.raw`מגבר מקור משותף: הכניסה בשער, היציאה בשפך, המקור מחובר לאדמה.
הטרנזיסטור מוטה ברוויה — שם הוא מתנהג כמו מקור זרם שנשלט ע"י $v_{GS}$ (טרנס-מוליכות), וזה מה שמאפשר הגבר.`,
      parts: [
        { t: 'vdd', at: [6, 1] }, { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [8.6, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [8.6, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'nmos', at: [5.2, 5] }, W([2.5, 5], [4.2, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' },
        { t: 'gnd', at: [6, 6.45] },
      ],
    },
    {
      title: 'שלב 1: מאפסים את מקורות ה-DC',
      text: String.raw`לאות הקטן (השינויים סביב נקודת העבודה) מקור מתח קבוע לא משתנה — כלומר מבחינת האות הוא קצר לאדמה.
לכן $V_{DD}$ הופך ל"אדמת AC". (מקור זרם קבוע היה הופך לנתק.)
שימו לב: עכשיו $R_D$ מחובר בין השפך לאדמה.`,
      parts: [
        { t: 'gnd', at: [6, 1.25], hl: true }, { t: 'text', at: [6.5, 1.2], label: 'V_{DD} → AC gnd', small: true, hl: true },
        { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [8.6, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [8.6, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'nmos', at: [5.2, 5] }, W([2.5, 5], [4.2, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' },
        { t: 'gnd', at: [6, 6.45] },
      ],
    },
    {
      title: 'שלב 2: הטרנזיסטור → סכמת תמורה',
      text: String.raw`מחליפים את הטרנזיסטור במודל לאות קטן (דף נוסחאות סעיף 10): מקור זרם $g_m v_{gs}$ מהשפך למקור, ובמקביל אליו $r_o$.
לשער לא נכנס זרם — הוא נשאר "תלוי באוויר", ורק המתח שלו משנה.
כאן המקור באדמה, ולכן $v_{gs}=v_{in}$.`,
      parts: [
        { t: 'gnd', at: [6, 1.25] },
        { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [9.2, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'dot', at: [7.6, 3.8] }, { t: 'port', at: [9.2, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m v_{gs}', hl: true },
        { t: 'res', a: [7.6, 3.8], b: [7.6, 6.2], label: 'r_o', hl: true },
        W([6, 6.2], [7.6, 6.2]), { t: 'dot', at: [6, 6.2] },
        W([2.5, 5], [4, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' }, { t: 'port', at: [4.1, 5], label: 'G', side: 'below', hl: true },
        { t: 'gnd', at: [6, 6.45] },
      ],
    },
    {
      title: 'שלב 3: מפשטים ומחשבים',
      text: String.raw`$R_D$ ו-$r_o$ שניהם בין השפך לאדמה ⇒ הם במקביל. כל הזרם $g_m v_{in}$ עובר דרכם, ולכן:
$$v_{out}=-g_m v_{in}\,(R_D\|r_o)\ \Rightarrow\ A_v=-g_m(R_D\|r_o)$$
$R_{in}$: לשער לא נכנס זרם ⇒ $R_{in}=\infty$.
$R_{out}$: מקצרים את הכניסה ⇒ $v_{gs}=0$ ⇒ מקור הזרם "כבוי" (נתק), ומה שנשאר הוא $R_D\|r_o$.
הסימן השלילי: כש-$v_{in}$ עולה, יותר זרם יורד דרך $R_D$ והשפך יורד — מגבר מהפך.`,
      parts: [
        W([6, 3.8], [9.2, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [9.2, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m v_{in}' },
        { t: 'res', a: [7.8, 3.8], b: [7.8, 6.2], label: 'R_D‖r_o', hl: true },
        W([6, 6.2], [7.8, 6.2]), { t: 'dot', at: [6, 6.2] }, { t: 'gnd', at: [6, 6.45] },
        { t: 'port', at: [2.5, 5], label: 'v_{in}' }, { t: 'text', at: [2.5, 6], label: 'R_{in} = ∞', small: true, anchor: 'middle' },
      ],
    },
  ],
};

// Common Source with source degeneration -----------------------------------------------
const CSD: Stage = {
  id: 'csd',
  name: 'מקור משותף עם ניוון ($R_S$)',
  short: 'CS+R_S',
  uses: ['RD', 'RS'],
  formula: {
    Av: (p) => Number.isFinite(p.ro)
      ? -(p.gm * p.ro * p.RD) / (p.RD + p.ro + p.RS + p.gm * p.ro * p.RS)
      : -(p.gm * p.RD) / (1 + p.gm * p.RS),
    Rin: () => Infinity,
    Rout: (p) => Number.isFinite(p.ro) ? par(p.RD, p.ro + p.RS + p.gm * p.ro * p.RS) : p.RD,
  },
  tex: {
    Av: String.raw`A_v=-\frac{g_m r_o R_D}{R_D+r_o+R_S+g_m r_o R_S}\ \overset{\lambda=0}{=}\ -\frac{g_m R_D}{1+g_m R_S}`,
    Rin: String.raw`R_{in}=\infty`,
    Rout: String.raw`R_{out}=R_D\|(r_o+R_S+g_m r_o R_S)`,
  },
  inputNode: 'g',
  netlist: (p) => [
    { kind: 'G', a: 'out', b: 's', cp: 'g', cn: 's', g: p.gm },
    ...ro(p, 'out', 's'),
    { kind: 'R', a: 'out', b: '0', r: p.RD },
    { kind: 'R', a: 's', b: '0', r: p.RS },
  ],
  steps: [
    {
      title: 'המעגל המקורי',
      text: String.raw`אותו מגבר מקור משותף, אבל עם נגד $R_S$ בין המקור לאדמה ("ניוון מקור", source degeneration).`,
      parts: [
        { t: 'vdd', at: [6, 1] }, { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [8.6, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [8.6, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'nmos', at: [5.2, 5] }, W([2.5, 5], [4.2, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' },
        { t: 'res', a: [6, 6.2], b: [6, 8.2], label: 'R_S' }, { t: 'gnd', at: [6, 8.45] },
      ],
    },
    {
      title: 'שלב 1+2: אדמת AC וסכמת תמורה',
      text: String.raw`$V_{DD}$ ⇒ אדמת AC, והטרנזיסטור ⇒ $g_m v_{gs}$ במקביל ל-$r_o$.
ההבדל החשוב: המקור כבר לא באדמה! $v_{gs}=v_{in}-v_s$, ו-$v_s$ עולה כשהזרם עולה.`,
      parts: [
        { t: 'gnd', at: [6, 1.25], hl: true },
        { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [9.2, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'dot', at: [7.6, 3.8] }, { t: 'port', at: [9.2, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m v_{gs}', hl: true },
        { t: 'res', a: [7.6, 3.8], b: [7.6, 6.2], label: 'r_o', hl: true },
        W([6, 6.2], [7.6, 6.2]), { t: 'dot', at: [6, 6.2] }, { t: 'text', at: [5.6, 6.6], label: 'v_s', small: true, anchor: 'end' },
        { t: 'res', a: [6, 6.2], b: [6, 8.2], label: 'R_S' }, { t: 'gnd', at: [6, 8.45] },
        W([2.5, 5], [4, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' }, { t: 'port', at: [4.1, 5], label: 'G', side: 'below' },
      ],
    },
    {
      title: 'שלב 3: למה ההגבר יורד — משוב',
      text: String.raw`עם $\lambda=0$ (בלי $r_o$): הזרם $i_d=g_m v_{gs}$ עובר גם דרך $R_S$, אז $v_s=i_d R_S$ ו-
$$i_d=g_m(v_{in}-i_d R_S)\ \Rightarrow\ i_d=\frac{g_m v_{in}}{1+g_m R_S}$$
$$A_v=-\frac{g_m R_D}{1+g_m R_S}$$
זה משוב שלילי: $R_S$ "גונב" חלק מ-$v_{in}$. ההגבר קטן פי $(1+g_m R_S)$, אבל אם $g_m R_S\gg1$ הוא ≈ $-R_D/R_S$ — כמעט לא תלוי בטרנזיסטור (ליניארי ויציב יותר).
$R_{out}$: מסתכלים לתוך השפך ורואים $r_o+R_S+g_m r_o R_S$ — הנגד $R_S$ "מוגבר" פי $g_m r_o$! זה הרעיון שמאחורי מקור זרם עם התנגדות יציאה גבוהה וקסקוד.`,
      parts: [
        W([6, 3.8], [9.2, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [9.2, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' }, { t: 'gnd', at: [6, 1.25] },
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m(v_{in} − v_s)', hl: true },
        { t: 'res', a: [6, 6.2], b: [6, 8.2], label: 'R_S' }, { t: 'gnd', at: [6, 8.45] }, { t: 'dot', at: [6, 6.2] },
        { t: 'text', at: [5.6, 6.6], label: 'v_s = i_d R_S', small: true, anchor: 'end', hl: true },
        { t: 'port', at: [2.5, 5], label: 'v_{in}' },
      ],
    },
  ],
};

// Common Drain (source follower) ------------------------------------------------------
const CD: Stage = {
  id: 'cd',
  name: 'שפך משותף / עוקב מקור (Common Drain)',
  short: 'CD',
  uses: ['RS'],
  formula: {
    Av: (p) => { const r = par(p.RS, p.ro); return (p.gm * r) / (1 + p.gm * r); },
    Rin: () => Infinity,
    Rout: (p) => par(1 / p.gm, p.ro, p.RS),
  },
  tex: {
    Av: String.raw`A_v=\frac{g_m(R_S\|r_o)}{1+g_m(R_S\|r_o)}`,
    Rin: String.raw`R_{in}=\infty`,
    Rout: String.raw`R_{out}=\tfrac{1}{g_m}\|r_o\|R_S`,
  },
  inputNode: 'g',
  netlist: (p) => [
    { kind: 'G', a: '0', b: 'out', cp: 'g', cn: 'out', g: p.gm }, // drain is AC ground
    ...ro(p, '0', 'out'),
    { kind: 'R', a: 'out', b: '0', r: p.RS },
  ],
  steps: [
    {
      title: 'המעגל המקורי',
      text: String.raw`עוקב מקור: הכניסה בשער, היציאה במקור, והשפך מחובר ישר ל-$V_{DD}$.`,
      parts: [
        { t: 'vdd', at: [6, 2.4] }, W([6, 2.4], [6, 3.8]),
        { t: 'nmos', at: [5.2, 5] }, W([2.5, 5], [4.2, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' },
        W([6, 6.2], [8.6, 6.2]), { t: 'dot', at: [6, 6.2] }, { t: 'port', at: [8.6, 6.2], label: 'v_{out}', side: 'right' },
        { t: 'res', a: [6, 6.2], b: [6, 8.2], label: 'R_S' }, { t: 'gnd', at: [6, 8.45] },
      ],
    },
    {
      title: 'שלב 1+2: אדמת AC וסכמת תמורה',
      text: String.raw`השפך על $V_{DD}$ ⇒ אדמת AC. מקור הזרם $g_m v_{gs}$ זורם מהאדמה אל המקור (היציאה).
$v_{gs}=v_{in}-v_{out}$ — היציאה עצמה מקטינה את $v_{gs}$: משוב שלילי חזק.`,
      parts: [
        { t: 'gnd', at: [6, 3.05], hl: true }, W([6, 2.8], [6, 3.8]), { t: 'dot', at: [6, 3.8] },
        W([6, 3.8], [7.6, 3.8]),
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m v_{gs}', hl: true },
        { t: 'res', a: [7.6, 3.8], b: [7.6, 6.2], label: 'r_o', hl: true },
        W([6, 6.2], [9.2, 6.2]), { t: 'dot', at: [6, 6.2] }, { t: 'dot', at: [7.6, 6.2] }, { t: 'port', at: [9.2, 6.2], label: 'v_{out}', side: 'right' },
        { t: 'res', a: [6, 6.2], b: [6, 8.2], label: 'R_S' }, { t: 'gnd', at: [6, 8.45] },
        W([2.5, 5], [4, 5]), { t: 'port', at: [2.5, 5], label: 'v_{in}' }, { t: 'port', at: [4.1, 5], label: 'G', side: 'below' },
      ],
    },
    {
      title: 'שלב 3: למה זה "עוקב"',
      text: String.raw`כל הזרם $g_m(v_{in}-v_{out})$ זורם לתוך $R_S\|r_o$, אז $v_{out}=g_m(v_{in}-v_{out})(R_S\|r_o)$:
$$A_v=\frac{g_m(R_S\|r_o)}{1+g_m(R_S\|r_o)}<1$$
כש-$g_m(R_S\|r_o)\gg1$ ההגבר ≈ 1: היציאה "עוקבת" אחרי הכניסה.
אז למה צריך אותו? $R_{out}=\frac1{g_m}\|r_o\|R_S$ — קטנה מאוד. הוא buffer: לוקח אות ממקור "חלש" (התנגדות גבוהה, $R_{in}=\infty$) ומסוגל להניע עומס כבד בלי לאבד מתח.
(לחישוב $R_{out}$: מקצרים את $v_{in}$, מזינים $v_t$ ביציאה — מקור הזרם $g_m v_{gs}=-g_m v_t$ מתנהג בדיוק כמו נגד $1/g_m$.)`,
      parts: [
        { t: 'gnd', at: [6, 3.05] }, W([6, 2.8], [6, 3.8]),
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m(v_{in} − v_{out})', hl: true },
        W([6, 6.2], [9.2, 6.2]), { t: 'dot', at: [6, 6.2] }, { t: 'port', at: [9.2, 6.2], label: 'v_{out}', side: 'right' },
        { t: 'res', a: [6, 6.2], b: [6, 8.2], label: 'R_S‖r_o', hl: true }, { t: 'gnd', at: [6, 8.45] },
        { t: 'port', at: [2.5, 5], label: 'v_{in}' },
      ],
    },
  ],
};

// Common Gate -------------------------------------------------------------------------
const CG: Stage = {
  id: 'cg',
  name: 'שער משותף (Common Gate)',
  short: 'CG',
  uses: ['RD'],
  formula: {
    Av: (p) => Number.isFinite(p.ro) ? (p.RD / (p.RD + p.ro)) * (1 + p.gm * p.ro) : p.gm * p.RD,
    Rin: (p) => Number.isFinite(p.ro) ? (p.ro + p.RD) / (1 + p.gm * p.ro) : 1 / p.gm,
    Rout: (p) => par(p.RD, p.ro),
  },
  tex: {
    Av: String.raw`A_v=\frac{R_D}{R_D+r_o}(1+g_m r_o)\ \overset{\lambda=0}{=}\ g_m R_D`,
    Rin: String.raw`R_{in}=\frac{r_o+R_D}{1+g_m r_o}\approx\frac1{g_m}`,
    Rout: String.raw`R_{out}=R_D\|r_o`,
  },
  inputNode: 's',
  netlist: (p) => [
    { kind: 'G', a: 'out', b: 's', cp: '0', cn: 's', g: p.gm }, // gate is AC ground
    ...ro(p, 'out', 's'),
    { kind: 'R', a: 'out', b: '0', r: p.RD },
  ],
  steps: [
    {
      title: 'המעגל המקורי',
      text: String.raw`שער משותף: השער מקובע למתח DC קבוע $V_G$, הכניסה במקור והיציאה בשפך.`,
      parts: [
        { t: 'vdd', at: [6, 1] }, { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [8.6, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [8.6, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'nmos', at: [5.2, 5] }, W([3.2, 5], [4.2, 5]), { t: 'vdd', at: [3.2, 5], label: 'V_G' },
        W([6, 6.2], [6, 7.2], [3.5, 7.2]), { t: 'port', at: [3.5, 7.2], label: 'v_{in}' },
      ],
    },
    {
      title: 'שלב 1+2: אדמת AC וסכמת תמורה',
      text: String.raw`$V_{DD}$ ו-$V_G$ קבועים ⇒ שניהם אדמת AC. השער באדמה, ולכן $v_{gs}=0-v_{in}=-v_{in}$.`,
      parts: [
        { t: 'gnd', at: [6, 1.25], hl: true },
        { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' },
        W([6, 3.8], [9.2, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'dot', at: [7.6, 3.8] }, { t: 'port', at: [9.2, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: 'g_m v_{gs}', hl: true },
        { t: 'res', a: [7.6, 3.8], b: [7.6, 6.2], label: 'r_o', hl: true },
        W([6, 6.2], [7.6, 6.2]), { t: 'dot', at: [6, 6.2] },
        W([6, 6.2], [6, 7.2], [3.5, 7.2]), { t: 'port', at: [3.5, 7.2], label: 'v_{in}' },
        { t: 'gnd', at: [3.2, 5.45], hl: true }, { t: 'text', at: [3.6, 5.1], label: 'G', small: true },
      ],
    },
    {
      title: 'שלב 3: הגבר חיובי, כניסה נמוכה',
      text: String.raw`עם $\lambda=0$: $i_d=g_m v_{gs}=-g_m v_{in}$ זורם מהשפך למקור, אז $v_{out}=-i_d R_D=g_m R_D\,v_{in}$:
$$A_v=g_m R_D$$
ההגבר חיובי — הדרגה לא מהפכת.
$R_{in}$: הזרם שנכנס במקור הוא $g_m v_{in}$ ⇒ $R_{in}=1/g_m$ — נמוכה. עם $r_o$: $R_{in}=\frac{r_o+R_D}{1+g_m r_o}$.
לכן CG טוב כשהכניסה היא זרם (למשל דרגה עליונה בקסקוד), ופחות טוב כמגבר מתח ממקור עם התנגדות גבוהה.`,
      parts: [
        { t: 'res', a: [6, 1], b: [6, 3.8], label: 'R_D' }, { t: 'gnd', at: [6, 1.25] },
        W([6, 3.8], [9.2, 3.8]), { t: 'dot', at: [6, 3.8] }, { t: 'port', at: [9.2, 3.8], label: 'v_{out}', side: 'right' },
        { t: 'isrc', a: [6, 3.8], b: [6, 6.2], label: '−g_m v_{in}', hl: true },
        W([6, 6.2], [6, 7.2], [3.5, 7.2]), { t: 'dot', at: [6, 6.2] }, { t: 'port', at: [3.5, 7.2], label: 'v_{in}' },
        { t: 'text', at: [3.5, 8.2], label: 'R_{in} ≈ 1/g_m', small: true, anchor: 'middle', hl: true },
      ],
    },
  ],
};

export const STAGES: Stage[] = [CS, CSD, CD, CG];

/** The shared last step: the whole stage replaced by its two-port equivalent. */
export function equivalentStep(stage: Stage, p: StageParams): Step {
  const rin = stage.formula.Rin(p);
  return {
    title: 'שלב 4: המעגל השקול של כל הדרגה',
    text: String.raw`כל הדרגה — טרנזיסטור, נגדים ומקורות — שקולה לשלושה מספרים:
$R_{in}$ בכניסה, ומקור מתח $A_v v_{in}$ עם $R_{out}$ ביציאה (מקור תבנין).
מכאן אפשר לחבר דרגות בשרשרת (דרגה אחת היא העומס של הקודמת) בלי לחשוב שוב על הטרנזיסטור.
$${stage.tex.Av}$$
$$${stage.tex.Rin}\qquad ${stage.tex.Rout}$$`,
    parts: [
      { t: 'port', at: [1.5, 3], label: 'v_{in}' }, W([1.5, 3], [3, 3]), { t: 'dot', at: [3, 3] },
      ...(Number.isFinite(rin)
        ? [{ t: 'res', a: [3, 3], b: [3, 6], label: 'R_{in}', hl: true } as Part, { t: 'gnd', at: [3, 6.45] } as Part]
        : [{ t: 'text', at: [3.3, 4.6], label: 'R_{in} = ∞ (open)', small: true, hl: true } as Part]),
      { t: 'vsrc', a: [6.5, 3], b: [6.5, 6], label: 'A_v v_{in}', hl: true }, { t: 'gnd', at: [6.5, 6.45] },
      { t: 'res', a: [6.5, 3], b: [9, 3], label: 'R_{out}', hl: true }, W([9, 3], [9.6, 3]),
      { t: 'port', at: [9.6, 3], label: 'v_{out}', side: 'right' },
    ],
  };
}

/** Numerical check: solve the full small-signal circuit with test sources. */
export function measure(stage: Stage, p: StageParams) {
  const net = stage.netlist(p);
  const inN = stage.inputNode;
  // Av and Rin: drive the input with 1 V, output left open (ideal voltage-amp loading)
  const s1 = solve([...net, { kind: 'V', p: inN, n: '0', v: 1, id: 'vin' }]);
  const Av = s1.v('out');
  const iin = s1.i('vin');
  const Rin = Math.abs(iin) < 1e-15 ? Infinity : 1 / iin;
  // Rout: short the input (0 V source), push a 1 V test source at the output
  const s2 = solve([...net, { kind: 'V', p: inN, n: '0', v: 0, id: 'vin' }, { kind: 'V', p: 'out', n: '0', v: 1, id: 'vt' }]);
  const Rout = 1 / s2.i('vt');
  return { Av, Rin, Rout };
}

export const DEFAULT_PARAMS: StageParams = { gm: 2e-3, ro: 50e3, RD: 10e3, RS: 1e3 };
