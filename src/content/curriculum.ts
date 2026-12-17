import type { Locale } from '@/core/types';
import rawChallenges from './challenges.json';
import rawCurriculum from './curriculum.json';

export type LocalizedText = Record<Locale, string>;

export interface LessonMeta {
  id: string;
  moduleIndex: number;
  moduleSlug: string;
  order: number;
  file: string;
  isExercise: boolean;
  titles: LocalizedText;
}

export interface ModuleMeta {
  index: number;
  code: string;
  slug: string;
  titles: LocalizedText;
  hints: LocalizedText;
  lessons: LessonMeta[];
}

export interface ProjectMeta {
  id: string;
  order: number;
  code: string;
  file: string;
  titles: LocalizedText;
}

export interface FundamentalsChallenge {
  index: number;
  exerciseId: string;
  lessonId: string;
  snippet: string;
  labStarterCode: string;
  expectedSampleOutput: string;
  answerIndex: number;
  goal: LocalizedText;
  concept: LocalizedText;
  question: LocalizedText;
  options: Record<Locale, string[]>;
  explanation: LocalizedText;
}

export const SOURCE_REPO = rawCurriculum.sourceRepo;
export const SOURCE_RAW_BASE = rawCurriculum.sourceRawBase;

export const modules: ModuleMeta[] = rawCurriculum.modules;
export const projects: ProjectMeta[] = rawCurriculum.projects;
export const allCourseLessons: LessonMeta[] = modules.flatMap((m) => m.lessons);
export const fundamentalsChallenges: FundamentalsChallenge[] = rawChallenges;

export function normalizeSearch(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function findLessonById(id: string): LessonMeta | undefined {
  return allCourseLessons.find((lesson) => lesson.id === id);
}

export function findModuleBySlug(slug: string): ModuleMeta | undefined {
  return modules.find((mod) => mod.slug === slug);
}

export function findProjectById(id: string): ProjectMeta | undefined {
  return projects.find((proj) => proj.id === id);
}

export function findChallengeByLessonId(lessonId: string): FundamentalsChallenge | undefined {
  return fundamentalsChallenges.find((c) => c.lessonId === lessonId);
}

export function getAdjacentLessons(id: string): {
  previous: LessonMeta | null;
  next: LessonMeta | null;
} {
  const index = allCourseLessons.findIndex((lesson) => lesson.id === id);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: index > 0 ? allCourseLessons[index - 1] : null,
    next: index + 1 < allCourseLessons.length ? allCourseLessons[index + 1] : null,
  };
}

export function getNextRecommendedLesson(
  completedIds: string[],
  lastLessonId: string | null,
): LessonMeta {
  const done = new Set(completedIds);
  if (lastLessonId) {
    const last = findLessonById(lastLessonId);
    if (last && !done.has(last.id)) return last;
  }
  return allCourseLessons.find((lesson) => !done.has(lesson.id)) ?? allCourseLessons[0];
}
