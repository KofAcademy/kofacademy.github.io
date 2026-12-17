import type {
  CodeTestCase,
  CodeTestResult,
  ExecutionCapabilities,
  ExecutionRequest,
  ExecutionResult,
} from '../types';
import type { ExecutionEngine } from './ExecutionEngine';

/**
 * Adapter para o servidor local escrito em Kof (`server/academy.kf`).
 * Executa código no compilador Kof real (JVM / SQLite / kof.io / web.app).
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

    if (!request.code.trim()) {
      return {
        ok: false,
        output: '',
        error: 'EMPTY_SOURCE',
        durationMs: 0,
      };
    }

    try {
      const response = await fetch(`${this.baseUrl}/api/kof/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: request.code }),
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

      const payload = (await response.json()) as Partial<ExecutionResult>;
      const normalizedOutput = (payload.output ?? '').replace(/\r\n/g, '\n');
      const normalizedError = payload.error ? payload.error.replace(/\r\n/g, '\n') : undefined;
      return {
        ok: Boolean(payload.ok),
        output: normalizedOutput,
        error: normalizedError,
        durationMs:
          typeof payload.durationMs === 'number' && payload.durationMs > 0
            ? payload.durationMs
            : Math.round(performance.now() - startedAt),
      };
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
    const result = await this.run({ code });
    const normalizedOut = result.output.trim();

    return tests.map((tc) => {
      if (tc.expectError) {
        const passed = !result.ok;
        return {
          testId: tc.id,
          label: tc.label,
          passed,
          details: passed ? 'Erro esperado capturado.' : 'Era esperado um erro na execução.',
        };
      }
      if (!result.ok) {
        return {
          testId: tc.id,
          label: tc.label,
          passed: false,
          details: result.error ?? 'Falha na execução.',
        };
      }
      if (tc.expectedStdoutExact !== undefined) {
        const passed = normalizedOut === tc.expectedStdoutExact.trim();
        return {
          testId: tc.id,
          label: tc.label,
          passed,
          details: passed
            ? 'Saída exata validada pelo compilador Kof.'
            : `Esperado "${tc.expectedStdoutExact.trim()}", obtido "${normalizedOut}".`,
        };
      }
      if (tc.expectedStdoutContains !== undefined) {
        const passed = normalizedOut.includes(tc.expectedStdoutContains);
        return {
          testId: tc.id,
          label: tc.label,
          passed,
          details: passed
            ? 'Saída validada pelo compilador Kof.'
            : `A saída deveria conter "${tc.expectedStdoutContains}".`,
        };
      }
      return {
        testId: tc.id,
        label: tc.label,
        passed: result.ok,
        details: 'Executado com sucesso no compilador Kof.',
      };
    });
  }
}
