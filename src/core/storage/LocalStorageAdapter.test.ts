import { beforeEach, describe, expect, it } from 'vitest';
import {
  LocalStorageAdapter,
  mergeSnapshots,
  parseBackupJson,
  readLegacyV1Snapshot,
} from './LocalStorageAdapter';

describe('LocalStorageAdapter & legacy v1 migration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('imports legacy v1 localStorage keys without losing user progress', async () => {
    window.localStorage.setItem(
      'kof1',
      JSON.stringify(['00-fundamentos/01-introducao.md', '00-fundamentos/02-sintaxe-e-tipos.md']),
    );
    window.localStorage.setItem('favorites', JSON.stringify(['00-fundamentos/01-introducao.md']));
    window.localStorage.setItem(
      'notes',
      JSON.stringify({ '00-fundamentos/01-introducao.md': 'Lembrar de println()' }),
    );
    window.localStorage.setItem('mastery', JSON.stringify([0, 2]));
    window.localStorage.setItem('practiceLog', JSON.stringify({ '2026-12-16': 3 }));
    window.localStorage.setItem('last', JSON.stringify('00-fundamentos/02-sintaxe-e-tipos.md'));
    window.localStorage.setItem('draft0', JSON.stringify('main() { println("Oi") }'));

    const legacy = readLegacyV1Snapshot(window.localStorage);
    expect(legacy).not.toBeNull();
    expect(legacy?.completedLessons).toHaveLength(2);
    expect(legacy?.favorites).toEqual(['00-fundamentos/01-introducao.md']);
    expect(legacy?.notes['00-fundamentos/01-introducao.md']?.content).toBe('Lembrar de println()');
    expect(legacy?.exerciseAttempts['fundamentos-quiz-0']?.passed).toBe(true);
    expect(legacy?.exerciseAttempts['fundamentos-quiz-2']?.passed).toBe(true);
    expect(legacy?.labDrafts['sample-0']?.code).toBe('main() { println("Oi") }');
    expect(legacy?.practiceLog['2026-12-16']).toBe(3);

    const adapter = new LocalStorageAdapter();
    const snap = await adapter.getSnapshot();
    expect(snap.completedLessons).toContain('00-fundamentos/01-introducao.md');
    expect(snap.lastLessonId).toBe('00-fundamentos/02-sintaxe-e-tipos.md');
  });

  it('merges snapshots additively for completed lessons and keeps newest notes', () => {
    const merged = mergeSnapshots(
      {
        completedLessons: ['a'],
        favorites: ['a'],
        notes: {
          a: { lessonId: 'a', content: 'old', updatedAt: '2026-01-01T00:00:00.000Z' },
        },
        labDrafts: {},
        exerciseAttempts: {},
        practiceLog: { '2026-12-15': 2 },
        lastLessonId: 'a',
      },
      {
        completedLessons: ['b'],
        favorites: ['b'],
        notes: {
          a: { lessonId: 'a', content: 'newer', updatedAt: '2026-02-01T00:00:00.000Z' },
        },
        labDrafts: {},
        exerciseAttempts: {},
        practiceLog: { '2026-12-15': 5, '2026-12-16': 1 },
        lastLessonId: 'b',
      },
    );

    expect(merged.completedLessons).toEqual(['a', 'b']);
    expect(merged.favorites).toEqual(['a', 'b']);
    expect(merged.notes.a?.content).toBe('newer');
    expect(merged.practiceLog['2026-12-15']).toBe(5);
    expect(merged.practiceLog['2026-12-16']).toBe(1);
    expect(merged.lastLessonId).toBe('b');
  });

  it('parses exported JSON backups and clears local storage cleanly', async () => {
    const backup = parseBackupJson(
      JSON.stringify({
        app: 'kof-academy',
        version: 2,
        snapshot: {
          completedLessons: ['00-fundamentos/01-introducao.md'],
          favorites: ['00-fundamentos/01-introducao.md'],
          notes: {},
          labDrafts: {},
          exerciseAttempts: {},
          practiceLog: { '2026-12-16': 2 },
          lastLessonId: '00-fundamentos/01-introducao.md',
        },
      }),
    );

    const adapter = new LocalStorageAdapter();
    await adapter.importSnapshot(backup);
    expect((await adapter.getSnapshot()).completedLessons).toEqual([
      '00-fundamentos/01-introducao.md',
    ]);

    await adapter.clearAll();
    expect((await adapter.getSnapshot()).completedLessons).toEqual([]);
  });
});
