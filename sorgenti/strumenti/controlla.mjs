// ESLint su tutto. Le schede sono fatte di pezzi che finiscono nella stessa pagina: oltre che uno per uno si guardano montati, come li vedrà il browser. Uso: npm run controlla
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ESLint} from 'eslint';

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const eslint = new ESLint();
const leggi = nome => fs.readFileSync(`schede/${nome}`, 'utf8');
const MOTORE = ['opzioni.js', 'momenti.js', 'engine.js']
  .map(leggi)
  .join('\n')
  .replace('/*@stress*/', () => leggi('stress.js'));

const risultati = await eslint.lintFiles(['sito', 'strumenti', 'schede']);
for (const id of ['nerian', 'coco']) {
  const testo = [leggi(`${id}.data.js`), leggi(`${id}.theme2.js`), MOTORE].join('\n');
  risultati.push(...(await eslint.lintText(testo, {filePath: `schede/montata-${id}.js`})));
}
console.log((await (await eslint.loadFormatter('stylish')).format(risultati)) || 'tutto pulito');
process.exitCode = risultati.some(r => r.errorCount) ? 1 : 0;
