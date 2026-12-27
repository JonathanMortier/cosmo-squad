// Écrans (titre, fin de niveau, game over, jeu à 2 téléphones) et enchaînement des niveaux.
import { S, startAmmo, setTeam } from '../state.js';
import { FEATURES, KEYS, MODE_IDS, HEROES, modeOf, T } from '../config.js';
import { $, save, loadStr } from '../utils.js';
import { buildLevel, difficulty } from '../level.js';
import { newPlayer } from '../player.js';
import { music, JINGLES, cycleAudio, snd } from '../audio.js';
import { KM, use, keysOf, showTips, hideTips } from '../input.js';
import { t, num, clock, onLang, nextLang } from '../i18n.js';
import { hostGame, joinGame, stop as stopNet, sendLevel, sendScreen, askPick } from '../net.js';
import { showSelect, showWeapons, hideChoosers } from './choosers.js';
import { showShop, firstWeapon } from './shop.js';
import { bagChoice } from '../rpg.js';
import { renderHS, clearMine, qualifies, saveScore } from './scores.js';
import { showQR, drawQR, gameUrl } from './qr.js';
import { savesOn, listSaves, saveGame, deleteSave, restore, restoreWorld, saveDate } from './saves.js';

const modesEl = $('modes');
const msg = $('msg'), mt = $('mt'), mp = $('mp'), mb = $('mb'), mb2 = $('mb2'), mb3 = $('mb3'), mb4 = $('mb4');
const hf = $('hf'), nm = $('nm'), hsw = $('hsw'), hsnote = $('hsnote');
const netx = $('netx'), netw = $('netw'), netqr = $('netqr'), netcode = $('netcode'), netst = $('netst'), jf = $('jf'), jc = $('jc');
const mbs = $('mbs'), svf = $('svf'), svn = $('svn'), svl = $('svl');
let action = newGame;  // action du bouton principal
let second = null;     // 2e bouton : { k: clé du texte, key: touche, fn }

// ---------- Déroulé de la partie ----------

// coop : 2 joueurs (même écran, ou 2 téléphones si S.net) ; vies communes : 5 au lieu de 3
export function newGame(coop = S.coop) {
  setTeam(coop);
  S.score = 0; S.coinN = S.coinAll = 0; S.lives = (coop ? 5 : 3) - (3 - (modeOf(S.mode).lives || 3)); S.total = 0; // Xtrem : une vie de moins
  nextLevel(1, true);
}

// héros (si demandé) → arme (ou boutique) → niveau, pour chaque joueur à tour de rôle.
// À 2 téléphones, le joueur 2 choisit sur son propre téléphone.
function nextLevel(n, pickHero) {
  const who = i => S.coop ? i + 1 : 0; // numéro du joueur affiché en coop
  const remote = i => i === 1 && S.net === 'host';
  const step = (i, k) => (next, prev) => {
    if (!S.players[i]) return next(); // joueur 2 parti entre-temps
    if (remote(i)) return askPick(k, n, next);
    use(i);
    if (k === 'hero') return showSelect(next, who(i));
    // artefacts trouvés pendant le niveau quand les 2 emplacements étaient pleins : on choisit maintenant
    bagChoice(i, () => {
      use(i);
      // boutique : après le 1er niveau, on achète armes et munitions avec ses pièces
      if (FEATURES.shop && n > 1) return showShop(n, next, who(i), prev);
      showWeapons(n, FEATURES.shop ? () => { firstWeapon(); next(); } : next, who(i), prev);
    });
  };
  const steps = [];
  if (pickHero) S.players.forEach((q, i) => steps.push(step(i, 'hero')));
  S.players.forEach((q, i) => steps.push(step(i, 'wpn')));
  // prev : écran précédent pour le bouton Retour de la boutique (le 1er écran revient à la fin du niveau)
  const back = () => { S.state = 'win'; showWin(); };
  const run = k => k < steps.length ? steps[k](() => run(k + 1), k > 0 ? () => run(k - 1) : n > 1 ? back : null) : (use(0), startLevel(n));
  run(0);
}

export function startLevel(n, secret = false) {
  S.secret = secret; // niveau secret (bêta) : vertical, après un boss
  buildLevel(n);
  S.players.forEach((q, i) => {
    use(i); q.wait = 0; newPlayer();
    if (S.secret) Object.assign(S.p, S.secretStart);
    if (i === 1) S.p.x -= 40; // le joueur 2 part juste derrière
    if (q.out) S.p.hidden = true; // éliminé : revient dès que l'équipe regagne une vie
    // avec la boutique, les munitions se gardent d'un niveau à l'autre ; on en offre seulement la moitié d'une dotation
    S.ammo = Math.max(S.ammo, FEATURES.shop && n > 1 ? Math.ceil(startAmmo() / 2) : startAmmo());
  });
  use(0);
  if (S.coop && S.boss) S.boss.hp = S.boss.max = Math.round(S.boss.max * 1.5); // boss plus solide à deux
  S.timer = 0; S.cam.x = 0; S.state = 'play';
  if (S.secret) S.cam.y = Math.max(0, S.ROWS * T - S.view.h); // niveau secret : on part d'en bas
  S.score0 = S.score; S.coin0 = S.coinN; // pour le décompte de fin de niveau
  msg.hidden = true; hideChoosers(); showQR(false);
  S.banner = S.secret ? { t: 2.6, a: t('secretT'), b: t('secretB') }
    : n % 5 === 0
    ? { t: 2.4, a: t('boss'), b: t('bossNames')[S.boss ? S.boss.type || 0 : 0] + ' · ' + t('level', n) + ' · ' + t('worlds')[S.W.i] }
    : { t: 2, a: t('level', n), b: (S.coop ? S.players.map(q => q.H.n).join(' & ') : S.H.n + ' · ' + t('weapons')[S.wpn][0]) + ' · ' + t('worlds')[S.W.i] };
  S.banner.c = t('diff') + (FEATURES.modes ? ' (' + t('modes')[MODE_IDS.indexOf(S.mode)] + ')' : ''); S.banner.k = difficulty(n); // étoiles de difficulté (1 à 5)
  levelMusic();
  showTips(KEYS.tips); // 1re partie au doigt : bulles d'aide sur les boutons
  JINGLES.start();
  sendLevel(n);
}

// ---------- Écrans ----------

// Ajoute le raccourci clavier sur un bouton
function hint(el, txt, k) {
  el.textContent = txt;
  const h = document.createElement('kbd'); h.className = 'hint'; h.textContent = k;
  el.append(h);
}

// Textes de l'écran affiché, redessinés quand on change de langue
let paint = null;
function labels() {
  hint(mb3, t('play2'), '2');
  hint(mb4, t('play3'), '3');
}
onLang(() => { labels(); if (paint && !msg.hidden) paint(); renderHS(); });

// title, text : fonctions qui renvoient le texte dans la langue en cours ; btn : clé du bouton
// (null : pas de bouton) ; b2 : 2e bouton facultatif { k, key, fn }
function overlay(title, text, btn, fn, showHS, b2 = null) {
  second = b2;
  paint = () => {
    mt.textContent = title(); mp.textContent = text();
    if (btn) hint(mb, t(btn), t('enter'));
    if (b2) hint(mb2, t(b2.k), b2.key);
  };
  paint(); mb.hidden = !btn; mb2.hidden = !b2; mb3.hidden = true; mb4.hidden = true;
  action = fn; hf.hidden = true; hsnote.hidden = true; netw.hidden = true;
  hsw.hidden = !showHS; msg.hidden = false; msg.scrollTop = 0; msg.classList.remove('title');
  hideChoosers(); showQR(false); // QR code d'accueil : seulement sur l'écran titre
  showCancel(null); modesEl.hidden = true; $('stars').hidden = true;
  mbs.hidden = svf.hidden = svl.hidden = true; mbsFn = null;
  S.overAt = performance.now();
}

// Bouton « Annuler » / « Quitter la partie » des écrans à 2 téléphones, en haut à gauche :
// toujours visible, même quand le QR code pousse les autres boutons hors de l'écran du téléphone
let cancelKey = null, cancelFn = null;
function showCancel(k, fn = leaveNet) {
  cancelKey = k; cancelFn = k ? fn : null;
  netx.hidden = !k; msg.classList.toggle('netm', !!k);
  if (k) netx.textContent = '✕ ' + t(k);
}
onLang(() => { if (cancelKey) netx.textContent = '✕ ' + t(cancelKey); });

// Abandonne le jeu à 2 téléphones et revient à l'écran titre
function leaveNet() {
  if (location.search) history.replaceState(null, '', location.pathname); // retire ?join=CODE
  showTitle();
}

export function showTitle() {
  stopNet();
  if (S.state !== 'title') { S.state = 'title'; setTeam(false); }
  clearMine(); renderHS(); music('title');
  overlay(() => 'Cosmo Squad', () => t('story') + (FEATURES.coop ? ' ' + t('storyCoop') : ''), 'play', () => newGame(false), true);
  mb3.hidden = !FEATURES.coop; mb4.hidden = !FEATURES.net; // en bêta seulement pour l'instant
  modesEl.hidden = !FEATURES.modes; paintModes();
  msg.classList.add('title'); // écran titre (mise en page compacte sur téléphone)
  showQR(true);
  if (savesOn() && listSaves().length) showMbs('load', loadMenu); // bêta : reprendre une partie sauvegardée
}

// ---------- Sauvegardes (bêta) ----------
let mbsFn = null;
function showMbs(k, fn) { mbsFn = fn; mbs.hidden = false; hint(mbs, (k === 'save' ? '💾 ' : '📂 ') + t(k), 'S'); mbs.dataset.k = k; }
onLang(() => { if (!mbs.hidden) hint(mbs, (mbs.dataset.k === 'save' ? '💾 ' : '📂 ') + t(mbs.dataset.k), 'S'); });

// Pause → « Sauvegarder » : on choisit un nom (proposé : héros et niveau), la date est ajoutée
function askSaveName() {
  svf.hidden = false; svn.value = t('saveDef', S.coop ? S.players.map(q => q.H.n).join(' & ') : S.H.n, S.level);
  svn.focus(); svn.select();
}
function doSave() {
  const name = svn.value.trim().replace(/\s+/g, ' ') || t('saveDef', S.H.n, S.level);
  const ok = saveGame(name);
  svf.hidden = true; svn.blur();
  mp.textContent = ok ? t('saved', name) : t('saveFail'); snd(880, .12, 'triangle', 1320);
  S.overAt = performance.now(); mb.focus({ preventScroll: true });
}

// Écran titre → « Charger » : liste des sauvegardes (nom, date, niveau, héros), ✕ pour en supprimer une
function loadMenu() {
  overlay(() => t('loadTitle'), () => t('loadInfo'), 'back', showTitle, false);
  svl.hidden = false; paintSaves();
}
function paintSaves() {
  const all = listSaves();
  svl.replaceChildren();
  if (!all.length) { const p = document.createElement('p'); p.className = 'none'; p.textContent = t('noSaves'); svl.append(p); mb.focus({ preventScroll: true }); return; }
  for (const e of all) {
    const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'svi';
    const heroes = (e.players || []).map(p => (HEROES[p.hero] || HEROES[0]).n).join(' & ');
    const nm = document.createElement('b'); nm.textContent = e.name;
    const d = document.createElement('span'); d.textContent = t('saveLine', saveDate(e.at), e.level, heroes) + (e.mode && e.mode !== 'normal' && MODE_IDS.includes(e.mode) ? ' · ' + t('modes')[MODE_IDS.indexOf(e.mode)] : '');
    b.append(nm, d);
    b.addEventListener('click', () => {
      restore(e); paintModes();
      const s0 = S.score0, c0 = S.coin0;
      startLevel(e.level, !!e.secret);
      S.score0 = s0; S.coin0 = c0;
      if (e.world && restoreWorld(e)) { S.banner = null; hideTips(); pauseGame(); } // point exact : on arrive en pause, prêt à reprendre
    });
    const x = document.createElement('button'); x.type = 'button'; x.className = 'svd'; x.textContent = '✕';
    x.setAttribute('aria-label', t('delSave') + ' : ' + e.name); x.title = t('delSave');
    x.addEventListener('click', () => { deleteSave(e.at); paintSaves(); });
    row.append(b, x); svl.append(row);
  }
  svl.querySelector('.svi').focus({ preventScroll: true });
}

export function showWin() {
  if (!msg.hidden) return;
  const next = S.level + 1, ux = FEATURES.ux;
  // bêta : pièces et score défilent depuis leur valeur en début de niveau, puis 1 à 3 étoiles selon le temps
  let k = ux ? 0 : 1;
  const c0 = S.coin0 ?? S.coinN, s0 = S.score0 ?? S.score, at = (a, b) => Math.round(a + (b - a) * k);
  const text = () => t('coinsScore', at(c0, S.coinN), num(at(s0, S.score))) + ' · ' + t('timeIs', clock(S.timer)) + (next % 5 === 0 ? t('bossNext') : '');
  // bêta : après un boss, la fusée emmène d'abord au niveau secret (le 2e bouton permet de le passer)
  const secretNext = secretOn() && S.level % 5 === 0 && !S.secret;
  overlay(() => S.secret ? t('secretDone') : t('levelDone', S.level), text,
    secretNext ? 'secretGo' : 'nextLevel', secretNext ? () => startLevel(S.level, true) : () => nextLevel(next, false), false,
    { k: 'changeHero', key: 'H', fn: () => nextLevel(next, true) });
  if (ux) reward(text, v => k = v);
  sendScreen('win');
}

// Étoiles de fin de niveau : 3 si on a fait vite, selon la longueur du niveau et la vitesse du héros
// (niveau de boss : selon la durée du combat)
export function starsFor(level = S.level, time = S.timer, cols = S.COLS || 120, run = (HEROES[S.hero] || HEROES[0]).run) {
  if (S.secret) { const f = 1 - S.coins.length / Math.max(1, S.secretCoins); return f >= .9 ? 3 : f >= .6 ? 2 : 1; } // niveau secret : selon les pièces ramassées
  if (level % 5 === 0) { const f = FEATURES.bossHp ? 1.6 : 1; return time <= 45 * f ? 3 : time <= 90 * f ? 2 : 1; } // (boss 2 fois plus résistants : un peu plus de temps)
  const straight = cols * 32 / run; // secondes pour traverser le niveau sans s'arrêter
  return time <= straight * 2 ? 3 : time <= straight * 3.5 ? 2 : 1;
}

let rewardT = 0;
function reward(text, setK) {
  const n = starsFor(), el = $('stars'), t0 = performance.now(), D = 900;
  el.innerHTML = [0, 1, 2].map(i => `<span class="${i < n ? 'on' : ''}" style="animation-delay:${.25 + i * .3}s">★</span>`).join('');
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', t('starsA', n)); el.hidden = false;
  for (let i = 0; i < n; i++) setTimeout(() => { if (!el.hidden) snd(660 + i * 220, .12, 'square', 990 + i * 330, .05); }, 250 + i * 300);
  cancelAnimationFrame(rewardT);
  const step = now => {
    if (msg.hidden || el.hidden) return setK(1);
    const k = Math.min(1, (now - t0) / D); setK(1 - (1 - k) ** 3);
    mp.textContent = text();
    if (k < 1) rewardT = requestAnimationFrame(step);
  };
  rewardT = requestAnimationFrame(step);
}
onLang(() => { const el = $('stars'); if (!el.hidden) el.setAttribute('aria-label', t('starsA', el.querySelectorAll('.on').length)); });

export function gameOver() {
  S.state = 'over'; S.overAt = performance.now();
  clearMine(); renderHS(); music(null); JINGLES.over();
  overlay(() => t('gameOver'), () => t('scoreLevel', num(S.score), S.level) + ' · ' + t('timeIs', clock(S.total)), 'replay', newGame, true);
  if (qualifies()) { // nouveau record : on demande le nom
    hf.hidden = false; mb.hidden = true; nm.value = '';
    // bêta : nom du dernier record déjà rempli ; sur téléphone, pas de clavier tant qu'on ne touche pas le champ
    const last = FEATURES.ux ? loadStr(KEYS.name).slice(0, 12) : '';
    if (last) nm.value = last;
    if (!(last && document.body.classList.contains('touch')))
      setTimeout(() => { nm.focus({ preventScroll: true }); if (last) nm.select(); }, 50);
    else setTimeout(() => $('hf').querySelector('button').focus({ preventScroll: true }), 50);
  }
  sendScreen('over');
}

// ---------- Jeu à 2 téléphones ----------

let netKey = null, netArg = '', netDetail = ''; // dernier état de connexion affiché (pour le changement de langue)
onLang(() => { if (netKey) netStatus(netKey, netArg, netDetail); });

// Téléphone 1 : crée la partie, affiche le QR code et le code à taper
function netMenu() {
  S.state = 'net';
  overlay(() => t('netTitle'), () => t('netHostText'), null, null, false,
    { k: 'netJoinBtn', key: 'J', fn: () => joinMenu() });
  showCancel('cancel');
  netw.hidden = false; jf.hidden = true; netqr.hidden = true; netcode.textContent = '';
  hostGame();
}

// Téléphone 2 : saisie du code (ou code venu du QR code)
export function joinMenu(code = '') {
  S.state = 'net';
  overlay(() => t('netJoinTitle'), () => t('netJoinText'), null, null, false);
  showCancel('cancel');
  netw.hidden = false; jf.hidden = false; netqr.hidden = true; netcode.textContent = ''; netst.textContent = '';
  jc.value = code;
  if (code) joinGame(code);
  else setTimeout(() => jc.focus({ preventScroll: true }), 50);
}

// Message d'état de la connexion ; avec le code de la partie, affiche aussi le QR code
export function netStatus(key, code = '', detail = '') {
  netKey = key; netArg = code; netDetail = detail;
  netst.textContent = t(key);
  if (detail) { const d = document.createElement('small'); d.className = 'diag'; d.textContent = detail; netst.append(d); } // détail technique
  if (code) {
    const url = gameUrl() + '?join=' + code;
    netcode.textContent = t('netCode', code);
    try { drawQR(netqr, url); netqr.hidden = false; netqr.setAttribute('aria-label', t('qrTo', url)); } catch (e) {}
  }
}

// Les deux téléphones sont reliés
export function netConnected(mode) {
  netKey = null;
  if (mode === 'host') newGame(true);
  else netWait('netWaitP1', 'netConnected');
}

// Écran d'attente (sans bouton) : l'autre téléphone choisit ou décide
export function netWait(key, title = 'netTitle') {
  S.state = 'wait';
  overlay(() => t(title), () => t(key), null, null, false);
  showCancel('quit');
}

// Téléphone 2 : fin de niveau ou game over décidés sur le téléphone 1
export function netGuestScreen(m) {
  S.state = 'wait';
  if (m.k === 'win') {
    overlay(() => t('levelDone', m.n), () => t('coinsScore', m.c, num(m.s)) + ' · ' + t('timeIs', clock(m.tm)) + ' · ' + t('waitHost'), null, null, false);
  } else {
    music(null); JINGLES.over();
    overlay(() => t('gameOver'), () => t('scoreLevel', num(m.s), m.n) + ' · ' + t('timeIs', clock(m.tot)) + ' · ' + t('waitHost'), null, null, false);
  }
  showCancel('quit');
}

// Connexion perdue
export function netLost(mode) {
  if (mode === 'host') { // le joueur 1 continue seul
    const box = $('padmsg'); box.textContent = t('p2Left'); box.hidden = false;
    setTimeout(() => { box.hidden = true; }, 3000);
    return;
  }
  S.state = 'wait';
  overlay(() => t('netLost'), () => t('netLostText'), 'back', () => { location.href = location.pathname; }, false);
}

// ---------- Modes de difficulté (Facile, Normal, Difficile) ----------
function paintModes() {
  for (const b of modesEl.querySelectorAll('button')) {
    const i = MODE_IDS.indexOf(b.dataset.m);
    b.hidden = i < 0; if (i < 0) continue; // Xtrem : bêta seulement
    b.textContent = t('modes')[i]; b.setAttribute('aria-checked', String(S.mode === b.dataset.m));
  }
}
function setMode(m) {
  if (!MODE_IDS.includes(m)) return;
  S.mode = m; paintModes();
  try { localStorage.setItem(KEYS.mode, m); } catch (e) {}
}
onLang(paintModes);

// Musique du niveau en cours
const secretOn = () => FEATURES.secret && !S.net;

export function levelMusic() { music(S.secret ? 'title' : S.level % 5 === 0 ? 'boss' : 'w' + (Math.floor((S.level - 1) / 5) % 5)); }

// ---------- Pause (bêta) ----------
// Bouton ⏸, touche P ou Échap, Start à la manette, et automatiquement quand on quitte l'appli.
// Pas de pause à 2 téléphones (la partie de l'autre joueur continuerait).
export function pauseGame() {
  if (!FEATURES.pause || S.state !== 'play' || S.net) return;
  S.state = 'pause'; music(null); hideTips();
  for (const i of [0, 1]) { const k = keysOf(i); for (const x in k) k[x] = false; } // plus de touche « coincée »
  overlay(() => t('pause'), () => t('pauseInfo', S.level), 'resume', resumeGame, false, { k: 'quit', key: 'Q', fn: showTitle });
  if (savesOn()) showMbs('save', askSaveName);
}
export function resumeGame() {
  if (S.state !== 'pause') return;
  msg.hidden = true; S.state = 'play'; levelMusic();
}

export function initScreens() {
  if (FEATURES.pause) {
    $('pauseb').addEventListener('click', e => { pauseGame(); e.currentTarget.blur(); });
    addEventListener('keydown', e => {
      if (e.repeat || (e.code !== 'KeyP' && e.code !== 'Escape') || e.target === nm || e.target === svn) return;
      if (S.state === 'play') { e.preventDefault(); pauseGame(); }
      else if (S.state === 'pause') { e.preventDefault(); resumeGame(); }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
    addEventListener('pagehide', pauseGame);
  }
  const tipLabels = () => { $('pad').dataset.tip = t('tipMove'); $('jump').dataset.tip = t('tipJump'); $('fire').dataset.tip = t('tipFire');
    $('pauseb').setAttribute('aria-label', t('pauseA')); $('pauseb').title = t('pauseA'); };
  tipLabels(); onLang(tipLabels);

  labels();
  if (FEATURES.modes) { try { const m = localStorage.getItem(KEYS.mode); if (MODE_IDS.includes(m)) S.mode = m; } catch (e) {} }
  modesEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
  mb3.addEventListener('click', () => newGame(true));
  mb4.addEventListener('click', () => netMenu());
  mb2.addEventListener('click', () => second && second.fn());
  mb.addEventListener('click', () => action && action());
  mbs.addEventListener('click', () => mbsFn && mbsFn());
  svf.addEventListener('submit', e => { e.preventDefault(); doSave(); });
  svn.addEventListener('keydown', e => { if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); svf.hidden = true; svn.blur(); mb.focus({ preventScroll: true }); } });
  // flèches dans la liste des sauvegardes
  svl.addEventListener('keydown', e => {
    const items = [...svl.querySelectorAll('button')], i = items.indexOf(document.activeElement);
    const m = { ArrowDown: 2, ArrowUp: -2, ArrowRight: 1, ArrowLeft: -1 }[e.code];
    if (m && i >= 0) { e.preventDefault(); const j = i + m; if (items[j]) items[j].focus(); }
  });
  netx.addEventListener('click', () => cancelFn && cancelFn());

  hf.addEventListener('submit', async e => {
    e.preventDefault();
    const name = nm.value.trim().replace(/\s+/g, ' ').slice(0, 12).toUpperCase();
    hf.hidden = true; nm.blur();
    if (FEATURES.ux && name) save(KEYS.name, name);
    const ok = await saveScore(name);
    if (!ok) { hsnote.textContent = t('savedLocal'); hsnote.hidden = false; }
    mb.hidden = false; S.overAt = performance.now(); mb.focus({ preventScroll: true });
  });

  jf.addEventListener('submit', e => { e.preventDefault(); jc.blur(); joinGame(jc.value); });
  jc.addEventListener('input', () => { jc.value = jc.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4); });

  // Raccourcis des menus : M (son), L (langue), Entrée/Espace (bouton principal),
  // touche du 2e bouton (H : changer de héros, J : rejoindre), 2 (jouer à 2), 3 (2 téléphones)
  addEventListener('keydown', e => {
    if (e.target === nm || e.target === jc || e.target === svn) return;
    if (e.target instanceof Node && svl.contains(e.target) && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter')) return; // carte de sauvegarde : son propre clic
    if (S.state === 'play' && KM[e.code]) return; // touche de jeu
    if (e.code === 'KeyM' && !e.repeat) { cycleAudio(); return; }
    if (e.code === 'KeyL' && !e.repeat) { nextLang(); return; }
    if (e.repeat) return;
    if (msg.hidden || performance.now() - S.overAt < 600) return;
    if (!modesEl.hidden && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) { // ← → : mode de difficulté
      e.preventDefault(); setMode(MODE_IDS[Math.max(0, Math.min(MODE_IDS.length - 1, MODE_IDS.indexOf(S.mode) + (e.code === 'ArrowRight' ? 1 : -1)))]); return;
    }
    if (cancelFn && (e.code === 'Escape' || ((e.code === 'Enter' || e.code === 'NumpadEnter') && mb.hidden))) { e.preventDefault(); netx.click(); return; } // Échap (ou A à la manette) : annuler
    if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') && !mb.hidden) { e.preventDefault(); mb.click(); }
    else if (second && !mb2.hidden && e.code === 'Key' + second.key) { e.preventDefault(); mb2.click(); }
    else if ((e.code === 'Digit2' || e.code === 'Numpad2') && !mb3.hidden) { e.preventDefault(); mb3.click(); }
    else if ((e.code === 'Digit3' || e.code === 'Numpad3') && !mb4.hidden) { e.preventDefault(); mb4.click(); }
    else if (e.code === 'KeyS' && !mbs.hidden && svf.hidden) { e.preventDefault(); mbs.click(); }
    else if (e.code === 'Escape' && !svl.hidden) { e.preventDefault(); mb.click(); }
  });
}
