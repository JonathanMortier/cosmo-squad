// Commandes du joueur : clavier et boutons tactiles.
import { S } from './state.js';
import { $ } from './utils.js';

// Touches maintenues
export const keys = { left: false, right: false, jump: false, fire: false };
let jumpEdge = false; // vrai au moment précis où Saut est enfoncé

// Clavier → action (QWERTY et AZERTY)
export const KM = {
  ArrowLeft:'left', KeyA:'left', KeyQ:'left',
  ArrowRight:'right', KeyD:'right',
  Space:'jump', ArrowUp:'jump', KeyW:'jump', KeyZ:'jump',
  KeyX:'fire', KeyK:'fire', KeyJ:'fire'
};

// Renvoie vrai une seule fois par appui sur Saut.
export function takeJump() {
  const j = jumpEdge;
  jumpEdge = false;
  return j;
}

export function press(k) {
  if (k === 'jump' && !keys.jump) jumpEdge = true;
  keys[k] = true;
}

// Bouton tactile maintenu (plusieurs doigts gérés)
function hold(id, k) {
  const el = $(id), ids = new Set();
  const up = e => {
    ids.delete(e.pointerId);
    if (!ids.size) { keys[k] = false; el.classList.remove('on'); }
  };
  el.addEventListener('pointerdown', e => { e.preventDefault(); ids.add(e.pointerId); press(k); el.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, up);
}

// Grise le bouton Tir quand il n'a pas d'effet
export function setFireEnabled(on) {
  $('fire').classList.toggle('off', !on);
}

export function initInput() {
  addEventListener('keydown', e => {
    if (e.target === $('nm')) return; // saisie du nom
    const k = KM[e.code];
    if (S.state === 'play' && k) { e.preventDefault(); press(k); }
  });
  addEventListener('keyup', e => { const k = KM[e.code]; if (k) keys[k] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  hold('bl', 'left'); hold('br', 'right'); hold('jump', 'jump'); hold('fire', 'fire');

  // Interface tactile : écran tactile détecté ou premier toucher
  const touchUI = () => document.body.classList.add('touch');
  if (matchMedia('(pointer:coarse)').matches) touchUI();
  addEventListener('touchstart', touchUI, { once: true, passive: true });
  $('stage').addEventListener('contextmenu', e => e.preventDefault());
  $('ctrl').addEventListener('contextmenu', e => e.preventDefault());
}
