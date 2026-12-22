// main.ts — hand-in program for The Tidal Clock Room.
//
// Copies game/ and screenshots/ from this repository into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json there with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only; deterministic: the same repository always
// produces byte-identical output.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this bounty grades under: a 160 KiB dossier text, at most four
// screenshots of 256 KiB each, and the game tree limits from the rules.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) {
    throw new Error(`main.ts: ${name}/ is missing from the repository`);
  }
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(repoRoot, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(
    `The Tidal Clock Room handed in: game/ + screenshots/ copied to `
    + `${outputDir}, dossier.json written (${dossier.length} bytes).`,
  );
}

handIn();
