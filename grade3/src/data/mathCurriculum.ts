import { MathLesson } from '../types';
import { hydrateMathLessons, MATH_SEEDS_PART1, MATH_TOPICS } from './mathCurriculumPart1';
import { MATH_SEEDS_PART2 } from './mathCurriculumPart2';

export { MATH_TOPICS };

export const MATH_LESSONS: MathLesson[] = [
  ...hydrateMathLessons(MATH_SEEDS_PART1),
  ...hydrateMathLessons(MATH_SEEDS_PART2),
];
