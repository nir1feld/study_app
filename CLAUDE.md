# Study app — project notes

Hebrew (RTL) offline study app: quizzes, flashcards, timed exam, algorithm lab, spaced repetition.
First course: Algorithms 1 (234247, Technion) — midterm **2026-12-08**.
Live: https://nir1feld.github.io/study_app/ · Repo: nir1feld/study_app (public).

## Layout
- `courses/` — data only. `courses.json` lists course ids; each `courses/<id>/` has `course.json`
  (name, examDate, topics, optional `lab` with algorithms + presets) and `questions.json`.
  `materials/` (PDFs) is gitignored and never published.
- `app/` — Vite + TypeScript PWA, no framework. No course-specific code: a new course = a new folder.
  - `src/ui.ts` — `h()` DOM helper, `setChildren`, screen-stack navigation synced with history
    (Android back works), and bidi helpers `text()` / `bidiInline()` / `lineDir()`.
  - `src/progress.ts` — localStorage (`study-app:progress:v1`), Leitner boxes, export/import.
  - `src/screens/` — home, course, quiz, flashcards, lab, exam.
  - `src/lab/` — `graph.ts` (random graphs), `algorithms.ts` (state machines: init/step/view,
    optional puzzle candidates/apply/whyWrong), `render.ts` (SVG).
  - `vite.config.ts` — plugin serves `../courses` in dev and emits the JSON into the build (precached).

## Commands (run in `app/`)
- `npm run dev` — dev server on LAN (phone can open it).
- `npm run build` — type-check + build.
- `npm run deploy` — build and publish to GitHub Pages. On the phone: open online, close, reopen to update.

## Rules
- Generate questions **only** from the course materials; never invent course claims.
  The lectures are scanned PDFs (no text layer) — current questions come from the summary PDF + HW text.
- Exam model answers use the course's 5-part format: I/O, idea, algorithm, correctness, complexity.
- Mixed Hebrew/English text: always render through `text()` / `bidiInline()` — never `dir="auto"`.
- Git commits use the GitHub noreply email (GitHub rejects pushes exposing the private email).
- The user comes from C#/Unity and is new to TS/JS — keep short explanations of new code.

## Status (2026-12-02)
- 61 questions: 15 multiple-choice, 19 flashcards, 3 fill-step, 3 spot-mistake, 15 which-algorithm,
  6 timed exam questions (HW1 Q3–5, HW2 Q3–5).
- Algorithm lab: BFS, topo sort, Kruskal, Prim, Dijkstra, Bellman-Ford — watch + challenge modes,
  4 presets from the materials. Verified headlessly on 300 random graphs per algorithm.
- Timed exam: timestamp-based timer (survives screen-off), saved draft, wake lock,
  self-grading per section out of 10 (≥7 counts as correct).
- RTL/LTR fix: per-line direction, English/math runs in `<bdi dir="ltr">`, arrows mirrored.
- Screens of the Circuits course were checked visually on localhost (Claude in Chrome) on 2026-12-23.

## Status (2026-12-23)
- Math: KaTeX via `$...$` / `$$...$$` inside any text field (ui.ts richInline); fixes Hebrew/math mixing.
- Courses have optional status current|past, semester, goal (summary/uses/storyline), labs[] (registry in src/labs/).
- New question type 'concept' (topic summary card) → 'סיכומי נושאים' screen.
- Electronic Circuits (044137): 116 items (23 concepts, 48 flashcards, 45 MC) covering all 14 topics, from the
  formula sheet, lectures 1–12 and tutorials 1–3 (scripts/gen-circuits.mjs + circuits-2.mjs + circuits-3.mjs);
  equivalent-circuits lab (4 stages w/ MNA check, linearization, Miller, challenge). Exam date unknown.
- Modern Algebra (104134): 61 items (10 concepts, 23 flashcards, 28 MC), scripts/gen-algebra.mjs; group lab
  (permutations, Z_n/U_n tables + cosets, Euclid, challenge) — math in app/src/labs/algebra.ts, tested headlessly.
  Its lecture PDFs lose their Hebrew in pdftotext (formulas survive); exercise book 034 uses old Hebrew LaTeX
  encoding (` = א, a = ב, … z = ת) and could be decoded.
- Course materials downloaded (gitignored) for: modern-algebra, electronic-circuits, labor-law and past courses
  signals, semiconductors, digital-systems, probability, pde, complex-functions, circuit-theory, fourier.
- Build only emits JSON from courses/ (never materials/).
- Avoid ⇐/← arrows in Hebrew text (they render reversed); use ⇒/→. Markdown **bold** is not supported.

## Ideas for next time
- Read the scanned lectures (as images) to add lecture-based questions.
- Add past-exam questions if available.
- Add the next course folder.
