// ============================================================================
// Pure math for the group lab (Modern Algebra). No DOM here, so it can be
// tested headlessly.
//   • Euclid / extended Euclid (with every step, for display)
//   • permutations of {1..n}: parse cycle notation, compose, cycles, order, sign
//   • Z_n (addition) and U_n (multiplication mod n): elements, orders, <a>, cosets
//
// Conventions follow the course notes: a permutation composition στ means
// "first τ, then σ" (right to left, like functions): (στ)(i) = σ(τ(i)).
// ============================================================================

// ---- numbers ------------------------------------------------------------------------
export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number): number => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b));
/** Non-negative remainder (JS % can be negative). */
export const mod = (a: number, n: number): number => ((a % n) + n) % n;

/** Euler's phi: how many 1 ≤ k ≤ n have gcd(k, n) = 1. */
export function phi(n: number): number {
  let count = 0;
  for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) count++;
  return count;
}

/** One row of the Euclid table: a = q·b + r. */
export interface EuclidRow { a: number; b: number; q: number; r: number }

/**
 * Extended Euclid. Returns the division steps plus s, t with s·a + t·b = gcd(a, b)
 * (Bezout). Works for a, b ≥ 0, not both 0.
 */
export function extendedEuclid(a: number, b: number): { rows: EuclidRow[]; g: number; s: number; t: number } {
  const rows: EuclidRow[] = [];
  // invariant: r0 = s0·a + t0·b and r1 = s1·a + t1·b
  let [r0, r1, s0, s1, t0, t1] = [a, b, 1, 0, 0, 1];
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    rows.push({ a: r0, b: r1, q, r: r0 - q * r1 });
    [r0, r1] = [r1, r0 - q * r1];
    [s0, s1] = [s1, s0 - q * s1];
    [t0, t1] = [t1, t0 - q * t1];
  }
  return { rows, g: r0, s: s0, t: t0 };
}

/** Inverse of a modulo n, or null when gcd(a, n) ≠ 1. */
export function inverseMod(a: number, n: number): number | null {
  const { g, s } = extendedEuclid(mod(a, n), n);
  return g === 1 ? mod(s, n) : null;
}

// ---- permutations -------------------------------------------------------------------
/**
 * A permutation of {1..n} stored as an array: p[i] = image of i. Index 0 is unused
 * (so the code reads like the math: p[3] is σ(3)).
 */
export type Perm = number[];

export const identity = (n: number): Perm => Array.from({ length: n + 1 }, (_, i) => i);
export const degree = (p: Perm) => p.length - 1;

/** (στ)(i) = σ(τ(i)) — first τ, then σ. */
export function compose(sigma: Perm, tau: Perm): Perm {
  return sigma.map((_, i) => (i === 0 ? 0 : sigma[tau[i]]));
}

export function inverse(p: Perm): Perm {
  const q = p.slice();
  for (let i = 1; i < p.length; i++) q[p[i]] = i;
  return q;
}

export const equal = (p: Perm, q: Perm) => p.every((v, i) => v === q[i]);

/** Disjoint cycles, each starting at its smallest element; fixed points left out. */
export function cycles(p: Perm): number[][] {
  const seen = new Set<number>();
  const out: number[][] = [];
  for (let i = 1; i < p.length; i++) {
    if (seen.has(i) || p[i] === i) continue;
    const c: number[] = [];
    for (let j = i; !seen.has(j); j = p[j]) { seen.add(j); c.push(j); }
    out.push(c);
  }
  return out;
}

/** Order = lcm of the cycle lengths (course: o(σ) = l.c.m.(k1, …, km)). */
export const order = (p: Perm) => cycles(p).reduce((acc, c) => lcm(acc, c.length), 1);

/** Sign: a k-cycle is a product of k − 1 transpositions. +1 = even, −1 = odd. */
export const sign = (p: Perm) => (cycles(p).reduce((acc, c) => acc + c.length - 1, 0) % 2 === 0 ? 1 : -1);

/** "(1 2 4)(3 5)", or "e" for the identity. */
export const formatCycles = (p: Perm) => {
  const cs = cycles(p);
  return cs.length ? cs.map((c) => '(' + c.join(' ') + ')').join('') : 'e';
};

/**
 * Parse cycle notation into a permutation of {1..n}. Accepts "(1 2 4)(3 5)",
 * "(1,2,4)(3,5)", "(124)(35)" (digits written together only work for n ≤ 9),
 * and "e" / "id" / "" for the identity. A product of cycles is composed right to
 * left, like the course: (1 2 4)(4 3 5) = (1 2 4 3 5).
 * Throws an Error with a Hebrew message on bad input.
 */
export function parseCycles(src: string, n: number): Perm {
  const s = src.trim();
  if (s === '' || /^(e|id|Id|ID)$/.test(s)) return identity(n);
  const groups = s.match(/\(([^()]*)\)/g);
  if (!groups || groups.join('') !== s.replace(/\s+(?![^(]*\))/g, '')) throw new Error('כתבו מעגלים בסוגריים, למשל (1 2 4)(3 5)');
  let result = identity(n);
  for (const g of groups) {
    const body = g.slice(1, -1).trim();
    const items = /[\s,]/.test(body) ? body.split(/[\s,]+/).filter(Boolean) : body.split('');
    const nums = items.map(Number);
    if (nums.some((x) => !Number.isInteger(x) || x < 1 || x > n)) throw new Error(`המספרים צריכים להיות בין 1 ל-${n}`);
    if (new Set(nums).size !== nums.length) throw new Error('מספר מופיע פעמיים באותו מעגל');
    const c = identity(n);
    nums.forEach((x, k) => { c[x] = nums[(k + 1) % nums.length]; });
    result = compose(result, c); // result · c: the rightmost cycle acts first
  }
  return result;
}

export function randomPerm(n: number, rnd = Math.random): Perm {
  const vals = Array.from({ length: n }, (_, i) => i + 1);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [vals[i], vals[j]] = [vals[j], vals[i]]; }
  return [0, ...vals];
}

// ---- Z_n and U_n ----------------------------------------------------------------------
/** A finite group of integers mod n: Z_n under +, or U_n under ×. */
export interface ModGroup {
  kind: 'Z' | 'U';
  n: number;
  elements: number[];
  op: (a: number, b: number) => number;
  identity: number;
  symbol: string; // "+" or "·"
}

export function modGroup(kind: 'Z' | 'U', n: number): ModGroup {
  if (kind === 'Z') {
    return { kind, n, elements: Array.from({ length: n }, (_, i) => i), op: (a, b) => (a + b) % n, identity: 0, symbol: '+' };
  }
  const elements = Array.from({ length: n }, (_, i) => i).filter((a) => gcd(a, n) === 1 && (n > 1 || a === 0));
  return { kind, n, elements: n === 1 ? [0] : elements, op: (a, b) => (a * b) % n, identity: n === 1 ? 0 : 1, symbol: '·' };
}

/** <a> = {e, a, a², …} listed in the order the powers appear. */
export function generated(G: ModGroup, a: number): number[] {
  const out = [G.identity];
  for (let x = a; x !== G.identity; x = G.op(x, a)) out.push(x);
  return out;
}

export const elementOrder = (G: ModGroup, a: number) => generated(G, a).length;

/** Left cosets gH of a subgroup H (as sorted lists), each coset once. */
export function cosets(G: ModGroup, H: number[]): number[][] {
  const seen = new Set<number>();
  const out: number[][] = [];
  for (const g of G.elements) {
    if (seen.has(g)) continue;
    const c = H.map((h) => G.op(g, h)).sort((x, y) => x - y);
    c.forEach((x) => seen.add(x));
    out.push(c);
  }
  return out;
}

/** Is G cyclic, and if so, which elements generate it? */
export const generators = (G: ModGroup) => G.elements.filter((a) => elementOrder(G, a) === G.elements.length);
