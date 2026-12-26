// Décor de fond animé (bêta, FEATURES.parallax) : satellites et étoiles filantes ;
// avec FEATURES.castle, le château du boss au loin et la salle du château des niveaux de boss.
// Dessiné par drawBg (world.js) entre la planète et les collines, avec sa propre vitesse de parallaxe.
// Tout est tiré de hash() à partir de la position : le même endroit du niveau montre toujours le même décor.
import { S } from '../state.js';
import { hash } from '../utils.js';
import { ctx } from './canvas.js';
import { T, FEATURES } from '../config.js';

const SAT_PAR = .05;                      // satellites : encore plus loin
let lastT = 0;
const meteors = [];                       // étoiles filantes en cours

// Couleur hexadécimale (#rrggbb) éclaircie (k > 0) ou assombrie (k < 0)
function shade(hex, k) {
  const n = parseInt(hex.slice(1, 7), 16), f = c => Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ---------- Satellites ----------

function satellite(x, y, s, a, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  // panneaux solaires
  ctx.fillStyle = '#2b4f9e'; ctx.fillRect(-34, -6, 22, 12); ctx.fillRect(12, -6, 22, 12);
  ctx.fillStyle = '#5f8ef0';
  for (let i = 0; i < 3; i++) { ctx.fillRect(-33 + i * 7, -5, 6, 4); ctx.fillRect(-33 + i * 7, 1, 6, 4); ctx.fillRect(13 + i * 7, -5, 6, 4); ctx.fillRect(13 + i * 7, 1, 6, 4); }
  ctx.fillStyle = '#9aa3b8'; ctx.fillRect(-12, -1, 24, 2);
  // corps doré et antenne parabolique
  ctx.fillStyle = '#d9b44a'; ctx.fillRect(-8, -8, 16, 16);
  ctx.fillStyle = '#a8862e'; ctx.fillRect(-8, 4, 16, 4);
  ctx.fillStyle = '#e8ecf5'; ctx.beginPath(); ctx.arc(0, -12, 6, Math.PI, 0); ctx.fill(); ctx.fillRect(-.5, -18, 1.5, 6);
  if (Math.sin(S.t * 4 + seed) > .6) { ctx.fillStyle = '#5cf2c8'; ctx.fillRect(-1.5, -21, 4, 4); }
  ctx.restore();
}

function drawSatellites(Wd, Hh, gy) {
  const span = Wd + 300;
  for (let i = 0; i < 2; i++) {
    const sp = 14 + i * 9, raw = hash(i, 90) * 2000 + S.t * sp - S.cam.x * SAT_PAR;
    const x = ((raw % span) + span) % span - 150, y = Math.max(76, gy * (.14 + i * .16)) + Math.sin(S.t * .4 + i) * 8;
    satellite(x, y, .7 - i * .2, Math.sin(S.t * .3 + i * 2) * .35, i * 5);
  }
}

// ---------- Étoiles filantes ----------

function drawMeteors(Wd, Hh, gy) {
  const dt = Math.max(0, Math.min(.1, S.t - lastT)); lastT = S.t;
  if (dt > 0 && Math.random() < dt / 2.8 && meteors.length < 3) { // une toutes les 3 s environ
    const left = Math.random() < .5;
    meteors.push({ x: Wd * (.1 + Math.random() * .8), y: Math.random() * Math.max(60, gy * .35), vx: (left ? -1 : 1) * (380 + Math.random() * 260), vy: 120 + Math.random() * 120, life: 0, max: .7 + Math.random() * .5 });
  }
  for (let i = meteors.length - 1; i >= 0; i--) {
    const m = meteors[i];
    m.life += dt; m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.life > m.max) { meteors.splice(i, 1); continue; }
    const a = Math.sin(Math.PI * m.life / m.max), tx = m.x - m.vx * .14, ty = m.y - m.vy * .14;
    const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.3, `rgba(255,231,176,${a * .6})`); g.addColorStop(1, 'rgba(255,231,176,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(m.x - 1.5, m.y - 1.5, 3, 3);
  }
}

// Appelé par drawBg après la planète, avant les collines. gy : hauteur du sol à l'écran.
// ex : position de la planète à l'écran (pas utilisée pour l'instant).
// ---------- Le château du boss, au loin (FEATURES.castle) ----------
// Visible dans les 4 niveaux avant chaque boss, sur une montagne à l'horizon ; il grossit à chaque
// niveau (on s'en approche) et sa lueur devient plus forte. Il glisse d'un 5e de l'écran sur tout le niveau.
const BOSS_SCALE = [0, .4, .6, .85, 1.15]; // selon le niveau dans le monde (1 à 4)

function spireTower(x, base, w, h, col) {
  ctx.fillStyle = col; ctx.fillRect(x, base - h, w, h);
  for (let i = 0; i < w; i += 6) if ((i / 6) % 2 === 0) ctx.fillRect(x + i, base - h - 5, Math.min(4, w - i), 5);
  ctx.beginPath(); ctx.moveTo(x - 4, base - h); ctx.lineTo(x + w / 2, base - h - w * 1.6); ctx.lineTo(x + w + 4, base - h); ctx.fill();
}

function drawBossKeep(Wd, gy) {
  const d = S.level % 5; if (!d || S.secret) return;
  // plus petit sur un écran étroit (téléphone en portrait)
  const s = BOSS_SCALE[d] * Math.min(1, Wd / 820), W = S.W, acc = W.planet, col = shade(W.hills[0], -.3);
  const cx = Wd * (.42 - .2 * Math.min(1, S.cam.x / Math.max(1, S.COLS * T - Wd))), base = Math.min(gy - 40, Math.max(gy - 70 - 70 * s, (Wd < 600 ? 100 : 46) + 262 * s)); // drapeau toujours dans l'écran
  // lueur menaçante derrière
  const pulse = .85 + .15 * Math.sin(S.t * 2), r = 150 * s * pulse;
  const g = ctx.createRadialGradient(cx, base - 60 * s, 4, cx, base - 60 * s, r);
  g.addColorStop(0, acc + (d >= 3 ? '66' : '44')); g.addColorStop(1, acc + '00');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, base - 60 * s, r, 0, 7); ctx.fill();
  // montagne
  ctx.fillStyle = shade(W.hills[0], -.2); ctx.beginPath(); ctx.moveTo(cx - 230 * s - 60, gy); ctx.lineTo(cx - 60 * s, base + 4);
  ctx.lineTo(cx + 60 * s, base + 4); ctx.lineTo(cx + 230 * s + 60, gy); ctx.fill();
  // château : donjon à flèche, tours, remparts (dessiné à l'échelle s)
  ctx.save(); ctx.translate(cx, base); ctx.scale(s, s);
  spireTower(-100, 0, 22, 70, col); spireTower(78, 0, 22, 70, col);
  ctx.fillStyle = col; ctx.fillRect(-100, -40, 200, 40);
  spireTower(-62, 0, 28, 110, col); spireTower(34, 0, 28, 110, col);
  spireTower(-22, 0, 44, 160, col);
  // porte et fenêtres qui luisent
  const lit = shade(acc, .3), f = .7 + .3 * Math.sin(S.t * 3);
  ctx.fillStyle = '#000a'; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12, -22); ctx.arc(0, -22, 12, Math.PI, 0); ctx.lineTo(12, 0); ctx.fill();
  ctx.globalAlpha = f; ctx.fillStyle = lit;
  for (const [x, y] of [[-14, -140], [6, -140], [-14, -112], [6, -112], [-4, -84], [-54, -90], [-54, -64], [42, -90], [42, -64], [-93, -55], [85, -55]]) ctx.fillRect(x, y, 8, 12);
  ctx.globalAlpha = 1;
  // drapeau du boss avec une couronne, qui flotte
  const fy = -160 - 44 * 1.6, wv = Math.sin(S.t * 4) * 3;
  ctx.fillStyle = '#c9b46a'; ctx.fillRect(-1, fy - 30, 3, 32);
  ctx.fillStyle = '#d7263d'; ctx.beginPath(); ctx.moveTo(2, fy - 30); ctx.lineTo(34, fy - 24 + wv); ctx.lineTo(2, fy - 14); ctx.fill();
  ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(8, fy - 19); ctx.lineTo(8, fy - 26); ctx.lineTo(12, fy - 22); ctx.lineTo(15, fy - 27); ctx.lineTo(18, fy - 22); ctx.lineTo(22, fy - 26); ctx.lineTo(22, fy - 19); ctx.fill();
  ctx.restore();
}

export function drawBackdrop(Wd, Hh, gy, ex) {
  if (FEATURES.castle) drawBossKeep(Wd, gy);
  drawMeteors(Wd, Hh, gy);
  drawSatellites(Wd, Hh, gy);
}

// ---------- Niveaux de boss : l'intérieur d'un château de l'espace (FEATURES.castle) ----------
// Mur de pierre aux grandes fenêtres en arc (on voit l'espace dehors), bannières aux couleurs du monde,
// piliers plus proches avec des torches d'énergie, voûte au plafond. Le sol devient des dalles (castleTile).

export const castleOn = () => FEATURES.castle && S.level % 5 === 0 && !S.secret;

const WALL_PAR = .3, PILLAR_PAR = .6, WIN_GAP = 300, PIL_GAP = 300;

function bricks(x0, y0, w, h, ox, col, line) {
  ctx.fillStyle = col; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = line;
  const bh = 18, bw = 44;
  for (let r = 0, y = y0; y < y0 + h; r++, y += bh) {
    ctx.fillRect(x0, y, w, 2);
    const shift = (r % 2 ? bw / 2 : 0) - (ox % bw);
    for (let x = x0 + shift - bw; x < x0 + w; x += bw) ctx.fillRect(Math.round(x), y, 2, bh);
  }
}

function archPath(x, top, w, bottom) {
  ctx.beginPath(); ctx.moveTo(x, bottom); ctx.lineTo(x, top + w / 2); ctx.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, bottom); ctx.closePath();
}

export function drawHall(Wd, Hh, gy) {
  const W = S.W, wall = shade(W.body, -.6), line = shade(W.body, -.75), trim = shade(W.body, -.35), acc = W.planet;
  // mur du fond
  const ow = S.cam.x * WALL_PAR;
  bricks(0, 0, Wd, Hh, ow, wall, line);
  // grandes fenêtres : l'espace dehors (ciel du monde, étoiles, et la planète dans l'une d'elles)
  const wTop = Math.max(70, gy * .18), wBot = gy - 70, ww = 110;
  for (let k = Math.floor((ow - ww) / WIN_GAP); k <= Math.floor((ow + Wd) / WIN_GAP); k++) {
    const x = k * WIN_GAP + 95 - ow;
    ctx.save(); archPath(x, wTop, ww, wBot); ctx.clip();
    const g = ctx.createLinearGradient(0, wTop, 0, wBot); g.addColorStop(0, W.sky[0]); g.addColorStop(1, W.sky[2]);
    ctx.fillStyle = g; ctx.fillRect(x, wTop, ww, wBot - wTop);
    for (let i = 0; i < 26; i++) { const sx = x + hash(k, i) * ww, sy = wTop + hash(i, k + 3) * (wBot - wTop);
      ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(S.t * 1.5 + i)); ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy, 1.6, 1.6); }
    ctx.globalAlpha = 1;
    if (((k % 3) + 3) % 3 === 1) { ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(x + ww * .62, wTop + (wBot - wTop) * .38, 24, 0, 7); ctx.fill();
      ctx.fillStyle = '#0006'; ctx.beginPath(); ctx.arc(x + ww * .62 + 9, wTop + (wBot - wTop) * .38 + 5, 24, 0, 7); ctx.fill(); }
    // reflet sur la vitre
    ctx.fillStyle = '#ffffff10'; ctx.beginPath(); ctx.moveTo(x + 10, wBot); ctx.lineTo(x + 40, wTop); ctx.lineTo(x + 58, wTop); ctx.lineTo(x + 28, wBot); ctx.fill();
    ctx.restore();
    // encadrement et croisillons
    ctx.strokeStyle = trim; ctx.lineWidth = 8; archPath(x, wTop, ww, wBot); ctx.stroke();
    ctx.fillStyle = trim; ctx.fillRect(x + ww / 2 - 2, wTop + 6, 4, wBot - wTop); ctx.fillRect(x, wTop + ww / 2 + (wBot - wTop - ww / 2) * .45, ww, 4);
    ctx.fillRect(x - 10, wBot, ww + 20, 8); // rebord
  }
  // voûte : arcs sombres au plafond
  const oc = S.cam.x * PILLAR_PAR;
  ctx.fillStyle = line; ctx.fillRect(0, 0, Wd, 26);
  ctx.strokeStyle = shade(W.body, -.5); ctx.lineWidth = 10;
  for (let k = Math.floor((oc - PIL_GAP) / PIL_GAP); k <= Math.floor((oc + Wd) / PIL_GAP) + 1; k++) {
    const x = k * PIL_GAP - oc; ctx.beginPath(); ctx.arc(x + PIL_GAP / 2, 26, PIL_GAP / 2, 0, Math.PI); ctx.stroke();
  }
  // piliers plus proches, avec une torche d'énergie
  for (let k = Math.floor((oc - 60) / PIL_GAP); k <= Math.floor((oc + Wd) / PIL_GAP) + 1; k++) {
    const x = k * PIL_GAP - oc - 22;
    ctx.fillStyle = shade(W.body, -.45); ctx.fillRect(x, 20, 44, gy - 20);
    ctx.fillStyle = shade(W.body, -.3); ctx.fillRect(x + 6, 20, 6, gy - 20);
    ctx.fillStyle = shade(W.body, -.6); ctx.fillRect(x + 34, 20, 10, gy - 20);
    ctx.fillStyle = trim; ctx.fillRect(x - 6, 20, 56, 12); ctx.fillRect(x - 6, gy - 14, 56, 14);
    // bannière accrochée au pilier, qui ondule un peu ; emblème : un œil de Glorb
    const bx = x + 6, by = 34, bh = Math.max(60, Math.min(130, gy * .3)), sw = Math.sin(S.t * 1.4 + k) * 3;
    ctx.fillStyle = shade(acc, -.25); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 32, by); ctx.lineTo(bx + 32 + sw, by + bh); ctx.lineTo(bx + 16 + sw, by + bh - 14); ctx.lineTo(bx + sw, by + bh); ctx.fill();
    ctx.fillStyle = shade(acc, .35); ctx.fillRect(bx, by + 6, 32, 4);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx + 16 + sw * .5, by + bh * .45, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#120d33'; ctx.beginPath(); ctx.arc(bx + 16 + sw * .5, by + bh * .45, 4, 0, 7); ctx.fill();
    // torche
    const ty = Math.max(by + bh + 40, gy * .62), f = .8 + .2 * Math.sin(S.t * 13 + k * 3) + .1 * Math.sin(S.t * 31 + k);
    ctx.fillStyle = '#6b5a3a'; ctx.fillRect(x + 16, ty, 12, 16); ctx.fillRect(x + 12, ty, 20, 4);
    const fg = ctx.createRadialGradient(x + 22, ty - 6, 2, x + 22, ty - 6, 46 * f);
    fg.addColorStop(0, acc + 'aa'); fg.addColorStop(1, acc + '00'); ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(x + 22, ty - 6, 46 * f, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.moveTo(x + 15, ty); ctx.quadraticCurveTo(x + 22, ty - 26 * f, x + 29, ty); ctx.fill();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.moveTo(x + 18, ty); ctx.quadraticCurveTo(x + 22, ty - 15 * f, x + 26, ty); ctx.fill();
  }
}

// Sol des niveaux de boss : grandes dalles de pierre, bordure du haut plus claire. Renvoie true si dessiné.
export function castleTile(x, y, top, tx, ty) {
  const W = S.W;
  ctx.fillStyle = shade(W.body, -.35); ctx.fillRect(x, y, T + .5, T + .5);
  ctx.fillStyle = shade(W.body, -.55); ctx.fillRect(x, y + T - 2, T + .5, 2);
  if ((tx + ty) % 2 === 0) ctx.fillRect(x + T - 2, y, 2, T);
  if (hash(tx, ty) > .7) { ctx.fillStyle = shade(W.body, -.45); ctx.fillRect(x + 6, y + 12, 10, 3); }
  if (top) { ctx.fillStyle = W.top2; ctx.fillRect(x, y, T + .5, 6); ctx.fillStyle = shade(W.planet, -.2); ctx.fillRect(x, y + 6, T + .5, 3); }
  return true;
}
