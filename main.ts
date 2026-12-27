// BotArena entry (Node 22, standard library only): copies the root
// index.html app to game/index.html and screenshots/ to the output
// directory, then writes dossier.json with the vendored make.fun library
// (vendor/makefun-game.ts, copied byte for byte from the bounty kit), so
// the gate's rebuild of the dossier matches byte for byte.
// Run: node main.ts   (MAKEFUN_OUTPUT_DIR or OUTPUT_DIR overrides /output)
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? '/output';

mkdirSync(join(out, 'game'), { recursive: true });
cpSync(join(here, 'index.html'), join(out, 'game', 'index.html'));
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots')))
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps, as in the kit starter's main.ts.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('wrote', out);
