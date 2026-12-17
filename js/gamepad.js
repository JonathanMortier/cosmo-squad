// Manette (Xbox ou toute manette « standard ») via l'API Gamepad.
// Interrogée à chaque image depuis la boucle principale.
//
// En jeu   : stick gauche ou croix → se déplacer, A → sauter,
//            X, B ou gâchette droite → tirer.
// Menus    : A ou Start → valider, Y → changer de héros,
//            croix ou stick → choisir dans les grilles, View → musique et sons.
// Nom      : haut/bas → changer la lettre, droite → lettre suivante,
//            gauche → effacer, A → valider.
import { S } from './state.js';
import { $ } from './utils.js';
import { keys, press } from './input.js';

// Boutons de la disposition standard (manette Xbox)
const A = 0, B = 1, X = 2, Y = 3, RT = 7, VIEW = 8, START = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const DEAD = .4;                   // zone morte du stick
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

let prev = {};                     // actions de l'image précédente
let held = { left: false, right: false, jump: false, fire: false }; // ce que la manette maintient en jeu
let repeatAt = 0;                  // répétition des flèches dans les menus
let toastTimer = 0;

const down = (gp, i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5));

// Lit toutes les manettes branchées et fusionne leurs commandes.
function read() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const a = { left: false, right: false, up: false, down: false, jump: false, fire: false, ok: false, hero: false, audio: false, any: false };
  for (const gp of pads) {
    if (!gp || !gp.connected) continue;
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    a.left  ||= down(gp, LEFT)  || ax < -DEAD;
    a.right ||= down(gp, RIGHT) || ax > DEAD;
    a.up    ||= down(gp, UP)    || ay < -DEAD;
    a.down  ||= down(gp, DOWN)  || ay > DEAD;
    a.jump  ||= down(gp, A);
    a.fire  ||= down(gp, X) || down(gp, B) || down(gp, RT);
    a.ok    ||= down(gp, A) || down(gp, START);
    a.hero  ||= down(gp, Y);
    a.audio ||= down(gp, VIEW);
    a.any = true;
  }
  return a;
}

// Simule une touche pour réutiliser les raccourcis clavier existants.
function key(code, target = window) {
  target.dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true, cancelable: true }));
}

// Flèche avec répétition quand on la garde enfoncée
function arrow(a, now) {
  const dir = a.left ? 'ArrowLeft' : a.right ? 'ArrowRight' : a.up ? 'ArrowUp' : a.down ? 'ArrowDown' : null;
  if (!dir) { repeatAt = 0; return null; }
  const wasHeld = prev.left || prev.right || prev.up || prev.down;
  if (!wasHeld) { repeatAt = now + 380; return dir; }
  if (now >= repeatAt) { repeatAt = now + 140; return dir; }
  return null;
}

// Saisie du nom façon borne d'arcade
function editName(dir) {
  const nm = $('nm'), v = nm.value.toUpperCase();
  if (dir === 'ArrowUp' || dir === 'ArrowDown') {
    const last = v.slice(-1), i = last ? LETTERS.indexOf(last) : -1, step = dir === 'ArrowUp' ? 1 : -1;
    const c = i < 0 ? 'A' : LETTERS[(i + step + LETTERS.length) % LETTERS.length];
    nm.value = (i < 0 ? v : v.slice(0, -1)) + c;
  } else if (dir === 'ArrowRight' && v.length < 12) nm.value = v + (v ? v.slice(-1) : 'A');
  else if (dir === 'ArrowLeft') nm.value = v.slice(0, -1);
}

// Libère les commandes de jeu tenues par la manette
function release() {
  for (const k in held) if (held[k]) { keys[k] = false; held[k] = false; }
}

export function pollGamepad() {
  const a = read();
  if (!a.any) { if (prev.any) release(); prev = a; return; }
  const now = performance.now(), edge = k => a[k] && !prev[k];

  if (S.state === 'play') {
    for (const k of ['left', 'right', 'jump', 'fire']) {
      if (a[k] && !held[k]) press(k);
      else if (!a[k] && held[k]) keys[k] = false;
      held[k] = a[k];
    }
    if (edge('audio')) key('KeyM');
    prev = a; return;
  }
  release();

  const sel = !$('sel').hidden, form = !$('hf').hidden && !$('msg').hidden;
  const dir = arrow(a, now);
  if (sel) {
    // grilles de héros / d'armes : déplacer le focus, A pour choisir
    const grid = S.state === 'select' ? $('heroes') : $('weapons');
    if (!grid.contains(document.activeElement)) grid.children[S.state === 'select' ? S.hero : S.wpn].focus({ preventScroll: true });
    if (dir) key(dir, document.activeElement);
    if (edge('ok')) document.activeElement.click();
  } else if (form) {
    const nm = $('nm');
    if (document.activeElement !== nm) nm.focus({ preventScroll: true });
    if (dir) editName(dir);
    if (edge('ok')) { if (!nm.value.trim()) nm.value = 'JOUEUR'; $('hf').requestSubmit(); }
  } else {
    if (edge('ok')) key('Enter');
    if (edge('hero')) key('KeyH');
  }
  if (edge('audio')) key('KeyM');
  prev = a;
}

// Petit message à la connexion / déconnexion d'une manette
function toast(text) {
  const t = $('padmsg');
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

export function initGamepad() {
  addEventListener('gamepadconnected', e => {
    document.body.classList.add('pad');
    toast('🎮 Manette connectée');
    if (e.gamepad) console.info('Manette :', e.gamepad.id);
  });
  addEventListener('gamepaddisconnected', () => {
    const any = [...(navigator.getGamepads ? navigator.getGamepads() : [])].some(g => g && g.connected);
    if (!any) document.body.classList.remove('pad');
    release();
    toast('Manette déconnectée');
  });
}
