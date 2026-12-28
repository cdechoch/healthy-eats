import { useEffect, useState } from 'react';

export type Tab = 'home' | 'lab' | 'scan' | 'me';
export type Route =
  | { view: Tab } | { view: 'search' } | { view: 'method' }
  | { view: 'finding' | 'product' | 'category'; id: string };

const TABS = ['home', 'lab', 'scan', 'me'];
export function parse(hash: string): Route {
  const h = hash.replace(/^#/, '');
  if (TABS.includes(h) || h === 'search' || h === 'method') return { view: h } as Route;
  const m = h.match(/^(finding|product|category)-(.+)$/);
  return m ? { view: m[1] as 'finding', id: m[2] } : { view: 'home' };
}

/** Screens visited in this visit, kept in step with the browser's own back button. */
const trail: string[] = typeof location === 'undefined' ? [] : [location.hash];
if (typeof window !== 'undefined') addEventListener('hashchange', () => { if (trail.at(-2) === location.hash) trail.pop(); else trail.push(location.hash); });
export function go(hash: string) { location.hash = hash; }
/** Returns to the previous screen, or to a sensible tab when the app was opened on this one. */
export function back(fallback: Tab = 'home') { if (trail.length > 1) history.back(); else location.hash = fallback; }

export function useRoute(): Route {
  const [route, set] = useState(() => parse(location.hash));
  useEffect(() => { const f = () => set(parse(location.hash)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return route;
}
