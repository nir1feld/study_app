// Electronic Circuits — batch 2: all remaining topics (digital part, biasing, diff-amp,
// frequency response, feedback/stability, regenerative circuits, switched-cap, noise).
// Sources: formula sheet (דף נוסחאות) sections 5–9 and 12–18, and the text of lectures 2–4 and 6–12
// (Dyskin 2026). Links: Wikipedia articles only (stable URLs).
const R = String.raw;
const W = (title, page) => ({ title: 'Wikipedia – ' + title, url: 'https://en.wikipedia.org/wiki/' + page });

export default function batch2({ add, fc, mc, FS }) {
  const L = (n) => ({ kind: 'lecture', label: 'הרצאה ' + n });

  // ============================ concept cards ============================
  add({ id: 'ec-con-static-dynamic', type: 'concept', topic: 'vtc', source: L(2),
    title: 'מהפך, אופיין סטטי, ולוגיקה סטטית מול דינאמית',
    body: R`המהפך (NOT) הוא "הגרעין" של כל תכנון ספרתי — מי שמבין אותו מבין NAND, מסכמים ומעבדים.
האופיין הסטטי (VTC) הוא הגרף $V_{out}(V_{in})$, כשמעלים את $V_{in}$ לאט.
במהפך אידאלי: המעבר קורה ב-$V_{DD}/2$, והוא חד — כלומר ההגבר $\frac{dV_{out}}{dV_{in}}$ אינסופי במעבר ו-0 באזורים השטוחים.
לוגיקה סטטית: לכל צומת יש תמיד מסלול התנגדותי ל-$V_{DD}$ או לאדמה, ולא צריך שעון.
לוגיקה דינאמית: הערך שמור כמטען על קבל, וצריך שעון שמסונכרן עם המידע.`,
    intuition: R`למה צריך הגבר גבוה במעבר? כי הוא מה ש"מנקה" רעש: מתח כניסה קצת מלוכלך ליד 0 או ליד $V_{DD}$ נופל באזור השטוח, והיציאה חוזרת לרמה נקייה. שרשרת מהפכים משחזרת את האות בכל דרגה (רגנרציה).
שולי הרעש (סעיף 6 בדף הנוסחאות): $NR_H=V_{OH}-V_M$, $NR_L=V_M-V_{OL}$ — כמה רעש אפשר "להעמיס" על 1 או על 0 לפני שהוא נקרא לא נכון.`,
    example: R`במהפך CMOS הטרנזיסטורים מחליפים תפקידים: בכניסה נמוכה ה-NMOS בקטעון וה-PMOS מושך ל-$V_{DD}$, ולכן $V_{OH}=V_{DD}$; בכניסה גבוהה ההפך, ו-$V_{OL}=0$. בנקודת המעבר $V_M$ מתקיים $V_{in}=V_{out}$.`,
    links: [W('Inverter (logic gate)', 'Inverter_(logic_gate)'), W('CMOS', 'CMOS')] });

  add({ id: 'ec-con-delay', type: 'concept', topic: 'delay-power', source: L(4),
    title: 'השהיה: למה שער לוקח זמן, ואיך מעריכים כמה',
    body: R`כל השהיה במעגל ספרתי נקבעת ע"י קבל עומס ($C$) והתנגדות שהוא "רואה" בטעינה/פריקה.
כשהכניסה מתחלפת, השער טוען או פורק את קבל היציאה דרך טרנזיסטור דולק, ולכן היציאה נראית כמו טעינת קבל: $V_c(t)=(V_0-V_\infty)e^{-t/\tau}+V_\infty$ (סעיף 5).
הערכה מהירה (סעיף 7): $\Delta t=\frac{C\cdot\Delta V_C}{I_{avg}}$ — מחליפים את הטרנזיסטור בזרם ממוצע.
המטרה בתכנון: מהירות מקסימלית עם שטח והספק מינימליים — מאתרים את המסלול הקריטי (הארוך ביותר) ומקצרים אותו בבחירת גדלים.`,
    intuition: R`תחשבו על קבל כדלי ועל הטרנזיסטור כברז: זמן = כמות מים / קצב זרימה. טרנזיסטור רחב יותר ($W$ גדול) = ברז רחב = מהר יותר — אבל הוא גם מגדיל את הקבל שהשער הקודם צריך לטעון. זה בדיוק הטרייד-אוף שמאמץ לוגי פותר.`,
    example: R`$C=10\,fF$, $\Delta V_C=0.5\,V$ (עד חצי $V_{DD}=1\,V$), $I_{avg}=50\,\mu A$:
$\Delta t=\frac{10f\cdot0.5}{50\mu}=100\,ps$.`,
    links: [W('Propagation delay', 'Propagation_delay')] });

  add({ id: 'ec-con-power', type: 'concept', topic: 'delay-power', source: FS('סעיף 8'),
    title: 'הספק דינאמי — לאן הולכת הסוללה',
    body: R`$$P_{dyn}=\alpha\cdot f_{CLK}\cdot C\cdot\Delta V_C\cdot V_{DD}$$
$\alpha$ — מקדם הפעילות (באיזה חלק מהמחזורים הצומת באמת מתחלף), $f_{CLK}$ — תדר השעון, $C$ — הקבל שנטען, $\Delta V_C$ — נדנוד המתח, $V_{DD}$ — המתח שממנו נלקחת האנרגיה.
כשהנדנוד מלא ($\Delta V_C=V_{DD}$): $P\propto V_{DD}^2$.`,
    intuition: R`בכל פעם שצומת עולה ל-1, לוקחים מהספק מטען $C\Delta V_C$ במתח $V_{DD}$ — וזה נזרק לחום כשהצומת יורד. לכן: פחות מעברים, קבלים קטנים, ומעל הכל מתח נמוך. זו הסיבה שטלפונים מורידים מתח ותדר כשהם לא עמוסים.`,
    example: R`$\alpha=0.1$, $f=1\,GHz$, $C=1\,nF$ (סה"כ בשבב), $V_{DD}=1\,V$ בנדנוד מלא: $P=0.1\cdot10^9\cdot10^{-9}\cdot1\cdot1=0.1\,W$.`,
    links: [W('CMOS', 'CMOS')] });

  add({ id: 'ec-con-logical-effort', type: 'concept', topic: 'logical-effort', source: FS('סעיף 9'),
    title: 'מאמץ לוגי — איך בוחרים גדלים לשרשרת שערים',
    body: R`השהיית דרגה: $d=f+p=gh+p$.
• $g$ (מאמץ לוגי): כמה השער "גרוע" ממהפך בלהניע זרם לאותו קבל כניסה, $g=\frac{R_iC_i}{R_{inv}C_{inv}}$. למהפך $g=1$.
• $h$ (מאמץ חשמלי): $\frac{C_{out}}{C_{in}}$ — כמה גדול העומס ביחס לכניסה.
• $p$: השהיה פרזיטית (קבועה, לא תלויה בעומס).
במסלול: $F=GH=\prod f_i$, וההשהיה $D_F=\sum f_i$ מינימלית כשכל הדרגות עושות אותו מאמץ: $\hat f=F^{1/N}$.`,
    intuition: R`זה כמו להעביר משא כבד במדרגות של אנשים: אם אדם אחד סוחב הכל — לאט. אם כל אחד מגדיל את ה"כוח" באותו יחס — הכי מהר. לכן בשרשרת מהפכים מגדילים כל מהפך פי קבוע בערך.`,
    example: R`מסלול של 3 דרגות עם $F=64$: $\hat f=\sqrt[3]{64}=4$, $D_F=3\cdot4=12$. אם היינו מנסים 2 דרגות: $\hat f=8$, $D_F=16$ — יותר איטי.`,
    links: [W('Logical effort', 'Logical_effort')] });

  add({ id: 'ec-con-multistage', type: 'concept', topic: 'amp-stages', source: L(6),
    title: 'מגברים רב-דרגתיים, חוצצים וקסקוד',
    body: R`למה כמה דרגות? כדי להגיע להגבר הנדרש, לשמור עליו בין דרגות (התנגדויות כניסה/יציאה מתאימות), ולשפר פרמטרים.
בעיה: CS עם עומס $R_L$ נמוך מאבד את ההגבר — ההגבר נהיה בערך $-g_mR_L$.
פתרון: חוצץ מתח (CD, עוקב מקור) בין ה-CS לעומס: $R_{in}=\infty$, $R_{out}$ נמוך ($\approx1/g_m$), הגבר $\approx1$.
חוצץ זרם: CG — כל הזרם שנכנס למקור יוצא בשפך, וההתנגדות שם גבוהה.
מכל דרגה בונים שתי-פורט חד-כיווני ($A'_v$, $R_{in}$, $R_{out}$), וההגבר הכולל הוא מכפלת ההגברים כולל מחלקי המתח בין הדרגות.
קסקוד = CS ואחריו CG — אבן בניין בפני עצמה.`,
    intuition: R`כדי לא לאבד מתח בחיבור בין דרגות רוצים $R_{out}$ של הדרגה הקודמת קטן בהרבה מ-$R_{in}$ של הבאה (מחלק מתח שכמעט כולו נופל על הכניסה). החוצץ הוא "מתאם" בין דרגה שמגבירה טוב לבין עומס שקשה להניע.`,
    example: R`$A'_{v1}=-20$, $R_{out1}=10\,k\Omega$, הדרגה הבאה עם $R_{in2}=90\,k\Omega$ ו-$A'_{v2}=-5$: ההגבר הכולל $(-20)\cdot\frac{90}{90+10}\cdot(-5)=90$, לא $100$.`,
    links: [W('Cascode', 'Cascode'), W('Buffer amplifier', 'Buffer_amplifier')] });

  add({ id: 'ec-con-mirror', type: 'concept', topic: 'biasing-mirrors', source: L(6),
    title: 'ראי זרם — מעתיקים זרם אחד יציב לכל השבב',
    body: R`מקור זרם מטרנזיסטור בודד (ברוויה) תלוי ב-$V_{DD}$, בנגדים, ב-$\mu_n$, $V_T$ ובטמפרטורה. לכן מייצרים זרם ייחוס יציב אחד $I_{REF}$ ומעתיקים אותו.
המעתיק: טרנזיסטור בחיבור דיודה (שער מחובר לשפך) — הוא תמיד ברוויה או בקטעון, והזרם שעובר בו כופה את ה-$V_{GS}$ שלו.
ראי זרם: ה-$V_{GS}$ הזה מחובר גם לשער של טרנזיסטור שני. כש-$\lambda=0$ ושני הטרנזיסטורים באותו $L$:
$$I_{out}=\frac{W_1}{W_2}I_{REF}$$
התנגדות היציאה של הראי: $r_{o1}$. בגלל אפנון אורך התעלה, היחס תלוי ב-$V_{DS}$ — וראי קסקוד מגדיל מאוד את $R_{out}$ ופותר את זה, במחיר מעגל מסובך יותר.`,
    intuition: R`הדיודה "מודדת" את הזרם והופכת אותו למתח; הטרנזיסטור השני "מנגן" את אותו מתח בחזרה לזרם. אותו $V_{GS}$ ⇒ אותו זרם לכל יחידת רוחב. רוצים פי 3 זרם? טרנזיסטור פי 3 רחב.`,
    example: R`$I_{REF}=20\,\mu A$, $W_1/W_2=5$: $I_{out}=100\,\mu A$. אם $\lambda=0.05\,V^{-1}$ ו-$I_{out}=100\,\mu A$, אז $R_{out}=r_{o1}=\frac1{0.05\cdot100\mu}=200\,k\Omega$.`,
    links: [W('Current mirror', 'Current_mirror')] });

  add({ id: 'ec-con-diff', type: 'concept', topic: 'diff-amp', source: L(7),
    title: 'מגבר דיפרנציאלי — למה מגבירים הפרש',
    body: R`אות דיפרנציאלי נמדד בין שני צמתים שזזים בכיוונים הפוכים סביב מתח קבוע.
כל אות מפורק לחלק דיפרנציאלי ולחלק משותף (סעיף 12):
$$v_{in,d}=v_{in1}-v_{in2},\qquad v_{in,cm}=\frac{v_{in1}+v_{in2}}2$$
$A_d$ — הגבר להפרש (רוצים גדול), $A_{cm}$ — הגבר לחלק המשותף (רוצים קטן), $CMRR=20\log_{10}\left|\frac{A_d}{A_{cm}}\right|$.
הזוג הדיפרנציאלי: שני טרנזיסטורים שהמקורות שלהם מחוברים למקור זרם $I_0$. כש-$v_{in1}=v_{in2}$ כל צד מקבל $I_0/2$; כשההפרש גדל, הזרם "עובר" לצד אחד, ו-$v_{out1}-v_{out2}$ נע בין $R_DI_0$ ל-$-R_DI_0$.`,
    intuition: R`על שבב, קו שעון שעובר ליד קו אנלוגי "מזהם" אותו דרך קבלים פרזיטיים. אם יש שני קווים צמודים עם אותות הפוכים, הרעש נכנס לשניהם באותה צורה — וכשמחסרים, הוא נעלם. מקור הזרם $I_0$ קובע את סכום הזרמים, ולכן שינוי משותף בכניסות לא מזיז את נקודת העבודה.`,
    example: R`$v_{in1}=1.01\,V$, $v_{in2}=0.99\,V$: $v_{in,d}=20\,mV$, $v_{in,cm}=1\,V$. עם $A_d=50$ ו-$A_{cm}=0.05$: יציאה $\approx1\,V$ מההפרש ו-$50\,mV$ מהמשותף; $CMRR=60\,dB$.`,
    links: [W('Differential amplifier', 'Differential_amplifier'), W('Common-mode rejection ratio', 'Common-mode_rejection_ratio')] });

  add({ id: 'ec-con-bode', type: 'concept', topic: 'freq-response', source: L(8),
    title: 'תגובת תדר: קטבים, בודה, ומי מגביל בתדר נמוך וגבוה',
    body: R`פונקציית התמסורת: $H(s)$ = מנה של אפסים וקטבים. ציור בודה = קירוב אסימפטוטי של עוצמה (dB) ופאזה.
קוטב פשוט: מעל $\omega_p$ העוצמה יורדת ב-$20\,dB$ לעשור; בתדר הקוטב מאבדים חצי הספק ($-3\,dB$); הפאזה מסתובבת $-90^\circ$, מעשור לפני הקוטב עד עשור אחריו.
ב-CS עם קבלי צימוד ($C_1,C_2$, גדולים) וקבלים פרזיטיים ($C_{gs},C_{gd}$, קטנים):
• $\omega=0$: כל הקבלים נתק ⇒ $A_v\to0$.
• תדרי ביניים: קבלי הצימוד קצר, הפרזיטיים נתק ⇒ $A_v=A_{v,CS}$.
• תדר גבוה: הפרזיטיים קצר ⇒ $A_v\to0$.
בגלל שהם בסדרי גודל שונים, מנתחים כל קבוצה בנפרד. לתדר הגבוה: מילר (סעיף 13) ו-ZVTC: $BW=\frac1{\sum R_{th,i}C_i}$ (סעיף 14).`,
    intuition: R`קבל הוא "נתק בתדר נמוך, קצר בתדר גבוה". קבלי צימוד חוסמים DC — אז הם מגבילים מלמטה; קבלים פרזיטיים מקצרים אות מהיר לאדמה — אז הם מגבילים מלמעלה. בין שניהם: "פס האמצע" שבו כל הניתוח לאות קטן שלמדנו תקף.
dB הופך מכפלות לסכומים: הגברי הספק 12 ו-16 הם $10.8\,dB+12\,dB=22.8\,dB$ (=192).`,
    example: R`ZVTC: שני קבלים, $C_{gs}=1\,pF$ רואה $R_{th}=10\,k\Omega$, ו-$C_{gd}$ (אחרי מילר) $=5\,pF$ רואה $2\,k\Omega$: $\sum RC=10n+10n=20\,ns$ ⇒ $BW=50\,Mrad/s\approx8\,MHz$.`,
    links: [W('Bode plot', 'Bode_plot')] });

  add({ id: 'ec-con-feedback', type: 'concept', topic: 'feedback', source: L(9),
    title: 'משוב שלילי — לקנות דיוק במחיר הגבר',
    body: R`משוב דוגם את היציאה ומתקן את הכניסה: $A_f=\frac{A}{1+AB}$, ו-$AB$ הוא "הגבר החוג".
כש-$A$ גדול: $A_f\approx\frac1B$ — ההגבר תלוי רק ברשת המשוב (יחס נגדים/קבלים), לא בטרנזיסטורים.
מה מקבלים (הכל בפקטור $1+AB$):
• יציבות להשתנויות ב-$A$ (תהליך ייצור, טמפרטורה).
• ליניאריות טובה יותר.
• רוחב סרט גדול יותר: ההגבר יורד פי $1+A_0B$, רוחב הסרט עולה פי $1+A_0B$, ומכפלת הגבר×רוחב סרט (GBP) קבועה.
• $R_{in}$ ו-$R_{out}$ מתקרבים לאידאל.
ארבעה חיבורים: דגימת מתח = מקבילית ביציאה, דגימת זרם = טורית; תיקון מתח = טורי בכניסה, תיקון זרם = מקבילי.
SIPO = מגבר מתח, PISO = מגבר זרם, PIPO = טרנס-אימפדנס, SISO = טרנס-אדמיטנס.`,
    intuition: R`הרולד בלאק צייר את הרעיון על עיתון במעבורת לעבודה (1927): קח מגבר "פראי" עם הגבר עצום ולא מדויק, ותן לו לתקן את עצמו לפי יחס נגדים מדויק. מוותרים על הגבר שיש בשפע, ומקבלים דיוק.`,
    example: R`$B=0.5$: עם $A=100$ ⇒ $A_f=\frac{100}{51}=1.960$; עם $A=1000$ ⇒ $A_f=\frac{1000}{501}=1.996$. שינוי פי 10 ב-$A$ שינה את $A_f$ בפחות מ-2%.`,
    links: [W('Negative-feedback amplifier', 'Negative-feedback_amplifier'), W('Gain–bandwidth product', 'Gain%E2%80%93bandwidth_product')] });

  add({ id: 'ec-con-stability', type: 'concept', topic: 'feedback', source: L(10),
    title: 'יציבות: מתי משוב שלילי הופך למתנד',
    body: R`כל מערכת משוב עלולה להיות לא יציבה. בהנחה ש-$B$ קבוע ו-$A$ עצמו יציב, משתמשים בקריטריון בודה על הגבר החוג $AB$.
אם בתדר כלשהו הפאזה של $AB$ מגיעה ל-$-180^\circ$, המשוב "מתהפך" ומתווסף לכניסה. אם בנוסף $|AB|\ge1$ — המעגל מגביר את הרעש של עצמו ומתנדנד.
תנאי ברקהאוזן לתנודה בתדר $\omega_1$: $|AB(\omega_1)|=1$ ופאזה כוללת של $360^\circ$ סביב החוג.
מדדי יציבות (סעיף 15): $PM=\angle AB(\omega_0)\big|_{|AB|=1}-(-180^\circ)$, $GM=\frac{1}{|AB|}\big|_{\angle AB=-180^\circ}$. רוצים $PM,GM>0$ עם מרווח — בגלל השתנויות ייצור, טמפרטורה ו-layout.
חישוב $AB$ בפועל: שיטת RR — מנתקים את החוג, מזריקים $V_t$ ומודדים מה חוזר: $AB=-\frac{V_{return}}{V_t}$.`,
    intuition: R`כמו מיקרופון ליד רמקול: הצליל חוזר, מוגבר, ובתדר שבו הוא חוזר "בפאזה" ובעוצמה מספיקה — שריקה. Phase Margin אומר כמה רחוק אנחנו מהשריקה.`,
    example: R`אם בתדר שבו $|AB|=1$ הפאזה היא $-120^\circ$: $PM=-120-(-180)=60^\circ$ — יציב עם מרווח טוב. אם הפאזה שם $-170^\circ$: $PM=10^\circ$ — יציב "על הקצה".`,
    links: [W('Phase margin', 'Phase_margin'), W('Barkhausen stability criterion', 'Barkhausen_stability_criterion')] });

  add({ id: 'ec-con-bistable', type: 'concept', topic: 'regenerative', source: L(10),
    title: 'משוב חיובי וזיכרון: מהפכים מצולבים, Latch ו-SR',
    body: R`משוב חיובי = רגנרציה, הבסיס ללוגיקה עקיבה (זיכרון). המעגל הבסיסי: שני מהפכים מצולבים.
יש לו 3 נקודות עבודה: שתיים יציבות (A, B — ההגבר שם קטן מ-1) ואחת מטא-יציבה (C — הגבר גבוה, כל הפרעה קטנה מתגברת עד שמגיעים ל-A או B).
החלפת מצב: פולס טריגר שמביא את הכניסה מעבר ל-$V_M$, ברוחב קצת יותר מ-$2t_p$ (השהיית הסיבוב בחוג).
Latch שקוף כשהשעון פעיל (רגיש לרמה); Flip-flop דוגם רק בקצה השעון.
SR latch משני NOR: $S=1$ ⇒ $Q=1$ (set); $R=1$ ⇒ $Q=0$ (reset); $S=R=0$ ⇒ שומר; $S=R=1$ — אסור.`,
    intuition: R`כדור בעמק בין שתי גבעות... הפוך: כדור על גבעה בין שני עמקים. בעמקים (A, B) הוא נשאר. על פסגת הגבעה (C) כל נשיפה מגלגלת אותו לאחד הצדדים — זו המטא-יציבות.`,
    example: R`אם $t_p=20\,ps$ לכל מהפך, פולס טריגר צריך להיות קצת יותר מ-$40\,ps$. קצר מזה — המעגל עלול לחזור למצב הקודם.`,
    links: [W('Flip-flop (electronics)', 'Flip-flop_(electronics)'), W('Metastability (electronics)', 'Metastability_(electronics)')] });

  add({ id: 'ec-con-charge', type: 'concept', topic: 'switched-cap', source: L(11),
    title: 'מטען על קבלים: חלוקת מטען, clock feedthrough, ונגד מקבל ממותג',
    body: R`חוק שימור המטען (סעיף 16): במערכת סגורה $\sum_iQ_{t_1,i}=\sum_iQ_{t_2,i}$, עם $Q=CV$.
חלוקת מטען: מחברים קבל $C_1$ ב-$V_1$ לקבל $C_2$ ב-$V_2$ דרך מתג ⇒ $V=\frac{C_1V_1+C_2V_2}{C_1+C_2}$. בלוגיקה דינאמית זה יכול להוריד צומת שהיה אמור להיות 1.
Clock feedthrough: כשהשעון בשער המתג יורד, הקבל הפרזיטי שער-מקור מחלק את המטען מחדש, והיציאה "קופצת" מעט.
נגד מקבל ממותג: קבל שמועבר בין $v_1$ ל-$v_2$ בתדר $f$ מעביר בכל מחזור $C(v_1-v_2)$ ⇒ זרם ממוצע $fC(v_1-v_2)$ ⇒ $R=\frac1{fC}$.`,
    intuition: R`שני דליים מחוברים בצינור: המים מתחלקים עד שהגובה שווה, והכמות הכוללת לא משתנה — זו חלוקת מטען.
נגד מקבל ממותג: כפית שמעבירה מים מדלי לדלי — מהר יותר (תדר גבוה) או כפית גדולה (C גדול) = יותר זרם = נגד קטן. ובשבב קל לייצר יחס קבלים מדויק, וקשה לייצר נגד מדויק.`,
    example: R`מסנן מעביר-נמוכים של 100 Hz: ב-RC צריך $R=16\,M\Omega$, $C=100\,pF$. ב-SC: $f=10\,kHz$, $C_1=6.25\,pF$ ⇒ $R=\frac1{10k\cdot6.25p}=16\,M\Omega$, עם אותו $C_2=100\,pF$.`,
    links: [W('Switched capacitor', 'Switched_capacitor')] });

  add({ id: 'ec-con-sc-filters', type: 'concept', topic: 'switched-cap', source: L(12),
    title: 'מסננים בקבלים ממותגים ו-ADC',
    body: R`למה SC? פונקציית התמסורת נקבעת ע"י יחס קבלים (מדויק בשבב), תדר הפינה מכוונן ע"י תדר השעון, ואפשר קבועי זמן ארוכים בלי רכיבים ענקיים.
מפעילים שתי קבוצות מתגים $\phi_1,\phi_2$: אותו תדר, לא חופפות, ותדר המיתוג גבוה בהרבה מתדר האות.
האותות נדגמים — זו מערכת דגימה, ולכן ADC ו-DAC קרובים לנושא.
רעש קוונטיזציה (סעיף 18): $v_{qn}=\frac{V_{LSB}}{\sqrt{12}}$, ו-$SNR=6.02N+1.76\,[dB]$ — כל ביט נוסף ≈ 6 dB.`,
    intuition: R`למה $\sqrt{12}$? שגיאת העיגול מפוזרת אחיד בין $-\frac{V_{LSB}}2$ ל-$\frac{V_{LSB}}2$, והסטיית תקן של התפלגות אחידה ברוחב $\Delta$ היא $\Delta/\sqrt{12}$.`,
    example: R`ADC של 12 ביט, טווח $1\,V$: $V_{LSB}=\frac1{4096}\approx244\,\mu V$, $v_{qn}\approx70\,\mu V$, $SNR\approx74\,dB$.`,
    links: [W('Quantization (signal processing)', 'Quantization_(signal_processing)'), W('Switched capacitor', 'Switched_capacitor')] });

  add({ id: 'ec-con-noise', type: 'concept', topic: 'noise', source: FS('סעיף 17'),
    title: 'רעש: צפיפות ספקטרלית, רעש תרמי ותמסורת',
    body: R`רעש מתואר בצפיפות הספק ספקטרלית $S_x(f)$; ההספק הכולל הוא האינטגרל: $\int_0^\infty S_x(f)df=\overline{x^2}$.
רעש תרמי בנגד: $S_v=4kTR$ (מקור מתח בטור) או $S_i=\frac{4kT}R$ (מקור זרם במקביל).
בטרנזיסטור (סעיף 17): $S_v=\frac{4kT}{g_m}$, $S_i=4kTg_m$.
רעש עובר דרך מערכת לפי ריבוע ההגבר: $S_{out}(f)=S_x(f)\cdot|H(f)|^2$.
$SNR=\frac{\overline{v^2_{in,signal}}}{\overline{v^2_{in,noise}}}$.`,
    intuition: R`אלקטרונים בטמפרטורה > 0 "רועדים" באקראי, וזה יוצר מתח קטן על כל נגד — גם בלי שום מקור. רעש לבן = אותה צפיפות בכל התדרים, ולכן מסנן צר יותר = פחות רעש כולל.
למה $|H|^2$ ולא $|H|$? כי עובדים בהספק (ריבוע מתח), וריבוע של מכפלה הוא מכפלת הריבועים.`,
    example: R`נגד $1\,k\Omega$ בטמפ' החדר ($4kT\approx1.66\cdot10^{-20}$): $S_v\approx1.66\cdot10^{-17}\,V^2/Hz$. ברוחב סרט $1\,MHz$: $\overline{v^2}\approx1.66\cdot10^{-11}$ ⇒ $v_{rms}\approx4\,\mu V$.`,
    links: [W('Johnson–Nyquist noise', 'Johnson%E2%80%93Nyquist_noise')] });

  // ============================ flashcards ============================
  fc('ec-fc-static-vs-dynamic', 'vtc', L(2), 'לוגיקה סטטית מול לוגיקה דינאמית',
    'סטטית: לכל צומת מסלול התנגדותי ל-VDD או לאדמה, בלי שעון.\nדינאמית: הערך שמור כמטען על קבל, צריך שעון מסונכרן ורענון (זליגה). פחות טרנזיסטורים ומהירה יותר, אבל רגישה לרעש ולא משחזרת את עצמה.');
  fc('ec-fc-ideal-inv', 'vtc', L(2), 'מהפך אידאלי — שתי תכונות',
    R`1. המעבר ב-$V_{DD}/2$.
2. המעבר חד: ההגבר $\frac{dV_{out}}{dV_{in}}$ אינסופי במעבר ו-0 באזורים השטוחים.
ההגבר הגבוה הוא מה שמשחזר רמות לוגיות למרות רעש.`);
  fc('ec-fc-rc-step', 'delay-power', FS('סעיף 5'), 'טעינת קבל — הפתרון של משוואת RC',
    R`$V_c(t)=(V_0-V_\infty)e^{-t/\tau}+V_\infty$
$t=\tau\ln\frac{V_0-V_\infty}{V_c(t)-V_\infty}$`);
  fc('ec-fc-ratioed', 'cmos-gates', L(11), 'לוגיקה יחסית (ratioed) מול CMOS משלים',
    'יחסית: רשת NMOS שמממשת את הפונקציה + רכיב עומס יחיד למעלה. N+1 טרנזיסטורים במקום 2N, אבל הספק סטטי גבוה ו-VOL גבוה, וצריך לשמור על יחס גדלים כדי שזה יעבוד.');
  fc('ec-fc-mirror', 'biasing-mirrors', L(6), R`ראי זרם: $I_{out}$ ו-$R_{out}$`,
    R`$I_{out}=\frac{W_1}{W_2}I_{REF}$ (אותו $L$, $\lambda=0$, שניהם ברוויה).
$R_{out}=r_{o1}$. ראי קסקוד מגדיל את $R_{out}$ ומבטל את תלות היחס ב-$V_{DS}$.`);
  fc('ec-fc-diode', 'biasing-mirrors', L(6), 'טרנזיסטור בחיבור דיודה',
    R`שער מחובר לשפך ⇒ $V_{DS}=V_{GS}\ge V_{GS}-V_T$ ⇒ תמיד ברוויה (או בקטעון).
הזרם שנכפה עליו קובע את $V_{GS}$ — לכן הוא "מעגל ההעתקה" בראי זרם.
בסכמת אות קטן הוא מתנהג כמו נגד $\approx\frac1{g_m}$ (מקור הזרם $g_mv_{gs}$ מחובר על המתח שלו עצמו).`, 2);
  fc('ec-fc-current-source-limits', 'biasing-mirrors', L(6), 'למה לא מספיק טרנזיסטור בודד כמקור זרם?',
    R`הזרם תלוי ביציבות $V_{DD}$, בגדלי הנגדים, בפרמטרים פיזיקליים ($\mu_n$, $V_T$) ובטמפרטורה, וקשה לייצר כמה מקורות בלתי תלויים. הפתרון: $I_{REF}$ יציב אחד + ראי זרם.`);
  fc('ec-fc-why-ideal-cs-load', 'biasing-mirrors', L(6), 'למה רוצים מקור זרם אידאלי במקום נגד בדרגות?',
    R`• ב-CS: עומס מקור זרם מגדיל מאוד את ההגבר (מגיעים ל-$g_mr_o$).
• ב-CD: נותן חוצץ מתח אידאלי עם הגבר 1.
• ב-CG: מקור זרם במקור נחוץ להטיה נכונה.
ובמגברים דיפרנציאליים — אי אפשר בלעדיו.`);
  fc('ec-fc-diff-large', 'diff-amp', L(7), R`זוג דיפרנציאלי — התנהגות באות גדול`,
    R`$I_{D1}+I_{D2}=I_0$. כש-$v_{in1}=v_{in2}$ כל צד מקבל $I_0/2$.
כשההפרש גדל — הזרם עובר לצד אחד; $v_{out1}-v_{out2}$ נע בין $R_DI_0$ ל-$-R_DI_0$.
ההגבר מקסימלי סביב הפרש 0 וקטן ככל שההפרש גדל (לא-ליניאריות).`, 2);
  fc('ec-fc-pole', 'freq-response', L(8), 'קוטב פשוט בבודה',
    R`מעל $\omega_p$: $-20\,dB$ לעשור. בתדר הקוטב: $-3\,dB$ (חצי הספק).
פאזה: $-90^\circ$, מסתובבת מעשור לפני הקוטב עד עשור אחריו ($-45^\circ$ בקוטב).`);
  fc('ec-fc-caps-regions', 'freq-response', L(8), 'CS עם קבלי צימוד וקבלים פרזיטיים — שלושה תחומים',
    R`$\omega=0$: הכל נתק ⇒ $A_v\to0$.
ביניים: צימוד = קצר, פרזיטיים = נתק ⇒ $A_v=A_{v,CS}$.
גבוה: פרזיטיים = קצר ⇒ $A_v\to0$.
קבלי צימוד קובעים את התדר הנמוך, הפרזיטיים — את הגבוה.`);
  fc('ec-fc-fb-basic', 'feedback', L(9), 'הגבר עם משוב שלילי',
    R`$A_f=\frac{A}{1+AB}$, ו-$AB$ = הגבר החוג.
$A$ גדול ⇒ $A_f\approx\frac1B$.
רוחב סרט גדל פי $1+A_0B$ וההגבר קטן פי אותו גורם ⇒ GBP קבוע.`);
  fc('ec-fc-fb-types', 'feedback', L(9), 'ארבעת חיבורי המשוב — איזה מגבר כל אחד',
    R`SIPO (תיקון מתח, דגימת מתח): מגבר מתח, $B$ חסר יחידות.
PISO (תיקון זרם, דגימת זרם): מגבר זרם.
PIPO (תיקון זרם, דגימת מתח): טרנס-אימפדנס, $[A_f]=\Omega$.
SISO (תיקון מתח, דגימת זרם): טרנס-אדמיטנס, $[A_f]=\Omega^{-1}$.
יחידות $B$ הפוכות ליחידות $A$.`, 2);
  fc('ec-fc-barkhausen', 'feedback', L(10), 'תנאי ברקהאוזן לתנודה',
    R`בתדר $\omega_1$: $|AB(\omega_1)|=1$ ופאזה כוללת של $360^\circ$ סביב החוג (המשוב השלילי עצמו נותן $180^\circ$, ועוד $180^\circ$ מהמגבר).`);
  fc('ec-fc-rr', 'feedback', FS('סעיף 15'), 'שיטת RR לחישוב הגבר החוג',
    R`פותחים את החוג, מזריקים מקור בדיקה $V_t$ ומודדים את המתח שחוזר:
$AB=-\frac{V_{return}}{V_t}$.`);
  fc('ec-fc-bistable', 'regenerative', L(10), 'שני מהפכים מצולבים — נקודות העבודה',
    'שלוש נקודות: שתיים יציבות (ההגבר שם קטן מ-1) ואחת מטא-יציבה (הגבר גבוה — כל הפרעה מתגברת עד לנקודה יציבה). להחלפת מצב: פולס מעבר ל-VM ברוחב קצת יותר מ-2tp.');
  fc('ec-fc-latch-ff', 'regenerative', L(10), 'Latch מול Flip-flop',
    'Latch: שקוף כל עוד השעון פעיל — רגיש לרמה.\nFlip-flop: מעביר ערך רק בקצה השעון (עולה או יורד) — רגיש לקצה.');
  fc('ec-fc-sr', 'regenerative', L(10), 'SR latch משני שערי NOR',
    'S=1, R=0 ⇒ Q=1 (set)\nS=0, R=1 ⇒ Q=0 (reset)\nS=R=0 ⇒ שומר את המצב\nS=R=1 ⇒ אסור');
  fc('ec-fc-charge-share', 'switched-cap', FS('סעיף 16'), 'חלוקת מטען בין שני קבלים',
    R`$V=\frac{C_1V_1+C_2V_2}{C_1+C_2}$ — משימור מטען $\sum Q_{t_1}=\sum Q_{t_2}$.`);
  fc('ec-fc-sc-res', 'switched-cap', L(12), 'קבל ממותג כנגד',
    R`בכל מחזור עובר מטען $C(v_1-v_2)$ ⇒ $i_{avg}=fC(v_1-v_2)$ ⇒ $R_{eq}=\frac1{fC}$.
קבוע הזמן נהיה יחס קבלים: $\tau=\frac{C_2}{fC_1}$ — מכוונן ע"י תדר השעון.`, 2);
  fc('ec-fc-sc-clocks', 'switched-cap', L(12), 'דרישות משעוני המתגים במעגל SC',
    R`1. $\phi_1$ ו-$\phi_2$ באותו תדר.
2. לא חופפים.
3. תדר המיתוג גבוה בהרבה מתדר האות.`);
  fc('ec-fc-noise-transfer', 'noise', FS('סעיף 17'), 'איך רעש עובר דרך מערכת',
    R`$S_{out}(f)=S_x(f)\cdot|H(f)|^2$, וההספק הכולל: $\overline{x^2}=\int_0^\infty S_x(f)\,df$.`);

  // ============================ multiple choice ============================
  mc('ec-mc-fb-sensitivity', 'feedback', L(9), R`מגבר עם $B=0.5$. ההגבר הפתוח $A$ עולה מ-100 ל-1000. מה קורה ל-$A_f$?`, [
    { text: R`עולה מ-$1.960$ ל-$1.996$ בערך`, correct: true, explanation: R`$\frac{100}{51}=1.960$, $\frac{1000}{501}=1.996$ — כמעט $1/B=2$.` },
    { text: 'עולה פי 10', correct: false, explanation: R`זה בלי משוב. עם משוב $A_f\approx1/B$.` },
    { text: R`נשאר בדיוק $2$`, correct: false, explanation: R`$1/B$ הוא רק הגבול כש-$A\to\infty$.` },
    { text: 'יורד', correct: false },
  ]);
  mc('ec-mc-gbp', 'feedback', L(9), R`למגבר הגבר DC של $10^4$ ורוחב סרט של $1\,kHz$ (קוטב יחיד). סוגרים אותו במשוב כך ש-$A_f=10$. מה רוחב הסרט בערך?`, [
    { text: R`$1\,MHz$`, correct: true, explanation: R`GBP $=10^4\cdot1k=10\,MHz$ קבוע ⇒ $10M/10=1\,MHz$.` },
    { text: R`$1\,kHz$`, correct: false, explanation: 'משוב מגדיל את רוחב הסרט באותו פקטור שבו הוא מקטין את ההגבר.' },
    { text: R`$10\,MHz$`, correct: false, explanation: 'זה תדר הגבר-אחדות, לא רוחב הסרט כשההגבר 10.' },
    { text: R`$100\,Hz$`, correct: false },
  ], { difficulty: 2 });
  mc('ec-mc-sipo-r', 'feedback', L(9), R`משוב SIPO (תיקון מתח בטור בכניסה, דגימת מתח במקביל ביציאה). מה קורה להתנגדויות?`, [
    { text: R`$R_{in}$ עולה, $R_{out}$ יורד`, correct: true, explanation: 'בדיוק מה שרוצים ממגבר מתח — חיבור טורי מגדיל, מקבילי מקטין.' },
    { text: R`$R_{in}$ יורד, $R_{out}$ עולה`, correct: false, explanation: 'זה PISO (מגבר זרם).' },
    { text: 'שתיהן עולות', correct: false, explanation: 'זה SISO.' },
    { text: 'לא משתנות', correct: false },
  ]);
  mc('ec-mc-pm', 'feedback', FS('סעיף 15'), R`בתדר שבו $|AB|=1$ הפאזה של $AB$ היא $-135^\circ$. מה ה-Phase Margin?`, [
    { text: R`$45^\circ$`, correct: true, explanation: R`$-135-(-180)=45^\circ$.` },
    { text: R`$135^\circ$`, correct: false },
    { text: R`$-45^\circ$`, correct: false, explanation: 'הסימן הפוך — מחסירים -180.' },
    { text: R`$315^\circ$`, correct: false },
  ]);
  mc('ec-mc-pos-fb', 'feedback', L(10), R`משוב חיובי עם $AB=0.9$ (המשוב מתווסף לכניסה). מה ההגבר הכולל?`, [
    { text: R`$10A$`, correct: true, explanation: R`$A_f=\frac{A}{1-AB}=\frac{A}{0.1}$.` },
    { text: R`$\frac{A}{1.9}$`, correct: false, explanation: 'זו נוסחת המשוב השלילי.' },
    { text: 'אינסוף — תנודה', correct: false, explanation: R`לתנודה צריך $AB\ge1$; ב-0.9 הסכום עוד דועך.` },
    { text: R`$0.9A$`, correct: false },
  ], { difficulty: 2 });
  mc('ec-mc-mirror', 'biasing-mirrors', L(6), R`ראי זרם: $I_{REF}=10\,\mu A$ בטרנזיסטור הדיודה ברוחב $W$; טרנזיסטור היציאה ברוחב $4W$, אותו $L$, $\lambda=0$. מה $I_{out}$?`, [
    { text: R`$40\,\mu A$`, correct: true, explanation: R`אותו $V_{GS}$, הזרם פרופורציוני ל-$W/L$.` },
    { text: R`$10\,\mu A$`, correct: false },
    { text: R`$2.5\,\mu A$`, correct: false, explanation: 'היחס הפוך.' },
    { text: R`$20\,\mu A$`, correct: false, explanation: R`הזרם ליניארי ב-$W$, לא בשורש.` },
  ]);
  mc('ec-mc-mirror-lambda', 'biasing-mirrors', L(6), R`בראי זרם עם $\lambda\neq0$, למה $I_{out}$ לא בדיוק $\frac{W_1}{W_2}I_{REF}$?`, [
    { text: R`כי $V_{DS}$ של טרנזיסטור היציאה שונה מזה של הדיודה, והזרם תלוי ב-$(1+\lambda V_{DS})$`, correct: true, explanation: 'ראי קסקוד מקבע את V_DS ופותר את זה.' },
    { text: R`כי ה-$V_{GS}$ שונה`, correct: false, explanation: 'השערים מחוברים — אותו V_GS.' },
    { text: 'כי טרנזיסטור היציאה באזור האוהמי', correct: false, explanation: 'זה כבר יציאה מהתנאי של מקור זרם בכלל.' },
    { text: 'כי הדיודה בקטעון', correct: false },
  ], { difficulty: 2 });
  mc('ec-mc-buffer-loss', 'amp-stages', L(6), R`דרגה 1: $A'_{v1}=-10$, $R_{out1}=20\,k\Omega$. דרגה 2: $R_{in2}=20\,k\Omega$, $A'_{v2}=-10$. מה ההגבר הכולל?`, [
    { text: '50', correct: true, explanation: R`$(-10)\cdot\frac{20}{20+20}\cdot(-10)=50$ — חצי מהמתח הולך לאיבוד במחלק.` },
    { text: '100', correct: false, explanation: 'שוכח את מחלק המתח בין הדרגות.' },
    { text: '-100', correct: false },
    { text: '20', correct: false },
  ]);
  mc('ec-mc-cascode', 'amp-stages', L(6), 'מה המבנה של דרגת קסקוד?', [
    { text: 'CS ואחריו CG', correct: true },
    { text: 'CD ואחריו CS', correct: false },
    { text: 'שני CS בטור', correct: false },
    { text: 'CG ואחריו CD', correct: false },
  ]);
  mc('ec-mc-diff-decomp', 'diff-amp', FS('סעיף 12'), R`$v_{in1}=1.2\,V$, $v_{in2}=0.8\,V$. מה $v_{in,d}$ ו-$v_{in,cm}$?`, [
    { text: R`$v_{in,d}=0.4\,V$, $v_{in,cm}=1\,V$`, correct: true },
    { text: R`$v_{in,d}=0.2\,V$, $v_{in,cm}=1\,V$`, correct: false, explanation: R`$v_{in,d}$ הוא ההפרש המלא, לא חציו.` },
    { text: R`$v_{in,d}=0.4\,V$, $v_{in,cm}=2\,V$`, correct: false, explanation: 'cm הוא הממוצע, לא הסכום.' },
    { text: R`$v_{in,d}=2\,V$, $v_{in,cm}=0.4\,V$`, correct: false },
  ]);
  mc('ec-mc-diff-why', 'diff-amp', L(7), 'קו שעון עובר ליד שני קווים של אות דיפרנציאלי ומצמד אליהם אותה הפרעה. מה קורה ליציאה הדיפרנציאלית?', [
    { text: 'ההפרעה מתבטלת, כי היא אות משותף (common mode)', correct: true },
    { text: 'ההפרעה מוכפלת', correct: false },
    { text: 'ההפרעה עוברת בהגבר הדיפרנציאלי', correct: false, explanation: 'היא זהה בשני הקווים, אז אין לה חלק דיפרנציאלי.' },
    { text: 'תלוי בתדר השעון בלבד', correct: false },
  ]);
  mc('ec-mc-pole-db', 'freq-response', L(8), R`מגבר עם קוטב יחיד ב-$1\,MHz$ והגבר DC של $40\,dB$. מה ההגבר ב-$100\,MHz$ (אסימפטוטית)?`, [
    { text: R`$0\,dB$`, correct: true, explanation: R`שני עשורים מעל הקוטב: $40-2\cdot20=0\,dB$.` },
    { text: R`$20\,dB$`, correct: false, explanation: 'זה עשור אחד בלבד.' },
    { text: R`$37\,dB$`, correct: false, explanation: '-3dB זה רק בתדר הקוטב עצמו.' },
    { text: R`$-40\,dB$`, correct: false },
  ]);
  mc('ec-mc-coupling', 'freq-response', L(8), 'במגבר CS עם קבלי צימוד גדולים וקבלים פרזיטיים קטנים — מי קובע את תדר הקיטעון הנמוך?', [
    { text: 'קבלי הצימוד', correct: true, explanation: 'בתדר נמוך הם כבר לא קצר. הפרזיטיים עדיין נתק.' },
    { text: R`הקבלים הפרזיטיים $C_{gs}, C_{gd}$`, correct: false, explanation: 'הם קובעים את התדר הגבוה.' },
    { text: R`$r_o$`, correct: false },
    { text: 'אין תדר קיטעון נמוך', correct: false },
  ]);
  mc('ec-mc-zvtc', 'freq-response', FS('סעיף 14'), R`ZVTC: $C_1=2\,pF$ רואה $R_{th}=5\,k\Omega$, $C_2=1\,pF$ רואה $10\,k\Omega$. מה $BW$ (ב-rad/s)?`, [
    { text: R`$50\,Mrad/s$`, correct: true, explanation: R`$\sum RC=10n+10n=20\,ns$, $BW=1/20n$.` },
    { text: R`$100\,Mrad/s$`, correct: false, explanation: 'לוקח רק קבוע זמן אחד.' },
    { text: R`$200\,Mrad/s$`, correct: false },
    { text: R`$25\,Mrad/s$`, correct: false },
  ]);
  mc('ec-mc-sr-forbidden', 'regenerative', L(10), 'ב-SR latch משני NOR, איזה מצב כניסות אסור?', [
    { text: 'S=1, R=1', correct: true },
    { text: 'S=0, R=0', correct: false, explanation: 'זה מצב השמירה (זיכרון).' },
    { text: 'S=1, R=0', correct: false, explanation: 'זה set.' },
    { text: 'S=0, R=1', correct: false, explanation: 'זה reset.' },
  ]);
  mc('ec-mc-metastable', 'regenerative', L(10), 'למה הנקודה האמצעית (C) של שני מהפכים מצולבים לא יציבה?', [
    { text: 'כי ההגבר שם גדול מ-1 — כל הפרעה מתגברת סביב החוג', correct: true },
    { text: 'כי ההגבר שם קטן מ-1', correct: false, explanation: 'זה מה שהופך את A ו-B ליציבות.' },
    { text: 'כי שני הטרנזיסטורים בקטעון', correct: false },
    { text: 'כי אין שם זרם', correct: false },
  ]);
  mc('ec-mc-charge-share', 'switched-cap', FS('סעיף 16'), R`$C_1=1\,pF$ טעון ל-$1\,V$, $C_2=3\,pF$ פרוק ($0\,V$). מחברים ביניהם במתג. מה המתח הסופי?`, [
    { text: R`$0.25\,V$`, correct: true, explanation: R`$\frac{1p\cdot1+3p\cdot0}{4p}=0.25\,V$.` },
    { text: R`$0.5\,V$`, correct: false, explanation: 'זה ממוצע פשוט — נכון רק לקבלים שווים.' },
    { text: R`$0.75\,V$`, correct: false, explanation: 'היחס הפוך.' },
    { text: R`$1\,V$`, correct: false },
  ]);
  mc('ec-mc-sc-res', 'switched-cap', L(12), R`קבל של $1\,pF$ ממותג בתדר $1\,MHz$. מה ההתנגדות השקולה?`, [
    { text: R`$1\,M\Omega$`, correct: true, explanation: R`$R=\frac1{fC}=\frac1{10^6\cdot10^{-12}}$.` },
    { text: R`$1\,k\Omega$`, correct: false },
    { text: R`$1\,\mu\Omega$`, correct: false, explanation: 'זה fC, לא ההופכי.' },
    { text: R`$159\,k\Omega$`, correct: false, explanation: 'אין פה 2π.' },
  ]);
  mc('ec-mc-sc-why', 'switched-cap', L(12), 'מה היתרון המרכזי של מסנן בקבלים ממותגים על פני RC בשבב?', [
    { text: 'התמסורת נקבעת ע"י יחס קבלים ותדר שעון — מדויקים בשבב, ובלי נגדים ענקיים', correct: true },
    { text: 'הוא רציף בזמן ואין בו דגימה', correct: false, explanation: 'להפך — האותות נדגמים.' },
    { text: 'הוא לא צריך שעון', correct: false },
    { text: 'הוא לא רועש בכלל', correct: false },
  ]);
  mc('ec-mc-noise-bw', 'noise', FS('סעיף 17'), R`רעש לבן עובר דרך מסנן אידאלי. מצמצמים את רוחב הסרט פי 4. מה קורה ל-$v_{rms}$ של הרעש?`, [
    { text: 'קטן פי 2', correct: true, explanation: R`ההספק ($\overline{v^2}$) קטן פי 4, וה-rms הוא השורש.` },
    { text: 'קטן פי 4', correct: false, explanation: 'זה ההספק, לא ה-rms.' },
    { text: 'לא משתנה', correct: false },
    { text: 'קטן פי 16', correct: false },
  ], { difficulty: 2 });
  mc('ec-mc-noise-gain', 'noise', FS('סעיף 17'), R`מגבר עם $|H|=10$ בכל הפס. בכניסה רעש עם $S_v=10^{-16}\,V^2/Hz$. מה $S_{out}$?`, [
    { text: R`$10^{-14}\,V^2/Hz$`, correct: true, explanation: R`$S_{out}=S_x|H|^2=10^{-16}\cdot100$.` },
    { text: R`$10^{-15}\,V^2/Hz$`, correct: false, explanation: R`צריך $|H|^2$, לא $|H|$.` },
    { text: R`$10^{-16}\,V^2/Hz$`, correct: false },
    { text: R`$10^{-12}\,V^2/Hz$`, correct: false },
  ]);
  mc('ec-mc-cmos-voh', 'vtc', L(3), R`במהפך CMOS סטטי, מה $V_{OH}$ ו-$V_{OL}$?`, [
    { text: R`$V_{OH}=V_{DD}$, $V_{OL}=0$`, correct: true, explanation: 'בכל מצב יציב אחד הטרנזיסטורים כבוי, אין זרם ואין מפל מתח על הדולק.' },
    { text: R`$V_{OH}=V_{DD}-V_T$, $V_{OL}=0$`, correct: false, explanation: 'זה מאפיין מתג NMOS שמעביר 1, לא מהפך CMOS.' },
    { text: R`$V_{OH}=V_{DD}$, $V_{OL}>0$ שתלוי ביחס הגדלים`, correct: false, explanation: 'זה מהפך יחסי (עומס נגד / NMOS).' },
    { text: R`$V_{OH}=V_{DD}/2$`, correct: false },
  ]);
  mc('ec-mc-delay-calc', 'delay-power', FS('סעיף 7'), R`קבל $20\,fF$ נפרק מ-$1\,V$ ל-$0.5\,V$ בזרם ממוצע של $100\,\mu A$. כמה זמן זה לוקח בערך?`, [
    { text: R`$100\,ps$`, correct: true, explanation: R`$\Delta t=\frac{20f\cdot0.5}{100\mu}=10^{-10}\,s$.` },
    { text: R`$200\,ps$`, correct: false, explanation: R`$\Delta V_C$ הוא $0.5\,V$, לא $1\,V$.` },
    { text: R`$10\,ps$`, correct: false },
    { text: R`$1\,ns$`, correct: false },
  ]);
  mc('ec-mc-le-h', 'logical-effort', FS('סעיף 9'), R`שער עם $g=4/3$ מניע עומס של $12\,C$, וקבל הכניסה שלו $4\,C$. מה מאמץ הדרגה $f$?`, [
    { text: '4', correct: true, explanation: R`$h=12/4=3$, $f=gh=\frac43\cdot3=4$.` },
    { text: '3', correct: false, explanation: 'זה רק h.' },
    { text: R`$\frac{13}3$`, correct: false, explanation: 'f = g·h, לא g+h.' },
    { text: '16', correct: false },
  ]);
}
