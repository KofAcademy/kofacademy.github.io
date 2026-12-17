import { afterEach, describe, expect, it, vi } from 'vitest';
import { KofLocalEngine } from './KofLocalEngine';

describe('KofLocalEngine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('normalizes CRLF output and validates exact/contains test assertions against real Kof output', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          output: 'Linha 1\r\nLinha 2\r\n',
          error: '',
          durationMs: 0,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const engine = new KofLocalEngine('http://127.0.0.1:4321/');
    const results = await engine.runTests('main() { println("Linha 1"); println("Linha 2") }', [
      { id: 't1', label: 'Saída exata', expectedStdoutExact: 'Linha 1\nLinha 2' },
      { id: 't2', label: 'Contém trecho', expectedStdoutContains: 'Linha 2' },
    ]);

    expect(results).toHaveLength(2);
    expect(results[0].passed).toBe(true);
    expect(results[1].passed).toBe(true);
  });

  it('captures compiler errors and passes expectError tests', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: false,
          output: '',
          error: 'snippet.kf:1:10: error: type mismatch [SEM021]\r\n',
          durationMs: 18,
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const engine = new KofLocalEngine('http://127.0.0.1:4321');
    const res = await engine.run({ code: 'main() { Int x = "abc" }' });
    expect(res.ok).toBe(false);
    expect(res.error).toBe('snippet.kf:1:10: error: type mismatch [SEM021]\n');
    expect(res.durationMs).toBe(18);

    const tests = await engine.runTests('main() { Int x = "abc" }', [
      { id: 'err', label: 'Deve falhar na tipagem', expectError: true },
    ]);
    expect(tests[0].passed).toBe(true);
  });

  it('returns LOCAL_SERVER_UNREACHABLE on network failure', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));

    const engine = new KofLocalEngine('http://127.0.0.1:4321');
    const res = await engine.run({ code: 'main() { println(1) }' });
    expect(res.ok).toBe(false);
    expect(res.error).toBe('LOCAL_SERVER_UNREACHABLE');
  });
});
