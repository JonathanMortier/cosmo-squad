// Écrans (titre, fin de niveau, game over) et enchaînement des niveaux.
import { WPN } from '../config.js';
import { S, startAmmo, setTeam } from '../state.js';
import { $ } from '../utils.js';
import { buildLevel } from '../level.js';
import { newPlayer } from '../player.js';
import { music, JINGLES, cycleAudio } from '../audio.js';
import { KM, use } from '../input.js';
import { showSelect, showWeapons, hideChoosers } from './choosers.js';
import { renderHS, clearMine, qualifies, saveScore } from './scores.js';
import { showQR } from './qr.js';

const msg = $('msg'), mt = $('mt'), mp = $('mp'), mb = $('mb'), mb2 = $('mb2'), mb3 = $('mb3');
const hf = $('hf'), nm = $('nm'), hsw = $('hsw'), hsnote = $('hsnote');
let action = newGame; // action du bouton principal

// ---------- Déroulé de la partie ----------

// coop : 2 joueurs sur le même écran (vies communes : 5 au lieu de 3)
export function newGame(coop = S.coop) {
  setTeam(coop);
  S.score = 0; S.coinN = 0; S.lives = coop ? 5 : 3;
  nextLevel(1, true);
}

// héros (si demandé) → arme → niveau, pour chaque joueur à tour de rôle
function nextLevel(n, pickHero) {
  const who = i => S.coop ? 'Joueur ' + (i + 1) + ' : ' : '';
  const steps = [];
  S.players.forEach((q, i) => { if (pickHero) steps.push(next => { use(i); showSelect(next, who(i) + 'choisis ton héros'); }); });
  S.players.forEach((q, i) => steps.push(next => { use(i); showWeapons(n, next, who(i)); }));
  const run = k => k < steps.length ? steps[k](() => run(k + 1)) : (use(0), startLevel(n));
  run(0);
}

export function startLevel(n) {
  buildLevel(n);
  S.players.forEach((q, i) => {
    use(i); q.wait = 0; newPlayer();
    if (i === 1) S.p.x -= 40; // le joueur 2 part juste derrière
    if (q.out) S.p.hidden = true; // éliminé : revient dès que l'équipe regagne une vie
    S.ammo = Math.max(S.ammo, startAmmo());
  });
  use(0);
  if (S.coop && S.boss) S.boss.hp = S.boss.max = Math.round(S.boss.max * 1.5); // boss plus solide à deux
  S.timer = 0; S.cam.x = 0; S.state = 'play';
  msg.hidden = true; hideChoosers(); showQR(false);
  S.banner = n % 5 === 0
    ? { t: 2.4, a: 'BOSS !', b: 'Niveau ' + n + ' · ' + S.W.name }
    : { t: 2, a: 'Niveau ' + n, b: (S.coop ? S.players.map(q => q.H.n).join(' & ') : S.H.n + ' · ' + WPN[S.wpn].n) + ' · ' + S.W.name };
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
  hint(mb, btn, 'Entrée'); mb.hidden = false; mb2.hidden = true; mb3.hidden = true;
  action = fn; hf.hidden = true; hsnote.hidden = true;
  hsw.hidden = !showHS; msg.hidden = false; msg.scrollTop = 0;
  showQR(false); // seulement sur l'écran titre
  S.overAt = performance.now();
}

export function showTitle() {
  clearMine(); renderHS(); music('title');
  overlay('Cosmo Squad', "Les sbires du Docteur Néant ont envahi la galaxie. Aide Nova à rejoindre sa fusée, niveau après niveau. Un boss t'attend tous les 5 niveaux\u00a0! À deux, le joueur 2 joue à la manette.", 'Jouer', () => newGame(false), true);
  mb3.hidden = false;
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
  hint(mb3, 'Jouer à 2', '2');
  mb3.addEventListener('click', () => newGame(true));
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
    else if ((e.code === 'Digit2' || e.code === 'Numpad2') && !mb3.hidden) { e.preventDefault(); mb3.click(); }
  });
}
