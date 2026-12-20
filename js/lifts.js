// Plateformes mobiles : elles bougent selon le chrono du niveau (le téléphone 2 les calcule donc
// lui-même), et portent le héros posé dessus. On les traverse par en dessous.
import { S } from './state.js';

// Nouvelle position de chaque plateforme, et son déplacement depuis l'image précédente
export function updateLifts() {
  for (const l of S.lifts) {
    const a = l.f * S.timer + l.ph, x = l.x0 + l.ax * Math.sin(a), y = l.y0 + l.ay * Math.sin(a);
    l.dx = x - l.x; l.dy = y - l.y; l.x = x; l.y = y;
  }
}

const over = (p, l) => p.x + p.w > l.x + 2 && p.x < l.x + l.w - 2;

// Avant le déplacement du héros : la plateforme sur laquelle il est posé l'emmène avec elle
export function carry(p) {
  const l = p.lift;
  if (!l) return;
  if (!over(p, l) || p.vy < 0) { p.lift = null; return; }
  p.x += l.dx; p.y = l.y - p.h;
}

// Après le déplacement : le héros qui tombe sur une plateforme s'y pose
// (bottom : bas du héros avant son déplacement)
export function land(p, bottom) {
  p.lift = null;
  if (p.vy < 0) return;
  for (const l of S.lifts) {
    if (!over(p, l)) continue;
    if (bottom <= l.y + Math.max(6, 2 - l.dy) && p.y + p.h >= l.y) {
      p.y = l.y - p.h; p.vy = 0; p.on = true; p.lift = l; return;
    }
  }
}
