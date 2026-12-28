import { useEffect, useState } from 'react';
import { PRODUCTS, byScore } from '../data/catalog';
import { FINDINGS } from '../data/findings';
import { RULES } from '../data/additives';
import { useStore } from '../lib/store';
import { hosted } from '../lib/claude';
import { searchUsda } from '../lib/usda';
import { back, go } from '../lib/router';
import type { Product } from '../types';
import { ProductRow, RiskAccordion, Sources, StackHeader } from '../components/ui';

let lastQuery = '';
const IDEAS = ['ketchup', 'peanut butter', 'dark chocolate', 'mercury', 'Red 40', 'sucralose'];

export function Search() {
  const s = useStore();
  const [q, setQ] = useState(lastQuery);
  const [live, setLive] = useState<Product[]>([]);
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const has = (t: string) => words.length > 0 && words.every((w) => t.toLowerCase().includes(w));
  const products = [...PRODUCTS, ...s.custom.filter((p) => p.source === 'label')].filter((p) => has(`${p.brand} ${p.name} ${p.category} ${p.ingredients}`)).sort((a, b) => Number(has(`${b.brand} ${b.name}`)) - Number(has(`${a.brand} ${a.name}`)) || byScore(a, b)).slice(0, 30);
  const findings = FINDINGS.filter((f) => has(`${f.title} ${f.sub}`));
  const additives = RULES.filter((r) => has(`${r.label} ${r.what}`));
  const key = s.prefs.usdaKey;

  useEffect(() => {
    lastQuery = q;
    setLive([]);
    if (hosted() || !key || q.trim().length < 3) return;
    const c = new AbortController();
    const t = setTimeout(() => searchUsda(q, key, 25, c.signal).then((r) => setLive(r.filter((p) => !PRODUCTS.some((x) => x.id === p.id)))).catch(() => undefined), 500);
    return () => { clearTimeout(t); c.abort(); };
  }, [q, key]);

  return (
    <main>
      <StackHeader title="Search" onBack={() => back('home')} />
      <div className="field"><label htmlFor="q">Product, brand, ingredient or finding</label><input id="q" type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} /></div>
      {!words.length && <div className="chips">{IDEAS.map((i) => <button key={i} className="chip" onClick={() => setQ(i)}>{i}</button>)}</div>}
      {words.length > 0 && !products.length && !findings.length && !additives.length && !live.length && <p className="lede">No match for "{q.trim()}". <button className="text-btn" onClick={() => go('scan')}>Scan its label instead</button></p>}
      {findings.length > 0 && <><div className="section-head"><h2>Lab findings</h2></div><ul className="list">{findings.map((f) => <li key={f.id} className="p-row"><button className="p-row-main" onClick={() => go(`finding-${f.id}`)}><span className="grow"><span className="p-name">{f.title}</span><span className="meta">{f.count}</span></span></button></li>)}</ul></>}
      {additives.length > 0 && <><div className="section-head"><h2>Ingredients</h2></div><div className="accs">{additives.map((r) => <RiskAccordion key={r.id} title={r.label} value={{ revoked: 'Approval withdrawn', review: 'Flagged', watch: 'Early evidence', info: 'Permitted' }[r.tier]} band={r.tier === 'info' ? 'none' : r.tier === 'watch' ? 'mid' : 'bad'}><p><b>{r.what}.</b> {r.note}</p><Sources ids={r.sources} /></RiskAccordion>)}</div></>}
      {products.length > 0 && <><div className="section-head"><h2>Products</h2></div><ul className="list">{products.map((p) => <ProductRow key={p.id} p={p} />)}</ul></>}
      {live.length > 0 && <><div className="section-head"><h2>From USDA, live</h2></div><ul className="list">{live.map((p) => <LiveRow key={p.id} p={p} />)}</ul></>}
    </main>
  );
}
function LiveRow({ p }: { p: Product }) {
  const s = useStore();
  return <li className="p-row"><button className="p-row-main" onClick={() => { s.addScan(p); go(`product-${p.id}`); }}><span className="grow"><span className="p-brand">{p.brand}</span><span className="p-name">{p.name}</span></span></button></li>;
}
