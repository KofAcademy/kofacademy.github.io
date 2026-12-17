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
import { KofLocalStorageAdapter } from '@/core/storage/KofLocalStorageAdapter';
import { LocalStorageAdapter } from '@/core/storage/LocalStorageAdapter';
import type { StorageAdapter } from '@/core/storage/StorageAdapter';
import type { StudySnapshot } from '@/core/types';

export interface LocalRuntimeInfo {
  baseUrl: string;
  compiler: string;
  database: string;
}

interface PlatformContextValue {
  storage: StorageAdapter;
  engine: ExecutionEngine;
  snapshot: StudySnapshot;
  localRuntime: LocalRuntimeInfo | null;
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

async function probeLocalKofServer(): Promise<LocalRuntimeInfo | null> {
  const explicitUrl = import.meta.env.VITE_KOF_LOCAL_API?.trim();
  const candidates: string[] = [];

  if (explicitUrl) {
    candidates.push(explicitUrl.replace(/\/$/, ''));
  }

  // Auto-detect when served directly by server/academy.kf on localhost/127.0.0.1
  if (
    typeof window !== 'undefined' &&
    (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')
  ) {
    candidates.push('');
    if (window.location.port !== '4321') {
      candidates.push('http://127.0.0.1:4321');
    }
  }

  for (const base of candidates) {
    try {
      const res = await fetch(`${base}/api/health`, {
        signal: AbortSignal.timeout(1_200),
      });
      if (!res.ok) continue;
      const json = (await res.json()) as {
        ok?: boolean;
        runtime?: string;
        compiler?: string;
        database?: string;
      };
      if (json.ok && json.runtime === 'kof-local') {
        return {
          baseUrl: base,
          compiler: json.compiler ?? 'kof',
          database: json.database ?? 'sqlite',
        };
      }
    } catch {
      // Not running on this candidate
    }
  }

  return null;
}

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [localRuntime, setLocalRuntime] = useState<LocalRuntimeInfo | null>(null);

  const storage = useMemo<StorageAdapter>(
    () =>
      localRuntime ? new KofLocalStorageAdapter(localRuntime.baseUrl) : new LocalStorageAdapter(),
    [localRuntime],
  );

  const engine = useMemo<ExecutionEngine>(
    () => (localRuntime ? new KofLocalEngine(localRuntime.baseUrl) : new WebWorkerKofEngine()),
    [localRuntime],
  );

  const [snapshot, setSnapshot] = useState<StudySnapshot>(EMPTY_SNAPSHOT);

  useEffect(() => {
    let active = true;
    void probeLocalKofServer().then((info) => {
      if (active && info) {
        setLocalRuntime(info);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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
    () => ({
      storage,
      engine,
      snapshot,
      localRuntime,
      refreshSnapshot,
      importBackup,
      resetLocalData,
    }),
    [storage, engine, snapshot, localRuntime, refreshSnapshot, importBackup, resetLocalData],
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}
