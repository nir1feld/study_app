# Study App – Brief for Claude Code

## Who I am
- Computer engineering student (semester 5). I coded for 5 years before my degree, mainly Unity/C#. I have **not** written Dart or JavaScript. I'm using this project to learn AI-assisted coding with Claude Code.
- My devices: a **Windows PC** and an **iPad**. I have **no Mac**.
- I study in **Hebrew**. Course material, questions and the app UI should be in Hebrew, so the layout has to be right-to-left.

## The goal
I'm building a study app that helps me learn a course through **games, quizzes and practice questions**. It has to work for **several courses**, not just one.

The first course is **Algorithms 1 (234247, Technion)**. The midterm is on **8.12.2026**, so the first usable version needs to be ready **within a few days**.

## How the app should be structured
The plan we agreed on: **one app with no course-specific code. Each course is a data file.**

```
/courses
  /algo1
    questions.json   ← the question bank (the app reads this)
    summary link / notes
    materials/       ← original PDFs (lectures, tutorials, homework, formula sheet)
/app                 ← the app itself; the same code works for every course
```
- Adding a course should mean adding a folder with a `questions.json`, with **no code changes**.
- The question bank and the app are separate. The bank is the content; the app is the engine that runs it.

### Question bank format (please propose a schema)
Each item should have at least: `id`, `course`, `topic` (e.g. `mst`, `shortest-paths`, `bfs`, `topo-sort`, `reductions`), `type`, the question text, the answer or explanation, `source` (e.g. "Tutorial 3", "HW1 Q4"), and `difficulty`.

Question types I want:
- **Multiple choice / "which claims are true"**: the exam style, with an explanation for each claim.
- **Flashcards**: a definition or claim on the front, the statement and proof idea on the back.
- **"Which algorithm?"**: a problem description where I pick the approach (BFS / Dijkstra / Bellman-Ford / MST trick / graph duplication / topological sort…).
- **Fill in the proof step**: a proof with one step blanked out.
- **Spot the mistake**: a wrong proof or algorithm where I find the bug (e.g. Dijkstra with negative edges, an invariant proven only for the first iteration).
- **Timed exam practice**: a full question, 35 minutes, then I compare my answer with a model answer written in the course's format.

### Modes and features
- Quiz mode, flashcards, and timed exam mode.
- Filter by topic and by source (lecture / tutorial / homework).
- Track which questions I get wrong and show them again more often (simple spaced repetition is fine).
- Progress per topic.
- Store data locally, no account needed, at least at first.

## Platform: please recommend
It must run on my **iPad and my Windows PC**, and I can't build iOS apps without a Mac. My guess is a **web app / PWA** that I can open in the browser on both, maybe hosted for free, but I'd like your recommendation and the trade-offs. Keep the stack simple enough that I can learn it as we go, and explain your choices.

## Course content for the first question bank (Algorithms 1, midterm)
Exam scope: **Lectures 1–4, Tutorials 1–5, Homework 1–2.** One exam question will come from the homework. I'll put the PDFs in `courses/algo1/materials/`.

**Exam answer format (the course grades every answer this way, so model answers must follow it):**
1. Input/output → 2. Idea in 1–2 sentences → 3. Algorithm (high-level steps, known algorithms used as black boxes) → 4. Correctness (claims + proofs; quote course claims precisely; homework claims must be proven again) → 5. Complexity (step by step; for a reduction, give the size of the new input first).

Reduction template: I → build input → I′ → known algorithm → Out′ → build output → Out. Correctness is proven in both directions.

**Topics and key items to cover:**
- **Graph basics:** adjacency matrix vs. list; topological sort by repeatedly removing sources, O(V+E) (the key step: removing a vertex from a DAG leaves a DAG); BFS distances; bipartite test by BFS parity; for any edge uv, |d(u)−d(v)| ≤ 1 in a BFS tree.
- **MST:**
  - Generic red/blue algorithm and its invariant (some MST contains all blue edges and no red edges), with the exchange proofs.
  - Kruskal, Prim and Borůvka as implementations of the generic algorithm, with their running times.
  - Tutorial claims:
    - Yellowest MST via w − 1/n.
    - Every MST comes from some Kruskal run.
    - Order-preserving weights give the same MSTs.
    - All MSTs have the same histogram of weights.
    - e is in some MST ⇔ e is never the strictly heaviest edge on a cycle.
    - e is in every MST ⇔ every cycle through e has a strictly heavier edge.
    - Updating the MST after the b heaviest edges get heavier.
  - HW1:
    - T is an MST ⇔ every non-tree edge is at least as heavy as every edge on its tree path.
    - Max spanning tree for removing the lightest edge set that leaves the graph acyclic.
    - MST with weights 1 or 2 in O(V+E).
    - Task scheduling with "before" and "same stage" constraints.
    - Contraction lemma + Borůvka/Prim hybrid in O(m log log n).
- **Shortest paths:**
  - Generic relaxation: d ≥ δ always; once no edge can be relaxed, d = δ.
  - Dijkstra: proof and where w ≥ 0 is used, plus the negative-edge counterexample; adding a constant to every edge does **not** fix it.
  - Bellman-Ford: after round k, every path with ≤ k edges is accounted for; the extra round detects a negative cycle.
  - Graph duplication for parity constraints (even-length path).
  - Tutorial 5:
    - w+a can change shortest paths, a·w cannot.
    - A single negative edge is handled with two Dijkstra runs.
    - Arbitrage: −log of the rates, then Bellman-Ford.
  - HW2:
    - Claims about non-tree edges in a BFS tree.
    - "Useful edges", slack and the second-shortest path.
    - Maximum number of edges you can add to a bipartite graph = |L|·|R| − |E|.
    - Fewest edge reversals for an s→t path (0/1 weights).
    - Integer weights 1..100 in linear time by splitting each edge into unit edges and running BFS.
    - Minimizing the heaviest edge on a path (binary search + BFS; DP on a DAG).
- **Common traps:** Dijkstra with negative edges; proving an invariant only for the first iteration; proving only one direction of ⇔; citing a claim loosely; a reduction's runtime given without the new graph's size; the −1/n trick with non-integer weights; forgetting disconnected or unreachable cases.

A full Hebrew summary with model solutions to all homework questions already exists. I'll paste in or export the parts you need. Use it as the source of truth for explanations, and **don't invent course claims that aren't in the materials**.

## Suggested first steps
1. Recommend the stack and the project structure, and explain them briefly.
2. Define the `questions.json` schema.
3. Build a minimal working app: load a course, quiz mode + flashcards, RTL Hebrew UI.
4. Help me generate the first ~40–60 questions for Algorithms 1 from the materials, and I'll review them.
5. Then: timed exam mode, tracking mistakes, progress per topic.

Keep explanations short and teach me as we go. I want to understand the code, not just receive it.
