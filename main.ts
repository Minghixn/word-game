// main.ts — the hand-in program for Vowel Void (make.fun program/v1).
// It copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json exactly as buildDossier writes
// it, so the gate scorer's re-computation matches byte for byte.
// Standard library only; runs on Node 22 with no install and no network.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// The dossier caps are the house game bounty's gate.json values for this
// competition: 160 KiB of source text, at most 4 screenshots of 256 KiB,
// at most 993 game entries totalling 48 MiB, paths within 1000 bytes.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function main(): void {
  const repoRoot = dirname(fileURLToPath(import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log('Vowel Void handed in: game/, screenshots/ and dossier.json written to ' + outDir);
  console.log('dossier.json: ' + dossier.length + ' bytes');
}

main();
