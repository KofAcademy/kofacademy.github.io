import { ArrowRight, Cpu } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { PageHeader } from '@/components/PageHeader';
import { fundamentalsChallenges, modules } from '@/content/curriculum';
import type { CodeTestCase } from '@/core/types';
import { KofWorkbench } from '@/features/lab/KofWorkbench';

const FREE_SCRATCHPAD_CODE = `main() {
    var nome = "Kof Academy"
    println("Olá, " + nome + "!")
}
`;

export function LabPage() {
  const { locale } = useLocale();
  const { localRuntime } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawSample = searchParams.get('sample') ?? '0';
  const customCode = searchParams.get('code');

  const selectedIndex = useMemo(() => {
    if (customCode !== null) return -1;
    if (rawSample === 'free') return -1;
    const n = Number.parseInt(rawSample, 10);
    if (!Number.isNaN(n) && n >= 0 && n < fundamentalsChallenges.length) return n;
    return 0;
  }, [rawSample, customCode]);

  const activeChallenge = selectedIndex >= 0 ? fundamentalsChallenges[selectedIndex] : null;
  const activeLesson = activeChallenge ? modules[0].lessons[activeChallenge.index] : null;

  const tests = useMemo<CodeTestCase[] | undefined>(() => {
    if (!activeChallenge) return undefined;
    return [
      {
        id: `stdout-${activeChallenge.index}`,
        label:
          locale === 'en'
            ? `Expected console output: ${activeChallenge.expectedSampleOutput}`
            : locale === 'es'
              ? `Salida esperada en consola: ${activeChallenge.expectedSampleOutput}`
              : `Saída esperada no console: ${activeChallenge.expectedSampleOutput}`,
        expectedStdoutContains: activeChallenge.expectedSampleOutput,
      },
    ];
  }, [activeChallenge, locale]);

  const copy = {
    pt: {
      title: 'Laboratório Kof',
      selectLabel: 'Exemplo ou rascunho',
      freeOption: 'Rascunho livre (scratchpad)',
      goToLesson: 'Ir para a aula',
      runtimeWebNote:
        'Executando via interpretador KofLang em Web Worker no navegador (limite de 5s). Sem acesso a arquivos locais, SQLite ou servidores — para o compilador completo, inicie o servidor local em Kof (npm run kof:local).',
      runtimeLocalNote:
        'Conectado ao servidor local escrito em Kof (127.0.0.1) com acesso ao compilador Kof real.',
    },
    en: {
      title: 'Kof Lab',
      selectLabel: 'Example or scratchpad',
      freeOption: 'Free scratchpad',
      goToLesson: 'Open lesson',
      runtimeWebNote:
        'Running via the KofLang interpreter inside a browser Web Worker (5s limit). No local file, SQLite, or HTTP server access — start the local Kof server (npm run kof:local) for the full compiler.',
      runtimeLocalNote:
        'Connected to the local Kof server (127.0.0.1) running the real Kof compiler.',
    },
    es: {
      title: 'Laboratorio Kof',
      selectLabel: 'Ejemplo o borrador',
      freeOption: 'Borrador libre (scratchpad)',
      goToLesson: 'Ir a la lección',
      runtimeWebNote:
        'Ejecutando mediante el intérprete de KofLang en un Web Worker del navegador (límite de 5s). Sin acceso a archivos locales, SQLite ni servidores — inicia el servidor local en Kof (npm run kof:local) para usar el compilador completo.',
      runtimeLocalNote:
        'Conectado al servidor local escrito en Kof (127.0.0.1) con el compilador Kof real.',
    },
  }[locale];

  const handleSelectChange = (value: string) => {
    const next = new URLSearchParams();
    next.set('sample', value);
    setSearchParams(next, { replace: true });
  };

  const draftSlug =
    customCode !== null
      ? 'snippet-custom'
      : activeChallenge
        ? `sample-${activeChallenge.index}`
        : 'free-scratchpad';

  const draftTitle = activeLesson ? activeLesson.titles[locale] : copy.freeOption;
  const starterCode =
    customCode !== null
      ? customCode
      : activeChallenge
        ? activeChallenge.labStarterCode
        : FREE_SCRATCHPAD_CODE;

  return (
    <div className="space-y-8">
      <PageHeader
        title={copy.title}
        subtitle={activeChallenge ? activeChallenge.goal[locale] : copy.freeOption}
        actions={
          <>
            <label className="flex items-center gap-2 text-sm">
              <span className="sr-only">{copy.selectLabel}</span>
              <select
                aria-label={copy.selectLabel}
                value={selectedIndex >= 0 ? String(selectedIndex) : 'free'}
                onChange={(e) => handleSelectChange(e.target.value)}
                className="h-10 max-w-full rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-3 text-sm font-medium text-[var(--ink)] cursor-pointer"
              >
                {fundamentalsChallenges.map((c) => {
                  const l = modules[0].lessons[c.index];
                  return (
                    <option key={c.index} value={String(c.index)}>
                      {String(c.index + 1).padStart(2, '0')} — {l.titles[locale]}
                    </option>
                  );
                })}
                <option value="free">{copy.freeOption}</option>
              </select>
            </label>

            {activeLesson && (
              <Link
                to={`/curso/${activeLesson.id}`}
                className="pressable inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-3.5 text-sm font-medium text-[var(--ink)] no-underline hover:border-[var(--signal)]"
              >
                <span>{copy.goToLesson}</span>
                <ArrowRight className="h-4 w-4 text-[var(--signal)]" aria-hidden="true" />
              </Link>
            )}
          </>
        }
      />

      <KofWorkbench
        key={draftSlug}
        draftSlug={draftSlug}
        draftTitle={draftTitle}
        starterCode={starterCode}
        lessonId={activeLesson?.id}
        exerciseId={activeChallenge ? `lab-check-${activeChallenge.index}` : undefined}
        tests={tests}
      />

      <div className="flex items-start gap-2.5 border-t border-[var(--rule)] pt-4 text-xs text-[var(--ink-muted)]">
        <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[var(--signal)]" aria-hidden="true" />
        <p className="m-0">
          {localRuntime
            ? `${copy.runtimeLocalNote} (${localRuntime.compiler} · ${localRuntime.database})`
            : copy.runtimeWebNote}
        </p>
      </div>
    </div>
  );
}
