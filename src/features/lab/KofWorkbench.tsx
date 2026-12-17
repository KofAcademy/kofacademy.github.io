import {
  CheckCircle2,
  Copy,
  FlaskConical,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Square,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import type { CodeTestCase, CodeTestResult } from '@/core/types';
import { KofEditor } from './KofEditor';

interface KofWorkbenchProps {
  draftSlug: string;
  draftTitle: string;
  starterCode: string;
  lessonId?: string;
  exerciseId?: string;
  tests?: CodeTestCase[];
  compact?: boolean;
  fileName?: string;
}

export function KofWorkbench({
  draftSlug,
  draftTitle,
  starterCode,
  lessonId,
  exerciseId,
  tests,
  compact = false,
  fileName = 'main.kf',
}: KofWorkbenchProps) {
  const { locale } = useLocale();
  const { engine, storage, snapshot, refreshSnapshot } = usePlatform();

  const savedDraftCode = snapshot.labDrafts[draftSlug]?.code;
  const [code, setCode] = useState<string>(savedDraftCode ?? starterCode);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [testResults, setTestResults] = useState<CodeTestResult[] | null>(null);
  const [saveLabel, setSaveLabel] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [copied, setCopied] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = {
    pt: {
      run: 'Executar',
      stop: 'Parar',
      verify: 'Testar saída',
      console: 'Console',
      clear: 'Limpar',
      copyBtn: 'Copiar',
      copiedBtn: 'Copiado',
      resetBtn: 'Restaurar',
      resetConfirm: 'Substituir seu rascunho pelo código inicial?',
      expand: 'Tela cheia',
      collapse: 'Sair da tela cheia',
      idleConsole: 'Pressione Executar ou Ctrl + Enter.',
      runningConsole: 'Executando código Kof…',
      noOutput: 'Concluído sem saída no console.',
      saved: 'Rascunho salvo',
      saving: 'Salvando…',
      errors: {
        EMPTY_SOURCE: 'Escreva um programa Kof antes de executar.',
        INTERPRETER_LOAD_FAILED:
          'Não foi possível carregar o interpretador. Verifique sua conexão e tente novamente.',
        TIMEOUT: 'Limite de 5 segundos atingido (possível loop infinito).',
        LOCAL_SERVER_UNREACHABLE:
          'Servidor local Kof indisponível em 127.0.0.1. Inicie o servidor local e tente novamente.',
      } as Record<string, string>,
      testsPassed: 'Todos os testes passaram!',
      testsFailed: 'Alguns testes falharam — revise o código e tente novamente.',
    },
    en: {
      run: 'Run',
      stop: 'Stop',
      verify: 'Verify output',
      console: 'Console',
      clear: 'Clear',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      resetBtn: 'Reset',
      resetConfirm: 'Replace your draft with the starter code?',
      expand: 'Fullscreen',
      collapse: 'Exit fullscreen',
      idleConsole: 'Press Run or Ctrl + Enter.',
      runningConsole: 'Running Kof code…',
      noOutput: 'Finished with no console output.',
      saved: 'Draft saved',
      saving: 'Saving…',
      errors: {
        EMPTY_SOURCE: 'Write a Kof program before running.',
        INTERPRETER_LOAD_FAILED:
          'Could not load the interpreter. Check your connection and try again.',
        TIMEOUT: '5-second execution limit reached (possible infinite loop).',
        LOCAL_SERVER_UNREACHABLE:
          'Local Kof server is unreachable on 127.0.0.1. Start the local server and retry.',
      } as Record<string, string>,
      testsPassed: 'All tests passed!',
      testsFailed: 'Some tests failed — adjust your code and try again.',
    },
    es: {
      run: 'Ejecutar',
      stop: 'Detener',
      verify: 'Probar salida',
      console: 'Consola',
      clear: 'Limpiar',
      copyBtn: 'Copiar',
      copiedBtn: 'Copiado',
      resetBtn: 'Restaurar',
      resetConfirm: '¿Reemplazar tu borrador con el código inicial?',
      expand: 'Pantalla completa',
      collapse: 'Salir de pantalla completa',
      idleConsole: 'Pulsa Ejecutar o Ctrl + Enter.',
      runningConsole: 'Ejecutando código Kof…',
      noOutput: 'Finalizado sin salida en la consola.',
      saved: 'Borrador guardado',
      saving: 'Guardando…',
      errors: {
        EMPTY_SOURCE: 'Escribe un programa en Kof antes de ejecutar.',
        INTERPRETER_LOAD_FAILED:
          'No se pudo cargar el intérprete. Comprueba tu conexión e inténtalo de nuevo.',
        TIMEOUT: 'Se alcanzó el límite de 5 segundos (posible bucle infinito).',
        LOCAL_SERVER_UNREACHABLE:
          'Servidor local Kof no disponible en 127.0.0.1. Inícialo e inténtalo de nuevo.',
      } as Record<string, string>,
      testsPassed: '¡Todas las pruebas pasaron!',
      testsFailed: 'Algunas pruebas fallaron — revisa el código e inténtalo de nuevo.',
    },
  }[locale];

  useEffect(() => {
    setCode(savedDraftCode ?? starterCode);
    setOutput('');
    setErrorText(null);
    setDurationMs(null);
    setTestResults(null);
    setSaveLabel('idle');
  }, [draftSlug, starterCode]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFullscreen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [fullscreen]);

  const handleCodeChange = useCallback(
    (next: string) => {
      setCode(next);
      setSaveLabel('saving');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        void storage
          .saveLabDraft({
            slug: draftSlug,
            title: draftTitle,
            code: next,
            updatedAt: new Date().toISOString(),
          })
          .then(() => {
            setSaveLabel('saved');
            return refreshSnapshot();
          });
      }, 400);
    },
    [draftSlug, draftTitle, storage, refreshSnapshot],
  );

  const handleStop = useCallback(() => {
    engine.stop();
    setRunning(false);
  }, [engine]);

  const handleRun = useCallback(async () => {
    if (running) {
      handleStop();
      return;
    }
    setRunning(true);
    setErrorText(null);
    setTestResults(null);
    setDurationMs(null);
    setOutput(copy.runningConsole);

    const res = await engine.run({ code, timeoutMs: 5_000 });
    setRunning(false);
    setDurationMs(res.durationMs);

    if (res.ok) {
      setOutput(res.output || copy.noOutput);
      setErrorText(null);
    } else {
      const friendly = (res.error && copy.errors[res.error]) || res.error || 'Erro desconhecido.';
      setErrorText(friendly);
      setOutput(res.output);
    }
  }, [running, handleStop, copy.runningConsole, copy.noOutput, copy.errors, engine, code]);

  const handleVerify = useCallback(async () => {
    if (!tests || tests.length === 0) return;
    if (running) {
      handleStop();
      return;
    }
    setRunning(true);
    setErrorText(null);
    setOutput(copy.runningConsole);

    const results = await engine.runTests(code, tests);
    setRunning(false);
    setTestResults(results);

    const allPassed = results.length > 0 && results.every((r) => r.passed);
    setOutput(allPassed ? copy.testsPassed : copy.testsFailed);

    if (lessonId && exerciseId) {
      await storage.recordPracticeActivity();
      await storage.recordExerciseAttempt({
        exerciseId,
        lessonId,
        kind: 'code',
        passed: allPassed,
        submittedCode: code,
        attemptsCount: 1,
        updatedAt: new Date().toISOString(),
      });
      await refreshSnapshot();
    }
  }, [
    tests,
    running,
    handleStop,
    copy.runningConsole,
    copy.testsPassed,
    copy.testsFailed,
    engine,
    code,
    lessonId,
    exerciseId,
    storage,
    refreshSnapshot,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleReset = () => {
    if (window.confirm(copy.resetConfirm)) {
      handleCodeChange(starterCode);
      setTestResults(null);
      setErrorText(null);
      setOutput('');
    }
  };

  const wrapperClass = fullscreen
    ? 'fixed inset-0 z-50 flex flex-col bg-[var(--paper)] p-3 sm:p-5 overflow-auto'
    : 'space-y-3';

  return (
    <div className={wrapperClass}>
      <div
        className={`grid grid-cols-1 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] ${
          compact ? '' : 'lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'
        } ${fullscreen ? 'flex-1 min-h-0' : ''}`}
      >
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--bench-rule)] bg-[var(--bench-bar)] px-3 py-2 text-[var(--bench-ink)]">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs font-semibold">{fileName}</span>
              {saveLabel !== 'idle' && (
                <span className="text-[11px] text-[var(--bench-muted)]">
                  {saveLabel === 'saving' ? copy.saving : copy.saved}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {tests && tests.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleVerify()}
                  className="pressable inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--bench-ink)] hover:border-[var(--bench-console)] cursor-pointer"
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.verify}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setFullscreen((prev) => !prev)}
                aria-label={fullscreen ? copy.collapse : copy.expand}
                title={fullscreen ? copy.collapse : copy.expand}
                className="pressable inline-flex min-h-8 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] px-2 text-xs text-[var(--bench-ink)] hover:border-[var(--bench-console)] cursor-pointer"
              >
                {fullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleRun()}
                className={`pressable inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] px-3 py-1 font-mono text-xs font-bold cursor-pointer ${
                  running
                    ? 'bg-[var(--mark)] text-[var(--ink-inverse)]'
                    : 'bg-[var(--bench-console)] text-[var(--bench-bg)]'
                }`}
              >
                {running ? (
                  <>
                    <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>{copy.stop}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>{copy.run}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <KofEditor
            value={code}
            onChange={handleCodeChange}
            onRun={() => void handleRun()}
            minHeight={fullscreen ? '480px' : compact ? '230px' : '380px'}
          />
        </div>

        <div
          className={`flex min-w-0 flex-col bg-[var(--bench-bg)] ${
            compact
              ? 'border-t border-[var(--bench-rule)]'
              : 'border-t border-[var(--bench-rule)] lg:border-t-0 lg:border-l'
          }`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--bench-rule)] bg-[var(--bench-bar)] px-3.5 py-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--bench-ink)]">
                {copy.console}
              </span>
              {durationMs !== null && (
                <span className="tabular-nums font-mono text-[11px] text-[var(--bench-muted)]">
                  {durationMs} ms
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                handleStop();
                setOutput('');
                setErrorText(null);
                setDurationMs(null);
                setTestResults(null);
              }}
              className="pressable inline-flex min-h-7 items-center gap-1 rounded-[var(--radius-xs)] px-2 text-xs font-medium text-[var(--bench-muted)] hover:text-[var(--bench-ink)] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.clear}</span>
            </button>
          </div>

          <pre
            role="status"
            aria-live="polite"
            className="m-0 flex-1 min-h-36 max-h-80 overflow-auto bg-[var(--bench-bg)] p-4 font-mono text-sm whitespace-pre-wrap break-words text-[var(--bench-console)]"
          >
            {errorText ? (
              <span className="text-[var(--err-ink)]">{errorText}</span>
            ) : output ? (
              output
            ) : (
              <span className="text-[var(--bench-muted)]">{copy.idleConsole}</span>
            )}
          </pre>

          {testResults && testResults.length > 0 && (
            <ul className="m-0 list-none divide-y divide-[var(--bench-rule)] border-t border-[var(--bench-rule)] bg-[var(--bench-bar)] p-0">
              {testResults.map((res) => (
                <li key={res.testId} className="flex items-start gap-2.5 px-3.5 py-2.5 text-xs">
                  {res.passed ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--bench-console)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--err-ink)]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--bench-ink)]">{res.label}</div>
                    <div className="text-[var(--bench-muted)]">{res.details}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--bench-rule)] bg-[var(--bench-bar)] px-3 py-2">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="pressable inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] px-2.5 text-xs font-medium text-[var(--bench-ink)] hover:border-[var(--bench-console)] cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copied ? copy.copiedBtn : copy.copyBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="pressable inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] px-2.5 text-xs font-medium text-[var(--bench-ink)] hover:border-[var(--bench-console)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.resetBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
