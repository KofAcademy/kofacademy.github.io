import type { ExerciseAttempt, LabDraft, StorageMode, StudySnapshot } from '../types';

export interface StorageAdapter {
  readonly mode: StorageMode;
  getSnapshot(): Promise<StudySnapshot>;
  toggleLessonComplete(lessonId: string): Promise<boolean>;
  toggleFavorite(lessonId: string): Promise<boolean>;
  saveNote(lessonId: string, content: string): Promise<void>;
  saveLabDraft(draft: LabDraft): Promise<void>;
  recordExerciseAttempt(attempt: ExerciseAttempt): Promise<void>;
  recordPracticeActivity(dateIso?: string): Promise<void>;
  setLastLesson(lessonId: string): Promise<void>;
  importSnapshot(snapshot: StudySnapshot): Promise<StudySnapshot>;
  clearAll(): Promise<void>;
}
