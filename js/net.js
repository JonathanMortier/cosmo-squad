// Jeu à 2 sur 2 téléphones (WebRTC, bibliothèque PeerJS).
//
// Le téléphone 1 (« host ») fait tourner la partie comme en coop locale ; le joueur 2 y est
// piloté par les commandes reçues du téléphone 2. Environ 20 fois par seconde, le téléphone 1
// envoie l'état de la partie (joueurs, sbires, tirs, bonus…). Le téléphone 2 (« guest ») ne
// simule rien : il reconstruit le même niveau (génération déterministe), applique ces états
// et lisse les mouvements entre deux envois.
//
// Le service public de PeerJS sert seulement à mettre les deux téléphones en relation ;
// la partie passe ensuite directement de l'un à l'autre. La bibliothèque n'est chargée
// que si l'on choisit ce mode.
import { BETA } from './config.js';
import { S, setHero, mkSlot } from './state.js';
import { KEYS } from './config.js';
import { loadInt } from './utils.js';
import { keysOf, jumps, shots, remoteJump, use, setFireEnabled } from './input.js';
import { burst } from './physics.js';
import { music, JINGLES } from './audio.js';
import { netConnected, netLost, netGuestScreen, netWait, netStatus, startLevel } from './ui/screens.js';
import { showSelect, showWeapons } from './ui/choosers.js';

const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans 0/O ni 1/I/L, faciles à confondre
const SEND_EVERY = .05; // un état toutes les 50 ms

let peer = null, conn = null, sendT = 0, sentCoins = -1, sentMods = -1, nextId = 0;
let pending = null;         // téléphone 1 : suite du jeu après le choix du joueur 2
let lastIn = '', inT = 0, seenJumps = 0, seenShots = 0, shotT = 0;
let lastRecv = 0, pingT = 0; // présence : une coupure est détectée après 6 s sans nouvelles
const TIMEOUT = 6000;

// ---------- Connexion ----------

function loadLib() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = new URL('./vendor/peerjs.min.js', import.meta.url).href;
    s.onload = ok; s.onerror = ko;
    document.head.append(s);
  });
}

// Serveur de mise en relation : celui de PeerJS, ou un serveur local pour les tests (?peerhost=…)
// Serveurs ICE : plusieurs STUN (adresse publique de chaque appareil) et les relais TURN de PeerJS
// (quand la liaison directe est impossible). Les trouver tous les deux sur le même Wi-Fi ne suffit
// pas toujours : certains navigateurs cachent l'adresse locale, et certaines box bloquent le retour.
const ICE = { iceServers: [
  { urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }
], sdpSemantics: 'unified-plan' };
function opts() {
  const q = new URLSearchParams(location.search), h = q.get('peerhost');
  return h ? { host: h, port: +q.get('peerport') || 9000, path: q.get('peerpath') || '/', secure: false, config: ICE } : { config: ICE };
}
// Délai pour relier les deux appareils une fois le code trouvé
const LINK_TIMEOUT = 20000;
let linkTimer = 0, hostCode = '';
const clearLinkTimer = () => { clearTimeout(linkTimer); linkTimer = 0; };

// Détail technique affiché quand la liaison échoue : réponse reçue ou non, état ICE,
// types d'adresses trouvées de chaque côté (host : réseau local, srflx : adresse publique, relay : relais TURN)
function watch(c) {
  const d = c.diag = { loc: new Set(), rem: new Set(), ice: '', sdp: false, err: '' };
  const hook = () => {
    const pc = c.peerConnection;
    if (!pc || pc.cosmoWatched) return !!pc;
    pc.cosmoWatched = true;
    pc.addEventListener('icecandidate', e => { if (e.candidate && e.candidate.type) d.loc.add(e.candidate.type); });
    pc.addEventListener('iceconnectionstatechange', () => { d.ice = pc.iceConnectionState; if (pc.remoteDescription) d.sdp = true; });
    const add = pc.addIceCandidate.bind(pc); // candidats reçus de l'autre appareil
    pc.addIceCandidate = (x, ...r) => { const m = / typ (\w+)/.exec((x && x.candidate) || ''); if (m) d.rem.add(m[1]); d.sdp = d.sdp || !!pc.remoteDescription; return add(x, ...r); };
    return true;
  };
  if (!hook()) { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 50) clearInterval(iv); }, 100); }
  c.on('error', e => { d.err = (e && (e.type || e.message)) || 'error'; });
}
// Ligne de diagnostic : réponse reçue (sdp), état ICE, types d'adresses trouvées de chaque côté
// (host : réseau local, srflx : adresse publique, relay : relais TURN), erreur éventuelle
function diag(c) {
  const d = c && c.diag; if (!d) return 'diag: —';
  const pc = c.peerConnection;
  if (pc) { try { if (pc.remoteDescription) d.sdp = true; if (pc.iceConnectionState) d.ice = pc.iceConnectionState; } catch (e) {} }
  return 'sdp: ' + (d.sdp ? 'ok' : '—') + ' · ice: ' + (d.ice || '—') + ' · local: ' + ([...d.loc].join('+') || '0') +
    ' · distant: ' + ([...d.rem].join('+') || '0') + (d.err ? ' · err: ' + String(d.err).slice(0, 60) : '');
}
const idOf = code => 'cosmo-squad-' + (BETA ? 'beta-' : '') + code.toLowerCase();
const newCode = () => Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');

// Téléphone 1 : crée une partie et attend le téléphone 2.
export async function hostGame() {
  stop();
  netStatus('netStarting');
  try { await loadLib(); } catch (e) { netStatus('netError'); return; }
  const code = hostCode = newCode(), p = peer = new Peer(idOf(code), opts());
  p.on('open', () => { if (peer === p) netStatus('netWaiting', code); });
  p.on('error', e => {
    if (peer !== p) return;
    if (e.type === 'unavailable-id') hostGame(); // code déjà pris : on en tire un autre
    else if (!S.net) netStatus('netError');
  });
  p.on('connection', c => {
    if (S.net) { c.close(); return; } // déjà en partie avec un autre téléphone
    if (conn) try { conn.close(); } catch (e) {} // tentative précédente restée bloquée : on la remplace
    netStatus('netLinking', code);
    link(c, 'host');
    clearLinkTimer();
    linkTimer = setTimeout(() => { // la liaison n'aboutit pas : on attend un nouvel essai
      if (peer === p && conn === c && !S.net) { const d = diag(c); conn = null; try { c.close(); } catch (e) {} netStatus('netFailHost', code, d); }
    }, LINK_TIMEOUT);
  });
}

// Téléphone 2 : rejoint la partie dont on a le code.
export async function joinGame(code) {
  stop();
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) { netStatus('netNotFound'); return; }
  netStatus('netConnecting');
  try { await loadLib(); } catch (e) { netStatus('netError'); return; }
  const p = peer = new Peer(opts());
  let c = null;
  p.on('open', () => {
    if (peer !== p) return;
    netStatus('netLinking'); // serveur joint : on relie maintenant les deux appareils
    c = p.connect(idOf(code), { reliable: true });
    link(c, 'guest');
    clearLinkTimer();
    linkTimer = setTimeout(() => { if (peer === p && !S.net) { const d = diag(c); stop(); netStatus('netFail', '', d); } }, LINK_TIMEOUT);
  });
  p.on('error', e => {
    if (peer !== p || S.net) return;
    clearLinkTimer();
    if (e.type === 'peer-unavailable') netStatus('netNotFound');
    else if (c) netStatus('netFail', '', diag(c) + ' · peer: ' + e.type); // échec pendant la liaison
    else netStatus('netError', '', 'peer: ' + e.type);
  });
}

function link(c, mode) {
  conn = c; seenJumps = seenShots = 0; lastIn = '';
  watch(c);
  c.on('open', () => { if (conn !== c) return; clearLinkTimer(); S.net = mode; lastRecv = performance.now(); netConnected(mode); });
  c.on('data', m => { lastRecv = performance.now(); try { (mode === 'host' ? onHostData : onGuestData)(m); } catch (e) { console.error(e); } });
  const lost = () => {
    if (conn !== c) return;
    conn = null; const was = S.net; S.net = null;
    if (was) dropped(was);
    else { // fermée avant d'être ouverte (liaison impossible)
      clearLinkTimer();
      setTimeout(() => { // laisse arriver le message d'erreur éventuel
        if (mode === 'guest') netStatus('netFail', '', diag(c)); else if (peer) netStatus('netFailHost', hostCode, diag(c));
      }, 50);
    }
  };
  c.on('close', lost); c.on('error', lost);
}

// Page fermée : on prévient l'autre téléphone tout de suite
addEventListener('pagehide', () => { if (conn) try { conn.close(); } catch (e) {} });

// Arrête tout (retour au menu)
export function stop() {
  clearLinkTimer();
  const p = peer; peer = null; conn = null; S.net = null; pending = null;
  if (p) try { p.destroy(); } catch (e) {}
}

function send(m) { if (conn && conn.open) conn.send(m); }

// Connexion perdue en cours de partie
function dropped(mode) {
  if (mode === 'host') {
    // le joueur 2 quitte la partie : le joueur 1 continue seul
    const q = S.players[1];
    if (q) { q.out = q.gone = true; if (q.p) q.p.hidden = true; }
    S.coop = false; S.players.splice(1); use(0);
    if (pending) { const f = pending; pending = null; f(null); }
  }
  netLost(mode);
}

// ---------- Téléphone 1 (host) ----------

// Début d'un niveau : le téléphone 2 le construit de son côté.
export function sendLevel(n) {
  if (S.net !== 'host') return;
  S.enemies.forEach((e, i) => { e.id = i; }); nextId = S.enemies.length;
  S.coins.forEach((c, i) => { c.id = i; });
  S.mods = []; sentCoins = sentMods = -1; sendT = 0;
  send({ t: 'level', n, pl: S.players.map(q => [q.hero, q.wpn, q.out ? 1 : 0]), li: S.lives, sc: S.score, co: S.coinN, md: S.mode });
}

// Écran de fin de niveau ou game over, affiché aussi sur le téléphone 2
export function sendScreen(k) {
  if (S.net !== 'host') return;
  send({ t: 'scr', k, n: S.level, c: S.coinN, s: S.score, tm: S.timer, tot: S.total });
}

// Le joueur 2 choisit son héros ou son arme sur son téléphone ; next() reprend ensuite.
export function askPick(k, n, next) {
  pending = i => {
    if (i != null && S.players[1]) {
      use(1);
      if (k === 'hero') setHero(i);
      else { if (S.wpn !== i) S.ammo = 0; S.wpn = i; }
      use(0);
    }
    next();
  };
  netWait(k === 'hero' ? 'waitHero' : 'waitWpn');
  send({ t: 'pick', k, n, cur: S.players[1] ? (k === 'hero' ? S.players[1].hero : S.players[1].wpn) : 0 });
}

function onHostData(m) {
  if (m.t === 'in') { // commandes du joueur 2
    const ks = keysOf(1);
    ks.left = !!m.l; ks.right = !!m.r; ks.jump = !!m.j; ks.fire = !!m.f;
    if (m.n > seenJumps) { seenJumps = m.n; if (S.state === 'play') remoteJump(1); }
    if (m.s > seenShots) { seenShots = m.s; if (!m.f) { ks.fire = true; shotT = .08; } } // tir bref : tenu 80 ms
  } else if (m.t === 'pick' && pending) {
    const f = pending; pending = null; f(m.i | 0);
  }
}

const r = v => Math.round(v), d = v => Math.round((v || 0) * 100) / 100;

function pack() {
  for (const e of S.enemies) if (e.id == null) e.id = nextId++; // sbires appelés par le boss
  const m = {
    t: 's', st: S.state, sc: S.score, li: S.lives, co: S.coinN, ti: d(S.timer), sh: d(S.shake),
    P: S.players.map(q => {
      const p = q.p || {};
      return [r(p.x), r(p.y), p.face, p.on ? 1 : 0, p.hidden ? 1 : 0, d(p.inv), r(p.run || 0), p.glide ? 1 : 0, d(p.slash), d(p.dash),
        p.shield ? 1 : 0, q.ammo, q.out ? 1 : 0, q.wait > 0 ? 1 : 0, q.wpn, q.hero, d(p.big || 0)];
    }),
    E: S.enemies.map(e => [e.id, r(e.x), r(e.y), e.dir, d(e.dead), e.kind || 'walk', e.hp, d(e.squash), d(e.charge), e.hunt ? 1 : 0, e.h, e.tough ? 1 : 0]),
    I: S.items.map(it => [r(it.x), r(it.y), it.type, d(it.t)]),
    B: S.bullets.map(b => [r(b.x), r(b.y), b.k, r(b.vx), r(b.vy)]),
    F: S.plasma.map(b => [r(b.x), r(b.y), b.k === 'fire' ? 1 : b.k === 'meteor' ? 2 : 0, r(b.vx), r(b.vy)]),
    X: S.boss ? [r(S.boss.x), r(S.boss.y), S.boss.dir, S.boss.hp, S.boss.max, S.boss.k, d(S.boss.dead), d(S.boss.flash), d(S.boss.inv), d(S.boss.wake), S.boss.type || 0, d(S.boss.alpha ?? 1), S.boss.st || 0, S.boss.sub || 0] : 0,
    R: S.rocket ? [r(S.rocket.y), S.rocket.show ? 1 : 0, S.rocket.go ? 1 : 0] : 0,
    K: S.checkpoint && S.checkpoint.hit ? 1 : 0,
    T: S.texts.map(x => [r(x.x), r(x.y), x.s, x.c, d(x.life)])
  };
  if (S.coins.length !== sentCoins) { sentCoins = S.coins.length; m.C = S.coins.map(c => c.id); }
  if (S.mods.length !== sentMods) { sentMods = S.mods.length; m.G = S.mods; }
  return m;
}

// ---------- Téléphone 2 (guest) ----------

// Téléphone 2 : deux emplacements de joueur (le 2e est le mien)
function twoSlots() {
  S.coop = true;
  if (!S.players[1]) S.players[1] = mkSlot(loadInt(KEYS.hero2, 0, 7, 1), loadInt(KEYS.weapon2, 0, 3, 0));
}

function onGuestData(m) {
  if (m.t === 'level') {
    if (m.md) S.mode = m.md; // même mode de difficulté que le téléphone 1
    twoSlots();
    m.pl.forEach(([h, w, out], i) => { use(i); setHero(h); S.wpn = w; S.players[i].out = !!out; });
    use(0);
    S.lives = m.li; S.score = m.sc; S.coinN = m.co;
    startLevel(m.n); // même niveau, même graine : identique au téléphone 1
    S.enemies.forEach((e, i) => { e.id = i; });
    S.coins.forEach((c, i) => { c.id = i; });
  } else if (m.t === 's') apply(m);
  else if (m.t === 'scr') netGuestScreen(m);
  else if (m.t === 'pick') {
    // à moi (joueur 2) de choisir, sur ce téléphone
    twoSlots(); use(1);
    if (m.k === 'hero') setHero(m.cur); else S.wpn = m.cur;
    const done = () => { send({ t: 'pick', k: m.k, i: m.k === 'hero' ? S.hero : S.wpn }); use(0); netWait('waitHost'); };
    if (m.k === 'hero') showSelect(done, 2); else showWeapons(m.n, done, 2);
  }
}

// Place un objet reçu : lissage s'il est proche, saut direct s'il est loin (ou nouveau)
function aim(o, x, y, fresh) {
  o.tx = x; o.ty = y;
  if (fresh || Math.abs(o.x - x) > 160 || Math.abs(o.y - y) > 160) { o.x = x; o.y = y; }
}

function apply(m) {
  if (m.st === 'win' && S.state === 'play') { music(null); JINGLES.win(); }
  S.state = m.st;
  S.score = m.sc; S.lives = m.li; S.coinN = m.co; S.timer = m.ti; S.shake = Math.max(S.shake, m.sh);
  m.P.forEach((a, i) => {
    const q = S.players[i];
    if (!q || !q.p) return;
    const p = q.p, hid = !!a[4];
    aim(p, a[0], a[1], p.hidden && !hid);
    p.face = a[2]; p.on = !!a[3]; p.hidden = hid; p.inv = a[5]; p.run = a[6]; p.glide = !!a[7]; p.slash = a[8]; p.dash = a[9]; p.shield = !!a[10];
    q.ammo = a[11]; q.out = !!a[12]; q.wait = a[13]; q.wpn = a[14]; p.big = a[16] || 0;
    if (q.hero !== a[15]) { use(i); setHero(a[15]); use(0); }
  });
  const me = S.players[1]; // bouton Tir de ce téléphone : celui du joueur 2
  if (me) setFireEnabled(me.ammo > 0 || !!(me.H && me.H.sword) || !!(me.p && me.p.big > 0));
  const old = new Map(S.enemies.map(e => [e.id, e]));
  S.enemies = m.E.map(a => {
    let e = old.get(a[0]), fresh = !e;
    if (!e) e = { id: a[0], x: a[1], y: a[2], w: 26, h: 24, vx: 0, vy: 0 };
    aim(e, a[1], a[2], fresh);
    const was = e.dead;
    e.dir = a[3]; e.dead = a[4]; e.kind = a[5]; e.hp = a[6]; e.squash = a[7]; e.charge = a[8]; e.hunt = !!a[9]; e.h = a[10]; e.tough = !!a[11]; e.act = true;
    if (!was && e.dead > 0) burst(e.x + 13, e.y + 12, '#b07cff', 10, 150);
    return e;
  });
  S.items = m.I.map(([x, y, type, t]) => ({ x, y, w: 20, h: 20, type, t }));
  S.bullets = m.B.map(([x, y, k, vx, vy]) => ({ x, y, k, vx, vy }));
  S.plasma = m.F.map(([x, y, f, vx, vy]) => ({ x, y, k: f === 1 ? 'fire' : f === 2 ? 'meteor' : undefined, vx, vy }));
  if (m.X) {
    const [x, y, dir, hp, max, k, dead, flash, inv, wake, type, alpha, st, sub] = m.X, fresh = !S.boss;
    if (!S.boss) S.boss = { w: 72, h: 70, x, y };
    aim(S.boss, x, y, fresh);
    Object.assign(S.boss, { dir, hp, max, k, dead, flash, inv, wake, type, alpha, st: st || null, sub });
  } else S.boss = null;
  if (m.R && S.rocket) { S.rocket.y = m.R[0]; S.rocket.show = !!m.R[1]; S.rocket.go = !!m.R[2]; }
  if (S.checkpoint) S.checkpoint.hit = !!m.K;
  S.texts = m.T.map(([x, y, s, c, life]) => ({ x, y, s, c, life }));
  if (m.C) { const keep = new Set(m.C); S.coins = S.coins.filter(c => keep.has(c.id)); }
  if (m.G) for (const [x, y, c] of m.G) if (S.grid[y]) S.grid[y][x] = c;
}

// ---------- À chaque image ----------

export function netFrame(dt) {
  if (!S.net || !conn) return;
  if (performance.now() - lastRecv > TIMEOUT) { // plus de nouvelles : connexion perdue
    const c = conn; conn = null; const was = S.net; S.net = null;
    try { c.close(); } catch (e) {}
    dropped(was); return;
  }
  if (S.net === 'host') {
    if (shotT > 0 && (shotT -= dt) <= 0) keysOf(1).fire = false;
    if ((S.state === 'play' || S.state === 'win') && (sendT -= dt) <= 0) { sendT = SEND_EVERY; send(pack()); }
    else if ((pingT -= dt) <= 0) { pingT = 1; send({ t: 'p' }); } // signe de vie dans les menus
    return;
  }
  // téléphone 2 : envoie ses commandes quand elles changent (et régulièrement)
  const k = keysOf(0), sig = [k.left, k.right, k.jump, k.fire, jumps[0], shots[0]].map(Number).join('');
  inT -= dt;
  if (sig !== lastIn || inT <= 0) { lastIn = sig; inT = .25; send({ t: 'in', l: k.left, r: k.right, j: k.jump, f: k.fire, n: jumps[0], s: shots[0] }); }
  // lissage des positions et avance des tirs entre deux états reçus
  const f = Math.min(1, dt * 16), ease = o => { if (o && o.tx != null) { o.x += (o.tx - o.x) * f; o.y += (o.ty - o.y) * f; } };
  for (const q of S.players) ease(q.p);
  for (const e of S.enemies) ease(e);
  ease(S.boss);
  for (const b of S.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
  for (const b of S.plasma) { b.x += b.vx * dt; b.y += b.vy * dt; }
}
