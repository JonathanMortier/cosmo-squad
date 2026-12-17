// Son et musique, synthétisés en direct avec WebAudio (aucun fichier audio).
import { KEYS } from './config.js';
import { S } from './state.js';
import { rng, loadInt, save, $ } from './utils.js';
import { t, onLang } from './i18n.js';

let ac = null, master, musG, sfxG, leadBus, noiseBuf, cur = null, wantSong = null;
let audioMode = loadInt(KEYS.audio, 0, 2, 2); // 2 = musique + sons, 1 = sons seuls, 0 = muet

// ---------- Réglage du volume ----------

export function cycleAudio() {
  audioMode = (audioMode + 2) % 3;
  save(KEYS.audio, audioMode);
  initAudio();
  applyVol();
}

function applyVol() {
  if (ac) {
    const n = ac.currentTime;
    musG.gain.setTargetAtTime(audioMode === 2 ? .34 : 0, n, .05);
    sfxG.gain.setTargetAtTime(audioMode ? 1 : 0, n, .05);
  }
  const b = $('sndb');
  if (!b) return;
  const lab = t(['mute', 'sfx', 'all'][audioMode]);
  b.setAttribute('aria-label', t('sound', lab));
  b.title = t('sound', lab);
  b.dataset.m = audioMode;
  b.querySelector('span').textContent = lab;
}

// Les navigateurs n'autorisent le son qu'après un geste : on crée le contexte au premier appui.
function initAudio() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = .9; master.connect(comp);
    musG = ac.createGain(); sfxG = ac.createGain();
    musG.gain.value = 0; sfxG.gain.value = 0;
    musG.connect(master); sfxG.connect(master);
    // écho spatial pour la mélodie
    leadBus = ac.createGain(); leadBus.connect(musG);
    const dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter();
    dl.delayTime.value = .27; fb.gain.value = .32; wet.gain.value = .35; lp.type = 'lowpass'; lp.frequency.value = 2200;
    leadBus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(musG);
    // bruit blanc (explosions, batterie)
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVol();
    setInterval(tickMusic, 25);
    if (ac.state === 'suspended') ac.resume();
    if (wantSong) { const w = wantSong; wantSong = null; music(w); }
  } catch (e) { ac = null; }
}

export function initAudioUI() {
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, initAudio, { capture: true, passive: true });
  $('sndb').addEventListener('click', cycleAudio);
  applyVol(); onLang(applyVol);
  // coupe le son quand l'onglet est caché
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) ac.suspend(); else ac.resume();
  });
}

// ---------- Briques sonores ----------

const mf = m => 440 * Math.pow(2, (m - 69) / 12); // note MIDI → fréquence

function tone(at, freq, dur, type, vol, dest, to, cut) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .006); g.gain.exponentialRampToValueAtTime(.0008, at + dur);
  let n = o;
  if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; o.connect(f); n = f; }
  n.connect(g); g.connect(dest); o.start(at); o.stop(at + dur + .02);
}

function noise(at, dur, vol, type, freq, dest, sweep) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, at);
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, at + dur);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0008, at + dur);
  s.connect(f); f.connect(g); g.connect(dest); s.start(at, Math.random() * .5); s.stop(at + dur + .02);
}

// ---------- Effets sonores ----------

// effet simple : une note qui glisse de f vers « to »
export function snd(f, d, type = 'square', to = f, v = .08) {
  if (!ac) return;
  try { tone(ac.currentTime, f, d, type, v, sfxG, to === f ? 0 : to); } catch (e) {}
}

export function boom(big) {
  if (!ac) return;
  const n = ac.currentTime;
  noise(n, big ? 1.2 : .35, big ? .5 : .3, 'lowpass', big ? 1800 : 1200, sfxG, 60);
  tone(n, big ? 110 : 140, big ? .8 : .25, 'sine', big ? .5 : .35, sfxG, 35);
}

function jingle(notes, step, type = 'square', vol = .07) {
  if (!ac) return;
  const n = ac.currentTime + .02;
  notes.forEach((m, i) => { if (m != null) tone(n + i * step, mf(m), step * 1.6, type, vol, sfxG); });
}

export const JINGLES = {
  start: () => jingle([60, 64, 67, 72, null, 79], .07),
  power: () => jingle([60, 64, 67, 72, 76, 79, 84], .045, 'square', .06),
  life: () => jingle([64, 67, 76, 72, 74, 79], .08, 'triangle', .12),
  check: () => jingle([72, 79, 84], .09, 'triangle', .11),
  win: () => { jingle([67, 72, 76, 79, null, 76, 79, 84], .1); jingle([48, null, 55, null, 60, null, null, 60], .1, 'triangle', .14); },
  boss: () => { boom(true); jingle([60, null, 60, 63, 67, null, 72, null, 75, 79, 84], .09, 'sawtooth', .05); },
  over: () => jingle([72, null, 67, null, 63, null, 60, 59, 58], .16, 'triangle', .13)
};

// ---------- Musique ----------
// Chaque thème est généré à partir d'une grille d'accords, d'une graine et d'un style.

const MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10];
const SONGS = {
  title: {bpm:96, key:57, scale:MIN, prog:[[0,'m'],[8,'M'],[3,'M'],[10,'M'],[0,'m'],[8,'M'],[5,'m'],[7,'M']], bass:'pulse', drums:'soft', seed:11},
  w0: {bpm:118, key:57, scale:MIN, prog:[[0,'m'],[3,'M'],[10,'M'],[8,'M'],[0,'m'],[3,'M'],[5,'m'],[7,'M']], bass:'octave', drums:'rock', seed:22},
  w1: {bpm:130, key:62, scale:MIN, prog:[[0,'m'],[8,'M'],[10,'M'],[0,'m'],[5,'m'],[8,'M'],[7,'M'],[7,'M']], bass:'gallop', drums:'rock', seed:33},
  w2: {bpm:124, key:64, scale:MIN, prog:[[0,'m'],[8,'M'],[3,'M'],[10,'M'],[0,'m'],[8,'M'],[3,'M'],[10,'M']], bass:'octave', drums:'light', seed:44},
  w3: {bpm:112, key:60, scale:DOR, prog:[[0,'m'],[5,'M'],[0,'m'],[5,'M'],[3,'M'],[10,'M'],[5,'M'],[7,'m']], bass:'funk', drums:'light', seed:55},
  w4: {bpm:136, key:53, scale:MIN, prog:[[0,'m'],[8,'M'],[10,'M'],[0,'m'],[5,'m'],[8,'M'],[7,'M'],[7,'M']], bass:'gallop', drums:'rock', seed:66},
  boss: {bpm:150, key:60, scale:MIN, prog:[[0,'m'],[0,'m'],[8,'M'],[10,'M'],[0,'m'],[0,'m'],[1,'M'],[7,'M']], bass:'gallop', drums:'boss', seed:77, lead:'sawtooth'}
};

// Mélodie en phrases A / A / B / A, notes de l'accord sur les temps forts.
function compose(s) {
  const R = rng(s.seed), bars = s.prog.length, mel = new Array(bars * 16).fill(null);
  const tones = b => { const [r, q] = s.prog[b]; return (q === 'm' ? [0, 3, 7] : [0, 4, 7]).map(x => (x + r) % 12); };
  const inScale = m => s.scale.includes(((m - s.key) % 12 + 12) % 12);
  const rhythm = () => {
    const out = []; let st = 0; const D = [2, 2, 2, 2, 4, 4, 1, 1, 3, 6];
    while (st < 32) {
      let d = D[Math.floor(R() * D.length)];
      if (st % 2 === 1 && d !== 1) d = 1;
      d = Math.min(d, 32 - st);
      out.push([st, d, R() < .14 && st > 0]); st += d;
    }
    return out;
  };
  const A = rhythm(), B = rhythm();
  let prev = s.key + 12 + 7;
  const phrase = (rh, b0, last) => {
    for (const [st, d, rest] of rh) {
      if (rest) continue;
      const b = b0 + Math.floor(st / 16), pos = st % 16;
      const ct = tones(b), cand = [];
      for (let m = s.key + 7; m <= s.key + 26; m++) {
        const pc = ((m - s.key) % 12 + 12) % 12;
        if (pos % 4 === 0 ? ct.includes(pc) : inScale(m)) cand.push(m);
      }
      const near = cand.filter(m => Math.abs(m - prev) <= 5 && m !== prev);
      const pick = (near.length ? near : cand)[Math.floor(R() * (near.length ? near.length : cand.length))];
      prev = pick; mel[b0 * 16 + st] = [pick, d];
    }
    if (last) { // finit la boucle sur la tonique
      const b = b0 + 1;
      for (let i = (b0 + 1) * 16 + 8; i < (b0 + 2) * 16; i++) mel[i] = null;
      mel[(b0 + 1) * 16 + 8] = [s.key + 12 + (tones(b)[0] + 12 - 0) % 12, 8];
    }
  };
  for (let b = 0; b < bars; b += 2) phrase(b % 8 === 4 ? B : A, b, b === bars - 2);
  return mel;
}

// Lance un thème : 'title', 'w0'…'w4' (mondes), 'boss', ou null pour couper.
export function music(name) {
  if (!ac) { wantSong = name; return; }
  if (cur && cur.name === name) return;
  if (!name) { cur = null; return; }
  const s = SONGS[name];
  if (!s.mel) s.mel = compose(s);
  // la musique d'un monde accélère un peu à chaque niveau
  cur = { name, s, step: 0, next: ac.currentTime + .08, bpm: s.bpm * (name[0] === 'w' ? 1 + ((S.level - 1) % 5) * .025 : 1) };
}

// Programmation des notes un peu en avance (lookahead) pour un rythme régulier.
function tickMusic() {
  if (!ac || !cur || ac.state !== 'running') return;
  const dur = 60 / cur.bpm / 4;
  if (cur.next < ac.currentTime - .2) cur.next = ac.currentTime + .05;
  while (cur.next < ac.currentTime + .14) { playStep(cur.s, cur.step, cur.next, dur); cur.step++; cur.next += dur; }
}

function playStep(s, i, at, dur) {
  const L = s.prog.length * 16, st = i % L, bar = Math.floor(st / 16), pos = st % 16, [r, q] = s.prog[bar];
  const third = q === 'm' ? 3 : 4, root = s.key - 12 + (r > 6 ? r - 12 : r);
  // basse
  const bp = {pulse:[0,4,8,12], octave:[0,2,4,6,8,10,12,14], gallop:[0,2,3,4,6,7,8,10,11,12,14,15], funk:[0,3,6,8,10,11,14]}[s.bass];
  if (bp.includes(pos)) {
    const up = s.bass === 'octave' && pos % 4 === 2 ? 12 : s.bass === 'funk' && pos === 10 ? 7 : 0;
    tone(at, mf(root + up), dur * (s.bass === 'pulse' ? 3.5 : 1.6), 'sawtooth', .16, musG, 0, 700);
  }
  // arpège
  if (pos % 2 === 0) {
    const ch = [0, third, 7, 12, 7, third][(pos / 2) % 6];
    tone(at, mf(s.key + r + ch + (r > 6 ? -12 : 0)), dur * 1.5, 'square', .028, musG, 0, 2600);
  }
  // nappe
  if (pos === 0) for (const x of [0, third, 7]) tone(at, mf(s.key + r + x + (r > 6 ? -12 : 0)), dur * 15, 'triangle', .022, musG);
  // mélodie
  const n = s.mel[st];
  if (n) tone(at, mf(n[0]), dur * n[1] * .95, s.lead || 'square', s.lead ? .045 : .06, leadBus, 0, s.lead ? 1800 : 0);
  // batterie
  const dr = s.drums;
  const K = {soft:[0,8], light:[0,8,10], rock:[0,6,8], boss:[0,4,8,10,12]}[dr];
  const SN = {soft:[], light:[12], rock:[4,12], boss:[4,12]}[dr];
  if (K.includes(pos)) tone(at, 150, .14, 'sine', .42, musG, 40);
  if (SN.includes(pos)) { noise(at, .13, .2, 'highpass', 1400, musG); tone(at, 190, .08, 'triangle', .12, musG, 120); }
  if (dr === 'boss' || (pos % 2 === 0 && dr !== 'soft') || (dr === 'soft' && pos % 4 === 2)) noise(at, .035, pos % 4 === 2 ? .07 : .045, 'highpass', 7000, musG);
}
