import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { ExecutionEngine } from '@/core/execution/ExecutionEngine';
import { KofLocalEngine } from '@/core/execution/KofLocalEngine';
import { WebWorkerKofEngine } from '@/core/execution/WebWorkerKofEngine';
import { LocalStorageAdapter } from '@/core/storage/LocalStorageAdapter';
import type { StorageAdapter } from '@/core/storage/StorageAdapter';
import type { StudySnapshot } from '@/core/types';

interface PlatformContextValue {
  storage: StorageAdapter;
  engine: ExecutionEngine;
  snapshot: StudySnapshot;
  refreshSnapshot: () => Promise<void>;
  importBackup: (incoming: StudySnapshot) => Promise<StudySnapshot>;
  resetLocalData: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const EMPTY_SNAPSHOT: StudySnapshot = {
  completedLessons: [],
  favorites: [],
  notes: {},
  labDrafts: {},
  exerciseAttempts: {},
  practiceLog: {},
  lastLessonId: null,
};

function createExecutionEngine(): ExecutionEngine {
  const localApi = import.meta.env.VITE_KOF_LOCAL_API?.trim();
  if (localApi) {
    return new KofLocalEngine(localApi);
  }
  return new WebWorkerKofEngine();
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const storage = useMemo<StorageAdapter>(() => new LocalStorageAdapter(), []);
  const engine = useMemo<ExecutionEngine>(() => createExecutionEngine(), []);
  const [snapshot, setSnapshot] = useState<StudySnapshot>(EMPTY_SNAPSHOT);

  const refreshSnapshot = useCallback(async () => {
    const next = await storage.getSnapshot();
    setSnapshot(next);
  }, [storage]);

  const importBackup = useCallback(
    async (incoming: StudySnapshot) => {
      const merged = await storage.importSnapshot(incoming);
      setSnapshot(merged);
      return merged;
    },
    [storage],
  );

  const resetLocalData = useCallback(async () => {
    await storage.clearAll();
    setSnapshot(EMPTY_SNAPSHOT);
  }, [storage]);

  useEffect(() => {
    void refreshSnapshot();
    return () => engine.stop();
  }, [refreshSnapshot, engine]);

  const value = useMemo<PlatformContextValue>(
    () => ({ storage, engine, snapshot, refreshSnapshot, importBackup, resetLocalData }),
    [storage, engine, snapshot, refreshSnapshot, importBackup, resetLocalData],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}
