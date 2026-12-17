import { describe, expect, it } from 'vitest';
import {
  allCourseLessons,
  findChallengeByLessonId,
  fundamentalsChallenges,
  getAdjacentLessons,
  getNextRecommendedLesson,
  modules,
  projects,
} from './curriculum';
import { isValidCoursePath } from './loader';

describe('curriculum catalog & helpers', () => {
  it('contains all 16 modules, 85 lessons, 5 projects, and 9 Fundamentals challenges', () => {
    expect(modules).toHaveLength(16);
    expect(allCourseLessons).toHaveLength(85);
    expect(projects).toHaveLength(5);
    expect(fundamentalsChallenges).toHaveLength(9);

    for (const challenge of fundamentalsChallenges) {
      expect(findChallengeByLessonId(challenge.lessonId)).toBeDefined();
      expect(Array.isArray(challenge.options.pt)).toBe(true);
      expect(Array.isArray(challenge.options.en)).toBe(true);
      expect(Array.isArray(challenge.options.es)).toBe(true);
      expect(challenge.options.pt.length).toBeGreaterThanOrEqual(3);
      expect(challenge.options.en.length).toBeGreaterThanOrEqual(3);
      expect(challenge.options.es.length).toBeGreaterThanOrEqual(3);
      expect(challenge.explanation.pt.length).toBeGreaterThan(5);
      expect(challenge.explanation.en.length).toBeGreaterThan(5);
      expect(challenge.explanation.es.length).toBeGreaterThan(5);
    }
  });

  it('computes next recommended lesson and adjacent navigation accurately', () => {
    const first = allCourseLessons[0];
    const second = allCourseLessons[1];

    expect(getNextRecommendedLesson([], null).id).toBe(first.id);
    expect(getNextRecommendedLesson([first.id], first.id).id).toBe(second.id);
    expect(getNextRecommendedLesson([], second.id).id).toBe(second.id);

    const adj = getAdjacentLessons(second.id);
    expect(adj.previous?.id).toBe(first.id);
    expect(adj.next?.id).toBe(allCourseLessons[2].id);
  });

  it('validates course paths against traversal and unsupported extensions', () => {
    expect(isValidCoursePath('00-fundamentos/01-introducao.md')).toBe(true);
    expect(isValidCoursePath('00-fundamentos/solucoes/ex01.kf')).toBe(true);
    expect(isValidCoursePath('00-fundamentos/../secrets.md')).toBe(false);
    expect(isValidCoursePath('00-fundamentos/script.js')).toBe(false);
  });
});
