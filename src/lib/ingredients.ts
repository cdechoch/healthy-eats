import { GE_CROPS, RULES, type Rule } from '../data/additives';

export interface Leaf { text: string; rule: Rule | null }

const QUALIFIER = /^(processed|a |an |made|from|to |for |lactose|contains|with |emulsifier|e ?\d)/i;

/** Splits on commas and semicolons that are not inside brackets. */
function splitTop(text: string): string[] {
  const parts: string[] = [];
  let depth = 0, cur = '';
  for (const ch of text) {
    if ('([{'.includes(ch)) depth++;
    if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
    if ((ch === ',' || ch === ';') && depth === 0) { parts.push(cur); cur = ''; } else cur += ch;
  }
  parts.push(cur);
  return parts.map((p) => p.trim().replace(/\.$/, '')).filter(Boolean);
}

/** Flattens "Dark chocolate (sugar, cocoa butter)" into its parts, and drops repeats. */
export function parseIngredients(text: string): Leaf[] {
  const out: Leaf[] = [];
  const seen = new Set<string>();
  const add = (raw: string) => {
    const t = raw.replace(/\s+/g, ' ').replace(/^(and|and\/or|less than \d+% of:?|contains \d+% or less of:?)\s+/i, '').trim();
    const key = t.toLowerCase();
    if (!t || seen.has(key)) return;
    seen.add(key);
    out.push({ text: t, rule: RULES.find((r) => r.re.test(t)) ?? null });
  };
  const walk = (part: string) => {
    const m = part.match(/^([^([{]*)[([{](.*)[)\]}]\s*(.*)$/s);
    if (!m) return add(part);
    const [, head, inner, tail] = m;
    // An oil blend stays one ingredient, and a qualifier such as "processed with alkali" is not a sub-ingredient.
    if (/\boil\s*$/i.test(head) || (QUALIFIER.test(inner.trim()) && !inner.includes(','))) return add(`${head.trim()} (${inner.trim()})${tail ? ' ' + tail : ''}`);
    splitTop(inner).forEach(walk);
  };
  splitTop(text).forEach(walk);
  return out;
}

export const isOrganic = (t: string) => /\borganic\b/i.test(t);
export const engineeredCrops = (leaves: Leaf[]) => leaves.filter((l) => GE_CROPS.test(l.text) && !isOrganic(l.text));
