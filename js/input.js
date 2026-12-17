// Commandes du joueur : clavier et boutons tactiles.
import { S } from './state.js';
import { $ } from './utils.js';

// Touches maintenues, une série par joueur. « keys » désigne celle du joueur courant.
const mk = () => ({ left: false, right: false, jump: false, fire: false });
const sets = [mk(), mk()];
const jumpEdge = [false, false]; // vrai au moment précis où Saut est enfoncé
export let keys = sets[0];

// Clavier → action (QWERTY et AZERTY). Le clavier et l'écran tactile pilotent le joueur 1.
export const KM = {
  ArrowLeft:'left', KeyA:'left', KeyQ:'left',
  ArrowRight:'right', KeyD:'right',
  Space:'jump', ArrowUp:'jump', KeyW:'jump', KeyZ:'jump',
  KeyX:'fire', KeyK:'fire', KeyJ:'fire'
};

// Change de joueur courant : S.p, S.H, S.ammo… et keys suivent.
export function use(i) {
  S.cur = i;
  keys = sets[i];
}
export const keysOf = i => sets[i];

// Renvoie vrai une seule fois par appui sur Saut (joueur courant).
export function takeJump() {
  const j = jumpEdge[S.cur];
  jumpEdge[S.cur] = false;
  return j;
}

// nombre d'appuis sur Saut et sur Tir (envoyés au téléphone 1 en jeu à 2 téléphones :
// un appui très bref, entre deux envois, n'est ainsi pas perdu)
export const jumps = [0, 0], shots = [0, 0];
export function press(k, i = 0) {
  if (k === 'jump' && !sets[i].jump) { jumpEdge[i] = true; jumps[i]++; }
  if (k === 'fire' && !sets[i].fire) shots[i]++;
  sets[i][k] = true;
}
// Saut venu de l'autre téléphone
export function remoteJump(i) { jumpEdge[i] = true; }

// Bouton tactile maintenu (plusieurs doigts gérés)
function hold(id, k) {
  const el = $(id), ids = new Set();
  const up = e => {
    ids.delete(e.pointerId);
    if (!ids.size) { sets[0][k] = false; el.classList.remove('on'); }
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
  addEventListener('keyup', e => { const k = KM[e.code]; if (k) sets[0][k] = false; });
  addEventListener('blur', () => { for (const t of sets) for (const k in t) t[k] = false; });

  hold('bl', 'left'); hold('br', 'right'); hold('jump', 'jump'); hold('fire', 'fire');

  // Interface tactile : écran tactile détecté ou premier toucher
  const touchUI = () => document.body.classList.add('touch');
  if (matchMedia('(pointer:coarse)').matches) touchUI();
  addEventListener('touchstart', touchUI, { once: true, passive: true });
  $('stage').addEventListener('contextmenu', e => e.preventDefault());
  $('ctrl').addEventListener('contextmenu', e => e.preventDefault());
}
