// Tableau des 5 meilleurs scores.
// Dans Claude : base de données partagée de l'artifact. Ailleurs : stockage local du navigateur.
import { KEYS, MODE_IDS } from '../config.js';
import { S } from '../state.js';
import { $ } from '../utils.js';
import { t, num, clock } from '../i18n.js';

const hsEl = $('hs');

// Nettoie une entrée (les données partagées ne sont pas fiables)
const clean = e => ({
  name: String(e && e.name || 'Anonyme').slice(0, 12),
  hero: String(e && e.hero || '').slice(0, 12),
  score: Math.max(0, Math.floor(Number(e && e.score) || 0)),
  level: Math.max(1, Math.floor(Number(e && e.level) || 1)),
  time: Math.max(0, Math.floor(Number(e && e.time) || 0)), // durée de la partie en secondes (0 : inconnue)
  mode: MODE_IDS.includes(e && e.mode) ? e.mode : 'normal',
  at: Number(e && e.at) || 0
});

function loadLocal() {
  try { const v = JSON.parse(localStorage.getItem(KEYS.scores)); return Array.isArray(v) ? v.map(clean) : []; }
  catch (e) { return []; }
}
function saveLocal(l) {
  try { localStorage.setItem(KEYS.scores, JSON.stringify(l)); } catch (e) {}
}

let shared = null, local = loadLocal(), db = null, myAt = 0;

// Fusion partagés + locaux, sans doublons, 5 meilleurs
const top5 = () => (shared || []).concat(local)
  .sort((a, b) => b.score - a.score || a.at - b.at)
  .filter((e, i, a) => a.findIndex(o => o.at === e.at && o.name === e.name && o.score === e.score) === i)
  .slice(0, 5);

export function renderHS() {
  const l = top5();
  hsEl.replaceChildren();
  if (!l.length) {
    const li = document.createElement('li'); li.className = 'empty'; li.textContent = t('noScores');
    hsEl.append(li); return;
  }
  for (const e of l) {
    const li = document.createElement('li');
    if (myAt && e.at === myAt) li.className = 'me'; // le score qu'on vient d'enregistrer
    const n = document.createElement('span'); n.className = 'n'; n.textContent = e.name;
    // une colonne par information (alignées d'une ligne à l'autre, voir #hs dans style.css)
    const h = document.createElement('span'); h.className = 'h'; h.textContent = e.hero + (e.mode !== 'normal' ? ' · ' + t('modes')[MODE_IDS.indexOf(e.mode)] : '');
    const lv = document.createElement('span'); lv.className = 'l'; lv.textContent = t('lvl') + ' ' + e.level;
    const tm = document.createElement('span'); tm.className = 'tm'; tm.textContent = e.time ? clock(e.time) : '';
    const s = document.createElement('span'); s.className = 's'; s.textContent = num(e.score);
    li.append(n, h, lv, tm, s); hsEl.append(li);
  }
}

export function clearMine() { myAt = 0; }

// Le score actuel entre-t-il dans le top 5 ?
export const qualifies = () => { const l = top5(); return S.score > 0 && (l.length < 5 || S.score > l[l.length - 1].score); };

// Enregistre le score. Renvoie true s'il est partagé, false s'il est gardé sur l'appareil.
export async function saveScore(name) {
  const e = { name: name || t('anon'), hero: S.coop ? S.players.map(q => q.H.n).join('+') : S.H.n, score: S.score, level: S.level, time: Math.floor(S.total), mode: S.mode, at: Date.now() };
  myAt = e.at;
  if (db) {
    try {
      await db.collection('scores').add(e);
      // ne garde que les 5 meilleurs
      try {
        const s = await db.collection('scores').orderBy('score', 'desc').get();
        for (const d of s.docs.slice(5)) await db.collection('scores').doc(d.id).delete();
      } catch (x) {}
      if (!shared) shared = [];
      shared = shared.concat([clean(e)]); renderHS();
      return true;
    } catch (x) {}
  }
  local = local.concat([clean(e)]).sort((a, b) => b.score - a.score).slice(0, 5);
  saveLocal(local); renderHS();
  return false;
}

export function initScores() {
  renderHS();
  // base partagée, disponible seulement quand le jeu tourne dans Claude
  (async () => {
    try {
      const d = await window.claude?.use?.('db');
      if (!d) return;
      db = d;
      db.collection('scores').orderBy('score', 'desc').limit(5).onSnapshot(
        s => { shared = s.docs.map(x => clean(x.data())); renderHS(); },
        () => { db = null; shared = null; renderHS(); });
    } catch (e) {}
  })();
}
