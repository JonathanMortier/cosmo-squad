// Les sbires Glorb, le boss Méga-Glorb et ses tirs de plasma.
import { T, ROWS, G } from './config.js';
import { S } from './state.js';
import { hit } from './utils.js';
import { solid } from './level.js';
import { keys } from './input.js';
import { move, burst } from './physics.js';
import { snd } from './audio.js';
import { hurt, damageFoe, hitBoss } from './combat.js';

// Renvoie false si la partie a quitté l'état « play » (joueur mort).
export function updateEnemies(dt) {
  for (const e of S.enemies) {
    if (e.dead) { e.dead -= dt; continue; }
    // un sbire ne s'active qu'en arrivant à l'écran
    if (!e.act && e.x - S.cam.x < S.view.w + 60) e.act = true;
    if (!e.act) continue;
    e.vx = e.dir * e.spd; e.vy += G * dt;
    const r = move(e, dt);
    if (r.wall) e.dir *= -1;
    else if (e.on) { // demi-tour au bord du vide
      const ax = Math.floor((e.dir > 0 ? e.x + e.w + 2 : e.x - 2) / T), ay = Math.floor((e.y + e.h + 4) / T);
      if (!solid(ax, ay)) e.dir *= -1;
    }
    if (e.y > ROWS * T + 50) { e.dead = -1; continue; }
    const p = S.p;
    if (hit(p, e)) {
      if (p.dash > 0) { damageFoe(e); if (e.dead) continue; e.dir = p.face; continue; }
      // écrasé par le dessus : rebond (plus haut si Saut est tenu)
      if (p.vy > 0 && p.y + p.h - e.y < 16) { p.vy = keys.jump ? -560 : -380; damageFoe(e); }
      else hurt();
      if (S.state !== 'play') return false;
    }
  }
  S.enemies = S.enemies.filter(e => e.dead >= 0);
  return true;
}

export function updateBoss(dt) {
  const b = S.boss, p = S.p;
  if (b.dead) { b.dead -= dt; if (b.dead <= 0) S.boss = null; return; }
  b.inv -= dt; b.flash -= dt;
  if (b.wake > 0) { b.wake -= dt; b.vy += G * dt; move(b, dt); return; } // réveil
  const angry = b.hp < b.max / 2; // plus rapide et tire plus souvent sous la moitié de sa vie
  b.vx = b.dir * b.spd * (angry ? 1.25 : 1); b.vy += G * dt;
  const wasOn = b.on, r = move(b, dt);
  if (r.wall) b.dir *= -1;
  if (b.on && !wasOn) { S.shake = .2; burst(b.x + 36, b.y + 70, '#ddd', 14, 160); }
  // saute vers le joueur
  b.jumpT -= dt;
  if (b.jumpT <= 0 && b.on) { b.vy = -600 - b.k * 25; b.jumpT = b.jumpI * (.7 + Math.random() * .6); b.dir = Math.sign(p.x - b.x) || 1; }
  // tire du plasma (3 tirs en éventail à partir du 2e boss)
  b.fireT -= dt;
  if (b.fireT <= 0) {
    b.fireT = b.fireI * (angry ? .7 : 1);
    const d = Math.sign(p.x + 10 - (b.x + 36)) || -1, sp = 220 + 30 * Math.min(b.k, 6), vys = b.k >= 2 ? [-260, -120, 20] : [-140];
    for (const vy of vys) S.plasma.push({ x: b.x + 36 + d * 30, y: b.y + 30, vx: d * sp, vy, life: 4 });
    snd(260, .25, 'sawtooth', 120, .07);
  }
  // appelle des sbires à partir du 3e boss
  if (b.k >= 3) {
    b.spawnT -= dt;
    if (b.spawnT <= 0) {
      b.spawnT = Math.max(3, 7 - b.k * .5);
      if (S.enemies.filter(e => !e.dead).length < 3)
        S.enemies.push({ x: b.x + 23, y: b.y + 30, w: 26, h: 24, vx: 0, vy: -300, dir: -b.dir, dead: 0, on: false, act: true, hp: 1, spd: 90 });
    }
  }
  if (hit(p, b) && p.safe <= 0) {
    if (p.dash > 0) { p.dash = 0; p.vx = -p.face * 260; p.vy = -300; p.safe = .5; if (b.inv <= 0) { b.inv = .5; hitBoss(1); } }
    else if (p.vy > 0 && p.y + p.h - b.y < 24 && b.inv <= 0) { // écrasé
      b.inv = .8; p.vy = -620; p.safe = .35; p.airJ = S.H.air || 0; p.dashOK = true; hitBoss(S.H.stomp || 3);
    }
    else if (b.inv <= .6) hurt();
  }
}

// Renvoie false si le joueur est mort.
export function updatePlasma(dt) {
  for (const b of S.plasma) {
    b.vy += 160 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (solid(Math.floor(b.x / T), Math.floor(b.y / T))) { b.life = 0; burst(b.x, b.y, '#ff6b8a', 6, 90); continue; }
    const p = S.p;
    if (Math.abs(b.x - (p.x + 10)) < 16 && Math.abs(b.y - (p.y + 15)) < 20) { b.life = 0; hurt(); if (S.state !== 'play') return false; }
  }
  S.plasma = S.plasma.filter(b => b.life > 0);
  return true;
}
