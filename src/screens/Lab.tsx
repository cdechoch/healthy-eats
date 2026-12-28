import { useState } from 'react';
import { FINDINGS, findingById } from '../data/findings';
import { METALS, TDS, severityBand, severityOf, BENCHMARK } from '../lib/contaminants';
import { back } from '../lib/router';
import { LeaderboardRow, Pill, ScoreBadge, Sources } from '../components/ui';
import { Scene, sceneColor } from '../components/Art';
import { BackIcon } from '../components/Icons';
import { FindingCard } from './Home';

export function Lab() {
  const [q, setQ] = useState('');
  const hits = q.trim().length > 1 ? TDS.filter((f) => q.toLowerCase().trim().split(/\s+/).every((w) => f.name.toLowerCase().includes(w))).slice(0, 12) : [];
  return (
    <main>
      <header className="top"><h1 className="big">Lab</h1></header>
      <p className="lede">Measured results from government labs and peer-reviewed studies. Every list links to its source.</p>
      <div className="f-grid">{FINDINGS.map((f) => <FindingCard key={f.id} f={f} />)}</div>
      <div className="section-head"><h2>Look up a food FDA tested</h2></div>
      <div className="field"><label htmlFor="tds-q">Food name</label><input id="tds-q" type="search" value={q} placeholder="Spinach, rice, tuna" onChange={(e) => setQ(e.target.value)} /></div>
      {q.trim().length > 1 && hits.length === 0 && <p className="lede">FDA's Total Diet Study has no result under that name. Try a plainer word.</p>}
      <ul className="tds">{hits.map((f) => <li key={f.id}><b>{f.name}</b><span className="meta">Average of {f.n} sample{f.n > 1 ? 's' : ''}, parts per billion</span>
        <span className="tds-row">{METALS.map((m) => { const s = severityOf(((f[m.key] * 0.1) / BENCHMARK[m.key]) * 100); return <span key={m.key}><Pill band={severityBand(s)}>{m.name}</Pill><b>{f[m.key] === 0 ? 'None' : f[m.key]}</b></span>; })}</span></li>)}</ul>
      <Sources ids={['tds']} />
    </main>
  );
}

const PAGE = 25;
export function FindingView({ id }: { id: string }) {
  const f = findingById(id);
  const [high, setHigh] = useState(false);
  const [shown, setShown] = useState(PAGE);
  if (!f) return <main><p className="lede">That finding is not here. <button className="text-btn" onClick={() => back('lab')}>Back to Lab</button></p></main>;
  const ranked = f.rows.map((row, i) => ({ row, rank: i + 1 }));
  const rows = high ? [...ranked].reverse() : ranked;
  return (
    <main className="flush">
      <div className="hero" style={{ background: sceneColor(f.scene) }}>
        <Scene kind={f.scene} />
        <button className="icon-btn on-dark" aria-label="Back" onClick={() => back('lab')}><BackIcon /></button>
        <div className="hero-text"><Pill band="dark">Lab finding · {f.when}</Pill><h1>{f.title}</h1><p>{f.sub}</p></div>
      </div>
      <div className="pad">
        {f.act && <p className="act">{f.act}</p>}
        <div className="stats-line"><p>Measured in {f.unit}</p><div className="seg" role="group" aria-label="Order"><button aria-pressed={!high} onClick={() => setHigh(false)}>Lowest first</button><button aria-pressed={high} onClick={() => setHigh(true)}>Highest first</button></div></div>
        <ol className="list lead">{rows.slice(0, shown).map(({ row, rank }) => <LeaderboardRow key={row.name} row={row} rank={rank} />)}</ol>
        {rows.length > shown && <button className="btn ghost" onClick={() => setShown(shown + 50)}>Show more, {rows.length - shown} left</button>}
        <div className="key"><ScoreBadge score={null} band="good" text="Low" size={34} /><ScoreBadge score={null} band="mid" text="Mid" size={34} /><ScoreBadge score={null} band="bad" text="High" size={34} /><p>{f.colors}</p></div>
        <div className="section-head"><h2>What it means</h2></div>
        {f.body.map((t) => <p key={t}>{t}</p>)}
        <div className="section-head"><h2>Primary sources</h2></div>
        <Sources ids={f.sources} />
      </div>
    </main>
  );
}
