// Mette in ordine i sorgenti: Prettier sul codice, sugli stili e sui fogli di stile dentro il codice. Uso: npm run ordina
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import * as prettier from 'prettier';
import {traduci} from './fogli.mjs';

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORA = path.join(RADICE, '.prettierignore');

for (const nome of fs.readdirSync(RADICE, {recursive: true})) {
  const file = path.join(RADICE, nome);
  if (nome.includes('node_modules') || !/\.(js|mjs|css)$/.test(nome)) continue;
  const info = await prettier.getFileInfo(file, {ignorePath: IGNORA});
  if (info.ignored || !info.inferredParser) continue;
  const regole = await prettier.resolveConfig(file);
  const prima = fs.readFileSync(file, 'utf8');
  let dopo = await prettier.format(prima, {...regole, filepath: file});
  if (!nome.endsWith('.css')) dopo = await traduci(dopo, async css => '\n' + (await prettier.format(css, {...regole, parser: 'css'})));
  if (dopo === prima) continue;
  fs.writeFileSync(file, dopo);
  console.log(nome);
}
