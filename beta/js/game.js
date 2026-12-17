// Boucle de mise à jour d'une image : effets, joueur, tirs, bonus, ennemis, fin de niveau.
import { T, ROWS, G, WPN } from './config.js';
import { S } from './state.js';
import { hit } from './utils.js';
import { move, burst, say } from './physics.js';
import { music, snd, JINGLES } from './audio.js';
import { updatePlayer } from './player.js';
import { updateBullets } from './weapons.js';
import { updateEnemies, updateBoss, updatePlasma } from './enemies.js';
import { showWin } from './ui/screens.js';

export function update(dt) {
  S.t += dt;
  S.shake = Math.max(0, S.shake - dt);
  if (S.banner && (S.banner.t -= dt) <= 0) S.banner = null;
  updateEffects(dt);
  updateRocket(dt);

  if (S.state === 'win') { updateWin(dt); return; }
  if (S.state !== 'play') return;
  S.timer += dt;

  if (!updatePlayer(dt)) return;
  updateBullets(dt);
  updateCoins(dt);
  updateItems(dt);
  if (!updateEnemies(dt)) return;
  if (S.boss) updateBoss(dt);
  if (S.state !== 'play') return;
  if (!updatePlasma(dt)) return;
  checkCheckpoint();
  checkRocket();
}

// Particules, textes flottants, rotation des pièces
function updateEffects(dt) {
  for (const c of S.coins) c.t += dt;
  for (const q of S.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 400 * dt; q.life -= dt; }
  S.parts = S.parts.filter(q => q.life > 0);
  for (const x of S.texts) { x.y -= 40 * dt; x.life -= dt; }
  S.texts = S.texts.filter(x => x.life > 0);
}

// La fusée descend du ciel après la victoire contre un boss.
function updateRocket(dt) {
  const r = S.rocket;
  if (r.show && r.y < r.ty && !r.go) {
    r.y = Math.min(r.ty, r.y + 380 * dt);
    if (r.y === r.ty) { S.shake = .25; burst(r.x + 32, r.ty + 150, '#ddd', 20, 180); }
  }
}

// Décollage, puis écran de fin de niveau
function updateWin(dt) {
  const r = S.rocket;
  S.winT += dt;
  if (r.go) {
    r.vy -= 600 * dt; r.y += r.vy * dt;
    S.parts.push({ x: r.x + 32 + (Math.random() - .5) * 16, y: r.y + r.h, vx: (Math.random() - .5) * 80, vy: 200 + Math.random() * 100,
      life: .7, c: Math.random() < .5 ? '#ff7a1a' : '#ffd34d', s: 4 + Math.random() * 4 });
  }
  if (S.winT > 2.2) showWin();
}

function updateCoins(dt) {
  const p = S.p;
  // aimant d'Octo
  if (S.H.magnet) {
    const mx = p.x + 10, my = p.y + 15;
    for (const c of S.coins) { const dx = mx - c.x, dy = my - c.y; if (dx * dx + dy * dy < 130 * 130) { c.x += dx * dt * 7; c.y += dy * dt * 7; } }
    for (const it of S.items) { const dx = mx - it.x - 10; if (Math.abs(dx) < 130 && Math.abs(my - it.y) < 130) it.x += dx * dt * 5; }
  }
  for (let i = S.coins.length - 1; i >= 0; i--) {
    const c = S.coins[i];
    if (Math.abs(p.x + 10 - c.x) < 20 && Math.abs(p.y + 15 - c.y) < 24) {
      S.coins.splice(i, 1); S.coinN++; S.score += 50;
      snd(1100, .1, 'square', 1600, .05); burst(c.x, c.y, '#ffd34d', 6, 90);
      if (S.coinN % 100 === 0) { S.lives = Math.min(9, S.lives + 1); JINGLES.life(); say(c.x, c.y - 20, '+1 VIE', '#5cf2c8'); }
    }
  }
}

// Bonus ramassés : munitions de l'arme choisie, vie ou points
function updateItems(dt) {
  const p = S.p;
  for (const it of S.items) {
    it.t += dt; it.vy += G * dt; move(it, dt);
    if (it.on) it.vx *= .9;
    if (hit(p, it)) {
      it.t = 99;
      if (it.type === 'gun') {
        const w = WPN[S.wpn];
        S.ammo = Math.min(w.max, S.ammo + w.refill);
        say(it.x + 10, it.y, '+' + w.refill + ' ' + w.n.toUpperCase(), w.col); JINGLES.power();
      } else if (it.type === 'life') {
        S.lives = Math.min(9, S.lives + 1); say(it.x + 10, it.y, '+1 VIE', '#ff6b8a'); JINGLES.life();
      } else {
        S.score += 500; say(it.x + 10, it.y, '+500', '#ffd34d'); snd(880, .25, 'square', 1760, .06);
      }
      burst(it.x + 10, it.y + 10, '#fff', 12, 140);
    }
  }
  S.items = S.items.filter(it => it.t < 10 && it.y < ROWS * T + 40);
}

function checkCheckpoint() {
  const cp = S.checkpoint;
  if (cp && !cp.hit && S.p.x > cp.x - 10) {
    cp.hit = true; JINGLES.check();
    burst(cp.x + 8, 12 * T - 64, '#5cf2c8', 16, 160); say(cp.x + 8, 12 * T - 80, 'SAUVEGARDE', '#5cf2c8');
  }
}

// Entrer dans la fusée termine le niveau (bonus de temps).
function checkRocket() {
  const r = S.rocket, p = S.p;
  if (r.show && r.y >= r.ty && p.x + p.w > r.x + 8 && p.x < r.x + r.w - 8 && p.y + p.h > r.y + 60) {
    S.state = 'win'; S.winT = 0; p.hidden = true; r.go = true;
    S.score += 1000 + Math.max(0, 300 - Math.floor(S.timer)) * 10;
    music(null); JINGLES.win();
  }
}

// La caméra suit le joueur horizontalement.
export function camera(dt) {
  const { cam, view, p } = S;
  const tx = Math.max(0, Math.min(S.COLS * T - view.w, p.x - view.w * .38));
  cam.x += (tx - cam.x) * Math.min(1, dt * 6);
  cam.y = ROWS * T - view.h;
}
