// Graph model + random graph generator for the algorithm lab.
// Coordinates are in a 100 x 72 box (the SVG viewBox).

export interface GNode { id: string; x: number; y: number }
export interface GEdge { from: string; to: string; w: number }

export interface Graph {
  directed: boolean;
  weighted: boolean;
  nodes: GNode[];
  edges: GEdge[];
  source?: string;
}

/** What kind of graph an algorithm needs (used to generate random ones). */
export interface GraphKind {
  directed: boolean;
  weighted: boolean;
  dag?: boolean;         // directed acyclic, laid out left→right
  negative?: boolean;    // allow some negative weights
  ties?: boolean;        // small weight range → equal weights are common
  needsSource?: boolean; // name the first node "s"
}

export interface Neighbor { e: number; v: string; w: number }

/** Outgoing neighbors of u (both directions for undirected graphs), sorted by name. */
export function neighbors(g: Graph, u: string): Neighbor[] {
  const out: Neighbor[] = [];
  g.edges.forEach((ed, e) => {
    if (ed.from === u) out.push({ e, v: ed.to, w: ed.w });
    else if (!g.directed && ed.to === u) out.push({ e, v: ed.from, w: ed.w });
  });
  return out.sort((a, b) => a.v.localeCompare(b.v));
}

export const edgeName = (g: Graph, e: number) => {
  const ed = g.edges[e];
  return g.directed ? `${ed.from}→${ed.to}` : `(${ed.from},${ed.to})`;
};

// ---- random generation --------------------------------------------------------

const rand = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function weight(kind: GraphKind): number {
  if (!kind.weighted) return 1;
  if (kind.negative && Math.random() < 0.25) return -rand(1, 4);
  return kind.ties ? rand(1, 5) : rand(1, 9);
}

export function randomGraph(kind: GraphKind): Graph {
  return kind.dag ? randomDag(kind) : randomGeneral(kind);
}

/** Nodes on an ellipse; edges only between nodes that are close on the ellipse (few crossings). */
function randomGeneral(kind: GraphKind): Graph {
  const n = rand(6, 7);
  const names = kind.needsSource ? ['s', 'a', 'b', 'c', 'd', 'e', 'f'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const nodes: GNode[] = names.slice(0, n).map((id, i) => {
    const t = (2 * Math.PI * i) / n - Math.PI / 2;
    return { id, x: 50 + 40 * Math.cos(t) + rand(-3, 3), y: 36 + 27 * Math.sin(t) + rand(-2, 2) };
  });

  // candidate pairs: circular distance 1 or 2
  const cand: [number, number][] = [];
  for (let i = 0; i < n; i++) for (const k of [1, 2]) {
    const j = (i + k) % n;
    if (!cand.some(([a, b]) => (a === j && b === i) || (a === i && b === j))) cand.push([i, j]);
  }

  // random spanning tree (Kruskal on a shuffled order) → connected; then extra edges
  const comp = nodes.map((_, i) => i);
  const find = (x: number): number => (comp[x] === x ? x : (comp[x] = find(comp[x])));
  const chosen: [number, number][] = [];
  const rest: [number, number][] = [];
  for (const [a, b] of shuffle(cand)) {
    if (find(a) !== find(b)) { comp[find(a)] = find(b); chosen.push([a, b]); }
    else rest.push([a, b]);
  }
  const treeCount = chosen.length;
  chosen.push(...rest.slice(0, rand(2, 4)));

  // orient: tree edges away from node 0 (so everything is reachable from s), extras randomly
  const depth = new Map<number, number>([[0, 0]]);
  const queue = [0];
  while (queue.length) {
    const u = queue.shift()!;
    for (const [a, b] of chosen.slice(0, treeCount)) {
      const v = a === u ? b : b === u ? a : -1;
      if (v >= 0 && !depth.has(v)) { depth.set(v, depth.get(u)! + 1); queue.push(v); }
    }
  }
  const edges: GEdge[] = chosen.map(([a, b], idx) => {
    let [x, y] = [a, b];
    if (kind.directed) {
      if (idx < treeCount) { if (depth.get(a)! > depth.get(b)!) [x, y] = [b, a]; }
      else if (Math.random() < 0.5) [x, y] = [b, a];
    }
    return { from: nodes[x].id, to: nodes[y].id, w: weight(kind) };
  });

  return { directed: kind.directed, weighted: kind.weighted, nodes, edges: shuffle(edges), source: kind.needsSource ? 's' : undefined };
}

/** Random DAG: edges only go from lower to higher rank; drawn left→right by longest-path level. */
function randomDag(kind: GraphKind): Graph {
  const n = rand(6, 7);
  const names = shuffle(['a', 'b', 'c', 'd', 'e', 'f', 'g'].slice(0, n));
  const pairs = new Set<string>();
  const edges: [number, number][] = [];
  const add = (i: number, j: number) => {
    const k = `${i}-${j}`;
    if (!pairs.has(k)) { pairs.add(k); edges.push([i, j]); }
  };
  for (let j = 1; j < n; j++) add(rand(Math.max(0, j - 3), j - 1), j);
  for (let t = 0; t < rand(2, 4); t++) {
    const i = rand(0, n - 2);
    add(i, rand(i + 1, Math.min(n - 1, i + 3)));
  }

  const level = Array(n).fill(0);
  for (let j = 0; j < n; j++) for (const [a, b] of edges) if (b === j) level[j] = Math.max(level[j], level[a] + 1);
  const maxLevel = Math.max(...level);
  const byLevel = new Map<number, number[]>();
  level.forEach((l, i) => byLevel.set(l, [...(byLevel.get(l) ?? []), i]));

  const nodes: GNode[] = names.map((id, i) => {
    const same = byLevel.get(level[i])!;
    const k = same.indexOf(i);
    return {
      id,
      x: 10 + (80 * level[i]) / Math.max(1, maxLevel),
      y: same.length === 1 ? 36 + rand(-8, 8) : 12 + (48 * k) / (same.length - 1),
    };
  });
  return {
    directed: true,
    weighted: kind.weighted,
    nodes,
    edges: shuffle(edges).map(([a, b]) => ({ from: names[a], to: names[b], w: weight(kind) })),
  };
}
