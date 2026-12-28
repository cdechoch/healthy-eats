import { useMemo, useState } from 'react';
import { categoryName, inCategory } from '../data/catalog';
import type { CategoryId, Product } from '../types';
import { assess } from '../lib/score';
import { back, go } from '../lib/router';
import { ProductRow, ScoreBadge, StackHeader } from '../components/ui';
import { ProductArt } from '../components/Art';
import { FilterIcon } from '../components/Icons';

const FILTERS: { id: string; name: string; test: (p: Product) => boolean }[] = [
  { id: 'clean', name: 'Clean, 70 or more', test: (p) => (assess(p).score ?? 0) >= 70 },
  { id: 'noupf', name: 'Not ultra-processed', test: (p) => assess(p).nova !== 4 },
  { id: 'nooil', name: 'No seed oils', test: (p) => !assess(p).leaves.some((l) => l.rule?.tag === 'seedoil') },
  { id: 'nodye', name: 'No artificial dyes', test: (p) => !assess(p).rules.some((r) => r.tag === 'dye') },
  { id: 'nohfcs', name: 'No corn syrup', test: (p) => !/corn syrup/i.test(p.ingredients) },
];

export function Category({ id }: { id: CategoryId }) {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState<string[]>([]);
  const all = useMemo(() => inCategory(id), [id]);
  const list = all.filter((p) => FILTERS.every((f) => !on.includes(f.id) || f.test(p)));
  const avg = Math.round(all.reduce((s, p) => s + (assess(p).score ?? 0), 0) / (all.length || 1));
  const clean = all.filter(FILTERS[0].test).length;
  const name = categoryName(id);
  return (
    <main>
      <StackHeader title={name} onBack={() => back('home')} />
      <nav className="crumbs" aria-label="Breadcrumb"><button className="text-btn" onClick={() => go('home')}>Products</button><span aria-hidden="true">›</span><span>{name}</span></nav>
      <div className="stats-line"><p>{all.length} rated, average {avg}, {clean} clean</p><button className="chip" aria-expanded={open} onClick={() => setOpen(!open)}><FilterIcon />Filter{on.length ? ` (${on.length})` : ''}</button></div>
      {open && <div className="chips">{FILTERS.map((f) => <button key={f.id} className="chip" aria-pressed={on.includes(f.id)} onClick={() => setOn(on.includes(f.id) ? on.filter((x) => x !== f.id) : [...on, f.id])}>{f.name}</button>)}</div>}

      {all.length >= 3 && <>
        <div className="section-head"><h2>Top of the category</h2></div>
        <ol className="podium">{all.slice(0, 3).map((p, i) => { const a = assess(p); return <li key={p.id}><button onClick={() => go(`product-${p.id}`)}><span className="place">#{i + 1}</span><ProductArt p={p} size={84} /><ScoreBadge score={a.score} band={a.band} size={44} /><span className="p-brand">{p.brand}</span><span className="p-name">{p.name}</span></button></li>; })}</ol>
      </>}

      <div className="section-head"><h2>All {name.toLowerCase()}</h2></div>
      {list.length ? <ul className="list">{list.map((p) => <ProductRow key={p.id} p={p} />)}</ul> : <p className="lede">Nothing in this category passes those filters. <button className="text-btn" onClick={() => setOn([])}>Clear filters</button></p>}
    </main>
  );
}
