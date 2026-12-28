import { useStore } from '../lib/store';
import { assess } from '../lib/score';
import { coverage, metalRisk, microplasticsFor, severityBand } from '../lib/contaminants';
import { alertHits } from '../data/alerts';
import { alternatives, categoryName } from '../data/catalog';
import { back, go } from '../lib/router';
import type { Band, Nutrients, SourceId } from '../types';
import { Pill, ProductCard, RadialGauge, RiskAccordion, Sources } from '../components/ui';
import { NaturalBar, RiskRows } from '../components/RiskRows';
import { ProductArt } from '../components/Art';
import { HeartIcon } from '../components/Icons';

const FACTS: [keyof Nutrients, string, string][] = [['kcal', 'Calories', ''], ['fat', 'Total fat', 'g'], ['satfat', 'Saturated fat', 'g'], ['sodium', 'Sodium', 'mg'], ['carbs', 'Carbohydrate', 'g'], ['fiber', 'Fiber', 'g'], ['sugars', 'Total sugars', 'g'], ['added', 'Added sugars', 'g'], ['protein', 'Protein', 'g']];
const show = (v: number | null, u: string) => (v === null ? 'Not listed' : `${v >= 10 || v === 0 ? Math.round(v) : +v.toFixed(1)}${u ? ' ' + u : ''}`);
const tierBand = { revoked: 'bad', review: 'bad', watch: 'mid', info: 'none' } as const;
const tierName = { revoked: 'Approval withdrawn', review: 'Flagged', watch: 'Early evidence', info: 'Permitted' } as const;

export function Details({ id }: { id: string }) {
  const s = useStore();
  const p = s.product(id);
  if (!p) return <main><p className="lede">That product is not saved here. <button className="text-btn" onClick={() => back('home')}>Go home</button></p></main>;
  const a = assess(p), metal = metalRisk(p), plastic = microplasticsFor(p), cov = coverage(p), hits = alertHits(p, s.prefs.alerts), alts = alternatives(p);
  const fav = s.isFavorite(p.id);
  const per = p.serving.size / 100;
  const flagged = a.rules.filter((r) => r.tier !== 'info'), plain = a.rules.filter((r) => r.tier === 'info');
  const parts: [string, number | null, number, string][] = [
    ['Nutrition', a.parts.nutrition, 60, 'From the 2023 Nutri-Score formula, using the label'],
    ['Processing', a.parts.processing, 25, a.nova === 4 ? `${a.upfMarkers} NOVA marker ingredient${a.upfMarkers > 1 ? 's' : ''}` : 'No NOVA marker ingredients'],
    ['Additives', a.parts.additives, 15, flagged.length ? `${flagged.length} with a safety flag` : 'None with a safety flag'],
  ];
  const used: SourceId[] = [...(p.source === 'label' ? [] : (['fdc'] as SourceId[])), 'nutriscore', 'nova', ...(metal ? (['tds', 'hands'] as SourceId[]) : []), 'cfia', ...a.rules.flatMap((r) => (r.tier === 'info' ? [] : r.sources))];
  return (
    <main className="modal">
      <header className="modal-head"><button className="text-btn strong" onClick={() => back('home')}>Done</button><button className={`icon-btn heart ${fav ? 'on' : ''}`} aria-pressed={fav} aria-label={fav ? 'Remove from favorites' : 'Save to favorites'} onClick={() => s.toggleFavorite(p)}><HeartIcon on={fav} /></button></header>
      <section className="d-hero"><ProductArt p={p} size={120} /><div className="grow"><p className="p-brand">{p.brand}</p><h1>{p.name}</h1><button className="text-btn" onClick={() => go(`category-${p.category}`)}>{categoryName(p.category)}</button></div></section>
      <section className="d-score"><RadialGauge score={a.score} band={a.band} /><div className="grow"><Pill band={a.band}>{a.score === null ? a.grade : `${a.grade} health grade`}</Pill>
        {a.score === null ? <p>The label record is missing calories, sugar, saturated fat or sodium, so we do not give a score.</p> : <ul className="parts">{parts.map(([n, v, max, why]) => <li key={n}><p><b>{n}</b><span>{v} of {max}</span></p><div className="bar one"><i style={{ width: `${((v ?? 0) / max) * 100}%` }} className={(v ?? 0) / max >= 0.7 ? 'good' : (v ?? 0) / max >= 0.4 ? 'mid' : 'bad'} /></div><p className="meta">{why}</p></li>)}</ul>}</div></section>

      {hits.length > 0 && <section className="hits"><h2>Your alerts</h2><ul>{hits.map((h) => <li key={h.id}>{h.text}</li>)}</ul></section>}

      <div className="section-head"><h2>Quick checks</h2></div>
      <RiskRows p={p} />
      <NaturalBar p={p} />

      <div className="section-head"><h2>Contaminant risk</h2></div>
      <div className="accs">
        <RiskAccordion title="Heavy metal risk" open value={metal ? (metal.severity === 'Undetected' ? 'None found' : metal.severity) : 'No data'} band={metal ? severityBand(metal.severity) : 'none'}>
          {metal ? <>
            <p className="risk-num"><b>{metal.score}</b> / 100 risk score</p>
            <p>FDA tested {metal.food.n} samples of the closest match, listed as <b>"{metal.food.name}"</b>. This is the food type, not this brand, and it does not change the score above.</p>
            <ul className="metals">{metal.metals.map((m) => <li key={m.key}><p><b>{m.name}</b> <span>{m.symbol}</span></p><div className="bar one"><i className={severityBand(m.severity)} style={{ width: `${m.ppb ? Math.max(5, Math.min(100, m.pct)) : 0}%` }} /></div><Pill band={severityBand(m.severity)}>{m.severity}</Pill><p className="meta">{m.ppb ? `${m.ppb} ppb, about ${m.ug < 0.01 ? 'under 0.01' : +m.ug.toFixed(2)} µg per serving` : 'Not found in any sample'}</p></li>)}</ul>
            <p className="meta">The bar fills when one serving{metal.dry ? ' (cooked)' : ''} reaches a strict daily level: 0.5 µg lead, 4.1 µg cadmium and 10 µg arsenic under California's Prop 65, and 7 µg mercury from EPA's reference dose for a 70 kg adult. FDA's own reference level for lead is 8.8 µg a day for women who could become pregnant and 2.2 µg for children.</p>
            {p.category === 'chocolate' && <p>FDA tested milk chocolate. Dark chocolate has more cocoa and tends to run higher: in a study of 72 dark chocolate and cocoa products, 43% passed the Prop 65 level for lead and 35% passed it for cadmium.</p>}
            <Sources ids={p.category === 'chocolate' ? ['tds', 'hands', 'irl'] : ['tds', 'irl']} />
          </> : <p>FDA's Total Diet Study has no food close enough to this one, so we show no result.</p>}
        </RiskAccordion>
        <RiskAccordion title="Microplastic risk" value={plastic?.level ?? 'No data'} band={plastic ? (plastic.level === 'Medium' ? 'mid' : 'good') : 'none'}><p>{plastic?.text ?? 'Nobody has published reliable microplastic counts for this kind of food. Studies so far cover protein foods, tea bags and bottled water, and no agency has set a safe level.'}</p><Sources ids={['milne', 'banaei']} /></RiskAccordion>
      </div>

      {a.rules.length > 0 && <><div className="section-head"><h2>Additives</h2></div>
        <div className="accs">{[...flagged, ...plain].map((r) => <RiskAccordion key={r.id} title={r.label} value={tierName[r.tier]} band={tierBand[r.tier] as Band}><p><b>{r.what}.</b> {r.note}</p><Sources ids={r.sources} /></RiskAccordion>)}</div></>}

      <div className="section-head"><h2>Ingredients</h2></div>
      {a.leaves.length ? <p className="ingr">{a.leaves.map((l, i) => <span key={l.text}><span className={l.rule ? `t-${l.rule.tier}` : ''}>{l.text.toLowerCase()}</span>{i < a.leaves.length - 1 ? ', ' : ''}</span>)}</p> : <p>Not on file.</p>}

      <div className="section-head"><h2>Nutrition facts</h2></div>
      <table className="facts"><thead><tr><th scope="col">Amount</th><th scope="col">Per serving</th><th scope="col">Per 100 {p.serving.unit}</th></tr></thead><tbody>{FACTS.map(([k, n, u]) => <tr key={k}><th scope="row">{n}</th><td>{show(p.n[k] === null || !per ? null : p.n[k]! * per, u)}</td><td>{show(p.n[k], u)}</td></tr>)}</tbody></table>
      {per > 0 && <p className="meta">Serving: {p.serving.text}, {p.serving.size} {p.serving.unit}.</p>}

      <div className="section-head"><h2>Primary sources and data coverage</h2></div>
      <section className="cover"><p className="risk-num"><b>{cov.pct}%</b> of what we look for is on record</p><ul>{cov.items.map((i) => <li key={i.label} className={i.got === 1 ? 'yes' : i.got > 0 ? 'part' : 'no'}><span className="grow">{i.label}</span><b>{i.got === 1 ? 'Yes' : i.got > 0 ? 'Part' : 'No'}</b></li>)}</ul>
        <p className="meta">{p.source === 'label' ? 'Label details came from your own photo or typing. Check them against the package.' : p.fdcId === 746771 ? `USDA lab-analyzed record ${p.fdcId}.` : `USDA record ${p.fdcId}, published ${new Date(p.published + 'T12:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}. Recipes change, so the package in your hand wins.`}</p></section>
      {p.fdcId && <a className="btn ghost" href={`https://fdc.nal.usda.gov/food-details/${p.fdcId}/nutrients`} target="_blank" rel="noreferrer">Open the USDA record</a>}
      <Sources ids={used} />

      {alts.length > 0 && <><div className="section-head"><h2>Top rated alternatives</h2></div><div className="carousel">{alts.map((x) => <ProductCard key={x.id} p={x} top />)}</div></>}
    </main>
  );
}
