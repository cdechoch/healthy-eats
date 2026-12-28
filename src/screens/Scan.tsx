import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { Nutrients, Product } from '../types';
import { checkDigitOk, decodePhoto, gtinKey, upcaBars, watchVideo } from '../lib/barcode';
import { hosted, type Sample } from '../lib/claude';
import { draftToProduct, labelReaderReady, readLabel, type LabelDraft } from '../lib/labelReader';
import { lookupBarcode } from '../lib/usda';
import { session } from '../lib/session';
import { useStore } from '../lib/store';
import { go } from '../lib/router';
import { assess } from '../lib/score';
import { PRODUCTS, findByBarcode } from '../data/catalog';
import { alertHits } from '../data/alerts';
import { BottomSheet, Pill, RadialGauge } from '../components/ui';
import { NaturalBar, RiskRows } from '../components/RiskRows';
import { ProductArt } from '../components/Art';
import { CameraIcon, CloseIcon, KeysIcon, LabelIcon, LogoMark, PhotoIcon } from '../components/Icons';
import { samples } from './Home';

type Sheet = { kind: 'result'; p: Product } | { kind: 'missing'; code: string; error?: string } | { kind: 'form' } | { kind: 'code' } | null;
let lastSheet: Sheet = null;

const BLANK: LabelDraft = { name: '', brand: '', ingredients: '', servingG: null, unit: 'g', per: { kcal: null, protein: null, fat: null, satfat: null, carbs: null, sugars: null, added: null, fiber: null, sodium: null } };
const FIELDS: [keyof Nutrients, string][] = [['kcal', 'Calories'], ['fat', 'Total fat, g'], ['satfat', 'Saturated fat, g'], ['sodium', 'Sodium, mg'], ['carbs', 'Carbohydrate, g'], ['fiber', 'Fiber, g'], ['sugars', 'Total sugars, g'], ['added', 'Added sugars, g'], ['protein', 'Protein, g']];

const Bars = ({ code }: { code: string }) => { const b = upcaBars(code); return <svg className="bars" viewBox="0 0 95 44" preserveAspectRatio="none" aria-hidden="true"><path d={[...b].map((c, i) => (c === '1' ? `M${i} 0h1v44h-1z` : '')).join('')} /></svg>; };

export function Scan() {
  const s = useStore();
  const [sheet, setSheetRaw] = useState<Sheet>(() => (session.draft ? { kind: 'form' } : lastSheet));
  const setSheet = useCallback((v: Sheet) => { lastSheet = v; setSheetRaw(v); }, []);
  const [target, setTarget] = useState<Product>(() => samples()[0]);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [camera, setCamera] = useState(false);
  const [reader, setReader] = useState<Sample | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const timer = useRef(0);
  const store = useRef(s);
  store.current = s;

  useEffect(() => { labelReaderReady().then((r) => setReader(() => r)); /* the reader is itself a function, so wrap it for useState */ }, []);
  const stopCamera = useCallback(() => { stop.current?.(); stop.current = null; setCamera(false); }, []);
  useEffect(() => () => { stop.current?.(); clearTimeout(timer.current); }, []);

  const open = useCallback((p: Product) => { store.current.addScan(p); setTarget(p); setBusy(''); setNote(''); setSheet({ kind: 'result', p }); }, [setSheet]);

  const handleCode = useCallback(async (code: string) => {
    stopCamera();
    const known = findByBarcode(code) ?? store.current.custom.find((p) => p.upcs.some((u) => gtinKey(u) === gtinKey(code)));
    if (known) return open(known);
    session.upc = code;
    const key = store.current.prefs.usdaKey;
    if (!hosted() && key) {
      setBusy('Asking USDA');
      try { const hit = await lookupBarcode(code, key); if (hit) return open(hit); }
      catch (e) { setBusy(''); return setSheet({ kind: 'missing', code, error: (e as Error).message }); }
      setBusy('');
    }
    setSheet({ kind: 'missing', code });
  }, [open, setSheet, stopCamera]);

  async function startCamera() {
    setNote('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } } });
      const v = video.current!;
      v.srcObject = stream;
      await v.play();
      setCamera(true);
      let done = false;
      const end = await watchVideo(v, (code) => { if (!done && checkDigitOk(code)) { done = true; handleCode(code); } });
      stop.current = () => { end(); stream.getTracks().forEach((t) => t.stop()); v.srcObject = null; };
      if (done) stopCamera();
    } catch { stopCamera(); setNote('Live camera is not available here. Use "Photo of barcode" and your camera will open.'); }
  }

  async function onBarcodePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setNote(''); setBusy('Reading barcode');
    const code = await decodePhoto(file).catch(() => null);
    setBusy('');
    if (code) handleCode(code); else setNote('No barcode found in that photo. Fill the frame with it, keep it flat and in focus, or type the number.');
  }

  async function onLabelPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file || !reader) return;
    setNote(''); setSheet(null); setBusy('Reading label');
    try { session.draft = await readLabel(reader, file); setSheet({ kind: 'form' }); }
    catch (err) {
      const code = (err as { code?: string }).code;
      setNote(code === 'rate_limited' ? 'Claude is busy. Try again in a minute, or type the label in.' : code === 'not_granted' ? 'Reading labels needs your permission. You can still type the label in.' : 'That label was too hard to read. Get closer, avoid glare, or type it in.');
    }
    setBusy('');
  }

  function trySample(p: Product) { stopCamera(); setSheet(null); setTarget(p); setNote(''); setBusy('Scanning'); clearTimeout(timer.current); timer.current = window.setTimeout(() => open(p), 900); }
  const typeLabel = () => { session.draft = structuredClone(BLANK); setSheet({ kind: 'form' }); };
  const closeSheet = useCallback(() => { session.draft = null; setSheet(null); }, [setSheet]);

  return (
    <main className="scan">
      <div className="finder">
        <video ref={video} playsInline muted hidden={!camera} />
        {!camera && <div className="mock" aria-hidden="true"><ProductArt p={target} size={150} />{target.upcs[0] && <Bars code={target.upcs[0]} />}</div>}
        <div className={`frame ${busy || camera ? 'live' : ''}`} aria-hidden="true"><i /></div>
        <p className="point" role="status">{busy || 'Point at a barcode'}</p>
        {camera ? <button className="btn light" onClick={stopCamera}>Stop camera</button> : <button className="btn light" onClick={startCamera}><CameraIcon />Use live camera</button>}
      </div>
      <div className="controls">
        {note && <p className="note" role="alert">{note}</p>}
        <div className="ways">
          <label className="way"><PhotoIcon /><span>Photo of barcode</span><input id="barcode-photo" type="file" accept="image/*" capture="environment" onChange={onBarcodePhoto} /></label>
          {reader ? <label className="way"><LabelIcon /><span>Photo of label</span><input id="label-photo" type="file" accept="image/*" capture="environment" onChange={onLabelPhoto} /></label> : <button className="way" onClick={typeLabel}><LabelIcon /><span>Type the label</span></button>}
          <button className="way" onClick={() => setSheet({ kind: 'code' })}><KeysIcon /><span>Type barcode</span></button>
        </div>
        <h2>Try a sample scan</h2>
        <div className="carousel tight">{samples().map((p) => <button key={p.id} className="sample" onClick={() => trySample(p)}><ProductArt p={p} size={46} /><span>{p.brand === 'Fresh produce' ? p.name : p.brand}</span></button>)}</div>
      </div>

      <BottomSheet open={!!sheet} id={sheet?.kind === 'result' ? sheet.p.id : sheet?.kind ?? 'none'} label="Scan result" onClose={closeSheet}>
        {sheet?.kind === 'result' && <Result p={sheet.p} />}
        {sheet?.kind === 'missing' && <Missing code={sheet.code} error={sheet.error} canRead={!!reader} onPhoto={onLabelPhoto} onType={typeLabel} />}
        {sheet?.kind === 'code' && <CodeForm onCode={handleCode} />}
        {sheet?.kind === 'form' && <LabelForm onDone={(p) => { session.draft = null; session.upc = ''; open(p); }} />}
      </BottomSheet>
    </main>
  );
}

function Result({ p }: { p: Product }) {
  const s = useStore();
  const a = assess(p), hits = alertHits(p, s.prefs.alerts);
  return (
    <>
      <div className="r-head"><ProductArt p={p} size={84} /><div className="grow"><p className="p-brand">{p.brand}</p><h2>{p.name}</h2><Pill band={a.band}>{a.score === null ? a.grade : `${a.grade} health grade`}</Pill></div><RadialGauge score={a.score} band={a.band} /></div>
      {hits.length > 0 && <div className="hits slim"><ul>{hits.map((h) => <li key={h.id}>{h.text}</li>)}</ul></div>}
      <button className="btn" onClick={() => go(`product-${p.id}`)}>See full results</button>
      <RiskRows p={p} />
      <NaturalBar p={p} />
      <p className="sheet-brand"><LogoMark size={24} />Healthy Eats</p>
    </>
  );
}

function Missing({ code, error, canRead, onPhoto, onType }: { code: string; error?: string; canRead: boolean; onPhoto: (e: ChangeEvent<HTMLInputElement>) => void; onType: () => void }) {
  return (
    <div className="stack">
      <h2>We don't have this one yet</h2>
      <p>Barcode {code} is not among the {PRODUCTS.length} products built in. {error ?? (hosted() ? 'The label itself is the best source, so scan that instead.' : 'Add a free USDA key under Me to look up any U.S. barcode, or use the label.')}</p>
      {canRead && <label className="btn file"><LabelIcon />Photograph the label<input id="missing-photo" type="file" accept="image/*" capture="environment" onChange={onPhoto} /></label>}
      <button className={canRead ? 'btn ghost' : 'btn'} onClick={onType}>Type the label in</button>
      <p className="meta">Get the ingredient list and the nutrition panel in one shot if you can.</p>
    </div>
  );
}

function CodeForm({ onCode }: { onCode: (c: string) => void }) {
  const [v, set] = useState(session.upc);
  const digits = v.replace(/\D/g, '');
  const ok = digits.length >= 8 && digits.length <= 14;
  const submit = (e: FormEvent) => { e.preventDefault(); if (ok) onCode(digits); };
  return (
    <form className="stack" onSubmit={submit}>
      <h2>Type the barcode number</h2>
      <div className="field"><label htmlFor="code">Digits under the bars</label><input id="code" inputMode="numeric" autoComplete="off" value={v} placeholder="013000006408" onChange={(e) => { session.upc = e.target.value; set(e.target.value); }} /></div>
      {ok && !checkDigitOk(digits) && <p className="meta">The last digit does not match the others, so one may be mistyped. You can still search.</p>}
      <button className="btn" disabled={!ok}>Look it up</button>
    </form>
  );
}

function LabelForm({ onDone }: { onDone: (p: Product) => void }) {
  const [d, set] = useState<LabelDraft>(session.draft ?? BLANK);
  const up = (patch: Partial<LabelDraft>) => { const n = { ...d, ...patch }; session.draft = n; set(n); };
  const n = (v: string) => (v.trim() === '' || !Number.isFinite(Number(v)) ? null : Math.max(0, Number(v)));
  const need = [[d.ingredients.trim() === '', 'ingredients'], [!d.servingG, 'serving size'], [d.per.kcal === null, 'calories'], [d.per.sugars === null, 'total sugars'], [d.per.satfat === null && d.per.fat !== 0, 'saturated fat'], [d.per.sodium === null, 'sodium']].filter(([x]) => x).map(([, t]) => t as string);
  const submit = (e: FormEvent) => { e.preventDefault(); onDone(draftToProduct(d, session.upc || undefined)); };
  return (
    <form className="stack" onSubmit={submit}>
      <h2>{d.photo ? 'Check what we read' : 'Enter the label'}</h2>
      {d.photo && <p>Compare this with the package and fix anything that is off. The score uses these numbers.</p>}
      <div className="two"><div className="field"><label htmlFor="l-name">Product</label><input id="l-name" value={d.name} onChange={(e) => up({ name: e.target.value })} /></div><div className="field"><label htmlFor="l-brand">Brand</label><input id="l-brand" value={d.brand} onChange={(e) => up({ brand: e.target.value })} /></div></div>
      <div className="field"><label htmlFor="l-ingr">Ingredients, separated by commas</label><textarea id="l-ingr" rows={4} value={d.ingredients} onChange={(e) => up({ ingredients: e.target.value })} /></div>
      <h3>Per serving</h3>
      <div className="two"><div className="field"><label htmlFor="l-size">Serving size, {d.unit}</label><input id="l-size" type="number" inputMode="decimal" min="0" step="any" defaultValue={d.servingG ?? ''} onChange={(e) => up({ servingG: n(e.target.value) })} /></div>
        {FIELDS.map(([k, label]) => <div className="field" key={k}><label htmlFor={`l-${k}`}>{label}</label><input id={`l-${k}`} type="number" inputMode="decimal" min="0" step="any" defaultValue={d.per[k] ?? ''} onChange={(e) => up({ per: { ...d.per, [k]: n(e.target.value) } })} /></div>)}</div>
      {need.length > 0 && <p className="meta">Still needed for a score: {need.join(', ')}.</p>}
      <button className="btn" disabled={!d.ingredients.trim() && d.per.kcal === null}>{need.length ? 'Check it without a score' : 'Score it'}</button>
      <button type="button" className="btn ghost" onClick={() => { session.draft = null; go('home'); }}><CloseIcon />Cancel</button>
    </form>
  );
}
