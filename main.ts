// Kitchen Candle: an original, inspired-by Mahogany Teakwood DIY recipe.
// Built only from the public notes: rich mahogany, black teakwood,
// dark oak and frosted lavender. This is not a proprietary formula.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const MAX_CHARS = 1000;

// Batch design (variant A, chosen over a lighter 6% lavender-forward
// batch and a heavier 10% double-wick batch): a woody heart with a
// cool lavender lift, at a fragrance load soy-coconut wax can hold
// without sweating, in a single beginner-friendly jar.
const WAX_GRAMS = 200;
const FRAGRANCE_LOAD_PERCENT = 8;
const WICK_GRAMS = 1.2;

// Each public note gets a weighable share of the fragrance total.
// Shares are fractions of the fragrance, so the gram amounts below
// always add up to exactly the computed fragrance weight.
const NOTES: ReadonlyArray<{ name: string; share: number }> = [
  { name: "rich mahogany", share: 0.375 },
  { name: "black teakwood", share: 0.25 },
  { name: "dark oak", share: 0.21875 },
  { name: "frosted lavender", share: 0.15625 },
];

function formatGrams(grams: number): string {
  // Whole grams stay whole ("6 g"); halves/quarters keep one decimal.
  return Number.isInteger(grams) ? String(grams) : grams.toFixed(1);
}

function buildRecipe(): string {
  // Keep the load inside the range this wax can hold and still pour
  // cleanly: below 6% the woods fade, above 10% the surface sweats.
  if (FRAGRANCE_LOAD_PERCENT < 6 || FRAGRANCE_LOAD_PERCENT > 10) {
    throw new Error(
      `Fragrance load ${FRAGRANCE_LOAD_PERCENT}% is outside 6-10%`,
    );
  }
  const fragranceGrams = (WAX_GRAMS * FRAGRANCE_LOAD_PERCENT) / 100;

  const shareTotal = NOTES.reduce((sum, note) => sum + note.share, 0);
  if (Math.abs(shareTotal - 1) > 1e-9) {
    throw new Error(`Note shares must total 1, got ${shareTotal}`);
  }

  const noteLines = NOTES.map(
    (note) => `${note.name} ${formatGrams(fragranceGrams * note.share)} g`,
  ).join(", ");

  const lines = [
    "Kitchen Candle - Inspired-by Mahogany Teakwood (Original DIY)",
    "",
    "An original kitchen-table take inspired only by public notes:",
    "rich mahogany, black teakwood, dark oak, frosted lavender.",
    "Not a proprietary formula.",
    "",
    "Batch (one ~220 ml jar):",
    `- Soy-coconut wax: ${WAX_GRAMS} g`,
    `- Fragrance load: ${FRAGRANCE_LOAD_PERCENT}% of wax = ${formatGrams(fragranceGrams)} g total`,
    `  ${noteLines}`,
    `- Wick: pre-tabbed cotton wick, ${formatGrams(WICK_GRAMS)} g, centred and held straight`,
    "",
    "Steps:",
    "1. Melt wax in a double boiler to 75°C, stir gently; remove from heat.",
    "2. At 65°C add fragrance, stir slowly 2 minutes for even mixing.",
    "3. Pour slowly at 60°C into a warmed jar; tap sides to release",
    "   bubbles and keep the wick centred.",
    "4. Cool undisturbed 24 h, trim wick to 5 mm, cure 7 days before",
    "   the first burn.",
    "",
    "Safety: burn on a heatproof surface away from drafts, never leave",
    "unattended, and stop when 10 mm of wax remains.",
    "",
  ];

  return lines.join("\n");
}

function main(): void {
  const recipe = buildRecipe();

  if (recipe.length > MAX_CHARS) {
    throw new Error(
      `Recipe is ${recipe.length} characters, over the ${MAX_CHARS} limit`,
    );
  }

  const outPath = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  const outDir = dirname(outPath);
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  writeFileSync(outPath, recipe, "utf8");
  console.log(`Wrote ${recipe.length} characters to ${outPath}`);
}

main();
