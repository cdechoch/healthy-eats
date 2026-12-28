import { useEffect } from 'react';
import { useRoute, type Route, type Tab } from './lib/router';
import { TabBar } from './components/ui';
import { Home } from './screens/Home';
import { Lab, FindingView } from './screens/Lab';
import { Scan } from './screens/Scan';
import { Me } from './screens/Me';
import { Category } from './screens/Category';
import { Details } from './screens/Details';
import { Search } from './screens/Search';
import { Method } from './screens/Method';
import type { CategoryId } from './types';

const tabOf = (r: Route): Tab => (r.view === 'lab' || r.view === 'finding' ? 'lab' : r.view === 'scan' ? 'scan' : r.view === 'me' || r.view === 'method' ? 'me' : 'home');
const places = new Map<string, number>();

export function App() {
  const r = useRoute();
  const key = 'id' in r ? `${r.view}-${r.id}` : r.view;
  // Each screen remembers how far it was scrolled.
  useEffect(() => { scrollTo(0, places.get(key) ?? 0); const f = () => places.set(key, scrollY); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [key]);
  return (
    <div className="app">
      <div className="screen" key={key}>
        {r.view === 'home' && <Home />}
        {r.view === 'lab' && <Lab />}
        {r.view === 'scan' && <Scan />}
        {r.view === 'me' && <Me />}
        {r.view === 'search' && <Search />}
        {r.view === 'method' && <Method />}
        {r.view === 'finding' && <FindingView id={r.id} />}
        {r.view === 'category' && <Category id={r.id as CategoryId} />}
        {r.view === 'product' && <Details id={r.id} />}
      </div>
      <TabBar active={tabOf(r)} />
    </div>
  );
}
