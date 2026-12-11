// git-bonsai emits a 768x768 square with the tree floating in a corner of it.
// The margins are transparent, so on a README they just waste vertical space.
// This re-frames the wrapper SVG through its viewBox — the embedded PNG is
// untouched, so nothing is re-encoded and no image library is needed.
//
// Crop is deliberately generous (a growing tree still fits); it trims the dead
// sky above and the empty column on the right.
//
//   node scripts/crop-bonsai.mjs
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "output/bonsai.svg";
const DEST = "output/bonsai-view.svg";

const VIEW = { x: 90, y: 250, w: 520, h: 470 };

const svg = readFileSync(SRC, "utf8");
const root = svg.match(/<svg[^>]*>/);
if (!root) {
  console.error("no <svg> root in", SRC);
  process.exit(1);
}

const next = svg.replace(
  root[0],
  `<svg xmlns="http://www.w3.org/2000/svg" width="${VIEW.w}" height="${VIEW.h}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}">`,
);

if (next === svg) {
  console.error("could not rewrite the root element — did git-bonsai change its output?");
  process.exit(1);
}

writeFileSync(DEST, next);
console.log(`${DEST} (${VIEW.w}x${VIEW.h})`);
