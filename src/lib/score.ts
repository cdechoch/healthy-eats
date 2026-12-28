import type { Band, Nutrients, Product } from '../types';
import type { Rule } from '../data/additives';
import { parseIngredients, type Leaf } from './ingredients';

type Model = 'general' | 'nuts' | 'cheese' | 'drink';

/** Number of thresholds the value is strictly above. */
const steps = (v: number, limits: number[]) => limits.filter((l) => v > l + 1e-9).length;
const range = (n: number, by: number) => Array.from({ length: n }, (_, i) => +(by * (i + 1)).toFixed(2));

const SUGARS = [3.4, 6.8, 10, 14, 17, 20, 24, 27, 31, 34, 37, 41, 44, 48, 51];
const PROTEIN = [2.4, 4.8, 7.2, 9.6, 12, 14, 17];
const FIBER = [3.0, 4.1, 5.2, 6.3, 7.4];

/** Nutri-Score 2023 nutrient profile points (lower is better). Returns null when the label is missing a core value.
 *  Fruit and vegetable content is only credited for single-ingredient produce, because U.S. labels do not state it. */
export function nutriPoints(n: Nutrients, model: Model, produce = false, sweetened = false): number | null {
  const satfat = n.satfat ?? (n.fat === 0 ? 0 : null);
  if (n.kcal === null || n.sugars === null || satfat === null || n.sodium === null) return null;
  const kj = n.kcal * 4.184;
  const salt = steps((n.sodium * 2.5) / 1000, range(20, 0.2));
  const fiber = steps(n.fiber ?? 0, FIBER);

  if (model === 'drink') {
    const neg = steps(kj, [30, 90, 150, 210, 240, 270, 300, 330, 360, 390]) + steps(n.sugars, [0.5, 2, 3.5, 5, 6, 7, 8, 9, 10, 11]) + steps(satfat, range(10, 1)) + salt + (sweetened ? 4 : 0);
    return neg - steps(n.protein ?? 0, [1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0]) - fiber;
  }
  const protein = steps(n.protein ?? 0, PROTEIN);
  if (model === 'nuts') {
    const ratio = n.fat ? (satfat / n.fat) * 100 : 0;
    const neg = steps(satfat * 37, range(10, 120)) + steps(n.sugars, SUGARS) + [10, 16, 22, 28, 34, 40, 46, 52, 58, 64].filter((l) => ratio >= l).length + salt;
    return neg - fiber - (neg >= 7 ? 0 : protein);
  }
  const neg = steps(kj, range(10, 335)) + steps(n.sugars, SUGARS) + steps(satfat, range(10, 1)) + salt;
  return neg - fiber - (produce ? 5 : 0) - (neg >= 11 && model !== 'cheese' ? 0 : protein);
}

/** Maps Nutri-Score points to 0-60, anchored on the published A to E class limits. */
const ANCHORS: Record<Model, [number, number][]> = {
  general: [[-5, 60], [0, 50], [2, 44], [10, 26], [18, 12], [30, 0]],
  cheese: [[-5, 60], [0, 50], [2, 44], [10, 26], [18, 12], [30, 0]],
  nuts: [[-12, 60], [-6, 50], [2, 40], [10, 26], [18, 12], [30, 0]],
  drink: [[-2, 55], [0, 50], [2, 44], [6, 28], [9, 16], [20, 0]],
};
function nutritionPart(points: number, model: Model): number {
  const a = ANCHORS[model];
  if (points <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++) {
    if (points <= a[i][0]) {
      const [x0, y0] = a[i - 1], [x1, y1] = a[i];
      return y0 + ((points - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return 0;
}

const TIER_COST = { revoked: 15, review: 6, watch: 3, info: 0 } as const;
const CULINARY = /\b(sugar|salt|oil|butter|honey|vinegar|molasses)\b/i;

export interface Assessment {
  leaves: Leaf[];
  rules: Rule[];
  score: number | null;
  band: Band;
  grade: string;
  nutriPoints: number | null;
  parts: { nutrition: number | null; processing: number; additives: number };
  nova: 1 | 3 | 4;
  upfMarkers: number;
  /** Share of listed ingredients, by count, that are not industrial markers. */
  naturalPct: number;
}

export const modelFor = (p: Pick<Product, 'category'>): Model =>
  p.category === 'nuts' ? 'nuts' : p.category === 'cheese' ? 'cheese' : p.category === 'drinks' ? 'drink' : 'general';

export const bandOf = (s: number | null): Band => (s === null ? 'none' : s >= 70 ? 'good' : s >= 40 ? 'mid' : 'bad');
export const gradeOf = (s: number | null) => (s === null ? 'Not enough label data' : s >= 85 ? 'Excellent' : s >= 70 ? 'Good' : s >= 40 ? 'Fair' : 'Poor');

const cache = new WeakMap<Product, Assessment>();

export function assess(p: Product): Assessment {
  const hit = cache.get(p);
  if (hit) return hit;
  const leaves = parseIngredients(p.ingredients);
  const rules = [...new Map(leaves.flatMap((l) => (l.rule ? [[l.rule.id, l.rule] as const] : []))).values()];
  const industrial = leaves.filter((l) => l.rule?.upf).length;
  const nova = industrial > 0 ? 4 : leaves.length > 1 && leaves.some((l) => CULINARY.test(l.text)) ? 3 : 1;
  const processing = nova === 1 ? 25 : nova === 3 ? 17 : Math.max(0, 12 - 2 * industrial);
  const additives = Math.max(0, 15 - rules.reduce((s, r) => s + TIER_COST[r.tier], 0));
  const model = modelFor(p);
  const points = nutriPoints(p.n, model, p.category === 'produce' && leaves.length === 1, rules.some((r) => r.tag === 'sweetener'));
  const nutrition = points === null ? null : Math.round(nutritionPart(points, model));
  const score = nutrition === null || leaves.length === 0 ? null : nutrition + processing + additives;
  const a: Assessment = {
    leaves, rules, score, band: bandOf(score), grade: gradeOf(score), nutriPoints: points,
    parts: { nutrition, processing, additives }, nova, upfMarkers: industrial,
    naturalPct: leaves.length ? Math.round(((leaves.length - industrial) / leaves.length) * 100) : 0,
  };
  cache.set(p, a);
  return a;
}
