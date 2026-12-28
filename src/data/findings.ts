import cinnamon from './cinnamon.json';
import mercury from './mercury.json';
import { BENCHMARK, GLYPHOSATE, TDS, type MetalKey } from '../lib/contaminants';
import type { Band, SourceId, TdsFood } from '../types';

export interface FindingRow { name: string; note: string; value: number; badge: string; band: Band }
export type SceneKind = 'cinnamon' | 'fish' | 'field' | 'tea' | 'chocolate' | 'fastfood' | 'jar' | 'sunflower' | 'rice';
export interface Finding {
  id: string; title: string; count: string; sub: string; when: string; scene: SceneKind; unit: string;
  /** What the colors mean, in one line. */
  colors: string; body: string[]; rows: FindingRow[]; sources: SourceId[]; act?: string;
}

const asc = (rows: FindingRow[]) => [...rows].sort((a, b) => a.value - b.value);
/** Color for a food-type result: share of the Prop 65 daily level carried by 100 g. */
const bandFor = (key: MetalKey, ppb: number): Band => { const pct = (ppb * 0.1) / BENCHMARK[key]; return pct >= 1 ? 'bad' : pct >= 0.25 ? 'mid' : 'good'; };
const tdsRows = (key: MetalKey, foods: TdsFood[]) =>
  asc(foods.map((f) => ({ name: f.name, note: f[key] === 0 ? `Not detected in ${f.n} samples` : `${f[key]} ppb average, ${f.n} sample${f.n > 1 ? 's' : ''}`, value: f[key], badge: f[key] === 0 ? 'ND' : f[key] >= 10 ? String(Math.round(f[key])) : String(+f[key].toFixed(1)), band: bandFor(key, f[key]) })));
const PROP = 'Color shows how much of California\'s Prop 65 daily level a 100 g portion would carry: green under a quarter, amber up to all of it, red above it.';
const fast = TDS.filter((f) => f.group === 'Fast food');
const grains = TDS.filter((f) => f.group === 'Grains');

export const FINDINGS: Finding[] = [
  {
    id: 'lead-cinnamon', title: 'Lead in ground cinnamon', count: `${cinnamon.length} brands named by FDA`, sub: 'State and federal labs found elevated lead in these ground cinnamon brands. Listed from lowest to highest.',
    when: 'December 2026', scene: 'cinnamon', unit: 'ppm lead', colors: 'Every brand here is red. FDA says not to eat any of them, whatever the number.',
    act: 'Check your spice drawer and throw these out. FDA lists specific lots, so open the source for lot codes before you decide a jar is clear.',
    body: ['FDA keeps adding to this alert. The list here is current as of December 14, 2026, and FDA reports no illnesses tied to these products so far.', 'A brand that is missing has not been cleared. It may simply not have been tested. Where FDA lists more than one result, the higher one is ranked.'],
    rows: asc(cinnamon.map((c) => ({ name: c.name, note: c.note, value: c.ppm, badge: c.ppm.toFixed(1), band: 'bad' as Band }))), sources: ['cinnamon'],
  },
  {
    id: 'mercury-fish', title: 'Mercury in fish', count: `${mercury.length} species ranked`, sub: 'Average mercury in fish and shellfish sold in the U.S., ranked from lowest to highest.',
    when: '1990 to 2012 data', scene: 'fish', unit: 'ppm mercury', colors: 'Green is 0.15 ppm or less, amber is up to 0.46, and red is above it. These are the cutoffs FDA and EPA use to sort fish into best choices, good choices and choices to avoid.',
    body: ['Pregnant people and young children benefit most from choosing fish near the top of this list.', 'Fish is still worth eating. FDA and EPA advise most adults to eat at least 8 ounces of seafood a week, picked from lower-mercury kinds.'],
    rows: asc(mercury.map((m) => ({ name: m.name, note: `${m.n} samples`, value: m.ppm, badge: m.ppm < 0.1 ? m.ppm.toFixed(3).slice(1) : m.ppm.toFixed(2), band: (m.ppm <= 0.15 ? 'good' : m.ppm <= 0.46 ? 'mid' : 'bad') as Band }))), sources: ['mercury', 'fishtech', 'fishadvice'],
  },
  {
    id: 'glyphosate-foods', title: 'Glyphosate in everyday foods', count: '3,188 samples, 8 food groups', sub: 'Canada\'s food agency tested what is on store shelves for weedkiller residue. Ranked by how often any was found.',
    when: '2015 to 2016 data', scene: 'field', unit: '% of samples', colors: 'Green is under 15% of samples, amber is 15 to 35%, and red is above that. This is how often residue was found, not how dangerous it was.',
    body: ['Overall, 29.7% of samples had a detectable residue and 1.3% were over the legal limit.', 'A follow-up paper covering 7,955 samples found residue in 42.3%, with 99.4% inside the legal limit. Health Canada saw no long-term risk to consumers at those levels.', 'No government or peer-reviewed source ranks fast food chains or brands by glyphosate, so this app does not either.'],
    rows: asc(GLYPHOSATE.map((g) => ({ name: g.name, note: `${g.n} samples, ${g.over}% over the legal limit`, value: g.pct, badge: `${Math.round(g.pct)}%`, band: (g.pct < 15 ? 'good' : g.pct <= 35 ? 'mid' : 'bad') as Band }))), sources: ['cfia', 'kolakowski'],
  },
  {
    id: 'microplastics-tea', title: 'Microplastics in tea', count: '3 tea bag materials ranked', sub: 'Researchers brewed three store-bought tea bags and counted the particles each one shed.',
    when: 'November 2024', scene: 'tea', unit: 'particles per ml', colors: 'Colors only rank these three bags against each other. No agency has set a safe level for microplastics in food.',
    body: ['Polypropylene shed about 147 times as many particles as nylon-6. Cellulose is plant based but still shed particles.', 'An earlier study at McGill University counted about 11.6 billion microplastics and 3.1 billion nanoplastics from one plastic tea bag in one cup. Counting methods differ, so the two studies should not be compared directly.', 'Loose leaf tea in a metal strainer avoids the bag altogether. The studies name materials, not brands.'],
    rows: [
      { name: 'Nylon-6', note: '8.18 million per ml, 138 nm average', value: 8.18e6, badge: '8M', band: 'good' },
      { name: 'Cellulose', note: '135 million per ml, 244 nm average', value: 1.35e8, badge: '135M', band: 'mid' },
      { name: 'Polypropylene', note: '1.2 billion per ml, 137 nm average', value: 1.2e9, badge: '1.2B', band: 'bad' },
    ], sources: ['banaei', 'hernandez'],
  },
  {
    id: 'metals-chocolate', title: 'Heavy metals in dark chocolate', count: '72 products tested', sub: 'Dark chocolate and cocoa bought from 2014 to 2022. Ranked by the share of products over California\'s strict daily limits.',
    when: 'July 2024', scene: 'chocolate', unit: '% over limit', colors: 'Color shows the share of products over the Prop 65 daily level in one serving.',
    body: ['97.2% of the products were still under FDA\'s own reference level for lead. The authors saw little risk from a single serving for most adults.', 'Products labeled organic were significantly more likely to have higher lead and cadmium.', 'The study does not name brands. Three of the authors worked for ConsumerLab.com, a product-testing company.'],
    rows: [
      { name: 'Arsenic', note: 'No product over 10 µg a day', value: 0, badge: '0%', band: 'good' },
      { name: 'Cadmium', note: '35% of products over 4.1 µg a day', value: 35, badge: '35%', band: 'mid' },
      { name: 'Lead', note: '43% of products over 0.5 µg a day', value: 43, badge: '43%', band: 'bad' },
    ], sources: ['hands'],
  },
  {
    id: 'fast-food', title: 'What labs found in fast food', count: `${fast.length} menu items ranked`, sub: 'FDA buys fast food across the country and tests it for metals. Ranked here by cadmium.',
    when: 'FY2018 to FY2020 data', scene: 'fastfood', unit: 'ppb cadmium', colors: PROP,
    body: ['Potatoes take up cadmium from soil, which is why fries sit at the bottom of the list.', 'A separate study of 64 items from U.S. chains found the plasticizer DnBP in 81% of them and DEHP in 70%. Burritos had more of the plasticizer DEHT than hamburgers, and fries had none.', 'FDA reports results by food, not by restaurant.'],
    rows: tdsRows('cd', fast), sources: ['tds', 'edwards'],
  },
  {
    id: 'lead-foods', title: 'Lead in everyday foods', count: `${TDS.length} foods ranked`, sub: 'Average lead in foods FDA buys from U.S. stores and tests every year.',
    when: 'FY2018 to FY2020 data', scene: 'jar', unit: 'ppb lead', colors: PROP,
    body: [`${TDS.filter((f) => f.pb === 0).length} of the ${TDS.length} foods had no detectable lead in any sample.`, 'Many foods were tested only three times, so treat small differences as noise.'],
    rows: tdsRows('pb', TDS), sources: ['tds', 'irl'],
  },
  {
    id: 'cadmium-foods', title: 'Cadmium in everyday foods', count: `${TDS.length} foods ranked`, sub: 'Sunflower seeds, spinach and potato chips carry the most of this soil metal.',
    when: 'FY2018 to FY2020 data', scene: 'sunflower', unit: 'ppb cadmium', colors: PROP,
    body: ['Plants draw cadmium out of the ground, so it shows up in healthy foods too. Variety matters more than cutting out spinach.'],
    rows: tdsRows('cd', TDS), sources: ['tds'],
  },
  {
    id: 'arsenic-grains', title: 'Arsenic in rice and grains', count: `${grains.length} foods ranked`, sub: 'Rice soaks up arsenic from flooded fields. Here is how it compares with other grains.',
    when: 'FY2018 to FY2020 data', scene: 'rice', unit: 'ppb arsenic', colors: PROP,
    body: ['These are total arsenic results. The inorganic form is the harmful one, and it makes up only part of the total.', 'Rice here was tested cooked and cereal was tested dry, so the two are not a like-for-like match by weight.'],
    rows: tdsRows('as', grains), sources: ['tds'],
  },
];
export const findingById = (id: string) => FINDINGS.find((f) => f.id === id);
