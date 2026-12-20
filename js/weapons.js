// Tirs du joueur : blaster, triple, laser, bombes, et épée d'Orion.
import { T, G, WPN } from './config.js';
import { S } from './state.js';
import { hit } from './utils.js';
import { solid } from './level.js';
import { burst } from './physics.js';
import { snd } from './audio.js';
import { damageFoe, hitBoss, explode } from './combat.js';

export function fire() {
  const p = S.p, n0 = S.bullets.length;
  shoot(p);
  for (let i = n0; i < S.bullets.length; i++) S.bullets[i].o = S.cur; // tireur (XP du RPG)
}

function shoot(p) {
  if (p.big > 0) { // champi cosmique : boules de feu à volonté (les munitions ne bougent pas)
    p.cd = .2;
    S.bullets.push({ k: 4, x: p.x + 10 + p.face * 16, y: p.y + 12, vx: p.face * 430, vy: 60, life: 2.4, n: 0 });
    snd(520, .1, 'sawtooth', 260, .05);
    return;
  }
  if (S.ammo > 0) {
    S.ammo--;
    const bx = p.x + 10 + p.face * 14, by = p.y + 15, f = p.face, b = S.bullets;
    switch (S.wpn) {
      case 0: // blaster
        p.cd = .22; b.push({ k: 0, x: bx, y: by, vx: f * 560, vy: 0, life: .9 }); snd(1400, .08, 'square', 500, .05); break;
      case 1: // triple : 3 balles en éventail
        p.cd = .34; for (const vy of [-150, 0, 150]) b.push({ k: 1, x: bx, y: by, vx: f * 500, vy, life: .7 }); snd(1000, .12, 'square', 400, .06); break;
      case 2: // laser : traverse tout
        p.cd = .45; b.push({ k: 2, x: bx, y: by, vx: f * 950, vy: 0, life: .8, hits: new Set() }); snd(2200, .25, 'sawtooth', 300, .05); break;
      default: // bombe lancée en cloche
        p.cd = .5; b.push({ k: 3, x: bx, y: by - 4, vx: f * 300 + p.vx * .4, vy: -380, life: 2.2 }); snd(300, .15, 'triangle', 600, .08);
    }
  } else if (S.H.sword) { // plus de munitions : coup d'épée
    p.cd = .35; p.slash = .2; p.sid++; snd(900, .12, 'sawtooth', 300, .06);
  }
}

// Coup d'épée en cours : touche sbires, boss et tirs du boss devant Orion.
export function updateSlash() {
  const p = S.p;
  if (p.slash <= 0) return;
  const sb = { x: p.face > 0 ? p.x + p.w - 4 : p.x - 32, y: p.y - 6, w: 36, h: 40 };
  for (const e of S.enemies) if (!e.dead && e.sid !== p.sid && hit(sb, e)) { e.sid = p.sid; damageFoe(e); }
  const boss = S.boss;
  if (boss && !boss.dead && boss.sid !== p.sid && hit(sb, boss)) { boss.sid = p.sid; hitBoss(1); }
  for (const b of S.plasma) if (b.x > sb.x && b.x < sb.x + sb.w && b.y > sb.y && b.y < sb.y + sb.h) { b.life = 0; burst(b.x, b.y, '#e8f6ff', 6, 100); }
}

export function updateBullets(dt) {
  for (const bl of S.bullets) {
    S.by = bl.o; // les sbires touchés par cette balle comptent pour son tireur
    if (bl.k === 3) bl.vy += G * .8 * dt; // les bombes tombent
    if (bl.k === 4) bl.vy += G * .9 * dt; // boules de feu : tombent et rebondissent
    const py = bl.y;
    bl.x += bl.vx * dt; bl.y += bl.vy * dt; bl.life -= dt;
    const box = bl.k === 4 ? { x: bl.x - 8, y: bl.y - 8, w: 16, h: 16 } : { x: bl.x - 6, y: bl.y - 4, w: 12, h: 8 };
    const col = bl.k === 4 ? '#ff7a1a' : WPN[bl.k].col;
    if (solid(Math.floor(bl.x / T), Math.floor(bl.y / T))) {
      // boule de feu qui retombe sur le sol : elle rebondit (4 fois au plus)
      if (bl.k === 4 && bl.vy > 0 && !solid(Math.floor(bl.x / T), Math.floor(py / T)) && bl.n < 4) {
        bl.y = Math.floor(bl.y / T) * T - 1; bl.vy = -320; bl.n++; continue;
      }
      if (bl.k === 3) explode(bl.x, bl.y); else burst(bl.x, bl.y, col, 4, 80);
      bl.life = 0; continue;
    }
    if (bl.k === 2) { // laser : 2 dégâts, une fois par cible, et 2 cibles au plus
      for (const e of S.enemies) if (bl.hits.size < 2 && !e.dead && !bl.hits.has(e) && hit(box, e)) { bl.hits.add(e); damageFoe(e); if (!e.dead) damageFoe(e); }
      if (bl.hits.size < 2 && S.boss && !S.boss.dead && !bl.hits.has(S.boss) && hit(box, S.boss)) { bl.hits.add(S.boss); hitBoss(2); }
      if (bl.hits.size >= 2) { bl.life = 0; burst(bl.x, bl.y, col, 6, 120); }
      continue;
    }
    let touched = false;
    for (const e of S.enemies) if (!e.dead && hit(box, e)) { touched = true; if (bl.k !== 3) damageFoe(e); break; }
    if (!touched && S.boss && !S.boss.dead && hit(box, S.boss)) { touched = true; if (bl.k !== 3) hitBoss(1); }
    if (touched) { bl.life = 0; if (bl.k === 3) explode(bl.x, bl.y); }
    else if (bl.k === 3 && bl.life <= 0) explode(bl.x, bl.y);
  }
  S.by = null;
  S.bullets = S.bullets.filter(b => b.life > 0);
}
