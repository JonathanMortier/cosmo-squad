// Génération procédurale des niveaux et des arènes de boss.
import { T, ROWS, SOLID, WORLDS, FOES, FEATURES, MODES } from './config.js';
import { S } from './state.js';
import { rng } from './utils.js';

// Une case est-elle solide ? Les bords gauche et droit du niveau sont des murs.
export function solid(tx, ty) {
  if (tx < 0 || tx >= S.COLS) return true;
  if (ty < 0 || ty >= S.ROWS) return false;
  return SOLID.has(S.grid[ty][tx]);
}

export function buildLevel(n) {
  S.level = n;
  S.W = WORLDS[Math.floor((n - 1) / 5) % WORLDS.length];
  S.coins = []; S.enemies = []; S.parts = []; S.items = []; S.bullets = [];
  S.plasma = []; S.texts = []; S.boss = null; S.checkpoint = null; S.crates = []; S.lifts = [];
  S.springs = []; S.zones = []; S.crumbles = [];
  S.ROWS = ROWS;
  if (S.secret) return buildSecret(n);

  const R = rng(n * 7919 + 13), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  // mode de difficulté ; ses tirages (nombre de sbires) ont leur propre suite, pour que le décor ne change pas
  const M = MODES[S.mode] || MODES.normal, RM = rng(n * 131 + 7);
  // Facile : certains sbires ne sont pas placés ; Difficile : certains ont un compagnon à côté
  const keep = () => M.count >= 1 || RM() < M.count, extra = () => M.count > 1 && RM() < M.count - 1;
  const isBoss = n % 5 === 0;
  // longueur (cases) : 120 + 6 par niveau, plafonnée à 260 (niveau 23).
  // bêta (FEATURES.longer) : à partir du niveau 11, +9 par niveau, jusqu'à 480 (niveau 43) ; niveaux 1 à 10 inchangés
  const COLS = S.COLS = isBoss ? 46 : FEATURES.longer ? Math.min(480, 120 + n * 6 + Math.max(0, n - 10) * 3) : Math.min(260, 120 + n * 6);
  const grid = S.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(' '));

  const fill = (x0, x1, y0, y1, c) => {
    for (let y = y0; y <= y1; y++) for (let x = Math.max(0, x0); x <= Math.min(COLS - 1, x1); x++) grid[y][x] = c;
  };
  const ground = (a, b) => fill(a, b, 12, 13, '#');
  const plat = (x, y, k) => fill(x, x + k - 1, y, y, '=');
  const pillar = (x, h) => fill(x, x, 12 - h, 11, 'R');
  const coin = (x, y, k = 1) => { for (let i = 0; i < k; i++) S.coins.push({ x: (x + i) * T + 16, y: y * T + 16, t: R() * 6 }); };
  // Bloc à frapper : pièce (« ? ») ou, dès le niveau 2, parfois une caisse de munitions (« ! »)
  // (les caisses se font plus rares avec les niveaux)
  const pCrate = Math.max(.06, .12 - Math.max(0, n - 10) * .003);
  const q = (x, y) => grid[y][x] = n >= 2 && R() < pCrate * M.guns ? '!' : '?'; // moins de caisses en Difficile

  // ---------- Difficulté progressive (voir aussi difficulty() plus bas) ----------
  // sbires plus rapides, plus souvent blindés (2 coups), plus de ressorts, de cracheurs et de chasseurs
  const spd = Math.min(175, 55 + n * 5) * M.spd, armor = n >= 3 ? Math.min(.9, Math.min(.7, (n - 2) * .05) * M.armor) : 0;
  const pBounce = n >= 3 ? Math.min(.3, .1 + (n - 3) * .02) : 0;
  const pSpit = n >= 4 ? Math.min(.3, .08 + (n - 4) * .02) : 0;
  const pHunt = n >= 8 ? Math.min(.5, .12 + (n - 8) * .025) : 0; // Glorb chasseur : fonce vers le joueur
  const foe = x => { const k = keep(); foe1(x, R, k); if (extra()) foe1(x + 2, RM, true); };
  const foe1 = (x, R, put) => { // R : suite de tirages à utiliser ; put : placer le sbire (sinon tirages seulement)
    const e = { kind: 'walk', x: x * T + 3, y: 11 * T + 8, w: 26, h: 24, vx: 0, vy: 0, dir: -1, dead: 0, on: false, act: false,
      hp: R() < armor ? 2 : 1, spd: spd * (.85 + R() * .3) };
    if (pHunt && R() < pHunt) e.hunt = true;
    if (n >= 3) {
      const r = R();
      if (r < pBounce) Object.assign(e, { kind: 'bounce', hp: 1, y: 11 * T + 2, h: 30, squash: 0 });
      else if (r < pBounce + pSpit) Object.assign(e, { kind: 'spit', hp: 1, fireT: 1.5 + R() * 1.5, charge: 0 });
    }
    if (put) S.enemies.push(e);
  };
  // En l'air : Glorb ailé qui patrouille en ondulant
  const pFly = Math.min(.6, .2 + n * .04);
  const flyer = (x, y) => { const k = keep(); flyer1(x, y, R, k); if (extra()) flyer1(x + 3, y, RM, true); };
  const flyer1 = (x, y, R, put) => {
    const e = { kind: 'fly', x: x * T + 3, y: y * T + 4, x0: x * T + 3, y0: y * T + 4, w: 26, h: 24, vx: 0, vy: 0,
      dir: -1, dead: 0, on: false, act: false, hp: 1, spd: spd * .7, ph: R() * 6, amp: 22 + R() * (18 + Math.min(24, n)) };
    if (put) S.enemies.push(e);
  };

  if (isBoss) {
    ground(0, COLS - 1); plat(8, 8, 4); plat(34, 8, 4); plat(19, 5, 7); coin(19, 4, 7);
    S.crates = [[9, 8], [36, 8]];
    for (const [cx, cy] of S.crates) grid[cy][cx] = '!';
    const k = n / 5;
    S.boss = { x: 32 * T, y: 12 * T - 70, w: 72, h: 70, vx: 0, vy: 0, dir: -1, k, hp: 3 + 6 * k, max: 3 + 6 * k, inv: 0, flash: 0, on: false,
      spd: Math.min(210, 70 + 25 * k), fireI: Math.max(.7, 2.6 - .35 * k), fireT: 2.5, jumpI: Math.max(1.4, 3.6 - .3 * k), jumpT: 3,
      spawnT: 5, wake: 1.8, dead: 0 };
    S.boss.hp = S.boss.max = Math.round(S.boss.max * M.boss * (FEATURES.bossHp ? 2 : 1)); S.boss.spd *= M.spd; // bêta : 2 fois plus de points de vie
    // un boss différent par monde (bêta) ; l'Empereur (5e monde) commence par la charge
    Object.assign(S.boss, { type: FEATURES.bosses ? S.W.i : 0, sub: 0, subT: 6, st: null, stT: 0, alpha: 1 });
    S.rocket = { x: 40 * T, y: -200, ty: 12 * T - 150, w: 64, h: 150, vy: 0, go: false, show: false };
    return;
  }

  ground(0, 12); coin(6, 9, 3);
  let x = 13, cp = false;
  const holes = []; // trous à sauter
  const pits = []; // grands trous avec plateforme au milieu (certaines deviennent mobiles, voir plus bas)
  const maxFoes = Math.min(6, 1 + Math.floor(n / 3)), maxGap = Math.min(5, 2 + Math.floor(n / 4));
  while (x < COLS - 24) {
    // Point de sauvegarde au milieu du niveau
    if (!cp && x > COLS / 2) { ground(x, x + 5); S.checkpoint = { x: (x + 2) * T, hit: false }; x += 6; cp = true; continue; }
    const s = R();
    if (s < .32) { // sol plat avec sbires, pièces et blocs
      const len = ri(8, 13); ground(x, x + len - 1);
      const k = ri(Math.max(0, maxFoes - 2), maxFoes);
      for (let i = 0; i < k; i++) foe(x + 2 + ri(0, len - 4));
      if (R() < .5) coin(x + 2, ri(8, 10), ri(3, 5));
      if (R() < .55) { const bx = x + ri(2, len - 6); q(bx, 8); plat(bx + 1, 8, 1); if (R() < .6) q(bx + 2, 8); }
      if (n >= 5 && R() < pFly * .5) flyer(x + Math.floor(len / 2), 6);
      x += len;
    } else if (s < .52) { // trou à sauter
      const g = ri(2, maxGap); coin(x, 9, g); holes.push({ x, g });
      if (n >= 2 && R() < pFly) flyer(x + Math.floor(g / 2), 7);
      x += g; ground(x, x + 3); x += 4;
    } else if (s < .66) { // grand trou avec plateforme au milieu
      const g = ri(5, 7), px = x + Math.floor(g / 2) - 1, py = ri(8, 9);
      plat(px, py, 2); coin(px, py - 1, 2); pits.push({ x, g, px, py });
      if (n >= 6 && R() < pFly * .6) flyer(px, 4);
      if (n > 4 && R() < .4) S.enemies.push({ kind: 'walk', x: px * T + 3, y: (py - 1) * T + 8, w: 26, h: 24, vx: 0, vy: 0, dir: -1, dead: 0, on: false, act: false, hp: 1, spd: spd * .6 });
      x += g; ground(x, x + 3); x += 4;
    } else if (s < .8) { // escalier de roches
      ground(x, x + 9); pillar(x + 3, 1); pillar(x + 4, 2); pillar(x + 5, 3); coin(x + 4, 7, 2);
      if (n > 2) foe(x + 8);
      x += 10;
    } else { // rangée de blocs et plateforme haute
      const len = 12; ground(x, x + len - 1);
      q(x + 3, 8); plat(x + 4, 8, 1); q(x + 5, 8); plat(x + 6, 8, 1); q(x + 7, 8);
      plat(x + 4, 4, 4); coin(x + 4, 3, 4); foe(x + 10);
      if (n > 5) foe(x + 1);
      x += len;
    }
  }
  if (!cp) S.checkpoint = { x: (x + 2) * T, hit: false };

  // Au moins un sbire de chaque type débloqué à ce niveau
  const walkers = () => S.enemies.filter(e => e.kind === 'walk' && e.y === 11 * T + 8 && e.x > 20 * T);
  if (n >= FOES.fly.from && !S.enemies.some(e => e.kind === 'fly')) {
    const w = walkers(); if (w.length) flyer(Math.floor(w[Math.floor(R() * w.length)].x / T), 7);
  }
  for (const k of ['bounce', 'spit']) {
    if (n < FOES[k].from || S.enemies.some(e => e.kind === k)) continue;
    const w = walkers(); if (!w.length) continue;
    const e = w[Math.floor(R() * w.length)];
    if (k === 'bounce') Object.assign(e, { kind: 'bounce', hp: 1, y: 11 * T + 2, h: 30, squash: 0 });
    else Object.assign(e, { kind: 'spit', hp: 1, fireT: 1.5 + R() * 1.5, charge: 0 });
  }
  ground(x, COLS - 1); pillar(COLS - 16, 1); pillar(COLS - 15, 2); pillar(COLS - 14, 3); coin(COLS - 15, 7, 2);
  S.rocket = { x: (COLS - 9) * T, y: 12 * T - 150, ty: 12 * T - 150, w: 64, h: 150, vy: 0, go: false, show: true };

  // Plateformes mobiles (bêta) : à partir du niveau 3, de plus en plus de grands trous ont une plateforme
  // qui bouge à la place de la plateforme fixe : de gauche à droite, puis aussi de haut en bas (niveau 5),
  // et de plus en plus vite. Tirages à part, pour ne pas changer le reste du niveau.
  if (FEATURES.lifts && n >= 3) {
    const RL = rng(n * 977 + 5), pMove = Math.min(.9, .3 + (n - 3) * .08), f = Math.min(1.9, .9 + n * .04);
    for (const pt of pits) {
      if (RL() >= pMove) continue;
      grid[pt.py][pt.px] = grid[pt.py][pt.px + 1] = ' ';
      S.enemies = S.enemies.filter(e => !(e.y < 11 * T && e.kind === 'walk' && e.x >= pt.px * T - 4 && e.x <= (pt.px + 2) * T));
      const w = 3 * T, vert = n >= 5 && RL() < .5, cx = (pt.x + pt.g / 2) * T, ph = RL() * 6.28;
      if (vert) { // monte et descend au milieu du trou ; des pièces attendent en haut
        const top = (pt.py - 3) * T, bot = 11 * T;
        S.lifts.push({ x0: cx - w / 2, y0: (top + bot) / 2, ax: 0, ay: (bot - top) / 2, w, h: 12, f: f * .8, ph });
        coin(Math.floor(cx / T) - 1, pt.py - 4, 3);
      } else { // va d'un bord du trou à l'autre
        S.lifts.push({ x0: cx - w / 2, y0: pt.py * T, ax: Math.max(T, (pt.g * T - w) / 2 + T * .5), ay: 0, w, h: 12, f, ph });
      }
    }
    // au moins une plateforme mobile par niveau : à défaut, une petite au-dessus d'un trou à sauter
    if (!S.lifts.length) {
      const h = holes.filter(h => h.g >= 3).sort((a, b) => b.g - a.g)[0] || holes[0];
      if (h) { const w = 2 * T; S.lifts.push({ x0: (h.x + h.g / 2) * T - w / 2, y0: 10 * T, ax: Math.max(T * .75, (h.g * T - w) / 2 + T * .5), ay: 0, w, h: 12, f: f * .8, ph: RL() * 6.28 }); }
    }
    for (const l of S.lifts) { l.x = l.x0 + l.ax * Math.sin(l.ph); l.y = l.y0 + l.ay * Math.sin(l.ph); l.dx = l.dy = 0; }
  }

  // Nouveaux éléments de décor (bêta), avec leurs propres tirages pour ne pas changer le reste du niveau :
  // ressorts (niveau 2), pics (niveau 4), plateformes friables (niveau 6), basse gravité (niveau 8).
  if (FEATURES.decor && n >= 2) {
    const RD = rng(n * 313 + 11), rd = (a, b) => a + Math.floor(RD() * (b - a + 1));
    const empty = (x0, x1, y0, y1) => { for (let y = y0; y <= y1; y++) for (let xx = x0; xx <= x1; xx++) if (grid[y][xx] !== ' ') return false; return true; };
    const floor = (x0, x1) => { for (let xx = x0; xx <= x1; xx++) if (grid[12][xx] !== '#') return false; return true; };
    const coinAt = (cx, cy, k) => { for (let i = 0; i < k; i++) S.coins.push({ x: (cx + i) * T + 16, y: cy * T + 16, t: RD() * 6 }); };
    const order = a => a.map(v => [RD(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
    const taken = []; // cases déjà décorées (on garde de l'espace entre deux éléments)
    const cpx = S.checkpoint ? Math.floor(S.checkpoint.x / T) : -99;
    // places libres sur le sol pour un élément de w cases, avec le ciel libre jusqu'à la ligne top
    const spots = (w, top) => {
      const r = [];
      for (let xx = 16; xx < COLS - 26; xx++)
        if (floor(xx - 2, xx + w + 1) && empty(xx - 1, xx + w, top, 11) && Math.abs(xx - cpx) > 4 && taken.every(t => Math.abs(t - xx) > 5)) r.push(xx);
      return order(r);
    };
    // Ressorts : on rebondit très haut, des pièces attendent en l'air
    let k = Math.min(3, 1 + Math.floor(n / 6));
    for (const sx of spots(1, 0)) {
      if (!k) break;
      if (taken.some(t => Math.abs(t - sx) <= 5)) continue;
      S.springs.push({ x: sx * T + 1, y: 12 * T - 20, w: 30, h: 20, sq: 0 });
      coinAt(sx - 1, 1, 3); taken.push(sx); k--;
    }
    // Pics : 1 à 3 cases sur le sol, jamais sous un bloc
    if (n >= 4) {
      k = Math.min(5, 1 + Math.floor((n - 4) / 3));
      for (let tries = 0; k && tries < 12; tries++) {
        const w = rd(1, Math.min(3, 1 + Math.floor((n - 2) / 4))), sx = spots(w, 7)[0];
        if (sx == null) continue;
        for (let i = 0; i < w; i++) grid[11][sx + i] = '^';
        taken.push(sx); k--;
      }
    }
    // Plateformes friables : la plateforme des grands trous, ou un pont au-dessus d'un trou à sauter
    const bridged = new Set();
    if (n >= 6) {
      const p = Math.min(.6, .3 + (n - 6) * .03);
      for (const pt of pits) if (grid[pt.py][pt.px] === '=' && RD() < p) grid[pt.py][pt.px] = grid[pt.py][pt.px + 1] = 'C';
      for (const h of holes) if (h.g >= 3 && RD() < p * .6) { for (let i = 0; i < h.g; i++) grid[12][h.x + i] = 'C'; bridged.add(h); }
    }
    // Basse gravité : au-dessus de certains trous, on flotte (des pièces attendent plus haut)
    if (n >= 8) {
      const gaps = order([...holes.filter(h => h.g >= 3 && !bridged.has(h)), ...pits]);
      k = Math.min(3, 1 + Math.floor((n - 8) / 5));
      for (const h of gaps) {
        if (!k) break;
        if (S.zones.length && RD() < .4) continue;
        S.zones.push({ x0: (h.x - 2) * T, x1: (h.x + h.g + 2) * T });
        coinAt(h.x + Math.floor(h.g / 2) - 1, 3, 3); k--;
      }
    }
  }

  // Difficile : sbires « coriaces » (couleur rouge) : blindés à 3 points de vie, sbires spéciaux
  // (ailés, ressorts, cracheurs) : la moitié à 2 ; sbires simples : un quart à 2
  // Xtrem (hp 2) : deux fois plus de coriaces (sbires spéciaux : tous à 2 ; simples : la moitié)
  if (M.hp) for (const e of S.enemies) {
    const hp = e.hp > 1 ? 3 : RM() < Math.min(1, (e.kind !== 'walk' ? .5 : .25) * M.hp) ? 2 : 1;
    if (hp > e.hp) { e.hp = hp; e.tough = true; }
  }

  // Champi cosmique : un bloc « ? » du niveau le cache (en bêta). Tirage à part, pour ne pas changer les niveaux.
  if (FEATURES.mush) {
    const qs = [];
    for (let y = 0; y < S.ROWS; y++) for (let xx = 20; xx < COLS - 20; xx++) if (grid[y][xx] === '?') qs.push([xx, y]);
    if (qs.length) { const [mx, my] = qs[(n * 7919 + 13) % qs.length]; grid[my][mx] = 'M'; }
  }

  // bêta (FEATURES.tune) : pas de pièces à la hauteur des blocs et des caisses (3 cases autour)
  if (FEATURES.tune) S.coins = S.coins.filter(c => {
    const cx = Math.floor(c.x / T), cy = Math.floor(c.y / T);
    for (let xx = cx - 3; xx <= cx + 3; xx++) if ('?!MB'.includes((grid[cy] || [])[xx] || ' ')) return false;
    return true;
  });
}

// Niveau de difficulté affiché (1 à 5 étoiles) : une étoile de plus à chaque monde.
export const difficulty = n => Math.min(5, 1 + Math.floor((n - 1) / 5));

// ---------- Niveau secret (bêta, FEATURES.secret) ----------
// Après chaque boss : un puits vertical à grimper de plateforme en plateforme, sans aucun sbire,
// rempli de pièces. La fusée attend tout en haut. Toujours le même pour un boss donné.
// Plus difficile à chaque boss (k = 1, 2, 3…) : puits plus haut, plateformes plus étroites (jamais moins de 3 cases),
// puis friables (k ≥ 2) et mobiles (k ≥ 3).
function buildSecret(n) {
  const R = rng(n * 4421 + 99), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), k = Math.max(1, n / 5);
  const ROWS2 = S.ROWS = Math.min(150, 70 + 15 * k), W = 22;         // hauteur (cases) ; largeur du puits
  const wMin = 3, wMax = Math.max(wMin, 5 - Math.floor((k - 1) / 2)); // largeur des plateformes (5 cases, puis 3 au plus)
  const pCrumble = k >= 2 ? Math.min(.5, (k - 1) * .12) : 0, pLift = k >= 3 ? Math.min(.4, (k - 2) * .1) : 0;
  const COLS = S.COLS = Math.max(W + 6, Math.ceil(S.view.w / T) + 2), L = Math.floor((COLS - W) / 2), Rt = L + W - 1;
  const grid = S.grid = Array.from({ length: ROWS2 }, () => Array(COLS).fill(' '));
  const fill = (x0, x1, y0, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = Math.max(0, x0); x <= Math.min(COLS - 1, x1); x++) grid[y][x] = c; };
  const coin = (x, y) => S.coins.push({ x: x * T + 16, y: y * T + 16, t: R() * 6 });
  fill(0, L - 1, 0, ROWS2 - 1, 'R'); fill(Rt + 1, COLS - 1, 0, ROWS2 - 1, 'R'); // murs
  fill(L, Rt, ROWS2 - 2, ROWS2 - 1, '#');                                      // sol
  for (let i = 0; i < 6; i++) coin(L + 3 + i * 3, ROWS2 - 4);                  // pièces de départ
  // plateformes en zigzag, 3 cases plus haut à chaque fois (tous les héros y arrivent d'un saut)
  const TOP = 8; // la fusée attend vers le haut (et de la place au-dessus pour le ciel)
  let x = L + 1, pw = 2, y = ROWS2 - 5, dir = 1;
  while (y > TOP + 3) {
    const w = ri(wMin, wMax);
    // jamais au-dessus de la précédente (on s'y cognerait la tête) : 1 ou 2 cases de vide entre les deux (Bolt, le moins agile, y arrive sans élan)
    const at = d => d > 0 ? x + pw + ri(1, 2) : x - ri(1, 2) - w;
    let nx = at(dir);
    if (nx < L + 1 || nx + w > Rt) { dir = -dir; nx = at(dir); }
    if (nx < L + 1 || nx + w > Rt) nx = dir > 0 ? Rt - w : L + 1; // (puits trop étroit : contre le mur)
    const r = y < ROWS2 - 5 ? R() : 1; // (la première, depuis le sol, reste simple)
    if (r < pLift) { // plateforme mobile, qui va et vient de 1 ou 2 cases de chaque côté
      const ax = ri(1, 2) * T * .9;
      const x0 = Math.max(L * T + ax, Math.min((Rt + 1 - w) * T - ax, nx * T));
      S.lifts.push({ x0, y0: y * T, ax, ay: 0, w: w * T, h: 12, f: .9 + R() * .5, ph: R() * 6.28 });
    } else fill(nx, nx + w - 1, y, y, r < pLift + pCrumble ? 'C' : '='); // friable : tombe peu après qu'on s'y pose
    for (let i = 0; i < w; i++) coin(nx + i, y - 1);                           // pièces sur la plateforme
    if (R() < .5) { const cx = Math.round((x + nx + w / 2) / 2); coin(cx, y - 2); coin(cx, y - 3); } // pièces sur le trajet
    // de temps en temps, une petite plateforme bonus de l'autre côté, couverte de pièces
    if (R() < .3) { const bx = dir > 0 ? L + 1 : Rt - 3; if (Math.abs(bx - nx) > 5 && (bx + 3 < x - 1 || bx > x + pw)) { fill(bx, bx + 2, y - 1, y - 1, '='); for (let i = 0; i < 3; i++) { coin(bx + i, y - 2); coin(bx + i, y - 3); } } }
    x = nx; pw = w; y -= 3; if (R() < .25) dir = -dir;
  }
  // grande plateforme d'arrivée avec la fusée, 3 cases au-dessus de la dernière, sur le côté le plus large
  // (jamais juste au-dessus : on se cognerait la tête), et une rangée de pièces
  const top = y, right = Rt - (x + pw + 2), left = (x - 3) - (L + 1);
  const a = right >= left ? x + pw + 2 : L + 1, b = right >= left ? Rt : x - 3;
  fill(a, b, top, top, '=');
  for (let i = a; i <= b; i++) coin(i, top - 1);
  S.rocket = { x: (Math.floor((a + b) / 2) - 1) * T, y: top * T - 150, ty: top * T - 150, w: 64, h: 150, vy: 0, go: false, show: true };
  S.secretCoins = S.coins.length;                                               // pour les étoiles de fin
  S.secretStart = { x: (L + 3) * T, y: (ROWS2 - 2) * T - 30 };
}
