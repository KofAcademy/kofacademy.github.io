import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { usePlatform } from '@/app/PlatformContext';
import { PageHeader } from '@/components/PageHeader';
import { projects } from '@/content/curriculum';

export function ProjectsPage() {
  const { locale, messages } = useLocale();
  const { snapshot } = usePlatform();

  return (
    <div className="space-y-8">
      <PageHeader title={messages.projects.title} subtitle={messages.projects.subtitle} />

      <ol className="m-0 list-none divide-y divide-[var(--rule)] border-b border-[var(--rule)] p-0">
        {projects.map((project) => {
          const isDone = snapshot.completedLessons.includes(project.id);
          return (
            <li key={project.id}>
              <Link
                to={`/${project.id}`}
                className="row-interactive group flex flex-col gap-3 px-2 py-5 no-underline sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-baseline gap-4">
                  <span className="tabular-nums w-8 shrink-0 font-mono text-sm font-bold text-[var(--ink-muted)]">
                    {project.code}
                  </span>
                  <h2 className="m-0 text-xl font-bold text-[var(--ink)] group-hover:text-[var(--signal)]">
                    {project.titles[locale]}
                  </h2>
                </div>

                <div className="flex items-center gap-4 pl-12 sm:pl-0">
                  {isDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ok-ink)]">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{messages.projects.completed}</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)]">
                    <span>{messages.projects.openGuide}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
