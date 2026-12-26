// Les sbires Glorb, le boss Méga-Glorb et ses tirs de plasma.
import { T, ROWS, G, FOES } from './config.js';
import { S, nearest } from './state.js';
import { hit } from './utils.js';
import { solid } from './level.js';
import { keys } from './input.js';
import { move, burst, say } from './physics.js';
import { snd } from './audio.js';
import { hurt, damageFoe, hitBoss } from './combat.js';
import { t } from './i18n.js';

// Déplacement des sbires (une fois par image, quel que soit le nombre de joueurs).
export function updateEnemies(dt) {
  for (const e of S.enemies) {
    if (e.dead) { e.dead -= dt; continue; }
    // un sbire ne s'active qu'en arrivant à l'écran
    if (!e.act && e.x - S.cam.x < S.view.w + 60) { e.act = true; announce(e); }
    if (!e.act) continue;
    if (e.kind === 'fly') fly(e, dt);
    else if (e.kind === 'bounce') bounce(e, dt);
    else if (e.kind === 'spit') spit(e, dt);
    else walk(e, dt);
    if (e.y > S.ROWS * T + 50) e.dead = -1;
  }
  S.enemies = S.enemies.filter(e => e.dead >= 0);
}

// Contact entre le joueur courant et les sbires. Renvoie false si le joueur a été touché.
export function foeContact() {
  const p = S.p;
  // champi cosmique : le héros (plus grand) renverse les sbires qu'il touche
  const box = p.big > 0 ? { x: p.x - 6, y: p.y - 16, w: p.w + 12, h: p.h + 16 } : p;
  for (const e of S.enemies) {
    if (e.dead || !e.act || !hit(box, e)) continue;
    if (p.big > 0) { e.hp = 1; damageFoe(e); continue; }
    if (p.dash > 0) { damageFoe(e); if (!e.dead) e.dir = p.face; continue; }
    // écrasé par le dessus : rebond (plus haut si Saut est tenu)
    if (p.vy > 0 && p.y + p.h - e.y < 16) { p.vy = keys.jump ? -560 : -380; damageFoe(e); }
    else { hurt(); return false; }
  }
  return true;
}

// Première rencontre avec un nouveau type de sbire : son nom s'affiche au-dessus de lui.
function announce(e) {
  const k = e.kind === 'walk' && e.hunt ? 'hunt' : e.kind || 'walk';
  if (k === 'walk' || S.seen.has(k)) return;
  S.seen.add(k);
  const up = S.texts.filter(x => x.ann).length * 18; // plusieurs annonces à la fois : empilées
  say(e.x + 13, e.y - 26 - up, t('newFoe') + t('foes')[k].toUpperCase(), k === 'hunt' ? '#ff3b5c' : FOES[k].col);
  S.texts[S.texts.length - 1].ann = true;
}

// Y a-t-il du vide devant ce sbire ?
function edgeAhead(e) {
  const ax = Math.floor((e.dir > 0 ? e.x + e.w + 2 : e.x - 2) / T), ay = Math.floor((e.y + e.h + 4) / T);
  return !solid(ax, ay);
}

// Glorb marcheur : avance, fait demi-tour contre un mur ou au bord du vide.
// Glorb chasseur (yeux rouges, dès le niveau 8) : repère le joueur proche et fonce vers lui,
// sans sauter dans le vide.
function walk(e, dt, speed = 1) {
  let chase = false;
  if (e.hunt && e.kind !== 'spit') {
    const p = nearest(e.x), dx = p.x + 10 - (e.x + 13);
    chase = Math.abs(dx) < 260 && Math.abs(p.y - e.y) < 90;
    if (chase) e.dir = Math.sign(dx) || e.dir;
  }
  e.vx = e.dir * (chase ? Math.min(220, e.spd * 1.45) : e.spd * speed); e.vy += G * dt; // un chasseur reste moins rapide que les héros
  if (chase && e.on && edgeAhead(e)) e.vx = 0; // attend au bord
  const r = move(e, dt);
  if (r.wall) e.dir *= -1;
  else if (!chase && e.on && edgeAhead(e)) e.dir *= -1;
}

// Glorb ailé : vole sans gravité, ondule de haut en bas, patrouille sur 4 cases de part et d'autre.
function fly(e, dt) {
  e.x += e.dir * e.spd * dt;
  const ahead = Math.floor((e.dir > 0 ? e.x + e.w : e.x) / T), row = Math.floor((e.y + e.h / 2) / T);
  if (solid(ahead, row) || Math.abs(e.x - e.x0) > 4 * T) {
    e.dir *= -1;
    e.x = Math.max(e.x0 - 4 * T, Math.min(e.x0 + 4 * T, e.x));
  }
  e.y = e.y0 + Math.sin(S.t * 2.6 + e.ph) * e.amp;
}

// Glorb ressort : rebondit sans arrêt en avançant.
function bounce(e, dt) {
  e.vx = e.dir * e.spd * .75; e.vy += G * dt;
  const r = move(e, dt);
  if (r.wall) e.dir *= -1;
  e.squash = Math.max(0, e.squash - dt);
  if (e.on) {
    if (edgeAhead(e)) e.dir *= -1;
    e.vy = -(430 + Math.random() * 180); e.squash = .12;
    if (Math.abs(e.x + 13 - (S.cam.x + S.view.w / 2)) < S.view.w / 2) snd(240, .12, 'sine', 520, .03);
  }
}

// Glorb cracheur : marche lentement ; quand le joueur est proche, s'arrête, se charge
// puis crache une boule de feu vers lui.
function spit(e, dt) {
  const p = nearest(e.x), dx = p.x + 10 - (e.x + 13);
  const near = Math.abs(dx) < 460 && Math.abs(p.y - e.y) < 220;
  if (near) e.fireT -= dt;
  if (near && e.fireT < .6) {
    e.dir = Math.sign(dx) || e.dir;
    e.charge = 1 - Math.max(0, e.fireT) / .6;
    e.vx = 0; e.vy += G * dt; move(e, dt);
    if (e.fireT <= 0) {
      S.plasma.push({ k: 'fire', x: e.x + 13 + e.dir * 12, y: e.y + 8, vx: e.dir * (200 + Math.min(120, S.level * 6)), vy: -260, life: 5, n: 0 });
      snd(180, .22, 'sawtooth', 70, .07); burst(e.x + 13 + e.dir * 12, e.y + 8, '#ff7a1a', 6, 80);
      e.fireT = Math.max(1.4, 3 - S.level * .06) + Math.random() * .8;
      e.charge = 0;
    }
  } else {
    e.charge = 0;
    walk(e, dt, .55);
  }
}

// Le boss vise le joueur le plus proche.
// Boss : un par monde (b.type) — 0 Méga-Glorb (sauts, plasma), 1 Glorb bélier (charges, boules de feu),
// 2 Glorb météore (pluie de météores), 3 Glorb spectre (disparaît, réapparaît, tirs en cercle),
// 4 Empereur Glorb (enchaîne les attaques des autres).
export function updateBoss(dt) {
  const b = S.boss, p = nearest(b.x + 36);
  if (b.dead) { b.dead -= dt; if (b.dead <= 0) S.boss = null; return; }
  b.inv -= dt; b.flash -= dt;
  if (b.wake > 0) { b.wake -= dt; b.vy += G * dt; move(b, dt); return; } // réveil
  const angry = b.hp < b.max / 2; // plus rapide et attaque plus souvent sous la moitié de sa vie
  // l'Empereur change d'attaque toutes les 6 secondes (quand il n'est pas en pleine action)
  if (b.type === 4 && (b.subT -= dt) <= 0 && !b.st) { b.subT = 6; b.sub = (b.sub + 1) % 4; }
  const kind = b.type === 4 ? b.sub : b.type;
  b.vy += G * dt;
  if (kind === 1) ram(b, p, dt, angry);
  else if (kind === 3) ghost(b, p, dt, angry);
  else b.vx = b.dir * b.spd * (angry ? 1.25 : 1);
  const wasOn = b.on, r = move(b, dt);
  if (r.wall) {
    if (b.st === 'dash') { b.st = 'stun'; b.stT = 1.3; S.shake = .45; burst(b.x + 36, b.y + 40, '#ffd34d', 18, 220); snd(90, .5, 'sawtooth', 40, .12); }
    b.dir *= -1;
  }
  if (b.on && !wasOn) { S.shake = .2; burst(b.x + 36, b.y + 70, '#ddd', 14, 160); }
  if (kind === 0 || kind === 2) { // sauts vers le joueur
    b.jumpT -= dt;
    if (b.jumpT <= 0 && b.on) { b.vy = -600 - b.k * 25; b.jumpT = b.jumpI * (.7 + Math.random() * .6); b.dir = Math.sign(p.x - b.x) || 1; }
  }
  b.fireT -= dt;
  if (b.fireT <= 0) {
    b.fireT = b.fireI * (angry ? .7 : 1);
    const d = Math.sign(p.x + 10 - (b.x + 36)) || -1;
    if (kind === 0) { // plasma (3 tirs en éventail à partir du 2e boss)
      const sp = 220 + 30 * Math.min(b.k, 6), vys = b.k >= 2 ? [-260, -120, 20] : [-140];
      for (const vy of vys) S.plasma.push({ x: b.x + 36 + d * 30, y: b.y + 30, vx: d * sp, vy, life: 4 });
      snd(260, .25, 'sawtooth', 120, .07);
    } else if (kind === 1) { // boules de feu qui rebondissent (pas pendant une charge)
      if (!b.st || b.st === 'walk') { S.plasma.push({ k: 'fire', x: b.x + 36 + d * 30, y: b.y + 20, vx: d * 240, vy: -320, life: 4, n: 0 }); snd(420, .2, 'sawtooth', 200, .06); }
    } else if (kind === 2) { // pluie de météores autour du joueur (une ombre au sol prévient)
      b.fireT *= 1.7;
      const n = Math.min(8, 3 + b.k);
      for (let i = 0; i < n; i++) S.plasma.push({ k: 'meteor', x: p.x + 10 + (Math.random() - .5) * 560, y: -60 - i * 70 - Math.random() * 40, vx: (Math.random() - .5) * 40, vy: 120, g: 420, life: 6 });
      snd(160, .6, 'triangle', 60, .08); S.shake = Math.max(S.shake, .15);
    }
  }
  // appelle des sbires à partir du 3e boss (le spectre appelle des Glorbs ailés)
  if (b.k >= 3 || kind === 3) {
    b.spawnT -= dt;
    if (b.spawnT <= 0) {
      b.spawnT = Math.max(3, 7 - b.k * .5);
      if (S.enemies.filter(e => !e.dead).length < 3) {
        if (kind === 3) S.enemies.push({ kind: 'fly', x: b.x + 23, y: b.y - 20, x0: b.x + 23, y0: b.y - 20, w: 26, h: 24, vx: 0, vy: 0, dir: -b.dir, dead: 0, on: false, act: true, hp: 1, spd: 80, ph: 0, amp: 30 });
        else S.enemies.push({ x: b.x + 23, y: b.y + 30, w: 26, h: 24, vx: 0, vy: -300, dir: -b.dir, dead: 0, on: false, act: true, hp: 1, spd: 90 });
      }
    }
  }
}

// Glorb bélier : marche, se prépare (tremble), fonce jusqu'au mur, reste étourdi un moment
function ram(b, p, dt, angry) {
  if (!b.st) { b.st = 'walk'; b.stT = 2.5; }
  b.stT -= dt;
  if (b.st === 'walk') {
    b.vx = b.dir * b.spd * .7;
    if (b.stT <= 0 && b.on) { b.st = 'wind'; b.stT = angry ? .55 : .8; b.dir = Math.sign(p.x - b.x) || 1; snd(140, .6, 'sawtooth', 300, .07); }
  } else if (b.st === 'wind') {
    b.vx = 0; if (Math.random() < .5) burst(b.x + 36 - b.dir * 30, b.y + 68, '#ddd', 2, 60);
    if (b.stT <= 0) { b.st = 'dash'; snd(200, .4, 'square', 90, .08); }
  } else if (b.st === 'dash') {
    b.vx = b.dir * (b.spd * 3 + 120);
    if (Math.random() < .7) S.parts.push({ x: b.x + 36 - b.dir * 36, y: b.y + 30 + Math.random() * 30, vx: -b.dir * 80, vy: 0, life: .3, c: '#ffd34d', s: 4 });
  } else if (b.st === 'stun') {
    b.vx = 0;
    if (b.stT <= 0) { b.st = 'walk'; b.stT = (angry ? 1.6 : 2.6) + Math.random(); b.dir = Math.sign(p.x - b.x) || 1; }
  }
}

// Glorb spectre : marche, s'efface (intouchable), réapparaît au-dessus du joueur et tire en cercle
function ghost(b, p, dt, angry) {
  if (!b.st) { b.st = 'walk'; b.stT = 3; b.alpha = 1; }
  b.stT -= dt;
  if (b.st === 'walk') {
    b.vx = b.dir * b.spd * .8; b.alpha = 1;
    if (b.stT <= 0) { b.st = 'fade'; b.stT = .6; snd(700, .5, 'sine', 200, .06); }
  } else if (b.st === 'fade') {
    b.vx = 0; b.alpha = Math.max(0, b.stT / .6);
    if (b.stT <= 0) { // réapparaît au-dessus du joueur
      b.x = Math.max(2 * T, Math.min((S.COLS - 2) * T - b.w, p.x + 10 - b.w / 2 + (Math.random() - .5) * 240)); b.y = 2 * T; b.vy = 0;
      b.st = 'show'; b.stT = .7;
    }
  } else if (b.st === 'show') {
    b.vx = 0; b.alpha = 1 - Math.max(0, b.stT / .7);
    if (b.stT <= 0) {
      b.st = 'walk'; b.stT = (angry ? 2 : 3) + Math.random(); b.alpha = 1;
      const n = Math.min(12, 6 + b.k), sp = 170 + 15 * Math.min(b.k, 6);
      for (let i = 0; i < n; i++) { const a = i / n * 6.283; S.plasma.push({ x: b.x + 36, y: b.y + 35, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0, life: 3.5 }); }
      snd(500, .35, 'square', 900, .07); burst(b.x + 36, b.y + 35, '#5cf2c8', 20, 220);
    }
  }
  if (b.alpha < .5) b.inv = Math.max(b.inv, .05); // intouchable quand il est presque invisible
}

// Contact entre le joueur courant et le boss.
export function bossContact() {
  const b = S.boss, p = S.p;
  if (!b || b.dead || b.wake > 0 || b.alpha < .5) return true;
  if (hit(p, b) && p.safe <= 0) {
    if (p.big > 0) { // champi cosmique : le boss perd un point de vie, le héros est repoussé
      p.vx = -Math.sign(b.x + b.w / 2 - p.x - 10) * 300; p.vy = -380; p.safe = .5;
      if (b.inv <= 0) { b.inv = .6; hitBoss(1); }
    } else if (p.dash > 0) { p.dash = 0; p.vx = -p.face * 260; p.vy = -300; p.safe = .5; if (b.inv <= 0) { b.inv = .5; hitBoss(1); } }
    else if (p.vy > 0 && p.y + p.h - b.y < 24 && b.inv <= 0) { // écrasé
      b.inv = .8; p.vy = -620; p.safe = .35; p.airJ = S.H.air || 0; p.dashOK = true; hitBoss(S.H.stomp || 3);
    }
    else if (b.inv <= .6) { hurt(); return false; }
  }
  return true;
}

// Tirs ennemis : plasma du boss et boules de feu (qui rebondissent 3 fois sur le sol).
export function updatePlasma(dt) {
  for (const b of S.plasma) {
    const fire = b.k === 'fire', py = b.y;
    b.vy += (fire ? 900 : b.g ?? 160) * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (fire && Math.random() < .5)
      S.parts.push({ x: b.x, y: b.y, vx: -b.vx * .1 + (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, life: .3, c: Math.random() < .5 ? '#ff7a1a' : '#ffd34d', s: 2 + Math.random() * 2 });
    const tx = Math.floor(b.x / T), ty = Math.floor(b.y / T);
    if (solid(tx, ty)) {
      if (fire && b.vy > 0 && !solid(tx, Math.floor(py / T)) && b.n < 3) { b.y = ty * T - 1; b.vy = -330; b.n++; }
      else if (b.k === 'meteor') { b.life = 0; burst(b.x, b.y, '#ff7a1a', 14, 180); burst(b.x, b.y, '#8fa3b8', 8, 140); S.shake = Math.max(S.shake, .12); continue; }
      else { b.life = 0; burst(b.x, b.y, fire ? '#ff7a1a' : '#ff6b8a', 6, 90); continue; }
    }
  }
  S.plasma = S.plasma.filter(b => b.life > 0);
}

// Tir ennemi qui touche le joueur courant. Renvoie false s'il est touché.
export function plasmaContact() {
  const p = S.p;
  for (const b of S.plasma) {
    if (b.life > 0 && Math.abs(b.x - (p.x + 10)) < 16 && Math.abs(b.y - (p.y + 15)) < 20) {
      b.life = 0;
      if (p.big > 0) { burst(b.x, b.y, '#b07cff', 6, 100); continue; } // champi cosmique : le tir s'éteint
      hurt(); return false;
    }
  }
  return true;
}
