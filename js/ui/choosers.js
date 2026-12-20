// Écrans de choix : héros (avant le 1er niveau ou sur demande) et arme (avant chaque niveau).
import { HEROES, WPN, KEYS, FEATURES } from '../config.js';
import { S, setHero } from '../state.js';
import { $, save } from '../utils.js';
import { snd, music } from '../audio.js';
import { drawHero, drawWeapon } from '../render/sprites.js';
import { showQR } from './qr.js';
import { t, onLang } from '../i18n.js';
import { fitSel } from './fit.js';

const sel = $('sel'), heroesEl = $('heroes'), weaponsEl = $('weapons'), selT = $('selT');
let selOpenAt = 0, afterSelect = null, afterWeapon = null, backFn = null;

function openGrid(grid, title, idx) {
  sel.hidden = false; $('msg').hidden = true; showQR(false); sel.scrollTop = 0; selT.textContent = title;
  heroesEl.hidden = grid !== heroesEl; $('shop').hidden = $('wallet').hidden = true;
  weaponsEl.hidden = grid !== weaponsEl; $('perks').hidden = $('lvHero').hidden = true;
  [...grid.children].forEach((b, i) => b.classList.toggle('last', i === idx)); // dernier choix mis en avant
  grid.children[idx].focus({ preventScroll: true });
  fitSel();
  music('title');
  selOpenAt = performance.now();
}

// who : numéro du joueur en coop (« Joueur 1 : … »), 0 en solo
let title = () => '';
const pre = who => who ? t('player', who) : '';
export function showSelect(fn, who = 0) {
  afterSelect = fn; S.state = 'select'; backFn = null; $('selBack').hidden = true;
  title = () => pre(who) + t('chooseHero');
  openGrid(heroesEl, title(), S.hero);
}
// prev (bêta) : écran précédent, pour le bouton Retour (par exemple le choix du héros)
export function showWeapons(n, fn, who = 0, prev = null) {
  afterWeapon = fn; S.state = 'wselect';
  backFn = FEATURES.ux ? prev : null; $('selBack').hidden = !backFn;
  title = () => t('level', n) + ' · ' + pre(who) + t('chooseWeapon');
  openGrid(weaponsEl, title(), S.wpn);
}
function goBack() {
  if (!backFn || performance.now() - selOpenAt < 400) return;
  const fn = backFn; backFn = null; $('selBack').hidden = true;
  snd(440, .15, 'triangle', 880); sel.hidden = true; fn();
}

// Change la langue des cartes et du titre
function relabel() {
  [...heroesEl.children].forEach((b, i) => { const [k, d] = t('heroes')[i]; b.querySelector('i').textContent = k; b.querySelector('span').textContent = d; });
  [...weaponsEl.children].forEach((b, i) => { const [n, k, d] = t('weapons')[i]; b.querySelector('b').textContent = n; b.querySelector('i').textContent = k; b.querySelector('span').textContent = d; });
  if (!sel.hidden && $('shop').hidden) { selT.textContent = title(); fitSel(); }
}
export function hideChoosers() { sel.hidden = true; $('shop').hidden = $('wallet').hidden = true; }

// Carte cliquable : aperçu dessiné, nom, type, description, raccourci clavier.
function card(grid, i, name, kind, desc, draw, pick) {
  const b = document.createElement('button'); b.type = 'button';
  const c = document.createElement('canvas'); c.width = 128; c.height = 144;
  const a = document.createElement('b'); a.textContent = name;
  const k = document.createElement('i'); k.textContent = kind;
  const d = document.createElement('span'); d.textContent = desc;
  const key = document.createElement('kbd'); key.className = 'hint'; key.textContent = i + 1;
  b.append(c, a, k, d, key); grid.append(b);
  draw(c.getContext('2d'));
  b.addEventListener('click', e => {
    // ignore l'Espace relâché juste après l'ouverture (appui venu de l'écran précédent)
    if (e.detail === 0 && performance.now() - selOpenAt < 400) return;
    snd(440, .15, 'triangle', 880); sel.hidden = true; backFn = null; $('selBack').hidden = true; pick();
  });
}

// Touches 1 à 8 : choix direct
function pickByKey(e) {
  const g = S.state === 'select' ? heroesEl : weaponsEl, b = g.children[+e.code.slice(-1) - 1];
  if (b) { e.preventDefault(); selOpenAt = 0; b.click(); }
}

export function initChoosers() {
  HEROES.forEach((h, i) => card(heroesEl, i, h.n, h.k, h.d,
    x => { x.setTransform(3.2, 0, 0, 3.2, 64, 40); drawHero(x, i, { air: false, ph: 0, ammo: 0, shield: false, glide: false, slash: 0, dash: 0 }); },
    () => { setHero(i); save(S.cur ? KEYS.hero2 : KEYS.hero, i); afterSelect && afterSelect(); }));
  WPN.forEach((w, i) => card(weaponsEl, i, w.n, w.k, w.d,
    x => { x.setTransform(4, 0, 0, 4, 64, 72); drawWeapon(x, i); },
    () => { if (S.wpn !== i) S.ammo = 0; S.wpn = i; save(S.cur ? KEYS.weapon2 : KEYS.weapon, i); afterWeapon && afterWeapon(); }));

  relabel(); onLang(relabel);

  // bouton Retour du choix de l'arme (bêta) : Échap ou Retour arrière au clavier
  const bk = $('selBack'), bkLabel = () => { bk.querySelector('b').textContent = '← ' + t('back'); bk.querySelector('kbd').textContent = t('escKey'); };
  bkLabel(); onLang(bkLabel);
  bk.addEventListener('click', e => { if (e.detail === 0) selOpenAt = 0; goBack(); });
  addEventListener('keydown', e => {
    if (backFn && !sel.hidden && !weaponsEl.hidden && (e.code === 'Escape' || e.code === 'Backspace')) { e.preventDefault(); selOpenAt = 0; goBack(); }
  });

  // flèches pour se déplacer dans la grille
  for (const g of [heroesEl, weaponsEl]) g.addEventListener('keydown', e => {
    const kids = [...g.children], i = kids.indexOf(document.activeElement);
    if (i < 0) return;
    const cols = Math.max(1, Math.round(g.clientWidth / kids[0].offsetWidth));
    const m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.code];
    if (m) { e.preventDefault(); kids[Math.min(kids.length - 1, Math.max(0, i + m))].focus(); }
  });

  addEventListener('keydown', e => {
    if (e.repeat || e.target === $('nm')) return;
    if ((S.state === 'select' || S.state === 'wselect') && $('shop').hidden && /^(Digit|Numpad)[1-8]$/.test(e.code)) pickByKey(e);
  });
}
