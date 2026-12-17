// Écrans de choix : héros (avant le 1er niveau ou sur demande) et arme (avant chaque niveau).
import { HEROES, WPN, KEYS } from '../config.js';
import { S, setHero } from '../state.js';
import { $, save } from '../utils.js';
import { snd, music } from '../audio.js';
import { drawHero, drawWeapon } from '../render/sprites.js';
import { showQR } from './qr.js';

const sel = $('sel'), heroesEl = $('heroes'), weaponsEl = $('weapons'), selT = $('selT');
let selOpenAt = 0, afterSelect = null, afterWeapon = null;

function openGrid(grid, title, idx) {
  sel.hidden = false; $('msg').hidden = true; showQR(false); sel.scrollTop = 0; selT.textContent = title;
  heroesEl.hidden = grid !== heroesEl;
  weaponsEl.hidden = grid !== weaponsEl;
  [...grid.children].forEach((b, i) => b.classList.toggle('last', i === idx)); // dernier choix mis en avant
  grid.children[idx].focus({ preventScroll: true });
  music('title');
  selOpenAt = performance.now();
}

// who : « Joueur 1 : » en coop, vide en solo
export function showSelect(fn, title = 'Choisis ton héros') {
  afterSelect = fn; S.state = 'select';
  openGrid(heroesEl, title.charAt(0).toUpperCase() + title.slice(1), S.hero);
}
export function showWeapons(n, fn, who = '') {
  afterWeapon = fn; S.state = 'wselect';
  openGrid(weaponsEl, 'Niveau ' + n + ' · ' + (who ? who + 'choisis ton arme' : 'Choisis ton arme'), S.wpn);
}
export function hideChoosers() { sel.hidden = true; }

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
    snd(440, .15, 'triangle', 880); sel.hidden = true; pick();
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
    if ((S.state === 'select' || S.state === 'wselect') && /^(Digit|Numpad)[1-8]$/.test(e.code)) pickByKey(e);
  });
}
