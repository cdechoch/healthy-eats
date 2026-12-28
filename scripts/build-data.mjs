// Turns the plain-text source tables in this folder into typed JSON for the app.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../src/data');
const rows = (file) => readFileSync(join(here, file), 'utf8').trim().split('\n').map((l) => l.split('|'));
const num = (v) => (v === '' || v === undefined ? null : Number(v));
const save = (name, list) => writeFileSync(join(out, name), '[\n' + list.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');

const products = rows('products.txt').map((r) => ({
  id: `fdc-${r[0]}`, fdcId: Number(r[0]), upcs: r[1] ? r[1].split(',') : [], name: r[2], brand: r[3], published: r[5],
  serving: { size: Number(r[6]), unit: r[7], text: r[8] }, category: r[9], art: r[10],
  n: { kcal: num(r[11]), protein: num(r[12]), fat: num(r[13]), satfat: num(r[14]), carbs: num(r[15]), sugars: num(r[16]), added: num(r[17]), fiber: num(r[18]), sodium: num(r[19]) },
  ingredients: r[20], source: 'usda',
}));
// Optional extra records pulled by `npm run data:usda`.
const extraFile = join(here, 'products.extra.json');
const extra = existsSync(extraFile) ? JSON.parse(readFileSync(extraFile, 'utf8')) : [];
const seen = new Set(products.map((p) => p.id));
save('products.json', [...products, ...extra.filter((p) => !seen.has(p.id))]);

save('tds.json', rows('tds.txt').map((r) => ({ id: Number(r[0]), name: r[1], n: Number(r[2]), as: Number(r[3]), cd: Number(r[4]), pb: Number(r[5]), hg: Number(r[6]), group: r[7] })));
save('mercury.json', rows('mercury.txt').map((r) => ({ name: r[0], ppm: Number(r[1]), n: Number(r[2]) })));
save('cinnamon.json', rows('cinnamon.txt').map((r) => ({ name: r[0], ppm: Number(r[1]), note: r[2] })));
console.log(`products ${products.length + extra.length}, FDA foods ${rows('tds.txt').length}, fish ${rows('mercury.txt').length}, cinnamon ${rows('cinnamon.txt').length}`);
