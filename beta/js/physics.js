// Déplacement avec collisions contre les cases solides, et petits effets visuels.
import { T } from './config.js';
import { S } from './state.js';
import { solid } from './level.js';

// Déplace une entité {x, y, w, h, vx, vy} : d'abord en x, puis en y.
// Renvoie si elle a touché un mur, et la case frappée par la tête.
export function move(e, dt) {
  let wall = false, head = null;
  e.on = false;
  e.x += e.vx * dt;
  let y0 = Math.floor(e.y / T), y1 = Math.floor((e.y + e.h - .01) / T), x0 = Math.floor(e.x / T), x1 = Math.floor((e.x + e.w - .01) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) {
    if (e.vx > 0) e.x = tx * T - e.w - .01; else if (e.vx < 0) e.x = (tx + 1) * T + .01;
    e.vx = 0; wall = true;
  }
  e.y += e.vy * dt;
  y0 = Math.floor(e.y / T); y1 = Math.floor((e.y + e.h - .01) / T); x0 = Math.floor(e.x / T); x1 = Math.floor((e.x + e.w - .01) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) {
    if (e.vy > 0) { e.y = ty * T - e.h; e.on = true; }
    else if (e.vy < 0) { e.y = (ty + 1) * T; const cx = Math.floor((e.x + e.w / 2) / T); head = solid(cx, ty) ? [cx, ty] : [tx, ty]; }
    e.vy = 0;
  }
  return { wall, head };
}

// Gerbe de particules
export function burst(x, y, c, n = 8, sp = 120) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, v = sp * (.4 + Math.random());
    S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .6 + Math.random() * .4, c, s: 2 + Math.random() * 3 });
  }
}

// Texte flottant (+200, +1 VIE…)
export function say(x, y, s, c = '#fff') {
  S.texts.push({ x, y, s, c, life: 1.1 });
}
