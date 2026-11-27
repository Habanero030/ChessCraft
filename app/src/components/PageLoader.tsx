import { useEffect } from 'react';
import type { PageKey } from './Shell';

// The chess features live in small page modules that build their own board
// markup and wire up their controls. Loading them after React has placed the
// empty page frame keeps all of that behaviour intact.
export function PageLoader({ page }: { page: Exclude<PageKey, 'verify'> }) {
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (page === 'home') await import('../pages/home.js');
      if (page === 'study') await import('../pages/study.js');
      if (page === 'play') await import('../pages/play.js');
      if (page === 'analysis') await import('../pages/analysis.js');
      if (cancelled) return;
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [page]);
  return null;
}
