// Every interactive lab the app knows. A course turns one on by listing its id in
// course.json → "labs": ["equivalent-circuits"]. New labs (Fourier, groups, logic…)
// get added here — the course screen just shows a button per listed lab.
import type { CourseInfo } from '../types';
import { equivalentLabHome } from './equivalentLab';
import { groupLabHome } from './groupLab';

export interface LabDef {
  id: string;
  title: string;
  blurb: string;
  open: (course: CourseInfo) => HTMLElement;
}

export const LABS: LabDef[] = [
  {
    id: 'equivalent-circuits',
    title: '🔌 מעבדת מעגלים שקולים',
    blurb: 'מטרנזיסטור לסכמת תמורה לאות קטן, צעד אחרי צעד — ובדיקה מספרית שהמעגל השקול באמת מתנהג אותו דבר.',
    open: equivalentLabHome,
  },
  {
    id: 'group-lab',
    title: '🔀 מעבדת חבורות',
    blurb: 'תמורות, Z_n ו-U_n, קוסטים ואוקלידס — לגעת במשפטים של הקורס.',
    open: groupLabHome,
  },
];

export const findLab = (id: string) => LABS.find((l) => l.id === id);
