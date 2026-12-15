// When the Mountain Calls — hand-in program. Copies the static game/ and
// screenshots/ beside this file to /output and writes dossier.json with the
// vendored make.fun game library, unchanged. Node 22, standard library only.
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The game itself is game/index.html plus game/src/*.js (rng, data, engine,
// render, audio, main) — plain static files, no network, no build step.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};
try {
  const dossier = buildDossier(out, caps);
  if (Buffer.byteLength(dossier) > DOSSIER_MAX_BYTES) throw new Error('dossier over cap');
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${Buffer.byteLength(dossier)} bytes, max ${DOSSIER_MAX_IMAGES} screenshots, index cap ${INDEX_HTML_MAX_BYTES})`);
} catch (err) {
  if (err instanceof DossierError) console.error(`main.ts: no dossier.json written: ${err.message}`);
  else console.error(err);
  process.exitCode = 1;
}
