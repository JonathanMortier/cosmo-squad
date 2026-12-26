// Mode hors connexion (bêta, FEATURES.offline) : garde une copie du jeu sur l'appareil.
//
// - À l'installation, tous les fichiers du jeu (FILES) sont mis en cache.
// - Ensuite, chaque fichier est d'abord demandé au réseau (on a toujours la dernière version
//   quand on est en ligne) ; sans réseau, ou s'il ne répond pas en 4 s, on prend la copie.
// - Les polices Google : la copie tout de suite, et mise à jour en arrière-plan.
// - main (/cosmo-squad/) et la bêta (/cosmo-squad/beta/) ont chacun leur cache ; celui de main
//   ne touche jamais aux pages de la bêta.
//
// Quand on ajoute un fichier au jeu, l'ajouter à FILES (sinon il ne marche hors connexion
// qu'après avoir été chargé une fois en ligne), et changer VERSION.
const VERSION = 2;
const FILES = [
  './', 'index.html', 'manifest.json', 'icon-180.png', 'icon-512.png', 'css/style.css',
  'js/main.js', 'js/config.js', 'js/state.js', 'js/utils.js', 'js/i18n.js', 'js/audio.js', 'js/input.js',
  'js/gamepad.js', 'js/level.js', 'js/decor.js', 'js/lifts.js', 'js/physics.js', 'js/player.js',
  'js/enemies.js', 'js/combat.js', 'js/weapons.js', 'js/game.js', 'js/net.js', 'js/rpg.js',
  'js/render/canvas.js', 'js/render/world.js', 'js/render/backdrop.js', 'js/render/sprites.js', 'js/render/hud.js',
  'js/ui/screens.js', 'js/ui/choosers.js', 'js/ui/shop.js', 'js/ui/fit.js', 'js/ui/fullscreen.js',
  'js/ui/qr.js', 'js/ui/scores.js', 'js/ui/saves.js',
  'js/vendor/qrcode.mjs', 'js/vendor/peerjs.min.js'
];
const SCOPE = self.registration.scope;                  // …/cosmo-squad/ ou …/cosmo-squad/beta/
const PREFIX = 'cosmo-squad:' + new URL(SCOPE).pathname + ':';
const CACHE = PREFIX + VERSION;
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(new URL(f, SCOPE), { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// réseau d'abord, copie si pas de réponse (ou au bout de 4 s)
async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  const net = fetch(req).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
  net.catch(() => {}); // hors ligne : géré plus bas
  const late = new Promise(ok => setTimeout(ok, 4000));
  try {
    const r = await Promise.race([net, late]);
    if (r) return r;
  } catch (err) { /* hors ligne */ }
  const copy = await cache.match(req, { ignoreSearch: true })
    || (req.mode === 'navigate' && await cache.match(new URL('./', SCOPE)));
  return copy || net; // pas de copie : on attend quand même le réseau
}

// copie d'abord, mise à jour en arrière-plan (polices)
async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const copy = await cache.match(req);
  const net = fetch(req).then(r => { if (r.ok || r.type === 'opaque') cache.put(req, r.clone()); return r; }).catch(() => copy);
  return copy || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (FONTS.includes(url.hostname)) { e.respondWith(cacheFirst(req)); return; }
  if (!req.url.startsWith(SCOPE)) return;                                   // autre site (serveur PeerJS…)
  if (!SCOPE.endsWith('/beta/') && url.pathname.startsWith(new URL('beta/', SCOPE).pathname)) return; // la bêta a son propre cache
  e.respondWith(networkFirst(req));
});
