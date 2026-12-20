// Écrans de choix (héros, arme, boutique) : tout doit tenir à l'écran, sans défiler (bêta).
// On essaie plusieurs nombres de colonnes, cartes en largeur (image à gauche) ou en hauteur
// (image au-dessus), et on garde la mise en page qui permet les plus grandes cartes (--k).
import { FEATURES } from '../config.js';
import { $ } from '../utils.js';

const sel = $('sel');
const MIN = .5;

// La grille visible déborde-t-elle (en hauteur, ou une carte trop étroite pour son texte) ?
function over(g) {
  if (sel.scrollHeight > sel.clientHeight + 1 || g.scrollHeight > g.clientHeight + 1) return true;
  for (const b of g.children) if (!b.hidden && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)) return true;
  return false;
}

function set(g, cols, v, k) {
  sel.classList.toggle('v', v);
  sel.style.setProperty('--k', k);
  g.style.setProperty('--cols', cols);
}

// Plus grand k (par pas de .05) qui tient pour cette mise en page, ou 0
function best(g, cols, v) {
  set(g, cols, v, MIN); if (over(g)) return 0;
  let lo = MIN, hi = 1;
  set(g, cols, v, 1); if (!over(g)) return 1;
  while (hi - lo > .05) { const m = (lo + hi) / 2; set(g, cols, v, m); if (over(g)) hi = m; else lo = m; }
  return lo;
}

export function fitSel() {
  if (!FEATURES.ux || sel.hidden) return;
  const g = [...sel.querySelectorAll('#heroes,#weapons,#shop,#perks')].find(e => !e.hidden);
  if (!g) return;
  sel.classList.add('fit'); sel.classList.remove('nodesc');
  const cards = [...g.children].filter(b => !b.hidden && b.id !== 'shopBack' && b.id !== 'shopGo').length;
  // nombres de colonnes utiles (un par nombre de rangées), en commençant par le plus « naturel »
  const want = Math.max(1, Math.min(cards, Math.round(g.clientWidth / 190)));
  const colsList = [...new Set(Array.from({ length: cards }, (_, i) => Math.ceil(cards / Math.ceil(cards / (i + 1)))))]
    .filter(c => g.id !== 'shop' || c >= 2 || cards < 2)
    .sort((a, b) => Math.abs(a - want) - Math.abs(b - want));
  let pick = null;
  for (const nodesc of [false, true]) {
    sel.classList.toggle('nodesc', nodesc); // dernier recours : on cache les descriptions
    for (const cols of colsList) for (const v of [false, true]) {
      const k = best(g, cols, v);
      if (k && (!pick || k > pick.k + .001)) pick = { cols, v, k };
    }
    if (pick) break;
  }
  if (!pick) { sel.classList.remove('fit', 'v', 'nodesc'); return; } // écran minuscule : on laisse défiler
  set(g, pick.cols, pick.v, pick.k);
  sel.scrollTop = 0;
}

export function initFit() {
  if (!FEATURES.ux) return;
  new ResizeObserver(() => fitSel()).observe(sel);
  if (document.fonts) document.fonts.ready.then(fitSel);
}
