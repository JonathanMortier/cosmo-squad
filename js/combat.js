// Dégâts : joueur touché, sbires et boss blessés, explosions, bonus lâchés.
import { FOES, FEATURES, modeOf } from './config.js';
import { S, startAmmo, alive } from './state.js';
import { burst, say } from './physics.js';
import { snd, boom, music, JINGLES } from './audio.js';
import { newPlayer } from './player.js';
import { gameOver } from './ui/screens.js';
import { t } from './i18n.js';
import { gainXP, ups } from './rpg.js';

// Le joueur est touché (fall = tombé dans le vide : le bouclier ne protège pas).
export function hurt(fall) {
  const p = S.p, H = S.H;
  if ((p.inv > 0 || p.big > 0) && !fall) return; // invincible (après un coup, ou champi cosmique)
  if (!fall && H.shield && p.shield) {
    p.shield = false; p.shT = 8; p.inv = 1.2; S.shake = .2;
    burst(p.x + 10, p.y + 15, '#5cf2c8', 18, 200); snd(700, .25, 'square', 200, .07); say(p.x + 10, p.y - 10, t('shield'), '#5cf2c8');
    return;
  }
  for (const [cx, cy] of S.crates) { S.grid[cy][cx] = '!'; S.mods.push([cx, cy, '!']); } // les caisses du boss reviennent
  S.lives = Math.max(0, S.lives - 1); S.ammo = startAmmo();
  boom(false); snd(300, .4, 'sawtooth', 60, .1); burst(p.x + 10, p.y + 15, '#fff', 16, 200); S.shake = .3;
  S.plasma = [];
  if (S.coop) { // en coop : le joueur revient près de son coéquipier, ou attend une vie
    p.hidden = true;
    if (S.lives > 0) S.pl.wait = 1.2;
    else { S.pl.out = true; say(p.x + 10, p.y - 10, t('p') + (S.cur + 1) + ' ' + t('out'), '#ff6b8a'); }
    if (!alive().length && S.players.every(q => q.out)) gameOver();
    return;
  }
  if (S.lives <= 0) { p.hidden = true; gameOver(); return; }
  newPlayer(); S.p.inv = 2 + .75 * (ups(S.pl).guard || 0); // RPG : invincible plus longtemps
}

// Bonus aléatoire : 35 % de chance (70 % avec Octo) → arme, points ou vie.
function dropFrom(x, y) {
  const base = Math.max(.22, .35 - Math.max(0, S.level - 10) * .006); // plus rares au fil des niveaux
  if (Math.random() > (S.H.magnet ? base * 2 : base) * (1 + .25 * (ups().luck || 0))) return; // RPG : Chance
  const { gun, life } = dropOdds(S.level, S.mode);
  const r = Math.random(), type = r < gun ? 'gun' : r < 1 - life ? 'pts' : 'life';
  S.items.push({ x: x - 10, y: y - 14, w: 20, h: 20, vx: (Math.random() - .5) * 80, vy: -340, t: 0, type, on: false });
}

// Part de chaque bonus quand un sbire en lâche un. Armes plus rares en Difficile.
// Bêta : vies et armes de plus en plus rares au fil des niveaux ; ce qu'elles perdent devient des points.
//   vie : 22 % au niveau 1 → 15 % au 10 → 8 % au 20 → 5,5 % au minimum (dès le 23)
//   arme : 45 % au niveau 1 → 33 % au 10 → 19 % au 20 → 13,5 % au minimum (dès le 25), × le mode
export function dropOdds(n, mode = 'normal') {
  const g = FEATURES.drops ? Math.max(.3, 1 - (n - 1) * .03) : 1, l = FEATURES.drops ? Math.max(.25, 1 - (n - 1) * .035) : 1;
  return { gun: .45 * modeOf(mode).guns * g, life: .22 * l * (modeOf(mode).life || 1) };
}

function killFoe(e) {
  const f = FOES[e.kind] || FOES.walk;
  e.dead = .5; S.score += f.pts;
  say(e.x + 13, e.y, '+' + f.pts); snd(520, .15, 'square', 140, .08); burst(e.x + 13, e.y + 12, f.col, 12, 150);
  dropFrom(e.x + 13, e.y);
  gainXP(Math.round(f.pts / 20) + (e.tough || e.armd ? 5 : 0)); // RPG : XP pour le joueur qui l'a battu
}

// Un coup sur un sbire (les blindés en encaissent deux).
export function damageFoe(e) {
  if (e.hp > 1) { e.hp--; e.armd = true; burst(e.x + 13, e.y + 4, '#c8d0e0', 10, 140); snd(800, .08, 'square', 500, .06); S.score += 50; }
  else killFoe(e);
}

// Explosion de bombe : touche tout dans un rayon, et détruit les tirs du boss.
export function explode(x, y) {
  boom(false); S.shake = Math.max(S.shake, .25); burst(x, y, '#ff7a1a', 18, 220); burst(x, y, '#ffd34d', 10, 140);
  for (const e of S.enemies) if (!e.dead && Math.hypot(e.x + 13 - x, e.y + 12 - y) < 80) { e.hp = 1; damageFoe(e); }
  const b = S.boss;
  if (b && !b.dead && Math.hypot(b.x + 36 - x, b.y + 40 - y) < 95) hitBoss(3);
  for (const pl of S.plasma) if (Math.hypot(pl.x - x, pl.y - y) < 80) pl.life = 0;
}

export function hitBoss(d) {
  const b = S.boss;
  if (b.alpha < .5) return; // Glorb spectre presque invisible : intouchable
  b.hp -= d + (ups().power || 0); b.flash = .15; S.shake = .15; // RPG : coups plus forts
  snd(180, .15, 'square', 90, .1); burst(b.x + 36, b.y + 20, '#ff9de0', 8, 160);
  if (b.hp <= 0) { // boss vaincu : la fusée descend
    b.dead = 1.2; S.score += 5000 * b.k; say(b.x + 36, b.y, '+' + 5000 * b.k, '#ffd34d'); S.shake = .8;
    snd(120, 1.2, 'sawtooth', 40, .12);
    for (let i = 0; i < 5; i++) burst(b.x + Math.random() * 72, b.y + Math.random() * 70, ['#ff7a1a', '#ffd34d', '#b07cff'][i % 3], 16, 260);
    S.items.push({ x: b.x + 26, y: b.y, w: 20, h: 20, vx: 0, vy: -400, t: 0, type: 'life', on: false });
    for (const e of S.enemies) if (!e.dead) { e.dead = .5; burst(e.x + 13, e.y + 12, '#b07cff', 8, 120); }
    S.plasma = []; S.rocket.show = true; music(null); JINGLES.boss();
    for (const q of S.players) gainXP(40 + 20 * b.k, q); // RPG : toute l'équipe gagne de l'XP
  }
}
