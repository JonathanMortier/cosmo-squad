// Petits outils partagés.

// Générateur pseudo-aléatoire à graine (mulberry32) : même graine = même niveau.
export function rng(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Valeur pseudo-aléatoire stable pour une case (décor).
export function hash(x, y) {
  let h = x * 374761393 + y * 668265263;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

// Collision entre deux boîtes {x, y, w, h}.
export function hit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export const $ = id => document.getElementById(id);

// Stockage local protégé (navigation privée, quota plein…).
export function loadInt(key, min, max, def) {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return def;
    return Math.min(max, Math.max(min, parseInt(v) || 0));
  } catch (e) { return def; }
}
export function save(key, value) {
  try { localStorage.setItem(key, value); } catch (e) {}
}
export function loadStr(key, def = '') {
  try { const v = localStorage.getItem(key); return v === null ? def : v; } catch (e) { return def; }
}
