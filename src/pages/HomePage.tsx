import { ArrowRight, Check, Play, Square, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { ProgressBar } from '@/components/ProgressBar';
import {
  allCourseLessons,
  findChallengeByLessonId,
  fundamentalsChallenges,
  getNextRecommendedLesson,
  modules,
  projects,
} from '@/content/curriculum';

const DEMO_FILES = [
  {
    name: 'ola.kf',
    sampleIndex: 0,
    code: `main() {\n    println("Olá, Kof!")\n}`,
  },
  {
    name: 'positivo.kf',
    sampleIndex: 1,
    code: `Bool positivo(Int x) = x > 0\n\nmain() {\n    println(positivo(7))\n    println(positivo(0))\n}`,
  },
  {
    name: 'notas.kf',
    sampleIndex: 8,
    code: `Bool passou(Int n) = n >= 7\n\nmain() {\n    var notas = listOf(5, 7, 9)\n    if (passou(notas.get(1))) {\n        println("Aprovado")\n    }\n}`,
  },
] as const;

export function HomePage() {
  const { locale, messages } = useLocale();
  const { engine, snapshot, localRuntime } = usePlatform();

  const [demoIdx, setDemoIdx] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);
  const [demoOut, setDemoOut] = useState<string | null>(null);
  const [demoMs, setDemoMs] = useState<number | null>(null);
  const [demoErr, setDemoErr] = useState(false);

  const doneSet = new Set(snapshot.completedLessons);
  const completedCourseCount = allCourseLessons.filter((l) => doneSet.has(l.id)).length;
  const completedProjectsCount = projects.filter((p) => doneSet.has(p.id)).length;
  const solvedChallengesCount = fundamentalsChallenges.filter(
    (c) => snapshot.exerciseAttempts[c.exerciseId]?.passed,
  ).length;

  const nextLesson = getNextRecommendedLesson(snapshot.completedLessons, snapshot.lastLessonId);
  const nextModule = modules[nextLesson.moduleIndex];
  const nextChallenge = findChallengeByLessonId(nextLesson.id);
  const isReturning = Boolean(snapshot.lastLessonId) || completedCourseCount > 0;
  const nextIsDone = doneSet.has(nextLesson.id);

  const primaryCtaLabel = nextIsDone
    ? messages.home.reviewCta
    : isReturning
      ? messages.home.continueCta
      : messages.home.startCta;

  const activeDemo = DEMO_FILES[demoIdx];

  const copy = {
    pt: {
      folio: 'Curso Completo de Kof — 16 módulos, 85 leituras, 5 projetos',
      heroFresh: 'Aprenda Kof direto no código.',
      heroSubFresh:
        'Leituras graduais, desafios rápidos e laboratório no navegador sem criar conta.',
      runDemo: 'Executar',
      stopDemo: 'Parar',
      demoPrompt: 'Clique em Executar para rodar Kof neste navegador.',
      demoRunning: 'Executando…',
      editInLab: 'Editar no laboratório',
      fundamentalsLead: 'Nove lições curtas com código, desafio imediato e prática guiada.',
      syllabusTitle: 'Mapa dos 16 módulos',
      syllabusLead: 'Da sintaxe básica até SQLite, servidores HTTP, testes unitários e DevOps.',
      nextBadge: 'Próxima',
      demoTabsLabel: 'Exemplos Kof',
    },
    en: {
      folio: 'Complete Kof Course — 16 modules, 85 readings, 5 projects',
      heroFresh: 'Learn Kof straight through code.',
      heroSubFresh:
        'Structured readings, quick challenges, and an in-browser lab with no sign-up required.',
      runDemo: 'Run',
      stopDemo: 'Stop',
      demoPrompt: 'Press Run to execute Kof right in this browser.',
      demoRunning: 'Running…',
      editInLab: 'Edit in lab',
      fundamentalsLead: 'Nine concise lessons with code examples, quick checks, and guided practice.',
      syllabusTitle: 'All 16 modules',
      syllabusLead: 'From syntax basics to SQLite, HTTP servers, unit testing, and DevOps.',
      nextBadge: 'Up next',
      demoTabsLabel: 'Kof examples',
    },
    es: {
      folio: 'Curso Completo de Kof — 16 módulos, 85 lecturas, 5 proyectos',
      heroFresh: 'Aprende Kof directo en el código.',
      heroSubFresh:
        'Lecturas estructuradas, desafíos rápidos y laboratorio en el navegador sin crear cuenta.',
      runDemo: 'Ejecutar',
      stopDemo: 'Detener',
      demoPrompt: 'Pulsa Ejecutar para correr Kof en este navegador.',
      demoRunning: 'Ejecutando…',
      editInLab: 'Editar en el laboratorio',
      fundamentalsLead: 'Nueve lecciones breves con código, desafío inmediato y práctica guiada.',
      syllabusTitle: 'Mapa de los 16 módulos',
      syllabusLead: 'Desde la sintaxis básica hasta SQLite, servidores HTTP, pruebas y DevOps.',
      nextBadge: 'Siguiente',
      demoTabsLabel: 'Ejemplos de Kof',
    },
  }[locale];

  const handleRunDemo = async () => {
    if (demoRunning) {
      engine.stop();
      setDemoRunning(false);
      return;
    }
    setDemoRunning(true);
    setDemoErr(false);
    setDemoOut(copy.demoRunning);
    setDemoMs(null);
    const res = await engine.run({ code: activeDemo.code, timeoutMs: 5_000 });
    setDemoRunning(false);
    setDemoMs(res.durationMs);
    if (res.ok) {
      setDemoOut(res.output || '—');
      setDemoErr(false);
    } else {
      setDemoOut(res.error ?? 'Erro ao executar.');
      setDemoErr(true);
    }
  };

  const handlePickDemo = (index: number) => {
    engine.stop();
    setDemoRunning(false);
    setDemoIdx(index);
    setDemoOut(null);
    setDemoMs(null);
    setDemoErr(false);
  };

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Band 1: Open editorial opening + live executable Kof bench */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start xl:gap-14">
        <div className="min-w-0 space-y-6">
          <p className="m-0 border-b border-[var(--rule)] pb-3 text-xs font-medium text-[var(--ink-muted)]">
            {isReturning
              ? `${messages.home.nextLessonLabel}: ${nextModule.code} ${nextModule.titles[locale]}`
              : copy.folio}
          </p>

          <div className="space-y-4">
            <h1 className="m-0 max-w-[16ch] text-4xl font-extrabold text-[var(--ink)] sm:text-5xl lg:text-[3.5rem]">
              {isReturning ? nextLesson.titles[locale] : copy.heroFresh}
            </h1>
            <p className="m-0 max-w-[52ch] text-base text-[var(--ink-2)] sm:text-lg">
              {isReturning
                ? nextChallenge
                  ? nextChallenge.goal[locale]
                  : nextModule.hints[locale]
                : copy.heroSubFresh}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              to={`/curso/${nextLesson.id}`}
              className="pressable inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--signal)] px-5 py-2.5 text-sm font-semibold text-[var(--signal-ink)] no-underline hover:bg-[var(--signal-hover)]"
            >
              <span>{primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/curso"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[var(--ink)] underline decoration-[var(--rule-strong)] decoration-2 underline-offset-4 hover:decoration-[var(--signal)]"
            >
              <span>{messages.home.viewAllModules}</span>
            </Link>
          </div>

          {/* Hairline-divided figures directly on paper — no floating stat cards */}
          <dl className="m-0 grid grid-cols-3 border-t border-[var(--rule)] pt-5">
            <div className="pr-2.5 sm:pr-6">
              <dt className="truncate text-[11px] text-[var(--ink-muted)] sm:text-xs">
                {messages.home.lessonsLabel}
              </dt>
              <dd className="tabular-nums m-0 mt-1 mb-2 text-lg font-bold text-[var(--ink)] sm:text-2xl">
                {completedCourseCount}
                <span className="text-xs font-normal text-[var(--ink-muted)] sm:text-sm">
                  /{allCourseLessons.length}
                </span>
              </dd>
              <ProgressBar
                value={completedCourseCount}
                max={allCourseLessons.length}
                label={messages.home.lessonsLabel}
                size="sm"
              />
            </div>

            <div className="border-l border-[var(--rule)] px-2.5 sm:px-6">
              <dt className="truncate text-[11px] text-[var(--ink-muted)] sm:text-xs">
                {messages.home.challengesLabel}
              </dt>
              <dd className="tabular-nums m-0 mt-1 mb-2 text-lg font-bold text-[var(--ink)] sm:text-2xl">
                {solvedChallengesCount}
                <span className="text-xs font-normal text-[var(--ink-muted)] sm:text-sm">
                  /{fundamentalsChallenges.length}
                </span>
              </dd>
              <ProgressBar
                value={solvedChallengesCount}
                max={fundamentalsChallenges.length}
                label={messages.home.challengesLabel}
                size="sm"
                tone="accent"
              />
            </div>

            <div className="border-l border-[var(--rule)] pl-2.5 sm:pl-6">
              <dt className="truncate text-[11px] text-[var(--ink-muted)] sm:text-xs">
                {messages.home.projectsLabel}
              </dt>
              <dd className="tabular-nums m-0 mt-1 mb-2 text-lg font-bold text-[var(--ink)] sm:text-2xl">
                {completedProjectsCount}
                <span className="text-xs font-normal text-[var(--ink-muted)] sm:text-sm">
                  /{projects.length}
                </span>
              </dd>
              <ProgressBar
                value={completedProjectsCount}
                max={projects.length}
                label={messages.home.projectsLabel}
                size="sm"
              />
            </div>
          </dl>
        </div>

        {/* Live runnable Kof workbench instrument */}
        <div className="min-w-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--bench-rule)] bg-[var(--bench-bg)] text-[var(--bench-ink)]">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--bench-rule)] bg-[var(--bench-bar)] px-2">
            <div role="tablist" aria-label={copy.demoTabsLabel} className="flex min-w-0 items-stretch overflow-x-auto">
              {DEMO_FILES.map((file, idx) => {
                const active = idx === demoIdx;
                return (
                  <button
                    key={file.name}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handlePickDemo(idx)}
                    className={`shrink-0 border-b-2 px-2.5 py-2.5 font-mono text-xs transition-colors cursor-pointer sm:px-3 ${
                      active
                        ? 'border-[var(--bench-console)] text-[var(--bench-ink)] font-semibold'
                        : 'border-transparent text-[var(--bench-muted)] hover:text-[var(--bench-ink)]'
                    }`}
                  >
                    {file.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => void handleRunDemo()}
              className={`pressable my-1.5 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--radius-xs)] px-3 font-mono text-xs font-semibold cursor-pointer ${
                demoRunning
                  ? 'bg-[var(--mark)] text-[var(--ink-inverse)]'
                  : 'bg-[var(--bench-console)] text-[var(--bench-bg)]'
              }`}
            >
              {demoRunning ? (
                <>
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>{copy.stopDemo}</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                  <span>{copy.runDemo}</span>
                </>
              )}
            </button>
          </div>

          <pre className="m-0 min-h-44 overflow-x-auto p-5 text-[13.5px] leading-relaxed text-[var(--bench-ink)]">
            <code>{activeDemo.code}</code>
          </pre>

          <div className="border-t border-[var(--bench-rule)] bg-[var(--bench-bar)]/70 px-5 py-3.5">
            <div className="flex items-center justify-between gap-2 pb-1.5 font-mono text-[11px] text-[var(--bench-muted)]">
              <span>stdout</span>
              {demoMs !== null && <span className="tabular-nums">{demoMs} ms</span>}
            </div>
            <pre
              role="status"
              aria-live="polite"
              className={`m-0 min-h-6 whitespace-pre-wrap font-mono text-xs ${
                demoErr
                  ? 'text-[var(--err-ink)]'
                  : demoOut
                    ? 'text-[var(--bench-console)]'
                    : 'text-[var(--bench-muted)]'
              }`}
            >
              {demoOut ?? copy.demoPrompt}
            </pre>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--bench-rule)] px-5 py-2.5 text-xs">
            <span className="font-mono text-[11px] text-[var(--bench-muted)]">
              {localRuntime ? `${localRuntime.compiler} · local` : 'Web Worker · 5s max'}
            </span>
            <Link
              to={`/lab?sample=${activeDemo.sampleIndex}`}
              className="inline-flex items-center gap-1 font-medium text-[var(--bench-console)] no-underline hover:underline"
            >
              <span>{copy.editInLab}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Band 2: Editorial Table-of-Contents Index for the 9 Fundamentals lessons */}
      <section className="rule-heavy-top pt-7 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="m-0 text-2xl font-bold sm:text-3xl">
              {messages.home.fundamentalsTitle}
            </h2>
            <p className="m-0 mt-1 text-sm text-[var(--ink-muted)]">{copy.fundamentalsLead}</p>
          </div>
          <Link
            to="/curso"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)] no-underline hover:underline"
          >
            <span>{messages.home.viewAllModules}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="m-0 grid list-none grid-cols-1 border-t border-[var(--rule)] p-0 md:grid-cols-2 md:gap-x-8 xl:grid-cols-3 xl:gap-x-10">
          {fundamentalsChallenges.map((challenge) => {
            const lesson = modules[0].lessons[challenge.index];
            const isCurrent = lesson.id === nextLesson.id;
            const isDone = doneSet.has(lesson.id);
            const isSolved = Boolean(snapshot.exerciseAttempts[challenge.exerciseId]?.passed);

            return (
              <li key={lesson.id} className="border-b border-[var(--rule)]">
                <Link
                  to={`/curso/${lesson.id}`}
                  className={`row-interactive flex items-baseline gap-4 px-2 py-4 no-underline ${
                    isCurrent ? 'bg-[var(--signal-tint)]/60' : ''
                  }`}
                >
                  <span className="tabular-nums w-7 shrink-0 font-mono text-sm font-semibold text-[var(--ink-muted)]">
                    {String(challenge.index + 1).padStart(2, '0')}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      {lesson.titles[locale]}
                    </div>
                    <div className="mt-0.5 text-xs text-[var(--ink-muted)]">
                      {challenge.goal[locale]}
                    </div>
                  </div>

                  <span className="flex shrink-0 items-center gap-2 self-center text-xs">
                    {isCurrent && !isDone && (
                      <span className="font-semibold text-[var(--signal)]">{copy.nextBadge}</span>
                    )}
                    {isSolved && (
                      <Star
                        className="h-3.5 w-3.5 fill-current text-[var(--mark)]"
                        aria-hidden="true"
                      />
                    )}
                    {isDone ? (
                      <Check className="h-4 w-4 text-[var(--ok-ink)]" aria-hidden="true" />
                    ) : (
                      <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Band 3: Compact 16-module syllabus index */}
      <section className="rule-heavy-top pt-7 space-y-6">
        <div>
          <h2 className="m-0 text-2xl font-bold sm:text-3xl">{copy.syllabusTitle}</h2>
          <p className="m-0 mt-1 text-sm text-[var(--ink-muted)]">{copy.syllabusLead}</p>
        </div>

        <div className="grid grid-cols-1 border-t border-[var(--rule)] sm:grid-cols-2 lg:grid-cols-4">
          {modules.map((mod) => {
            const doneCount = mod.lessons.filter((l) => doneSet.has(l.id)).length;
            const firstTarget = mod.lessons.find((l) => !doneSet.has(l.id)) ?? mod.lessons[0];
            return (
              <Link
                key={mod.slug}
                to={`/curso/${firstTarget.id}`}
                className="row-interactive flex flex-col justify-between gap-3 border-b border-[var(--rule)] px-3 py-4 no-underline sm:border-r sm:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(4n)]:border-r-0"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                    <span className="tabular-nums font-semibold">{mod.code}</span>
                    <span className="tabular-nums">
                      {doneCount}/{mod.lessons.length}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[var(--ink)]">
                    {mod.titles[locale]}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">{mod.hints[locale]}</div>
                </div>
                <ProgressBar
                  value={doneCount}
                  max={mod.lessons.length}
                  label={mod.titles[locale]}
                  size="sm"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
