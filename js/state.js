// État partagé de la partie. Tous les modules lisent et modifient cet objet unique.
import { HEROES, WORLDS, WPN, KEYS, ARTS, FEATURES, modeOf } from './config.js';
import { loadInt } from './utils.js';

// Un emplacement par joueur : héros, arme, munitions et corps (p).
// En solo il n'y en a qu'un ; en coop, deux.
export function mkSlot(hero, wpn) {
  return { hero, H: HEROES[hero], wpn, ammo: 0, p: null, out: false, wait: 0,
    owned: null, bag: null, // boutique (bêta) : armes achetées, munitions rangées de chaque arme
    lv: 1, xp: 0, up: 0, ups: {}, arts: [], found: [] }; // RPG : Lv, XP, Lv à fêter, améliorations, artefacts, artefacts rangés dans le sac
}

// Caractéristiques du héros d'un joueur : celles de son héros, plus ses améliorations et ses artefacts (bêta)
export function heroStats(q) {
  const base = HEROES[q.hero], u = q.ups || {}, H = Object.assign({}, base), tune = FEATURES.tune;
  // bêta (FEATURES.tune) : sauts moins hauts (environ 5 cases au lieu de 5½, Kiko et les bottes 6½ au lieu de 8),
  // juste assez pour monter sur les blocs puis sur les plateformes hautes
  if (tune) H.jump = H.jump >= 700 ? 680 : Math.max(575, H.jump - 45);
  for (const a of q.arts || []) {
    const fl = (ARTS.find(x => x.id === a) || {}).fl;
    if (fl === 'boots') H.jump = Math.max(H.jump, tune ? 680 : 760);
    else if (fl) H[fl] = H[fl] || 1;
  }
  H.run = Math.round(H.run * (1 + .08 * (u.speed || 0)));
  H.jump = Math.round(H.jump * (1 + (tune ? .03 : .06) * (u.jump || 0))); // bêta : +3 % par niveau au lieu de +6 %
  return H;
}
// Pouvoir déjà donné par le héros lui-même (son artefact ne servirait à rien)
export const innate = (hero, fl) => fl === 'boots' ? HEROES[hero].jump >= 700 : !!HEROES[hero][fl];
// Bonus de munitions des améliorations (×1,3 par niveau)
export const ammoMul = (q = S.pl) => 1 + .3 * ((q.ups && q.ups.ammo) || 0);
const slot1 = mkSlot(loadInt(KEYS.hero, 0, HEROES.length - 1, 0), loadInt(KEYS.weapon, 0, WPN.length - 1, 0));

export const S = {
  // Écran en cours : 'title', 'select' (héros), 'wselect' (arme), 'play', 'win', 'over'
  state: 'title',

  // Partie
  level: 1, score: 0, coinN: 0, coinAll: 0, lives: 3, // coinN : pièces en poche (dépensées à la boutique), coinAll : toutes celles ramassées
  // vies et score communs en coop

  // Joueurs. S.cur désigne le joueur « courant » : S.p, S.hero, S.H, S.wpn et S.ammo
  // renvoient vers son emplacement (voir use() dans input.js).
  coop: false, players: [slot1], cur: 0,
  mode: 'normal', // mode de difficulté : 'easy', 'normal', 'hard' ou 'xtrem' (bêta)
  net: null, // jeu sur 2 téléphones : 'host' (téléphone 1, fait tourner la partie), 'guest' (téléphone 2) ou null
  mods: [],  // cases du niveau modifiées en jeu (blocs frappés), envoyées au téléphone 2
  get pl() { return this.players[this.cur]; },
  get p() { return this.pl.p; },         set p(v) { this.pl.p = v; },
  get hero() { return this.pl.hero; },   set hero(v) { this.pl.hero = v; },
  get H() { return this.pl.H; },         set H(v) { this.pl.H = v; },
  get wpn() { return this.pl.wpn; },     set wpn(v) { this.pl.wpn = v; },
  get ammo() { return this.pl.ammo; },   set ammo(v) { this.pl.ammo = v; },

  // Niveau (rempli par buildLevel)
  W: WORLDS[0], COLS: 0, ROWS: 14, grid: null,
  secret: false, // niveau secret (bêta) : vertical, sans sbires, après chaque boss
  coins: [], enemies: [], items: [], bullets: [], plasma: [], lifts: [],
  springs: [], zones: [], crumbles: [], // décor (bêta) : ressorts, zones de basse gravité, plateformes friables qui tombent
  parts: [], texts: [], crates: [],
  rocket: null, checkpoint: null, boss: null,

  // Caméra, vue
  cam: { x: 0, y: 0 },
  view: { w: 800, h: 448, s: 1 },

  // Temps et effets
  t: 0, timer: 0, total: 0, winT: 0, // timer : chrono du niveau ; total : temps de la partie
  shake: 0, banner: null,
  overAt: 0, // moment d'affichage du dernier écran (anti double appui)
  seen: new Set() // types de sbires déjà annoncés
};

export function setHero(i) {
  S.hero = i;
  S.H = heroStats(S.pl);
}

// Munitions au début d'un niveau ou d'une vie (Luma : le double).
export function startAmmo() {
  return Math.max(1, Math.round(WPN[S.wpn].start * (S.H.ammo ? 2 : 1) * modeOf(S.mode).ammo * ammoMul())); // moins en Difficile
}

// Prépare les joueurs d'une nouvelle partie (le joueur 2 reprend ses derniers choix).
export function setTeam(coop) {
  const a = S.players[0];
  S.coop = coop; S.cur = 0;
  S.players = [Object.assign(mkSlot(a.hero, a.wpn), { p: a.p })]; // garde le héros affiché derrière les menus
  if (coop) S.players.push(mkSlot(loadInt(KEYS.hero2, 0, HEROES.length - 1, 1), loadInt(KEYS.weapon2, 0, WPN.length - 1, 0)));
}

// Joueurs présents dans le niveau (ni éliminés, ni en attente de retour)
export const alive = () => S.players.filter(q => !q.out && !q.wait && q.p && !q.p.hidden);

// Le joueur en jeu le plus proche d'un point (cible des ennemis)
export function nearest(x) {
  let best = S.p, d = Infinity;
  for (const q of alive()) { const dd = Math.abs(q.p.x - x); if (dd < d) { d = dd; best = q.p; } }
  return best;
}
