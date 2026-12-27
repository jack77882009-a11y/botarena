// Node 22 entry (bounty kit deliverable): writes game/, screenshots/ and
// dossier.json to /output. Run: node --experimental-strip-types main.ts
// (or any TS runner). The app itself needs no build step: index.html in
// this repository root is the complete BotArena browser app.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root: string = dirname(fileURLToPath(import.meta.url));
const out: string = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(join(root, "index.html"), join(out, "game", "index.html"));
if (existsSync(join(root, "screenshots")))
  cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });
writeFileSync(join(out, "dossier.json"), JSON.stringify({
  title: "BotArena — replayable sealed-bid duel arena",
  entry: "game/index.html",
  bots: ["Kanzler", "Kanzler-v1", "Sprint", "Marge", "Taktik", "Zufall-fix"],
  deterministic: true,
  networkRequests: false,
}, null, 2));
console.log("wrote", out);
