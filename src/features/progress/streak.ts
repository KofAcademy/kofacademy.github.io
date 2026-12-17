export interface DayActivity {
  date: string;
  label: string;
  count: number;
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  totalActions: number;
  activeDays: number;
}

function formatDateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRecentActivityDays(
  practiceLog: Record<string, number>,
  daysCount = 14,
  today: Date = new Date(),
): DayActivity[] {
  const result: DayActivity[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const iso = formatDateLocal(d);
    result.push({
      date: iso,
      label: `${iso.slice(8)}/${iso.slice(5, 7)}`,
      count: practiceLog[iso] ?? 0,
    });
  }
  return result;
}

export function computeStreakSummary(
  practiceLog: Record<string, number>,
  today: Date = new Date(),
): StreakSummary {
  const activeEntries = Object.entries(practiceLog)
    .filter(([, count]) => count > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  const totalActions = activeEntries.reduce((sum, [, count]) => sum + count, 0);
  const activeDays = activeEntries.length;

  if (activeDays === 0) {
    return { currentStreak: 0, longestStreak: 0, totalActions: 0, activeDays: 0 };
  }

  // Compute longest consecutive streak across all recorded dates
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < activeEntries.length; i++) {
    const prev = new Date(`${activeEntries[i - 1][0]}T00:00:00`);
    const curr = new Date(`${activeEntries[i][0]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      run++;
      if (run > longestStreak) longestStreak = run;
    } else if (diffDays > 1) {
      run = 1;
    }
  }

  // Current streak counts backwards from today (or yesterday if today hasn't been logged yet)
  const activeSet = new Set(activeEntries.map(([d]) => d));
  const todayIso = formatDateLocal(today);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayIso = formatDateLocal(yesterday);

  let anchorOffset = -1;
  if (activeSet.has(todayIso)) anchorOffset = 0;
  else if (activeSet.has(yesterdayIso)) anchorOffset = 1;

  let currentStreak = 0;
  if (anchorOffset >= 0) {
    for (let offset = anchorOffset; ; offset++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      if (activeSet.has(formatDateLocal(d))) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return { currentStreak, longestStreak, totalActions, activeDays };
}
