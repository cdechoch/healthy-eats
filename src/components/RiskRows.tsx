import type { Product, SourceId } from '../types';
import { assess } from '../lib/score';
import { engineeredCrops } from '../lib/ingredients';
import { glyphosateFor } from '../lib/contaminants';
import { RiskAccordion, Sources } from './ui';

const list = (a: string[]) => a.map((s) => s.toLowerCase()).join(', ');

/** The quick answers shown on the scan sheet and repeated on the full results screen. */
export function RiskRows({ p }: { p: Product }) {
  const a = assess(p);
  const industrial = a.leaves.filter((l) => l.rule?.upf);
  const hfcs = a.leaves.filter((l) => l.rule?.tag === 'hfcs');
  const oils = a.leaves.filter((l) => l.rule?.tag === 'seedoil');
  const dyes = a.rules.filter((r) => r.tag === 'dye');
  const crops = engineeredCrops(a.leaves);
  const gly = glyphosateFor(p);
  const heavy = industrial.length >= 5 ? 'Heavy' : industrial.length >= 2 ? 'Some' : industrial.length ? 'Light' : 'None';
  const cite = (ids: SourceId[]) => <Sources ids={ids} />;
  if (!a.leaves.length) return <p className="lede">No ingredient list on file, so there is nothing to check yet.</p>;
  return (
    <div className="accs">
      <RiskAccordion title="High fructose corn syrup" value={hfcs.length ? 'Yes' : 'No'} band={hfcs.length ? 'bad' : 'good'}><p>{hfcs.length ? 'It is on the ingredient list. Your body handles it much like table sugar, and it counts as added sugar in the nutrition score.' : 'It is not on the ingredient list.'}</p>{cite(['fdc', 'nutriscore'])}</RiskAccordion>
      <RiskAccordion title="Processed ingredients" value={heavy} band={heavy === 'Heavy' ? 'bad' : heavy === 'Some' ? 'mid' : 'good'}><p>{industrial.length ? `${industrial.length} of ${a.leaves.length} listed ingredients are industrial ones: ${list(industrial.map((l) => l.text))}.` : `None of the ${a.leaves.length} listed ingredients are industrial ones.`}</p>{cite(['fdc', 'nova'])}</RiskAccordion>
      <RiskAccordion title="Glyphosate" value={gly ? `Found in ${Math.round(gly.pct)}%` : 'No data'} band={gly ? (gly.pct < 15 ? 'good' : gly.pct <= 35 ? 'mid' : 'bad') : 'none'}><p>{gly ? `Canada's food agency found residue in ${gly.pct}% of ${gly.n} samples of ${gly.name.toLowerCase()}, with ${gly.over}% over the legal limit. That is the food group, not this product.` : 'No government survey we use covers this kind of food. We show nothing instead of guessing.'}</p>{cite(['cfia', 'kolakowski'])}</RiskAccordion>
      <RiskAccordion title="GMO or bioengineered" value={crops.length ? 'Likely' : 'None listed'} band={crops.length ? 'mid' : 'good'}><p>{crops.length ? `Contains ${list(crops.map((l) => l.text))}. More than 90% of U.S. corn and soybeans are grown from genetically engineered seed. The label decides it for sure.` : 'No non-organic corn, soy, canola or cottonseed ingredient is listed.'} This never changes the score.</p>{cite(['ers', 'be'])}</RiskAccordion>
      <RiskAccordion title="Ultra-processed" value={a.nova === 4 ? 'Yes' : 'No'} band={a.nova === 4 ? 'bad' : 'good'}><p>{a.nova === 4 ? 'It has at least one ingredient the NOVA system uses to spot ultra-processed food. In an NIH trial, people ate about 500 more calories a day on an ultra-processed diet.' : 'No NOVA marker ingredients are listed.'} FDA asked for input on an official definition in July 2025.</p>{cite(['nova', 'hall', 'lane', 'upfrfi'])}</RiskAccordion>
      <RiskAccordion title="Seed oils" value={oils.length ? 'Yes' : 'No'} band="none"><p>{oils.length ? `Contains ${list(oils.map((l) => l.text))}.` : 'None listed.'} This never changes the score. Randomized trials reviewed by the American Heart Association found that swapping saturated fat for polyunsaturated vegetable oil cut cardiovascular disease by about 30%.</p>{cite(['aha'])}</RiskAccordion>
      <RiskAccordion title="Artificial dyes" value={dyes.length ? 'Yes' : 'No'} band={dyes.length ? 'bad' : 'good'}><p>{dyes.length ? `Contains ${dyes.map((d) => d.label).join(' and ')}. ${dyes[0].note}` : 'No synthetic dye is listed.'}</p>{cite(['dyes', 'red3'])}</RiskAccordion>
    </div>
  );
}

export function NaturalBar({ p }: { p: Product }) {
  const { naturalPct: n, leaves } = assess(p);
  if (!leaves.length) return null;
  return (
    <div className="natural"><p><span>Natural <b>{n}%</b></span><span>Processed <b>{100 - n}%</b></span></p><div className="bar" role="img" aria-label={`${n}% natural, ${100 - n}% processed`}><i style={{ width: `${n}%` }} /><i style={{ width: `${100 - n}%` }} /></div><p className="meta">Share of the {leaves.length} listed ingredients, by count, not weight.</p></div>
  );
}
