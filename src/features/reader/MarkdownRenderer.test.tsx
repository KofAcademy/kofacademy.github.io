import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LocaleProvider } from '@/app/LocaleContext';
import { MarkdownRenderer } from './MarkdownRenderer';

function renderMarkdown(props: Parameters<typeof MarkdownRenderer>[0]) {
  return render(
    <LocaleProvider>
      <MemoryRouter>
        <MarkdownRenderer {...props} />
      </MemoryRouter>
    </LocaleProvider>,
  );
}

describe('MarkdownRenderer', () => {
  it('strips dangerous HTML tags, styles, and javascript: links', () => {
    const malicious = [
      '# Aula Segura',
      '<script>window.__pwned = true</script>',
      '<style>body { display: none; }</style>',
      '<img src="x" onerror="alert(1)" />',
      '[clique](javascript:alert(1))',
      '[externo](https://koflang.github.io/)',
    ].join('\n\n');

    const { container } = renderMarkdown({
      lessonId: '00-fundamentos/01-introducao.md',
      source: malicious,
    });

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('style')).toBeNull();
    expect(container.querySelector('img')).toBeNull();

    const links = Array.from(container.querySelectorAll('a'));
    const jsLink = links.find((a) => a.textContent === 'clique');
    expect(jsLink?.getAttribute('href')).toBeNull();

    const externalLink = links.find((a) => a.textContent === 'externo');
    expect(externalLink?.getAttribute('href')).toBe('https://koflang.github.io/');
    expect(externalLink?.getAttribute('target')).toBe('_blank');
    expect(externalLink?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('rewrites internal .kf links to SPA routes and wires Kof code blocks to the Lab', () => {
    const onSolutionsFound = vi.fn();
    const onRunInLab = vi.fn();

    const md = [
      'Veja a [solução](./solucao.kf).',
      '',
      '```kof',
      'main() {',
      '  println("Olá Kof")',
      '}',
      '```',
    ].join('\n');

    const { container } = renderMarkdown({
      lessonId: '00-fundamentos/01-introducao.md',
      source: md,
      onSolutionsFound,
      onRunInLab,
    });

    const solLink = container.querySelector('a[data-spa-route]');
    expect(solLink?.getAttribute('href')).toBe('/curso/00-fundamentos/solucao.kf');
    expect(onSolutionsFound).toHaveBeenCalledWith(['00-fundamentos/solucao.kf']);

    const openLabBtn = screen.getByRole('button', { name: /laborat/i });
    fireEvent.click(openLabBtn);
    expect(onRunInLab).toHaveBeenCalledWith(expect.stringContaining('println("Olá Kof")'));
  });
});
