// Décor de fond animé (bêta, FEATURES.parallax) : châteaux de l'espace, satellites et étoiles filantes.
// Dessiné par drawBg (world.js) entre la planète et les collines, avec sa propre vitesse de parallaxe.
// Tout est tiré de hash() à partir de la position : le même endroit du niveau montre toujours le même décor.
import { S } from '../state.js';
import { hash } from '../utils.js';
import { ctx } from './canvas.js';

const CASTLE_PAR = .12, CASTLE_GAP = 640; // châteaux : défilent 8 fois moins vite que le niveau, un emplacement tous les 640 px
const SAT_PAR = .05;                      // satellites : encore plus loin
let lastT = 0;
const meteors = [];                       // étoiles filantes en cours

// Couleur hexadécimale (#rrggbb) éclaircie (k > 0) ou assombrie (k < 0)
function shade(hex, k) {
  const n = parseInt(hex.slice(1, 7), 16), f = c => Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// ---------- Châteaux de l'espace ----------

// Une tour : corps, toit pointu ou dôme, fenêtres allumées, antenne avec feu clignotant
function tower(x, base, w, h, roof, seed, col, lit) {
  ctx.fillStyle = col;
  ctx.fillRect(x, base - h, w, h);
  // créneaux
  for (let i = 0; i < w; i += 6) if ((i / 6) % 2 === 0) ctx.fillRect(x + i, base - h - 4, Math.min(4, w - i), 4);
  const top = base - h - 4;
  if (roof === 0) { // toit pointu
    ctx.beginPath(); ctx.moveTo(x - 3, top + 4); ctx.lineTo(x + w / 2, top - w * 1.1); ctx.lineTo(x + w + 3, top + 4); ctx.fill();
  } else if (roof === 1) { // dôme de verre
    ctx.beginPath(); ctx.arc(x + w / 2, top + 4, w / 2 + 2, Math.PI, 0); ctx.fill();
    ctx.fillStyle = lit + '55'; ctx.beginPath(); ctx.arc(x + w / 2, top + 4, w / 2 - 1, Math.PI, 0); ctx.fill(); ctx.fillStyle = col;
  }
  // antenne et feu
  const ay = roof === 0 ? top - w * 1.1 : roof === 1 ? top - w / 2 - 2 : top;
  ctx.fillRect(x + w / 2 - .5, ay - 10, 1.5, 10);
  if (Math.sin(S.t * 3 + seed * 9) > .3) { ctx.fillStyle = '#ff4d6d'; ctx.fillRect(x + w / 2 - 1.5, ay - 13, 4, 4); ctx.fillStyle = col; }
  // fenêtres
  ctx.fillStyle = lit;
  for (let r = 0; r < Math.floor((h - 10) / 14); r++) for (let c = 0; c < Math.floor(w / 9); c++)
    if (hash(seed * 31 + r, c * 7 + 3) < .45) ctx.fillRect(x + 3 + c * 9, base - h + 6 + r * 14, 3, 5);
  ctx.fillStyle = col;
}

// Un château : donjon et tours autour ; flottant sur un rocher (qui ondule) ou posé derrière les collines
function castle(cx, base, k, col, lit) {
  const n = 2 + Math.floor(hash(k, 11) * 3), keepW = 26 + hash(k, 12) * 14, keepH = 50 + hash(k, 13) * 40;
  const parts = [];
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, dist = keepW / 2 + 6 + Math.floor(i / 2) * 22;
    parts.push({ x: cx + side * dist - (side < 0 ? 16 : 0), w: 14 + hash(k, 20 + i) * 6, h: keepH * (.45 + hash(k, 30 + i) * .45), roof: Math.floor(hash(k, 40 + i) * 3) });
  }
  // remparts entre les tours
  const x0 = Math.min(...parts.map(p => p.x)), x1 = Math.max(...parts.map(p => p.x + p.w));
  ctx.fillStyle = col; ctx.fillRect(x0, base - keepH * .3, x1 - x0, keepH * .3);
  for (const p of parts) tower(p.x, base, p.w, p.h, p.roof, k * 13 + p.x, col, lit);
  tower(cx - keepW / 2, base, keepW, keepH, Math.floor(hash(k, 14) * 2), k * 7, col, lit);
  return [x0, x1];
}

function drawCastles(Wd, gy, ex) {
  const col = shade(S.W.hills[0], .12), lit = S.W.i === 1 ? '#ffd34d' : '#ffe9a0';
  const off = S.cam.x * CASTLE_PAR, k0 = Math.floor((off - 200) / CASTLE_GAP), k1 = Math.floor((off + Wd + 200) / CASTLE_GAP);
  ctx.save(); ctx.globalAlpha = .7;
  for (let k = k0; k <= k1; k++) {
    const kk = k + 1013 * S.level;              // d'autres châteaux à chaque niveau
    if (hash(kk, 5) > .7) continue;              // emplacement vide
    const cx = k * CASTLE_GAP + 120 + hash(kk, 6) * (CASTLE_GAP - 240) - off;
    if (Math.abs(cx - ex) < 120) continue;       // jamais devant la planète
    if (hash(kk, 7) < .45) { // château flottant sur un rocher
      const y = Math.max(110, gy * .45) + hash(kk, 8) * 40 + Math.sin(S.t * .8 + k) * 6;
      const [x0, x1] = castle(cx, y, kk, col, lit);
      ctx.fillStyle = shade(S.W.hills[0], -.1); ctx.beginPath(); ctx.moveTo(x0 - 8, y);
      const steps = 7;
      for (let i = 1; i < steps; i++) ctx.lineTo(x0 - 8 + (x1 - x0 + 16) * i / steps, y + 10 + (1 - Math.abs(i / steps - .5) * 2) * 40 + hash(kk, 50 + i) * 10);
      ctx.lineTo(x1 + 8, y); ctx.fill();
      // petits cailloux qui flottent dessous
      for (let i = 0; i < 3; i++) ctx.fillRect(cx - 20 + i * 18, y + 60 + i * 7 + Math.sin(S.t * 1.3 + i + k) * 4, 4, 4);
    } else castle(cx, gy - 60, kk, col, lit); // bas caché par les collines
  }
  ctx.restore();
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
// ex : position de la planète à l'écran (les châteaux l'évitent).
export function drawBackdrop(Wd, Hh, gy, ex) {
  drawMeteors(Wd, Hh, gy);
  drawSatellites(Wd, Hh, gy);
  drawCastles(Wd, gy, ex);
}
