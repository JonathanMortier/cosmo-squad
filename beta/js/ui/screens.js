// Écrans (titre, fin de niveau, game over) et enchaînement des niveaux.
import { WPN } from '../config.js';
import { S, startAmmo } from '../state.js';
import { $ } from '../utils.js';
import { buildLevel } from '../level.js';
import { newPlayer } from '../player.js';
import { music, JINGLES, cycleAudio } from '../audio.js';
import { KM } from '../input.js';
import { showSelect, showWeapons, hideChoosers } from './choosers.js';
import { renderHS, clearMine, qualifies, saveScore } from './scores.js';
import { showQR } from './qr.js';

const msg = $('msg'), mt = $('mt'), mp = $('mp'), mb = $('mb'), mb2 = $('mb2');
const hf = $('hf'), nm = $('nm'), hsw = $('hsw'), hsnote = $('hsnote');
let action = newGame; // action du bouton principal

// ---------- Déroulé de la partie ----------

export function newGame() {
  S.score = 0; S.coinN = 0; S.lives = 3; S.ammo = 0;
  nextLevel(1, true);
}

// héros (si demandé) → arme → niveau
function nextLevel(n, pickHero) {
  const go = () => showWeapons(n, () => startLevel(n));
  pickHero ? showSelect(go) : go();
}

export function startLevel(n) {
  buildLevel(n); newPlayer();
  S.ammo = Math.max(S.ammo, startAmmo());
  S.timer = 0; S.cam.x = 0; S.state = 'play';
  msg.hidden = true; hideChoosers(); showQR(false);
  S.banner = n % 5 === 0
    ? { t: 2.4, a: 'BOSS !', b: 'Niveau ' + n + ' · ' + S.W.name }
    : { t: 2, a: 'Niveau ' + n, b: S.H.n + ' · ' + WPN[S.wpn].n + ' · ' + S.W.name };
  music(n % 5 === 0 ? 'boss' : 'w' + (Math.floor((n - 1) / 5) % 5));
  JINGLES.start();
}

// ---------- Écrans ----------

// Ajoute le raccourci clavier sur un bouton
function hint(el, txt, k) {
  el.textContent = txt;
  const h = document.createElement('kbd'); h.className = 'hint'; h.textContent = k;
  el.append(h);
}

function overlay(title, text, btn, fn, showHS) {
  mt.textContent = title; mp.textContent = text;
  hint(mb, btn, 'Entrée'); mb.hidden = false; mb2.hidden = true;
  action = fn; hf.hidden = true; hsnote.hidden = true;
  hsw.hidden = !showHS; msg.hidden = false; msg.scrollTop = 0;
  showQR(false); // seulement sur l'écran titre
  S.overAt = performance.now();
}

export function showTitle() {
  clearMine(); renderHS(); music('title');
  overlay('Cosmo Squad', "Les sbires du Docteur Néant ont envahi la galaxie. Aide Nova à rejoindre sa fusée, niveau après niveau. Un boss t'attend tous les 5 niveaux !", 'Jouer', newGame, true);
  showQR(true);
}

export function showWin() {
  if (!msg.hidden) return;
  const next = S.level + 1;
  overlay('Niveau ' + S.level + ' terminé !',
    'Pièces : ' + S.coinN + ' · Score : ' + S.score.toLocaleString('fr-FR') + (next % 5 === 0 ? ' · Attention, le prochain niveau cache un boss !' : ''),
    'Niveau suivant', () => nextLevel(next, false), false);
  mb2.hidden = false;
}

export function gameOver() {
  S.state = 'over'; S.overAt = performance.now();
  clearMine(); renderHS(); music(null); JINGLES.over();
  overlay('Game over', 'Score : ' + S.score.toLocaleString('fr-FR') + ' · niveau ' + S.level, 'Rejouer', newGame, true);
  if (qualifies()) { // nouveau record : on demande le nom
    hf.hidden = false; mb.hidden = true; nm.value = '';
    setTimeout(() => nm.focus({ preventScroll: true }), 50);
  }
}

export function initScreens() {
  hint(mb2, 'Changer de héros', 'H');
  mb2.addEventListener('click', () => nextLevel(S.level + 1, true));
  mb.addEventListener('click', () => action());

  hf.addEventListener('submit', async e => {
    e.preventDefault();
    const name = nm.value.trim().replace(/\s+/g, ' ').slice(0, 12).toUpperCase();
    hf.hidden = true; nm.blur();
    const ok = await saveScore(name);
    if (!ok) { hsnote.textContent = 'Score gardé sur cet appareil.'; hsnote.hidden = false; }
    mb.hidden = false; S.overAt = performance.now(); mb.focus({ preventScroll: true });
  });

  // Raccourcis des menus : M (son), Entrée/Espace (bouton principal), H (changer de héros)
  addEventListener('keydown', e => {
    if (e.target === nm) return;
    if (S.state === 'play' && KM[e.code]) return; // touche de jeu
    if (e.code === 'KeyM' && !e.repeat) { cycleAudio(); return; }
    if (e.repeat) return;
    if (msg.hidden || performance.now() - S.overAt < 600) return;
    if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') && !mb.hidden) { e.preventDefault(); mb.click(); }
    else if (e.code === 'KeyH' && !mb2.hidden) { e.preventDefault(); mb2.click(); }
  });
}
