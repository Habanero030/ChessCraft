import { useEffect } from 'react';
import { Shell, type PageKey } from './components/Shell';
import { PageLoader } from './components/PageLoader';
import { VerifyPage } from './components/VerifyPage';

export function App({ page }: { page: PageKey }) {
  useEffect(() => {
    document.body.classList.toggle('verify-page', page === 'verify');
    return () => document.body.classList.remove('verify-page');
  }, [page]);

  if (page === 'verify') return <VerifyPage />;

  const narrow = page === 'play';
  return (
    <Shell page={page}>
      <main id={page} className={`page${narrow ? ' page-narrow' : ''}`} />
      <PageLoader page={page} />
    </Shell>
  );
}
