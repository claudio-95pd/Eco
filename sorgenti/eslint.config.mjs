import globals from 'globals';

const REGOLE = {
  'no-undef': 'error',
  'no-unused-vars': ['error', {args: 'none', caughtErrors: 'none', ignoreRestSiblings: true}],
  'no-dupe-keys': 'error',
  'no-dupe-else-if': 'error',
  'no-duplicate-case': 'error',
  'no-unreachable': 'error',
  'no-self-assign': 'error',
  'no-const-assign': 'error',
  'no-var': 'error',
  'no-useless-escape': 'error'
};

export default [
  {ignores: ['schede/out/', 'sito/qrcode.js', 'node_modules/']},
  {files: ['sito/*.js'], languageOptions: {ecmaVersion: 2023, sourceType: 'module', globals: globals.browser}, rules: REGOLE},
  {
    files: ['sito/sw.js'],
    languageOptions: {
      sourceType: 'script',
      // li riempie build_site.py
      globals: {...globals.serviceworker, __MODS__: 'readonly', __ARTE__: 'readonly', __FOTO__: 'readonly', __VEDUTE__: 'readonly'}
    }
  },
  {files: ['strumenti/*.mjs', '*.mjs'], languageOptions: {ecmaVersion: 2023, sourceType: 'module', globals: globals.node}, rules: REGOLE},
  {
    // i pezzi della scheda si vedono fra loro: uno per uno si guarda solo dentro le funzioni, tutto il resto quando sono montati (strumenti/controlla.mjs)
    files: ['schede/*.js'],
    languageOptions: {ecmaVersion: 2023, sourceType: 'script', globals: globals.browser},
    rules: {...REGOLE, 'no-undef': 'off', 'no-unused-vars': ['error', {vars: 'local', args: 'none', caughtErrors: 'none'}]}
  },
  {files: ['schede/montata-*.js'], rules: REGOLE}
];
