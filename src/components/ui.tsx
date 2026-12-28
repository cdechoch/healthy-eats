import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { SOURCES } from '../data/sources';
import type { FindingRow } from '../data/findings';
import type { Band, Product, SourceId } from '../types';
import { assess } from '../lib/score';
import { go, type Tab } from '../lib/router';
import { ProductArt } from './Art';
import { BackIcon, ChevronIcon, CloseIcon, HomeIcon, LabIcon, LinkIcon, MeIcon, ScanIcon } from './Icons';

/** Circular score with a ring that fills to the score. */
export function ScoreBadge({ score, band, size = 44, text }: { score: number | null; band: Band; size?: number; text?: string }) {
  const r = 19, c = 2 * Math.PI * r, share = text ? 1 : (score ?? 0) / 100;
  return (
    <span className={`score ${band}`} style={{ width: size, height: size }} role="img" aria-label={text ? text : score === null ? 'No score' : `Score ${score} out of 100`}>
      <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21.500" fill="#fff" /><circle cx="22" cy="22" r={r} className="track" /><circle cx="22" cy="22" r={r} className="fill" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 22 22)" /></svg>
      <b style={{ fontSize: size * (text && text.length > 3 ? 0.27 : text ? 0.32 : 0.36) }}>{text ?? score ?? '?'}</b>
    </span>
  );
}

export function RadialGauge({ score, band }: { score: number | null; band: Band }) {
  const r = 52, c = Math.PI * r * 1.5, share = (score ?? 0) / 100;
  return (
    <div className={`gauge ${band}`} role="img" aria-label={score === null ? 'No score yet' : `Score ${score} out of 100`}>
      <svg viewBox="0 0 128 118" aria-hidden="true">
        <circle cx="64" cy="64" r={r} className="track" strokeDasharray={`${c} 400`} transform="rotate(135 64 64)" />
        <circle cx="64" cy="64" r={r} className="fill" strokeDasharray={`${c * share} 400`} transform="rotate(135 64 64)" />
      </svg>
      <p><b>{score ?? '?'}</b><span>/ 100</span></p>
    </div>
  );
}

export const Pill = ({ band = 'none', children }: { band?: Band | 'dark'; children: ReactNode }) => <span className={`pill ${band}`}>{children}</span>;

export function SectionHead({ title, link, to }: { title: string; link?: string; to?: string }) {
  return <div className="section-head"><h2>{title}</h2>{link && to && <button className="text-btn" onClick={() => go(to)}>{link}</button>}</div>;
}

export function ProductCard({ p, top = false }: { p: Product; top?: boolean }) {
  const a = assess(p);
  return (
    <button className="p-card" onClick={() => go(`product-${p.id}`)}>
      <span className="p-pic"><ProductArt p={p} size={92} /><ScoreBadge score={a.score} band={a.band} size={40} /></span>
      {top && a.band === 'good' && <Pill band="good">Top rated</Pill>}
      <span className="p-brand">{p.brand}</span>
      <span className="p-name">{p.name}</span>
    </button>
  );
}

export function ProductRow({ p, meta, onRemove }: { p: Product; meta?: string; onRemove?: () => void }) {
  const a = assess(p);
  return (
    <li className="p-row">
      <button className="p-row-main" onClick={() => go(`product-${p.id}`)}>
        <ProductArt p={p} size={52} />
        <span className="grow"><span className="p-brand">{p.brand}</span><span className="p-name">{p.name}</span>{meta && <span className="meta">{meta}</span>}</span>
        <span className={`score-pill ${a.band}`}>{a.score ?? '?'}</span>
      </button>
      {onRemove && <button className="icon-btn small" aria-label={`Remove ${p.name}`} onClick={onRemove}><CloseIcon /></button>}
    </li>
  );
}

export function RiskAccordion({ title, value, band, open: initial = false, children }: { title: string; value: string; band: Band; open?: boolean; children: ReactNode }) {
  const [open, set] = useState(initial);
  const id = useId();
  return (
    <div className={`acc ${open ? 'open' : ''}`}>
      <button aria-expanded={open} aria-controls={id} onClick={() => set(!open)}><span className="grow">{title}</span><Pill band={band}>{value}</Pill><ChevronIcon /></button>
      <div className="acc-body" id={id} inert={!open}><div>{children}</div></div>
    </div>
  );
}

export function LeaderboardRow({ row, rank }: { row: FindingRow; rank: number }) {
  return (
    <li className="lead-row"><span className="rank">{rank}</span><span className="grow"><b>{row.name}</b><span className="meta">{row.note}</span></span><ScoreBadge score={null} band={row.band} text={row.badge} size={48} /></li>
  );
}

export const Sources = ({ ids }: { ids: readonly SourceId[] }) => (
  <ul className="sources">{[...new Set(ids)].map((id) => { const s = SOURCES[id]; return <li key={id}><a href={s.url} target="_blank" rel="noreferrer"><span className="grow"><b>{s.org}</b><span>{s.title}</span></span><LinkIcon /></a></li>; })}</ul>
);

export function StackHeader({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  return <header className="stack-head"><button className="icon-btn" aria-label="Back" onClick={onBack}><BackIcon /></button><h1>{title}</h1><span className="right">{right}</span></header>;
}

export function BottomSheet({ open, label, id, onClose, children }: { open: boolean; label: string; id: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    if (!open) return;
    ref.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [open, onClose]);
  const down = (e: PointerEvent) => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (start.current !== null) setDrag(Math.max(0, e.clientY - start.current)); };
  const up = () => { if (drag > 90) onClose(); setDrag(0); start.current = null; };
  return (
    <div className={`sheet ${open ? 'open' : ''}`} ref={ref} tabIndex={-1} role="dialog" aria-label={label} inert={!open} style={drag ? { transform: `translate(-50%, ${drag}px)`, transition: 'none' } : undefined}>
      <div className="grab" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><i /></div>
      <button className="icon-btn sheet-x" aria-label="Close" onClick={onClose}><CloseIcon /></button>
      <div className="sheet-body" key={id}>{children}</div>
    </div>
  );
}

const TABS: { id: Tab; name: string; icon: () => ReactNode }[] = [{ id: 'home', name: 'Home', icon: HomeIcon }, { id: 'lab', name: 'Lab', icon: LabIcon }, { id: 'scan', name: 'Scan', icon: ScanIcon }, { id: 'me', name: 'Me', icon: MeIcon }];
export function TabBar({ active }: { active: Tab }) {
  return <nav className="tabs" aria-label="Main">{TABS.map(({ id, name, icon: Icon }) => <button key={id} aria-current={active === id ? 'page' : undefined} onClick={() => go(id)}><Icon /><span>{name}</span></button>)}</nav>;
}
