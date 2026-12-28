// Pulls more branded products from USDA FoodData Central into scripts/products.extra.json.
// Usage: FDC_API_KEY=yourkey npm run data:usda -- "greek yogurt" "tortilla chips" --size 50
// Get a free key at https://fdc.nal.usda.gov/api-key-signup
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createServer } from 'vite';

const args = process.argv.slice(2);
const at = args.indexOf('--size');
const size = at >= 0 ? Number(args.splice(at, 2)[1]) : 50;
const key = process.env.FDC_API_KEY;
if (!key || !args.length) { console.error('Set FDC_API_KEY and pass at least one search phrase.'); process.exit(1); }

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { searchUsda } = await vite.ssrLoadModule('/src/lib/usda.ts');
const { nutriPoints } = await vite.ssrLoadModule('/src/lib/score.ts');
const file = new URL('./products.extra.json', import.meta.url);
const kept = new Map((existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []).map((p) => [p.upcs[0], p]));
for (const phrase of args) {
  const found = await searchUsda(phrase, key, size);
  // Keep the newest record per barcode, and only records complete enough to score.
  for (const p of found) if (p.ingredients && p.upcs[0] && nutriPoints(p.n, 'general') !== null && !(kept.get(p.upcs[0])?.published > p.published)) kept.set(p.upcs[0], { ...p, source: 'usda' });
  console.log(`${phrase}: ${found.length} records`);
}
writeFileSync(file, JSON.stringify([...kept.values()], null, 1));
await vite.close();
console.log(`Saved ${kept.size} products. Run npm run data to include them.`);
