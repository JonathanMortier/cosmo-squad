// État partagé de la partie. Tous les modules lisent et modifient cet objet unique.
import { HEROES, WORLDS, WPN, KEYS } from './config.js';
import { loadInt } from './utils.js';

const hero = loadInt(KEYS.hero, 0, HEROES.length - 1, 0);

export const S = {
  // Écran en cours : 'title', 'select' (héros), 'wselect' (arme), 'play', 'win', 'over'
  state: 'title',

  // Partie
  level: 1, score: 0, coinN: 0, lives: 3, ammo: 0,
  hero, H: HEROES[hero],
  wpn: loadInt(KEYS.weapon, 0, WPN.length - 1, 0),

  // Niveau (rempli par buildLevel)
  W: WORLDS[0], COLS: 0, grid: null,
  coins: [], enemies: [], items: [], bullets: [], plasma: [],
  parts: [], texts: [], crates: [],
  rocket: null, checkpoint: null, boss: null,

  // Joueur, caméra, vue
  p: null,
  cam: { x: 0, y: 0 },
  view: { w: 800, h: 448, s: 1 },

  // Temps et effets
  t: 0, timer: 0, winT: 0, shake: 0, banner: null,
  overAt: 0, // moment d'affichage du dernier écran (anti double appui)
  seen: new Set() // types de sbires déjà annoncés
};

export function setHero(i) {
  S.hero = i;
  S.H = HEROES[i];
}

// Munitions au début d'un niveau ou d'une vie (Luma : le double).
export function startAmmo() {
  return WPN[S.wpn].start * (S.H.ammo ? 2 : 1);
}
