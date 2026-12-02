// Hebrew UI labels for enum-like values in the data.
import type { CourseInfo, QuestionType, SourceKind } from './types';

export const SOURCE_LABELS: Record<SourceKind, string> = {
  lecture: 'הרצאות',
  tutorial: 'תרגולים',
  homework: 'שיעורי בית',
  summary: 'סיכום',
  other: 'אחר',
};

export const TYPE_LABELS: Record<QuestionType, string> = {
  'multiple-choice': 'אמריקאית',
  'which-algorithm': 'איזה אלגוריתם?',
  'fill-step': 'השלם את השלב',
  'spot-mistake': 'מצא את הטעות',
  flashcard: 'כרטיסייה',
  exam: 'שאלת מבחן',
};

export function topicLabel(course: CourseInfo, topicId: string) {
  return course.topics.find((t) => t.id === topicId)?.label ?? topicId;
}
