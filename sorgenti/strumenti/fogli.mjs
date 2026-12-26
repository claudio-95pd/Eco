// I fogli di stile scritti dentro il codice portano il segno /* css */ davanti: così chi ordina e chi comprime li sa trattare per quello che sono.
const FOGLIO = /(\/\* css \*\/\s*)`((?:\\[\s\S]|[^`\\])*)`/g;

const apri = grezzo => new Function('return `' + grezzo + '`')();
const chiudi = testo => testo.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');

// cambia ogni foglio con quello che restituisce fa(css)
export async function traduci(codice, fa) {
  const pezzi = [];
  let ultimo = 0;
  for (const m of codice.matchAll(FOGLIO)) {
    if (m[2].includes('${')) continue;
    pezzi.push(codice.slice(ultimo, m.index), m[1], '`', chiudi(await fa(apri(m[2]))), '`');
    ultimo = m.index + m[0].length;
  }
  return pezzi.join('') + codice.slice(ultimo);
}
