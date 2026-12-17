import type { ExerciseAttempt, LabDraft, StudySnapshot } from '../types';
import { LocalStorageAdapter, mergeSnapshots, parseBackupJson } from './LocalStorageAdapter';
import type { StorageAdapter } from './StorageAdapter';

/**
 * Adapter de persistência que sincroniza o estado da Kof Academy com o
 * SQLite local gerenciado pelo servidor Kof (`kof.db` em `server/academy.kf`).
 */
export class KofLocalStorageAdapter implements StorageAdapter {
  readonly mode = 'kof-local-db' as const;
  private readonly baseUrl: string;
  private readonly localMirror = new LocalStorageAdapter();

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  private async pushSnapshot(snapshot: StudySnapshot): Promise<void> {
    try {
      await fetch(`${this.baseUrl}/api/storage/snapshot`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot),
      });
    } catch {
      // Keep local mirror intact even if local server restarts
    }
  }

  async getSnapshot(): Promise<StudySnapshot> {
    const localSnap = await this.localMirror.getSnapshot();
    try {
      const res = await fetch(`${this.baseUrl}/api/storage/snapshot`, {
        signal: AbortSignal.timeout(4_000),
      });
      if (!res.ok) return localSnap;
      const raw = await res.text();
      if (!raw || raw.trim() === '{}') {
        if (
          localSnap.completedLessons.length > 0 ||
          Object.keys(localSnap.notes).length > 0 ||
          Object.keys(localSnap.labDrafts).length > 0
        ) {
          await this.pushSnapshot(localSnap);
        }
        return localSnap;
      }
      const remoteSnap = parseBackupJson(raw);
      const merged = mergeSnapshots(remoteSnap, localSnap);
      await this.localMirror.importSnapshot(merged);
      return merged;
    } catch {
      return localSnap;
    }
  }

  async toggleLessonComplete(lessonId: string): Promise<boolean> {
    const next = await this.localMirror.toggleLessonComplete(lessonId);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
    return next;
  }

  async toggleFavorite(lessonId: string): Promise<boolean> {
    const next = await this.localMirror.toggleFavorite(lessonId);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
    return next;
  }

  async saveNote(lessonId: string, content: string): Promise<void> {
    await this.localMirror.saveNote(lessonId, content);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
  }

  async saveLabDraft(draft: LabDraft): Promise<void> {
    await this.localMirror.saveLabDraft(draft);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
  }

  async recordExerciseAttempt(attempt: ExerciseAttempt): Promise<void> {
    await this.localMirror.recordExerciseAttempt(attempt);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
  }

  async recordPracticeActivity(dateIso?: string): Promise<void> {
    await this.localMirror.recordPracticeActivity(dateIso);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
  }

  async setLastLesson(lessonId: string): Promise<void> {
    await this.localMirror.setLastLesson(lessonId);
    await this.pushSnapshot(await this.localMirror.getSnapshot());
  }

  async importSnapshot(snapshot: StudySnapshot): Promise<StudySnapshot> {
    const merged = await this.localMirror.importSnapshot(snapshot);
    await this.pushSnapshot(merged);
    return merged;
  }

  async clearAll(): Promise<void> {
    await this.localMirror.clearAll();
    try {
      await fetch(`${this.baseUrl}/api/storage/snapshot`, { method: 'DELETE' });
    } catch {
      // ignore if offline
    }
  }
}
