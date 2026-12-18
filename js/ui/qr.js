// QR code de l'écran d'accueil : permet d'ouvrir le jeu sur un téléphone.
import qrcode from '../vendor/qrcode.mjs';
import { $ } from '../utils.js';
import { t, onLang } from '../i18n.js';

// Adresse publique du jeu (GitHub Pages)
const SITE = 'https://jonathanmortier.github.io/cosmo-squad/';

// Adresse de la page actuelle si elle est publique, sinon celle du site.
export function gameUrl() {
  const l = location;
  const isPublicPage = /^https?:$/.test(l.protocol) && window.top === window &&
    !/^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(l.hostname);
  return isPublicPage ? l.origin + l.pathname : SITE;
}

let built = false;

// Dessine le QR code d'un texte (une adresse) dans un canvas.
export function drawQR(c, url) {
  const qr = qrcode(0, 'M'); // taille automatique, correction d'erreur moyenne
  qr.addData(url);
  qr.make();
  const n = qr.getModuleCount(), quiet = 2, cell = 4, size = (n + quiet * 2) * cell;
  c.width = size; c.height = size;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
  x.fillStyle = '#0d0a24';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++)
    if (qr.isDark(r, k)) x.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
}

function build() {
  const url = gameUrl(), c = $('qrc');
  drawQR(c, url);
  c.setAttribute('aria-label', t('qrTo', url));
  onLang(() => c.setAttribute('aria-label', t('qrTo', url)));
  $('qr').title = url;
  built = true;
}

export function showQR(on) {
  if (on && !built) {
    try { build(); } catch (e) { return; }
  }
  $('qr').hidden = !on;
}
