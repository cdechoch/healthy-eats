import tdsData from '../data/tds.json';
import type { Band, Product, TdsFood } from '../types';
import { assess } from './score';

export const TDS = tdsData as TdsFood[];
const byId = new Map(TDS.map((f) => [f.id, f]));

/** First match wins. Matches a product to the closest food FDA actually tested. */
const MATCH: [RegExp, number][] = [
  [/almond butter|\balmonds\b.*raw|dry roasted almonds/i, 526], [/almond ?milk|almond beverage/i, 503], [/soy ?milk/i, 506], [/coconut water/i, 504],
  [/peanut butter(?!.*(gelato|ice cream|cup))/i, 47], [/\bpeanuts\b(?!.*(gelato|ice cream))/i, 48], [/cashew/i, 414], [/walnut/i, 403], [/sunflower seeds/i, 343],
  [/ketchup/i, 173], [/mustard/i, 298], [/mayo/i, 166], [/barbe?cue sauce|bbq/i, 405], [/salsa/i, 359], [/soy sauce/i, 518], [/ranch/i, 517], [/pasta sauce|marinara/i, 520], [/olive oil(?!.*rice)/i, 378],
  [/frozen yogurt/i, 409], [/(gelato|ice cream).*(chocolate|cocoa)|(chocolate|cocoa).*(gelato|ice cream)/i, 393], [/gelato|ice cream/i, 286], [/sorbet|popsicle/i, 288],
  [/protein powder|whey isolate/i, 510], [/cultured creme|yogurt/i, 521], [/cream cheese/i, 237], [/cheddar(?!.*chip)/i, 12], [/mozzarella/i, 392], [/\b(feta|brie|cheese)\b(?!.*(chip|cracker))/i, 391],
  [/chocolate.*(bar|squares|cacao)|cacao|dark chocolate/i, 187], [/sandwich cookie/i, 184], [/cookie/i, 183], [/hoopie pie|chocolate cake/i, 178], [/brownie/i, 291],
  [/tortilla chips/i, 67], [/potato chips/i, 138], [/pretzel/i, 294], [/popcorn/i, 372], [/granola bar|breakfast on the go/i, 523], [/granola/i, 512],
  [/brown rice/i, 402], [/\brice\b(?!.*(cereal|cake))/i, 50], [/cheerios|oat ring/i, 77], [/crisp(ed|y) rice|rice krispies/i, 75], [/corn flakes/i, 71], [/raisin bran/i, 74], [/oatmeal|rolled oats/i, 51],
  [/whole wheat bread/i, 62], [/\bbread\b/i, 58], [/bagel/i, 249], [/saltine|crackers/i, 66], [/spaghetti|pasta|noodle/i, 347], [/mac(aroni)? (and|&) cheese/i, 146],
  [/green beans/i, 122], [/black beans/i, 527], [/chicken nuggets/i, 241], [/tuna/i, 340], [/salmon/i, 318], [/spinach/i, 408], [/carrot/i, 356],
  [/orange juice/i, 352], [/apple juice/i, 99], [/\boranges?\b/i, 79], [/\bapples?\b/i, 78], [/banana(?!.*(gelato|ice))/i, 80], [/\b(diet|zero)\b.*\b(cola|coke|pepsi)\b/i, 194], [/\b(cola|coke|pepsi)\b/i, 191], [/energy drink/i, 505], [/spring water|mineral water/i, 380], [/\bmilk\b/i, 1],
];

export type MetalKey = 'pb' | 'cd' | 'as' | 'hg';
/** California Prop 65 maximum allowable dose levels (reported in Hands et al. 2024), and the EPA reference dose of
 *  0.1 µg/kg/day for methylmercury at 70 kg body weight. All in micrograms per day. */
export const BENCHMARK: Record<MetalKey, number> = { pb: 0.5, cd: 4.1, as: 10, hg: 7 };
export const METALS: { key: MetalKey; name: string; symbol: string }[] = [
  { key: 'pb', name: 'Lead', symbol: 'Pb' }, { key: 'cd', name: 'Cadmium', symbol: 'Cd' }, { key: 'as', name: 'Arsenic', symbol: 'As' }, { key: 'hg', name: 'Mercury', symbol: 'Hg' },
];

export type Severity = 'Undetected' | 'Low' | 'Moderate' | 'High' | 'Extreme';
export const severityOf = (pct: number): Severity => (pct === 0 ? 'Undetected' : pct < 25 ? 'Low' : pct < 50 ? 'Moderate' : pct < 100 ? 'High' : 'Extreme');
export const severityBand = (s: Severity): Band => (s === 'Undetected' || s === 'Low' ? 'good' : s === 'Moderate' ? 'mid' : 'bad');

export interface MetalResult { key: MetalKey; name: string; symbol: string; ppb: number; ug: number; pct: number; severity: Severity }
export interface MetalRisk { food: TdsFood; grams: number; metals: MetalResult[]; score: number; severity: Severity; dry: boolean }

export function metalRisk(p: Product): MetalRisk | null {
  const hay = `${p.name} ${p.category === 'chocolate' ? 'dark chocolate bar' : ''} ${p.category === 'icecream' && !/frozen yogurt/i.test(p.name) ? 'ice cream' : ''} ${/\b(cocoa|chocolate)\b/i.test(p.ingredients) && p.category === 'icecream' ? 'chocolate' : ''}`;
  const id = MATCH.find(([re]) => re.test(hay))?.[1];
  const food = id === undefined ? undefined : byId.get(id);
  if (!food) return null;
  // FDA tested rice cooked. A dry serving roughly triples in weight when cooked.
  const dry = food.name.includes('Rice') && food.name.includes('cooked') && p.serving.size < 80;
  const grams = p.serving.size * (dry ? 3 : 1);
  const metals = METALS.map((m) => {
    const ppb = food[m.key], ug = (ppb * grams) / 1000, pct = (ug / BENCHMARK[m.key]) * 100;
    return { ...m, ppb, ug, pct, severity: severityOf(pct) };
  });
  const top = Math.max(...metals.map((m) => m.pct));
  return { food, grams, metals, score: Math.min(100, Math.round(top)), severity: severityOf(top), dry };
}

/** CFIA 2015-16 glyphosate survey: share of samples with any detectable residue. */
export const GLYPHOSATE = [
  { id: 'fresh', name: 'Fresh fruits and vegetables', n: 317, pct: 7.3, over: 0 },
  { id: 'soy', name: 'Soy products', n: 263, pct: 11.0, over: 0 },
  { id: 'processed', name: 'Processed fruits and vegetables', n: 165, pct: 12.1, over: 0 },
  { id: 'juice', name: 'Juice and other beverages', n: 496, pct: 16.3, over: 0.2 },
  { id: 'infantfood', name: 'Infant food', n: 127, pct: 30.7, over: 0 },
  { id: 'infantcereal', name: 'Infant cereal', n: 82, pct: 31.7, over: 0 },
  { id: 'grain', name: 'Grain products', n: 869, pct: 36.6, over: 3.9 },
  { id: 'pulse', name: 'Bean, pea and lentil products', n: 869, pct: 47.4, over: 0.6 },
] as const;

export function glyphosateFor(p: Product) {
  const t = `${p.name} ${p.ingredients.split(',')[0]}`.toLowerCase();
  const id = /infant|baby/.test(t) ? 'infantfood'
    : /\b(beans?|lentils?|chickpeas?|hummus|peas)\b/.test(t) && !/vanilla|coffee|cacao|green beans/.test(t) ? 'pulse'
    : /ketchup|green beans|canned|salsa|tomato|potato chip/.test(t) ? 'processed'
    : p.category === 'produce' ? 'fresh'
    : /tofu|soy ?milk/.test(t) ? 'soy'
    : /juice|seltzer|soda|tea\b/.test(t) || p.category === 'drinks' ? 'juice'
    : /\bwheat|\boat(s|meal)?\b|bread|cereal|granola|flour|cracker|muffin|cake|rice|pasta|cookie|bagel|hoopie/.test(t) && p.category !== 'icecream' ? 'grain'
    : null;
  return GLYPHOSATE.find((g) => g.id === id) ?? null;
}

/** Microplastics have been measured in only a few food types. Milne et al. tested 16 protein foods. */
export function microplasticsFor(p: Product): { level: 'Medium' | 'Low'; text: string } | null {
  if (/nugget|fish stick|breaded|shrimp/i.test(p.name))
    return { level: 'Medium', text: 'In a study of 16 protein foods, highly processed ones held significantly more microplastic particles per gram than minimally processed ones. Counts ran from 2 particles per serving in chicken breast to 370 in breaded shrimp.' };
  if (/chicken breast|pork loin|tofu/i.test(p.name))
    return { level: 'Low', text: 'In a study of 16 protein foods, minimally processed ones held significantly fewer microplastic particles per gram. Chicken breast averaged 2 per serving.' };
  return null;
}

export function coverage(p: Product) {
  const core = [p.n.kcal, p.n.sugars, p.n.satfat ?? (p.n.fat === 0 ? 0 : null), p.n.sodium, p.n.protein, p.n.fiber];
  const items = [
    { label: 'Nutrition facts on the label', weight: 35, got: core.filter((v) => v !== null).length / core.length },
    { label: 'Ingredient list', weight: 35, got: assess(p).leaves.length ? 1 : 0 },
    { label: 'FDA metal tests for this food type', weight: 15, got: metalRisk(p) ? 1 : 0 },
    { label: 'Government glyphosate survey for this food type', weight: 10, got: glyphosateFor(p) ? 1 : 0 },
    { label: 'Published microplastics study for this food type', weight: 5, got: microplasticsFor(p) ? 1 : 0 },
  ];
  return { items, pct: Math.round(items.reduce((s, i) => s + i.weight * i.got, 0)) };
}
