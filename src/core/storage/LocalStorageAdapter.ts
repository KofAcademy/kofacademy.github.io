import type { ExerciseAttempt, LabDraft, LessonNote, StudySnapshot } from '../types';
import type { StorageAdapter } from './StorageAdapter';

const SNAPSHOT_KEY = 'kof_academy_v2_snapshot';

// Legacy v1 keys from the original monolithic index.html
const LEGACY_KEYS = {
  done: 'kof1',
  favorites: 'favorites',
  notes: 'notes',
  mastery: 'mastery',
  practiceLog: 'practiceLog',
  last: 'last',
  draftPrefix: 'draft',
} as const;

const FUNDAMENTALS_IDS = [
  '00-fundamentos/01-introducao.md',
  '00-fundamentos/02-sintaxe-e-tipos.md',
  '00-fundamentos/03-controle-de-fluxo.md',
  '00-fundamentos/04-funcoes-e-lambdas.md',
  '00-fundamentos/05-classes-records.md',
  '00-fundamentos/06-colecoes.md',
  '00-fundamentos/07-erros.md',
  '00-fundamentos/08-json-io.md',
  '00-fundamentos/exercicios.md',
];

function emptySnapshot(): StudySnapshot {
  return {
    completedLessons: [],
    favorites: [],
    notes: {},
    labDrafts: {},
    exerciseAttempts: {},
    practiceLog: {},
    lastLessonId: null,
  };
}

function safeJsonParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function readLegacyV1Snapshot(storage: Storage = window.localStorage): StudySnapshot | null {
  const done = safeJsonParse<string[]>(storage.getItem(LEGACY_KEYS.done), []);
  const favorites = safeJsonParse<string[]>(storage.getItem(LEGACY_KEYS.favorites), []);
  const rawNotes = safeJsonParse<Record<string, string>>(storage.getItem(LEGACY_KEYS.notes), {});
  const mastery = safeJsonParse<number[]>(storage.getItem(LEGACY_KEYS.mastery), []);
  const practiceLog = safeJsonParse<Record<string, number>>(
    storage.getItem(LEGACY_KEYS.practiceLog),
    {},
  );
  const lastLessonId = safeJsonParse<string | null>(storage.getItem(LEGACY_KEYS.last), null);

  const labDrafts: Record<string, LabDraft> = {};
  const now = new Date().toISOString();

  for (let i = 0; i < FUNDAMENTALS_IDS.length; i++) {
    const draft = safeJsonParse<string | null>(
      storage.getItem(`${LEGACY_KEYS.draftPrefix}${i}`),
      null,
    );
    if (typeof draft === 'string' && draft.trim().length > 0) {
      const slug = `sample-${i}`;
      labDrafts[slug] = {
        slug,
        title: `Fundamentos ${String(i + 1).padStart(2, '0')}`,
        code: draft,
        updatedAt: now,
      };
    }
  }

  const notes: Record<string, LessonNote> = {};
  for (const [lessonId, content] of Object.entries(rawNotes)) {
    if (typeof content === 'string' && content.trim().length > 0) {
      notes[lessonId] = { lessonId, content, updatedAt: now };
    }
  }

  const exerciseAttempts: Record<string, ExerciseAttempt> = {};
  for (const idx of mastery) {
    const lessonId = FUNDAMENTALS_IDS[idx];
    if (!lessonId) continue;
    const exerciseId = `fundamentos-quiz-${idx}`;
    exerciseAttempts[exerciseId] = {
      exerciseId,
      lessonId,
      kind: 'quiz',
      passed: true,
      attemptsCount: 1,
      solvedAt: now,
      updatedAt: now,
    };
  }

  const hasAnyLegacyData =
    done.length > 0 ||
    favorites.length > 0 ||
    Object.keys(notes).length > 0 ||
    Object.keys(labDrafts).length > 0 ||
    Object.keys(exerciseAttempts).length > 0 ||
    Object.keys(practiceLog).length > 0 ||
    Boolean(lastLessonId);

  if (!hasAnyLegacyData) return null;

  return {
    completedLessons: Array.from(new Set(done)),
    favorites: Array.from(new Set(favorites)),
    notes,
    labDrafts,
    exerciseAttempts,
    practiceLog,
    lastLessonId,
  };
}

export function mergeSnapshots(base: StudySnapshot, incoming: StudySnapshot): StudySnapshot {
  const completedLessons = Array.from(
    new Set([...base.completedLessons, ...incoming.completedLessons]),
  );
  const favorites = Array.from(new Set([...base.favorites, ...incoming.favorites]));

  const notes: Record<string, LessonNote> = { ...base.notes };
  for (const [lessonId, note] of Object.entries(incoming.notes)) {
    const existing = notes[lessonId];
    if (!existing || note.updatedAt >= existing.updatedAt) {
      notes[lessonId] = note;
    }
  }

  const labDrafts: Record<string, LabDraft> = { ...base.labDrafts };
  for (const [slug, draft] of Object.entries(incoming.labDrafts)) {
    const existing = labDrafts[slug];
    if (!existing || draft.updatedAt >= existing.updatedAt) {
      labDrafts[slug] = draft;
    }
  }

  const exerciseAttempts: Record<string, ExerciseAttempt> = { ...base.exerciseAttempts };
  for (const [id, attempt] of Object.entries(incoming.exerciseAttempts)) {
    const existing = exerciseAttempts[id];
    if (!existing) {
      exerciseAttempts[id] = attempt;
    } else {
      exerciseAttempts[id] = {
        ...existing,
        ...attempt,
        passed: existing.passed || attempt.passed,
        attemptsCount: Math.max(existing.attemptsCount, attempt.attemptsCount),
        solvedAt: existing.solvedAt ?? attempt.solvedAt,
        updatedAt: attempt.updatedAt >= existing.updatedAt ? attempt.updatedAt : existing.updatedAt,
      };
    }
  }

  const practiceLog: Record<string, number> = { ...base.practiceLog };
  for (const [date, count] of Object.entries(incoming.practiceLog)) {
    practiceLog[date] = Math.max(practiceLog[date] ?? 0, count);
  }

  return {
    completedLessons,
    favorites,
    notes,
    labDrafts,
    exerciseAttempts,
    practiceLog,
    lastLessonId: incoming.lastLessonId ?? base.lastLessonId,
  };
}

export function parseBackupJson(rawJson: string): StudySnapshot {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  const data =
    parsed && typeof parsed === 'object' && 'snapshot' in parsed && parsed.snapshot && typeof parsed.snapshot === 'object'
      ? (parsed.snapshot as Record<string, unknown>)
      : parsed;

  if (!data || typeof data !== 'object') {
    throw new Error('INVALID_BACKUP_FORMAT');
  }

  const completedLessons = Array.isArray(data.completedLessons)
    ? data.completedLessons.filter((x): x is string => typeof x === 'string')
    : [];
  const favorites = Array.isArray(data.favorites)
    ? data.favorites.filter((x): x is string => typeof x === 'string')
    : [];
  const notes =
    data.notes && typeof data.notes === 'object' && !Array.isArray(data.notes)
      ? (data.notes as Record<string, LessonNote>)
      : {};
  const labDrafts =
    data.labDrafts && typeof data.labDrafts === 'object' && !Array.isArray(data.labDrafts)
      ? (data.labDrafts as Record<string, LabDraft>)
      : {};
  const exerciseAttempts =
    data.exerciseAttempts &&
    typeof data.exerciseAttempts === 'object' &&
    !Array.isArray(data.exerciseAttempts)
      ? (data.exerciseAttempts as Record<string, ExerciseAttempt>)
      : {};
  const practiceLog =
    data.practiceLog && typeof data.practiceLog === 'object' && !Array.isArray(data.practiceLog)
      ? (data.practiceLog as Record<string, number>)
      : {};
  const lastLessonId = typeof data.lastLessonId === 'string' ? data.lastLessonId : null;

  return {
    completedLessons: Array.from(new Set(completedLessons)),
    favorites: Array.from(new Set(favorites)),
    notes,
    labDrafts,
    exerciseAttempts,
    practiceLog,
    lastLessonId,
  };
}

export class LocalStorageAdapter implements StorageAdapter {
  readonly mode = 'local-browser' as const;
  private memoryFallback: StudySnapshot = emptySnapshot();

  private read(): StudySnapshot {
    try {
      const stored = window.localStorage.getItem(SNAPSHOT_KEY);
      if (stored) {
        return safeJsonParse<StudySnapshot>(stored, emptySnapshot());
      }
      const legacy = readLegacyV1Snapshot(window.localStorage);
      if (legacy) {
        this.write(legacy);
        return legacy;
      }
      return emptySnapshot();
    } catch {
      return this.memoryFallback;
    }
  }

  private write(snapshot: StudySnapshot): void {
    this.memoryFallback = snapshot;
    try {
      window.localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore quota / private browsing errors
    }
  }

  async getSnapshot(): Promise<StudySnapshot> {
    return this.read();
  }

  async toggleLessonComplete(lessonId: string): Promise<boolean> {
    const snap = this.read();
    const set = new Set(snap.completedLessons);
    const nextState = !set.has(lessonId);
    if (nextState) set.add(lessonId);
    else set.delete(lessonId);
    this.write({ ...snap, completedLessons: Array.from(set) });
    return nextState;
  }

  async toggleFavorite(lessonId: string): Promise<boolean> {
    const snap = this.read();
    const set = new Set(snap.favorites);
    const nextState = !set.has(lessonId);
    if (nextState) set.add(lessonId);
    else set.delete(lessonId);
    this.write({ ...snap, favorites: Array.from(set) });
    return nextState;
  }

  async saveNote(lessonId: string, content: string): Promise<void> {
    const snap = this.read();
    const notes = { ...snap.notes };
    if (content.trim().length === 0) {
      delete notes[lessonId];
    } else {
      notes[lessonId] = {
        lessonId,
        content,
        updatedAt: new Date().toISOString(),
      };
    }
    this.write({ ...snap, notes });
  }

  async saveLabDraft(draft: LabDraft): Promise<void> {
    const snap = this.read();
    this.write({
      ...snap,
      labDrafts: {
        ...snap.labDrafts,
        [draft.slug]: { ...draft, updatedAt: new Date().toISOString() },
      },
    });
  }

  async recordExerciseAttempt(attempt: ExerciseAttempt): Promise<void> {
    const snap = this.read();
    const existing = snap.exerciseAttempts[attempt.exerciseId];
    const next: ExerciseAttempt = {
      ...attempt,
      passed: Boolean(existing?.passed || attempt.passed),
      attemptsCount: (existing?.attemptsCount ?? 0) + 1,
      solvedAt: existing?.solvedAt ?? (attempt.passed ? new Date().toISOString() : undefined),
      updatedAt: new Date().toISOString(),
    };
    this.write({
      ...snap,
      exerciseAttempts: {
        ...snap.exerciseAttempts,
        [attempt.exerciseId]: next,
      },
    });
  }

  async recordPracticeActivity(dateIso?: string): Promise<void> {
    const snap = this.read();
    const key = dateIso ?? new Date().toLocaleDateString('sv-SE');
    this.write({
      ...snap,
      practiceLog: {
        ...snap.practiceLog,
        [key]: (snap.practiceLog[key] ?? 0) + 1,
      },
    });
  }

  async setLastLesson(lessonId: string): Promise<void> {
    const snap = this.read();
    this.write({ ...snap, lastLessonId: lessonId });
  }

  async importSnapshot(snapshot: StudySnapshot): Promise<StudySnapshot> {
    const merged = mergeSnapshots(this.read(), snapshot);
    this.write(merged);
    return merged;
  }

  async clearAll(): Promise<void> {
    this.memoryFallback = emptySnapshot();
    try {
      window.localStorage.removeItem(SNAPSHOT_KEY);
      window.localStorage.removeItem(LEGACY_KEYS.done);
      window.localStorage.removeItem(LEGACY_KEYS.favorites);
      window.localStorage.removeItem(LEGACY_KEYS.notes);
      window.localStorage.removeItem(LEGACY_KEYS.mastery);
      window.localStorage.removeItem(LEGACY_KEYS.practiceLog);
      window.localStorage.removeItem(LEGACY_KEYS.last);
      for (let i = 0; i < FUNDAMENTALS_IDS.length; i++) {
        window.localStorage.removeItem(`${LEGACY_KEYS.draftPrefix}${i}`);
      }
    } catch {
      // ignore storage errors
    }
  }
}
