import { createRoot } from 'react-dom/client';
import { App } from './App';
import { StoreProvider } from './lib/store';
import { restoreSession, session } from './lib/session';
import './styles.css';

function boot(data: Record<string, unknown> = {}) {
  restoreSession(data);
  createRoot(document.getElementById('root')!).render(<StoreProvider><App /></StoreProvider>);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ draft: session.draft, upc: session.upc }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data ?? {});
