// Generates courses/electronic-circuits/questions.json 
// Batch 1 (this file): small signal, basic stages, Miller. Batch 2: circuits-2.mjs, batch 3: circuits-3.mjs.
// Sources: course formula sheet (דף נוסחאות), Lecture 5 (Dyskin 2026), tutorial 5.
import fs from 'node:fs';
import batch2 from './circuits-2.mjs';
import batch3 from './circuits-3.mjs';
const R = String.raw;
const C = 'electronic-circuits';
const FS = (s) => ({ kind: 'summary', label: 'דף נוסחאות ' + s });
const L5 = { kind: 'lecture', label: 'הרצאה 5' };
const AAC = { title: 'All About Circuits – Small-Signal MOSFET Models', url: 'https://www.allaboutcircuits.com/technical-articles/small-signal-mosfet-models-for-analog-ic-design/' };
const MIT = { title: 'MIT 6.012 – Small-signal equivalent circuits', url: 'https://web.mit.edu/6.012/FALL00/www/handouts/lec10.pdf' };
const MILLER = { title: 'Hackaday – Understanding the Miller Effect', url: 'https://hackaday.com/2025/02/13/understanding-the-miller-effect' };
const WIKI_MILLER = { title: 'Wikipedia – Miller theorem', url: 'https://en.wikipedia.org/wiki/Miller_theorem' };

const q = [];
const add = (o) => q.push({ course: C, difficulty: 1, ...o });

// ---------------- concept cards (topic summaries) ----------------
add({ id: 'ec-con-linearization', type: 'concept', topic: 'small-signal', source: L5,
  title: 'ליניאריזציה: למה מותר להחליף טרנזיסטור במודל ליניארי',
  body: R`הטרנזיסטור לא ליניארי ($I_D=\frac k2(V_{GS}-V_T)^2$ ברוויה), אבל אנחנו רוצים מגבר ליניארי (בלי עיוות).
הפתרון: מטים את הטרנזיסטור לנקודת עבודה (DC — "אות גדול"), ומסתכלים רק על שינויים קטנים סביבה (AC — "אות קטן").
לשינויים קטנים, טור טיילור מסדר ראשון מספיק: $i_d=\frac{\partial I_D}{\partial V_{GS}}v_{gs}+\frac{\partial I_D}{\partial V_{DS}}v_{ds}$.
שתי הנגזרות הן בדיוק $g_m$ ו-$1/r_o$ — וזו סכמת התמורה.`,
  intuition: R`זה כמו להסתכל על כדור הארץ מקרוב: העקומה נראית ישרה. המשיק בנקודת העבודה הוא "הקו הישר" שמחליף את העקומה — והשיפוע שלו הוא $g_m$.
הפרמטרים תלויים בנקודת העבודה! טרנזיסטור עם יותר זרם → $g_m$ גדול יותר.`,
  example: R`ברוויה: $i_D=\frac k2(V_{ov}+v_{gs})^2=I_D+kV_{ov}v_{gs}+\frac k2v_{gs}^2$.
האיבר הליניארי הוא $g_m v_{gs}$ עם $g_m=kV_{ov}$. האיבר הריבועי זניח כש-$v_{gs}\ll2V_{ov}$ — זה "תנאי האות הקטן".
(נסו את זה במעבדה: "למה אות קטן?")`,
  links: [AAC, MIT] });

add({ id: 'ec-con-ss-model', type: 'concept', topic: 'small-signal', source: FS('סעיף 10'),
  title: 'סכמת התמורה של MOSFET',
  body: R`לאות קטן הטרנזיסטור (ברוויה) מוחלף ב:
• שער: נתק — לא נכנס זרם.
• מקור זרם $g_m v_{gs}$ מהשפך למקור.
• $r_o$ במקביל, בין השפך למקור (אפקט קיצור התעלה).
$$g_m=k(V_{GS}-V_T)=\sqrt{2kI_{DS}}=\frac{2I_{DS}}{V_{GS}-V_T}\qquad r_o=\frac1{\lambda I_{DS}}$$`,
  intuition: R`$g_m$ = "כמה זרם מקבלים על כל וולט בשער" — הטרנזיסטור הוא ממיר מתח→זרם (טרנס-מוליכות).
$r_o$ = כמה הזרם בכל זאת תלוי ב-$V_{DS}$. מקור זרם אידאלי = $r_o=\infty$ ($\lambda=0$).
ההגבר המקסימלי שטרנזיסטור יחיד יכול לתת הוא בערך $g_m r_o$ ("ההגבר הפנימי").`,
  example: R`$I_{DS}=0.5\,mA$, $V_{ov}=0.5\,V$, $\lambda=0.04\,V^{-1}$:
$g_m=\frac{2\cdot0.5m}{0.5}=2\,mA/V$, $r_o=\frac{1}{0.04\cdot0.5m}=50\,k\Omega$, $g_m r_o=100$.`,
  links: [AAC, MIT] });

add({ id: 'ec-con-rin-rout', type: 'concept', topic: 'small-signal', source: L5,
  title: 'איך מחשבים $R_{in}$, $R_{out}$ והגבר (כללי האצבע מהרצאה 5)',
  body: R`$R_{in}$: מכניסים מקור בדיקה אידאלי $v_t$ בכניסה, מעמיסים את היציאה בעומס האידאלי, ומחשבים $R_{in}=v_t/i_t$.
$R_{out}$: מכניסים $v_t$ ביציאה ומאפסים את מקור הכניסה (מקור מתח → קצר), ומחשבים $R_{out}=v_t/i_t$.
הגבר לא מועמס: מקור אידאלי בכניסה, עומס אידאלי ביציאה (נתק ליציאת מתח, קצר ליציאת זרם), $A=\frac{out}{in}$.`,
  intuition: R`למה לאפס את הכניסה ב-$R_{out}$? כי שואלים "מה רואה העומס כשמסתכלים לתוך היציאה" — המגבר בלי אות. מקורות תלויים ($g_m v_{gs}$) לא מאפסים! הם ממשיכים להגיב ל-$v_t$, וזה בדיוק מה שנותן תוצאות כמו $1/g_m$.`,
  example: R`עוקב מקור: מקצרים את $v_{in}$, מזינים $v_t$ במקור. אז $v_{gs}=-v_t$ ומקור הזרם מושך $g_m v_t$ מהצומת — בדיוק כמו נגד של $1/g_m$. לכן $R_{out}=\frac1{g_m}\|r_o\|R_S$.`,
  links: [MIT] });

add({ id: 'ec-con-amp-types', type: 'concept', topic: 'small-signal', source: L5,
  title: 'ארבעה סוגי מגברים — ומה רוצים מ-$r_{in}$ ו-$r_{out}$',
  body: R`אות חשמלי הוא מתח או זרם, ולכן יש 4 סוגי מגברים:
• מגבר מתח (V→V): רוצים $r_{in}$ גבוה ו-$r_{out}$ נמוך.
• מגבר זרם (I→I): רוצים $r_{in}$ נמוך ו-$r_{out}$ גבוה.
• טרנס-אימפדנס (I→V): $r_{in}$ נמוך, $r_{out}$ נמוך.
• טרנס-אדמיטנס (V→I): $r_{in}$ גבוה, $r_{out}$ גבוה.`,
  intuition: R`הכלל: בכניסה רוצים "לתפוס" את כל האות — מתח נתפס במלואו על התנגדות גבוהה (מחלק מתח), זרם נכנס במלואו להתנגדות נמוכה (מחלק זרם). ביציאה אותו דבר: מקור מתח טוב = התנגדות פנימית נמוכה, מקור זרם טוב = התנגדות פנימית גבוהה.`,
  example: R`בהרצאה: מגבר לתקשורת אופטית — פוטודיודה נותנת זרם, צריך מתח ⇒ טרנס-אימפדנס, עם $r_{in}$ נמוך כדי שכל זרם הדיודה ייכנס למגבר ולא יתבזבז על ההתנגדות הפרזיטית שלה.`,
  links: [] });

add({ id: 'ec-con-stages', type: 'concept', topic: 'amp-stages', source: FS('סעיף 11'),
  title: 'ארבע הדרגות הבסיסיות במבט אחד',
  body: R`• CS (מקור משותף): $A_v=-g_m(R_D\|r_o)$ — הגבר גבוה, מהפך, $R_{in}=\infty$.
• CS עם $R_S$: $A_v\approx-\frac{g_m R_D}{1+g_m R_S}$ — הגבר קטן יותר אבל יציב וליניארי; $R_{out}$ גדל מאוד.
• CD (עוקב מקור): $A_v<1$, $R_{out}\approx1/g_m$ — buffer.
• CG (שער משותף): $A_v\approx g_m R_D$ לא מהפך, $R_{in}\approx1/g_m$ — כניסה נמוכה.`,
  intuition: R`שאלו תמיד: איפה הכניסה, איפה היציאה, ומי מקובע לאדמת AC?
שער = כניסה "קרה" (∞). מקור = נקודה עם התנגדות $\approx1/g_m$. שפך = נקודה עם התנגדות גבוהה ($r_o$ ומעלה).`,
  example: R`שרשור: CS ואחריו CD — ה-CS נותן הגבר, ה-CD נותן $R_{out}$ נמוכה כדי שהעומס לא "יאכל" את ההגבר. במעבדת המעגלים השקולים אפשר לראות כל דרגה הופכת ל-$R_{in}$, $A_v$, $R_{out}$.`,
  links: [AAC] });

add({ id: 'ec-con-miller', type: 'concept', topic: 'freq-response', source: FS('סעיף 13'),
  title: 'משפט מילר',
  body: R`עכבה $Z_{12}$ בין הכניסה ליציאה של מגבר עם הגבר $A_v$ שקולה לשתי עכבות לאדמה:
$$Z_1=\frac{Z_{12}}{1-A_v}\qquad Z_2=\frac{Z_{12}}{1-\frac1{A_v}}$$
לקבל: $C_1=C_{12}(1-A_v)$ בכניסה.`,
  intuition: R`המתח על הקבל הוא $v_1-A_vv_1=v_1(1-A_v)$. במגבר מהפך עם $A_v=-20$ זה פי 21 מהמתח בכניסה — אז הכניסה "רואה" קבל גדול פי 21. לכן $C_{gd}$ הקטן של הטרנזיסטור הוא מה שהורג את רוחב הסרט של מגבר CS.`,
  example: R`$C_{gd}=1\,pF$, $A_v=-20$ ⇒ $C_1=21\,pF$. עם התנגדות מקור $10\,k\Omega$: קוטב ב-$\frac1{2\pi\cdot10k\cdot21p}\approx760\,kHz$ במקום $16\,MHz$.`,
  links: [MILLER, WIKI_MILLER] });

// ---------------- flashcards ----------------
const fc = (id, topic, source, front, back, difficulty = 1) => add({ id, type: 'flashcard', topic, source, front, back, difficulty });
fc('ec-fc-gm', 'small-signal', FS('סעיף 10'), R`הגדרת $g_m$ ושלושת הביטויים שלו`, R`$$g_m\triangleq\frac{\partial i_D}{\partial v_{GS}}=k(V_{GS}-V_T)=\sqrt{2kI_{DS}}=\frac{2I_{DS}}{V_{GS}-V_T}$$`);
fc('ec-fc-ro', 'small-signal', FS('סעיף 10'), R`הגדרת $r_o$`, R`$$r_o\triangleq\left(\frac{\partial I_d}{\partial V_{ds}}\right)^{-1}=\frac1{\lambda I_{DS}}$$
נובע מאפקט קיצור התעלה: $I_D^{real}=I_D^{ideal}(1+\lambda|V_{DS}|)$.`);
fc('ec-fc-sat', 'small-signal', FS('סעיף 2'), R`תנאי רוויה וזרם ב-NMOS`, R`רוויה: $V_{GS}-V_T\le V_{DS}$ (וכמובן $V_{GS}>V_T$).
$$I_D=\frac k2(V_{GS}-V_T)^2$$
(אוהמי: $I_D=\frac k2[2(V_{GS}-V_T)V_{DS}-V_{DS}^2]$)`);
fc('ec-fc-cs', 'amp-stages', FS('סעיף 11'), R`CS: $A_v$, $R_{in}$, $R_{out}$`, R`$A_v=-g_m(R_D\|r_o)$ (עם $\lambda=0$: $-g_mR_D$)
$R_{in}=\infty$
$R_{out}=R_D\|r_o$`);
fc('ec-fc-csd', 'amp-stages', FS('סעיף 11'), R`CS מנוון ($R_S$): $A_v$ ו-$R_{out}$`, R`$$A_v=-\frac{g_mr_oR_D}{R_D+r_o+R_S+g_mr_oR_S}\ \overset{\lambda=0}{=}\ -\frac{g_mR_D}{1+g_mR_S}$$
$R_{out}=R_D\|(r_o+R_S+g_mr_oR_S)$, $R_{in}=\infty$`, 2);
fc('ec-fc-cd', 'amp-stages', FS('סעיף 11'), R`CD (עוקב מקור): $A_v$ ו-$R_{out}$`, R`$$A_v=\frac{g_m(R_S\|r_o)}{1+g_m(R_S\|r_o)}$$
$R_{out}=\frac1{g_m}\|r_o\|R_S$, $R_{in}=\infty$`);
fc('ec-fc-cg', 'amp-stages', FS('סעיף 11'), R`CG: $A_v$, $R_{in}$, $R_{out}$`, R`$A_v=\frac{R_D}{R_D+r_o}(1+g_mr_o)$ (עם $\lambda=0$: $g_mR_D$)
$R_{in}=\frac{r_o+R_D}{1+g_mr_o}$ (≈$1/g_m$)
$R_{out}=R_D\|r_o$`, 2);
fc('ec-fc-miller', 'freq-response', FS('סעיף 13'), R`משפט מילר — $Z_1$ ו-$Z_2$`, R`$$Z_1=\frac{Z_{12}}{1-A_v}\qquad Z_2=\frac{Z_{12}}{1-\frac1{A_v}}$$`);
fc('ec-fc-zvtc', 'freq-response', FS('סעיף 14'), R`שיטת ZVTC — רוחב הסרט`, R`$$BW=\frac1{\sum_i R_{th,i}C_i}$$
לכל קבל: מאפסים את כל הקבלים האחרים (נתק), מחשבים את ההתנגדות שהוא "רואה" $R_{th,i}$, ומסכמים את קבועי הזמן.`);
fc('ec-fc-pm', 'feedback', FS('סעיף 15'), R`Phase Margin ו-Gain Margin`, R`$PM=\angle AB(\omega_0)\big|_{|AB(\omega_0)|=1}-(-180^\circ)$
$GM=\frac1{|AB(\omega_0)|}\Big|_{\angle AB(\omega_0)=-180^\circ}$, $GM_{dB}=-20\log_{10}|AB(\omega_0)|$
והגבר החוג בשיטת RR: $AB=-\frac{V_{return}}{V_t}$`, 2);
fc('ec-fc-diff', 'diff-amp', FS('סעיף 12'), R`מגבר דיפרנציאלי: $A_d$, $A_{cm}$, CMRR`, R`$v_{in,d}=v_{in1}-v_{in2}$, $v_{in,cm}=\frac{v_{in1}+v_{in2}}2$
$A_d=\frac{v_{out}}{v_{in,d}}\big|_{v_{cm}=0}$, $A_{cm}=\frac{v_{out}}{v_{in,cm}}\big|_{v_d=0}$
$$CMRR=20\log_{10}\left|\frac{A_d}{A_{CM}}\right|$$`);
fc('ec-fc-dyn-power', 'delay-power', FS('סעיף 8'), R`הספק דינאמי`, R`$$P_{dyn}=\alpha\cdot f_{CLK}\cdot C\cdot\Delta V_C\cdot V_{DD}$$
$\alpha$ = פקטור פעילות (כמה מהזמן הצומת מתחלף).`);
fc('ec-fc-cap-time', 'delay-power', FS('סעיף 7'), R`זמן טעינה/פריקה מקורב של קבל דרך טרנזיסטור`, R`$$\Delta t=\frac{C\cdot\Delta V_C}{I_{avg}}$$`);
fc('ec-fc-vtc', 'vtc', FS('סעיף 6'), R`הגדרות האופיין הסטטי: $V_{OH}$, $V_{OL}$, $V_M$, שולי רעש`, R`$V_{OH}=V_{out}(V_{in}=V_{OL})$, $V_{OL}=V_{out}(V_{in}=V_{OH})$
$V_M=V_{out}(V_{in}=V_M)$
$NR_H=V_{OH}-V_M$, $NR_L=V_M-V_{OL}$`);
fc('ec-fc-le', 'logical-effort', FS('סעיף 9'), R`מאמץ לוגי: $g$, $h$, $f$, והשהיית מסלול מינימלית`, R`$g_i=\frac{R_iC_i}{R_{inv}C_{inv}}$, $h_i=\frac{C_{out,i}}{C_{in,i}}$, $f_i=g_ih_i$, $d=f_i+p_i$
מסלול: $F=GH=\prod f_i$, $D=D_F+P$
$D_F=\sum f_i$ מינימלי כש-$\hat f=F^{1/N}$ (כל הדרגות עם אותו מאמץ).`, 2);
fc('ec-fc-quant', 'switched-cap', FS('סעיף 18'), R`רעש קוונטיזציה: SNR של ממיר N ביטים`, R`$$SNR=6.02N+1.76\,[dB]\qquad v_{qn}=\frac{V_{LSB}}{\sqrt{12}}$$`);
fc('ec-fc-thermal', 'noise', FS('סעיף 17'), R`רעש תרמי בנגד ובטרנזיסטור`, R`נגד: $S_v(f)=4kTR$, $S_i(f)=\frac{4kT}R$
טרנזיסטור: $S_v(f)=\frac{4kT}{g_m}$, $S_i(f)=4kTg_m$
תמסורת: $S_{out}(f)=S_x(f)\,|H(f)|^2$`, 2);

// ---------------- multiple choice ----------------
const mc = (id, topic, source, prompt, choices, opts = {}) => add({ id, type: 'multiple-choice', topic, source, prompt, choices, multiSelect: choices.filter((c) => c.correct).length > 1, ...opts });
mc('ec-mc-ac-ground', 'small-signal', L5, R`בניתוח לאות קטן, מה עושים עם מקור מתח DC קבוע ועם מקור זרם DC קבוע?`, [
  { text: 'מקור מתח → קצר (אדמת AC), מקור זרם → נתק', correct: true },
  { text: 'מקור מתח → נתק, מקור זרם → קצר', correct: false, explanation: 'הפוך: מתח קבוע = אין שינוי מתח = קצר לאות; זרם קבוע = אין שינוי זרם = נתק.' },
  { text: 'משאירים אותם כמו שהם', correct: false, explanation: 'האות הקטן הוא רק השינוי סביב נקודת העבודה; למקור קבוע אין שינוי.' },
  { text: 'מחליפים במקור תלוי $g_m v$', correct: false, explanation: 'רק הטרנזיסטור מוחלף במקור תלוי.' },
]);
mc('ec-mc-gm-current', 'small-signal', FS('סעיף 10'), R`מגדילים פי 4 את זרם ההטיה $I_{DS}$ של טרנזיסטור ברוויה (אותו $k$). מה קורה ל-$g_m$?`, [
  { text: 'גדל פי 2', correct: true, explanation: R`$g_m=\sqrt{2kI_{DS}}$ ⇒ שורש של 4 הוא 2.` },
  { text: 'גדל פי 4', correct: false, explanation: R`זה היה נכון אם $V_{ov}$ היה קבוע ($g_m=2I/V_{ov}$), אבל עם $k$ קבוע $V_{ov}$ גדל פי 2.` },
  { text: 'לא משתנה', correct: false },
  { text: 'קטן פי 2', correct: false },
], { difficulty: 2 });
mc('ec-mc-ro-current', 'small-signal', FS('סעיף 10'), R`מגדילים פי 2 את $I_{DS}$ (אותו $\lambda$). מה קורה ל-$r_o$ ולהגבר הפנימי $g_m r_o$ (באותו $k$)?`, [
  { text: R`$r_o$ קטן פי 2, $g_mr_o$ קטן פי $\sqrt2$`, correct: true, explanation: R`$r_o=\frac1{\lambda I}$ ⇒ חצי. $g_m\propto\sqrt I$ ⇒ פי $\sqrt2$. המכפלה $\propto\frac1{\sqrt I}$.` },
  { text: R`$r_o$ גדל פי 2, $g_mr_o$ גדל`, correct: false },
  { text: R`$r_o$ קטן פי 2, $g_mr_o$ לא משתנה`, correct: false, explanation: R`$g_m$ גדל רק פי $\sqrt2$, לא פי 2 (כש-$k$ קבוע).` },
  { text: 'שניהם לא משתנים', correct: false },
], { difficulty: 3 });
mc('ec-mc-which-stage-buffer', 'amp-stages', FS('סעיף 11'), R`צריך לחבר מקור אות עם התנגדות פנימית גבוהה לעומס של $100\,\Omega$ בלי לאבד את רוב המתח. איזו דרגה מתאימה כ-buffer?`, [
  { text: 'CD (עוקב מקור)', correct: true, explanation: R`$R_{in}=\infty$ (לא מעמיס את המקור) ו-$R_{out}\approx1/g_m$ נמוכה (מניע עומס כבד), עם הגבר ≈1.` },
  { text: 'CS', correct: false, explanation: R`$R_{out}=R_D\|r_o$ גבוהה — עומס של $100\,\Omega$ יפיל את ההגבר.` },
  { text: 'CG', correct: false, explanation: R`$R_{in}\approx1/g_m$ נמוכה — תעמיס את המקור.` },
  { text: 'CS עם ניוון', correct: false, explanation: 'ההתנגדות ביציאה עוד יותר גבוהה.' },
]);
mc('ec-mc-cg-rin', 'amp-stages', FS('סעיף 11'), R`בדרגת CG עם $\lambda=0$, מה $R_{in}$?`, [
  { text: R`$1/g_m$`, correct: true },
  { text: R`$\infty$`, correct: false, explanation: 'הכניסה היא במקור, לא בשער — זרם נכנס.' },
  { text: R`$R_D$`, correct: false },
  { text: R`$R_D\|r_o$`, correct: false, explanation: R`זה $R_{out}$.` },
]);
mc('ec-mc-rout-method', 'small-signal', L5, R`כשמחשבים $R_{out}$ של מגבר בשיטת מקור בדיקה, מה מהבאים נכון?`, [
  { text: 'מאפסים את מקור הכניסה הבלתי תלוי', correct: true },
  { text: R`משאירים את המקורות התלויים (כמו $g_mv_{gs}$) פעילים`, correct: true, explanation: 'מקור תלוי מגיב למתחים במעגל — הוא חלק מההתנהגות של המגבר.' },
  { text: R`מאפסים גם את $g_mv_{gs}$`, correct: false, explanation: R`אסור! בעוקב מקור למשל, $g_mv_{gs}$ הוא בדיוק מה שנותן את ה-$1/g_m$.` },
  { text: R`$R_{out}=v_t/i_t$ כש-$v_t$ מוזן ביציאה`, correct: true },
]);
mc('ec-mc-amp-type', 'small-signal', L5, R`מגבר טרנס-אימפדנס (כניסת זרם, יציאת מתח). מה רוצים?`, [
  { text: R`$r_{in}$ נמוך, $r_{out}$ נמוך`, correct: true, explanation: 'כניסת זרם ⇒ שכל הזרם ייכנס (נמוך). יציאת מתח ⇒ מקור מתח טוב (נמוך).' },
  { text: R`$r_{in}$ גבוה, $r_{out}$ נמוך`, correct: false, explanation: 'זה מגבר מתח.' },
  { text: R`$r_{in}$ נמוך, $r_{out}$ גבוה`, correct: false, explanation: 'זה מגבר זרם.' },
  { text: R`$r_{in}$ גבוה, $r_{out}$ גבוה`, correct: false, explanation: 'זה טרנס-אדמיטנס.' },
]);
mc('ec-mc-miller-cap', 'freq-response', FS('סעיף 13'), R`קבל $C_{gd}=2\,pF$ מחובר בין הכניסה ליציאה של מגבר עם $A_v=-9$. מה הקיבול השקול בכניסה לפי מילר?`, [
  { text: '20 pF', correct: true, explanation: R`$C_1=C(1-A_v)=2p\cdot10$.` },
  { text: '18 pF', correct: false, explanation: R`$1-A_v=1-(-9)=10$, לא 9.` },
  { text: '16 pF', correct: false },
  { text: '2.2 pF', correct: false, explanation: R`זה בערך $C_2=C(1-1/A_v)$ — הקיבול ביציאה.` },
], { difficulty: 2 });
mc('ec-mc-degeneration', 'amp-stages', FS('סעיף 11'), R`מוסיפים $R_S$ לדרגת CS ($\lambda=0$). מה נכון?`, [
  { text: R`ההגבר קטן פי $1+g_mR_S$`, correct: true },
  { text: R`כש-$g_mR_S\gg1$, $A_v\approx-R_D/R_S$ — כמעט לא תלוי בטרנזיסטור`, correct: true },
  { text: R`$R_{in}$ יורד`, correct: false, explanation: R`הכניסה בשער ⇒ $R_{in}=\infty$ בכל מקרה.` },
  { text: 'זה משוב חיובי', correct: false, explanation: R`משוב שלילי: $v_s$ עולה ומקטין את $v_{gs}$.` },
]);
mc('ec-mc-cmrr', 'diff-amp', FS('סעיף 12'), R`$A_d=100$, $A_{cm}=0.1$. מה ה-CMRR?`, [
  { text: '60 dB', correct: true, explanation: R`$20\log_{10}(1000)=60$.` },
  { text: '30 dB', correct: false, explanation: R`זה $10\log$ — ל-CMRR מגדירים $20\log$.` },
  { text: '1000 dB', correct: false },
  { text: '40 dB', correct: false },
]);
mc('ec-mc-quant-snr', 'switched-cap', FS('סעיף 18'), R`ADC של 10 ביטים, רק רעש קוונטיזציה. ה-SNR המקסימלי בערך:`, [
  { text: '62 dB', correct: true, explanation: R`$6.02\cdot10+1.76=61.96$.` },
  { text: '60 dB', correct: false },
  { text: '20 dB', correct: false },
  { text: '102 dB', correct: false },
]);
mc('ec-mc-le-optimal', 'logical-effort', FS('סעיף 9'), R`מסלול של 3 דרגות עם מאמץ מסלול $F=64$. מה המאמץ האופטימלי לדרגה, ומה $D_F$ המינימלי?`, [
  { text: R`$\hat f=4$, $D_F=12$`, correct: true, explanation: R`$\hat f=F^{1/N}=64^{1/3}=4$, $D_F=N\hat f=12$.` },
  { text: R`$\hat f=64/3$, $D_F=64$`, correct: false },
  { text: R`$\hat f=8$, $D_F=24$`, correct: false, explanation: '8 זה שורש ריבועי — צריך שורש שלישי (3 דרגות).' },
  { text: R`$\hat f=4$, $D_F=64$`, correct: false, explanation: R`$D_F$ הוא סכום המאמצים, לא מכפלה.` },
], { difficulty: 2 });
mc('ec-mc-dynpower', 'delay-power', FS('סעיף 8'), R`מורידים את $V_{DD}$ מ-1.2V ל-0.9V במעגל שבו הצמתים מתנדנדים rail-to-rail ($\Delta V_C=V_{DD}$). פי כמה יורד ההספק הדינאמי (שאר הפרמטרים קבועים)?`, [
  { text: R`פי $\approx1.78$`, correct: true, explanation: R`$P\propto\Delta V_C\cdot V_{DD}=V_{DD}^2$: $(1.2/0.9)^2\approx1.78$.` },
  { text: R`פי $1.33$`, correct: false, explanation: R`שוכח שגם $\Delta V_C$ יורד.` },
  { text: 'לא משתנה', correct: false },
  { text: R`פי $2.37$`, correct: false },
], { difficulty: 2 });

batch2({ add, fc, mc, FS });
batch3({ add, fc, mc, FS });

fs.writeFileSync(process.argv[2], JSON.stringify({ version: 1, questions: q }, null, 2) + '\n');
console.log('wrote', q.length, 'items:', Object.entries(q.reduce((m, x) => ((m[x.type] = (m[x.type] || 0) + 1), m), {})).map((e) => e.join('=')).join(', '));
