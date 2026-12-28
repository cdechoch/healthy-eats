import { describe, expect, it } from 'vitest';
import products from '../src/data/products.json';
import type { Product } from '../src/types';
import { parseIngredients } from '../src/lib/ingredients';
import { assess, nutriPoints } from '../src/lib/score';
import { coverage, glyphosateFor, metalRisk } from '../src/lib/contaminants';

const all = products as Product[];
const find = (id: number) => all.find((p) => p.fdcId === id)!;

describe('ingredient parser', () => {
  it('opens nested lists but keeps qualifiers and oil blends whole', () => {
    expect(parseIngredients('DARK CHOCOLATE (SUGAR, COCOA BUTTER), COCOA (PROCESSED WITH ALKALI), VEGETABLE OIL (CANOLA, CORN OIL)').map((l) => l.text))
      .toEqual(['SUGAR', 'COCOA BUTTER', 'COCOA (PROCESSED WITH ALKALI)', 'VEGETABLE OIL (CANOLA, CORN OIL)']);
  });
  it('does not mistake fully hydrogenated oil for partially hydrogenated oil', () => {
    expect(parseIngredients('HYDROGENATED PALM OIL')[0].rule?.id).toBe('hydro');
    expect(parseIngredients('PARTIALLY HYDROGENATED PALM KERNEL OIL')[0].rule?.id).toBe('pho');
  });
});

describe('nutrient profile', () => {
  it('matches a hand-worked Nutri-Score 2023 total for Heinz ketchup', () => {
    // energy 1 + sugars 6 + saturates 0 + salt 13 (2.65 g) = 20, no fiber credit
    expect(nutriPoints(find(2560353).n, 'general')).toBe(20);
  });
  it('credits fiber and protein on raw peanuts (nuts model)', () => {
    // saturates energy 2 + sugars 1 + ratio 2 = 5, minus fiber 5, minus protein 7
    expect(nutriPoints(find(2113397).n, 'nuts')).toBe(-7);
  });
  it('gives no score when a core value is missing', () => {
    expect(nutriPoints({ ...find(2560353).n, sodium: null }, 'general')).toBeNull();
  });
});

describe('assessment', () => {
  it('ranks a whole orange above ketchup and flags corn syrup', () => {
    expect(assess(find(746771)).score!).toBeGreaterThan(85);
    const heinz = assess(find(2560353));
    expect(heinz.band).toBe('bad');
    expect(heinz.rules.map((r) => r.id)).toContain('hfcs');
    expect(heinz.nova).toBe(4);
  });
  it('never lets a seed oil lower the additive part', () => {
    const p: Product = { ...find(2042236), ingredients: 'PEANUTS, SUNFLOWER OIL, SALT' };
    expect(assess(p).parts.additives).toBe(15);
  });
  it('scores every bundled product between 0 and 100', () => {
    for (const p of all) { const s = assess(p).score; expect(s, p.name).not.toBeNull(); expect(s!).toBeGreaterThanOrEqual(0); expect(s!).toBeLessThanOrEqual(100); }
  });
});

describe('contaminants', () => {
  it('matches products to the food FDA tested', () => {
    expect(metalRisk(find(2560353))?.food.name).toBe('Ketchup, tomato');
    expect(metalRisk(find(2030971))?.food.name).toBe('Ice cream, chocolate');
    expect(metalRisk(find(2030969))?.food.name).toBe('Ice cream, vanilla');
    expect(metalRisk(find(2619128))?.food.name).toBe('Peanut butter, creamy');
    expect(metalRisk(find(2562699))?.food.name).toBe('Chips, potato');
  });
  it('reports coverage out of 100', () => { expect(coverage(find(2560353)).pct).toBe(95); });
  it('uses the processed produce group for ketchup', () => { expect(glyphosateFor(find(2560353))?.pct).toBe(12.1); });
});

import { mapFdcFood } from '../src/lib/usda';
import { checkDigitOk, expandUpcE, gtinKey } from '../src/lib/barcode';
import { draftToProduct } from '../src/lib/labelReader';

describe('USDA records and barcodes', () => {
  it('maps a real API record', () => {
    const p = mapFdcFood({ fdcId: 1691649, description: 'PLAIN WHEY ISOLATE PROTEIN POWDER, PLAIN', gtinUpc: '052000041484', publishedDate: '2021-03-19', brandName: 'G ESSNTL', ingredients: 'WHEY PROTEIN ISOLATE, SUNFLOWER LECITHIN.', servingSize: 22, servingSizeUnit: 'g',
      foodNutrients: [{ nutrientId: 1003, value: 90.9 }, { nutrientId: 1004, value: 0 }, { nutrientId: 1008, value: 364 }, { nutrientId: 2000, value: 0 }, { nutrientId: 1079, value: 0 }, { nutrientId: 1093, value: 682 }, { nutrientId: 1258, value: 0 }] });
    expect(p).toMatchObject({ category: 'protein', brand: 'G Essntl', n: { protein: 90.9, sodium: 682, added: null } });
    expect(assess(p).score).toBe(assess(find(1691649)).score);
  });
  it('treats every length of the same code as one product', () => {
    expect(new Set(['00013000004640', '0013000004640', '013000004640'].map(gtinKey)).size).toBe(1);
    expect(checkDigitOk('013000006408')).toBe(true);
    expect(checkDigitOk('013000006409')).toBe(false);
    expect(expandUpcE('04252614')).toBe('042100005264');
  });
  it('converts label values per serving to per 100 g', () => {
    const p = draftToProduct({ name: 'Oat crackers', brand: '', ingredients: 'oats, salt', servingG: 30, unit: 'g', per: { kcal: 120, protein: 3, fat: 3, satfat: 0.6, carbs: 20, sugars: 0, added: null, fiber: 3, sodium: 150 } });
    expect(p.n.kcal).toBe(400); expect(p.n.sodium).toBe(500); expect(p.n.added).toBeNull();
  });
});
