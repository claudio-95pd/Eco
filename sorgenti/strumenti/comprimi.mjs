// Stringe il codice pubblicato: i sorgenti restano leggibili, quello che parte per i telefoni pesa il meno possibile.
// Le parole nuove del linguaggio diventano quelle che capiscono anche i browser di qualche anno fa. Uso: node comprimi.mjs <cartella del sito, o un file>
import fs from 'node:fs';
import path from 'node:path';
import {transform} from 'esbuild';
import {traduci} from './fogli.mjs';

const REGOLE = {
  minify: true,
  charset: 'utf8',
  legalComments: 'none',
  target: ['es2020', 'chrome87', 'safari14'],
  supported: {destructuring: true}
};

const stile = async css => (await transform(css, {...REGOLE, loader: 'css'})).code.trim().replace(/(--[\w-]+): /g, '$1:');
const codice = async js => (await transform(await traduci(js, stile), REGOLE)).code.trim();

async function pagina(html) {
  const pezzi = [];
  let ultimo = 0;
  for (const m of html.matchAll(/(<style>|<script(?: type="module")?>)([\s\S]*?)(<\/style>|<\/script>)/g)) {
    pezzi.push(html.slice(ultimo, m.index), m[1], await (m[1] === '<style>' ? stile : codice)(m[2]), m[3]);
    ultimo = m.index + m[0].length;
  }
  return pezzi.join('') + html.slice(ultimo);
}

let prima = 0,
  dopo = 0;
const dove = process.argv[2];
const lista = fs.statSync(dove).isDirectory()
  ? fs
      .readdirSync(dove)
      .filter(f => f !== 'sw.js')
      .map(f => path.join(dove, f))
  : [dove];
for (const file of lista) {
  const fa = {'.js': codice, '.html': pagina}[path.extname(file)];
  if (!fa) continue;
  const testo = fs.readFileSync(file, 'utf8');
  const stretto = await fa(testo);
  prima += testo.length;
  dopo += stretto.length;
  fs.writeFileSync(file, stretto);
}
console.log(`codice: da ${prima >> 10} a ${dopo >> 10} KB`);
