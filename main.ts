// SEEDVAULT v3.1 hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output
// directory and writes dossier.json with the vendored make.fun library.
// Before handing in, it enforces the screenshot gate itself: 3-4 JPEGs,
// each at most 256 KiB, long side at most 1280, short side at least 480.

import { cpSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function jpegSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

function checkScreenshots(dir: string): string[] {
  const problems: string[] = [];
  const shots = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} files, the gate wants 3 or 4`);
  }
  for (const name of shots) {
    const path = join(dir, name);
    const bytes = statSync(path).size;
    if (bytes > 262144) problems.push(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
    const size = jpegSize(readFileSync(path));
    if (!size) {
      problems.push(`screenshots/${name} is not a readable JPEG`);
      continue;
    }
    const long = Math.max(size.width, size.height);
    const short = Math.min(size.width, size.height);
    if (long > 1280) problems.push(`screenshots/${name} long side ${long} over 1280`);
    if (short < 480) problems.push(`screenshots/${name} short side ${short} under 480`);
  }
  return problems;
}

const problems = checkScreenshots(join(here, 'screenshots'));
if (problems.length > 0) {
  console.error('SEEDVAULT screenshot gate refused the hand-in:');
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`SEEDVAULT dossier refused: ${err.message}`);
    process.exit(1);
  }
  throw err;
}
console.log('SEEDVAULT handed in: game/, screenshots/ and dossier.json written.');
