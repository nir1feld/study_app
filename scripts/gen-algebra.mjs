// Generates courses/modern-algebra/questions.json.
// Sources: the course lecture notes 1–12 (חורף תשפ״ז, Moodle) and the course info sheet (syllabus).
// The notes' Hebrew text does not survive text extraction, so claims are taken from the formulas
// and worked examples in the notes (U10, Z30, S3 cosets, (124)(435), Z2[x]/(x²+x+1), …).
// Usage: node scripts/gen-algebra.mjs courses/modern-algebra/questions.json
import fs from 'node:fs';
const R = String.raw;
const C = 'modern-algebra';
const L = (n) => ({ kind: 'lecture', label: 'הרצאה ' + n });
const W = (title, page) => ({ title: 'Wikipedia – ' + title, url: 'https://en.wikipedia.org/wiki/' + page });

const q = [];
const add = (o) => q.push({ course: C, difficulty: 1, ...o });
const fc = (id, topic, source, front, back, difficulty = 1) => add({ id, type: 'flashcard', topic, source, front, back, difficulty });
const mc = (id, topic, source, prompt, choices, opts = {}) => add({ id, type: 'multiple-choice', topic, source, prompt, choices, multiSelect: choices.filter((c) => c.correct).length > 1, ...opts });

// ============================ concept cards ============================
add({ id: 'ma-con-division', type: 'concept', topic: 'number-theory', source: L(1),
  title: 'חילוק עם שארית, ממג״ב ואוקלידס',
  body: R`חילוק עם שארית: לכל $a,b\in\mathbb Z$ עם $b>0$ יש $q,r$ יחידים עם $a=qb+r$ ו-$0\le r<b$.
$\gcd(a,b)$ — המחלק המשותף הגדול; כל מחלק משותף מחלק אותו.
בזו: יש $m,n\in\mathbb Z$ עם $\gcd(a,b)=ma+nb$ — בהוכחה זה האיבר החיובי הקטן ביותר בקבוצה $\{ma+nb\}$.
אוקלידס: $\gcd(a,b)=\gcd(b,r)$ — מחלקים שוב ושוב, והשארית האחרונה שאינה 0 היא ה-gcd.
המשפט היסודי של האריתמטיקה: כל מספר $>1$ מתפרק למכפלת ראשוניים באופן יחיד (עד סדר).`,
  intuition: R`למה $\gcd(a,b)=\gcd(b,r)$? כי $r=a-qb$: כל מי שמחלק את $a$ ואת $b$ מחלק את $r$, ולהפך. האלגוריתם מקטין את המספרים בלי לשנות את התשובה.`,
  example: R`$29=4\cdot7+1$; וגם $-29=-5\cdot7+6$ (השארית חייבת להיות אי-שלילית!).
$\gcd(12,18)=6=(-1)\cdot12+1\cdot18$. (במעבדת החבורות → אוקלידס, אפשר לראות כל שלב.)`,
  links: [W('Euclidean algorithm', 'Euclidean_algorithm'), W("Bézout's identity", "B%C3%A9zout%27s_identity")] });

add({ id: 'ma-con-group', type: 'concept', topic: 'groups', source: L(2),
  title: 'מה זו חבורה',
  body: R`קבוצה $G$ עם פעולה $*$ היא חבורה אם:
1. סגירות: $a*b\in G$.
2. קיבוציות: $a*(b*c)=(a*b)*c$.
3. יש איבר יחידה $e$: $a*e=e*a=a$.
4. לכל $a$ יש הפכי $a^{-1}$: $a*a^{-1}=a^{-1}*a=e$.
אם גם $a*b=b*a$ לכל $a,b$ — החבורה אבלית (קומוטטיבית). $|G|$ = סדר החבורה (מספר האיברים).
תת חבורה $H\le G$: לא ריקה, וסגורה ל-$ab^{-1}$ (קריטריון מקוצר).`,
  intuition: R`חבורה = "דברים שאפשר לעשות ולבטל": סיבובים, ערבובים, הזזות. ארבע האקסיומות הן בדיוק מה שצריך כדי לפתור $a*x=b$ ביחידות: $x=a^{-1}*b$.`,
  example: R`חבורות: $(\mathbb Z,+)$, $(\mathbb Z_n,+)$, $U_n=\{a\in\mathbb Z_n:(a,n)=1\}$ עם כפל ($U_{10}=\{1,3,7,9\}$), $GL_n(\mathbb R)$, $S_n$.
לא חבורה: $(\mathbb Z,\cdot)$ — ל-2 אין הפכי. $(\mathbb Z_6\setminus\{0\},\cdot)$ — לא סגורה ($2\cdot3=0$).`,
  links: [W('Group (mathematics)', 'Group_(mathematics)')] });

add({ id: 'ma-con-order', type: 'concept', topic: 'order-cyclic', source: L(3),
  title: 'סדר של איבר וחבורות ציקליות',
  body: R`$o(a)$ = המספר הטבעי הקטן ביותר עם $a^{o(a)}=e$ (או $\infty$).
תכונות:
• $o(g^{-1})=o(g)$.
• $g^k=e \iff o(g)\mid k$.
• אם $o(g)=n$ אז $o(g^k)=\frac{n}{(k,n)}$.
• בחבורה סופית $o(g)\le|G|$.
• אם $ab=ba$ אז $o(ab)\mid o(a)o(b)$, ואם בנוסף $(o(a),o(b))=1$ אז $o(ab)=o(a)o(b)$.
חבורה ציקלית: $G=\langle g\rangle$ — כל איבר הוא חזקה של $g$. למשל $\mathbb Z_n=\langle1\rangle$.`,
  intuition: R`$o(a)$ = כמה פעמים צריך "ללחוץ על הכפתור" $a$ עד שחוזרים להתחלה. ב-$\mathbb Z_{12}$ זה כמו שעון: מ-0, בקפיצות של 8, חוזרים אחרי 3 קפיצות ($8\cdot3=24\equiv0$), כי $\frac{12}{(8,12)}=3$.`,
  example: R`ב-$U_{10}$: $3^2=9$, $3^3=7$, $3^4=1$ ⇒ $o(3)=4$; $o(9)=2$.
ב-$\mathbb Z_6$: $o(2)=3$, $o(1)=o(5)=6$.
ב-$\mathbb Z_{30}$: $o(18)=\frac{30}{(18,30)}=\frac{30}6=5$.
ב-$GL_2(\mathbb R)$ יש $A,B$ עם $o(A)=3$, $o(B)=4$ ו-$o(AB)=\infty$ — בלי חילופיות אין שליטה על $o(ab)$.`,
  links: [W('Order (group theory)', 'Order_(group_theory)'), W('Cyclic group', 'Cyclic_group')] });

add({ id: 'ma-con-lagrange', type: 'concept', topic: 'lagrange', source: L(5),
  title: 'קוסטים ומשפט לגרנז׳',
  body: R`קוסט שמאלי: $gH=\{gh:h\in H\}$; ימני: $Hg$. כל הקוסטים באותו גודל $|H|$, ושני קוסטים שווים או זרים — הם מחלקים את $G$.
האינדקס $[G:H]$ = מספר הקוסטים.
משפט לגרנז׳: $G$ סופית, $H\le G$ ⇒ $|H|\mid|G|$, ו-$[G:H]=\frac{|G|}{|H|}$.
מסקנות: $o(a)\mid|G|$, ולכן $a^{|G|}=e$.
אוילר: $(a,n)=1$ ⇒ $a^{\varphi(n)}\equiv1\pmod n$ (לגרנז׳ על $U_n$). פרמה הקטן: $p\nmid a$ ⇒ $a^{p-1}\equiv1\pmod p$.`,
  intuition: R`הקוסטים הם "עותקים מוזזים" של $H$ שמרצפים את $G$ בלי חפיפות — כמו לחתוך עוגה לפרוסות שוות. אם כל פרוסה בגודל $|H|$, אז $|H|$ חייב לחלק את הגודל הכולל.`,
  example: R`$G=U_{10}$, $H=\{1,9\}$: $1H=9H=\{1,9\}$, $3H=7H=\{3,7\}$, $[G:H]=2$.
$G=\mathbb Z$, $H=5\mathbb Z$: הקוסטים $H,1+H,\dots,4+H$, $[\mathbb Z:5\mathbb Z]=5$.
ב-$S_3$ עם $H=\{Id,(2\,3)\}$: $(1\,2)H=\{(1\,2),(1\,2\,3)\}$ אבל $H(1\,2)=\{(1\,2),(1\,3\,2)\}$ — קוסט שמאלי ≠ ימני.`,
  links: [W("Lagrange's theorem (group theory)", "Lagrange%27s_theorem_(group_theory)"), W("Euler's theorem", "Euler%27s_theorem")] });

add({ id: 'ma-con-perm', type: 'concept', topic: 'permutations', source: L(4),
  title: 'תמורות: מעגלים, סדר וזוגיות',
  body: R`$S_n$ = כל הפונקציות החח״ע ועל מ-$\{1,\dots,n\}$ לעצמה, עם הרכבה. $|S_n|=n!$.
כפל: $\sigma\tau$ = קודם $\tau$ ואז $\sigma$ (מימין לשמאל).
כל תמורה היא מכפלה יחידה (עד סדר) של מעגלים זרים, ומעגלים זרים מתחלפים.
הפכי של מעגל: $(i_1\,\dots\,i_k)^{-1}=(i_k\,\dots\,i_1)$.
סדר: $o(\sigma)=\operatorname{lcm}(k_1,\dots,k_m)$ — אורכי המעגלים הזרים.
זוגיות: מעגל באורך $k$ הוא מכפלה של $k-1$ חילופים. $A_n$ (התמורות הזוגיות) היא תת חבורה נורמלית מאינדקס 2.`,
  intuition: R`מעגל = "הסבב" שבו כל אחד עובר לכיסא של הבא. תמורה עם מעגלים באורכים 2 ו-3 חוזרת להתחלה רק כששני הסבבים חוזרים יחד — אחרי $\operatorname{lcm}(2,3)=6$ צעדים.`,
  example: R`$(1\,2\,4)(4\,3\,5)=(1\,2\,4\,3\,5)$, אבל $(4\,3\,5)(1\,2\,4)=(1\,2\,3\,5\,4)$ — לא מתחלפים.
$o\big((1\,6)(2\,4)(3\,7\,8\,9)\big)=\operatorname{lcm}(2,2,4)=4$; $o\big((1\,6)(2\,4\,5)(3\,7\,8\,9)\big)=12$.
(נסו במעבדת החבורות → תמורות.)`,
  links: [W('Permutation group', 'Permutation_group'), W('Parity of a permutation', 'Parity_of_a_permutation')] });

add({ id: 'ma-con-normal', type: 'concept', topic: 'normal-quotient', source: L(6),
  title: 'תת חבורה נורמלית וחבורת מנה',
  body: R`$N\trianglelefteq G$ אם $gng^{-1}\in N$ לכל $g\in G$, $n\in N$.
תנאים שקולים: $gNg^{-1}\subseteq N$ לכל $g$ ⇔ $gNg^{-1}=N$ ⇔ $gN=Ng$ (קוסט שמאלי = ימני).
כל תת חבורה מאינדקס 2 נורמלית. בחבורה אבלית כל תת חבורה נורמלית.
חבורת מנה: אם $N\trianglelefteq G$, הקוסטים עם הפעולה $(aN)(bN)=abN$ הם חבורה $G/N$, $|G/N|=[G:N]$.`,
  intuition: R`למה צריך נורמליות? כדי שהכפל של קוסטים יהיה מוגדר היטב — שהתוצאה לא תלויה באיזה נציג בחרנו. $G/N$ = "להסתכל על $G$ כשמתעלמים מההבדלים שבתוך $N$" — כמו לראות רק את השארית מודולו $n$.`,
  example: R`$SL_n(\mathbb R)\trianglelefteq GL_n(\mathbb R)$: $\det(ABA^{-1})=\det B=1$.
$A_n\trianglelefteq S_n$ (אינדקס 2). $n\mathbb Z\trianglelefteq\mathbb Z$ ו-$\mathbb Z/5\mathbb Z\cong\mathbb Z_5$: $(2+H)+(4+H)=1+H$.
$\{Id,(2\,3)\}$ לא נורמלית ב-$S_3$ (ראו קוסטים בכרטיס לגרנז׳).`,
  links: [W('Normal subgroup', 'Normal_subgroup'), W('Quotient group', 'Quotient_group')] });

add({ id: 'ma-con-hom', type: 'concept', topic: 'homomorphisms', source: L(7),
  title: 'הומומורפיזם ומשפט האיזומורפיזם',
  body: R`$\varphi:G_1\to G_2$ הומומורפיזם אם $\varphi(xy)=\varphi(x)\varphi(y)$.
תכונות: $\varphi(e_1)=e_2$, $\varphi(a^{-1})=\varphi(a)^{-1}$, $\varphi(a^n)=\varphi(a)^n$, $o(\varphi(a))\mid o(a)$.
$\operatorname{Ker}\varphi=\{x:\varphi(x)=e_2\}$ — תת חבורה נורמלית. $\operatorname{Im}\varphi$ — תת חבורה.
$\varphi$ חח״ע ⇔ $\operatorname{Ker}\varphi=\{e_1\}$.
משפט האיזומורפיזם: $G_1/\operatorname{Ker}\varphi\cong\operatorname{Im}\varphi$.
משפט השאריות הסיני: $(m,n)=1$ ⇒ $\mathbb Z_{mn}\cong\mathbb Z_m\times\mathbb Z_n$.`,
  intuition: R`הומומורפיזם "מעתיק את טבלת הכפל" — אולי תוך כדי שהוא מדביק כמה איברים יחד. הגרעין הוא בדיוק מה שהודבק ל-$e$, ומשפט האיזומורפיזם אומר: אם "מחלקים" בגרעין, מקבלים בדיוק את התמונה.`,
  example: R`$\varphi:\mathbb Z\to\mathbb Z_n$, $\varphi(m)=m\bmod n$: $\operatorname{Ker}=n\mathbb Z$, $\operatorname{Im}=\mathbb Z_n$ ⇒ $\mathbb Z/n\mathbb Z\cong\mathbb Z_n$.
$\varphi(m)=7m$ על $\mathbb Z$: $\operatorname{Ker}=\{0\}$, $\operatorname{Im}=7\mathbb Z$.
$\operatorname{sgn}:S_n\to\{\pm1\}$: $\operatorname{Ker}=A_n$ ⇒ $S_n/A_n\cong\{\pm1\}$.`,
  links: [W('Group homomorphism', 'Group_homomorphism'), W('Isomorphism theorems', 'Isomorphism_theorems')] });

add({ id: 'ma-con-rings', type: 'concept', topic: 'rings', source: L(8),
  title: 'חוגים, מחלקי אפס, תחומי שלמות ושדות',
  body: R`חוג $(R,+,\cdot)$: חבורה אבלית בחיבור, כפל סגור וקיבוצי, ופילוג משני הצדדים.
מחלק אפס: $a\ne0$ שיש לו $b\ne0$ עם $ab=0$. תחום שלמות: חוג קומוטטיבי עם 1 בלי מחלקי אפס.
איבר הפיך: יש $b$ עם $ab=ba=1$. שדה: חוג קומוטטיבי עם $1\ne0$ שבו כל $a\ne0$ הפיך.
ב-$\mathbb Z_n$: $a$ הפיך ⇔ $(a,n)=1$; אחרת $a$ מחלק אפס (או 0). לכן $\mathbb Z_n$ שדה ⇔ $n$ ראשוני.
תחום שלמות סופי הוא שדה. איבר הפיך אינו מחלק אפס.`,
  intuition: R`מחלקי אפס הורסים את "צמצום": ב-$\mathbb Z_6$, $2\cdot3=0=2\cdot0$ אבל $3\ne0$. בתחום שלמות מותר לצמצם, ובשדה גם מותר לחלק.`,
  example: R`$\mathbb Z_6$: $2\cdot3\equiv0$ — מחלקי אפס. $\mathbb Z$: תחום שלמות, לא שדה. $\mathbb Q,\mathbb R,\mathbb C,\mathbb Z_p$: שדות. $M_n(\mathbb R)$: חוג לא קומוטטיבי עם מחלקי אפס.
ב-$F[x]$ ($F$ שדה): $\deg(pq)=\deg p+\deg q$, ולכן ההפיכים הם רק הקבועים $\ne0$.`,
  links: [W('Ring (mathematics)', 'Ring_(mathematics)'), W('Integral domain', 'Integral_domain')] });

add({ id: 'ma-con-ideals', type: 'concept', topic: 'ideals', source: L(9),
  title: 'אידיאלים, חוגי מנה והומומורפיזם של חוגים',
  body: R`אידיאל $I\subseteq R$: לא ריק, $a-b\in I$, ו-$ra\in I$ לכל $r\in R$ ("בולע" כפל).
אידיאל ראשי: $\langle u\rangle=\{ru:r\in R\}$. ב-$\mathbb Z$: $\langle n\rangle=n\mathbb Z$.
אם $I$ מכיל איבר הפיך אז $I=R$. ולכן לשדה יש רק שני אידיאלים: $\{0\}$ ו-$R$.
הומומורפיזם חוגים: שומר חיבור וכפל. $\operatorname{Ker}$ הוא אידיאל, ו-$R/\operatorname{Ker}\varphi\cong\operatorname{Im}\varphi$.`,
  intuition: R`אידיאל הוא בדיוק "מה שמותר לאפס": אם מכריזים ש-$I$ = 0, צריך שגם כל כפולה של איבר מ-$I$ תהיה 0 — וזו תכונת הבליעה. חוג המנה $R/I$ = חשבון "מודולו $I$".`,
  example: R`$I=\{p\in\mathbb Z[x]:p(0)=0\}=\langle x\rangle$.
$\varphi(a)=7a$ על $\mathbb Z$ אינו הומומורפיזם חוגים: $\varphi(ab)=7ab$ אבל $\varphi(a)\varphi(b)=49ab$.
ההומומורפיזמים $\mathbb Z\to\mathbb Z$ הם רק $\varphi_a(x)=ax$ עם $a^2=a$, כלומר $a=0$ או $a=1$.`,
  links: [W('Ideal (ring theory)', 'Ideal_(ring_theory)'), W('Quotient ring', 'Quotient_ring')] });

add({ id: 'ma-con-poly', type: 'concept', topic: 'polynomials', source: L(11),
  title: 'פולינומים מעל שדה ובניית שדות סופיים',
  body: R`ב-$F[x]$ ($F$ שדה) יש חילוק עם שארית: $f=pq+r$ עם $\deg r<\deg p$. (ב-$\mathbb Z[x]$ אין: אי אפשר לחלק את $x$ ב-$2x$.)
$F[x]$ ראשי — כל אידיאל הוא $\langle p(x)\rangle$.
אם $\deg p=n$, אז $F[x]/\langle p\rangle=\{g+\langle p\rangle:\deg g<n\}$ — מחשבים "מודולו $p$".
פולינום ממעלה 2 או 3 פריק מעל $F$ ⇔ יש לו שורש ב-$F$.
אם $p$ אי-פריק מעל $\mathbb Z_q$ וממעלה $n$, אז $\mathbb Z_q[x]/\langle p\rangle$ שדה עם $q^n$ איברים.`,
  intuition: R`זה בדיוק כמו $\mathbb Z_p$: שם לוקחים שלמים מודולו ראשוני ומקבלים שדה; כאן לוקחים פולינומים מודולו פולינום "ראשוני" (אי-פריק). המעלה של $p$ קובעת כמה מקדמים נשארים — ולכן $q^n$ איברים.`,
  example: R`$\mathbb Z_2[x]/\langle x^2+x+1\rangle=\{0,1,x,x+1\}$ (מודולו $I$): $x\cdot x=x+1$, $x(x+1)=1$. ל-$x^2+x+1$ אין שורש ב-$\mathbb Z_2$ ⇒ אי-פריק ⇒ זה שדה עם 4 איברים.`,
  links: [W('Finite field', 'Finite_field'), W('Polynomial ring', 'Polynomial_ring')] });

// ============================ flashcards ============================
fc('ma-fc-bezout', 'number-theory', L(1), R`למה $\gcd(a,b)$ הוא צירוף $ma+nb$?`,
  R`מסתכלים על $C=\{ma+nb>0\}$ ולוקחים את המינימום $d$. מחלקים $a=qd+r$; אז $r=a-qd$ גם צירוף, ו-$r<d$ ⇒ $r=0$. לכן $d\mid a$, ובאותו אופן $d\mid b$, וכל מחלק משותף מחלק את $d$.`, 2);
fc('ma-fc-un', 'number-theory', L(2), R`מה זה $U_n$ ולמה הוא חבורה?`,
  R`$U_n=\{a\in\mathbb Z_n:(a,n)=1\}$ עם כפל מודולו $n$. סגור: אם $(a,n)=(b,n)=1$ אז $(ab,n)=1$. הפכי: מבזו, $sa+tn=1$ ⇒ $sa\equiv1$. $|U_n|=\varphi(n)$.`);
fc('ma-fc-group-axioms', 'groups', L(2), 'ארבע אקסיומות החבורה', 'סגירות, קיבוציות, איבר יחידה, הפכי לכל איבר. (חילופיות — רק בחבורה אבלית.)');
fc('ma-fc-subgroup', 'groups', L(2), 'קריטריון מקוצר לתת חבורה',
  R`$H\subseteq G$ תת חבורה ⇔ $H\ne\emptyset$ ולכל $a,b\in H$: $ab^{-1}\in H$.
(בחבורה סופית מספיק: לא ריקה וסגורה לכפל.)`);
fc('ma-fc-order-k', 'order-cyclic', L(3), R`$o(g^k)$ כש-$o(g)=n$`, R`$o(g^k)=\frac{n}{(k,n)}$. בפרט $g^k$ יוצר את $\langle g\rangle$ ⇔ $(k,n)=1$.`);
fc('ma-fc-order-props', 'order-cyclic', L(3), 'תכונות של סדר איבר',
  R`$o(g^{-1})=o(g)$; $g^k=e\iff o(g)\mid k$; בחבורה סופית $o(g)\le|G|$; אם $ab=ba$ אז $o(ab)\mid o(a)o(b)$ ואם גם $(o(a),o(b))=1$ אז שוויון.`);
fc('ma-fc-lagrange', 'lagrange', L(5), 'משפט לגרנז׳ ומסקנותיו',
  R`$|H|\mid|G|$ ו-$[G:H]=\frac{|G|}{|H|}$.
מסקנות: $o(a)\mid|G|$, $a^{|G|}=e$; חבורה מסדר ראשוני היא ציקלית.`);
fc('ma-fc-euler-fermat', 'lagrange', L(5), 'אוילר ופרמה',
  R`אוילר: $(a,n)=1\Rightarrow a^{\varphi(n)}\equiv1\pmod n$.
פרמה: $p$ ראשוני, $p\nmid a\Rightarrow a^{p-1}\equiv1\pmod p$ (ולכל $a$: $a^p\equiv a$).`);
fc('ma-fc-cosets', 'lagrange', L(5), 'שתי תכונות של קוסטים',
  R`1. $|gH|=|H|$ לכל $g$.
2. $aH=bH$ או $aH\cap bH=\emptyset$; ו-$aH=bH\iff a^{-1}b\in H$.`);
fc('ma-fc-perm-order', 'permutations', L(4), 'סדר של תמורה', R`$\operatorname{lcm}$ של אורכי המעגלים הזרים. למשל $o\big((1\,6)(2\,4)(3\,7\,8\,9)\big)=4$.`);
fc('ma-fc-perm-inverse', 'permutations', L(4), 'הפכי של תמורה בכתיב מעגלי',
  R`הופכים כל מעגל: $(i_1\dots i_k)^{-1}=(i_k\dots i_1)$, ואת סדר הגורמים: $(\sigma_1\cdots\sigma_m)^{-1}=\sigma_m^{-1}\cdots\sigma_1^{-1}$ (במעגלים זרים הסדר לא משנה).`);
fc('ma-fc-perm-sign', 'permutations', L(4), 'תמורה זוגית / אי-זוגית',
  R`מעגל באורך $k$ = $k-1$ חילופים. זוגית ⇔ $\sum(k_i-1)$ זוגי. $\operatorname{sgn}(\sigma\tau)=\operatorname{sgn}\sigma\cdot\operatorname{sgn}\tau$. $|A_n|=\frac{n!}2$.`);
fc('ma-fc-normal-equiv', 'normal-quotient', L(6), 'ארבעה תנאים שקולים לנורמליות',
  R`1. $gng^{-1}\in N$ לכל $g,n$. 2. $gNg^{-1}\subseteq N$. 3. $gNg^{-1}=N$. 4. $gN=Ng$ לכל $g$.`);
fc('ma-fc-index2', 'normal-quotient', L(6), 'למה תת חבורה מאינדקס 2 נורמלית?',
  R`יש רק שני קוסטים: $H$ ו-$G\setminus H$, משני הצדדים. אם $g\in H$: $gH=H=Hg$. אחרת: $gH=G\setminus H=Hg$.`);
fc('ma-fc-hom-props', 'homomorphisms', L(7), 'תכונות של הומומורפיזם',
  R`$\varphi(e)=e$, $\varphi(a^{-1})=\varphi(a)^{-1}$, $\varphi(a^n)=\varphi(a)^n$, $o(\varphi(a))\mid o(a)$; איזומורפיזם שומר סדר. $\varphi$ חח״ע ⇔ $\operatorname{Ker}\varphi=\{e\}$.`);
fc('ma-fc-iso-thm', 'homomorphisms', L(7), 'משפט האיזומורפיזם (לחבורות)', R`$G/\operatorname{Ker}\varphi\cong\operatorname{Im}\varphi$, ובפרט $|G|=|\operatorname{Ker}\varphi|\cdot|\operatorname{Im}\varphi|$ בחבורה סופית.`);
fc('ma-fc-crt', 'homomorphisms', L(7), 'משפט השאריות הסיני (לחבורות)', R`$(m,n)=1\Rightarrow\mathbb Z_{mn}\cong\mathbb Z_m\times\mathbb Z_n$, דרך $a\mapsto(a\bmod m,\,a\bmod n)$.`);
fc('ma-fc-field-zn', 'rings', L(8), R`מתי $\mathbb Z_n$ שדה?`, R`⇔ $n$ ראשוני. אם $n=ab$ לא טריוויאלית, $a\cdot b\equiv0$ — מחלקי אפס. אם $n=p$, כל $a\ne0$ זר ל-$p$ ולכן הפיך.`);
fc('ma-fc-ring-basic', 'rings', L(8), 'תכונות בסיסיות בחוג', R`$0\cdot a=a\cdot0=0$; $a(-b)=(-a)b=-(ab)$; $(-a)(-b)=ab$.`);
fc('ma-fc-ideal-def', 'ideals', L(9), 'הגדרת אידיאל', R`$I\ne\emptyset$, $a-b\in I$ לכל $a,b\in I$, ו-$ra\in I$ (ו-$ar\in I$) לכל $r\in R$, $a\in I$.`);
fc('ma-fc-ideal-unit', 'ideals', L(9), 'אידיאל שמכיל איבר הפיך', R`אז $1=a^{-1}a\in I$, ולכן $r=r\cdot1\in I$ לכל $r$ ⇒ $I=R$. מסקנה: בשדה האידיאלים היחידים הם $\{0\}$ ו-$F$.`);
fc('ma-fc-deg23', 'polynomials', L(11), 'מתי פולינום ממעלה 2 או 3 אי-פריק?', R`מעל שדה $F$: ⇔ אין לו שורש ב-$F$. (פירוק של פולינום ממעלה 2/3 חייב לכלול גורם ממעלה 1, כלומר שורש.) למעלה 4 זה לא מספיק.`);
fc('ma-fc-quotient-size', 'polynomials', L(11), R`כמה איברים ב-$\mathbb Z_q[x]/\langle p(x)\rangle$, $\deg p=n$?`, R`$q^n$ — הנציגים הם $a_{n-1}x^{n-1}+\dots+a_0$, עם $q$ בחירות לכל מקדם. זה שדה ⇔ $p$ אי-פריק.`);

// ============================ multiple choice ============================
mc('ma-mc-rem-neg', 'number-theory', L(1), R`מה המנה והשארית בחלוקת $-29$ ב-$7$?`, [
  { text: R`$q=-5,\ r=6$`, correct: true, explanation: R`$-29=-5\cdot7+6$ ו-$0\le6<7$.` },
  { text: R`$q=-4,\ r=-1$`, correct: false, explanation: 'השארית חייבת להיות אי-שלילית.' },
  { text: R`$q=-4,\ r=1$`, correct: false, explanation: R`$-4\cdot7+1=-27$.` },
  { text: R`$q=4,\ r=1$`, correct: false },
]);
mc('ma-mc-gcd', 'number-theory', L(1), R`מה $\gcd(240,46)$?`, [
  { text: '2', correct: true, explanation: R`$240=5\cdot46+10$, $46=4\cdot10+6$, $10=1\cdot6+4$, $6=1\cdot4+2$, $4=2\cdot2+0$.` },
  { text: '1', correct: false, explanation: 'שניהם זוגיים.' },
  { text: '6', correct: false },
  { text: '10', correct: false, explanation: 'זו רק השארית הראשונה.' },
]);
mc('ma-mc-inverse-mod', 'number-theory', L(1), R`מה ההפכי של $7$ ב-$U_{26}$?`, [
  { text: '15', correct: true, explanation: R`$7\cdot15=105=4\cdot26+1$.` },
  { text: '19', correct: false, explanation: R`$7\cdot19=133\equiv3$.` },
  { text: '4', correct: false },
  { text: R`אין — $7$ לא הפיך מודולו $26$`, correct: false, explanation: R`$(7,26)=1$, לכן הפיך.` },
]);
mc('ma-mc-is-group', 'groups', L(2), 'מה מהבאים הוא חבורה?', [
  { text: R`$U_{10}=\{1,3,7,9\}$ עם כפל מודולו 10`, correct: true },
  { text: R`$(\mathbb Z,\cdot)$`, correct: false, explanation: 'ל-2 אין הפכי בשלמים.' },
  { text: R`$\{1,2,3,4,5\}$ עם כפל מודולו 6`, correct: false, explanation: R`$2\cdot3=0\notin$ הקבוצה — לא סגורה.` },
  { text: R`$(\mathbb N,+)$`, correct: false, explanation: 'אין הפכיים (וגם 0 לא ב-N בקורס).' },
]);
mc('ma-mc-un-size', 'groups', L(2), R`כמה איברים יש ב-$U_{12}$?`, [
  { text: '4', correct: true, explanation: R`$\{1,5,7,11\}$, $\varphi(12)=4$.` },
  { text: '11', correct: false, explanation: 'זה נכון רק כש-n ראשוני.' },
  { text: '6', correct: false },
  { text: '12', correct: false },
]);
mc('ma-mc-order-z30', 'order-cyclic', L(3), R`מה $o(18)$ ב-$\mathbb Z_{30}$?`, [
  { text: '5', correct: true, explanation: R`$\frac{30}{(18,30)}=\frac{30}6$.` },
  { text: '18', correct: false },
  { text: '30', correct: false, explanation: 'זה סדר החבורה, לא האיבר.' },
  { text: '6', correct: false, explanation: 'זה ה-gcd; הסדר הוא 30 חלקי ה-gcd.' },
]);
mc('ma-mc-order-u10', 'order-cyclic', L(3), R`מה $o(7)$ ב-$U_{10}$?`, [
  { text: '4', correct: true, explanation: R`$7^2=49\equiv9$, $7^3\equiv3$, $7^4\equiv1$.` },
  { text: '2', correct: false, explanation: R`$7^2\equiv9\ne1$.` },
  { text: '7', correct: false },
  { text: '10', correct: false },
]);
mc('ma-mc-generators', 'order-cyclic', L(3), R`כמה יוצרים יש ל-$\mathbb Z_{12}$?`, [
  { text: '4', correct: true, explanation: R`$k$ יוצר ⇔ $(k,12)=1$: $1,5,7,11$.` },
  { text: '1', correct: false },
  { text: '6', correct: false },
  { text: '11', correct: false },
]);
mc('ma-mc-lagrange-possible', 'lagrange', L(5), R`$|G|=20$. איזה סדר לא יכול להיות לתת חבורה של $G$?`, [
  { text: '8', correct: true, explanation: R`$8\nmid20$ — לגרנז׳.` },
  { text: '4', correct: false },
  { text: '5', correct: false },
  { text: '10', correct: false },
]);
mc('ma-mc-fermat', 'lagrange', L(5), R`מה $3^{100}\bmod 7$?`, [
  { text: '4', correct: true, explanation: R`פרמה: $3^6\equiv1$. $100=6\cdot16+4$ ⇒ $3^{100}\equiv3^4=81\equiv4$.` },
  { text: '1', correct: false, explanation: '100 לא מתחלק ב-6.' },
  { text: '3', correct: false },
  { text: '2', correct: false },
], { difficulty: 2 });
mc('ma-mc-index', 'lagrange', L(5), R`מה $[\mathbb Z:5\mathbb Z]$?`, [
  { text: '5', correct: true, explanation: R`הקוסטים: $H,1+H,\dots,4+H$.` },
  { text: R`$\infty$`, correct: false, explanation: 'שתי החבורות אינסופיות, אבל מספר הקוסטים סופי.' },
  { text: '1', correct: false },
  { text: '0', correct: false },
]);
mc('ma-mc-perm-compose', 'permutations', L(4), R`מה $(4\,3\,5)(1\,2\,4)$ (כפל מימין לשמאל)?`, [
  { text: R`$(1\,2\,3\,5\,4)$`, correct: true, explanation: R`$1\to2$, $2\to4\to3$, $3\to5$, $5\to4$, $4\to1$.` },
  { text: R`$(1\,2\,4\,3\,5)$`, correct: false, explanation: R`זה $(1\,2\,4)(4\,3\,5)$ — הסדר ההפוך.` },
  { text: R`$(1\,2)(3\,5\,4)$`, correct: false },
  { text: R`$(1\,4\,5\,3\,2)$`, correct: false, explanation: 'זה ההפכי של התשובה הנכונה.' },
], { difficulty: 2 });
mc('ma-mc-perm-order', 'permutations', L(4), R`מה הסדר של $(1\,6)(2\,4\,5)(3\,7\,8\,9)$?`, [
  { text: '12', correct: true, explanation: R`$\operatorname{lcm}(2,3,4)=12$.` },
  { text: '24', correct: false, explanation: 'זו מכפלה; צריך lcm.' },
  { text: '9', correct: false, explanation: 'זה סכום האורכים.' },
  { text: '4', correct: false },
]);
mc('ma-mc-perm-sign', 'permutations', L(4), R`מה הסימן של $(1\,2\,3\,4)(5\,6)$?`, [
  { text: R`$+1$ (זוגית)`, correct: true, explanation: R`$(4-1)+(2-1)=4$ חילופים.` },
  { text: R`$-1$ (אי-זוגית)`, correct: false, explanation: 'מעגל באורך 4 הוא 3 חילופים, לא 4.' },
  { text: 'תלוי ב-n', correct: false },
  { text: R`$0$`, correct: false },
]);
mc('ma-mc-max-order-s5', 'permutations', L(4), R`מה הסדר המקסימלי של איבר ב-$S_5$?`, [
  { text: '6', correct: true, explanation: R`מעגלים באורכים 2 ו-3: $\operatorname{lcm}=6$.` },
  { text: '5', correct: false, explanation: 'מעגל באורך 5 נותן רק 5.' },
  { text: '120', correct: false, explanation: 'זה |S5|.' },
  { text: '4', correct: false },
], { difficulty: 2 });
mc('ma-mc-normal', 'normal-quotient', L(6), 'מה מהבאים תמיד נכון?', [
  { text: 'תת חבורה מאינדקס 2 היא נורמלית', correct: true },
  { text: 'כל תת חבורה של $S_3$ נורמלית', correct: false, explanation: R`$\{Id,(2\,3)\}$: $(1\,2)H\ne H(1\,2)$.` },
  { text: 'אם $N$ נורמלית אז $G$ אבלית', correct: false, explanation: R`$A_n\trianglelefteq S_n$ ו-$S_n$ לא אבלית.` },
  { text: R`$gN=Ng$ גורר $gn=ng$ לכל $n\in N$`, correct: false, explanation: 'שוויון של קבוצות, לא של איברים.' },
]);
mc('ma-mc-quotient-size', 'normal-quotient', L(6), R`מה $|S_4/A_4|$?`, [
  { text: '2', correct: true, explanation: R`$\frac{24}{12}$.` },
  { text: '12', correct: false },
  { text: '24', correct: false },
  { text: '6', correct: false },
]);
mc('ma-mc-kernel', 'homomorphisms', L(7), R`$\varphi:\mathbb Z\to\mathbb Z_n$, $\varphi(m)=m\bmod n$. מה $\operatorname{Ker}\varphi$?`, [
  { text: R`$n\mathbb Z$`, correct: true },
  { text: R`$\{0\}$`, correct: false, explanation: R`$\varphi(n)=0$ ו-$n\ne0$.` },
  { text: R`$\mathbb Z_n$`, correct: false, explanation: 'זו התמונה.' },
  { text: R`$\mathbb Z$`, correct: false },
]);
mc('ma-mc-hom-order', 'homomorphisms', L(7), R`$\varphi:\mathbb Z_{12}\to\mathbb Z_{8}$ הומומורפיזם. מה יכול להיות $o(\varphi(1))$?`, [
  { text: R`רק $1$, $2$ או $4$`, correct: true, explanation: R`$o(\varphi(1))$ מחלק גם את $o(1)=12$ וגם את $|\mathbb Z_8|=8$, כלומר מחלק את $4$.` },
  { text: R`כל מחלק של $12$`, correct: false, explanation: 'הוא גם חייב לחלק את 8.' },
  { text: R`רק $1$`, correct: false, explanation: R`$\varphi(k)=2k\bmod8$ הוא הומומורפיזם עם סדר 4.` },
  { text: R`$8$`, correct: false },
], { difficulty: 2 });
mc('ma-mc-crt', 'homomorphisms', L(7), R`איזה מהבאים איזומורפי ל-$\mathbb Z_{15}$?`, [
  { text: R`$\mathbb Z_3\times\mathbb Z_5$`, correct: true, explanation: R`$(3,5)=1$ — משפט השאריות הסיני.` },
  { text: R`$U_{15}$`, correct: false, explanation: R`$|U_{15}|=8$.` },
  { text: R`$\mathbb Z_5\times\mathbb Z_5$`, correct: false, explanation: '25 איברים.' },
  { text: R`$S_3\times\mathbb Z_5$`, correct: false, explanation: '30 איברים, ולא אבלית.' },
]);
mc('ma-mc-zero-div', 'rings', L(8), R`מה מחלקי האפס ב-$\mathbb Z_8$?`, [
  { text: R`$2,4,6$`, correct: true, explanation: R`בדיוק האיברים $\ne0$ עם $(a,8)\ne1$.` },
  { text: R`$2,4$`, correct: false, explanation: R`$6\cdot4=24\equiv0$.` },
  { text: 'אין, כי 8 חזקה של ראשוני', correct: false },
  { text: R`$1,3,5,7$`, correct: false, explanation: 'אלה ההפיכים.' },
]);
mc('ma-mc-field', 'rings', L(8), 'איזה מהחוגים הוא שדה?', [
  { text: R`$\mathbb Z_{13}$`, correct: true },
  { text: R`$\mathbb Z_{15}$`, correct: false, explanation: R`$3\cdot5\equiv0$.` },
  { text: R`$\mathbb Z$`, correct: false, explanation: 'תחום שלמות, אבל 2 לא הפיך.' },
  { text: R`$\mathbb R[x]$`, correct: false, explanation: 'x לא הפיך.' },
]);
mc('ma-mc-ring-hom', 'ideals', L(10), R`$\varphi(a)=7a$ על $\mathbb Z$. מה נכון?`, [
  { text: 'הומומורפיזם של חבורות חיבוריות, אבל לא של חוגים', correct: true, explanation: R`$\varphi(ab)=7ab\ne49ab=\varphi(a)\varphi(b)$.` },
  { text: 'הומומורפיזם של חוגים', correct: false },
  { text: 'לא הומומורפיזם בכלל', correct: false, explanation: R`$7(a+b)=7a+7b$.` },
  { text: 'איזומורפיזם של חוגים', correct: false },
]);
mc('ma-mc-ideal', 'ideals', L(9), R`איזו קבוצה היא אידיאל של $\mathbb Z[x]$?`, [
  { text: R`$\{p:p(0)=0\}$`, correct: true, explanation: R`$=\langle x\rangle$: סגורה לחיסור ו-$p(0)q(0)=0$.` },
  { text: R`$\{p:p(0)=1\}$`, correct: false, explanation: 'לא מכילה 0.' },
  { text: R`$\mathbb Z$ (הקבועים)`, correct: false, explanation: R`$x\cdot1=x$ לא קבוע — לא בולע.` },
  { text: R`$\{p:\deg p\le2\}$`, correct: false, explanation: 'כפל ב-x מגדיל מעלה.' },
]);
mc('ma-mc-poly-irred', 'polynomials', L(11), R`איזה פולינום אי-פריק מעל $\mathbb Z_2$?`, [
  { text: R`$x^2+x+1$`, correct: true, explanation: R`$p(0)=1$, $p(1)=1$ — אין שורש, ממעלה 2.` },
  { text: R`$x^2+1$`, correct: false, explanation: R`$p(1)=0$: $x^2+1=(x+1)^2$.` },
  { text: R`$x^2+x$`, correct: false, explanation: R`$=x(x+1)$.` },
  { text: R`$x^3+1$`, correct: false, explanation: R`$p(1)=0$.` },
]);
mc('ma-mc-field-size', 'polynomials', L(11), R`$p(x)$ אי-פריק ממעלה 3 מעל $\mathbb Z_5$. כמה איברים בשדה $\mathbb Z_5[x]/\langle p\rangle$?`, [
  { text: '125', correct: true, explanation: R`$5^3$.` },
  { text: '15', correct: false },
  { text: '243', correct: false, explanation: R`זה $3^5$.` },
  { text: '8', correct: false },
]);
mc('ma-mc-f4-mult', 'polynomials', L(11), R`ב-$\mathbb Z_2[x]/\langle x^2+x+1\rangle$, מה $x\cdot x$?`, [
  { text: R`$x+1$`, correct: true, explanation: R`$x^2=(x^2+x+1)+x+1\equiv x+1$ (מינוס = פלוס ב-$\mathbb Z_2$).` },
  { text: R`$x^2$`, correct: false, explanation: 'צריך לצמצם מודולו p.' },
  { text: '1', correct: false, explanation: R`זה $x(x+1)$.` },
  { text: '0', correct: false, explanation: 'זה שדה — אין מחלקי אפס.' },
]);
mc('ma-mc-division-zx', 'polynomials', L(9), R`למה ב-$\mathbb Z[x]$ אין חילוק עם שארית כמו ב-$F[x]$?`, [
  { text: R`כי אי אפשר לחלק את $x$ ב-$2x$ — 2 לא הפיך ב-$\mathbb Z$`, correct: true },
  { text: R`כי ב-$\mathbb Z[x]$ יש מחלקי אפס`, correct: false, explanation: R`$\mathbb Z[x]$ תחום שלמות.` },
  { text: 'כי המעלה לא מוגדרת', correct: false },
  { text: R`יש — בדיוק כמו ב-$F[x]$`, correct: false },
]);

fs.writeFileSync(process.argv[2], JSON.stringify({ version: 1, questions: q }, null, 2) + '\n');
console.log('wrote', q.length, 'items:', Object.entries(q.reduce((m, x) => ((m[x.type] = (m[x.type] || 0) + 1), m), {})).map((e) => e.join('=')).join(', '));
