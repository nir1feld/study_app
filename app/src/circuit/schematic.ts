// ============================================================================
// Minimal schematic drawer. A schematic is a list of parts placed on a grid
// (1 unit ≈ one "square" of graph paper); it is drawn as SVG.
// Parts marked hl: true are drawn in the highlight colour — the lab uses this to
// show what changed in each step ("VDD became ground", "the MOSFET became gm·vgs ‖ ro").
// ============================================================================

type P = [number, number];

export type Part =
  | { t: 'wire'; pts: P[]; hl?: boolean }
  | { t: 'res'; a: P; b: P; label?: string; hl?: boolean }
  | { t: 'cap'; a: P; b: P; label?: string; hl?: boolean }
  /** NMOS with the gate on the left. Terminals: G = (x−1, y), D = (x+0.8, y−1.2), S = (x+0.8, y+1.2). */
  | { t: 'nmos'; at: P; label?: string; hl?: boolean }
  /** Current source drawn between a (top) and b (bottom); arrow points a → b. */
  | { t: 'isrc'; a: P; b: P; label?: string; hl?: boolean }
  /** Voltage source (circle with + on the a side). */
  | { t: 'vsrc'; a: P; b: P; label?: string; hl?: boolean }
  | { t: 'gnd'; at: P; hl?: boolean }
  | { t: 'vdd'; at: P; label?: string; hl?: boolean }
  | { t: 'port'; at: P; label?: string; side?: 'left' | 'right' | 'below'; hl?: boolean }
  | { t: 'dot'; at: P }
  /** Triangle amplifier pointing right, input at its left tip area. */
  | { t: 'amp'; at: P; label?: string; hl?: boolean }
  /** Plain box (e.g. an impedance Z). */
  | { t: 'box'; a: P; b: P; label?: string; hl?: boolean }
  | { t: 'text'; at: P; label: string; small?: boolean; anchor?: 'start' | 'middle' | 'end'; hl?: boolean }
  /** Curved arrow between two points, used to mark a voltage like v_gs. */
  | { t: 'varrow'; a: P; b: P; label?: string; hl?: boolean };

const NS = 'http://www.w3.org/2000/svg';

function el(tag: string, attrs: Record<string, string | number>, ...kids: Node[]) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  e.append(...kids);
  return e;
}

/**
 * SVG text with simple subscripts: "g_m v_{gs}" → g with subscript m, v with subscript gs.
 * Always LTR (math), even inside the RTL page.
 */
function label(x: number, y: number, s: string, opts: { anchor?: string; small?: boolean; cls?: string } = {}) {
  const t = el('text', { x, y, 'text-anchor': opts.anchor ?? 'start', class: 'sch-label' + (opts.small ? ' small' : '') + (opts.cls ? ' ' + opts.cls : ''), direction: 'ltr' });
  const re = /_(\{[^}]*\}|.)/g;
  let last = 0;
  for (const m of s.matchAll(re)) {
    if (m.index! > last) t.append(el('tspan', {}, document.createTextNode(s.slice(last, m.index))));
    const sub = m[1].startsWith('{') ? m[1].slice(1, -1) : m[1];
    // dy moves down for the subscript, and back up afterwards
    t.append(el('tspan', { dy: 0.15, 'font-size': '75%' }, document.createTextNode(sub)), el('tspan', { dy: -0.15 }, document.createTextNode('\u200b')));
    last = m.index! + m[0].length;
  }
  if (last < s.length) t.append(el('tspan', {}, document.createTextNode(s.slice(last))));
  return t;
}

const line = (pts: P[], cls = '') => el('polyline', { points: pts.map((p) => p.join(',')).join(' '), class: 'sch-line ' + cls, fill: 'none' });

function drawPart(p: Part): SVGElement {
  const cls = 'hl' in p && p.hl ? 'sch-hl' : '';
  const g = el('g', { class: cls });
  switch (p.t) {
    case 'wire':
      g.append(line(p.pts));
      break;
    case 'res': case 'cap': {
      const [ax, ay] = p.a, [bx, by] = p.b;
      const L = Math.hypot(bx - ax, by - ay);
      const ux = (bx - ax) / L, uy = (by - ay) / L; // along
      const nx = -uy, ny = ux;                      // across
      const s = L / 2 - 0.45, e = L / 2 + 0.45;    // body is 0.9 units long, centred
      const at = (d: number, w = 0): P => [ax + ux * d + nx * w, ay + uy * d + ny * w];
      if (p.t === 'res') {
        const zz: P[] = [p.a, at(s)];
        for (let k = 0; k < 6; k++) zz.push(at(s + (k + 0.5) * 0.15, k % 2 ? -0.18 : 0.18));
        zz.push(at(e), p.b);
        g.append(line(zz));
      } else {
        g.append(line([p.a, at(L / 2 - 0.08)]), line([at(L / 2 + 0.08), p.b]),
          line([at(L / 2 - 0.08, -0.3), at(L / 2 - 0.08, 0.3)]), line([at(L / 2 + 0.08, -0.3), at(L / 2 + 0.08, 0.3)]));
      }
      if (p.label) {
        const [mx, my] = at(L / 2);
        // vertical part: label to its right; horizontal part: label above it
        g.append(ux === 0
          ? label(mx + 0.4, my + 0.15, p.label)
          : label(mx, my - 0.45, p.label, { anchor: 'middle' }));
      }
      break;
    }
    case 'nmos': {
      const [x, y] = p.at;
      g.append(
        line([[x - 1, y], [x, y]]),                     // gate lead
        line([[x, y - 0.5], [x, y + 0.5]]),             // gate plate
        line([[x + 0.2, y - 0.6], [x + 0.2, y + 0.6]]), // channel
        line([[x + 0.2, y - 0.45], [x + 0.8, y - 0.45], [x + 0.8, y - 1.2]]), // drain
        line([[x + 0.2, y + 0.45], [x + 0.8, y + 0.45], [x + 0.8, y + 1.2]]), // source
        el('polygon', { points: `${x + 0.6},${y + 0.33} ${x + 0.6},${y + 0.57} ${x + 0.8},${y + 0.45}`, class: 'sch-fill' }), // arrow out of source = NMOS
      );
      if (p.label) g.append(label(x + 1.1, y + 0.15, p.label));
      break;
    }
    case 'isrc': case 'vsrc': {
      const [ax, ay] = p.a, [bx, by] = p.b;
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      const r = 0.45;
      const vert = ax === bx;
      const u: P = vert ? [0, Math.sign(by - ay)] : [Math.sign(bx - ax), 0];
      g.append(
        line([p.a, [mx - u[0] * r, my - u[1] * r]]),
        line([[mx + u[0] * r, my + u[1] * r], p.b]),
        el('circle', { cx: mx, cy: my, r, class: 'sch-line', fill: 'var(--surface)' }),
      );
      if (p.t === 'isrc') {
        g.append(line([[mx - u[0] * 0.28, my - u[1] * 0.28], [mx + u[0] * 0.22, my + u[1] * 0.22]]),
          el('polygon', { points: vert
            ? `${mx - 0.12},${my + u[1] * 0.1} ${mx + 0.12},${my + u[1] * 0.1} ${mx},${my + u[1] * 0.3}`
            : `${mx + u[0] * 0.1},${my - 0.12} ${mx + u[0] * 0.1},${my + 0.12} ${mx + u[0] * 0.3},${my}`, class: 'sch-fill' }));
      } else {
        g.append(label(mx - u[0] * 0.18, my - u[1] * 0.18 + 0.12, '+', { anchor: 'middle', small: true }),
          label(mx + u[0] * 0.2, my + u[1] * 0.2 + 0.12, '−', { anchor: 'middle', small: true }));
      }
      // current sources: label on the left (r_o usually sits on the right); voltage sources: on the right
      if (p.label) g.append(label(vert ? (p.t === 'isrc' ? mx - 0.6 : mx + 0.6) : mx, vert ? my + 0.15 : my - 0.65, p.label, { anchor: vert ? (p.t === 'isrc' ? 'end' : 'start') : 'middle' }));
      break;
    }
    case 'gnd': {
      const [x, y] = p.at;
      g.append(line([[x, y - 0.25], [x, y]]), line([[x - 0.35, y], [x + 0.35, y]]),
        line([[x - 0.22, y + 0.12], [x + 0.22, y + 0.12]]), line([[x - 0.09, y + 0.24], [x + 0.09, y + 0.24]]));
      break;
    }
    case 'vdd': {
      const [x, y] = p.at;
      g.append(line([[x - 0.35, y], [x + 0.35, y]]), label(x, y - 0.2, p.label ?? 'V_{DD}', { anchor: 'middle' }));
      break;
    }
    case 'port': {
      const [x, y] = p.at;
      g.append(el('circle', { cx: x, cy: y, r: 0.12, class: 'sch-line', fill: 'var(--surface)' }));
      if (p.label) {
        const side = p.side ?? 'left';
        g.append(side === 'below'
          ? label(x, y + 0.6, p.label, { anchor: 'middle' })
          : label(side === 'left' ? x - 0.25 : x + 0.25, y + 0.15, p.label, { anchor: side === 'left' ? 'end' : 'start' }));
      }
      break;
    }
    case 'dot':
      g.append(el('circle', { cx: p.at[0], cy: p.at[1], r: 0.08, class: 'sch-fill' }));
      break;
    case 'amp': {
      const [x, y] = p.at;
      g.append(el('polygon', { points: `${x},${y - 0.9} ${x},${y + 0.9} ${x + 1.6},${y}`, class: 'sch-line', fill: 'var(--surface)' }));
      if (p.label) g.append(label(x + 0.55, y + 0.15, p.label, { anchor: 'middle', small: true }));
      break;
    }
    case 'box': {
      const [ax, ay] = p.a, [bx, by] = p.b;
      g.append(el('rect', { x: Math.min(ax, bx), y: Math.min(ay, by), width: Math.abs(bx - ax), height: Math.abs(by - ay), rx: 0.1, class: 'sch-line', fill: 'var(--surface)' }));
      if (p.label) g.append(label((ax + bx) / 2, (ay + by) / 2 + 0.15, p.label, { anchor: 'middle' }));
      break;
    }
    case 'text':
      g.append(label(p.at[0], p.at[1], p.label, { anchor: p.anchor ?? 'start', small: p.small, cls: 'sch-note' }));
      break;
    case 'varrow': {
      const [ax, ay] = p.a, [bx, by] = p.b;
      const mx = (ax + bx) / 2 - 0.5, my = (ay + by) / 2;
      g.append(el('path', { d: `M${ax},${ay} Q${mx},${my} ${bx},${by}`, class: 'sch-varrow', fill: 'none' }));
      if (p.label) g.append(label(mx - 0.1, my + 0.15, p.label, { anchor: 'end', small: true, cls: 'sch-note' }));
      break;
    }
  }
  return g;
}

/** Draw a schematic. width/height are in grid units (the SVG scales to the screen width). */
export function drawSchematic(parts: Part[], width: number, height: number, frame?: Frame): SVGSVGElement {
  const vb = frame ? frame.join(' ') : `0 0 ${width} ${height}`;
  const svg = el('svg', { viewBox: vb, class: 'schematic', role: 'img' }) as SVGSVGElement;
  // draw highlighted parts last so they sit on top
  for (const p of [...parts].sort((a, b) => Number('hl' in a && !!a.hl) - Number('hl' in b && !!b.hl))) svg.append(drawPart(p));
  return svg;
}


export type Frame = [x: number, y: number, w: number, h: number];

/**
 * A viewBox that fits all the given drawings (e.g. every step of one stage), so the
 * picture keeps the same size while stepping through. Estimated from the part
 * coordinates, with room for labels.
 */
export function frameFor(drawings: Part[][]): Frame {
  const xs: number[] = [], ys: number[] = [];
  const add = ([x, y]: P) => { xs.push(x); ys.push(y); };
  for (const parts of drawings) for (const p of parts) {
    if ('pts' in p) p.pts.forEach(add);
    if ('a' in p) { add(p.a); add(p.b); }
    if ('at' in p) {
      add(p.at);
      if (p.t === 'nmos') { add([p.at[0] - 1, p.at[1] - 1.2]); add([p.at[0] + 0.8, p.at[1] + 1.2]); }
      if (p.t === 'gnd') add([p.at[0], p.at[1] + 0.3]);
      if (p.t === 'vdd') add([p.at[0], p.at[1] - 0.6]);
    }
  }
  const x0 = Math.min(...xs) - 1.6, x1 = Math.max(...xs) + 1.8; // labels stick out left/right
  const y0 = Math.min(...ys) - 0.5, y1 = Math.max(...ys) + 0.6;
  return [x0, y0, x1 - x0, y1 - y0];
}
