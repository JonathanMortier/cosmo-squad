// Le héros : apparition, course, sauts, pouvoirs, blocs frappés.
import { T, ROWS, G, ACC, FRIC } from './config.js';
import { S } from './state.js';
import { keys, takeJump, setFireEnabled } from './input.js';
import { move, burst, say } from './physics.js';
import { snd, JINGLES } from './audio.js';
import { hurt } from './combat.js';
import { fire, updateSlash } from './weapons.js';
import { carry, land } from './lifts.js';
import { lowGrav, decorPlayer, stepOn } from './decor.js';
import { maybeArt } from './rpg.js';

// Crée le joueur au départ du niveau, ou au point de sauvegarde s'il est atteint.
export function newPlayer() {
  const cp = S.checkpoint;
  const x = cp && cp.hit ? cp.x : 3 * T;
  S.p = { x, y: 11 * T - 30, w: 20, h: 30, vx: 0, vy: 0, on: false, face: 1,
    coy: 0,   // « coyote time » : petit délai pour sauter après avoir quitté le bord
    jb: 0,    // saut mémorisé juste avant d'atterrir
    inv: 0,   // invincibilité après un coup
    run: 0, hidden: false, safe: 0, cd: 0,
    airJ: 0, dash: 0, dashOK: true,
    shield: !!S.H.shield, shT: 0, slash: 0, sid: 0, glide: false,
    big: 0 }; // temps restant du champi cosmique (invincible, plus grand, boules de feu)
}

// Renvoie false si le joueur est mort pendant cette mise à jour.
export function updatePlayer(dt) {
  const p = S.p, H = S.H;
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

  // course (ou dash de Rex)
  if (p.dash > 0) {
    p.dash -= dt; p.vx = p.face * 640;
    if (Math.random() < .6) S.parts.push({ x: p.x + 10, y: p.y + 8 + Math.random() * 20, vx: -p.face * 60, vy: 0, life: .3, c: '#ffd34d', s: 3 });
  } else {
    if (dir) { p.vx += dir * ACC * dt; p.face = dir; }
    else { const f = FRIC * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
    p.vx = Math.max(-H.run, Math.min(H.run, p.vx));
  }

  // saut, double saut (Nova), dash (Rex)
  if (takeJump()) {
    if (p.on || p.coy > 0) p.jb = .13;
    else if (H.air && p.airJ > 0) { p.airJ--; p.vy = -H.jump * .9; snd(500, .15, 'square', 900, .05); burst(p.x + 10, p.y + p.h, '#5ee6ff', 10, 90); }
    else if (H.dash && p.dashOK) { p.dashOK = false; p.dash = .22; p.vy = 0; snd(220, .2, 'sawtooth', 700, .06); }
    else p.jb = .13;
  }
  if (p.big > 0 && (p.big -= dt) <= 0) { // fin du champi cosmique
    p.big = 0; p.inv = 1; snd(600, .4, 'triangle', 150, .08); burst(p.x + 10, p.y + 10, '#b07cff', 14, 140);
  }
  p.jb -= dt; p.coy -= dt; p.inv -= dt; p.safe -= dt; p.cd -= dt; p.slash -= dt;
  if (p.jb > 0 && (p.on || p.coy > 0)) {
    p.vy = -H.jump; p.jb = 0; p.coy = 0;
    snd(330, .18, 'square', 660, .05); burst(p.x + 10, p.y + p.h, '#cfc9e6', 6, 60);
  }
  // gravité (plus forte si on relâche Saut : sauts de hauteur variable)
  // zone de basse gravité : on monte un peu plus haut et on retombe lentement
  const lg = S.zones.length && lowGrav(p), gm = lg ? (p.vy < 0 ? .8 : .4) : 1;
  if (p.vy >= 0) p.boost = false; // élan d'un ressort : hauteur fixe, même sans garder Saut appuyé
  if (p.dash <= 0) { p.vy += G * gm * dt * (p.vy < 0 && !keys.jump && !p.boost ? 2.4 : 1); p.vy = Math.min(p.vy, lg ? 260 : 700); }
  // vol plané (Zia)
  p.glide = H.glide && keys.jump && p.vy > 0 && !p.on;
  if (p.glide) p.vy = Math.min(p.vy, 85);
  // recharge du bouclier (Bolt)
  if (H.shield && !p.shield && (p.shT -= dt) <= 0) { p.shield = true; snd(900, .2, 'triangle', 1400, .05); }

  carry(p); // posé sur une plateforme mobile : elle l'emmène
  const was = p.on, bottom = p.y + p.h, vy0 = p.vy, r = move(p, dt);
  if (S.lifts.length) land(p, bottom);
  stepOn(p); decorPlayer(p, vy0);
  if (p.hidden || S.p !== p) return false; // tombé sur des pics : vie perdue
  if (p.on) { p.coy = .1; p.airJ = H.air || 0; p.dashOK = true; if (!was) burst(p.x + 10, p.y + p.h, '#cfc9e6', 5, 50); }
  if (r.wall && p.dash > 0) p.dash = 0;
  if (r.head) bumpBlock(r.head);
  p.run += Math.abs(p.vx) * dt;

  // chute dans le vide
  if (p.y > S.ROWS * T + 80) { p.inv = 0; hurt(true); return false; }

  if (keys.fire && p.cd <= 0) fire();
  if (S.cur === 0) setFireEnabled(S.ammo > 0 || H.sword || p.big > 0); // bouton tactile du joueur 1
  updateSlash();
  return true;
}

// Coup de tête dans un bloc : caisse turquoise → munitions, bloc « ? » → pièce.
function bumpBlock([hx, hy]) {
  const grid = S.grid;
  snd(150, .08, 'square', 120, .06);
  if (grid[hy] && grid[hy][hx] === '!') {
    grid[hy][hx] = 'B'; S.mods.push([hx, hy, 'B']);
    S.items.push({ x: hx * T + 6, y: hy * T - 22, w: 20, h: 20, vx: 0, vy: -300, t: 0, type: 'gun', on: false });
    snd(700, .15, 'square', 1100, .06); burst(hx * T + 16, hy * T, '#5cf2c8', 10, 140);
    maybeArt(hx * T + 6, hy * T - 24); // RPG : parfois un artefact
  } else if (grid[hy] && grid[hy][hx] === 'M') { // le champi cosmique sort du bloc
    grid[hy][hx] = 'B'; S.mods.push([hx, hy, 'B']);
    S.items.push({ x: hx * T + 6, y: hy * T - 22, w: 20, h: 20, vx: 0, vy: -260, t: 0, type: 'mush', on: false, dir: S.p.face || 1 });
    JINGLES.check(); burst(hx * T + 16, hy * T, '#b07cff', 14, 160);
  } else if (grid[hy] && grid[hy][hx] === '?') {
    grid[hy][hx] = 'B'; S.mods.push([hx, hy, 'B']); S.coinN++; S.score += 100;
    say(hx * T + 16, hy * T - 8, '+100', '#ffd34d'); snd(990, .12, 'square', 1320, .06); burst(hx * T + 16, hy * T, '#ffd34d', 10, 140);
    maybeArt(hx * T + 6, hy * T - 24);
  }
}
