// Boucle de mise à jour d'une image : effets, joueur, tirs, bonus, ennemis, fin de niveau.
import { T, ROWS, G, WPN, MUSH_TIME, modeOf } from './config.js';
import { S, alive, ammoMul } from './state.js';
import { use } from './input.js';
import { hit } from './utils.js';
import { move, burst, say } from './physics.js';
import { music, snd, JINGLES } from './audio.js';
import { updatePlayer, newPlayer } from './player.js';
import { updateLifts } from './lifts.js';
import { updateCrumbles, updateSprings } from './decor.js';
import { updateBullets } from './weapons.js';
import { updateEnemies, updateBoss, updatePlasma, foeContact, bossContact, plasmaContact } from './enemies.js';
import { showWin } from './ui/screens.js';
import { t } from './i18n.js';
import { checkLevelUp, pickArt } from './rpg.js';

export function update(dt) {
  if (S.state === 'pause' || S.state === 'perk') return; // tout est figé (pause, écran d'amélioration)
  S.t += dt;
  S.shake = Math.max(0, S.shake - dt);
  if (S.banner && (S.banner.t -= dt) <= 0) S.banner = null;
  updateEffects(dt);
  updateRocket(dt);

  if (S.state === 'win') { updateWin(dt); return; }
  if (S.state !== 'play') return;
  S.timer += dt; S.total += dt;
  updateLifts();

  respawn(dt);
  each(() => updatePlayer(dt));
  updateCrumbles(dt); updateSprings(dt);
  tether();
  updateBullets(dt);
  moveItems(dt);
  each(() => { updateCoins(dt); pickItems(); });
  checkLevelUp(); // RPG : nouveau Lv → écran d'amélioration
  S.items = S.items.filter(it => it.t < 10);
  updateEnemies(dt);
  if (S.boss) updateBoss(dt);
  updatePlasma(dt);
  each(() => foeContact() && bossContact() && plasmaContact());
  each(() => { checkCheckpoint(); checkRocket(); });
  use(0);
}

// Exécute fn pour chaque joueur en jeu (il devient le joueur courant).
// S'arrête si la partie quitte l'état « play » (game over, victoire).
function each(fn) {
  for (let i = 0; i < S.players.length; i++) {
    const q = S.players[i];
    if (S.state !== 'play') break;
    if (q.out || q.wait > 0 || !q.p || q.p.hidden) continue;
    use(i); fn();
  }
  use(0);
}

// Coop : un joueur touché revient près de son coéquipier ; un joueur éliminé
// revient dès que l'équipe regagne une vie.
function respawn(dt) {
  if (!S.coop) return;
  S.players.forEach((q, i) => {
    if (q.out && !q.gone && S.lives > 0) { q.out = false; q.wait = .6; S.lives--; }
    if (q.wait <= 0 || (q.wait -= dt) > 0) return;
    const mate = alive()[0];
    if (mate && !mate.p.on) { q.wait = .05; return; } // attend que le coéquipier soit posé
    use(i); newPlayer(); q.wait = 0;
    if (mate) { S.p.x = mate.p.x; S.p.y = mate.p.y + mate.p.h - S.p.h; S.p.face = mate.p.face; }
    S.p.inv = 2; burst(S.p.x + 10, S.p.y + 15, '#5cf2c8', 16, 160);
    use(0);
  });
}

// Coop : les deux joueurs doivent rester dans le même écran.
function tether() {
  const ps = alive().map(q => q.p);
  if (ps.length < 2) return;
  const max = S.view.w - 90;
  const [l, r] = ps[0].x <= ps[1].x ? ps : [ps[1], ps[0]];
  if (r.x - l.x <= max) return;
  if (l.vx < 0 && !(r.vx > 0)) { l.x = r.x - max; l.vx = 0; }
  else { r.x = l.x + max; r.vx = Math.min(0, r.vx); }
}

// Téléphone 2 : pas de simulation, seulement les animations (la partie vient du téléphone 1).
export function updateGuest(dt) {
  S.t += dt;
  S.shake = Math.max(0, S.shake - dt);
  if (S.banner && (S.banner.t -= dt) <= 0) S.banner = null;
  if (S.state === 'play') S.timer += dt;
  updateLifts(); updateSprings(dt);
  updateEffects(dt);
  const r = S.rocket;
  if (S.state === 'win' && r && r.go)
    S.parts.push({ x: r.x + 32 + (Math.random() - .5) * 16, y: r.y + r.h, vx: (Math.random() - .5) * 80, vy: 200 + Math.random() * 100,
      life: .7, c: Math.random() < .5 ? '#ff7a1a' : '#ffd34d', s: 4 + Math.random() * 4 });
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
      S.coins.splice(i, 1); S.coinN++; S.coinAll++; S.score += 50;
      snd(1100, .1, 'square', 1600, .05); burst(c.x, c.y, '#ffd34d', 6, 90);
      // une vie toutes les 100 pièces ramassées (même si on en a dépensé à la boutique)
      if (S.coinAll % 100 === 0) { S.lives = Math.min(9, S.lives + 1); JINGLES.life(); say(c.x, c.y - 20, t('life'), '#5cf2c8'); }
    }
  }
}

function moveItems(dt) {
  S.items = S.items.filter(it => it.t < 10 && it.y < S.ROWS * T + 40);
  for (const it of S.items) {
    if (it.type !== 'art') it.t += dt; // un artefact ne disparaît pas
    it.vy += G * dt;
    if (it.type === 'mush') { // le champi glisse et fait demi-tour contre les murs
      if (it.on) it.vx = it.dir * 95;
      if (move(it, dt).wall) it.dir = -it.dir;
    } else { move(it, dt); if (it.on) it.vx *= .9; }
  }
}

// Bonus ramassés par le joueur courant : munitions de son arme, vie ou points
function pickItems() {
  const p = S.p;
  for (const it of S.items) {
    if (it.t < 10 && hit(p, it)) {
      it.t = 99;
      if (it.type === 'gun') {
        const w = WPN[S.wpn];
        const add = Math.max(1, Math.round(w.refill * modeOf(S.mode).ammo * ammoMul())); // recharge plus petite en Difficile
        S.ammo = Math.min(Math.round(w.max * ammoMul()), S.ammo + add);
        say(it.x + 10, it.y, '+' + add + ' ' + t('weapons')[S.wpn][0].toUpperCase(), w.col); JINGLES.power();
      } else if (it.type === 'mush') { // champi cosmique : invincible, plus grand, boules de feu à volonté
        p.big = MUSH_TIME; p.inv = 0;
        say(it.x + 10, it.y - 10, t('mush'), '#b07cff'); JINGLES.power(); S.shake = .15;
        burst(p.x + 10, p.y + 15, '#b07cff', 24, 220); burst(p.x + 10, p.y + 15, '#5cf2c8', 14, 160);
      } else if (it.type === 'art') { // RPG : artefact
        pickArt(it.art);
      } else if (it.type === 'life') {
        S.lives = Math.min(9, S.lives + 1); say(it.x + 10, it.y, t('life'), '#ff6b8a'); JINGLES.life();
      } else {
        S.score += 500; say(it.x + 10, it.y, '+500', '#ffd34d'); snd(880, .25, 'square', 1760, .06);
      }
      burst(it.x + 10, it.y + 10, '#fff', 12, 140);
    }
  }
}

function checkCheckpoint() {
  const cp = S.checkpoint;
  if (cp && !cp.hit && S.p.x > cp.x - 10) {
    cp.hit = true; JINGLES.check();
    burst(cp.x + 8, 12 * T - 64, '#5cf2c8', 16, 160); say(cp.x + 8, 12 * T - 80, t('checkpoint'), '#5cf2c8');
  }
}

// Entrer dans la fusée termine le niveau (bonus de temps).
function checkRocket() {
  const r = S.rocket, p = S.p;
  if (r.show && r.y >= r.ty && p.x + p.w > r.x + 8 && p.x < r.x + r.w - 8 && p.y + p.h > r.y + 60 && p.y < r.y + r.h) { // (pas par-dessous : niveau secret vertical)
    S.state = 'win'; S.winT = 0; r.go = true;
    for (const q of S.players) if (q.p) q.p.hidden = true; // toute l'équipe embarque
    S.score += 1000 + Math.max(0, 300 - Math.floor(S.timer)) * 10;
    music(null); JINGLES.win();
  }
}

// La caméra suit le joueur horizontalement (en coop : le milieu des deux joueurs).
export function camera(dt) {
  const { cam, view } = S, ps = alive().map(q => q.p);
  const want = S.coop && ps.length ? ps.reduce((a, p) => a + p.x + p.w / 2, 0) / ps.length - view.w / 2 : S.players[0].p.x - (view.anchor ?? view.w * .38);
  const tx = Math.max(0, Math.min(S.COLS * T - view.w, want));
  cam.x += (tx - cam.x) * Math.min(1, dt * 6);
  if (S.secret) { // niveau secret vertical : la caméra suit aussi en hauteur
    const ys = ps.length ? ps.map(p => p.y + p.h / 2) : [S.players[0].p.y + 15], my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const ty = Math.max(0, Math.min(S.ROWS * T - view.h, my - view.h * .55));
    cam.y += (ty - cam.y) * Math.min(1, dt * 6);
  } else cam.y = ROWS * T - view.h;
}
