// Sauvegardes (bêta, FEATURES.saves) : depuis la pause, on enregistre la partie sous un nom, avec la date.
// L'écran titre propose ensuite « Charger » : la partie reprend au début du niveau sauvegardé,
// avec le score, les pièces et les vies du début de ce niveau, les héros, armes, munitions,
// Lv, améliorations et artefacts de chaque joueur. Gardées dans le navigateur (localStorage), 12 au plus.
import { S, mkSlot, heroStats, setTeam } from '../state.js';
import { FEATURES, KEYS, MODE_IDS, HEROES, WPN } from '../config.js';
import { lang } from '../i18n.js';

const MAX = 12;
const SLOT_KEYS = ['hero', 'wpn', 'ammo', 'owned', 'bag', 'lv', 'xp', 'up', 'ups', 'arts', 'found', 'out'];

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
    name: name.slice(0, 24), at: Date.now(), level: S.level, mode: S.mode, coop: !!S.coop,
    score: S.score0 ?? S.score, coinN: S.coin0 ?? S.coinN, coinAll: Math.max(0, S.coinAll - gained),
    lives: S.lives, total: Math.max(0, S.total - lvl),
    players: S.players.map(q => Object.fromEntries(SLOT_KEYS.map(k => [k, q[k]])))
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
}

const LOC = { fr: 'fr-FR', en: 'en-GB', it: 'it-IT', de: 'de-DE', es: 'es-ES' };
export const saveDate = at => new Date(at).toLocaleString(LOC[lang] || 'fr-FR', { dateStyle: 'short', timeStyle: 'short' });
