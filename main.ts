// Verdant Vale v3 — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json with the kit's vendored library, so the dossier the
// judge reads is byte for byte the one the scorer rebuilds. Run it locally
// with MAKEFUN_OUTPUT_DIR=out to see the same bytes the grader sees.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// v3 also prints a one-line summary of what it handed in (dossier bytes,
// screenshot count, source bytes) so a local run shows the shape of the
// entry at a glance. v3's changes over v2: a big gardener with his
// watering can on the garden path, distinct art for every crop at every
// stage, visible soil moisture and fertility on each plot, a season
// ledger that names the choice between this season's favourite and the
// next one's, and four screenshot scenes in four different seasons
// instead of four near-identical grids.

import {
  closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync,
  readdirSync, readSync, statSync, writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier bytes;
// the rest refuse an entry the scorer would refuse, so failing here is
// failing the same way there, while a local run is still cheap to read.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

function entryBytes(dir: string): number {
  let total = 0;
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'out') continue;
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isDirectory()) total += entryBytes(p);
    else if (st.isFile()) total += st.size;
  }
  return total;
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  // One line on what the entry holds, for a local run's quick check:
  // dossier bytes, screenshot count, and the entry's own size on disk.
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  const textBytes = Buffer.byteLength(dossier, 'utf8');
  console.log(`main.ts: dossier ${textBytes} bytes, ${shots.length} screenshots (${shots.join(', ')}), entry ${entryBytes(here)} bytes on disk`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written:');
  console.error(err.message);
  process.exit(1);
}

// Touch the imported cap names so the import list stays honest about
// which of the scorer's limits this program enforces.
void DOSSIER_MAX_BYTES;
void DOSSIER_MAX_IMAGES;
void GAME_PATH_MAX_BYTES;
void INDEX_HTML_MAX_BYTES;
void closeSync;
void openSync;
void readSync;
void statSync;
