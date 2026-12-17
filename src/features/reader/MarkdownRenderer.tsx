import DOMPurify from 'dompurify';
import { Languages } from 'lucide-react';
import { marked } from 'marked';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocale } from '@/app/LocaleContext';
import { SOURCE_RAW_BASE } from '@/content/curriculum';
import { applyReadingDictionary, loadReadingDictionary } from '@/content/loader';

interface MarkdownRendererProps {
  lessonId: string;
  source: string;
  onSolutionsFound?: (solutionIds: string[]) => void;
  onRunInLab?: (code: string) => void;
}

export function MarkdownRenderer({
  lessonId,
  source,
  onSolutionsFound,
  onRunInLab,
}: MarkdownRendererProps) {
  const { locale, messages } = useLocale();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showTranslated, setShowTranslated] = useState(true);
  const [hasTranslation, setHasTranslation] = useState(false);

  const isKofFile = lessonId.toLowerCase().endsWith('.kf');

  useEffect(() => {
    setShowTranslated(true);
  }, [locale, lessonId]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    let restoreOriginal: (() => void) | null = null;

    if (isKofFile) {
      el.innerHTML = '';
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = source;
      pre.appendChild(code);
      el.appendChild(pre);
    } else {
      const rawHtml = marked.parse(source, { async: false }) as string;
      const cleanHtml = DOMPurify.sanitize(rawHtml, {
        USE_PROFILES: { html: true },
        FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'img', 'audio', 'video', 'source'],
        FORBID_ATTR: ['style', 'id', 'name'],
      });
      el.innerHTML = cleanHtml;
    }

    const foundSolutions: string[] = [];

    // Rewrite links to SPA routes or safe external links
    for (const anchor of el.querySelectorAll('a')) {
      const href = anchor.getAttribute('href') ?? '';
      anchor.removeAttribute('href');
      try {
        const resolved = new URL(href, SOURCE_RAW_BASE + lessonId);
        if (resolved.href.startsWith(SOURCE_RAW_BASE) && /\.(md|kf)$/i.test(resolved.pathname)) {
          const relId = resolved.href.slice(SOURCE_RAW_BASE.length).split('#')[0];
          const routePath = relId.startsWith('projetos/') ? `/${relId}` : `/curso/${relId}`;
          anchor.setAttribute('href', routePath);
          anchor.setAttribute('data-spa-route', routePath);
          if (relId.toLowerCase().endsWith('.kf')) {
            foundSolutions.push(relId);
          }
          continue;
        }
        if (resolved.protocol === 'https:') {
          anchor.setAttribute('href', resolved.href);
          anchor.setAttribute('target', '_blank');
          anchor.setAttribute('rel', 'noopener noreferrer');
        }
      } catch {
        // leave unlinked
      }
    }

    onSolutionsFound?.(Array.from(new Set(foundSolutions)));

    // Add Copy (and Run in Lab for Kof snippets) buttons to code blocks
    for (const pre of el.querySelectorAll('pre')) {
      const codeEl = pre.querySelector('code');
      const codeText = codeEl?.textContent ?? pre.textContent ?? '';
      const langClass = codeEl?.className ?? '';
      const looksLikeKof =
        isKofFile ||
        /\blanguage-(kof|kf)\b/i.test(langClass) ||
        /\bmain\s*\(\s*\)\s*\{|\bprintln\s*\(/.test(codeText);

      pre.classList.add('has-toolbar');
      const toolbar = document.createElement('div');
      toolbar.className = 'code-toolbar';

      if (looksLikeKof && onRunInLab) {
        const labBtn = document.createElement('button');
        labBtn.type = 'button';
        labBtn.textContent = messages.reader.openInLab;
        labBtn.addEventListener('click', () => {
          onRunInLab(codeText);
        });
        toolbar.appendChild(labBtn);
      }

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.textContent = messages.reader.copyCode;
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(codeText);
          copyBtn.textContent = messages.reader.copied;
          setTimeout(() => {
            copyBtn.textContent = messages.reader.copyCode;
          }, 1800);
        } catch {
          // ignore clipboard errors
        }
      });

      toolbar.appendChild(copyBtn);
      pre.prepend(toolbar);
    }

    // Intercept SPA links inside rendered prose
    const onClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
        'a[data-spa-route]',
      );
      if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const route = target.getAttribute('data-spa-route');
      if (!route) return;
      event.preventDefault();
      navigate(route);
    };
    el.addEventListener('click', onClick);

    // Apply lazy machine translation for EN/ES prose
    if (!isKofFile && locale !== 'pt') {
      void loadReadingDictionary(locale).then((dict) => {
        if (cancelled || !dict || !containerRef.current) return;
        setHasTranslation(true);
        if (showTranslated) {
          restoreOriginal = applyReadingDictionary(containerRef.current, dict);
        }
      });
    } else {
      setHasTranslation(false);
    }

    return () => {
      cancelled = true;
      el.removeEventListener('click', onClick);
      restoreOriginal?.();
    };
  }, [isKofFile, lessonId, locale, messages.reader.copied, messages.reader.copyCode, messages.reader.openInLab, navigate, onRunInLab, onSolutionsFound, showTranslated, source]);

  return (
    <div className="space-y-4">
      {!isKofFile && locale !== 'pt' && hasTranslation && (
        <button
          type="button"
          onClick={() => setShowTranslated((prev) => !prev)}
          className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
        >
          <Languages className="h-4 w-4 text-[var(--brand-primary)]" aria-hidden="true" />
          <span>
            {showTranslated
              ? messages.reader.machineTranslationShowPt
              : messages.reader.machineTranslationShowLoc}
          </span>
        </button>
      )}
      <div
        ref={containerRef}
        lang={!isKofFile && locale !== 'pt' && showTranslated ? locale : 'pt-BR'}
        className="kof-prose"
      />
    </div>
  );
}
