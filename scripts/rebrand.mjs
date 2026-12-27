// One-off migration: NOCTURNE → NOCHE, and the new green / near-black / light palette.
// Run from the project root:
//   node scripts/rebrand.mjs --dry   (preview: lists the files it would change)
//   node scripts/rebrand.mjs         (apply)
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

const DRY = process.argv.includes("--dry");
const ROOTS = ["app", "components", "hooks", "lib"];
const EXTENSIONS = new Set([".ts", ".tsx", ".css", ".svg"]);
/** lib/theme.ts is replaced by hand (it defines the palettes). */
const SKIP = new Set([join("lib", "theme.ts")]);
/** Kept exactly as they are: the live URL and the repository must not be renamed. */
const PROTECTED = ["nocturne-rouge-beta.vercel.app", "rijalammar1/nocturne"];

const RULES = [
  // name
  [/NOCTURNE/g, "NOCHE"],
  [/Nocturne/g, "Noche"],
  [/nocturne/g, "noche"],
  [/\bNCT-/g, "NCH-"],
  // accent
  [/#c6ff00/gi, "#16e365"],
  [/#d8ff4d/gi, "#4aee8a"],
  [/rgba\(198,\s*255,\s*0/g, "rgba(22,227,101"],
  [/rgb\(198 255 0/g, "rgb(22 227 101"],
  // near-black
  [/#070707/gi, "#080f0f"],
  [/rgba\(7,\s*7,\s*7/g, "rgba(8,15,15"],
  [/rgb\(7 7 7/g, "rgb(8 15 15"],
  // light
  [/(["'])#ffffff\1/gi, "$1#f1f7f3$1"],
  [/(["'])#fff\1/gi, "$1#f1f7f3$1"],
  [/rgba\(255,\s*255,\s*255/g, "rgba(241,247,243"],
  [/rgb\(255 255 255/g, "rgb(241 247 243"],
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next") continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (EXTENSIONS.has(extname(path))) yield path;
  }
}

let changed = 0;
for (const root of ROOTS) {
  let files;
  try {
    files = [...walk(root)];
  } catch {
    continue; // folder does not exist in this project
  }
  for (const file of files) {
    if (SKIP.has(file)) continue;
    const before = readFileSync(file, "utf8");
    let text = before;
    PROTECTED.forEach((value, i) => {
      text = text.split(value).join(`\u0000${i}\u0000`);
    });
    for (const [pattern, replacement] of RULES)
      text = text.replace(pattern, replacement);
    PROTECTED.forEach((value, i) => {
      text = text.split(`\u0000${i}\u0000`).join(value);
    });
    if (text !== before) {
      changed++;
      console.log(`${DRY ? "would change" : "changed"}: ${file}`);
      if (!DRY) writeFileSync(file, text);
    }
  }
}
console.log(`${changed} file(s) ${DRY ? "would be changed" : "changed"}.`);
