// Canevas de jeu et adaptation à la taille de l'écran.
import { S } from '../state.js';
import { $ } from '../utils.js';

export const cv = $('c');
export const ctx = cv.getContext('2d');

export const dpr = () => Math.min(devicePixelRatio || 1, 2);

// Rectangle arrondi (avec repli pour les vieux navigateurs)
export function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
}

// La vue fait toujours 448 px logiques de haut (14 cases) ; la largeur suit l'écran (min 420).
export function resize() {
  const r = $('stage').getBoundingClientRect(), d = dpr();
  if (r.width < 2 || r.height < 2) return;
  cv.width = Math.round(r.width * d);
  cv.height = Math.round(r.height * d);
  let s = r.height / 448;
  if (r.width / s < 420) s = r.width / 420;
  S.view = { s, w: r.width / s, h: r.height / s };
  anchor();
}

// Où la caméra place le héros (bord gauche, en pixels de jeu).
// Sur téléphone en paysage : juste à droite des boutons ◀ ▶ (posés sur le jeu) ; sinon à 38 % de la largeur.
export function anchor() {
  const v = S.view, br = $('br'), r = $('stage').getBoundingClientRect();
  // bouton pause : en haut à droite, juste sous la barre d'infos (sur 2 lignes si l'écran est étroit)
  $('stage').style.setProperty('--hud', Math.round((v.w < 560 ? 64 : 40) * v.s) + 'px');
  $('stage').style.setProperty('--hudx', Math.round(12 * v.s) + 'px');
  v.anchor = v.w * .38;
  if (!document.body.classList.contains('touch') || innerHeight > innerWidth || !br) return;
  const b = br.getBoundingClientRect();
  if (b.width) v.anchor = Math.min(v.w * .6, (b.right + 10 - r.left) / v.s);
}

export function initCanvas() {
  new ResizeObserver(resize).observe($('stage'));
  new ResizeObserver(anchor).observe($('ctrl')); // les boutons tactiles apparaissent au 1er toucher
}
