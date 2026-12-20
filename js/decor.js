// Éléments de décor (bêta) : ressorts, pics, plateformes friables et zones de basse gravité.
// Ils sont placés par buildLevel (voir level.js) ; ce module gère leur effet sur le héros.
import { T } from './config.js';
import { S } from './state.js';
import { burst } from './physics.js';
import { snd } from './audio.js';
import { hurt } from './combat.js';

export const SPRING_VY = 880;     // élan donné par un ressort (le héros monte presque en haut de l'écran)
export const CRUMBLE_T = .5;      // temps entre le premier pas sur une plateforme friable et sa chute
export const CRUMBLE_BACK = 5;    // temps avant qu'elle ne réapparaisse

// Le héros est-il dans une zone de basse gravité ?
export const lowGrav = p => S.zones.some(z => p.x + p.w > z.x0 && p.x < z.x1);

// Après le déplacement du héros : ressorts et pics.
// vy0 : vitesse verticale avant le déplacement (le héros tombait-il ?)
export function decorPlayer(p, vy0) {
  const feet = p.y + p.h;
  // ressort : on rebondit dessus en tombant ou en marchant dessus
  for (const s of S.springs) {
    if (p.x + p.w <= s.x + 3 || p.x >= s.x + s.w - 3) continue;
    if (feet < s.y || feet > s.y + s.h + 1 || (vy0 < 0 && !p.on)) continue;
    p.vy = -SPRING_VY; p.boost = true; p.on = false; p.coy = 0; p.jb = 0; p.lift = null;
    p.airJ = S.H.air || 0; p.dashOK = true; s.sq = .25;
    snd(260, .25, 'square', 1200, .06); burst(s.x + s.w / 2, s.y, '#ffd34d', 10, 120);
    return;
  }
  // pics : posés sur le sol (ligne 11) ; ils font perdre une vie et font rebondir le héros
  if (feet > 12 * T - 12 && feet <= 12 * T + 1) {
    const a = Math.floor((p.x + 5) / T), b = Math.floor((p.x + p.w - 5) / T);
    for (let tx = a; tx <= b; tx++) if (S.grid[11][tx] === '^') {
      p.vy = -420; p.on = false;
      burst(p.x + 10, feet, '#e8e4ff', 8, 120);
      hurt();
      return;
    }
  }
}

// Plateformes friables : le héros qui s'y pose les fait trembler, puis elles tombent et
// reviennent un peu plus tard. Les cases changées partent au téléphone 2 par S.mods.
const set = (x, y, c) => { S.grid[y][x] = c; S.mods.push([x, y, c]); };

export function stepOn(p) {
  if (!p.on || !S.crumbles) return;
  const ty = Math.floor((p.y + p.h + 1) / T), a = Math.floor((p.x + 1) / T), b = Math.floor((p.x + p.w - 1) / T);
  if (!S.grid[ty]) return;
  for (let tx = a; tx <= b; tx++) if (S.grid[ty][tx] === 'C') {
    set(tx, ty, 'c'); S.crumbles.push({ x: tx, y: ty, t: CRUMBLE_T, gone: false });
    snd(140, .12, 'triangle', 90, .04);
  }
}

export function updateCrumbles(dt) {
  if (!S.crumbles || !S.crumbles.length) return;
  for (const c of S.crumbles) {
    if ((c.t -= dt) > 0) continue;
    if (!c.gone) { // elle tombe
      set(c.x, c.y, ' '); c.gone = true; c.t = CRUMBLE_BACK;
      burst(c.x * T + 16, c.y * T + 10, '#9b8f7a', 10, 90);
    } else { // elle revient, sauf si quelqu'un est à sa place
      const x0 = c.x * T, y0 = c.y * T, busy = e => e && e.x < x0 + T && e.x + e.w > x0 && e.y < y0 + T && e.y + e.h > y0;
      if (S.players.some(q => busy(q.p)) || S.enemies.some(e => !e.dead && busy(e))) { c.t = .3; continue; }
      set(c.x, c.y, 'C'); c.done = true;
      burst(x0 + 16, y0 + 10, '#cfc9e6', 6, 50);
    }
  }
  S.crumbles = S.crumbles.filter(c => !c.done);
}

// Ressorts : petite animation d'écrasement
export function updateSprings(dt) {
  for (const s of S.springs) s.sq = Math.max(0, (s.sq || 0) - dt);
}
