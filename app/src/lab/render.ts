// Draws a graph + algorithm view as SVG. Nodes and edges are tappable.
import type { Move, View } from './algorithms';
import type { Graph } from './graph';

const NS = 'http://www.w3.org/2000/svg';
const R = 4.6; // node radius (viewBox units)

function s<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, ...children: (Node | string)[]) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  el.append(...children);
  return el;
}

export interface RenderOptions {
  onTap?: (m: Move) => void;
  hint?: Move[];          // highlight these (challenge-mode hint)
  flash?: Move | null;    // briefly mark a wrong tap
}

export function renderGraph(g: Graph, view: View, opt: RenderOptions = {}): SVGSVGElement {
  const pos = new Map(g.nodes.map((n) => [n.id, n]));
  const isHint = (m: Move) => opt.hint?.some((h) => (h.kind === 'node' ? m.kind === 'node' && m.id === h.id : m.kind === 'edge' && m.index === h.index));
  const isFlash = (m: Move) => !!opt.flash && (opt.flash.kind === 'node' ? m.kind === 'node' && m.id === opt.flash.id : m.kind === 'edge' && m.index === (opt.flash as { index: number }).index);

  const svg = s('svg', { viewBox: '0 0 100 72', class: 'graph' + (opt.onTap ? ' tappable' : '') });
  svg.append(
    s('defs', {},
      ...['default', 'tree', 'rejected', 'active', 'considered', 'faded'].map((st) =>
        s('marker', { id: `arrow-${st}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse' },
          s('path', { d: 'M0,0 L10,5 L0,10 z', class: `arrowhead e-${st}` })),
      ),
    ),
  );

  // ---- edges
  g.edges.forEach((ed, i) => {
    const a = pos.get(ed.from)!, b = pos.get(ed.to)!;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const x1 = a.x + ux * R, y1 = a.y + uy * R;
    const x2 = b.x - ux * (R + (g.directed ? 0.8 : 0)), y2 = b.y - uy * (R + (g.directed ? 0.8 : 0));
    const st = view.edges[i] ?? 'default';
    const m: Move = { kind: 'edge', index: i };
    const grp = s('g', { class: `edge e-${st}${isHint(m) ? ' hint' : ''}${isFlash(m) ? ' flash' : ''}` },
      s('line', { x1, y1, x2, y2, class: 'edge-line', ...(g.directed ? { 'marker-end': `url(#arrow-${st})` } : {}) }),
      s('line', { x1, y1, x2, y2, class: 'edge-hit' }),
    );
    if (g.weighted) {
      // weight label: midpoint, nudged perpendicular to the edge
      const mx = (a.x + b.x) / 2 - uy * 3, my = (a.y + b.y) / 2 + ux * 3;
      grp.append(s('text', { x: mx, y: my + 1.2, class: 'edge-w' }, String(ed.w)));
    }
    if (opt.onTap) grp.addEventListener('click', () => opt.onTap!(m));
    svg.append(grp);
  });

  // ---- nodes
  for (const n of g.nodes) {
    const st = view.nodes[n.id] ?? 'default';
    const m: Move = { kind: 'node', id: n.id };
    const label = view.labels[n.id];
    const above = n.y > 12;
    const grp = s('g', { class: `node n-${st}${isHint(m) ? ' hint' : ''}${isFlash(m) ? ' flash' : ''}` },
      s('circle', { cx: n.x, cy: n.y, r: R + 2.5, class: 'node-hit' }),
      s('circle', { cx: n.x, cy: n.y, r: R, class: 'node-circle' }),
      s('text', { x: n.x, y: n.y + 1.4, class: 'node-id' }, n.id),
    );
    if (label) grp.append(s('text', { x: n.x, y: above ? n.y - R - 1.6 : n.y + R + 4.2, class: 'node-label' }, label));
    if (opt.onTap) grp.addEventListener('click', () => opt.onTap!(m));
    svg.append(grp);
  }
  return svg;
}
