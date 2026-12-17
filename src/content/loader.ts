import type { Locale } from '@/core/types';
import { SOURCE_RAW_BASE } from './curriculum';

const translationCache = new Map<Exclude<Locale, 'pt'>, Record<string, string>>();
const contentCache = new Map<string, string>();

export function isValidCoursePath(id: string): boolean {
  return /^[\w./-]+\.(md|kf)$/i.test(id) && !id.includes('..');
}

export async function fetchLessonSource(id: string, signal?: AbortSignal): Promise<string> {
  if (!isValidCoursePath(id)) {
    throw new Error('INVALID_COURSE_PATH');
  }

  const cached = contentCache.get(id);
  if (cached !== undefined) return cached;

  // 1. Prefer local synced copy when available (offline PWA / pre-synced build)
  try {
    const localRes = await fetch(`/course/${id}`, { signal });
    const contentType = localRes.headers.get('content-type') ?? '';
    if (localRes.ok && !contentType.includes('text/html')) {
      const text = await localRes.text();
      contentCache.set(id, text);
      return text;
    }
  } catch {
    // Fall through to upstream GitHub Raw
  }

  // 2. Fallback to upstream repository (@lunalully/curso-completo-de-kof)
  const upstreamRes = await fetch(`${SOURCE_RAW_BASE}${id}`, {
    signal: signal ?? AbortSignal.timeout(15_000),
  });
  if (!upstreamRes.ok) {
    throw new Error(`HTTP_${upstreamRes.status}`);
  }
  const text = await upstreamRes.text();
  contentCache.set(id, text);
  return text;
}

export async function loadReadingDictionary(
  locale: Locale,
): Promise<Record<string, string> | null> {
  if (locale === 'pt') return null;
  const cached = translationCache.get(locale);
  if (cached) return cached;

  const res = await fetch(`/i18n/readings-${locale}.json`);
  if (!res.ok) return null;
  const dict = (await res.json()) as Record<string, string>;
  translationCache.set(locale, dict);
  return dict;
}

export function applyReadingDictionary(
  container: HTMLElement,
  dict: Record<string, string>,
): () => void {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const replacements: Array<[Text, string, string]> = [];

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.parentElement?.closest('pre, code, kbd, samp, button')) continue;
    const key = node.data.trim().replace(/\s+/g, ' ');
    if (Object.hasOwn(dict, key)) {
      const translated = node.data.replace(/\S[\s\S]*\S|\S/, () => dict[key]);
      replacements.push([node, node.data, translated]);
      node.data = translated;
    }
  }

  return () => {
    for (const [node, original] of replacements) {
      node.data = original;
    }
  };
}
