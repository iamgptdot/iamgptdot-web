import { copyFileSync, mkdirSync } from "node:fs";

// Keep the four URLs published before the move, even if Vite changes its hashes.
// Only generate these aliases in the Pages artifact, from the original fixtures.
const legacy = "dist/iamgptdot-web";

mkdirSync(`${legacy}/assets`, { recursive: true });
copyFileSync("public/calendar-study.json", `${legacy}/calendar-study.json`);

for (const [study, filename] of [
  ["booking", "booking-CbR2z2y9.json"],
  ["memory", "memory-GULtppv3.json"],
  ["mosaic", "mosaic-TiDmFhNy.json"],
]) {
  copyFileSync(`lab/${study}.json`, `${legacy}/assets/${filename}`);
}
