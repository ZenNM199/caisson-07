// CAISSON 07 - hand-in program for the make.fun escape room bounty.
// Node 22, standard library only, no network, no clock, no randomness:
// two runs over the same repository write exactly the same bytes.
// It stages the static game and its screenshots, then lets the kit's
// unchanged dossier library describe them for the judge.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this competition grades under. Only the source-text cap shapes
// the dossier bytes; the rest make an oversized entry fail here, locally,
// with the library's own words instead of failing unseen in the sandbox.
const caissonCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageCaissonEntry(): void {
  if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
    throw new Error('CAISSON 07: game/index.html is missing, nothing to hand in');
  }
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caissonCaps));
}

stageCaissonEntry();
