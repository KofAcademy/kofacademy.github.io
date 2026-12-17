import type {
  CodeTestCase,
  CodeTestResult,
  ExecutionCapabilities,
  ExecutionRequest,
  ExecutionResult,
} from '../types';
import type { ExecutionEngine } from './ExecutionEngine';

/**
 * Adapter para o servidor local escrito em Kof (Fase 4 — web.app() + kof.db + kof.io).
 * Escuta estritamente em 127.0.0.1 para executar código no compilador Kof real.
 */
export class KofLocalEngine implements ExecutionEngine {
  readonly mode = 'kof-local' as const;
  readonly capabilities: ExecutionCapabilities = {
    supportsFileSystem: true,
    supportsDatabase: true,
    supportsHttpServer: true,
    supportsRealCompiler: true,
  };

  private abortController: AbortController | null = null;
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  stop(): void {
    this.abortController?.abort();
    this.abortController = null;
  }

  async run(request: ExecutionRequest): Promise<ExecutionResult> {
    this.stop();
    const controller = new AbortController();
    this.abortController = controller;
    const startedAt = performance.now();

    try {
      const response = await fetch(`${this.baseUrl}/api/kof/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: controller.signal,
      });

      if (!response.ok) {
        return {
          ok: false,
          output: '',
          error: `HTTP ${response.status}`,
          durationMs: Math.round(performance.now() - startedAt),
        };
      }

      return (await response.json()) as ExecutionResult;
    } catch {
      return {
        ok: false,
        output: '',
        error: 'LOCAL_SERVER_UNREACHABLE',
        durationMs: Math.round(performance.now() - startedAt),
      };
    } finally {
      this.abortController = null;
    }
  }

  async runTests(code: string, tests: CodeTestCase[]): Promise<CodeTestResult[]> {
    const response = await fetch(`${this.baseUrl}/api/kof/test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, tests }),
    });
    if (!response.ok) {
      return tests.map((tc) => ({
        testId: tc.id,
        label: tc.label,
        passed: false,
        details: `HTTP ${response.status}`,
      }));
    }
    return (await response.json()) as CodeTestResult[];
  }
}
