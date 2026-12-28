import type { Nutrients, Product } from '../types';
import { gtinKey } from './barcode';
import { guessCategory } from './labelReader';

/** Live lookups against USDA FoodData Central. Used when the app is hosted on its own domain; a claude.ai page
 *  cannot call outside services, so there the bundled records and the label reader are used instead. */
const BASE = 'https://api.nal.usda.gov/fdc/v1';
export interface FdcFood {
  fdcId: number; description: string; gtinUpc?: string; publishedDate?: string; brandOwner?: string; brandName?: string; ingredients?: string;
  servingSize?: number; servingSizeUnit?: string; householdServingFullText?: string; foodCategory?: string; foodNutrients: { nutrientId: number; value?: number }[];
}
const IDS: Record<keyof Nutrients, number[]> = { kcal: [1008], protein: [1003], fat: [1004], satfat: [1258], carbs: [1005], sugars: [2000, 1063], added: [1235], fiber: [1079], sodium: [1093] };
const nice = (s: string) => s.toLowerCase().replace(/(^|[\s,(&/-])([a-z])/g, (_, a, b) => a + b.toUpperCase());

export function mapFdcFood(f: FdcFood): Product {
  const val = (ids: number[]) => f.foodNutrients.find((x) => ids.includes(x.nutrientId))?.value ?? null;
  const n = Object.fromEntries(Object.entries(IDS).map(([k, ids]) => [k, val(ids)])) as unknown as Nutrients;
  const brand = nice(f.brandName || f.brandOwner || 'Unbranded');
  const unit = /^m/i.test(f.servingSizeUnit ?? 'g') ? 'ml' : 'g';
  return {
    id: `fdc-${f.fdcId}`, fdcId: f.fdcId, upcs: f.gtinUpc ? [f.gtinUpc] : [], name: nice(f.description), brand, published: f.publishedDate ?? '',
    serving: { size: f.servingSize ?? 0, unit, text: f.householdServingFullText ?? '1 serving' }, ...guessCategory(`${f.description} ${f.foodCategory ?? ''}`), n,
    ingredients: (f.ingredients ?? '').replace(/<[^>]*>/g, ''), source: 'usda-live',
  };
}

export async function searchUsda(query: string, key: string, size = 25, signal?: AbortSignal): Promise<Product[]> {
  const url = `${BASE}/foods/search?${new URLSearchParams({ api_key: key, dataType: 'Branded', pageSize: String(size), query })}`;
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error(r.status === 429 ? 'USDA limits how many lookups a key can make per hour. Try again later.' : r.status === 403 ? 'USDA did not accept that key.' : 'USDA did not answer.');
  return ((await r.json()) as { foods: FdcFood[] }).foods.map(mapFdcFood);
}

export async function lookupBarcode(code: string, key: string): Promise<Product | null> {
  const want = gtinKey(code);
  for (const q of new Set([code.replace(/\D/g, ''), want, want.padStart(12, '0'), want.padStart(14, '0')])) {
    const hit = (await searchUsda(q, key, 10)).filter((p) => p.upcs.some((u) => gtinKey(u) === want)).sort((a, b) => b.published.localeCompare(a.published))[0];
    if (hit) return hit;
  }
  return null;
}
