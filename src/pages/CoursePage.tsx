import { Check, ChevronDown, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { PageHeader } from '@/components/PageHeader';
import { ProgressBar } from '@/components/ProgressBar';
import { allCourseLessons, modules, normalizeSearch } from '@/content/curriculum';

type CourseFilter = 'all' | 'in-progress' | 'completed';

export function CoursePage() {
  const { locale, messages } = useLocale();
  const { snapshot } = usePlatform();
  const [filter, setFilter] = useState<CourseFilter>('all');
  const [query, setQuery] = useState('');

  const doneSet = useMemo(() => new Set(snapshot.completedLessons), [snapshot.completedLessons]);
  const favSet = useMemo(() => new Set(snapshot.favorites), [snapshot.favorites]);

  const completedTotal = useMemo(
    () => allCourseLessons.filter((lesson) => doneSet.has(lesson.id)).length,
    [doneSet],
  );
  const pct = Math.round((completedTotal / allCourseLessons.length) * 100);
  const normalizedQuery = normalizeSearch(query);

  const visibleModules = useMemo(() => {
    return modules
      .map((mod) => {
        const completedInMod = mod.lessons.filter((l) => doneSet.has(l.id)).length;
        const isCompleted = completedInMod === mod.lessons.length;
        const isInProgress = completedInMod > 0 && !isCompleted;

        if (filter === 'in-progress' && !isInProgress) return null;
        if (filter === 'completed' && !isCompleted) return null;

        const matchingLessons = normalizedQuery
          ? mod.lessons.filter((lesson) => {
              const haystack = normalizeSearch(
                `${mod.code} ${mod.titles[locale]} ${mod.hints[locale]} ${lesson.titles[locale]} ${lesson.id}`,
              );
              return haystack.includes(normalizedQuery);
            })
          : mod.lessons;

        if (matchingLessons.length === 0) return null;

        return { mod, completedInMod, matchingLessons };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [doneSet, filter, locale, normalizedQuery]);

  const filters: Array<{ id: CourseFilter; label: string }> = [
    { id: 'all', label: messages.course.filterAll },
    { id: 'in-progress', label: messages.course.filterInProgress },
    { id: 'completed', label: messages.course.filterCompleted },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={messages.course.title}
        subtitle={messages.course.subtitle}
        actions={
          <div className="w-full space-y-2 md:w-64">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="font-medium text-[var(--ink-muted)]">
                {messages.course.progressLabel}
              </span>
              <span className="tabular-nums font-mono font-semibold text-[var(--ink)]">
                {completedTotal}/{allCourseLessons.length} ({pct}%)
              </span>
            </div>
            <ProgressBar
              value={completedTotal}
              max={allCourseLessons.length}
              label={messages.course.progressLabel}
              size="sm"
            />
          </div>
        }
      />

      <div className="flex flex-col gap-4 border-b border-[var(--rule)] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div role="group" aria-label={messages.course.title} className="flex items-center gap-5 overflow-x-auto">
          {filters.map(({ id, label }) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(id)}
                className={`shrink-0 border-b-2 pb-2 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--signal)] text-[var(--ink)] font-semibold'
                    : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <label className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={messages.course.searchPlaceholder}
            aria-label={messages.course.searchPlaceholder}
            className="h-10 w-full rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] pl-8 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
          />
        </label>
      </div>

      {visibleModules.length === 0 ? (
        <p className="m-0 py-10 text-sm text-[var(--ink-muted)]">{messages.course.emptySearch}</p>
      ) : (
        <div className="grid grid-cols-1 items-start border-t border-[var(--rule)] xl:grid-cols-2 xl:gap-x-12">
          {visibleModules.map(({ mod, completedInMod, matchingLessons }) => {
            const isOpenByDefault = Boolean(normalizedQuery) || mod.index === 0;
            const modComplete = completedInMod === mod.lessons.length;

            return (
              <details
                key={mod.slug}
                open={isOpenByDefault}
                className="border-b border-[var(--rule)] py-1"
              >
                <summary className="row-interactive flex cursor-pointer list-none items-center gap-3 px-1 py-4 sm:gap-4 sm:px-2">
                  <span
                    className={`tabular-nums w-7 shrink-0 font-mono text-sm font-bold sm:w-8 sm:text-base ${
                      modComplete ? 'text-[var(--ok-ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {mod.code}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                      <span
                        className="text-base font-bold text-[var(--ink)] sm:text-lg"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {mod.titles[locale]}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">{mod.hints[locale]}</span>
                    </div>
                  </div>

                  <div className="hidden w-20 shrink-0 sm:block">
                    <ProgressBar
                      value={completedInMod}
                      max={mod.lessons.length}
                      label={mod.titles[locale]}
                      size="sm"
                    />
                  </div>

                  <span className="tabular-nums w-10 shrink-0 text-right font-mono text-xs text-[var(--ink-muted)]">
                    {completedInMod}/{mod.lessons.length}
                  </span>

                  <ChevronDown
                    className="disclosure-chevron h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </summary>

                <ul className="m-0 mb-3 ml-2 list-none border-t border-[var(--rule)] p-0 sm:ml-11">
                  {matchingLessons.map((lesson) => {
                    const isDone = doneSet.has(lesson.id);
                    const isFav = favSet.has(lesson.id);
                    return (
                      <li
                        key={lesson.id}
                        className="border-b border-[var(--rule)] last:border-b-0"
                      >
                        <Link
                          to={`/curso/${lesson.id}`}
                          className="row-interactive flex items-center justify-between gap-3 px-2 py-2.5 text-sm text-[var(--ink)] no-underline"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`inline-flex h-4 w-4 shrink-0 items-center justify-center ${
                                isDone ? 'text-[var(--ok-ink)]' : 'text-[var(--rule-strong)]'
                              }`}
                              aria-hidden="true"
                            >
                              {isDone ? <Check className="h-4 w-4" /> : '—'}
                            </span>
                            <span className="truncate">{lesson.titles[locale]}</span>
                          </span>

                          <span className="flex shrink-0 items-center gap-2.5 text-xs">
                            {lesson.isExercise && (
                              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                                {messages.course.exerciseTag}
                              </span>
                            )}
                            {isFav && (
                              <Star
                                className="h-3.5 w-3.5 fill-current text-[var(--mark)]"
                                aria-label={messages.reader.favorited}
                              />
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
