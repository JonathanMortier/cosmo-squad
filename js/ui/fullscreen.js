// Plein écran (bêta) : bouton à côté du son, ou touche F.
// L'iPhone ne permet pas le plein écran dans Safari : le bouton explique comment ajouter
// le jeu à l'écran d'accueil, d'où il s'ouvre sans barres (voir les balises dans index.html).
import { $ } from '../utils.js';
import { t, onLang } from '../i18n.js';

const de = document.documentElement;
const can = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
// déjà ouvert depuis l'écran d'accueil (application installée) : rien à faire
const standalone = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;

let tipTimer = 0;
function tip(text) {
  const m = $('padmsg');
  m.textContent = text; m.hidden = false; m.classList.add('long');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => { m.hidden = true; m.classList.remove('long'); }, 6000);
}

export function toggleFullscreen() {
  if (!can()) { tip(t('fsIos')); return; }
  if (isFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else {
    const p = (de.requestFullscreen || de.webkitRequestFullscreen).call(de, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(() => {});
  }
}

function paint() {
  const b = $('fsb'), on = isFs();
  document.body.classList.toggle('fs', on);
  b.dataset.on = on ? 1 : 0;
  b.setAttribute('aria-label', t(on ? 'fsExit' : 'fsEnter'));
  b.title = b.getAttribute('aria-label');
}

export function initFullscreen() {
  const b = $('fsb');
  if (standalone()) return; // le bouton reste caché
  b.hidden = false;
  b.addEventListener('click', () => { toggleFullscreen(); b.blur(); });
  document.addEventListener('fullscreenchange', paint);
  document.addEventListener('webkitfullscreenchange', paint);
  addEventListener('keydown', e => {
    if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; // on tape son nom
    e.preventDefault(); toggleFullscreen();
  });
  paint(); onLang(paint);
}
