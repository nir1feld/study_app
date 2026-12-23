// ============================================================================
// Tiny linear circuit solver (Modified Nodal Analysis) for small-signal networks.
// It is what SPICE does at its core: write KCL at every node as a matrix
// equation  A·x = b  and solve it. Unknowns x = node voltages + the current of
// every voltage source. Node "0" is ground.
//
// The lab uses it to *check* the hand formulas: the full small-signal circuit is
// solved numerically, and the result must equal the formula from the course.
// ============================================================================

export type Element =
  | { kind: 'R'; a: string; b: string; r: number }                  // resistor (Ω)
  | { kind: 'V'; p: string; n: string; v: number; id: string }      // ideal voltage source, v(p) - v(n) = v
  | { kind: 'I'; a: string; b: string; i: number }                  // current i flows a → b through the source
  /** Voltage-controlled current source: g·(v(cp) − v(cn)) flows a → b through the source. */
  | { kind: 'G'; a: string; b: string; cp: string; cn: string; g: number };

export interface Solution {
  v(node: string): number;          // node voltage
  i(sourceId: string): number;      // current a voltage source pushes OUT of its + terminal
}

export function solve(elements: Element[]): Solution {
  // Number the nodes (ground excluded) and the voltage sources.
  const nodes = new Map<string, number>();
  const idx = (n: string) => {
    if (n === '0') return -1;
    if (!nodes.has(n)) nodes.set(n, nodes.size);
    return nodes.get(n)!;
  };
  for (const e of elements) {
    if (e.kind === 'V') { idx(e.p); idx(e.n); }
    else if (e.kind === 'G') { idx(e.a); idx(e.b); idx(e.cp); idx(e.cn); }
    else { idx(e.a); idx(e.b); }
  }
  const vsrc = elements.filter((e): e is Extract<Element, { kind: 'V' }> => e.kind === 'V');
  const N = nodes.size + vsrc.length;
  const A = Array.from({ length: N }, () => new Array<number>(N).fill(0));
  const b = new Array<number>(N).fill(0);
  const add = (r: number, c: number, val: number) => { if (r >= 0 && c >= 0) A[r][c] += val; };

  // Each row k (k < nodes) is KCL at node k: sum of currents LEAVING the node = 0.
  for (const e of elements) {
    if (e.kind === 'R') {
      const a = idx(e.a), c = idx(e.b), g = 1 / e.r;
      add(a, a, g); add(c, c, g); add(a, c, -g); add(c, a, -g);
    } else if (e.kind === 'G') {
      const a = idx(e.a), c = idx(e.b), p = idx(e.cp), n = idx(e.cn);
      add(a, p, e.g); add(a, n, -e.g); add(c, p, -e.g); add(c, n, e.g);
    } else if (e.kind === 'I') {
      const a = idx(e.a), c = idx(e.b);
      if (a >= 0) b[a] -= e.i;
      if (c >= 0) b[c] += e.i;
    }
  }
  vsrc.forEach((e, k) => {
    const row = nodes.size + k, p = idx(e.p), n = idx(e.n);
    // unknown x[row] = current flowing into the + terminal from the circuit (through the source to −)
    add(p, row, 1); add(n, row, -1);
    add(row, p, 1); add(row, n, -1);
    b[row] = e.v;
  });

  const x = gauss(A, b);
  return {
    v: (n) => (n === '0' ? 0 : x[nodes.get(n)!] ?? NaN),
    i: (id) => -x[nodes.size + vsrc.findIndex((e) => e.id === id)],
  };
}

/** Gaussian elimination with partial pivoting. Returns NaN entries if singular. */
function gauss(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    if (Math.abs(M[piv][col]) < 1e-15) return new Array(n).fill(NaN);
    [M[col], M[piv]] = [M[piv], M[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col] / M[col][col];
      if (f) for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}
