import { createRoot } from 'react-dom/client';
import './styles/main.css';
import { App } from './App';
import type { PageKey } from './components/Shell';

const mount = document.getElementById('app');
if (!mount) throw new Error('Missing app mount point');

const page = (mount.dataset.page || 'analysis') as PageKey;
createRoot(mount).render(<App page={page} />);
