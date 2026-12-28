import { FINDINGS, type Finding } from '../data/findings';
import { CATEGORIES, PRODUCTS, inCategory, topPicks } from '../data/catalog';
import { useStore } from '../lib/store';
import { go } from '../lib/router';
import { assess } from '../lib/score';
import { Pill, ProductCard, SectionHead } from '../components/ui';
import { ProductArt, Scene, sceneColor } from '../components/Art';
import { LogoMark, SearchIcon } from '../components/Icons';
import type { Product } from '../types';

export function FindingCard({ f }: { f: Finding }) {
  return (
    <button className="f-card" style={{ background: sceneColor(f.scene) }} onClick={() => go(`finding-${f.id}`)}>
      <Scene kind={f.scene} /><Pill band="dark">Lab finding</Pill><span className="f-text"><b>{f.title}</b><span>{f.count}</span></span>
    </button>
  );
}

const SAMPLES = ['fdc-2560353', 'fdc-746771', 'fdc-2032302', 'fdc-2619128', 'fdc-2030969', 'fdc-2562699'];
export const samples = () => SAMPLES.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => !!p);

export function Home() {
  const s = useStore();
  const recent = [...new Map(s.scans.map((x) => [x.productId, x])).values()].map((x) => s.product(x.productId)).filter((p): p is Product => !!p).slice(0, 12);
  return (
    <main>
      <header className="top"><span className="brand"><LogoMark /><h1>Healthy Eats</h1></span><button className="icon-btn" aria-label="Search" onClick={() => go('search')}><SearchIcon /></button><button className="avatar" aria-label="Your profile" onClick={() => go('me')}>{(s.prefs.name || 'You').slice(0, 1).toUpperCase()}</button></header>

      <SectionHead title="Lab findings" link="See all" to="lab" />
      <div className="carousel wide">{FINDINGS.map((f) => <FindingCard key={f.id} f={f} />)}</div>

      <SectionHead title="Recent scans" link={recent.length ? 'History' : undefined} to="me" />
      {recent.length === 0 && <p className="lede">Nothing scanned yet. Open one of these real products to see how it works.</p>}
      <div className="carousel">{(recent.length ? recent : samples()).map((p) => <ProductCard key={p.id} p={p} />)}</div>

      <SectionHead title="Healthy Eats' latest picks" />
      <div className="carousel">{topPicks().map((p) => <ProductCard key={p.id} p={p} top />)}</div>

      <SectionHead title="Products" />
      <ul className="cats">{CATEGORIES.map((c) => { const list = inCategory(c.id); return <li key={c.id}><button onClick={() => go(`category-${c.id}`)}><ProductArt p={list[0]} size={48} /><span className="grow"><b>{c.name}</b><span className="meta">{list.length} rated, best {assess(list[0]).score}</span></span></button></li>; })}</ul>
      <p className="fine">Label data from USDA FoodData Central. Healthy Eats gives general information, not medical advice.</p>
    </main>
  );
}
