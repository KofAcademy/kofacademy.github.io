import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { PageHeader } from '@/components/PageHeader';
import { ProgressBar } from '@/components/ProgressBar';
import {
  allCourseLessons,
  fundamentalsChallenges,
  modules,
  projects,
} from '@/content/curriculum';
import { computeStreakSummary, getRecentActivityDays } from '@/features/progress/streak';

function formatDays(count: number, locale: 'pt' | 'en' | 'es'): string {
  const rule = new Intl.PluralRules(locale === 'pt' ? 'pt-BR' : locale).select(count);
  const words = {
    pt: { one: 'dia', other: 'dias' },
    en: { one: 'day', other: 'days' },
    es: { one: 'día', other: 'días' },
  }[locale];
  return `${count} ${rule === 'one' ? words.one : words.other}`;
}

export function ProgressPage() {
  const { locale, messages } = useLocale();
  const { snapshot } = usePlatform();

  const doneSet = useMemo(() => new Set(snapshot.completedLessons), [snapshot.completedLessons]);
  const completedLessons = allCourseLessons.filter((l) => doneSet.has(l.id)).length;
  const completedProjects = projects.filter((p) => doneSet.has(p.id)).length;
  const solvedChallenges = fundamentalsChallenges.filter(
    (c) => snapshot.exerciseAttempts[c.exerciseId]?.passed,
  );
  const pendingChallenges = fundamentalsChallenges.filter(
    (c) => !snapshot.exerciseAttempts[c.exerciseId]?.passed,
  );

  const recentDays = useMemo(
    () => getRecentActivityDays(snapshot.practiceLog, 14),
    [snapshot.practiceLog],
  );
  const streak = useMemo(
    () => computeStreakSummary(snapshot.practiceLog),
    [snapshot.practiceLog],
  );

  const maxDayCount = Math.max(1, ...recentDays.map((d) => d.count));

  const copy = {
    pt: {
      title: 'Meu progresso',
      subtitle: 'Acompanhe aulas concluídas, ofensiva de estudo e módulos restantes.',
      currentStreak: 'Ofensiva atual',
      longestStreak: 'Melhor sequência',
      activityTitle: 'Atividade nos últimos 14 dias',
      activitySubtitle: 'Interações em desafios e exercícios práticos',
      byModuleTitle: 'Progresso por módulo',
      pendingTitle: 'Desafios de Fundamentos pendentes',
      allSolved: 'Todos os 9 desafios de Fundamentos foram resolvidos.',
      openNotebook: 'Abrir meu caderno',
    },
    en: {
      title: 'My progress',
      subtitle: 'Track completed lessons, daily practice streak, and remaining modules.',
      currentStreak: 'Current streak',
      longestStreak: 'Longest streak',
      activityTitle: 'Activity over the last 14 days',
      activitySubtitle: 'Practice attempts on challenges and exercises',
      byModuleTitle: 'Progress by module',
      pendingTitle: 'Pending Fundamentals challenges',
      allSolved: 'All 9 Fundamentals challenges are solved.',
      openNotebook: 'Open my notebook',
    },
    es: {
      title: 'Mi progreso',
      subtitle: 'Sigue tus lecciones completadas, racha diaria y módulos pendientes.',
      currentStreak: 'Racha actual',
      longestStreak: 'Mejor racha',
      activityTitle: 'Actividad en los últimos 14 días',
      activitySubtitle: 'Intentos en desafíos y ejercicios prácticos',
      byModuleTitle: 'Progreso por módulo',
      pendingTitle: 'Desafíos de Fundamentos pendientes',
      allSolved: 'Has resuelto los 9 desafíos de Fundamentos.',
      openNotebook: 'Abrir mi cuaderno',
    },
  }[locale];

  return (
    <div className="space-y-8">
      <PageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        actions={
          <Link
            to="/caderno"
            className="pressable inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-3.5 text-sm font-medium text-[var(--ink)] no-underline hover:border-[var(--signal)]"
          >
            <span>{copy.openNotebook}</span>
            <ArrowRight className="h-4 w-4 text-[var(--signal)]" aria-hidden="true" />
          </Link>
        }
      />

      <dl className="m-0 grid grid-cols-2 border-b border-[var(--rule)] pb-7 lg:grid-cols-4">
        <div className="pr-5 pb-5 lg:pb-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.home.lessonsLabel}</dt>
          <dd className="tabular-nums m-0 mt-1 mb-2.5 text-2xl font-extrabold sm:text-3xl">
            {completedLessons}
            <span className="text-base font-normal text-[var(--ink-muted)]">
              /{allCourseLessons.length}
            </span>
          </dd>
          <ProgressBar
            value={completedLessons}
            max={allCourseLessons.length}
            label={messages.home.lessonsLabel}
            size="sm"
          />
        </div>

        <div className="border-l border-[var(--rule)] pl-5 pb-5 lg:px-5 lg:pb-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.home.challengesLabel}</dt>
          <dd className="tabular-nums m-0 mt-1 mb-2.5 text-2xl font-extrabold sm:text-3xl">
            {solvedChallenges.length}
            <span className="text-base font-normal text-[var(--ink-muted)]">
              /{fundamentalsChallenges.length}
            </span>
          </dd>
          <ProgressBar
            value={solvedChallenges.length}
            max={fundamentalsChallenges.length}
            label={messages.home.challengesLabel}
            size="sm"
            tone="accent"
          />
        </div>

        <div className="border-t border-[var(--rule)] pt-5 pr-5 lg:border-t-0 lg:border-l lg:px-5 lg:pt-0">
          <dt className="text-xs text-[var(--ink-muted)]">{messages.home.projectsLabel}</dt>
          <dd className="tabular-nums m-0 mt-1 mb-2.5 text-2xl font-extrabold sm:text-3xl">
            {completedProjects}
            <span className="text-base font-normal text-[var(--ink-muted)]">
              /{projects.length}
            </span>
          </dd>
          <ProgressBar
            value={completedProjects}
            max={projects.length}
            label={messages.home.projectsLabel}
            size="sm"
          />
        </div>

        <div className="border-t border-l border-[var(--rule)] pt-5 pl-5 lg:border-t-0 lg:pt-0">
          <dt className="text-xs text-[var(--ink-muted)]">{copy.currentStreak}</dt>
          <dd className="tabular-nums m-0 mt-1 text-2xl font-extrabold sm:text-3xl">
            {formatDays(streak.currentStreak, locale)}
          </dd>
          <p className="tabular-nums m-0 mt-1 text-xs text-[var(--ink-muted)]">
            {copy.longestStreak}: {formatDays(streak.longestStreak, locale)}
          </p>
        </div>
      </dl>

      <section className="space-y-4">
        <div>
          <h2 className="m-0 text-xl font-bold">{copy.activityTitle}</h2>
          <p className="m-0 mt-0.5 text-xs text-[var(--ink-muted)]">{copy.activitySubtitle}</p>
        </div>

        <div className="grid grid-cols-7 gap-2 border-y border-[var(--rule)] py-5 sm:grid-cols-14">
          {recentDays.map((day) => {
            const pct =
              day.count > 0 ? Math.max(16, Math.round((day.count / maxDayCount) * 100)) : 4;
            return (
              <div key={day.date} className="flex flex-col items-center gap-1.5">
                <div className="flex h-20 w-full items-end justify-center bg-[var(--paper-well)] p-0.5">
                  <div
                    className={`w-full ${
                      day.count > 0 ? 'bg-[var(--signal)]' : 'bg-[var(--rule)]'
                    }`}
                    style={{ height: `${pct}%` }}
                    title={`${day.date}: ${day.count}`}
                  />
                </div>
                <span className="tabular-nums font-mono text-[11px] font-semibold text-[var(--ink)]">
                  {day.count}
                </span>
                <span className="tabular-nums font-mono text-[10px] text-[var(--ink-muted)]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="m-0 text-xl font-bold">{copy.byModuleTitle}</h2>
        <div className="grid grid-cols-1 border-t border-[var(--rule)] md:grid-cols-2 md:gap-x-8 xl:grid-cols-3 xl:gap-x-10">
          {modules.map((mod) => {
            const doneCount = mod.lessons.filter((l) => doneSet.has(l.id)).length;
            const firstPending = mod.lessons.find((l) => !doneSet.has(l.id)) ?? mod.lessons[0];
            return (
              <Link
                key={mod.slug}
                to={`/curso/${firstPending.id}`}
                className="row-interactive flex items-center gap-4 border-b border-[var(--rule)] px-2 py-3.5 no-underline"
              >
                <span className="tabular-nums w-7 shrink-0 font-mono text-xs font-bold text-[var(--ink-muted)]">
                  {mod.code}
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-semibold text-[var(--ink)]">
                      {mod.titles[locale]}
                    </span>
                    <span className="tabular-nums shrink-0 font-mono text-xs text-[var(--ink-muted)]">
                      {doneCount}/{mod.lessons.length}
                    </span>
                  </div>
                  <ProgressBar
                    value={doneCount}
                    max={mod.lessons.length}
                    label={mod.titles[locale]}
                    size="sm"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rule-heavy-top pt-6 space-y-3">
        <h2 className="m-0 text-xl font-bold">
          {pendingChallenges.length === 0 ? copy.allSolved : copy.pendingTitle}
        </h2>
        {pendingChallenges.length > 0 && (
          <ul className="m-0 grid list-none grid-cols-1 border-t border-[var(--rule)] p-0 sm:grid-cols-2 sm:gap-x-8 xl:grid-cols-3 xl:gap-x-10">
            {pendingChallenges.map((c) => {
              const lesson = modules[0].lessons[c.index];
              return (
                <li key={c.exerciseId} className="border-b border-[var(--rule)]">
                  <Link
                    to={`/curso/${lesson.id}`}
                    className="row-interactive flex items-center justify-between gap-2 px-2 py-3 text-sm font-medium text-[var(--ink)] no-underline"
                  >
                    <span className="truncate">{lesson.titles[locale]}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--signal)]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
