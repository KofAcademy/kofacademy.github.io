import { ArrowRight, Download, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { PageHeader } from '@/components/PageHeader';
import { allCourseLessons, normalizeSearch, projects } from '@/content/curriculum';

export function NotebookPage() {
  const { locale } = useLocale();
  const { snapshot } = usePlatform();
  const [query, setQuery] = useState('');

  const allItems = useMemo(
    () => [
      ...allCourseLessons.map((l) => ({
        id: l.id,
        title: l.titles[locale],
        to: `/curso/${l.id}`,
      })),
      ...projects.map((p) => ({
        id: p.id,
        title: p.titles[locale],
        to: `/${p.id}`,
      })),
    ],
    [locale],
  );

  const itemMap = useMemo(() => new Map(allItems.map((i) => [i.id, i])), [allItems]);
  const q = normalizeSearch(query);

  const favoriteItems = useMemo(() => {
    return snapshot.favorites
      .map((id) => itemMap.get(id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter((item) => !q || normalizeSearch(`${item.title} ${item.id}`).includes(q));
  }, [snapshot.favorites, itemMap, q]);

  const noteItems = useMemo(() => {
    return Object.values(snapshot.notes)
      .filter((note) => note.content.trim().length > 0)
      .map((note) => ({
        note,
        item: itemMap.get(note.lessonId) ?? {
          id: note.lessonId,
          title: note.lessonId,
          to: `/curso/${note.lessonId}`,
        },
      }))
      .filter(
        ({ note, item }) =>
          !q || normalizeSearch(`${item.title} ${note.content} ${item.id}`).includes(q),
      )
      .sort((a, b) => b.note.updatedAt.localeCompare(a.note.updatedAt));
  }, [snapshot.notes, itemMap, q]);

  const copy = {
    pt: {
      title: 'Meu caderno',
      subtitle: 'Favoritos e anotações de estudo salvos neste navegador.',
      searchPlaceholder: 'Buscar nas anotações e favoritos...',
      exportBtn: 'Exportar Markdown',
      favoritesTitle: 'Favoritos',
      emptyFavorites: 'Use Favoritar durante a leitura para fixar aulas aqui.',
      notesTitle: 'Anotações',
      emptyNotes: 'Escreva suas anotações no final de qualquer aula para revisá-las aqui.',
    },
    en: {
      title: 'My notebook',
      subtitle: 'Favorites and study notes saved in this browser.',
      searchPlaceholder: 'Search notes and favorites...',
      exportBtn: 'Export Markdown',
      favoritesTitle: 'Favorites',
      emptyFavorites: 'Use Favorite while reading to pin lessons here.',
      notesTitle: 'Notes',
      emptyNotes: 'Write notes at the bottom of any lesson to review them here.',
    },
    es: {
      title: 'Mi cuaderno',
      subtitle: 'Favoritos y notas de estudio guardados en este navegador.',
      searchPlaceholder: 'Buscar en notas y favoritos...',
      exportBtn: 'Exportar Markdown',
      favoritesTitle: 'Favoritos',
      emptyFavorites: 'Usa Favorito durante la lectura para fijar lecciones aquí.',
      notesTitle: 'Notas',
      emptyNotes: 'Escribe tus notas al final de cualquier lección para revisarlas aquí.',
    },
  }[locale];

  const handleExportMarkdown = () => {
    const lines: string[] = [`# Kof Academy — ${copy.title}`, ''];
    if (favoriteItems.length > 0) {
      lines.push(`## ${copy.favoritesTitle}`, '');
      for (const fav of favoriteItems) {
        lines.push(`- ${fav.title} (\`${fav.id}\`)`);
      }
      lines.push('');
    }
    if (noteItems.length > 0) {
      lines.push(`## ${copy.notesTitle}`, '');
      for (const { item, note } of noteItems) {
        lines.push(`### ${item.title}`, '', note.content.trim(), '');
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kof-academy-caderno.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        actions={
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={favoriteItems.length === 0 && noteItems.length === 0}
            className="pressable inline-flex h-10 items-center gap-2 rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] px-3.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--signal)] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{copy.exportBtn}</span>
          </button>
        }
      />

      <label className="relative block max-w-sm">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={copy.searchPlaceholder}
          aria-label={copy.searchPlaceholder}
          className="h-10 w-full rounded-[var(--radius-xs)] border border-[var(--rule-strong)] bg-[var(--paper-raised)] pl-8 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]"
        />
      </label>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start">
        <section className="space-y-3">
          <h2 className="tabular-nums m-0 border-b border-[var(--rule)] pb-2 text-lg font-bold">
            {copy.favoritesTitle} ({favoriteItems.length})
          </h2>
          {favoriteItems.length === 0 ? (
            <p className="m-0 py-2 text-sm text-[var(--ink-muted)]">{copy.emptyFavorites}</p>
          ) : (
            <ul className="m-0 list-none divide-y divide-[var(--rule)] p-0">
              {favoriteItems.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.to}
                    className="row-interactive flex items-center justify-between gap-2 px-1 py-3 text-sm font-medium text-[var(--ink)] no-underline"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Star
                        className="h-3.5 w-3.5 shrink-0 fill-current text-[var(--mark)]"
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.title}</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="tabular-nums m-0 border-b border-[var(--rule)] pb-2 text-lg font-bold">
            {copy.notesTitle} ({noteItems.length})
          </h2>
          {noteItems.length === 0 ? (
            <p className="m-0 py-2 text-sm text-[var(--ink-muted)]">{copy.emptyNotes}</p>
          ) : (
            <div className="divide-y divide-[var(--rule)]">
              {noteItems.map(({ item, note }) => (
                <article key={item.id} className="space-y-2 py-4 first:pt-2">
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)] no-underline hover:underline"
                  >
                    <span>{item.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <p className="m-0 max-w-[65ch] whitespace-pre-wrap text-sm text-[var(--ink-2)]">
                    {note.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
