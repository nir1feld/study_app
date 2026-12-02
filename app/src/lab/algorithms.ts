// Step-by-step versions of the course algorithms.
//
// Every algorithm is a small state machine:
//   init(g)            → the starting state
//   step(g, s)         → the next state + a Hebrew explanation (watch mode)
//   puzzle.candidates  → ALL moves the algorithm could legally make now (ties included)
//   puzzle.apply       → make one of those moves (challenge mode: the user picks it)
//   puzzle.whyWrong    → explain why a tapped node/edge is not a legal next move
//   view(g, s)         → how to color the graph + the side panel
// States are plain objects and are cloned on every step, so "back" is just a history stack.
import { edgeName, neighbors, type Graph, type GraphKind } from './graph';

export type NodeState = 'default' | 'frontier' | 'done' | 'active' | 'removed' | 'error';
export type EdgeState = 'default' | 'tree' | 'rejected' | 'active' | 'considered' | 'faded';
export type Move = { kind: 'node'; id: string } | { kind: 'edge'; index: number };

export interface View {
  nodes: Record<string, NodeState>;
  labels: Record<string, string>; // small badge above a node (distance, order…)
  edges: Record<number, EdgeState>;
  panel: [string, string][];
}

export interface StepResult<S> { state: S; text: string }

export interface Algo<S> {
  id: string;
  name: string;
  blurb: string;
  kind: GraphKind;
  init(g: Graph): S;
  finished(g: Graph, s: S): boolean;
  step(g: Graph, s: S): StepResult<S>;
  view(g: Graph, s: S): View;
  doneText(g: Graph, s: S): string;
  puzzle?: {
    prompt: string;
    candidates(g: Graph, s: S): Move[];
    apply(g: Graph, s: S, m: Move): StepResult<S>;
    whyWrong(g: Graph, s: S, m: Move): string;
  };
}

const INF = Infinity;
const fmt = (x: number) => (x === INF ? '∞' : String(x));
const clone = <T>(x: T): T => structuredClone(x);
const src = (g: Graph) => g.source ?? g.nodes[0].id;
const sameMove = (a: Move, b: Move) =>
  a.kind === 'node' ? b.kind === 'node' && a.id === b.id : b.kind === 'edge' && a.index === b.index;

/** Puzzle-based algorithms: watch mode just takes the first legal move. */
function stepByFirstCandidate<S>(algo: Pick<Algo<S>, 'puzzle'>) {
  return (g: Graph, s: S) => algo.puzzle!.apply(g, s, algo.puzzle!.candidates(g, s)[0]);
}

/** True distances (for showing where Dijkstra went wrong). */
export function trueDistances(g: Graph, s: string): Record<string, number> {
  const d: Record<string, number> = Object.fromEntries(g.nodes.map((n) => [n.id, INF]));
  d[s] = 0;
  for (let i = 0; i < g.nodes.length - 1; i++)
    for (const ed of g.edges) {
      if (d[ed.from] + ed.w < d[ed.to]) d[ed.to] = d[ed.from] + ed.w;
      if (!g.directed && d[ed.to] + ed.w < d[ed.from]) d[ed.from] = d[ed.to] + ed.w;
    }
  return d;
}

// ============================================================================ BFS
interface BfsS { dist: Record<string, number>; queue: string[]; done: string[]; tree: number[]; last: number[]; current: string | null }

const bfs: Algo<BfsS> = {
  id: 'bfs',
  name: 'BFS',
  blurb: 'מוציאים מהתור (FIFO) ומגלים שכנים חדשים. המרחקים = מספר קשתות. כל צומת בתור עם המרחק הקטן ביותר הוא בחירה חוקית (סדר השכנים שרירותי).',
  kind: { directed: false, weighted: false, needsSource: true },
  init(g) {
    const dist = Object.fromEntries(g.nodes.map((n) => [n.id, INF]));
    dist[src(g)] = 0;
    return { dist, queue: [src(g)], done: [], tree: [], last: [], current: null };
  },
  finished: (_g, s) => s.queue.length === 0,
  step: (g, s) => stepByFirstCandidate(bfs)(g, s),
  view(g, s) {
    const nodes: View['nodes'] = {};
    for (const n of g.nodes)
      nodes[n.id] = n.id === s.current ? 'active' : s.done.includes(n.id) ? 'done' : s.queue.includes(n.id) ? 'frontier' : 'default';
    const edges: View['edges'] = {};
    s.tree.forEach((e) => (edges[e] = 'tree'));
    s.last.forEach((e) => (edges[e] = 'active'));
    return {
      nodes,
      edges,
      labels: Object.fromEntries(g.nodes.map((n) => [n.id, fmt(s.dist[n.id])])),
      panel: [['תור', s.queue.join(', ') || '—'], ['סדר הוצאה', s.done.join(', ') || '—']],
    };
  },
  doneText(g, s) {
    const unreached = g.nodes.filter((n) => s.dist[n.id] === INF).map((n) => n.id);
    return 'BFS הסתיים. המספרים הם המרחקים מ-' + src(g) + ' במספר קשתות; הקשתות הירוקות הן עץ ה-BFS.' +
      (unreached.length ? ` לא ישיגים (d = ∞): ${unreached.join(', ')}.` : '');
  },
  puzzle: {
    prompt: 'הקישו על הצומת הבא שיוצא מהתור',
    candidates(_g, s) {
      if (!s.queue.length) return [];
      const min = Math.min(...s.queue.map((v) => s.dist[v]));
      return s.queue.filter((v) => s.dist[v] === min).map((id) => ({ kind: 'node', id }));
    },
    apply(g, s0, m) {
      const s = clone(s0);
      const u = (m as { id: string }).id;
      s.queue = s.queue.filter((x) => x !== u);
      s.done.push(u);
      s.current = u;
      s.last = [];
      const found: string[] = [];
      for (const nb of neighbors(g, u))
        if (s.dist[nb.v] === INF) {
          s.dist[nb.v] = s.dist[u] + 1;
          s.queue.push(nb.v);
          s.tree.push(nb.e);
          s.last.push(nb.e);
          found.push(nb.v);
        }
      return {
        state: s,
        text: `מוציאים את ${u} (d=${s.dist[u]}). ` +
          (found.length ? `מגלים ${found.join(', ')} ⇒ d=${s.dist[u] + 1}, ונכנסים לסוף התור.` : 'אין שכנים חדשים.'),
      };
    },
    whyWrong(_g, s, m) {
      if (m.kind !== 'node') return 'בוחרים צומת, לא קשת.';
      if (s.done.includes(m.id)) return `${m.id} כבר יצא מהתור.`;
      if (!s.queue.includes(m.id)) return `${m.id} עוד לא התגלה – הוא לא בתור.`;
      const min = Math.min(...s.queue.map((v) => s.dist[v]));
      return `בתור יש צמתים במרחק ${min}; תור FIFO מוציא אותם לפני צומת במרחק ${s.dist[m.id]}.`;
    },
  },
};

// ======================================================================= Dijkstra
interface DijS { d: Record<string, number>; parent: Record<string, number>; out: string[]; current: string | null; last: number[] }

const dijkstraCands = (g: Graph, s: DijS) => {
  const inQ = g.nodes.map((n) => n.id).filter((v) => !s.out.includes(v) && s.d[v] < INF);
  if (!inQ.length) return [];
  const min = Math.min(...inQ.map((v) => s.d[v]));
  return inQ.filter((v) => s.d[v] === min).sort();
};

const dijkstra: Algo<DijS> = {
  id: 'dijkstra',
  name: 'דייקסטרה',
  blurb: 'מוציאים מהתור את הצומת עם d מינימלי – הערך שלו סופי – ומרפאים את הקשתות היוצאות ממנו. נכון רק כש-w ≥ 0.',
  kind: { directed: true, weighted: true, needsSource: true },
  init(g) {
    const d = Object.fromEntries(g.nodes.map((n) => [n.id, INF]));
    d[src(g)] = 0;
    return { d, parent: {}, out: [], current: null, last: [] };
  },
  finished: (g, s) => dijkstraCands(g, s).length === 0,
  step: (g, s) => stepByFirstCandidate(dijkstra)(g, s),
  view(g, s) {
    const done = dijkstraCands(g, s).length === 0;
    const truth = done && g.edges.some((e) => e.w < 0) ? trueDistances(g, src(g)) : null;
    const nodes: View['nodes'] = {};
    const labels: View['labels'] = {};
    for (const n of g.nodes) {
      const v = n.id;
      nodes[v] = v === s.current ? 'active' : s.out.includes(v) ? 'done' : s.d[v] < INF ? 'frontier' : 'default';
      labels[v] = fmt(s.d[v]);
      if (truth && truth[v] !== s.d[v]) { nodes[v] = 'error'; labels[v] = `${fmt(s.d[v])}≠${fmt(truth[v])}`; }
    }
    const edges: View['edges'] = {};
    Object.values(s.parent).forEach((e) => (edges[e] = 'tree'));
    s.last.forEach((e) => (edges[e] = 'active'));
    const q = g.nodes.map((n) => n.id).filter((v) => !s.out.includes(v) && s.d[v] < INF).sort((a, b) => s.d[a] - s.d[b]);
    return {
      nodes, labels, edges,
      panel: [['תור עדיפויות', q.map((v) => `${v}(${s.d[v]})`).join(', ') || '—'], ['יצאו (סופי)', s.out.join(', ') || '—']],
    };
  },
  doneText(g, s) {
    if (!g.edges.some((e) => e.w < 0)) return 'דייקסטרה הסתיים: d = δ לכל צומת. הקשתות הירוקות הן עץ מסלולים קלים ביותר.';
    const truth = trueDistances(g, src(g));
    const bad = g.nodes.filter((n) => truth[n.id] !== s.d[n.id]).map((n) => `${n.id}: d=${fmt(s.d[n.id])} אבל δ=${fmt(truth[n.id])}`);
    return bad.length
      ? `שגיאה! ${bad.join('; ')}. הקשת השלילית שוברת את אבחנה 1 (צומת שיצא מאוחר יותר יכול להיות קל יותר), ולכן ערך “סופי” לא באמת סופי.`
      : 'במקרה הזה יצא נכון, אבל עם משקל שלילי אין לזה שום הבטחה.';
  },
  puzzle: {
    prompt: 'הקישו על הצומת הבא שיוצא מתור העדיפויות',
    candidates: (g, s) => dijkstraCands(g, s).map((id) => ({ kind: 'node', id })),
    apply(g, s0, m) {
      const s = clone(s0);
      const u = (m as { id: string }).id;
      s.out.push(u);
      s.current = u;
      s.last = [];
      const changes: string[] = [];
      for (const nb of neighbors(g, u))
        if (!s.out.includes(nb.v) && s.d[u] + nb.w < s.d[nb.v]) {
          s.d[nb.v] = s.d[u] + nb.w;
          s.parent[nb.v] = nb.e;
          s.last.push(nb.e);
          changes.push(`d(${nb.v}) ← ${s.d[nb.v]}`);
        }
      return {
        state: s,
        text: `מוציאים את ${u} (d=${s.d[u]} – מינימלי בתור, ולכן סופי). ` +
          (changes.length ? `ריפוי: ${changes.join(', ')}.` : 'אף קשת יוצאת לא משפרת.'),
      };
    },
    whyWrong(g, s, m) {
      if (m.kind !== 'node') return 'בוחרים צומת, לא קשת.';
      if (s.out.includes(m.id)) return `${m.id} כבר יצא – הערך שלו סופי.`;
      if (s.d[m.id] === INF) return `d(${m.id}) = ∞ – עוד אין אליו מסלול.`;
      const c = dijkstraCands(g, s)[0];
      return `יש בתור צומת עם d קטן יותר: ${c} (${s.d[c]}) < ${s.d[m.id]}.`;
    },
  },
};

// ================================================================= Bellman-Ford
interface BfS { d: Record<string, number>; parent: Record<string, number>; round: number; idx: number; changed: boolean; last: number | null; lastNode: string | null; status: 'run' | 'ok' | 'neg' }

const bellmanFord: Algo<BfS> = {
  id: 'bellman-ford',
  name: 'בלמן-פורד',
  blurb: 'n−1 סיבובים; בכל סיבוב מרפאים את כל הקשתות לפי סדר קבוע. אחרי סיבוב k כל מסלול עם ≤ k קשתות נלקח בחשבון. סיבוב נוסף מזהה מעגל שלילי.',
  kind: { directed: true, weighted: true, negative: true, needsSource: true },
  init(g) {
    const d = Object.fromEntries(g.nodes.map((n) => [n.id, INF]));
    d[src(g)] = 0;
    return { d, parent: {}, round: 1, idx: 0, changed: false, last: null, lastNode: null, status: 'run' };
  },
  finished: (_g, s) => s.status !== 'run',
  step(g, s0) {
    const s = clone(s0);
    const n = g.nodes.length;
    const ed = g.edges[s.idx];
    s.last = s.idx;
    s.lastNode = null;
    let text = `סיבוב ${s.round === n ? 'n (בדיקה)' : s.round}: ${edgeName(g, s.idx)} (w=${ed.w}): `;
    if (s.d[ed.from] + ed.w < s.d[ed.to]) {
      if (s.round === n) {
        s.status = 'neg';
        s.lastNode = ed.to;
        return { state: s, text: text + `d(${ed.to}) עדיין יורד בסיבוב n ⇒ יש מעגל שלילי ישיג מ-${src(g)}!` };
      }
      s.d[ed.to] = s.d[ed.from] + ed.w;
      s.parent[ed.to] = s.idx;
      s.changed = true;
      s.lastNode = ed.to;
      text += `d(${ed.to}) ← ${s.d[ed.to]}.`;
    } else text += s.d[ed.from] === INF ? `d(${ed.from}) = ∞, אין מה לרפא.` : 'אין שיפור.';

    s.idx++;
    if (s.idx === g.edges.length) {
      if (s.round === n) { s.status = 'ok'; text += ' סיבוב n עבר בלי שינוי ⇒ אין מעגל שלילי ישיג, ו-d = δ.'; }
      else if (!s.changed) { s.status = 'ok'; text += ` אין שינוי בסיבוב שלם ⇒ אף קשת לא ניתנת לריפוי ⇒ d = δ (טענת הגנרי).`; }
      else {
        s.round++;
        s.idx = 0;
        s.changed = false;
        text += s.round === n ? ' סיימנו n−1 סיבובים – עכשיו סיבוב נוסף לבדיקת מעגל שלילי.' : ` סוף סיבוב – מתחילים סיבוב ${s.round}.`;
      }
    }
    return { state: s, text };
  },
  view(g, s) {
    const nodes: View['nodes'] = {};
    for (const n of g.nodes) nodes[n.id] = n.id === s.lastNode ? (s.status === 'neg' ? 'error' : 'active') : s.d[n.id] < INF ? 'frontier' : 'default';
    const edges: View['edges'] = {};
    Object.values(s.parent).forEach((e) => (edges[e] = 'tree'));
    if (s.last !== null && s.status === 'run') edges[s.last] = 'active';
    if (s.last !== null && s.status === 'neg') edges[s.last] = 'active';
    const n = g.nodes.length;
    return {
      nodes, edges,
      labels: Object.fromEntries(g.nodes.map((x) => [x.id, fmt(s.d[x.id])])),
      panel: [
        ['סיבוב', s.round === n ? 'n (בדיקה)' : `${s.round} מתוך ${n - 1}`],
        ['סדר הקשתות', g.edges.map((_, i) => (i === s.idx && s.status === 'run' ? `[${edgeName(g, i)}]` : edgeName(g, i))).join(' ')],
      ],
    };
  },
  doneText: (_g, s) => (s.status === 'neg' ? 'נמצא מעגל שלילי ישיג – אין מסלולים קלים ביותר.' : 'בלמן-פורד הסתיים: d = δ לכל צומת.'),
};

// ====================================================================== Kruskal
interface KrS { comp: Record<string, string>; tree: number[]; rejected: number[]; last: number | null }

const kruskalOrder = (g: Graph) => g.edges.map((_, i) => i).sort((a, b) => g.edges[a].w - g.edges[b].w || a - b);
const processed = (s: KrS, e: number) => s.tree.includes(e) || s.rejected.includes(e);
const closesCycle = (g: Graph, s: KrS, e: number) => s.comp[g.edges[e].from] === s.comp[g.edges[e].to];

function kruskalAdd(g: Graph, s: KrS, e: number) {
  const a = s.comp[g.edges[e].from], b = s.comp[g.edges[e].to];
  for (const k of Object.keys(s.comp)) if (s.comp[k] === b) s.comp[k] = a;
  s.tree.push(e);
}

function kruskalRejectRestIfDone(g: Graph, s: KrS) {
  if (s.tree.length === g.nodes.length - 1)
    for (const e of kruskalOrder(g)) if (!processed(s, e)) s.rejected.push(e);
}

const kruskal: Algo<KrS> = {
  id: 'kruskal',
  name: 'קרוסקל',
  blurb: 'עוברים על הקשתות לפי משקל. קשת שלא סוגרת מעגל – כלל כחול (נכנסת לעץ). קשת שסוגרת מעגל – כלל אדום (נדחית).',
  kind: { directed: false, weighted: true, ties: true },
  init: (g) => ({ comp: Object.fromEntries(g.nodes.map((n) => [n.id, n.id])), tree: [], rejected: [], last: null }),
  finished: (g, s) => g.edges.every((_, e) => processed(s, e)),
  step(g, s0) {
    const s = clone(s0);
    const e = kruskalOrder(g).find((x) => !processed(s, x))!;
    s.last = e;
    const name = `${edgeName(g, e)} w=${g.edges[e].w}`;
    if (closesCycle(g, s, e)) {
      s.rejected.push(e);
      return { state: s, text: `${name}: סוגרת מעגל עם קשתות כחולות (והיא הכבדה בו) ⇒ כלל אדום, נדחית.` };
    }
    kruskalAdd(g, s, e);
    const done = s.tree.length === g.nodes.length - 1;
    kruskalRejectRestIfDone(g, s);
    return { state: s, text: `${name}: מחברת שני רכיבים ⇒ כלל כחול על החתך סביב הרכיב של ${g.edges[e].from}. נכנסת לעץ.` + (done ? ' העץ שלם (n−1 קשתות) – כל השאר נדחות.' : '') };
  },
  view(g, s) {
    const edges: View['edges'] = {};
    s.tree.forEach((e) => (edges[e] = 'tree'));
    s.rejected.forEach((e) => (edges[e] = 'rejected'));
    if (s.last !== null && !this.finished(g, s)) edges[s.last] = s.tree.includes(s.last) ? 'tree' : 'rejected';
    const groups = new Map<string, string[]>();
    for (const n of g.nodes) groups.set(s.comp[n.id], [...(groups.get(s.comp[n.id]) ?? []), n.id]);
    const nodes: View['nodes'] = {};
    for (const n of g.nodes) nodes[n.id] = s.tree.some((e) => g.edges[e].from === n.id || g.edges[e].to === n.id) ? 'done' : 'default';
    return {
      nodes, edges, labels: {},
      panel: [
        ['רכיבים כחולים', [...groups.values()].map((m) => `{${m.join(',')}}`).join(' ')],
        ['w(T)', String(s.tree.reduce((sum, e) => sum + g.edges[e].w, 0))],
      ],
    };
  },
  doneText: (g, s) => `קרוסקל הסתיים: עפ״מ במשקל ${s.tree.reduce((sum, e) => sum + g.edges[e].w, 0)}. אדום = נדחו (כלל אדום), ירוק = בעץ (כלל כחול).`,
  puzzle: {
    prompt: 'הקישו על הקשת הבאה שקרוסקל מוסיף לעץ (דחיות מתבצעות אוטומטית)',
    candidates(g, s) {
      const ok = kruskalOrder(g).filter((e) => !processed(s, e) && !closesCycle(g, s, e));
      if (!ok.length) return [];
      const min = Math.min(...ok.map((e) => g.edges[e].w));
      return ok.filter((e) => g.edges[e].w === min).map((index) => ({ kind: 'edge', index }));
    },
    apply(g, s0, m) {
      const s = clone(s0);
      const e = (m as { index: number }).index;
      const skipped = kruskalOrder(g).filter((x) => !processed(s, x) && g.edges[x].w < g.edges[e].w);
      s.rejected.push(...skipped);
      kruskalAdd(g, s, e);
      s.last = e;
      kruskalRejectRestIfDone(g, s);
      return {
        state: s,
        text: (skipped.length ? `קודם נדחות (סוגרות מעגל): ${skipped.map((x) => edgeName(g, x)).join(', ')}. ` : '') +
          `${edgeName(g, e)} w=${g.edges[e].w} נכנסת לעץ – כלל כחול.`,
      };
    },
    whyWrong(g, s, m) {
      if (m.kind !== 'edge') return 'בוחרים קשת, לא צומת.';
      if (s.tree.includes(m.index)) return 'הקשת כבר בעץ.';
      if (closesCycle(g, s, m.index)) return 'הקשת סוגרת מעגל – שני הקצוות כבר באותו רכיב כחול (כלל אדום ידחה אותה).';
      const c = this.candidates(g, s)[0] as { index: number };
      return `יש קשת קלה יותר שלא סוגרת מעגל: משקל ${g.edges[c.index].w} < ${g.edges[m.index].w}.`;
    },
  },
};

// ========================================================================= Prim
interface PrS { inT: string[]; tree: number[]; lastNode: string | null }

const crossing = (g: Graph, s: PrS) =>
  g.edges.map((_, i) => i).filter((e) => s.inT.includes(g.edges[e].from) !== s.inT.includes(g.edges[e].to));

const prim: Algo<PrS> = {
  id: 'prim',
  name: 'פרים',
  blurb: 'מגדלים עץ אחד U מצומת התחלה. בכל צעד מוסיפים את הקשת הקלה ביותר שחוצה את החתך (U, V∖U) – כלל כחול.',
  kind: { directed: false, weighted: true, ties: true, needsSource: true },
  init: (g) => ({ inT: [src(g)], tree: [], lastNode: src(g) }),
  finished: (g, s) => crossing(g, s).length === 0,
  step: (g, s) => stepByFirstCandidate(prim)(g, s),
  view(g, s) {
    const nodes: View['nodes'] = {};
    for (const n of g.nodes) nodes[n.id] = n.id === s.lastNode ? 'active' : s.inT.includes(n.id) ? 'done' : 'default';
    const edges: View['edges'] = {};
    crossing(g, s).forEach((e) => (edges[e] = 'considered'));
    s.tree.forEach((e) => (edges[e] = 'tree'));
    return {
      nodes, edges, labels: {},
      panel: [['U', `{${s.inT.join(', ')}}`], ['w(T)', String(s.tree.reduce((sum, e) => sum + g.edges[e].w, 0))]],
    };
  },
  doneText: (g, s) => `פרים הסתיים: עפ״מ במשקל ${s.tree.reduce((sum, e) => sum + g.edges[e].w, 0)}.`,
  puzzle: {
    prompt: 'הקישו על הקשת הבאה שפרים מוסיף (הקשתות המקווקוות חוצות את החתך)',
    candidates(g, s) {
      const c = crossing(g, s);
      if (!c.length) return [];
      const min = Math.min(...c.map((e) => g.edges[e].w));
      return c.filter((e) => g.edges[e].w === min).map((index) => ({ kind: 'edge', index }));
    },
    apply(g, s0, m) {
      const s = clone(s0);
      const e = (m as { index: number }).index;
      const v = s.inT.includes(g.edges[e].from) ? g.edges[e].to : g.edges[e].from;
      s.inT.push(v);
      s.tree.push(e);
      s.lastNode = v;
      return { state: s, text: `${edgeName(g, e)} w=${g.edges[e].w} – הקלה ביותר שחוצה את החתך (U, V∖U) ⇒ כלל כחול. ${v} מצטרף ל-U.` };
    },
    whyWrong(g, s, m) {
      if (m.kind !== 'edge') return 'בוחרים קשת, לא צומת.';
      const ed = g.edges[m.index];
      if (s.tree.includes(m.index)) return 'הקשת כבר בעץ.';
      const a = s.inT.includes(ed.from), b = s.inT.includes(ed.to);
      if (a && b) return 'שני הקצוות כבר ב-U – הקשת לא חוצה את החתך (היא הייתה סוגרת מעגל).';
      if (!a && !b) return 'הקשת לא נוגעת ב-U – פרים מגדל עץ אחד, לא כמה רכיבים כמו קרוסקל.';
      const c = this.candidates(g, s)[0] as { index: number };
      return `יש קשת קלה יותר שחוצה את החתך: משקל ${g.edges[c.index].w} < ${ed.w}.`;
    },
  },
};

// ============================================================== Topological sort
interface TpS { removed: string[]; last: string | null }

const sources = (g: Graph, s: TpS) =>
  g.nodes.map((n) => n.id).filter((v) => !s.removed.includes(v) && !g.edges.some((e) => e.to === v && !s.removed.includes(e.from))).sort();

const topo: Algo<TpS> = {
  id: 'topo',
  name: 'מיון טופולוגי',
  blurb: 'שוב ושוב בוחרים מקור (דרגת כניסה 0), נותנים לו את המספר הבא ומסירים אותו עם הקשתות שיוצאות ממנו. כל מקור הוא בחירה חוקית.',
  kind: { directed: true, weighted: false, dag: true },
  init: () => ({ removed: [], last: null }),
  finished: (g, s) => sources(g, s).length === 0,
  step: (g, s) => stepByFirstCandidate(topo)(g, s),
  view(g, s) {
    const src = sources(g, s);
    const nodes: View['nodes'] = {};
    const labels: View['labels'] = {};
    for (const n of g.nodes) {
      const i = s.removed.indexOf(n.id);
      nodes[n.id] = n.id === s.last ? 'active' : i >= 0 ? 'removed' : src.includes(n.id) ? 'frontier' : 'default';
      if (i >= 0) labels[n.id] = `L=${i + 1}`;
    }
    const edges: View['edges'] = {};
    g.edges.forEach((e, i) => { if (s.removed.includes(e.from)) edges[i] = 'faded'; });
    return { nodes, labels, edges, panel: [['סדר', s.removed.join(' → ') || '—'], ['מקורות כרגע', src.join(', ') || '—']] };
  },
  doneText: (g, s) =>
    s.removed.length < g.nodes.length
      ? 'נשארו צמתים אבל אין אף מקור ⇒ יש מעגל מכוון, ואין מיון טופולוגי.'
      : `מיון טופולוגי: ${s.removed.join(' → ')}. כל קשת הולכת קדימה בסדר.`,
  puzzle: {
    prompt: 'הקישו על צומת שאפשר להסיר עכשיו (מקור)',
    candidates: (g, s) => sources(g, s).map((id) => ({ kind: 'node', id })),
    apply(g, s0, m) {
      const s = clone(s0);
      const v = (m as { id: string }).id;
      const before = sources(g, s);
      s.removed.push(v);
      s.last = v;
      const fresh = sources(g, s).filter((x) => !before.includes(x));
      return { state: s, text: `${v} מקור ⇒ L(${v}) = ${s.removed.length}; מסירים אותו והקשתות היוצאות ממנו.` + (fresh.length ? ` מקורות חדשים: ${fresh.join(', ')}.` : '') + ' (הגרף שנשאר עדיין DAG.)' };
    },
    whyWrong(g, s, m) {
      if (m.kind !== 'node') return 'בוחרים צומת, לא קשת.';
      if (s.removed.includes(m.id)) return `${m.id} כבר הוסר.`;
      const from = g.edges.find((e) => e.to === m.id && !s.removed.includes(e.from))!.from;
      return `ל-${m.id} יש קשת נכנסת מ-${from} שעוד לא הוסר – הוא לא מקור.`;
    },
  },
};

// ---------------------------------------------------------------------------------
// Each algorithm has its own state type; the registry erases it (the UI treats state as opaque).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ALGORITHMS: Algo<any>[] = [bfs, topo, kruskal, prim, dijkstra, bellmanFord];

export const findAlgo = (id: string) => ALGORITHMS.find((a) => a.id === id);
export { sameMove };
