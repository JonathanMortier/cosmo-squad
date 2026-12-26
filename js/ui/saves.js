// Sauvegardes (bêta, FEATURES.saves) : depuis la pause, on enregistre la partie sous un nom, avec la date.
// L'écran titre propose ensuite « Charger » : la partie reprend au point exact (world : position des
// joueurs, sbires, boss, pièces ramassées, blocs frappés, bonus au sol, chrono…), en pause.
// Gardées dans le navigateur (localStorage), 12 au plus. Une sauvegarde sans world (plus ancienne)
// reprend au début du niveau.
import { S, mkSlot, heroStats, setTeam } from '../state.js';
import { FEATURES, KEYS, MODE_IDS, HEROES, WPN } from '../config.js';
import { lang } from '../i18n.js';

const MAX = 12;
const SLOT_KEYS = ['hero', 'wpn', 'ammo', 'owned', 'bag', 'lv', 'xp', 'up', 'ups', 'arts', 'found', 'out', 'wait'];
// Ce qui bouge dans le niveau (le reste est reconstruit par buildLevel, qui donne toujours le même niveau)
const WORLD_KEYS = ['coins', 'enemies', 'items', 'lifts', 'springs', 'zones', 'crumbles', 'crates', 'rocket', 'checkpoint', 'boss', 'timer'];
// p.lift pointe vers une plateforme : on ne le garde pas (le joueur se repose dessus à l'image suivante)
const plain = v => JSON.parse(JSON.stringify(v, (k, x) => k === 'lift' ? null : x));

export const savesOn = () => FEATURES.saves && !S.net;

export function listSaves() {
  try {
    const a = JSON.parse(localStorage.getItem(KEYS.saves) || '[]');
    return Array.isArray(a) ? a.filter(e => e && e.name && e.level >= 1).sort((x, y) => y.at - x.at) : [];
  } catch (e) { return []; }
}
function store(a) {
  try { localStorage.setItem(KEYS.saves, JSON.stringify(a.slice(0, MAX))); return true; } catch (e) { return false; }
}

// Enregistre la partie en cours (une sauvegarde du même nom est remplacée). Renvoie false si impossible.
export function saveGame(name) {
  const lvl = S.timer || 0, gained = (S.coinN - (S.coin0 ?? S.coinN));
  const e = {
    name: name.slice(0, 24), at: Date.now(), level: S.level, secret: !!S.secret, mode: S.mode, coop: !!S.coop,
    score: S.score0 ?? S.score, coinN: S.coin0 ?? S.coinN, coinAll: Math.max(0, S.coinAll - gained),
    lives: S.lives, total: Math.max(0, S.total - lvl),
    players: S.players.map(q => Object.fromEntries(SLOT_KEYS.map(k => [k, q[k]]))),
    // point exact
    now: { score: S.score, coinN: S.coinN, coinAll: S.coinAll, total: S.total },
    world: Object.assign(plain(Object.fromEntries(WORLD_KEYS.map(k => [k, S[k]]))), {
      grid: S.grid.map(r => r.join('')), cam: { x: S.cam.x, y: S.cam.y }, ps: S.players.map(q => q.p && plain(q.p))
    })
  };
  const a = listSaves().filter(x => x.name !== e.name);
  a.unshift(e);
  return store(a);
}

export function deleteSave(at) { store(listSaves().filter(x => x.at !== at)); }

// Remet l'état de la partie sauvegardée ; l'appelant lance ensuite le niveau (startLevel)
export function restore(e) {
  S.mode = MODE_IDS.includes(e.mode) ? e.mode : 'normal';
  setTeam(!!e.coop);
  S.players = S.players.map((q, i) => {
    const d = (e.players || [])[i] || {};
    const hero = Math.min(HEROES.length - 1, Math.max(0, d.hero | 0)), wpn = Math.min(WPN.length - 1, Math.max(0, d.wpn | 0));
    const n = Object.assign(mkSlot(hero, wpn), { p: q.p });
    for (const k of SLOT_KEYS) if (k !== 'hero' && k !== 'wpn' && d[k] !== undefined) n[k] = d[k];
    n.H = heroStats(n);
    return n;
  });
  S.cur = 0;
  S.score = e.score || 0; S.coinN = e.coinN || 0; S.coinAll = e.coinAll || 0;
  S.lives = Math.max(1, e.lives || 1); S.total = e.total || 0;
  S.score0 = S.score; S.coin0 = S.coinN; // pour le décompte de fin de niveau
  if (e.now) { S.score = e.now.score || 0; S.coinN = e.now.coinN || 0; S.coinAll = e.now.coinAll || 0; S.total = e.now.total || 0; }
}

// Après buildLevel et la mise en place des joueurs : remet le niveau tel qu'il était au moment de la sauvegarde
export function restoreWorld(e) {
  const w = e.world;
  if (!w || !Array.isArray(w.grid) || w.grid.length !== S.grid.length) return false;
  S.grid = w.grid.map(r => r.split(''));
  for (const k of WORLD_KEYS) if (w[k] !== undefined) S[k] = w[k];
  S.bullets = []; S.plasma = []; S.parts = []; S.texts = [];
  S.players.forEach((q, i) => {
    if (w.ps && w.ps[i]) q.p = Object.assign(q.p || {}, w.ps[i], { lift: null });
    const d = (e.players || [])[i]; if (d && d.ammo !== undefined) q.ammo = d.ammo; // startLevel en avait redonné
  });
  if (w.cam) { S.cam.x = w.cam.x; S.cam.y = w.cam.y; }
  return true;
}

const LOC = { fr: 'fr-FR', en: 'en-GB', it: 'it-IT', de: 'de-DE', es: 'es-ES' };
export const saveDate = at => new Date(at).toLocaleString(LOC[lang] || 'fr-FR', { dateStyle: 'short', timeStyle: 'short' });
