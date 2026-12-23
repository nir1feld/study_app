// Electronic Circuits — batch 3: MOS transistor as a switch, CMOS gate construction,
// noise-margin and timing definitions.
// Sources: tutorials 1–3, HW 2 (timing definitions), lecture 10 (NMOS pass-gate limit), formula sheet 1–4.
const R = String.raw;
const W = (title, page) => ({ title: 'Wikipedia – ' + title, url: 'https://en.wikipedia.org/wiki/' + page });
const T = (n) => ({ kind: 'tutorial', label: 'תרגול ' + n });

export default function batch3({ add, fc, mc, FS }) {
  // ============================ concept cards ============================
  add({ id: 'ec-con-mos-switch', type: 'concept', topic: 'switches', source: T(1),
    title: 'טרנזיסטור MOS כמתג',
    body: R`ל-MOS ארבעה הדקים: Source, Gate, Drain, Bulk. המתחים נמדדים יחסית ל-Source.
ב-NMOS, ה-Drain הוא תמיד הצומת עם המתח הגבוה יותר — כלומר "מי המקור" נקבע לפי המתחים, לא לפי הציור.
שלושה מצבים (סעיף 2):
• $V_{GS}<V_T$: קטעון, $I_D=0$ — מתג פתוח.
• $V_{DS}\le V_{GS}-V_T$: אוהמי — מתג סגור עם התנגדות.
• $V_{DS}\ge V_{GS}-V_T$: רוויה — מקור זרם.
מגבלה: מתג NMOS טוען קבל רק עד $V_{DD}-V_T$ — כשהיציאה מתקרבת לשם, $V_{GS}$ יורד ל-$V_T$ והטרנזיסטור נכבה.
אפקט המצע (סעיף 3): כש-$V_{SB}>0$ הסף עולה, $V_T=V_{T0}+\gamma(\sqrt{|V_{SB}|+|2\Phi_F|}-\sqrt{|2\Phi_F|})$ — וזה מחמיר את הבעיה.`,
    intuition: R`ה-NMOS "נדלק" לפי המתח בין השער למקור. כשהוא מעביר 1, המקור הוא בעצם היציאה — וככל שהיא עולה, הוא נדלק פחות. לכן NMOS טוב בהעברת 0 וחלש בהעברת 1, ו-PMOS הפוך. שער תמסורת שם את שניהם במקביל, וכל אחד מכסה את החולשה של השני.`,
    example: R`$V_{DD}=5\,V$, $V_T=1\,V$ (בלי אפקט מצע): מתג NMOS עם שער ב-$5\,V$ טוען את הקבל לכל היותר ל-$4\,V$. עם אפקט מצע הסף עולה כשהיציאה עולה, אז זה נעצר עוד קודם.`,
    links: [W('Pass transistor logic', 'Pass_transistor_logic'), W('Transmission gate', 'Transmission_gate')] });

  add({ id: 'ec-con-cmos-gates', type: 'concept', topic: 'cmos-gates', source: T(3),
    title: 'בניית שער CMOS: רשת משיכה למטה ולמעלה',
    body: R`שלוש טכנולוגיות שלמדנו: עומס נגד, עומס טרנזיסטור (enhancement), ו-CMOS. בשתי הראשונות הלוגיקה ברשת NMOS ועומס יחיד למעלה — והן "יחסיות": עובדות רק אם יש יחס חוזקים נכון.
ב-CMOS יש שתי רשתות עם אותו מספר טרנזיסטורים:
• רשת NMOS (pull-down) מממשת את $\overline F$ — כשהפונקציה מתקיימת יש מסלול לאדמה.
• רשת PMOS (pull-up) מממשת את $F$.
• כל כניסה מחוברת לשני טרנזיסטורים — אחד בכל רשת.
הכלל: טור ב-NMOS ⇒ מקביל ב-PMOS, ומקביל ב-NMOS ⇒ טור ב-PMOS.
מימוש נכון: כשרשת אחת מוליכה, השנייה מנותקת — וכך אין הספק סטטי והרמות מלאות.`,
    intuition: R`NMOS בטור = AND (צריך את שניהם כדי לפרוק), NMOS במקביל = OR. ה-PMOS נדלק ב-0, ולכן הדואלי שלו בדיוק משלים את המקרים שבהם ה-NMOS כבוי.`,
    example: R`$F=\overline{A+BC}$: ב-NMOS — $A$ במקביל לטור של $B,C$. ב-PMOS — $A$ בטור עם מקביל של $B,C$. 6 טרנזיסטורים.
NAND2: שני NMOS בטור, שני PMOS במקביל.`,
    links: [W('CMOS', 'CMOS'), W('NAND gate', 'NAND_gate')] });

  add({ id: 'ec-con-noise-margins', type: 'concept', topic: 'vtc', source: T(2),
    title: 'חסינות רעש מול שולי רעש',
    body: R`$V_{IL}$ ו-$V_{IH}$: הנקודות שבהן שיפוע ה-VTC הוא $-1$. בין שתיהן ההגבר גדול מ-1 בערכו המוחלט, ושם המהפך "משפר" את הרמות.
חסינות רעש (noise robustness) — גישה מציאותית, רעש בצומת אחד בלבד:
$$NR_H=V_{OH}-V_M,\qquad NR_L=V_M-V_{OL}$$
שולי רעש (noise margin) — גישה שמרנית, רעש בכל הצמתים בכיוון הגרוע:
$$NM_H=V_{OH}-V_{IH},\qquad NM_L=V_{IL}-V_{OL},\qquad NM=\min(NM_H,NM_L)$$`,
    intuition: R`בכל מהפך צריך הגבר (בערך מוחלט) גדול מ-1 באופיין, אחרת אי אפשר להגדיל את המרחק בין 0 ל-1. מחוץ ל-$[V_{IL},V_{IH}]$ השיפוע קטן מ-1, כלומר רעש בכניסה מגיע מוקטן ליציאה.`,
    example: R`$V_{OH}=5$, $V_{OL}=0.5$, $V_{IH}=3$, $V_{IL}=1.5$, $V_M=2.2$: $NM_H=2$, $NM_L=1$, $NM=1\,V$; $NR_H=2.8$, $NR_L=1.7$.`,
    links: [W('Noise margin', 'Noise_margin')] });

  // ============================ flashcards ============================
  fc('ec-fc-drain', 'switches', T(1), 'איך יודעים איזה הדק הוא ה-Drain ב-NMOS?',
    'הצומת עם המתח הגבוה יותר הוא ה-Drain (הטרנזיסטור סימטרי). הזרם הקונבנציונלי זורם מה-Drain ל-Source.');
  fc('ec-fc-nmos-pass', 'switches', T(3), 'עד איזה מתח מתג NMOS יכול לטעון קבל?',
    R`עד $V_{DD}-V_T$ (שער ב-$V_{DD}$): ככל שהיציאה עולה $V_{GS}$ קטן, וב-$V_{out}=V_{DD}-V_T$ הטרנזיסטור נכבה. אפקט המצע מעלה את $V_T$ ומחמיר את זה. NMOS מעביר 0 מלא, PMOS מעביר 1 מלא.`);
  fc('ec-fc-body', 'switches', FS('סעיף 3'), 'אפקט המצע',
    R`$V_T=V_{T0}+\gamma\left(\sqrt{|V_{SB}|+|2\Phi_F|}-\sqrt{|2\Phi_F|}\right)$
$\gamma=\pm\frac1{C_{ox}}\sqrt{2q\varepsilon_0\varepsilon_{ox}N_x}$; ב-NMOS $\gamma>0$, ב-PMOS $\gamma<0$.
$V_{SB}$ גדל ⇒ $|V_T|$ גדל.`, 2);
  fc('ec-fc-k', 'switches', FS('סעיף 1'), R`קבוע הטרנזיסטור $k$ וקיבול השער`,
    R`$k=k_p\frac WL=\mu C_{ox}\frac WL\;[A/V^2]$
$C_{gate}=C_{ox}\cdot L\cdot W$
רוחב גדול ⇒ יותר זרם, אבל גם יותר קיבול.`);
  fc('ec-fc-sym-inv', 'cmos-gates', T(3), 'למה ה-PMOS במהפך סימטרי רחב פי 2 מה-NMOS?',
    R`ניידות האלקטרונים גדולה פי 2 מניידות החורים. PMOS ברוחב כפול מקבל אותו $k$, ועם $|V_{Tp}|=V_{Tn}$ זמני העלייה והירידה שווים.`);
  fc('ec-fc-cmos-dual', 'cmos-gates', T(3), 'כלל הדואליות ב-CMOS',
    'טור ברשת ה-NMOS ⇒ מקביל ברשת ה-PMOS, ולהפך. ה-NMOS מממש את F̄, ה-PMOS מממש את F. כל כניסה נכנסת לטרנזיסטור אחד בכל רשת.');
  fc('ec-fc-nm', 'vtc', T(2), R`$V_{IL}$, $V_{IH}$ ושולי רעש`,
    R`$V_{IL},V_{IH}$: נקודות שבהן $\frac{dV_{out}}{dV_{in}}=-1$.
$NM_H=V_{OH}-V_{IH}$, $NM_L=V_{IL}-V_{OL}$, $NM=\min(NM_H,NM_L)$.`);
  fc('ec-fc-timing-defs', 'delay-power', T(3), R`הגדרות זמנים: $t_r$, $t_f$, $t_{pHL}$, $t_{pLH}$`,
    R`$t_r$: מ-10% ל-90% מהשינוי. $t_f$: מ-90% ל-10%.
$t_{pHL}$ / $t_{pLH}$: מ-50% שינוי בכניסה ל-50% שינוי ביציאה (יציאה נפרקת / נטענת).
בקורס הכניסה תמיד מדרגה, אז $t_p$ = מהמדרגה עד 50% שינוי ביציאה.`);
  fc('ec-fc-ratioed-static', 'vtc', T(2), 'הספק סטטי במהפך עם נגד כעומס',
    R`כשהיציאה נמוכה (NMOS דולק), זורם זרם קבוע מ-$V_{DD}$ דרך הנגד לאדמה: $P=V_{DD}\cdot I=V_{DD}\frac{V_{DD}-V_{OL}}{R_L}$. כשהיציאה גבוהה — אין זרם. ב-CMOS אין הספק סטטי באף מצב.`, 2);

  // ============================ multiple choice ============================
  mc('ec-mc-pass-max', 'switches', T(3), R`מתג NMOS, השער ב-$V_{DD}=5\,V$, $V_T=1\,V$ (בלי אפקט מצע). הכניסה ב-$5\,V$ והקבל ביציאה מתחיל ב-0. לאיזה מתח הקבל יגיע?`, [
    { text: R`$4\,V$`, correct: true, explanation: R`ב-$V_{out}=V_{DD}-V_T$ מתקיים $V_{GS}=V_T$ והטרנזיסטור נכבה.` },
    { text: R`$5\,V$`, correct: false, explanation: 'זה מה ששער תמסורת (NMOS+PMOS) היה נותן.' },
    { text: R`$1\,V$`, correct: false },
    { text: R`$2.5\,V$`, correct: false },
  ]);
  mc('ec-mc-pass-zero', 'switches', T(3), 'איזה מתג מעביר גם 0 וגם 1 ברמה מלאה?', [
    { text: 'שער תמסורת: NMOS ו-PMOS במקביל', correct: true },
    { text: 'NMOS בודד', correct: false, explanation: R`מעביר 0 מלא, 1 רק עד $V_{DD}-V_T$.` },
    { text: 'PMOS בודד', correct: false, explanation: R`מעביר 1 מלא, 0 רק עד $|V_{Tp}|$.` },
    { text: 'שני NMOS בטור', correct: false },
  ]);
  mc('ec-mc-region', 'switches', FS('סעיף 2'), R`NMOS עם $V_T=1\,V$, $V_{GS}=3\,V$, $V_{DS}=1.5\,V$. באיזה מצב הוא?`, [
    { text: 'אוהמי (ליניארי)', correct: true, explanation: R`$V_{GS}-V_T=2>V_{DS}=1.5$.` },
    { text: 'רוויה', correct: false, explanation: R`לרוויה צריך $V_{DS}\ge2\,V$.` },
    { text: 'קטעון', correct: false, explanation: R`$V_{GS}>V_T$.` },
    { text: 'אי אפשר לדעת', correct: false },
  ]);
  mc('ec-mc-nand-cmos', 'cmos-gates', T(3), 'איך בנוי NAND2 ב-CMOS?', [
    { text: 'שני NMOS בטור, שני PMOS במקביל', correct: true, explanation: 'הפלט יורד ל-0 רק כששתי הכניסות 1 — טור ב-NMOS.' },
    { text: 'שני NMOS במקביל, שני PMOS בטור', correct: false, explanation: 'זה NOR2.' },
    { text: 'הכל בטור', correct: false },
    { text: 'NMOS בטור ונגד למעלה', correct: false, explanation: 'זו לוגיקה יחסית, לא CMOS.' },
  ]);
  mc('ec-mc-cmos-count', 'cmos-gates', T(3), R`כמה טרנזיסטורים צריך כדי לממש $F=\overline{A+BC}$ ב-CMOS משלים?`, [
    { text: '6', correct: true, explanation: '3 כניסות, כל אחת לשני טרנזיסטורים.' },
    { text: '3', correct: false, explanation: 'זו רק רשת אחת.' },
    { text: '4', correct: false, explanation: 'N+1 — זה לוגיקה יחסית.' },
    { text: '8', correct: false },
  ]);
  mc('ec-mc-nm', 'vtc', T(2), R`$V_{OH}=4.5$, $V_{OL}=0.3$, $V_{IH}=2.9$, $V_{IL}=1.6$. מה $NM$?`, [
    { text: R`$1.3\,V$`, correct: true, explanation: R`$NM_H=1.6$, $NM_L=1.3$, המינימום $1.3$.` },
    { text: R`$1.6\,V$`, correct: false, explanation: 'זה NM_H; לוקחים את המינימום.' },
    { text: R`$4.2\,V$`, correct: false },
    { text: R`$2.9\,V$`, correct: false },
  ]);
  mc('ec-mc-tp-def', 'delay-power', T(3), R`הכניסה למהפך היא מדרגה מ-0 ל-$V_{DD}$. איך מוגדר $t_{pHL}$ בקורס?`, [
    { text: R`הזמן מהמדרגה עד שהיציאה ירדה ב-50% מהשינוי`, correct: true },
    { text: 'הזמן שבו היציאה יורדת מ-90% ל-10%', correct: false, explanation: R`זה $t_f$.` },
    { text: 'הזמן עד שהיציאה מגיעה ל-0', correct: false },
    { text: 'הזמן שבו היציאה עולה מ-10% ל-90%', correct: false, explanation: R`זה $t_r$.` },
  ]);
  mc('ec-mc-static-power', 'vtc', T(2), 'באיזה מהפך יש הספק סטטי כשהיציאה נמוכה?', [
    { text: 'מהפך עם נגד כעומס', correct: true, explanation: 'NMOS דולק והנגד מחובר ל-VDD — זרם קבוע.' },
    { text: 'מהפך CMOS', correct: false, explanation: 'ב-CMOS ה-PMOS כבוי כשהיציאה נמוכה.' },
    { text: 'אף אחד', correct: false },
    { text: 'רק כשהיציאה גבוהה', correct: false },
  ]);
}
