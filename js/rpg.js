// RPG (bêta) : XP, Lv du héros, améliorations au choix et artefacts trouvés dans les boîtes.
// Chaque joueur a son Lv, ses améliorations et ses 2 emplacements d'artefacts (voir mkSlot et heroStats dans state.js).
// Pas de RPG sur 2 téléphones (le 2e téléphone ne fait qu'afficher la partie).
import { PERKS, PERKS_X, ARTS, WPN, FEATURES, ART_CHANCE, xpNeed, modeOf } from './config.js';
import { S, heroStats, innate } from './state.js';
import { $ } from './utils.js';
import { snd, music, JINGLES } from './audio.js';
import { say, burst } from './physics.js';
import { drawHero } from './render/sprites.js';
import { t, onLang } from './i18n.js';
import { fitSel } from './ui/fit.js';
import { showQR } from './ui/qr.js';
import { levelMusic } from './ui/screens.js';

export const rpgOn = () => FEATURES.rpg && !S.net;

const sel = $('sel'), selT = $('selT'), perksEl = $('perks'), lvHero = $('lvHero');
let openAt = 0, who = 0, mode = null, newArt = null, cards = [], relabel = () => {}, done = null;

// ---------- XP ----------

// Joueur qui a porté le coup (S.by : tireur d'une balle ; sinon le joueur courant)
export const credit = () => S.players[S.by ?? S.cur] || S.pl;
export const ups = (q = credit()) => (q && q.ups) || {};

export function gainXP(n, q = credit()) {
  if (!rpgOn() || !q || q.out) return;
  q.xp += n;
  while (q.xp >= xpNeed(q.lv)) {
    q.xp -= xpNeed(q.lv); q.lv++; q.up++;
    if (q.p) { say(q.p.x + 10, q.p.y - 24, t('lvShort') + ' ' + q.lv + ' !', '#b07cff'); burst(q.p.x + 10, q.p.y + 15, '#b07cff', 20, 200); }
  }
}

// Appelé à chaque image de jeu : un joueur a pris un Lv → écran d'amélioration (le jeu se fige)
export function checkLevelUp() {
  if (!rpgOn() || S.state !== 'play') return;
  const i = S.players.findIndex(q => q.up > 0);
  if (i >= 0) openPerks(i);
}

// ---------- Artefacts ----------

// Coup de tête dans une boîte : parfois un artefact en sort (jamais un que le joueur a déjà)
export function maybeArt(x, y) {
  if (!rpgOn()) return;
  const q = S.pl, luck = ups(q).luck || 0;
  if (Math.random() > ART_CHANCE * (1 + .5 * luck)) return;
  const pool = ARTS.filter(a => !q.arts.includes(a.id) && !q.found.includes(a.id) && !innate(q.hero, a.fl));
  if (!pool.length) return;
  const a = pool[Math.floor(Math.random() * pool.length)];
  S.items.push({ x, y, w: 20, h: 20, vx: (S.p.face || 1) * 60, vy: -380, t: 0, type: 'art', art: a.id, on: false });
  snd(1200, .2, 'triangle', 1800, .06);
}

// Artefact ramassé : place libre → on l'équipe ; sinon on choisit lequel remplacer.
// Bêta (artBag) : le jeu ne s'arrête pas, l'artefact va dans le sac et on choisit à la fin du niveau.
export function pickArt(id) {
  const q = S.pl;
  if (q.arts.includes(id) || q.found.includes(id)) return;
  if (q.arts.length < 2) return equipArt(q, id);
  if (FEATURES.artBag) {
    q.found.push(id); JINGLES.power();
    if (q.p) { say(q.p.x + 10, q.p.y - 24, '🎒 ' + artName(id), '#5cf2c8'); burst(q.p.x + 10, q.p.y + 15, '#5cf2c8', 12, 150); }
    return;
  }
  newArt = id; openScreen(S.cur, 'art');
}

// Fin du niveau : pour chaque artefact du sac, remplacer l'un des deux portés ou le laisser, puis fn()
export function bagChoice(i, fn) {
  const q = S.players[i];
  if (!q || !q.found.length || !rpgOn()) return fn();
  newArt = q.found[0]; done = () => { q.found.shift(); bagChoice(i, fn); };
  openScreen(i, 'art');
}

function equipArt(q, id, drop) {
  if (drop) q.arts = q.arts.filter(a => a !== drop);
  q.arts.push(id); q.H = heroStats(q);
  if (q.p) {
    if (id === 'shield') { q.p.shield = true; q.p.shT = 0; }
    say(q.p.x + 10, q.p.y - 24, artName(id), '#5cf2c8'); burst(q.p.x + 10, q.p.y + 15, '#5cf2c8', 16, 180);
  }
  JINGLES.power();
}

const artOf = id => ARTS.find(a => a.id === id);
export const artName = id => t('arts')[ARTS.indexOf(artOf(id))][0];
const artDesc = id => t('arts')[ARTS.indexOf(artOf(id))][1];

// ---------- Écran d'amélioration / d'artefact ----------

function openPerks(i) {
  const q = S.players[i];
  const pool = PERKS.filter(p => (q.ups[p.id] || 0) < p.max && (p.id !== 'heart' || S.lives < 9));
  for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
  // presque tout au maximum : on complète avec des choix sans limite (jamais d'écran vide)
  const extra = PERKS_X.filter(p => p.id !== 'coins' || FEATURES.shop);
  const choices = pool.slice(0, 3).concat(extra).slice(0, 3);
  if (!choices.length) { q.up = 0; return; }
  mode = 'perk'; openScreen(i, 'perk', choices);
  JINGLES.life();
}

function openScreen(i, m, choices = []) {
  who = i; mode = m;
  if (done) { S.state = 'wselect'; music('title'); } // entre deux niveaux (sac d'artefacts)
  else { S.state = 'perk'; music(null); }          // en plein niveau : le jeu se fige
  const q = S.players[i];
  sel.hidden = false; $('msg').hidden = true; showQR(false);
  for (const id of ['heroes', 'weapons', 'shop', 'wallet', 'selBack']) $(id).hidden = true;
  perksEl.hidden = lvHero.hidden = false;
  perksEl.replaceChildren();
  cards = m === 'perk'
    ? choices.map(p => ({ ic: p.ic, txt: () => { const [n, d] = PERKS.includes(p) ? t('perks')[PERKS.indexOf(p)] : t('perksX')[PERKS_X.indexOf(p)]; const lv = q.ups[p.id] || 0;
        return [n, p.max < 99 ? t('perkLv', lv + 1, p.max) : '', d]; }, fn: () => applyPerk(q, p.id) }))
    : [...q.arts.map(a => ({ ic: a, art: true, txt: () => [artName(a), t('artSwap'), artDesc(a)], fn: () => equipArt(q, newArt, a) })),
       { ic: newArt, art: true, no: true, txt: () => [t('artKeep'), t('artLeave', artName(newArt)), ''], fn: () => {} }];
  cards.forEach((c, k) => {
    const b = document.createElement('button'); b.type = 'button';
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 144;
    const x = cv.getContext('2d'); x.font = '72px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c.art ? artOf(c.ic).ic : c.ic, 64, 76);
    if (c.no) { x.strokeStyle = '#ff6b8a'; x.lineWidth = 8; x.beginPath(); x.moveTo(20, 30); x.lineTo(108, 122); x.stroke(); }
    const n = document.createElement('b'), l = document.createElement('i'), d = document.createElement('span');
    const h = document.createElement('kbd'); h.className = 'hint'; h.textContent = k + 1;
    b.append(cv, n, l, d, h); perksEl.append(b); c.el = b;
    b.addEventListener('click', e => { if (performance.now() - openAt < 500 && e.detail === 0) return; choose(c); });
  });
  // portrait du héros, Lv et XP, artefacts portés
  const hc = lvHero.querySelector('canvas').getContext('2d');
  hc.setTransform(1, 0, 0, 1, 0, 0); hc.clearRect(0, 0, 128, 144); hc.setTransform(3.2, 0, 0, 3.2, 64, 40);
  drawHero(hc, q.hero, { air: false, ph: 0, ammo: 0, shield: false, glide: false, slash: 0, dash: 0 });
  relabel = () => {
    const pre = S.coop ? t('player', i + 1) : '';
    selT.textContent = pre + (m === 'perk' ? t('lvUp', q.H.n, q.lv) : t('artFound', artName(newArt)));
    $('lvName').textContent = q.H.n + ' · ' + t('lvShort') + ' ' + q.lv;
    $('lvBar').firstElementChild.style.width = Math.round(100 * q.xp / xpNeed(q.lv)) + '%';
    $('lvArts').textContent = m === 'art' ? artOf(newArt).ic + ' ' + artName(newArt) + ' : ' + artDesc(newArt)
      : t('artsWorn') + ' ' + (q.arts.length ? q.arts.map(a => artOf(a).ic + ' ' + artName(a)).join(', ') : t('artsNone'));
    for (const c of cards) { const [n, l, d] = c.txt(); c.el.querySelector('b').textContent = n; c.el.querySelector('i').textContent = l; c.el.querySelector('span').textContent = d; }
    fitSel();
  };
  relabel();
  // sac d'artefacts (fin de niveau) : curseur sur « Garder les miens » pour ne rien remplacer par mégarde
  (done && m === 'art' ? cards[cards.length - 1] : cards[0]).el.focus({ preventScroll: true });
  openAt = performance.now();
}

function applyPerk(q, id) {
  q.ups[id] = (q.ups[id] || 0) + 1;
  if (id === 'heart') S.lives = Math.min(9, S.lives + 1);
  if (id === 'coins') S.coinN += 25;
  if (id === 'score') S.score += 2000;
  if (id === 'refill') q.ammo = Math.max(q.ammo, Math.round(WPN[q.wpn].max * (1 + .3 * (q.ups.ammo || 0))));
  if (id === 'ammo') { const w = WPN[q.wpn]; q.ammo = Math.min(Math.round(w.max * (1 + .3 * q.ups.ammo)), q.ammo + Math.max(1, Math.round(w.start * .3 * modeOf(S.mode).ammo))); }
  q.H = heroStats(q);
}

function choose(c) {
  if (mode === null) return;
  const q = S.players[who];
  snd(660, .12, 'square', 1320, .06);
  c.fn();
  if (mode === 'perk') q.up = Math.max(0, q.up - 1);
  if (done) { const fn = done; done = null; mode = null; perksEl.hidden = lvHero.hidden = true; return fn(); }
  close();
  checkLevelUp(); // autre Lv en attente (ou l'autre joueur en coop)
}

function close() {
  mode = null; sel.hidden = true; perksEl.hidden = lvHero.hidden = true;
  if (S.state === 'perk') { S.state = 'play'; levelMusic(); }
}
export const perkOpen = () => mode !== null;

export function initRpg() {
  if (!FEATURES.rpg) return;
  onLang(() => { if (mode) relabel(); });
  addEventListener('keydown', e => {
    if (!mode || e.repeat) return;
    const kids = cards.map(c => c.el), i = kids.indexOf(document.activeElement);
    const n = /^(Digit|Numpad)[1-9]$/.test(e.code) ? +e.code.slice(-1) - 1 : -1;
    if (n >= 0 && kids[n]) { e.preventDefault(); openAt = 0; kids[n].click(); return; }
    const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code];
    if (m) { e.preventDefault(); kids[Math.max(0, Math.min(kids.length - 1, (i < 0 ? 0 : i + m)))].focus(); }
  });
}
