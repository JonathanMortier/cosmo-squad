// Génération procédurale des niveaux et des arènes de boss.
import { T, ROWS, SOLID, WORLDS } from './config.js';
import { S } from './state.js';
import { rng } from './utils.js';

// Une case est-elle solide ? Les bords gauche et droit du niveau sont des murs.
export function solid(tx, ty) {
  if (tx < 0 || tx >= S.COLS) return true;
  if (ty < 0 || ty >= ROWS) return false;
  return SOLID.has(S.grid[ty][tx]);
}

export function buildLevel(n) {
  S.level = n;
  S.W = WORLDS[Math.floor((n - 1) / 5) % WORLDS.length];
  S.coins = []; S.enemies = []; S.parts = []; S.items = []; S.bullets = [];
  S.plasma = []; S.texts = []; S.boss = null; S.checkpoint = null; S.crates = [];

  const R = rng(n * 7919 + 13), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const isBoss = n % 5 === 0;
  const COLS = S.COLS = isBoss ? 46 : Math.min(260, 120 + n * 6);
  const grid = S.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(' '));

  const fill = (x0, x1, y0, y1, c) => {
    for (let y = y0; y <= y1; y++) for (let x = Math.max(0, x0); x <= Math.min(COLS - 1, x1); x++) grid[y][x] = c;
  };
  const ground = (a, b) => fill(a, b, 12, 13, '#');
  const plat = (x, y, k) => fill(x, x + k - 1, y, y, '=');
  const pillar = (x, h) => fill(x, x, 12 - h, 11, 'R');
  const coin = (x, y, k = 1) => { for (let i = 0; i < k; i++) S.coins.push({ x: (x + i) * T + 16, y: y * T + 16, t: R() * 6 }); };
  // Bloc à frapper : pièce (« ? ») ou, dès le niveau 2, parfois une caisse de munitions (« ! »)
  const q = (x, y) => grid[y][x] = n >= 2 && R() < .12 ? '!' : '?';

  // Difficulté : sbires plus rapides, et blindés (2 coups) à partir du niveau 3
  const spd = Math.min(135, 55 + n * 5), armor = n >= 3 ? Math.min(.55, (n - 2) * .06) : 0;
  const foe = x => S.enemies.push({ x: x * T + 3, y: 11 * T + 8, w: 26, h: 24, vx: 0, vy: 0, dir: -1, dead: 0, on: false, act: false,
    hp: R() < armor ? 2 : 1, spd: spd * (.85 + R() * .3) });

  if (isBoss) {
    ground(0, COLS - 1); plat(8, 8, 4); plat(34, 8, 4); plat(19, 5, 7); coin(19, 4, 7);
    S.crates = [[9, 8], [36, 8]];
    for (const [cx, cy] of S.crates) grid[cy][cx] = '!';
    const k = n / 5;
    S.boss = { x: 32 * T, y: 12 * T - 70, w: 72, h: 70, vx: 0, vy: 0, dir: -1, k, hp: 3 + 6 * k, max: 3 + 6 * k, inv: 0, flash: 0, on: false,
      spd: Math.min(210, 70 + 25 * k), fireI: Math.max(.7, 2.6 - .35 * k), fireT: 2.5, jumpI: Math.max(1.4, 3.6 - .3 * k), jumpT: 3,
      spawnT: 5, wake: 1.8, dead: 0 };
    S.rocket = { x: 40 * T, y: -200, ty: 12 * T - 150, w: 64, h: 150, vy: 0, go: false, show: false };
    return;
  }

  ground(0, 12); coin(6, 9, 3);
  let x = 13, cp = false;
  const maxFoes = Math.min(4, 1 + Math.floor(n / 3)), maxGap = Math.min(4, 2 + Math.floor(n / 4));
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
      x += len;
    } else if (s < .52) { // trou à sauter
      const g = ri(2, maxGap); coin(x, 9, g); x += g; ground(x, x + 3); x += 4;
    } else if (s < .66) { // grand trou avec plateforme au milieu
      const g = ri(5, 7), px = x + Math.floor(g / 2) - 1, py = ri(8, 9);
      plat(px, py, 2); coin(px, py - 1, 2);
      if (n > 4 && R() < .4) S.enemies.push({ x: px * T + 3, y: (py - 1) * T + 8, w: 26, h: 24, vx: 0, vy: 0, dir: -1, dead: 0, on: false, act: false, hp: 1, spd: spd * .6 });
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
  ground(x, COLS - 1); pillar(COLS - 16, 1); pillar(COLS - 15, 2); pillar(COLS - 14, 3); coin(COLS - 15, 7, 2);
  S.rocket = { x: (COLS - 9) * T, y: 12 * T - 150, ty: 12 * T - 150, w: 64, h: 150, vy: 0, go: false, show: true };
}
