import { ExternalLink } from 'lucide-react';
import { useLocale } from '@/app/LocaleContext';
import { PageHeader } from '@/components/PageHeader';

export function CreditsPage() {
  const { messages } = useLocale();

  return (
    <div className="space-y-8">
      <PageHeader title={messages.credits.title} subtitle={messages.credits.intro} />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 items-start">
        <section className="space-y-3">
          <h2 className="m-0 border-b border-[var(--rule)] pb-2 text-xl font-bold">
            {messages.credits.courseTitle}
          </h2>
          <p className="m-0 max-w-[60ch] text-sm text-[var(--ink-2)]">
            {messages.credits.courseBody}
          </p>
          <a
            href="https://github.com/lunalully/curso-completo-de-kof"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)] hover:underline"
          >
            <span>github.com/lunalully/curso-completo-de-kof</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </section>

        <section className="space-y-4">
          <h2 className="m-0 border-b border-[var(--rule)] pb-2 text-xl font-bold">
            {messages.credits.languageTitle}
          </h2>
          <div className="border-l-[3px] border-[var(--signal)] bg-[var(--paper-well)] p-5">
            <p className="m-0 text-xs font-medium text-[var(--ink-muted)]">
              {messages.credits.creatorLabel}
            </p>
            <p
              className="mt-1 mb-2 text-2xl font-bold text-[var(--ink)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Melissa Santos
            </p>
            <a
              href="https://koflang.github.io/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--signal)] hover:underline"
            >
              <span>{messages.credits.visitKof}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
          <p className="m-0 max-w-[60ch] text-sm text-[var(--ink-2)]">
            {messages.credits.languageBody}
          </p>
        </section>
      </div>
    </div>
  );
}
