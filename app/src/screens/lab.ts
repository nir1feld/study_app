// Algorithm lab: pick an algorithm (random graph) or a course preset, then watch or solve it.
import { ALGORITHMS, findAlgo, sameMove, type Algo, type Move, type StepResult } from '../lab/algorithms';
import { randomGraph, type Graph } from '../lab/graph';
import { renderGraph } from '../lab/render';
import type { CourseInfo, LabPreset } from '../types';
import { go, h, setChildren } from '../ui';
import { screen, topbar } from './common';

export function labHomeScreen(course: CourseInfo): HTMLElement {
  const lab = course.lab!;
  const algos = ALGORITHMS.filter((a) => lab.algorithms.includes(a.id));
  return screen(
    topbar('מעבדת אלגוריתמים'),
    h('p', { class: 'muted' }, 'גרף אקראי חדש בכל פעם. “צפייה” – צעד אחרי צעד עם הסבר; “אתגר” – אתם מבצעים את האלגוריתם על הגרף.'),
    h('div', { class: 'cards' },
      ...algos.map((a) =>
        h('button', { class: 'card', onclick: () => go(() => labView(a)) },
          h('div', { class: 'card-title' }, a.name + (a.puzzle ? '' : ' (צפייה בלבד)')),
          h('div', { class: 'muted small' }, a.blurb),
        ),
      ),
    ),
    lab.presets?.length
      ? h('section', null,
          h('h2', null, 'דוגמאות מהחומר'),
          h('div', { class: 'cards' },
            ...lab.presets.map((p) => {
              const a = findAlgo(p.algorithm);
              return a
                ? h('button', { class: 'card', onclick: () => go(() => labView(a, p)) },
                    h('div', { class: 'card-title' }, p.title),
                    h('div', { class: 'muted small' }, a.name),
                  )
                : null;
            }),
          ),
        )
      : null,
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function labView(algo: Algo<any>, preset?: LabPreset): HTMLElement {
  let g: Graph = preset ? structuredClone(preset.graph) : randomGraph(algo.kind);
  let mode: 'watch' | 'puzzle' = 'watch';
  let history: StepResult<unknown>[] = [];
  let mistakes = 0;
  let feedback: { text: string; cls: string } | null = null;
  let showHint = false;
  let flash: Move | null = null;
  let timer: number | null = null;

  const tabs = h('div', { class: 'tabs' });
  const graphBox = h('div', { class: 'graph-box' });
  const textBox = h('div', { class: 'step-text', 'aria-live': 'polite' });
  const panel = h('div', { class: 'panel' });
  const controls = h('div', { class: 'controls' });

  const el = screen(
    topbar(preset ? preset.title : algo.name),
    preset?.note ? h('p', { class: 'muted small' }, preset.note) : h('p', { class: 'muted small' }, algo.blurb),
    tabs, graphBox, textBox, panel, controls,
    h('p', { class: 'legend small muted' },
      h('span', { class: 'lg lg-frontier' }), 'בתור/מועמד ',
      h('span', { class: 'lg lg-done' }), 'טופל ',
      h('span', { class: 'lg lg-active' }), 'עכשיו ',
      h('span', { class: 'lg lg-tree' }), 'בעץ ',
      h('span', { class: 'lg lg-rejected' }), 'נדחה',
    ),
  );

  const cur = () => history[history.length - 1];
  const finished = () => algo.finished(g, cur().state);

  function stop() {
    if (timer !== null) clearInterval(timer);
    timer = null;
  }

  function reset() {
    stop();
    history = [{ state: algo.init(g), text: mode === 'puzzle' ? algo.puzzle!.prompt : 'מצב התחלתי. לחצו “צעד” כדי להתקדם.' }];
    mistakes = 0;
    feedback = null;
    showHint = false;
    draw();
  }

  function next() {
    if (finished()) return stop();
    history.push(algo.step(g, cur().state));
    draw();
  }

  function tap(m: Move) {
    if (finished()) return;
    const s = cur().state;
    if (algo.puzzle!.candidates(g, s).some((c) => sameMove(c, m))) {
      history.push(algo.puzzle!.apply(g, s, m));
      feedback = { text: '✓ נכון', cls: 'good' };
      showHint = false;
    } else {
      mistakes++;
      feedback = { text: '✗ ' + algo.puzzle!.whyWrong(g, s, m), cls: 'bad' };
      flash = m;
      setTimeout(() => { flash = null; draw(); }, 700);
    }
    draw();
  }

  function draw() {
    const s = cur().state;
    const done = finished();
    const view = algo.view(g, s);

    setChildren(tabs, 
      h('button', { class: 'tab' + (mode === 'watch' ? ' on' : ''), onclick: () => { mode = 'watch'; reset(); } }, '👁 צפייה'),
      algo.puzzle ? h('button', { class: 'tab' + (mode === 'puzzle' ? ' on' : ''), onclick: () => { mode = 'puzzle'; reset(); } }, '🧩 אתגר') : null,
    );

    graphBox.replaceChildren(renderGraph(g, view, {
      onTap: mode === 'puzzle' && !done ? tap : undefined,
      hint: showHint ? algo.puzzle!.candidates(g, s) : undefined,
      flash,
    }));

    setChildren(textBox, 
      feedback && mode === 'puzzle' ? h('div', { class: 'verdict ' + feedback.cls }, feedback.text) : null,
      h('div', { dir: 'auto' }, cur().text),
      done ? h('div', { class: 'done-text', dir: 'auto' }, '🏁 ' + algo.doneText(g, s) + (mode === 'puzzle' ? ` טעויות: ${mistakes}.` : '')) : null,
      mode === 'puzzle' && !done && history.length > 1 ? h('div', { class: 'muted small' }, algo.puzzle!.prompt) : null,
    );

    panel.replaceChildren(...view.panel.map(([k, v]) => h('div', { class: 'panel-row' }, h('span', { class: 'muted' }, k), h('span', { dir: 'ltr' }, v))));

    const newGraph = preset ? null : h('button', { class: 'btn secondary', onclick: () => { g = randomGraph(algo.kind); reset(); } }, '🎲 גרף חדש');
    if (mode === 'watch')
      setChildren(controls, 
        h('div', { class: 'row' },
          h('button', { class: 'btn secondary', disabled: history.length <= 1, onclick: () => { stop(); history.pop(); draw(); } }, '→ אחורה'),
          h('button', { class: 'btn', disabled: done, onclick: () => { stop(); next(); } }, 'צעד ←'),
        ),
        h('div', { class: 'row' },
          h('button', { class: 'btn secondary', disabled: done, onclick: togglePlay }, timer === null ? '▶ הפעלה אוטומטית' : '⏸ עצירה'),
          h('button', { class: 'btn secondary', onclick: reset }, '⟲ מהתחלה'),
        ),
        newGraph,
      );
    else
      setChildren(controls, 
        h('div', { class: 'row' },
          h('button', { class: 'btn secondary', disabled: done, onclick: () => { showHint = true; draw(); } }, '💡 רמז'),
          h('button', { class: 'btn secondary', onclick: reset }, '⟲ מהתחלה'),
        ),
        newGraph,
      );
  }

  function togglePlay() {
    if (timer !== null) { stop(); draw(); return; }
    timer = window.setInterval(() => {
      if (!el.isConnected || finished()) { stop(); if (el.isConnected) draw(); return; }
      next();
    }, 1300);
    draw();
  }

  reset();
  return el;
}
