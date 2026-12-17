import type {
  CodeTestCase,
  CodeTestResult,
  ExecutionCapabilities,
  ExecutionRequest,
  ExecutionResult,
} from '../types';
import type { ExecutionEngine } from './ExecutionEngine';

const KOF_INTERPRETER_URL =
  'https://esm.sh/gh/KofLang/koflang.github.io@5afdc831ce625d8e4b987962f265cd87f1e267ca/es2022/src/lib/kof-interpreter.ts.bundle.mjs';

const MAX_OUTPUT_CHARS = 50_000;

export class WebWorkerKofEngine implements ExecutionEngine {
  readonly mode = 'web-worker' as const;
  readonly capabilities: ExecutionCapabilities = {
    supportsFileSystem: false,
    supportsDatabase: false,
    supportsHttpServer: false,
    supportsRealCompiler: false,
  };

  private moduleUrl: string | null = null;
  private activeWorker: Worker | null = null;
  private activeWorkerUrl: string | null = null;
  private activeTimer: ReturnType<typeof setTimeout> | null = null;

  stop(): void {
    if (this.activeTimer) {
      clearTimeout(this.activeTimer);
      this.activeTimer = null;
    }
    if (this.activeWorker) {
      this.activeWorker.terminate();
      this.activeWorker = null;
    }
    if (this.activeWorkerUrl) {
      URL.revokeObjectURL(this.activeWorkerUrl);
      this.activeWorkerUrl = null;
    }
  }

  private async ensureInterpreterModule(): Promise<string> {
    if (this.moduleUrl) return this.moduleUrl;
    const response = await fetch(KOF_INTERPRETER_URL, {
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) {
      throw new Error('INTERPRETER_LOAD_FAILED');
    }
    const bytes = await response.arrayBuffer();
    this.moduleUrl = URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
    return this.moduleUrl;
  }

  async run(request: ExecutionRequest): Promise<ExecutionResult> {
    this.stop();
    const startedAt = performance.now();
    const timeoutMs = request.timeoutMs ?? 5_000;

    if (!request.code.trim()) {
      return {
        ok: false,
        output: '',
        error: 'EMPTY_SOURCE',
        durationMs: 0,
      };
    }

    let moduleUrl: string;
    try {
      moduleUrl = await this.ensureInterpreterModule();
    } catch {
      return {
        ok: false,
        output: '',
        error: 'INTERPRETER_LOAD_FAILED',
        durationMs: Math.round(performance.now() - startedAt),
      };
    }

    return new Promise<ExecutionResult>((resolve) => {
      const workerSource = `self.onmessage = async ({ data }) => {
        try {
          const { runKof } = await import("${moduleUrl}");
          postMessage({ ready: true });
          const r = await runKof(data);
          postMessage({
            done: true,
            ok: !r.error,
            output: String(r.output || '').slice(0, ${MAX_OUTPUT_CHARS}),
            error: r.error ? String(r.error).slice(0, ${MAX_OUTPUT_CHARS}) : undefined
          });
        } catch (err) {
          postMessage({ done: true, ok: false, output: '', error: 'INTERPRETER_LOAD_FAILED' });
        }
      };`;

      const workerUrl = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
      const worker = new Worker(workerUrl, { type: 'module' });
      this.activeWorker = worker;
      this.activeWorkerUrl = workerUrl;

      const finish = (result: ExecutionResult) => {
        this.stop();
        resolve(result);
      };

      this.activeTimer = setTimeout(() => {
        finish({
          ok: false,
          output: '',
          error: 'INTERPRETER_LOAD_FAILED',
          durationMs: Math.round(performance.now() - startedAt),
        });
      }, 30_000);

      worker.onerror = () => {
        finish({
          ok: false,
          output: '',
          error: 'INTERPRETER_LOAD_FAILED',
          durationMs: Math.round(performance.now() - startedAt),
        });
      };

      worker.onmessage = ({ data }) => {
        if (data?.ready) {
          if (this.activeTimer) clearTimeout(this.activeTimer);
          this.activeTimer = setTimeout(() => {
            finish({
              ok: false,
              output: '',
              error: 'TIMEOUT',
              timedOut: true,
              durationMs: Math.round(performance.now() - startedAt),
            });
          }, timeoutMs);
          return;
        }
        if (data?.done) {
          finish({
            ok: Boolean(data.ok),
            output: data.output ?? '',
            error: data.error,
            durationMs: Math.round(performance.now() - startedAt),
          });
        }
      };

      worker.postMessage(request.code);
    });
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
            ? 'Saída exata validada.'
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
            ? 'Saída contém o resultado esperado.'
            : `A saída deveria conter "${tc.expectedStdoutContains}".`,
        };
      }

      return {
        testId: tc.id,
        label: tc.label,
        passed: result.ok,
        details: 'Executado com sucesso.',
      };
    });
  }
}
