import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_ALERTS } from '../data/alerts';
import { PRODUCTS } from '../data/catalog';
import type { AlertId, Product, Scan } from '../types';
import { hosted, useCapability, type Db } from './claude';

interface Prefs { favorites: string[]; alerts: AlertId[]; name: string; usdaKey: string; updated: number }
interface State { scans: Scan[]; custom: Product[]; prefs: Prefs }
interface Store extends State {
  synced: 'local' | 'cloud';
  product(id: string): Product | undefined;
  addScan(p: Product): void; clearScans(): void; removeScan(id: string): void;
  isFavorite(id: string): boolean; toggleFavorite(p: Product): void;
  toggleAlert(id: AlertId): void; setName(v: string): void; setKey(v: string): void;
}

const KEY = 'healthy-eats-v1';
const EMPTY: State = { scans: [], custom: [], prefs: { favorites: [], alerts: DEFAULT_ALERTS, name: '', usdaKey: '', updated: 0 } };
const bundled = new Map(PRODUCTS.map((p) => [p.id, p]));

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<State> | null;
    return s ? { scans: s.scans ?? [], custom: s.custom ?? [], prefs: { ...EMPTY.prefs, ...s.prefs } } : EMPTY;
  } catch { return EMPTY; }
}
const newest = (a: Scan, b: Scan) => b.at.localeCompare(a.at);
const union = <T extends { id: string }>(a: T[], b: T[]) => [...new Map([...a, ...b].map((x) => [x.id, x])).values()];

/** One private document per scan, per saved product, and one for preferences. */
class Cloud {
  private chain: Promise<unknown> = Promise.resolve();
  private constructor(private db: Db, private base: string) {}
  static async open(): Promise<Cloud | null> {
    if (!hosted()) return null;
    const [db, user] = await Promise.all([useCapability<Db>('db'), useCapability<{ id(): Promise<string | null> }>('user')]);
    const id = db && user ? await user.id().catch(() => null) : null;
    return db && id ? new Cloud(db, `data/users/${id}`) : null;
  }
  async read(): Promise<State | null> {
    const snap = await this.db.collection(this.base).get();
    if (snap.metadata?.fromCache) return null;
    const docs = snap.docs.map((d) => d.data() as { kind?: string; value?: unknown });
    const pick = <T,>(k: string) => docs.filter((d) => d.kind === k).map((d) => structuredClone(d.value) as T);
    return { scans: pick<Scan>('scan'), custom: pick<Product>('product'), prefs: { ...EMPTY.prefs, ...(pick<Partial<Prefs>>('prefs')[0] ?? {}) } };
  }
  put(kind: string, id: string, value: object) { this.queue(() => this.db.doc(`${this.base}/${kind}-${id}`).set({ kind, value })); }
  drop(kind: string, id: string) { this.queue(() => this.db.doc(`${this.base}/${kind}-${id}`).delete()); }
  private queue(job: () => Promise<unknown>) { this.chain = this.chain.then(job).catch(() => undefined); }
}

const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [synced, setSynced] = useState<'local' | 'cloud'>('local');
  const cloud = useRef<Cloud | null>(null);
  const live = useRef(state);
  live.current = state;

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ } }, [state]);

  useEffect(() => {
    let gone = false;
    (async () => {
      const c = await Cloud.open();
      const remote = c ? await c.read().catch(() => null) : null;
      if (gone || !c || !remote) return;
      const mine = live.current;
      const have = new Set([...remote.scans, ...remote.custom].map((x) => x.id));
      mine.scans.filter((s) => !have.has(s.id)).forEach((s) => c.put('scan', s.id, s));
      mine.custom.filter((p) => !have.has(p.id)).forEach((p) => c.put('product', p.id, p));
      const prefs = remote.prefs.updated >= mine.prefs.updated ? { ...remote.prefs, usdaKey: mine.prefs.usdaKey } : mine.prefs;
      cloud.current = c;
      if (prefs === mine.prefs && mine.prefs.updated) c.put('prefs', 'main', { ...prefs, usdaKey: '' });
      setState({ scans: union(remote.scans, mine.scans).sort(newest), custom: union(remote.custom, mine.custom), prefs });
      setSynced('cloud');
    })();
    return () => { gone = true; };
  }, []);

  const setPrefs = useCallback((patch: (p: Prefs) => Partial<Prefs>) => {
    const prefs = { ...live.current.prefs, ...patch(live.current.prefs), updated: Date.now() };
    live.current = { ...live.current, prefs };
    setState((s) => ({ ...s, prefs }));
    cloud.current?.put('prefs', 'main', { ...prefs, usdaKey: '' });
  }, []);

  const keep = useCallback((p: Product) => {
    if (bundled.has(p.id) || live.current.custom.some((x) => x.id === p.id)) return;
    setState((s) => ({ ...s, custom: union(s.custom, [p]) }));
    cloud.current?.put('product', p.id, p);
  }, []);

  const store = useMemo<Store>(() => ({
    ...state, synced,
    product: (id) => bundled.get(id) ?? state.custom.find((p) => p.id === id),
    addScan(p) {
      keep(p);
      const scan: Scan = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, productId: p.id, at: new Date().toISOString() };
      setState((s) => ({ ...s, scans: [scan, ...s.scans].slice(0, 300) }));
      cloud.current?.put('scan', scan.id, scan);
    },
    removeScan(id) { setState((s) => ({ ...s, scans: s.scans.filter((x) => x.id !== id) })); cloud.current?.drop('scan', id); },
    clearScans() { live.current.scans.forEach((s) => cloud.current?.drop('scan', s.id)); setState((s) => ({ ...s, scans: [] })); },
    isFavorite: (id) => state.prefs.favorites.includes(id),
    toggleFavorite(p) { keep(p); setPrefs((x) => ({ favorites: x.favorites.includes(p.id) ? x.favorites.filter((f) => f !== p.id) : [p.id, ...x.favorites] })); },
    toggleAlert(id) { setPrefs((x) => ({ alerts: x.alerts.includes(id) ? x.alerts.filter((a) => a !== id) : [...x.alerts, id] })); },
    setName(v) { setPrefs(() => ({ name: v.slice(0, 40) })); },
    setKey(v) { setPrefs(() => ({ usdaKey: v.trim() })); },
  }), [state, synced, keep, setPrefs]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
