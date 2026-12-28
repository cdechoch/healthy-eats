import data from './products.json';
import type { CategoryId, Product } from '../types';
import { assess } from '../lib/score';
import { gtinKey } from '../lib/barcode';

export const PRODUCTS = data as Product[];
export const CATEGORIES: { id: CategoryId; name: string }[] = [
  { id: 'icecream', name: 'Ice cream' }, { id: 'chocolate', name: 'Dark chocolate' }, { id: 'nuts', name: 'Nuts and nut butter' }, { id: 'ketchup', name: 'Ketchup' },
  { id: 'yogurt', name: 'Cultured cream' }, { id: 'protein', name: 'Protein powder' }, { id: 'cheese', name: 'Cheese' }, { id: 'snacks', name: 'Snacks' }, { id: 'pantry', name: 'Pantry' }, { id: 'drinks', name: 'Drinks' }, { id: 'produce', name: 'Produce' },
];
export const categoryName = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.name ?? 'Other';

export const byScore = (a: Product, b: Product) => (assess(b).score ?? -1) - (assess(a).score ?? -1) || a.name.localeCompare(b.name);
export const inCategory = (id: CategoryId) => PRODUCTS.filter((p) => p.category === id).sort(byScore);

const byGtin = new Map(PRODUCTS.flatMap((p) => p.upcs.map((u) => [gtinKey(u), p] as const)));
export const findByBarcode = (code: string) => byGtin.get(gtinKey(code)) ?? null;

/** Best scorer from each category, best first. */
export const topPicks = () => CATEGORIES.map((c) => inCategory(c.id)[0]).filter((p) => p && (assess(p).score ?? 0) >= 55).sort(byScore);
export const alternatives = (p: Product, n = 8) => {
  const mine = assess(p).score ?? -1;
  return inCategory(p.category).filter((x) => x.id !== p.id && (assess(x).score ?? 0) > mine).slice(0, n);
};
