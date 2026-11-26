// Hearth Ledger entry program (Node 22, standard library plus the kit's vendored dossier builder).
// Steps: copy the static site in app/ to the output folder, turn each screenshots/*.jpg.b64 text file
// back into a JPEG, then write dossier.json from what landed in the output folder.
// Output folder: $MAKEFUN_OUTPUT_DIR when set (local runs), otherwise /output (the judge's runner).

import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = import.meta.dirname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// 1. The site itself.
rmSync(join(outDir, 'app'), { recursive: true, force: true });
cpSync(join(here, 'app'), join(outDir, 'app'), { recursive: true });

// 2. Screenshots ship as one-line base64 so the repository stays plain text.
const shotsIn = join(here, 'screenshots');
const shotsOut = join(outDir, 'screenshots');
rmSync(shotsOut, { recursive: true, force: true });
mkdirSync(shotsOut, { recursive: true });
for (const name of readdirSync(shotsIn).sort()) {
  if (!name.endsWith('.b64')) continue;
  const text = readFileSync(join(shotsIn, name), 'utf8').trim();
  writeFileSync(join(shotsOut, name.slice(0, -'.b64'.length)), Buffer.from(text, 'base64'));
}

// 3. The dossier the judge reads, within the bounty's caps.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Hearth Ledger: wrote app/, ${readdirSync(shotsOut).length} screenshots and dossier.json to ${outDir}`);
