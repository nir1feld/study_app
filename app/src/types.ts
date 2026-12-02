// ============================================================================
// The data schema. These types describe the JSON files in /courses.
// The app contains no course-specific code: a new course = a new folder with
// course.json + questions.json that follow these types.
// ============================================================================

import type { Graph } from './lab/graph';

/** courses/courses.json — the list of course folders to load. */
export interface CourseIndex {
  courses: string[]; // folder names, e.g. ["algo1"]
}

/** courses/<id>/course.json — metadata about one course. */
export interface CourseInfo {
  id: string;            // must match the folder name
  name: string;          // display name, e.g. "אלגוריתמים 1"
  code?: string;         // e.g. "234247"
  examDate?: string;     // ISO date "2026-12-08", used for a countdown
  topics: { id: string; label: string }[];
  /** Optional algorithm lab (only for courses where it makes sense). */
  lab?: {
    algorithms: string[];    // ids from app/src/lab/algorithms.ts, e.g. ["bfs", "dijkstra"]
    presets?: LabPreset[];   // fixed example graphs from the course material
  };
}

/** A specific graph from the course to run an algorithm on. */
export interface LabPreset {
  id: string;
  algorithm: string;
  title: string;
  note?: string; // what to notice
  graph: Graph;
}

/** courses/<id>/questions.json */
export interface QuestionBank {
  version: 1;
  questions: Question[];
}

export type SourceKind = 'lecture' | 'tutorial' | 'homework' | 'summary' | 'other';

export interface Source {
  kind: SourceKind; // used for filtering
  label: string;    // shown to the user, e.g. "תרגול 3", "ש״ב 1 שאלה 4"
}

/** A selectable answer. Used by multiple-choice, which-algorithm and fill-step. */
export interface Choice {
  text: string;
  correct: boolean;
  explanation?: string; // why this option is right/wrong (shown after checking)
}

/** Fields every question has, whatever its type. */
interface QuestionBase {
  id: string;            // unique and stable — progress is stored by id, so never reuse/rename
  course: string;
  topic: string;         // one of course.json topics[].id
  source: Source;
  difficulty: 1 | 2 | 3; // 1 easy, 2 medium, 3 exam-level
  tags?: string[];
}

/** "Which claims are true?" (multiSelect) or a classic single answer. */
export interface MultipleChoiceQuestion extends QuestionBase {
  type: 'multiple-choice';
  prompt: string;
  multiSelect: boolean;
  choices: Choice[];
  explanation?: string;
}

/** A problem description; pick the right approach. */
export interface WhichAlgorithmQuestion extends QuestionBase {
  type: 'which-algorithm';
  prompt: string;
  choices: Choice[];     // exactly one correct
  explanation?: string;
}

/** Definition/claim on the front, statement + proof idea on the back. */
export interface FlashcardQuestion extends QuestionBase {
  type: 'flashcard';
  front: string;
  back: string;
}

/** A proof with one step blanked out; pick the missing step. */
export interface FillStepQuestion extends QuestionBase {
  type: 'fill-step';
  prompt: string;        // the claim being proven
  steps: string[];       // all proof steps; steps[blank] is hidden in the UI
  blank: number;         // index into steps
  choices: Choice[];     // candidates for the missing step, exactly one correct
  explanation?: string;
}

/** A wrong proof / algorithm; tap the line that contains the bug. */
export interface SpotMistakeQuestion extends QuestionBase {
  type: 'spot-mistake';
  prompt: string;
  lines: string[];
  mistakeLine: number;   // index into lines
  explanation: string;
}

/** Timed full exam question with a model answer in the course format. */
export interface ExamQuestion extends QuestionBase {
  type: 'exam';
  prompt: string;
  timeLimitMinutes: number; // usually 35
  modelAnswer: {
    io: string;          // 1. input / output
    idea: string;        // 2. idea in 1–2 sentences
    algorithm: string;   // 3. high-level algorithm
    correctness: string; // 4. claims + proofs
    complexity: string;  // 5. step-by-step complexity
  };
}

export type Question =
  | MultipleChoiceQuestion
  | WhichAlgorithmQuestion
  | FlashcardQuestion
  | FillStepQuestion
  | SpotMistakeQuestion
  | ExamQuestion;

export type QuestionType = Question['type'];

/** The types that appear in quiz mode (answered by tapping, auto-graded). */
export type QuizQuestion =
  | MultipleChoiceQuestion
  | WhichAlgorithmQuestion
  | FillStepQuestion
  | SpotMistakeQuestion;
