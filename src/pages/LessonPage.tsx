import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileCode2,
  Maximize2,
  Minimize2,
  NotebookPen,
  RefreshCw,
  Star,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import {
  findChallengeByLessonId,
  findLessonById,
  findModuleBySlug,
  findProjectById,
  getAdjacentLessons,
  projects,
} from '@/content/curriculum';
import { fetchLessonSource, isValidCoursePath } from '@/content/loader';
import { FundamentalsChallengeCard } from '@/features/reader/FundamentalsChallengeCard';
import { MarkdownRenderer } from '@/features/reader/MarkdownRenderer';

const LazyKofWorkbench = lazy(() =>
  import('@/features/lab/KofWorkbench').then((m) => ({ default: m.KofWorkbench })),
);

interface LessonPageProps {
  section: 'course' | 'projects';
}

export function LessonPage({ section }: LessonPageProps) {
  const { '*': wildcard = '' } = useParams();
  const { locale, messages } = useLocale();
  const { storage, snapshot, refreshSnapshot } = usePlatform();

  const id = section === 'projects' ? `projetos/${wildcard}` : wildcard;
  const lesson = section === 'course' ? findLessonById(id) : undefined;
  const project = section === 'projects' ? findProjectById(id) : undefined;
  const moduleSlug = id.split('/')[0] ?? '';
  const currentModule = section === 'course' ? findModuleBySlug(moduleSlug) : undefined;
  const isSolution = section === 'course' && !lesson && id.toLowerCase().endsWith('.kf');
  const challenge = lesson ? findChallengeByLessonId(lesson.id) : undefined;

  const [focusMode, setFocusMode] = useState(false);
  const [splitLabOpen, setSplitLabOpen] = useState(false);
  const [splitLabSeed, setSplitLabSeed] = useState<{ key: string; code: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [solutions, setSolutions] = useState<string[]>([]);
  const [noteText, setNoteText] = useState('');
  const [noteStatus, setNoteStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const notesRef = useRef<HTMLTextAreaElement | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const trackableId = lesson?.id ?? project?.id ?? null;
  const isDone = trackableId ? snapshot.completedLessons.includes(trackableId) : false;
  const isFav = trackableId ? snapshot.favorites.includes(trackableId) : false;

  const adjacent = useMemo(
    () => (lesson ? getAdjacentLessons(lesson.id) : { previous: null, next: null }),
    [lesson],
  );

  useEffect(() => {
    setSidebarOpen(false);
    setSolutions([]);
    setSplitLabSeed(null);
    window.scrollTo({ top: 0 });
  }, [id]);

  useEffect(() => {
    if (lesson) {
      void storage.setLastLesson(lesson.id).then(refreshSnapshot);
    }
  }, [lesson, storage, refreshSnapshot]);

  useEffect(() => {
    if (!trackableId) {
      setNoteText('');
      return;
    }
    setNoteText(snapshot.notes[trackableId]?.content ?? '');
    setNoteStatus('idle');
  }, [trackableId, snapshot.notes]);

  const {
    data: source,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['lesson-source', id],
    queryFn: ({ signal }) => fetchLessonSource(id, signal),
    enabled: isValidCoursePath(id),
    staleTime: 1000 * 60 * 15,
    retry: 1,
  });

  const handleToggleDone = useCallback(async () => {
    if (!trackableId) return;
    await storage.toggleLessonComplete(trackableId);
    await refreshSnapshot();
  }, [trackableId, storage, refreshSnapshot]);

  const handleToggleFav = async () => {
    if (!trackableId) return;
    await storage.toggleFavorite(trackableId);
    await refreshSnapshot();
  };

  const handleNoteChange = (nextValue: string) => {
    setNoteText(nextValue);
    if (!trackableId) return;
    setNoteStatus('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void storage.saveNote(trackableId, nextValue).then(() => {
        setNoteStatus('saved');
        return refreshSnapshot();
      });
    }, 350);
  };

  const handleSolutionsFound = useCallback((list: string[]) => {
    setSolutions(list);
  }, []);

  const handleRunInLab = useCallback((snippet: string) => {
    const trimmed = snippet.trim();
    const runnable = /\bmain\s*\(/.test(trimmed)
      ? trimmed
      : `main() {\n    ${trimmed.replaceAll('\n', '\n    ')}\n}`;
    setSplitLabSeed({ key: `${Date.now()}`, code: runnable });
    setSplitLabOpen(true);
    setFocusMode(false);
  }, []);

  if (!isValidCoursePath(id) || (section === 'course' && !currentModule)) {
    return (
      <section className="max-w-xl space-y-4 py-6">
        <h1 className="m-0 text-2xl font-bold">{messages.reader.unavailableTitle}</h1>
        <p className="m-0 text-sm text-[var(--ink-2)]">{messages.reader.unavailableBody}</p>
        <Link
          to="/curso"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{messages.reader.backToCourse}</span>
        </Link>
      </section>
    );
  }

  const sidebarItems =
    section === 'projects'
      ? projects.map((p) => ({ id: p.id, title: p.titles[locale], to: `/${p.id}` }))
      : (currentModule?.lessons ?? []).map((l) => ({
          id: l.id,
          title: l.titles[locale],
          to: `/curso/${l.id}`,
        }));

  const sidebarHeading =
    section === 'projects'
      ? messages.projects.title
      : `${currentModule?.code ?? ''} ${currentModule?.titles[locale] ?? ''}`;

  const backHref = section === 'projects' ? '/projetos' : '/curso';
  const backLabel =
    section === 'projects' ? messages.reader.backToProjects : messages.reader.backToCourse;

  const readerBody = isPending ? (
    <p className="m-0 py-8 text-sm text-[var(--ink-muted)]" aria-live="polite">
      {messages.reader.loading}
    </p>
  ) : isError || source === undefined ? (
    <div className="space-y-3 py-6">
      <h2 className="m-0 text-xl font-bold">{messages.reader.unavailableTitle}</h2>
      <p className="m-0 text-sm text-[var(--ink-2)]">{messages.reader.unavailableBody}</p>
      <button
        type="button"
        onClick={() => void refetch()}
        className="pressable inline-flex min-h-9 items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-4 py-1.5 text-sm font-semibold text-[var(--ink)] cursor-pointer"
      >
        <RefreshCw className="h-4 w-4" aria-hidden="true" />
        <span>{messages.reader.retry}</span>
      </button>
    </div>
  ) : (
    <>
      {isSolution && (
        <div className="mb-4 flex items-center gap-2 font-mono text-sm text-[var(--ink-muted)]">
          <FileCode2 className="h-4 w-4 text-[var(--signal)]" aria-hidden="true" />
          <span>{id.split('/').pop()}</span>
        </div>
      )}
      <MarkdownRenderer
        lessonId={id}
        source={source}
        onSolutionsFound={handleSolutionsFound}
        onRunInLab={handleRunInLab}
      />
      {solutions.length > 0 && (
        <details className="mt-8 border-y border-[var(--rule)] py-2">
          <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-sm font-semibold text-[var(--ink)]">
            <span>
              {messages.reader.solutionsHeading} ({solutions.length})
            </span>
            <ChevronDown className="disclosure-chevron h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
          </summary>
          <ul className="m-0 list-none divide-y divide-[var(--rule)] border-t border-[var(--rule)] p-0">
            {solutions.map((solId) => (
              <li key={solId}>
                <Link
                  to={`/curso/${solId}`}
                  className="row-interactive flex items-center gap-2 px-1 py-2.5 font-mono text-sm text-[var(--signal)] no-underline"
                >
                  <FileCode2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{solId.split('/').pop()}</span>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule)] pb-4">
        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm">
          <Link
            to={backHref}
            className="inline-flex items-center gap-1.5 font-semibold text-[var(--signal)] no-underline hover:underline"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
          {currentModule && (
            <>
              <ChevronRight
                className="hidden h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)] sm:inline"
                aria-hidden="true"
              />
              <span className="tabular-nums hidden truncate text-[var(--ink-muted)] sm:inline">
                {currentModule.code} {currentModule.titles[locale]}
              </span>
            </>
          )}
          {(lesson || project) && (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
              <span className="truncate font-medium text-[var(--ink)]">
                {lesson?.titles[locale] ?? project?.titles[locale]}
              </span>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-expanded={sidebarOpen}
            className="pressable inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] px-3 text-xs font-semibold text-[var(--ink)] lg:hidden cursor-pointer"
          >
            <span>{messages.reader.moduleLessons}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${sidebarOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setSplitLabOpen((prev) => {
                const next = !prev;
                if (next) setFocusMode(false);
                return next;
              });
            }}
            aria-pressed={splitLabOpen}
            className={`pressable inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-xs)] border px-3 text-xs font-semibold cursor-pointer ${
              splitLabOpen
                ? 'border-[var(--signal)] bg-[var(--signal-tint)] text-[var(--signal)]'
                : 'border-[var(--rule-strong)] text-[var(--ink)] hover:bg-[var(--paper-well)]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{messages.nav.lab}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFocusMode((prev) => {
                const next = !prev;
                if (next) setSplitLabOpen(false);
                return next;
              });
            }}
            aria-pressed={focusMode}
            className="pressable hidden lg:inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--paper-well)] cursor-pointer"
          >
            {focusMode ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{focusMode ? messages.reader.exitFocus : messages.reader.focusMode}</span>
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-8 items-start ${
          splitLabOpen
            ? 'xl:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] xl:gap-10'
            : focusMode
              ? 'lg:grid-cols-[minmax(0,780px)] lg:justify-center'
              : 'lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)] xl:gap-12'
        }`}
      >
        {!focusMode && !splitLabOpen && (
          <aside
            className={`${
              sidebarOpen ? 'block' : 'hidden'
            } lg:block lg:sticky lg:top-20 max-h-[78vh] overflow-y-auto border-b border-[var(--rule)] pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5`}
          >
            <p className="tabular-nums m-0 pb-3 text-xs font-bold text-[var(--ink)]">
              {sidebarHeading}
            </p>
            <ul className="m-0 list-none space-y-0.5 p-0">
              {sidebarItems.map((item) => {
                const current = item.id === id;
                const itemDone = snapshot.completedLessons.includes(item.id);
                const itemFav = snapshot.favorites.includes(item.id);
                return (
                  <li key={item.id}>
                    <Link
                      to={item.to}
                      className={`flex items-center justify-between gap-2 border-l-2 py-2 pl-3 pr-2 text-sm no-underline transition-colors ${
                        current
                          ? 'border-[var(--signal)] bg-[var(--signal-tint)]/60 font-semibold text-[var(--ink)]'
                          : 'border-transparent text-[var(--ink-2)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {itemDone && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--ok-ink)]" aria-hidden="true" />
                        )}
                        <span className="truncate">{item.title}</span>
                      </span>
                      {itemFav && (
                        <Star
                          className="h-3 w-3 shrink-0 fill-current text-[var(--mark)]"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>
        )}

        <div className="min-w-0 space-y-8">
          {trackableId ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleToggleDone()}
                aria-pressed={isDone}
                className={`pressable inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-xs)] px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  isDone
                    ? 'bg-[var(--ok-bg)] text-[var(--ok-ink)]'
                    : 'bg-[var(--signal)] text-[var(--signal-ink)] hover:bg-[var(--signal-hover)]'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isDone ? messages.reader.completed : messages.reader.markComplete}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleFav()}
                aria-pressed={isFav}
                className={`pressable inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-xs)] border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  isFav
                    ? 'border-[var(--mark)] bg-[var(--mark-tint)] text-[var(--mark)]'
                    : 'border-[var(--rule-strong)] text-[var(--ink-2)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)]'
                }`}
              >
                <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                <span>{isFav ? messages.reader.favorited : messages.reader.favorite}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  notesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  notesRef.current?.focus();
                }}
                className="pressable inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink-2)] hover:bg-[var(--paper-well)] hover:text-[var(--ink)] cursor-pointer"
              >
                <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{messages.reader.jumpToNotes}</span>
              </button>
            </div>
          ) : (
            isSolution &&
            currentModule && (
              <div>
                <Link
                  to={`/curso/${currentModule.lessons[currentModule.lessons.length - 1]?.id ?? ''}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)] no-underline hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{messages.reader.backToExercises}</span>
                </Link>
              </div>
            )
          )}

          {challenge && (
            <FundamentalsChallengeCard
              challenge={challenge}
              isLessonDone={isDone}
              onMarkLessonComplete={handleToggleDone}
            />
          )}

          {challenge ? (
            <details className="border-y border-[var(--rule)] py-1">
              <summary className="row-interactive flex cursor-pointer list-none items-center justify-between px-1 py-4 text-base font-bold text-[var(--ink)]">
                <span>
                  {messages.reader.fullReading}: {lesson?.titles[locale]}
                </span>
                <ChevronDown className="disclosure-chevron h-4 w-4 text-[var(--ink-muted)]" aria-hidden="true" />
              </summary>
              <div className="border-t border-[var(--rule)] py-6">{readerBody}</div>
            </details>
          ) : (
            <article>{readerBody}</article>
          )}

          {trackableId && (
            <section className="space-y-3 border-t-2 border-[var(--rule-ink)] pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="m-0 text-lg font-bold">{messages.reader.myNotesTitle}</h2>
                <span className="text-xs text-[var(--ink-muted)]">
                  {noteStatus === 'saving' ? '…' : messages.reader.notesSaved}
                </span>
              </div>
              <textarea
                ref={notesRef}
                value={noteText}
                onChange={(event) => handleNoteChange(event.target.value)}
                placeholder={messages.reader.notesPlaceholder}
                aria-label={messages.reader.myNotesTitle}
                rows={5}
                className="w-full max-w-[68ch] resize-y rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] p-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
              />
            </section>
          )}

          {section === 'course' && lesson && (
            <nav
              aria-label="Paginação de aulas"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-6"
            >
              {adjacent.previous ? (
                <Link
                  to={`/curso/${adjacent.previous.id}`}
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--ink-2)] no-underline hover:text-[var(--ink)] hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>{adjacent.previous.titles[locale]}</span>
                </Link>
              ) : (
                <span />
              )}

              <Link
                to={adjacent.next ? `/curso/${adjacent.next.id}` : '/'}
                className="pressable inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-xs)] bg-[var(--signal)] px-4 py-2 text-sm font-semibold text-[var(--signal-ink)] no-underline hover:bg-[var(--signal-hover)]"
              >
                <span>
                  {adjacent.next ? adjacent.next.titles[locale] : messages.reader.backHome}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          )}
        </div>

        {splitLabOpen && (
          <aside
            aria-label={messages.nav.lab}
            className="order-first min-w-0 xl:order-last xl:sticky xl:top-20"
          >
            <Suspense
              fallback={
                <div className="border border-[var(--rule)] p-6 text-sm text-[var(--ink-muted)]">
                  {messages.reader.loading}
                </div>
              }
            >
              <LazyKofWorkbench
                key={splitLabSeed ? `${id}-${splitLabSeed.key}` : `lesson-${id}`}
                draftSlug={challenge ? `sample-${challenge.index}` : `lesson-${id}`}
                draftTitle={lesson?.titles[locale] ?? project?.titles[locale] ?? id}
                starterCode={
                  splitLabSeed?.code ??
                  challenge?.labStarterCode ??
                  `main() {\n    println("Olá, Kof!")\n}`
                }
                lessonId={trackableId ?? undefined}
                exerciseId={challenge ? `lab-check-${challenge.index}` : undefined}
                tests={
                  challenge
                    ? [
                        {
                          id: `stdout-${challenge.index}`,
                          label: `Saída esperada: ${challenge.expectedSampleOutput}`,
                          expectedStdoutContains: challenge.expectedSampleOutput,
                        },
                      ]
                    : undefined
                }
                compact
              />
            </Suspense>
          </aside>
        )}
      </div>
    </div>
  );
}
