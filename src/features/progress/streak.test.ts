import { describe, expect, it } from 'vitest';
import { computeStreakSummary, getRecentActivityDays } from './streak';

describe('progress streak analytics', () => {
  it('computes current and longest streaks accurately', () => {
    const today = new Date(2026, 11, 16); // 2026-12-16
    const summary = computeStreakSummary(
      {
        '2026-12-01': 2,
        '2026-12-02': 1,
        '2026-12-03': 3,
        '2026-12-04': 1,
        '2026-12-14': 2,
        '2026-12-15': 1,
        '2026-12-16': 4,
      },
      today,
    );

    expect(summary.currentStreak).toBe(3);
    expect(summary.longestStreak).toBe(4);
    expect(summary.totalActions).toBe(14);
    expect(summary.activeDays).toBe(7);
  });

  it('keeps streak alive when yesterday was active but today has no activity yet', () => {
    const today = new Date(2026, 11, 16);
    const summary = computeStreakSummary(
      {
        '2026-12-14': 1,
        '2026-12-15': 2,
      },
      today,
    );

    expect(summary.currentStreak).toBe(2);
    expect(summary.longestStreak).toBe(2);
  });

  it('returns the exact last N days with zero-filled gaps', () => {
    const today = new Date(2026, 11, 16);
    const days = getRecentActivityDays({ '2026-12-16': 5 }, 7, today);
    expect(days).toHaveLength(7);
    expect(days[0]?.date).toBe('2026-12-10');
    expect(days[0]?.count).toBe(0);
    expect(days[6]?.date).toBe('2026-12-16');
    expect(days[6]?.count).toBe(5);
  });
});
