// Point d'entrée : initialise les modules puis lance la boucle de jeu.
import { HEROES, WPN, STEP, BETA, FEATURES } from './config.js';
import { S, setHero } from './state.js';
import { buildLevel } from './level.js';
import { newPlayer } from './player.js';
import { update, updateGuest, camera } from './game.js';
import { netFrame } from './net.js';
import { initAudioUI } from './audio.js';
import { initInput } from './input.js';
import { initGamepad, pollGamepad } from './gamepad.js';
import { t, onLang, initLang } from './i18n.js';
import { initCanvas, resize } from './render/canvas.js';
import { draw } from './render/world.js';
import { initChoosers } from './ui/choosers.js';
import { initShop } from './ui/shop.js';
import { initFullscreen } from './ui/fullscreen.js';
import { initFit } from './ui/fit.js';
import { initRpg } from './rpg.js';
import { initScores } from './ui/scores.js';
import { initScreens, showTitle, startLevel, joinMenu } from './ui/screens.js';

const msgEl = document.getElementById('msg');

// Boucle : simulation à pas fixe (1/120 s), dessin à chaque image de l'écran.
let last = 0, acc = 0;
function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0);
  last = ts; acc += dt;
  if (FEATURES.pad) pollGamepad();
  if (S.net === 'guest') { updateGuest(dt); acc = 0; } // téléphone 2 : la partie vient du téléphone 1
  else while (acc >= STEP) { update(STEP); acc -= STEP; }
  netFrame(dt);
  camera(dt); draw();
  // classes d'état pour la mise en page : en jeu (boutons tactiles affichés), en pause possible
  const cl = document.body.classList;
  cl.toggle('playing', S.state === 'play' || (S.state === 'win' && msgEl.hidden)); cl.toggle('inplay', S.state === 'play' && !S.net);
  requestAnimationFrame(loop);
}

// d : état sauvegardé par Claude (rechargement à chaud) ou état de test.
function start(d) {
  buildLevel(1); newPlayer(); resize(); // niveau 1 en fond de l'écran titre
  if (d && d.hero >= 0 && d.hero < HEROES.length) setHero(d.hero | 0);
  if (d && d.wpn >= 0 && d.wpn < WPN.length) S.wpn = d.wpn | 0;
  if (d && d.state === 'play' && d.level > 0) {
    S.score = d.score | 0; S.coinN = d.coins | 0; S.lives = d.lives || 3; S.ammo = d.ammo | 0;
    startLevel(d.level | 0);
  } else showTitle();
  // ouvert depuis le QR code d'une partie à 2 téléphones : on la rejoint
  const code = new URLSearchParams(location.search).get('join');
  if (code && FEATURES.net) joinMenu(code);
  requestAnimationFrame(loop);
}

// Badge « BÊTA » quand le jeu tourne depuis /beta/
if (BETA) {
  const b = document.createElement('span'); b.className = 'beta'; b.dataset.i18n = 'beta';
  document.querySelector('h1').append(b);
  const title = () => { document.title = t('docBeta'); };
  title(); onLang(title);
}

initLang();
initAudioUI();
initInput(); if (FEATURES.pad) initGamepad();
initCanvas();
if (FEATURES.ux) document.body.classList.add('ux');
if (FEATURES.pause) document.body.classList.add('pz');
initChoosers(); initShop(); initFit(); initRpg(); if (FEATURES.fs) initFullscreen();
initScores();
initScreens();

// Mode hors connexion (bêta) : sw.js garde une copie du jeu (seulement en https ou en local, pas dans Claude)
if (FEATURES.offline && 'serviceWorker' in navigator && !window.claude && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// Dans Claude : garde la partie en cours quand la page est mise à jour.
window.claude?.hot?.snapshot?.(() => ({ state: S.state, hero: S.hero, wpn: S.wpn, level: S.level, score: S.score, coins: S.coinN, lives: S.lives, ammo: S.ammo }));
const boot = () => window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
// attend la police pixel pour que le HUD s'affiche bien dès la première image
(document.fonts?.load('12px "Press Start 2P"') || Promise.resolve()).catch(() => {}).finally(boot);
