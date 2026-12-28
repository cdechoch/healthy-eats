import type { SourceId } from '../types';

/** revoked: a government body withdrew approval or no longer considers it safe. review: under formal review or a
 *  government review found concern. watch: early or mixed human evidence. info: shown, never affects the score. */
export type Tier = 'revoked' | 'review' | 'watch' | 'info';
export type Tag = 'dye' | 'sweetener' | 'hfcs' | 'seedoil';

export interface Rule { id: string; label: string; re: RegExp; tier: Tier; upf: boolean; tag?: Tag; what: string; note: string; sources: SourceId[] }

const DYE = 'A California EPA review of 25 challenge trials found 13 with a statistically significant effect on behavior in some children. FDA still permits it.';
const SWEET = 'In a French cohort of 103,388 adults, higher sweetener intake was associated with more cardiovascular disease (hazard ratio 1.09). This is an association, not proof of cause.';
const NOVA_NOTE = 'One of the industrial ingredients the NOVA system uses to identify ultra-processed food. It is permitted by FDA, and its presence alone does not mean harm.';

/** Order matters: the first match names the ingredient. */
export const RULES: Rule[] = [
  { id: 'red3', label: 'Red No. 3', re: /\b(red (no\.? ?)?3|erythrosine)\b/i, tier: 'revoked', upf: true, tag: 'dye', what: 'Synthetic dye', note: 'FDA withdrew approval for food in January 2025. Manufacturers were given time to reformulate.', sources: ['red3', 'dyes'] },
  { id: 'bvo', label: 'Brominated vegetable oil', re: /brominated/i, tier: 'revoked', upf: true, what: 'Emulsifier', note: 'FDA withdrew approval for use in food in July 2024.', sources: ['bvo'] },
  { id: 'pho', label: 'Partially hydrogenated oil', re: /partially hydrogenated/i, tier: 'revoked', upf: true, tag: 'seedoil', what: 'Source of artificial trans fat', note: 'FDA determined these oils are not generally recognized as safe. A label listing one may be an older record.', sources: ['pho'] },
  { id: 'tio2', label: 'Titanium dioxide', re: /titanium dioxide|\be ?171\b/i, tier: 'revoked', upf: true, what: 'White color', note: 'The European Food Safety Authority concluded in 2021 it can no longer be considered safe as a food additive. It is still permitted in the U.S.', sources: ['tio2'] },
  { id: 'bha', label: 'BHA', re: /\bbha\b|butylated hydroxyanisole/i, tier: 'review', upf: true, what: 'Preservative', note: 'FDA opened a formal request for safety information in February 2026.', sources: ['bha'] },
  { id: 'red40', label: 'Red 40', re: /\b(red (no\.? ?)?40|allura red)\b/i, tier: 'review', upf: true, tag: 'dye', what: 'Synthetic dye', note: DYE, sources: ['dyes'] },
  { id: 'yellow5', label: 'Yellow 5', re: /\b(yellow (no\.? ?)?5|tartrazine)\b/i, tier: 'review', upf: true, tag: 'dye', what: 'Synthetic dye', note: DYE, sources: ['dyes'] },
  { id: 'yellow6', label: 'Yellow 6', re: /\b(yellow (no\.? ?)?6|sunset yellow)\b/i, tier: 'review', upf: true, tag: 'dye', what: 'Synthetic dye', note: DYE, sources: ['dyes'] },
  { id: 'blue', label: 'Blue 1 or 2', re: /\bblue (no\.? ?)?[12]\b|brilliant blue|indigotine/i, tier: 'review', upf: true, tag: 'dye', what: 'Synthetic dye', note: DYE, sources: ['dyes'] },
  { id: 'green3', label: 'Green 3', re: /\bgreen (no\.? ?)?3\b/i, tier: 'review', upf: true, tag: 'dye', what: 'Synthetic dye', note: DYE, sources: ['dyes'] },
  { id: 'artcolor', label: 'Artificial color', re: /artificial colou?r/i, tier: 'watch', upf: true, tag: 'dye', what: 'Unnamed dye', note: 'The label does not say which dye was used. ' + DYE, sources: ['dyes'] },
  { id: 'aspartame', label: 'Aspartame', re: /aspartame/i, tier: 'watch', upf: true, tag: 'sweetener', what: 'Artificial sweetener', note: 'The WHO cancer agency IARC evaluated it in 2023 and classed it as possibly carcinogenic, on limited evidence. FDA continues to permit it. ' + SWEET, sources: ['iarc', 'sweet'] },
  { id: 'sucralose', label: 'Sucralose', re: /sucralose/i, tier: 'watch', upf: true, tag: 'sweetener', what: 'Artificial sweetener', note: SWEET, sources: ['sweet'] },
  { id: 'acek', label: 'Acesulfame potassium', re: /acesulfame/i, tier: 'watch', upf: true, tag: 'sweetener', what: 'Artificial sweetener', note: SWEET, sources: ['sweet'] },
  { id: 'saccharin', label: 'Saccharin', re: /saccharin|neotame|advantame/i, tier: 'watch', upf: true, tag: 'sweetener', what: 'Artificial sweetener', note: SWEET, sources: ['sweet'] },
  { id: 'cmc', label: 'Cellulose gum', re: /cellulose gum|carboxymethyl ?cellulose/i, tier: 'watch', upf: true, what: 'Thickener and emulsifier', note: 'In a small controlled feeding study (16 healthy adults, 15 g a day), it reduced gut bacteria diversity. That dose is far above what most single foods contain.', sources: ['cmc'] },
  { id: 'polysorbate', label: 'Polysorbate', re: /polysorbate/i, tier: 'watch', upf: true, what: 'Emulsifier', note: 'Animal and population studies link some emulsifiers to changes in gut bacteria. Human trial evidence is still limited.', sources: ['cmc', 'nova'] },
  { id: 'hfcs', label: 'High fructose corn syrup', re: /high fructose corn syrup|glucose-fructose/i, tier: 'info', upf: true, tag: 'hfcs', what: 'Added sugar', note: 'Counted as added sugar in the nutrition score. ' + NOVA_NOTE, sources: ['nova', 'nutriscore'] },
  { id: 'stevia', label: 'Stevia extract', re: /stevia|rebaudioside|monk fruit|luo han/i, tier: 'info', upf: true, what: 'Plant-derived sweetener', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'polyol', label: 'Sugar alcohol', re: /mannitol|sorbitol|xylitol|maltitol|erythritol|isomalt/i, tier: 'info', upf: true, what: 'Sweetener', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'hydro', label: 'Hydrogenated oil', re: /hydrogenated/i, tier: 'info', upf: true, tag: 'seedoil', what: 'Hardened oil', note: 'Fully hydrogenated oil is not the same as partially hydrogenated oil and contains very little trans fat. ' + NOVA_NOTE, sources: ['nova'] },
  { id: 'seedoil', label: 'Seed oil', re: /\b(canola|rapeseed|soy ?bean|soya|corn|cottonseed|sunflower|safflower|grape ?seed|rice bran|vegetable)\b[^,;]*\boil\b/i, tier: 'info', upf: false, tag: 'seedoil', what: 'Refined seed oil', note: 'Shown because you may want to know, and it never lowers the score. An American Heart Association review of randomized trials found that replacing saturated fat with polyunsaturated vegetable oil cut cardiovascular disease by about 30%.', sources: ['aha'] },
  { id: 'syrup', label: 'Refined syrup or sugar', re: /corn syrup|syrup solids|tapioca syrup|rice syrup|caramel syrup|maltodextrin|dextrose|dextrin|invert sugar|\blactose\b(?! reduced)|crystalline fructose/i, tier: 'info', upf: true, what: 'Industrial sweetener or filler', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'isolate', label: 'Isolated protein', re: /protein (isolate|concentrate|crisps)|caseinate|\bcasein\b|^whey$|wheat gluten|hydroly[sz]ed/i, tier: 'info', upf: true, what: 'Protein separated from its food', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'starch', label: 'Modified starch', re: /modified [\w ]*(starch|cornstarch|cellulose)/i, tier: 'info', upf: true, what: 'Thickener', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'msg', label: 'Flavor enhancer', re: /monosodium glutamate|yeast extract|disodium (inosinate|guanylate)/i, tier: 'info', upf: true, what: 'Flavor enhancer', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'flavor', label: 'Added flavoring', re: /flavou?r(ing)?s?\b|vanillin/i, tier: 'info', upf: true, what: 'Flavoring', note: 'The label does not have to say what the flavoring is made from. ' + NOVA_NOTE, sources: ['nova'] },
  { id: 'emulsifier', label: 'Emulsifier', re: /lecithin|glycerides|sorbitan|propylene glycol/i, tier: 'info', upf: true, what: 'Emulsifier', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'gum', label: 'Gum or thickener', re: /\bgum\b|xanthan|carrageenan|\bpectin\b/i, tier: 'info', upf: true, what: 'Thickener', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'color', label: 'Added color', re: /colou?r added|caramel colou?r|annatto/i, tier: 'info', upf: true, what: 'Color', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'phosphate', label: 'Phosphate salt', re: /phosphate/i, tier: 'info', upf: true, what: 'Leavening or texture agent', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'glaze', label: 'Glazing or bulking agent', re: /confectioner'?s glaze|glycerin/i, tier: 'info', upf: true, what: 'Glaze or humectant', note: NOVA_NOTE, sources: ['nova'] },
  { id: 'preserve', label: 'Preservative', re: /tbhq|sorbate|benzoate|\bbht\b|natamycin|propionate|\bedta\b/i, tier: 'info', upf: false, what: 'Preservative', note: 'Permitted by FDA within set limits. It does not change the score.', sources: ['nova'] },
];

/** Crops for which most U.S. acreage is genetically engineered. */
export const GE_CROPS = /\b(corn|cornstarch|soy|soya|soybean|canola|rapeseed|cottonseed|sugar beet|maltodextrin|dextrose|high fructose)\b/i;
