import sharp from "sharp";
import { mkdirSync } from "fs";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "public", "icons");
const SOURCE = path.join(__dirname, "assets", "rupah-mark-source.png");
mkdirSync(OUT, { recursive: true });

// The source is a full-bleed square (flat background, centered glyph with
// margin), so the same render works for both standard and maskable icons.
const jobs = [
  { size: 512, file: "icon-512.png" },
  { size: 192, file: "icon-192.png" },
  { size: 180, file: "apple-touch-icon.png" },
  { size: 32, file: "favicon-32.png" },
  { size: 512, file: "icon-512-maskable.png" },
  { size: 192, file: "icon-192-maskable.png" },
];

for (const job of jobs) {
  await sharp(SOURCE)
    .resize(job.size, job.size)
    .png()
    .toFile(path.join(OUT, job.file));
  console.log("wrote", job.file);
}
