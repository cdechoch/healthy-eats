import { useState } from 'react';
import { ALERTS } from '../data/alerts';
import { useStore } from '../lib/store';
import { assess } from '../lib/score';
import { hosted } from '../lib/claude';
import { go } from '../lib/router';
import { ProductRow } from '../components/ui';
import type { Product } from '../types';

declare module 'react' { namespace JSX { interface IntrinsicElements { 'claude-share': React.HTMLAttributes<HTMLElement> } } }
const when = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function Me() {
  const s = useStore();
  const [sure, setSure] = useState(false);
  const [shown, setShown] = useState(15);
  const scans = s.scans.flatMap((x) => { const p = s.product(x.productId); return p ? [{ x, p }] : []; });
  const scores = scans.map(({ p }) => assess(p).score).filter((v): v is number => v !== null);
  const favs = s.prefs.favorites.map((id) => s.product(id)).filter((p): p is Product => !!p);
  return (
    <main>
      <header className="top"><h1 className="big">Me</h1>{hosted() && <claude-share />}</header>
      <section className="profile"><span className="avatar xl" aria-hidden="true">{(s.prefs.name || 'You').slice(0, 1).toUpperCase()}</span><div className="field grow"><label htmlFor="name">Your name</label><input id="name" value={s.prefs.name} placeholder="Add your name" autoComplete="given-name" onChange={(e) => s.setName(e.target.value)} /></div></section>
      <dl className="stats"><div><dt>Scans</dt><dd>{scans.length}</dd></div><div><dt>Average score</dt><dd>{scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 'None'}</dd></div><div><dt>Favorites</dt><dd>{favs.length}</dd></div></dl>

      <div className="section-head"><h2>Flag these for me</h2></div>
      <ul className="toggles">{ALERTS.map((a) => { const on = s.prefs.alerts.includes(a.id); return <li key={a.id}><button role="switch" aria-checked={on} onClick={() => s.toggleAlert(a.id)}><span className="grow"><b>{a.name}</b><span className="meta">{a.about}</span></span><i /></button></li>; })}</ul>
      <p className="meta">Alerts only change what is called out to you. They never change a score.</p>

      <div className="section-head"><h2>Favorites</h2></div>
      {favs.length ? <ul className="list">{favs.map((p) => <ProductRow key={p.id} p={p} onRemove={() => s.toggleFavorite(p)} />)}</ul> : <p className="lede">Tap the heart on any product to keep it here.</p>}

      <div className="section-head"><h2>Scan history</h2>{scans.length > 0 && (sure ? <span className="confirm"><button className="text-btn danger" onClick={() => { s.clearScans(); setSure(false); }}>Delete all</button><button className="text-btn" onClick={() => setSure(false)}>Keep</button></span> : <button className="text-btn" onClick={() => setSure(true)}>Clear</button>)}</div>
      {scans.length ? <ul className="list">{scans.slice(0, shown).map(({ x, p }) => <ProductRow key={x.id} p={p} meta={when(x.at)} onRemove={() => s.removeScan(x.id)} />)}</ul> : <p className="lede">Your scans will be listed here. <button className="text-btn" onClick={() => go('scan')}>Scan something</button></p>}
      {scans.length > shown && <button className="btn ghost" onClick={() => setShown(shown + 30)}>Show more</button>}

      <div className="section-head"><h2>About the data</h2></div>
      <button className="btn ghost" onClick={() => go('method')}>How scores work, and every source</button>
      {!hosted() && <div className="field"><label htmlFor="usda-key">USDA FoodData Central API key (stays on this device)</label><input id="usda-key" type="password" autoComplete="off" value={s.prefs.usdaKey} onChange={(e) => s.setKey(e.target.value)} /><p className="meta">With a key, any U.S. barcode is looked up live. <a href="https://fdc.nal.usda.gov/api-key-signup" target="_blank" rel="noreferrer">Get a free key from USDA</a></p></div>}
      <p className="fine">{s.synced === 'cloud' ? 'Your scans, favorites and alerts are saved privately to your Claude account.' : 'Your scans, favorites and alerts are saved on this device.'}</p>
    </main>
  );
}
