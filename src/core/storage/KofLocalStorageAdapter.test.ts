import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KofLocalStorageAdapter } from './KofLocalStorageAdapter';
import { LocalStorageAdapter } from './LocalStorageAdapter';

describe('KofLocalStorageAdapter', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('merges remote SQLite snapshot with existing local progress', async () => {
    const local = new LocalStorageAdapter();
    await local.toggleLessonComplete('00-fundamentos/01-introducao.md');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          completedLessons: ['00-fundamentos/02-variaveis.md'],
          favorites: ['00-fundamentos/02-variaveis.md'],
          notes: {
            '00-fundamentos/02-variaveis.md': {
              lessonId: '00-fundamentos/02-variaveis.md',
              content: 'Nota do SQLite',
              updatedAt: '2026-12-16T12:00:00.000Z',
            },
          },
          exercises: {},
          labDrafts: {},
          practiceLog: { '2026-12-16': 2 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const adapter = new KofLocalStorageAdapter('http://127.0.0.1:4321/');
    const snap = await adapter.getSnapshot();

    expect(snap.completedLessons).toContain('00-fundamentos/01-introducao.md');
    expect(snap.completedLessons).toContain('00-fundamentos/02-variaveis.md');
    expect(snap.notes['00-fundamentos/02-variaveis.md']?.content).toBe('Nota do SQLite');
  });

  it('seeds empty remote SQLite when local progress already exists', async () => {
    const local = new LocalStorageAdapter();
    await local.saveNote('00-fundamentos/01-introducao.md', 'Minha anotação local');

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('{}', { status: 200 }))
      .mockResolvedValueOnce(new Response('{"ok":true}', { status: 200 }));

    const adapter = new KofLocalStorageAdapter('http://127.0.0.1:4321');
    const snap = await adapter.getSnapshot();

    expect(snap.notes['00-fundamentos/01-introducao.md']?.content).toBe('Minha anotação local');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[1][0]).toBe('http://127.0.0.1:4321/api/storage/snapshot');
    expect(fetchSpy.mock.calls[1][1]?.method).toBe('PUT');
  });

  it('falls back safely to local mirror if Kof server is offline and clears both on reset', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce(new Response('{"ok":true}', { status: 200 }));

    const adapter = new KofLocalStorageAdapter('http://127.0.0.1:4321');
    const toggled = await adapter.toggleFavorite('00-fundamentos/01-introducao.md');
    expect(toggled).toBe(true);

    await adapter.clearAll();
    expect(fetchSpy).toHaveBeenLastCalledWith('http://127.0.0.1:4321/api/storage/snapshot', {
      method: 'DELETE',
    });
    const localAfter = await new LocalStorageAdapter().getSnapshot();
    expect(localAfter.favorites).toHaveLength(0);
  });
});
