import { Shell } from './components/Shell';
import { PageLoader } from './components/PageLoader';

export function App({ page }: { page: Parameters<typeof Shell>[0]['page'] }) {
  return (
    <Shell page={page}>
      <main id={page} className={`page${page === 'play' ? ' page-narrow' : ''}`} />
      <PageLoader page={page} />
    </Shell>
  );
}
