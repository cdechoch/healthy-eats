export type CategoryId =
  | 'ketchup' | 'nuts' | 'chocolate' | 'icecream' | 'yogurt' | 'protein'
  | 'cheese' | 'snacks' | 'pantry' | 'drinks' | 'produce' | 'other';

export type ArtKind = 'bottle' | 'jar' | 'bag' | 'bar' | 'tub' | 'cup' | 'pouch' | 'wedge' | 'box' | 'can' | 'orange';

/** Values per 100 g (or 100 ml). null means the label record does not state it. */
export interface Nutrients {
  kcal: number | null; protein: number | null; fat: number | null; satfat: number | null; carbs: number | null;
  sugars: number | null; added: number | null; fiber: number | null; sodium: number | null;
}

export interface Product {
  id: string;
  fdcId?: number;
  upcs: string[];
  name: string;
  brand: string;
  published: string;
  serving: { size: number; unit: string; text: string };
  category: CategoryId;
  art: ArtKind;
  n: Nutrients;
  ingredients: string;
  /** usda: bundled record. usda-live: fetched on request. label: read from the user's own photo or typed in. */
  source: 'usda' | 'usda-live' | 'label';
  photo?: string;
}

/** FDA Total Diet Study mean concentrations in parts per billion. 0 means not detected in any sample. */
export interface TdsFood { id: number; name: string; n: number; as: number; cd: number; pb: number; hg: number; group: string }

export type Band = 'good' | 'mid' | 'bad' | 'none';
export type SourceId = keyof typeof import('./data/sources').SOURCES;

export type AlertId = 'seedoils' | 'dyes' | 'hfcs' | 'sweeteners' | 'metals' | 'glyphosate' | 'upf' | 'bioengineered';

export interface Scan { id: string; productId: string; at: string }
