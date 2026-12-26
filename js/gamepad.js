// Manette (Xbox ou toute manette « standard ») via l'API Gamepad.
// Interrogée à chaque image depuis la boucle principale.
//
// En jeu   : stick gauche ou croix → se déplacer, A → sauter,
//            X, B ou gâchette droite → tirer.
// Coop     : une seule manette → joueur 2 (le joueur 1 joue au clavier) ;
//            deux manettes → la 1re pour le joueur 1, la 2e pour le joueur 2.
// Menus    : A ou Start → valider, Y → changer de héros,
//            croix ou stick → choisir dans les grilles, View → musique et sons.
//            Bêta (padMenu) : X valide aussi, Y revient en arrière au choix de
//            l'arme et dans la boutique ; croix lue aussi sur les manettes
//            « non standard » (axes 6 et 7, fréquent sur téléphone).
// Nom      : haut/bas → changer la lettre, droite → lettre suivante,
//            gauche → effacer, A → valider.
import { S } from './state.js';
import { $ } from './utils.js';
import { keysOf, press } from './input.js';
import { t } from './i18n.js';
import { FEATURES } from './config.js';

// Boutons de la disposition standard (manette Xbox)
const A = 0, B = 1, X = 2, Y = 3, RT = 7, VIEW = 8, START = 9, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const DEAD = .4;                   // zone morte du stick
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

let prev = {};                     // actions de l'image précédente (menus)
const mkHeld = () => ({ left: false, right: false, jump: false, fire: false });
const held = [mkHeld(), mkHeld()]; // ce que les manettes maintiennent en jeu, par joueur
let repeatAt = 0;                  // répétition des flèches dans les menus
let toastTimer = 0;

const down = (gp, i) => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5));

const blank = () => ({ left: false, right: false, up: false, down: false, jump: false, fire: false, ok: false, hero: false, audio: false, pause: false, any: false });
let wasPlay = false;               // pour ne pas tirer/sauter avec le bouton qui a validé le menu

// Manettes branchées, dans l'ordre de branchement
const connected = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected);

// Croix rapportée autrement que par les boutons 12 à 15 (manettes « non standard »,
// fréquent sur téléphone) : axes 6/7, ou axe 9 en « chapeau » (repos vers 1,29 ;
// haut −1, droite −0,43, bas 0,14, gauche 0,71). On note la valeur de repos de chaque
// axe la 1re fois qu'on le voit, pour ne pas prendre une gâchette au repos (−1) pour une flèche.
const rest = {};
function hatOf(gp) {
  if (gp.mapping === 'standard') return [0, 0];
  const r = rest[gp.index] ||= [...gp.axes];
  let x = 0, y = 0;
  if (gp.axes.length >= 8 && Math.abs(r[6] || 0) < .2 && Math.abs(r[7] || 0) < .2) { x = gp.axes[6] || 0; y = gp.axes[7] || 0; }
  const h = gp.axes[9];
  if (h !== undefined && (r[9] || 0) > 1.1 && h <= 1.05) {
    const a = Math.round((h + 1) / (2 / 7)) % 8; // 0 haut, 1 haut-droite, 2 droite… 7 haut-gauche
    x = [0, 1, 1, 1, 0, -1, -1, -1][a]; y = [-1, -1, 0, 1, 1, 1, 0, -1][a];
  }
  return [x, y];
}

// Lit des manettes et fusionne leurs commandes.
function read(pads) {
  const a = blank();
  for (const gp of pads) {
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
    const [hx, hy] = FEATURES.padMenu ? hatOf(gp) : [0, 0];
    a.left  ||= down(gp, LEFT)  || ax < -DEAD || hx < -DEAD;
    a.right ||= down(gp, RIGHT) || ax > DEAD  || hx > DEAD;
    a.up    ||= down(gp, UP)    || ay < -DEAD || hy < -DEAD;
    a.down  ||= down(gp, DOWN)  || ay > DEAD  || hy > DEAD;
    a.jump  ||= down(gp, A);
    a.fire  ||= down(gp, X) || down(gp, B) || down(gp, RT);
    a.ok    ||= down(gp, A) || down(gp, START) || (FEATURES.padMenu && down(gp, X));
    a.hero  ||= down(gp, Y);
    a.audio ||= down(gp, VIEW);
    a.pause ||= down(gp, START);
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

// Libère les commandes de jeu tenues par les manettes
function release() {
  held.forEach((h, i) => { for (const k in h) if (h[k]) { keysOf(i)[k] = false; h[k] = false; } });
}

// Quelles manettes pilotent chaque joueur
function route(pads) {
  if (!S.coop || S.net) return [pads, []]; // à 2 téléphones, chaque téléphone a son joueur 1 local
  if (pads.length >= 2) return [[pads[0]], pads.slice(1)];
  return [[], pads];
}

export function pollGamepad() {
  const pads = connected(), a = read(pads);
  if (!a.any) { if (prev.any) release(); prev = a; return; }
  document.body.classList.add('pad'); // surbrillance des cartes même après un toucher (voir style.css)
  const now = performance.now(), edge = k => a[k] && !prev[k];

  if (S.state === 'play') {
    const fresh = !wasPlay && FEATURES.padMenu; wasPlay = true;
    route(pads).forEach((list, i) => {
      if (i >= S.players.length) return;
      const r = read(list), h = held[i], ks = keysOf(i);
      for (const k of ['left', 'right', 'jump', 'fire']) {
        // en arrivant en jeu, un bouton encore tenu (celui qui a validé) ne compte qu'une fois relâché
        if (fresh && (k === 'jump' || k === 'fire')) { h[k] = r[k]; continue; }
        if (r[k] && !h[k]) press(k, i);
        else if (!r[k] && h[k]) ks[k] = false;
        h[k] = r[k];
      }
    });
    if (edge('audio')) key('KeyM');
    if (edge('pause')) key('KeyP'); // Start : pause
    prev = a; return;
  }
  wasPlay = false;
  release();

  const sel = !$('sel').hidden, form = !$('hf').hidden && !$('msg').hidden;
  const dir = arrow(a, now);
  if (sel) {
    // grilles de héros / d'armes : déplacer le focus, A pour choisir
    const grid = ['heroes', 'shop', 'perks', 'weapons'].map($).find(g => !g.hidden) || $('weapons');
    if (!grid.contains(document.activeElement)) (grid.children[grid.id === 'heroes' ? S.hero : grid.id === 'perks' ? 0 : S.wpn] || grid.children[0]).focus({ preventScroll: true });
    if (dir) key(dir, document.activeElement);
    if (edge('ok')) document.activeElement.click();
    else if (FEATURES.padMenu && edge('hero') && (!$('weapons').hidden || !$('shop').hidden)) key('Escape'); // Y : retour
  } else if (form) {
    const nm = $('nm');
    if (document.activeElement !== nm) nm.focus({ preventScroll: true });
    if (dir) editName(dir);
    if (edge('ok')) { if (!nm.value.trim()) nm.value = 'JOUEUR'; $('hf').requestSubmit(); }
  } else if (!$('svl').hidden && $('svl').querySelector('.svi')) {
    // liste des sauvegardes : croix pour choisir, A pour charger, Y ou B pour revenir
    const items = [...$('svl').querySelectorAll('button')];
    if (!items.includes(document.activeElement) && document.activeElement !== $('mb')) items[0].focus({ preventScroll: true });
    if (dir) key(dir, document.activeElement);
    if (edge('ok')) document.activeElement.click();
    else if (edge('hero')) $('mb').click();
  } else if (!$('svf').hidden) {
    if (edge('ok')) $('svf').requestSubmit(); // nom proposé déjà rempli : A pour sauvegarder
  } else {
    if (edge('ok')) key('Enter');
    // Y : sauvegarder en pause ; sur l'écran titre, charger (sauf si Y sert déjà à « Jouer à 2 »)
    if (edge('hero') && !$('mbs').hidden && (S.state === 'pause' || $('mb3').hidden)) { $('mbs').click(); prev = a; return; }
    if (edge('hero')) { if (!$('mb2').hidden) $('mb2').click(); else if (!$('mb3').hidden) key('Digit2'); }
  }
  if (edge('audio')) key('KeyM');
  prev = a;
}

// ?pad dans l'adresse : affiche ce que la manette envoie (nom, disposition, boutons, axes, touches)
let lastKey = '';
function padDebug() {
  const pads = connected(), d = $('padmsg');
  d.hidden = false; d.classList.add('long'); clearTimeout(toastTimer);
  d.textContent = (pads.map(gp => gp.id.slice(0, 40) + ' · ' + (gp.mapping || 'non standard') +
    ' · boutons: ' + (gp.buttons.map((b, i) => (b.pressed || b.value > .5) ? i : -1).filter(i => i >= 0).join(',') || '—') +
    ' · axes: ' + gp.axes.map((v, i) => Math.abs(v) > .2 ? i + '=' + v.toFixed(2) : '').filter(Boolean).join(' ')).join(' | ') || 'aucune manette') +
    ' · touche: ' + (lastKey || '—');
}

// Petit message à la connexion / déconnexion d'une manette
function toast(text) {
  const t = $('padmsg');
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

export function initGamepad() {
  if (new URLSearchParams(location.search).has('pad')) {
    addEventListener('keydown', e => { lastKey = e.code || e.key; }, true);
    setInterval(padDebug, 100);
  }
  // Croix envoyée comme des flèches du clavier (certaines manettes sur téléphone) :
  // si aucune carte n'a le focus, la 1re flèche le donne à la carte choisie
  if (FEATURES.padMenu) addEventListener('keydown', e => {
    if (!/^Arrow/.test(e.code || e.key) || $('sel').hidden) return;
    const grid = ['heroes', 'shop', 'perks', 'weapons'].map($).find(g => !g.hidden);
    if (!grid || grid.contains(document.activeElement)) return;
    const c = grid.children[grid.id === 'heroes' ? S.hero : grid.id === 'weapons' ? S.wpn : 0] || grid.children[0];
    if (c) { e.preventDefault(); c.focus({ preventScroll: true }); }
  });
  addEventListener('gamepadconnected', e => {
    document.body.classList.add('pad');
    toast(t('padOn'));
    if (e.gamepad) console.info('Manette :', e.gamepad.id);
  });
  addEventListener('gamepaddisconnected', () => {
    if (!connected().length) document.body.classList.remove('pad');
    release();
    toast(t('padOff'));
  });
}
