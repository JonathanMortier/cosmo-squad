// Constantes du jeu : physique, héros, armes et mondes.

export const T = 32;      // taille d'une case en pixels
export const ROWS = 14;   // nombre de lignes d'un niveau
export const STEP = 1 / 120; // pas de temps fixe de la simulation

// Cases solides : sol, roche, plateforme, bloc « ? », bloc vide, caisse turquoise,
// bloc « ? » qui cache un champi cosmique (même aspect qu'un bloc « ? »),
// plateforme friable (« C », et « c » quand elle tremble avant de tomber)
export const SOLID = new Set(['#', 'R', '=', '?', 'B', '!', 'M', 'C', 'c']);
export const MUSH_TIME = 15; // durée du champi cosmique (secondes)

// RPG (bêta) : le héros gagne de l'XP en battant les sbires et monte de niveau (Lv).
// XP pour passer du Lv n au Lv n+1
export const xpNeed = lv => 40 + 25 * (lv - 1);
// Améliorations proposées à chaque Lv (3 au hasard parmi celles qui ne sont pas au maximum)
export const PERKS = [
  { id: 'speed', ic: '👟', max: 5 },  // +8 % de vitesse
  { id: 'jump',  ic: '⬆️', max: 4 },  // saut plus haut (bêta : +3 % de vitesse, soit environ +6 % de hauteur comme annoncé)
  { id: 'heart', ic: '❤️', max: 99 }, // +1 vie tout de suite
  { id: 'ammo',  ic: '🔋', max: 3 },  // +30 % de munitions (départ, recharges, maximum)
  { id: 'power', ic: '💥', max: 3 },  // +1 dégât sur les boss
  { id: 'guard', ic: '✨', max: 2 },  // +0,75 s d'invincibilité après un coup
  { id: 'luck',  ic: '🍀', max: 3 }   // plus de bonus lâchés et d'artefacts dans les boîtes
];
// Choix sans limite, proposés quand il reste moins de 3 améliorations possibles
// (sinon, une fois tout au maximum, l'écran de Lv n'avait plus aucun choix)
export const PERKS_X = [
  { id: 'coins',  ic: '💰', max: Infinity }, // +25 pièces (boutique)
  { id: 'refill', ic: '🎯', max: Infinity }, // munitions rechargées au maximum
  { id: 'score',  ic: '⭐', max: Infinity }  // +2000 points
];
// Artefacts : trouvés dans les boîtes (caisses turquoise et blocs ?), 2 au plus sur le héros.
// fl : pouvoir de héros donné par l'artefact (le même que celui du héros qui l'a déjà)
export const ARTS = [
  { id: 'shield', ic: '🛡️', fl: 'shield' }, // bouclier qui encaisse un coup (recharge 8 s)
  { id: 'boots',  ic: '🥾', fl: 'boots' },  // saute beaucoup plus haut
  { id: 'sword',  ic: '🗡️', fl: 'sword' },  // épée quand il n'y a plus de munitions
  { id: 'feather',ic: '🪶', fl: 'air' },    // double saut
  { id: 'umbrella',ic: '☂️', fl: 'glide' }, // vol plané
  { id: 'jet',    ic: '🚀', fl: 'dash' },   // dash en l'air
  { id: 'magnet', ic: '🧲', fl: 'magnet' }  // aimant à pièces, bonus plus fréquents
];
export const ART_CHANCE = .2; // chance qu'une boîte contienne un artefact (plus avec la Chance)

export const G = 1150;    // gravité
export const ACC = 1500;  // accélération au sol
export const FRIC = 1700; // freinage

// Chaque héros a une vitesse, une force de saut et un pouvoir (drapeau).
export const HEROES = [
  {n:'Nova', k:'Astronaute', d:'Double saut : appuie encore sur Saut en l’air.', run:240, jump:640, air:1},
  {n:'Bolt', k:'Robot', d:'Bouclier qui encaisse un coup (recharge 8 s). Écrase fort les boss.', run:205, jump:610, shield:1, stomp:5},
  {n:'Zia', k:'Alienne', d:'Plane : garde Saut appuyé en tombant.', run:235, jump:630, glide:1},
  {n:'Rex', k:'Chien de l’espace', d:'Très rapide. Saut en l’air = dash qui renverse les sbires.', run:295, jump:620, dash:1},
  {n:'Luma', k:'Esprit stellaire', d:'Munitions doublées au début de chaque niveau et de chaque vie.', run:235, jump:630, ammo:1},
  {n:'Kiko', k:'Singe de l’espace', d:'Saute beaucoup plus haut que les autres.', run:245, jump:760},
  {n:'Orion', k:'Chevalier', d:'Épée : le bouton Tir frappe de près quand il n’a plus de munitions.', run:230, jump:630, sword:1},
  {n:'Octo', k:'Pieuvre', d:'Aimant à pièces, et les sbires lâchent 2 fois plus de bonus.', run:225, jump:630, magnet:1}
];

// Armes choisies avant chaque niveau : munitions de départ, recharge par bonus, maximum,
// et dans la boutique (bêta) : prix de l'arme et d'une recharge, en pièces.
export const WPN = [
  {n:'Blaster', k:'15 tirs', d:'Tir rapide en ligne droite.', start:15, refill:15, max:40, col:'#5cf2c8', price:15, pack:8},
  {n:'Triple', k:'8 salves', d:'3 tirs en éventail, parfait contre les groupes de sbires.', start:8, refill:8, max:24, col:'#ffd34d', price:25, pack:10},
  {n:'Laser', k:'6 rayons', d:'Rayon qui transperce jusqu’à 2 ennemis et fait double dégâts.', start:6, refill:6, max:18, col:'#ff6b9e', price:40, pack:15},
  {n:'Bombes', k:'5 bombes', d:'Lancées en cloche, elles explosent et touchent tout autour.', start:5, refill:5, max:15, col:'#ff7a1a', price:30, pack:12}
];

// Types de sbires : nom (annoncé à la première rencontre), points, couleur des débris,
// niveau d'apparition.
// Couleurs des joueurs en coop (repère au-dessus de la tête et barre d'infos)
export const PCOL = ['#ffd34d', '#5cf2c8'];

export const FOES = {
  walk:   {n:'Glorb', pts:200, col:'#b07cff', from:1},
  fly:    {n:'Glorb ailé', pts:250, col:'#5ec8ff', from:2},
  bounce: {n:'Glorb ressort', pts:250, col:'#ff7ab8', from:3},
  spit:   {n:'Glorb cracheur', pts:300, col:'#ff8a3d', from:4}
};

// Les mondes changent tous les 5 niveaux.
export const WORLDS = [
  {name:'Lune', sky:['#07051a','#1c1250','#3a2178'], hills:['#2a2160','#3b2f7c'], top:'#e2def2', top2:'#c0bad8', body:'#8e88ad', crater:'#736c95', rock:['#5e567f','#7a729e','#463f66'], planet:'#2d6fe0', earth:1},
  {name:'Mars', sky:['#12040a','#4a1424','#9a3a2a'], hills:['#5a1e22','#7a2c24'], top:'#ffb08a', top2:'#e0805a', body:'#b8543a', crater:'#8e3c2a', rock:['#7a3424','#9c4a32','#5a2418'], planet:'#e8c070'},
  {name:'Astéroïdes', sky:['#020812','#0c2340','#1d4a6a'], hills:['#142c44','#1f3d5a'], top:'#b8c8d8', top2:'#8fa3b8', body:'#5f7088', crater:'#475670', rock:['#4a5568','#64708a','#333c4e'], planet:'#7fd0ff'},
  {name:'Station', sky:['#030a0a','#0b2a2c','#12484a'], hills:['#0f3436','#174a4c'], top:'#9ff5e0', top2:'#5cc8b0', body:'#3c5a66', crater:'#2c4450', rock:['#2f4652','#4a6a78','#1e2e38'], planet:'#5cf2c8'},
  {name:'Vaisseau-mère', sky:['#0a0210','#2a0a3a','#5a1060'], hills:['#2c0c3a','#40124e'], top:'#ff9de0', top2:'#d060b0', body:'#5a2a6a', crater:'#40204e', rock:['#4a1a5a','#6a2a7a','#300c3c'], planet:'#ff7a1a'}
];

WORLDS.forEach((w, i) => { w.i = i; }); // index (nom traduit dans i18n.js)

// Version bêta : même code, servi depuis le dossier /beta/ du site.
export const BETA = typeof location !== 'undefined' && /\/beta(\/|$)/.test(location.pathname);
// Fonctions pas encore validées : seulement en bêta (et en local pour les tests, sauf avec ?main)
const LAB = BETA || (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]main\b/.test(location.search));
export const FEATURES = { pad: true, coop: LAB, net: LAB, mush: true, modes: true, lifts: true, bosses: true, decor: true, shop: true, fs: true, ux: true, pause: true, rpg: true, drops: true, artBag: LAB, padMenu: LAB, xtrem: LAB, parallax: LAB, castle: LAB, offline: LAB, saves: LAB, secret: LAB, tune: LAB, longer: LAB, bossHp: LAB }; // coop à 2, jeu sur 2 téléphones, artefacts rangés jusqu'à la fin du niveau, X/Y dans les menus à la manette, mode Xtrem, décor de fond animé, boss dans un château, hors connexion, sauvegardes, niveau secret après chaque boss, sauts moins hauts et pas de pièces à hauteur des blocs, niveaux de plus en plus longs, boss 2 fois plus résistants (bêta) ; tout le reste partout

// Modes de difficulté : vitesse des sbires, nombre de sbires, part de sbires blindés,
// points de vie (sbires coriaces en Difficile), vie du boss, munitions (au départ et par recharge),
// armes (caisses turquoise et bonus d'arme lâchés par les sbires). Normal = le jeu d'origine.
export const MODES = {
  easy:   { spd: .75, count: .65, armor: .4, hp: 0, boss: .7, ammo: 1,  guns: 1 },
  normal: { spd: 1,   count: 1,   armor: 1,  hp: 0, boss: 1,  ammo: 1,  guns: 1 },
  hard:   { spd: 1.25, count: 1.4, armor: 1.6, hp: 1, boss: 1.4, ammo: .6, guns: .55 },
  // Xtrem (bêta) : sbires bien plus rapides et presque toujours en duo, beaucoup de coriaces,
  // boss 2 fois plus solides, peu de munitions, vies lâchées 2 fois plus rares, 2 vies au départ
  xtrem:  { spd: 1.5, count: 1.85, armor: 2.4, hp: 2, boss: 2, ammo: .45, guns: .35, life: .5, lives: 2 }
};
export const modeOf = m => MODES[m] || MODES.normal;
export const MODE_IDS = ['easy', 'normal', 'hard'].concat(FEATURES.xtrem ? ['xtrem'] : []);

// Clés du stockage local du navigateur (séparées en bêta pour ne pas mélanger réglages et scores)
const PREFIX = BETA ? 'cosmo-squad-beta-' : 'cosmo-squad-';
export const KEYS = {
  hero: PREFIX + 'hero',
  weapon: PREFIX + 'wpn',
  hero2: PREFIX + 'hero2',
  weapon2: PREFIX + 'wpn2',
  audio: PREFIX + 'audio',
  lang: PREFIX + 'lang',
  name: PREFIX + 'name', // dernier nom saisi pour un record (bêta)
  tips: PREFIX + 'tips', // bulles d'aide des boutons tactiles déjà montrées
  scores: PREFIX + 'hs',
  mode: PREFIX + 'mode',
  saves: PREFIX + 'saves' // parties sauvegardées (bêta)
};
