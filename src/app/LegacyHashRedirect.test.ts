import { describe, expect, it } from 'vitest';
import { resolveLegacyHashPath } from './LegacyHashRedirect';

describe('resolveLegacyHashPath', () => {
  it('maps legacy top-level hash views to BrowserRouter paths', () => {
    expect(resolveLegacyHashPath('#inicio')).toBe('/');
    expect(resolveLegacyHashPath('#curso')).toBe('/curso');
    expect(resolveLegacyHashPath('#lab')).toBe('/lab');
    expect(resolveLegacyHashPath('#progresso')).toBe('/progresso');
    expect(resolveLegacyHashPath('#caderno')).toBe('/caderno');
    expect(resolveLegacyHashPath('#projetos')).toBe('/projetos');
    expect(resolveLegacyHashPath('#creditos')).toBe('/creditos');
  });

  it('maps legacy lesson, solution, and project hashes', () => {
    expect(resolveLegacyHashPath('#00-fundamentos/01-introducao.md')).toBe(
      '/curso/00-fundamentos/01-introducao.md',
    );
    expect(resolveLegacyHashPath('#00-fundamentos/solucoes/ex01.kf')).toBe(
      '/curso/00-fundamentos/solucoes/ex01.kf',
    );
    expect(resolveLegacyHashPath('#projetos/01-calculadora.md')).toBe(
      '/projetos/01-calculadora.md',
    );
  });

  it('ignores OAuth fragments and unsafe traversal paths', () => {
    expect(resolveLegacyHashPath('#access_token=abc&token_type=bearer')).toBeNull();
    expect(resolveLegacyHashPath('#00-fundamentos/../secret.md')).toBeNull();
  });
});
