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

      <ol className="m-0 grid list-none grid-cols-1 border-t border-[var(--rule)] p-0 lg:grid-cols-2 lg:gap-x-12">
        {projects.map((project) => {
          const isDone = snapshot.completedLessons.includes(project.id);
          return (
            <li key={project.id} className="border-b border-[var(--rule)]">
              <Link
                to={`/${project.id}`}
                className="row-interactive group flex flex-col gap-3 px-2 py-5 no-underline sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-baseline gap-3.5">
                  <span className="tabular-nums w-7 shrink-0 font-mono text-sm font-bold text-[var(--ink-muted)]">
                    {project.code}
                  </span>
                  <h2 className="m-0 text-lg font-bold text-[var(--ink)] group-hover:text-[var(--signal)] sm:text-xl">
                    {project.titles[locale]}
                  </h2>
                </div>

                <div className="flex shrink-0 items-center gap-4 pl-10 sm:pl-0">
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
