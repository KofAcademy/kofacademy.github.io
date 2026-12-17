export type Locale = 'pt' | 'en' | 'es';
export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export type StorageMode = 'local-browser' | 'kof-local-db';
export type RuntimeMode = 'web-worker' | 'kof-local';

export interface LessonNote {
  lessonId: string;
  content: string;
  updatedAt: string;
}

export interface LabDraft {
  slug: string;
  title: string;
  code: string;
  updatedAt: string;
}

export interface ExerciseAttempt {
  exerciseId: string;
  lessonId: string;
  kind: 'quiz' | 'code';
  passed: boolean;
  submittedCode?: string;
  attemptsCount: number;
  solvedAt?: string;
  updatedAt: string;
}

export interface StudySnapshot {
  completedLessons: string[];
  favorites: string[];
  notes: Record<string, LessonNote>;
  labDrafts: Record<string, LabDraft>;
  exerciseAttempts: Record<string, ExerciseAttempt>;
  practiceLog: Record<string, number>;
  lastLessonId: string | null;
}

export interface ExecutionCapabilities {
  supportsFileSystem: boolean;
  supportsDatabase: boolean;
  supportsHttpServer: boolean;
  supportsRealCompiler: boolean;
}

export interface ExecutionRequest {
  code: string;
  timeoutMs?: number;
}

export interface ExecutionResult {
  ok: boolean;
  output: string;
  error?: string;
  durationMs: number;
  timedOut?: boolean;
}

export interface CodeTestCase {
  id: string;
  label: string;
  expectedStdoutContains?: string;
  expectedStdoutExact?: string;
  expectError?: boolean;
}

export interface CodeTestResult {
  testId: string;
  label: string;
  passed: boolean;
  details: string;
}
