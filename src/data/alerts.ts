import type { AlertId, Product } from '../types';
import { assess } from '../lib/score';
import { engineeredCrops } from '../lib/ingredients';
import { glyphosateFor, metalRisk } from '../lib/contaminants';

export const ALERTS: { id: AlertId; name: string; about: string; test: (p: Product) => string | null }[] = [
  { id: 'seedoils', name: 'Seed oils', about: 'Canola, soybean, corn, sunflower and similar', test: (p) => { const l = assess(p).leaves.filter((x) => x.rule?.tag === 'seedoil'); return l.length ? 'Contains seed oil' : null; } },
  { id: 'dyes', name: 'Artificial dyes', about: 'Red 40, Yellow 5, Yellow 6, Blue 1 and others', test: (p) => { const r = assess(p).rules.filter((x) => x.tag === 'dye'); return r.length ? `Contains ${r.map((x) => x.label).join(' and ')}` : null; } },
  { id: 'hfcs', name: 'High fructose corn syrup', about: 'Including glucose-fructose', test: (p) => (assess(p).rules.some((r) => r.tag === 'hfcs') ? 'Contains high fructose corn syrup' : null) },
  { id: 'sweeteners', name: 'Artificial sweeteners', about: 'Sucralose, aspartame, acesulfame potassium', test: (p) => { const r = assess(p).rules.filter((x) => x.tag === 'sweetener'); return r.length ? `Contains ${r.map((x) => x.label.toLowerCase()).join(' and ')}` : null; } },
  { id: 'metals', name: 'Heavy metals', about: 'When FDA tests of this food type run high', test: (p) => { const m = metalRisk(p); return m && m.score >= 50 ? 'This food type tests high for heavy metals' : null; } },
  { id: 'glyphosate', name: 'Glyphosate', about: 'When residue turns up in 30% or more of this food group', test: (p) => { const g = glyphosateFor(p); return g && g.pct >= 30 ? `Residue found in ${Math.round(g.pct)}% of ${g.name.toLowerCase()}` : null; } },
  { id: 'upf', name: 'Ultra-processed', about: 'NOVA group 4', test: (p) => (assess(p).nova === 4 ? 'Ultra-processed' : null) },
  { id: 'bioengineered', name: 'Bioengineered crops', about: 'Non-organic corn, soy, canola and cottonseed', test: (p) => (engineeredCrops(assess(p).leaves).length ? 'Likely uses bioengineered crops' : null) },
];
export const DEFAULT_ALERTS: AlertId[] = ['seedoils', 'dyes', 'metals', 'glyphosate', 'upf'];
export const alertHits = (p: Product, on: AlertId[]) => ALERTS.filter((a) => on.includes(a.id)).flatMap((a) => { const t = a.test(p); return t ? [{ id: a.id, name: a.name, text: t }] : []; });
