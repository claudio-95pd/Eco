// messaggi riservati: ogni dispositivo ha la sua chiave; il master cifra per i dispositivi di quel giocatore
const EC = {name: 'ECDH', namedCurve: 'P-256'};
const b64 = u => {
  let s = '';
  const a = new Uint8Array(u);
  for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const can = !!(window.crypto && crypto.subtle);
export async function deviceKey() {
  let kp = null;
  try {
    kp = JSON.parse(localStorage.getItem('eco-kp') || 'null');
  } catch (e) {}
  if (!kp) {
    const k = await crypto.subtle.generateKey(EC, true, ['deriveKey']);
    kp = {pub: await crypto.subtle.exportKey('jwk', k.publicKey), pri: await crypto.subtle.exportKey('jwk', k.privateKey)};
    try {
      localStorage.setItem('eco-kp', JSON.stringify(kp));
    } catch (e) {}
  }
  return kp;
}
async function wrapKey(priv, pubJwk, use) {
  const pub = await crypto.subtle.importKey('jwk', pubJwk, EC, false, []);
  return crypto.subtle.deriveKey({name: 'ECDH', public: pub}, priv, {name: 'AES-GCM', length: 256}, false, [use]);
}
// il contenuto si cifra una volta sola; la sua chiave viene impacchettata per ciascun dispositivo
export async function seal(obj, pks) {
  const eph = await crypto.subtle.generateKey(EC, true, ['deriveKey']),
    epk = await crypto.subtle.exportKey('jwk', eph.publicKey);
  const ck = crypto.getRandomValues(new Uint8Array(32)),
    K = await crypto.subtle.importKey('raw', ck, 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, K, new TextEncoder().encode(JSON.stringify(obj)));
  const c = {};
  for (const dv in pks) {
    try {
      const W = await wrapKey(eph.privateKey, pks[dv], 'encrypt'),
        wi = crypto.getRandomValues(new Uint8Array(12));
      c[dv] = {iv: b64(wi), k: b64(await crypto.subtle.encrypt({name: 'AES-GCM', iv: wi}, W, ck))};
    } catch (e) {}
  }
  return {epk, iv: b64(iv), ct: b64(ct), c};
}
export async function open(enc, dev) {
  const w = enc && enc.c && enc.c[dev];
  if (!w) return null;
  const kp = await deviceKey(),
    pri = await crypto.subtle.importKey('jwk', kp.pri, EC, false, ['deriveKey']);
  const W = await wrapKey(pri, enc.epk, 'decrypt');
  const ck = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(w.iv)}, W, unb64(w.k));
  const K = await crypto.subtle.importKey('raw', ck, 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(enc.iv)}, K, unb64(enc.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}
