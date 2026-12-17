import type {
  CodeTestCase,
  CodeTestResult,
  ExecutionCapabilities,
  ExecutionRequest,
  ExecutionResult,
  RuntimeMode,
} from '../types';

export interface ExecutionEngine {
  readonly mode: RuntimeMode;
  readonly capabilities: ExecutionCapabilities;
  run(request: ExecutionRequest): Promise<ExecutionResult>;
  runTests(code: string, tests: CodeTestCase[]): Promise<CodeTestResult[]>;
  stop(): void;
}
