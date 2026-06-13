/**
 * generate-logos.mjs
 * Generates all Quinta logo/icon assets using sharp.
 * Design source: src/app/icon.tsx — "Q." in Georgia serif on dark background.
 * Run: node scripts/generate-logos.mjs
 */

import sharp from "sharp";
import { mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "../public");
mkdirSync(OUT, { recursive: true });

// ─── Brand tokens (match icon.tsx exactly) ─────────────────────────────────
const DARK   = "#1a1816";
const CREAM  = "#f6f3ec";
const ACCENT = "#c05c38";  // terracotta dot
const CREAM2 = "#efebe2";  // subtle bg for light logo

// ─── Icon mark SVG ─────────────────────────────────────────────────────────
// Replicates icon.tsx at arbitrary scale:
//   • Dark rounded-square background
//   • "Q" in Georgia/serif, cream
//   • "." in Georgia/serif, terracotta, slightly larger (matches icon.tsx ratio)
//
// icon.tsx base sizes: Q→19px, dot→22px, letterSpacing→-0.04em, borderRadius→8px
// Scale factor S = targetSize / 32

function iconMarkSvg(size) {
  const S          = size / 32;          // scale factor from 32×32 master
  const rx         = Math.round(8 * S);  // border-radius 8 → scaled
  const qSize      = 19 * S;             // Q font-size
  const dotSize    = 22 * S;             // "." font-size (bigger, matches icon.tsx)
  const spacing    = -(0.04 * qSize);    // letter-spacing: -0.04em on Q

  // Vertical: baseline so "Q" is visually centred (Georgia metrics)
  // cap-height ≈ 0.68em, descent of Q ≈ 0.22em (the tail)
  // total visual height ≈ (0.68 + 0.22) * qSize = 0.90 * qSize
  // baseline = (size - 0.90*qSize)/2 + 0.68*qSize
  const capH       = 0.68  * qSize;
  const descH      = 0.22  * qSize;
  const visH       = capH + descH;
  const baselineY  = (size - visH) / 2 + capH;

  // Horizontal: Georgia "Q" advance ≈ 0.78em, "." advance ≈ 0.28em
  const qW         = 0.78 * qSize + spacing;   // Q + letter-spacing
  const dotW       = 0.28 * dotSize;
  const totalW     = qW + dotW;
  const startX     = (size - totalW) / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${rx}" fill="${DARK}"/>
  <text
    x="${startX}"
    y="${baselineY}"
    font-family="Georgia, 'Times New Roman', serif"
    font-size="${qSize}"
    font-weight="400"
    letter-spacing="${spacing}"
    fill="${CREAM}">Q<tspan
      font-size="${dotSize}"
      fill="${ACCENT}"
      letter-spacing="0">.</tspan></text>
</svg>`;
}

// ─── Platform logo SVG (horizontal wordmark) ───────────────────────────────
// Layout: [icon mark box] [Quinta.]
// Both dark and light variants share the same layout; only bg/ink flips.

function platformLogoSvg({ dark = true } = {}) {
  const W  = 960;
  const H  = 240;
  const bg = dark ? DARK : CREAM2;

  // Icon mark embedded at MARK×MARK
  const MARK   = 168;
  const markX  = 40;
  const markY  = (H - MARK) / 2;   // 36

  // Icon mark internals (same formula as iconMarkSvg, targetSize=MARK)
  const S2       = MARK / 32;
  const rx2      = Math.round(8 * S2);
  const qSize2   = 19 * S2;
  const dotSize2 = 22 * S2;
  const sp2      = -(0.04 * qSize2);
  const capH2    = 0.68 * qSize2;
  const descH2   = 0.22 * qSize2;
  const visH2    = capH2 + descH2;
  const baseY2   = (MARK - visH2) / 2 + capH2;
  const qW2      = 0.78 * qSize2 + sp2;
  const dotW2    = 0.28 * dotSize2;
  const totalW2  = qW2 + dotW2;
  const startX2  = (MARK - totalW2) / 2;

  // Wordmark text
  const textX    = markX + MARK + 40;
  const wordSize = 100;   // "Quinta" font-size
  const dotWSize = 116;   // "." font-size (same ratio as icon.tsx: 22/19 ≈ 1.16)

  // Vertical baseline for wordmark — same visual-centre logic
  const capH3  = 0.68 * wordSize;
  const descH3 = 0.22 * wordSize;
  const visH3  = capH3 + descH3;
  const baseY3 = (H - visH3) / 2 + capH3;

  // "Quinta" advance width at wordSize (Georgia):
  // avg char ≈ 0.58em × 6 chars = 3.48em → 348px, letterSpacing -2
  const wordInk  = dark ? CREAM : DARK;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${bg}"/>

  <!-- Icon mark -->
  <g transform="translate(${markX}, ${markY})">
    <rect width="${MARK}" height="${MARK}" rx="${rx2}" fill="${DARK}"/>
    <text
      x="${startX2}"
      y="${baseY2}"
      font-family="Georgia, 'Times New Roman', serif"
      font-size="${qSize2}"
      font-weight="400"
      letter-spacing="${sp2}"
      fill="${CREAM}">Q<tspan
        font-size="${dotSize2}"
        fill="${ACCENT}"
        letter-spacing="0">.</tspan></text>
  </g>

  <!-- Wordmark: Quinta. -->
  <text
    x="${textX}"
    y="${baseY3}"
    font-family="Georgia, 'Times New Roman', serif"
    font-size="${wordSize}"
    font-weight="400"
    letter-spacing="-2"
    fill="${wordInk}">Quinta<tspan
      font-size="${dotWSize}"
      fill="${ACCENT}"
      letter-spacing="0">.</tspan></text>
</svg>`;
}

// ─── Write helper ───────────────────────────────────────────────────────────
async function generate(svgStr, outPath, w, h) {
  await sharp(Buffer.from(svgStr))
    .resize(w, h, { kernel: "lanczos3" })
    .png({ compressionLevel: 9 })
    .toFile(outPath);
  const kb = ((await import("fs")).statSync(outPath).size / 1024).toFixed(1);
  console.log(`  ✓  ${outPath.split("public/")[1].padEnd(24)}  ${w}×${h}  ${kb} KB`);
}

// ─── Run ────────────────────────────────────────────────────────────────────
(async () => {
  console.log("\n  Generating Quinta logo assets…\n");

  // PWA icons (referenced in manifest.json)
  await generate(iconMarkSvg(512), `${OUT}/icon-512.png`, 512, 512);
  await generate(iconMarkSvg(512), `${OUT}/icon-192.png`, 192, 192);

  // Platform logos
  await generate(platformLogoSvg({ dark: true  }), `${OUT}/logo.png`,       960, 240);
  await generate(platformLogoSvg({ dark: false }), `${OUT}/logo-light.png`, 960, 240);

  console.log("\n  All assets written to /public\n");
})();
