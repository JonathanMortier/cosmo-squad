// Boutique (bêta) : entre deux niveaux, on dépense ses pièces pour acheter des armes ou des munitions.
// Chaque joueur garde ses armes achetées et leurs munitions (une réserve par arme) jusqu'au game over.
// Les pièces sont communes en coop.
import { WPN, KEYS, modeOf } from '../config.js';
import { S, ammoMul } from '../state.js';
import { $, save } from '../utils.js';
import { snd, music } from '../audio.js';
import { drawWeapon } from '../render/sprites.js';
import { showQR } from './qr.js';
import { t, onLang } from '../i18n.js';
import { fitSel } from './fit.js';

const sel = $('sel'), shopEl = $('shop'), selT = $('selT');
let after = null, back = null, label = () => '', openAt = 0;

// Armes du joueur courant (au 1er passage : l'arme choisie au niveau 1)
export const owned = () => S.pl.owned || (S.pl.owned = new Set([S.wpn]));
// Taille d'une recharge (plus petite en Difficile, comme les bonus d'arme)
const pack = i => Math.max(1, Math.round(WPN[i].refill * modeOf(S.mode).ammo));
const maxA = () => Math.round(WPN[S.wpn].max * ammoMul()); // maximum (plus grand avec l'amélioration Munitions du RPG)
const unit = i => t('weapons')[i][1].replace(/^\d+\s*/, '');

// Prend l'arme i : on range les munitions de l'arme actuelle, on reprend celles de l'arme i
export function equip(i) {
  const q = S.pl, bag = q.bag || (q.bag = {});
  if (i === S.wpn) return;
  bag[S.wpn] = S.ammo; S.ammo = bag[i] || 0; S.wpn = i;
  save(S.cur ? KEYS.weapon2 : KEYS.weapon, i);
}

// Le joueur courant a choisi son arme au niveau 1 : c'est sa première arme
export function firstWeapon() { S.pl.owned = new Set([S.wpn]); S.pl.bag = {}; }

// prev : écran précédent (bouton Retour), par exemple le choix du héros
export function showShop(n, fn, who = 0, prev = null) {
  after = fn; back = prev; S.state = 'wselect';
  label = () => t('level', n) + ' · ' + (who ? t('player', who) : '') + t('shop');
  sel.hidden = false; $('msg').hidden = true; showQR(false); sel.scrollTop = 0;
  $('heroes').hidden = $('weapons').hidden = $('perks').hidden = $('lvHero').hidden = $('selBack').hidden = true; shopEl.hidden = $('wallet').hidden = false;
  $('shopBack').hidden = !back;
  paint();
  shopEl.children[S.wpn].focus({ preventScroll: true });
  music('title');
  openAt = performance.now();
}
export const shopOpen = () => !sel.hidden && !shopEl.hidden;

function nope(b) {
  snd(160, .2, 'square', 90, .06);
  b.classList.remove('no2'); void b.offsetWidth; b.classList.add('no2'); // petite secousse
}

// Achat ou choix d'une arme
function pickWeapon(i, b) {
  if (owned().has(i)) { if (i !== S.wpn) { equip(i); snd(440, .15, 'triangle', 880); } return paint(); }
  if (S.coinN < WPN[i].price) return nope(b);
  S.coinN -= WPN[i].price; owned().add(i); equip(i);
  S.ammo = Math.max(S.ammo, Math.round(WPN[i].start * modeOf(S.mode).ammo)); // une arme neuve est livrée chargée
  snd(660, .12, 'square', 1320, .06); setTimeout(() => snd(990, .15, 'square', 1500, .06), 90);
  paint();
}

function buyAmmo(b) {
  const w = WPN[S.wpn];
  if (S.ammo >= maxA() || S.coinN < w.pack) return nope(b);
  S.coinN -= w.pack; S.ammo = Math.min(maxA(), S.ammo + pack(S.wpn));
  snd(880, .1, 'square', 1200, .05);
  paint();
}

// Met à jour le texte des cartes (pièces, prix, armes possédées)
function paint() {
  selT.textContent = label();
  $('wallet').textContent = t('shopCoins', S.coinN);
  const kids = shopEl.children;
  WPN.forEach((w, i) => {
    const b = kids[i], own = owned().has(i), cur = i === S.wpn, ammo = cur ? S.ammo : (S.pl.bag && S.pl.bag[i]) || 0;
    b.querySelector('b').textContent = t('weapons')[i][0];
    b.querySelector('i').textContent = cur ? t('equipped') + ' · ' + ammo + ' ' + unit(i)
      : own ? t('owned') + ' · ' + ammo + ' ' + unit(i) : t('price', w.price);
    b.querySelector('span').textContent = t('weapons')[i][2];
    b.classList.toggle('last', cur);
    b.classList.toggle('no', !own && S.coinN < w.price);
  });
  const a = kids[WPN.length], w = WPN[S.wpn], full = S.ammo >= maxA();
  a.querySelector('b').textContent = t('ammo');
  a.querySelector('i').textContent = full ? t('full') : '+' + pack(S.wpn) + ' ' + unit(S.wpn) + ' · ' + t('price', w.pack);
  a.querySelector('span').textContent = t('ammoFor', t('weapons')[S.wpn][0]) + ' (' + S.ammo + ' / ' + maxA() + ' ' + unit(S.wpn) + ')';
  a.classList.toggle('no', full || S.coinN < w.pack);
  const ac = a.querySelector('canvas').getContext('2d');
  ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, 128, 144); drawAmmo(ac, S.wpn);
  $('shopGo').querySelector('b').textContent = t('go');
  fitSel();
}

// Caisse de munitions turquoise, avec l'arme dessus
function drawAmmo(x, i) {
  x.fillStyle = '#1fb89a'; x.beginPath(); x.roundRect(14, 50, 100, 80, 14); x.fill();
  x.fillStyle = '#0d6e5c'; x.beginPath(); x.roundRect(24, 60, 80, 60, 10); x.fill();
  x.setTransform(3, 0, 0, 3, 64, 86); drawWeapon(x, i); x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = '#ffd34d'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.fillText('+', 104, 44);
}

function card(name, draw, fn, key) {
  const b = document.createElement('button'); b.type = 'button';
  const c = document.createElement('canvas'); c.width = 128; c.height = 144;
  const a = document.createElement('b'); a.textContent = name;
  const k = document.createElement('i'), d = document.createElement('span');
  const h = document.createElement('kbd'); h.className = 'hint'; h.textContent = key;
  b.append(c, a, k, d, h); shopEl.append(b);
  if (draw) draw(c.getContext('2d'));
  b.addEventListener('click', e => {
    if (e.detail === 0 && performance.now() - openAt < 400) return; // Espace relâché juste après l'ouverture
    fn(b);
  });
  return b;
}

// Continuer (fn = after) ou revenir à l'écran précédent (fn = back)
function leave(toBack) {
  if (performance.now() - openAt < 400) return;
  const fn = toBack ? back : after;
  if (!fn) return;
  after = back = null;
  snd(440, .15, 'triangle', 880); sel.hidden = true; shopEl.hidden = $('wallet').hidden = true;
  fn();
}

export function initShop() {
  WPN.forEach((w, i) => card(w.n, x => { x.setTransform(4, 0, 0, 4, 64, 72); drawWeapon(x, i); }, b => pickWeapon(i, b), i + 1));
  card('', null, buyAmmo, WPN.length + 1);
  const go = document.createElement('button'); go.type = 'button'; go.id = 'shopGo';
  go.innerHTML = '<b></b><kbd class="hint"></kbd>'; go.querySelector('kbd').textContent = t('enter');
  const bk = document.createElement('button'); bk.type = 'button'; bk.id = 'shopBack';
  bk.innerHTML = '<b></b><kbd class="hint"></kbd>';
  bk.addEventListener('click', () => leave(true));
  go.addEventListener('click', () => leave()); shopEl.append(bk, go);
  const bkLabel = () => { bk.querySelector('b').textContent = '← ' + t('back'); bk.querySelector('kbd').textContent = t('escKey'); };
  bkLabel();
  onLang(() => { bkLabel(); if (shopOpen()) paint(); go.querySelector('kbd').textContent = t('enter'); });

  // flèches, touches 1 à 5, Entrée pour continuer
  shopEl.addEventListener('keydown', e => {
    const kids = [...shopEl.children], i = kids.indexOf(document.activeElement);
    const cols = Math.max(1, Math.round(shopEl.clientWidth / kids[0].offsetWidth));
    const m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.code];
    if (m && i >= 0) { e.preventDefault(); kids[Math.min(kids.length - 1, Math.max(0, i + m))].focus(); }
  });
  addEventListener('keydown', e => {
    if (e.repeat || !shopOpen()) return;
    const d = /^(Digit|Numpad)([1-5])$/.exec(e.code);
    if (d) { e.preventDefault(); openAt = 0; shopEl.children[+d[2] - 1].click(); }
    else if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); leave(); }
    else if (e.code === 'Escape' || e.code === 'Backspace') { e.preventDefault(); leave(true); } // Entrée : continuer, même sur une carte
  });
}
