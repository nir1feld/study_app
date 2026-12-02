// Timed exam mode: one full question, a countdown, then compare with the model answer
// section by section (the course's 5-part format) and grade yourself.
import { topicLabel } from '../labels';
import { getStat, prioritize, record } from '../progress';
import type { CourseInfo, ExamQuestion } from '../types';
import { back, bidiInline, go, h, setChildren, text } from '../ui';
import { screen, topbar } from './common';

// ---- draft persistence: the timer is based on a start timestamp, so it keeps
// counting correctly even if the screen turns off or the app is closed.
interface Draft { qid: string; startedAt: number; text: string }
const DRAFT_KEY = 'study-app:exam-draft:v1';

function loadDraft(): Draft | null {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null'); } catch { return null; }
}
function saveDraft(d: Draft | null) {
  try { d ? localStorage.setItem(DRAFT_KEY, JSON.stringify(d)) : localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
}

const SECTIONS: { key: keyof ExamQuestion['modelAnswer']; title: string; check: string }[] = [
  { key: 'io', title: '1. קלט / פלט', check: 'שורה לקלט ושורה לפלט, כולל מה מחזירים כשאין פתרון?' },
  { key: 'idea', title: '2. רעיון', check: 'משפט או שניים שהבודק מבין מהם את הפתרון?' },
  { key: 'algorithm', title: '3. אלגוריתם', check: 'צעדים ממוספרים ברמה גבוהה, אלגוריתמים מוכרים כקופסה שחורה?' },
  { key: 'correctness', title: '4. נכונות', check: 'טענות מנוסחות + הוכחה לכל אחת? שני כיוונים ל-⇔? טענות מש״ב הוכחו מחדש, טענות מהקורס צוטטו במדויק?' },
  { key: 'complexity', title: '5. סיבוכיות', check: 'לפי שלבים? ברדוקציה – קודם |V′|, |E′|? הסיבוכיות הטובה ביותר?' },
];

const mmss = (ms: number) => {
  const t = Math.floor(Math.abs(ms) / 1000);
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

// ============================================================================ list
export function examListScreen(course: CourseInfo, pool: ExamQuestion[]): HTMLElement {
  const draft = loadDraft();
  const draftQ = draft && pool.find((q) => q.id === draft.qid);

  return screen(
    topbar('מבחן בזמן'),
    h('p', { class: 'muted' }, 'כמו בבוחן: 35 דקות לשאלה. מומלץ לכתוב על דף לפי השלד, ובסוף להשוות לפתרון המלא ולתת לעצמכם ציון לכל חלק.'),
    draftQ
      ? h('button', { class: 'btn', onclick: () => go(() => examScreen(draftQ)) }, `▶ להמשיך מבחן פתוח (${draftQ.source.label})`)
      : null,
    h('button', { class: 'btn secondary', onclick: () => go(() => examScreen(prioritize(pool)[0])) }, '🎲 שאלה לפי עדיפות (טעויות וחדשות קודם)'),
    h('div', { class: 'cards' },
      ...pool.map((q) => {
        const st = getStat(q.id);
        return h('button', { class: 'card', onclick: () => go(() => examScreen(q)) },
          h('div', { class: 'card-title' }, q.source.label),
          h('div', { class: 'muted small' }, `${topicLabel(course, q.topic)} · ${q.timeLimitMinutes} דק׳` + (st ? ` · ✓${st.correct} ✗${st.wrong}` : ' · עוד לא נוסתה')),
          h('div', { class: 'small exam-snippet', dir: 'rtl' }, ...bidiInline(q.prompt.split('\n')[0])),
        );
      }),
    ),
  );
}

// ============================================================================ exam
function examScreen(q: ExamQuestion): HTMLElement {
  const existing = loadDraft();
  const draft: Draft = existing && existing.qid === q.id ? existing : { qid: q.id, startedAt: Date.now(), text: '' };
  saveDraft(draft);

  const limit = q.timeLimitMinutes * 60_000;
  const area = h('div');
  const el = screen(topbar(q.source.label), area);
  let timer: number | null = null;
  let wakeLock: { release(): Promise<void> } | null = null;
  let buzzed = false;

  function stopTimer() {
    if (timer !== null) clearInterval(timer);
    timer = null;
    wakeLock?.release().catch(() => {});
    wakeLock = null;
  }

  // ---------------------------------------------------------------- writing phase
  function writing() {
    const clock = h('div', { class: 'clock' });
    const banner = h('div');
    const tick = () => {
      if (!el.isConnected) return stopTimer();
      const left = limit - (Date.now() - draft.startedAt);
      clock.textContent = left >= 0 ? mmss(left) : '+' + mmss(left);
      clock.className = 'clock' + (left < 0 ? ' over' : left < 5 * 60_000 ? ' warn' : '');
      if (left < 0 && !buzzed) {
        buzzed = true;
        navigator.vibrate?.([300, 120, 300]);
        setChildren(banner, h('div', { class: 'verdict bad' }, '⏰ הזמן נגמר! בבוחן הייתם עוברים לשאלה הבאה. סיימו את המשפט ועברו לבדיקה.'));
      }
    };

    const answer = h('textarea', {
      class: 'answer', dir: 'auto', rows: 12,
      placeholder: 'אפשר להקליד כאן, או לכתוב על דף.\n\nקלט:\nפלט:\nרעיון:\nאלגוריתם:\nנכונות:\nסיבוכיות:',
      oninput: () => { draft.text = answer.value; saveDraft(draft); },
    });
    answer.value = draft.text;

    setChildren(area,
      h('div', { class: 'clock-bar' }, clock, h('span', { class: 'muted small' }, `מתוך ${q.timeLimitMinutes}:00`)),
      banner,
      text(q.prompt, 'content prompt exam-prompt'),
      h('p', { class: 'muted small' }, 'שלד: קלט/פלט · רעיון · אלגוריתם · נכונות · סיבוכיות'),
      answer,
      h('button', { class: 'btn', onclick: () => {
        const left = limit - (Date.now() - draft.startedAt);
        if (left > 5 * 60_000 && !confirm('נשארו עוד ' + mmss(left) + '. לסיים ולראות את הפתרון?')) return;
        stopTimer();
        review(Date.now() - draft.startedAt);
      } }, 'סיימתי – הצג פתרון'),
      h('button', { class: 'btn secondary', onclick: () => {
        if (!confirm('לבטל את המבחן? הטיוטה תימחק.')) return;
        stopTimer();
        saveDraft(null);
        back();
      } }, 'ביטול'),
    );

    tick();
    timer = window.setInterval(tick, 1000);
    // Keep the screen on while the clock runs (if the browser supports it).
    (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } })
      .wakeLock?.request('screen').then((l) => (wakeLock = l)).catch(() => {});
  }

  // ----------------------------------------------------------------- review phase
  function review(usedMs: number) {
    const grades: Record<string, number> = {};
    const saveBtn = h('button', { class: 'btn', disabled: true, onclick: () => {
      const score = Object.values(grades).reduce((a, b) => a + b, 0);
      const passed = score >= 7;
      record(q.id, passed);
      saveDraft(null);
      setChildren(area,
        h('div', { class: 'results' },
          h('div', { class: 'big-score' }, `${score} / 10`),
          h('p', null, `זמן: ${mmss(usedMs)} מתוך ${q.timeLimitMinutes}:00. ` +
            (passed ? 'יפה! השאלה תחזור בעוד זמן מה.' : 'השאלה תחזור מוקדם יותר – כדאי לכתוב אותה שוב מחר.')),
          h('button', { class: 'btn secondary', onclick: back }, 'חזרה לרשימה'),
        ),
      );
      window.scrollTo(0, 0);
    } }, 'שמור ציון');

    const sections = SECTIONS.map((sec) => {
      const btns = (['מלא', 'חלקי', 'חסר'] as const).map((label, i) =>
        h('button', { class: 'chip', onclick: () => {
          grades[sec.key] = 2 - i;
          btns.forEach((b, j) => b.classList.toggle('on', j === i));
          saveBtn.disabled = Object.keys(grades).length < SECTIONS.length;
        } }, label),
      );
      return h('section', { class: 'model-section' },
        h('h2', null, sec.title),
        text(q.modelAnswer[sec.key], 'content model-text'),
        h('p', { class: 'muted small' }, '✔ ' + sec.check),
        h('div', { class: 'chips' }, ...btns),
      );
    });

    setChildren(area,
      h('div', { class: 'verdict ' + (usedMs <= limit ? 'good' : 'bad') }, `זמן: ${mmss(usedMs)} מתוך ${q.timeLimitMinutes}:00`),
      h('details', null, h('summary', null, 'השאלה'), text(q.prompt, 'content')),
      draft.text.trim() ? h('details', { open: true }, h('summary', null, 'התשובה שלכם'), text(draft.text, 'content my-answer')) : null,
      h('p', { class: 'muted' }, 'השוו כל חלק לפתרון לפי השלד ותנו לעצמכם ציון: מלא = 2, חלקי = 1, חסר = 0.'),
      ...sections,
      saveBtn,
    );
    window.scrollTo(0, 0);
  }

  writing();
  return el;
}
