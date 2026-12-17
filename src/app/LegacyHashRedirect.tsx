import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const STATIC_HASH_MAP: Record<string, string> = {
  inicio: '/',
  curso: '/curso',
  lab: '/lab',
  progresso: '/progresso',
  caderno: '/caderno',
  projetos: '/projetos',
  creditos: '/creditos',
};

export function resolveLegacyHashPath(hash: string): string | null {
  if (!hash || !hash.startsWith('#')) return null;
  const raw = hash.slice(1).trim();
  if (!raw || raw.includes('access_token=') || raw.includes('error=')) {
    return null;
  }

  if (STATIC_HASH_MAP[raw]) {
    return STATIC_HASH_MAP[raw];
  }

  if (/^projetos\/[\w.-]+\.(md|kf)$/i.test(raw)) {
    return `/${raw}`;
  }

  if (/^\d{2}-[\w-]+\/[\w./-]+\.(md|kf)$/i.test(raw) && !raw.includes('..')) {
    return `/curso/${raw}`;
  }

  return null;
}

export function LegacyHashRedirect() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const target = resolveLegacyHashPath(location.hash);
    if (target) {
      navigate(target, { replace: true });
    }
  }, [location.hash, navigate]);

  return null;
}
