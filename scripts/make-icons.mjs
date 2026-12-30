// Generates the PWA icons from public/logo.png. Run once from the project root:
//   node scripts/make-icons.mjs
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const SOURCE = "public/logo.png";
const OUT = "public/icons";
const BACKGROUND = "#080f0f";

mkdirSync(OUT, { recursive: true });

for (const size of [192, 512]) {
  await sharp(SOURCE)
    .resize(size, size, { fit: "cover" })
    .png()
    .toFile(`${OUT}/icon-${size}.png`);
}

// Maskable icon: the mark stays inside the central safe zone, on a solid background.
const inner = Math.round(512 * 0.62);
const mark = await sharp(SOURCE)
  .resize(inner, inner, { fit: "contain", background: BACKGROUND })
  .png()
  .toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: BACKGROUND },
})
  .composite([{ input: mark, gravity: "center" }])
  .png()
  .toFile(`${OUT}/icon-maskable-512.png`);

console.log("Icons written to", OUT);
