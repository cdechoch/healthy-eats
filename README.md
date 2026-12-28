# Healthy Eats

A phone-first food scanner. It reads a barcode or a label, scores the food from 0 to 100, and shows what government labs and peer-reviewed studies have measured in that kind of food.

## Run it

```bash
npm install
npm run dev        # local app
npm test           # scoring, parsing and barcode tests
npm run build      # static site in dist/, host it anywhere
```

Open **Me** in the running app and paste a free USDA key (https://fdc.nal.usda.gov/api-key-signup). Any U.S. barcode USDA has on file is then looked up live. The key stays in that browser.

## Hosting on GitHub

Every push to `main` runs the tests and builds the app. When the repository is public and **Settings > Pages > Source** is set to **GitHub Actions**, the same run puts it live.

## Add more built-in products

```bash
FDC_API_KEY=yourkey npm run data:usda -- "greek yogurt" "tortilla chips" --size 50
npm run data
```

This saves complete USDA records to `scripts/products.extra.json` and rebuilds the catalog.

## Where things are

| Path | What it holds |
|---|---|
| `scripts/*.txt` | Source tables copied from USDA and FDA |
| `src/lib/score.ts` | Nutri-Score 2023 points, NOVA markers, final score |
| `src/lib/ingredients.ts` | Label parser |
| `src/lib/contaminants.ts` | Matches a product to FDA and CFIA test results |
| `src/data/additives.ts` | Ingredient rules, each with its source |
| `src/data/findings.ts` | Lab rankings |
| `src/data/sources.ts` | Every citation |
| `src/lib/usda.ts` | Live USDA lookups |
| `src/lib/labelReader.ts` | Label photos (only inside claude.ai) and typed labels |
| `src/components`, `src/screens` | Reusable parts and screens |

## Score

Nutrition 60 + processing 25 + additives 15. The nutrition formula and NOVA are published. The weights and additive deductions are this app's own. Seed oils, bioengineered crops, glyphosate and metals are shown but never change the score.

## Type

Apple devices use their own Helvetica. Other devices get TeX Gyre Heros, a free Helvetica-style font (license in `src/fonts`).

General information, not medical advice.
