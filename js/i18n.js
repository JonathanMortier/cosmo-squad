// Langues du jeu : français, anglais, italien, allemand, espagnol.
// t('clé', …) renvoie le texte dans la langue choisie (bouton drapeau ou touche L).
import { KEYS, FEATURES } from './config.js';

export const LANGS = ['fr', 'en', 'it', 'de', 'es'];
export const LANG_NAMES = { fr: 'Français', en: 'English', it: 'Italiano', de: 'Deutsch', es: 'Español' };

// Drapeaux dessinés en SVG (les émojis drapeaux ne s'affichent pas sous Windows)
const V = (a, b, c) => `<rect width="20" height="30" fill="${a}"/><rect x="20" width="20" height="30" fill="${b}"/><rect x="40" width="20" height="30" fill="${c}"/>`;
const FLAGS = {
  fr: V('#0055a4', '#fff', '#ef4135'),
  it: V('#009246', '#fff', '#ce2b37'),
  de: '<rect width="60" height="10" fill="#000"/><rect y="10" width="60" height="10" fill="#dd0000"/><rect y="20" width="60" height="10" fill="#ffce00"/>',
  es: '<rect width="60" height="30" fill="#aa151b"/><rect y="7.5" width="60" height="15" fill="#f1bf00"/>',
  en: '<rect width="60" height="30" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" stroke="#c8102e" stroke-width="2.4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#c8102e" stroke-width="6"/>'
};
export const flag = l => `<svg class="flag" viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true">${FLAGS[l]}</svg>`;

// ---------- Textes ----------

const fr = {
  tagline: 'De la Lune au vaisseau-mère',
  story: "Les sbires du Docteur Néant ont envahi la galaxie. Aide Nova à rejoindre sa fusée, niveau après niveau. Un boss t'attend tous les 5 niveaux\u00a0!",
  storyCoop: "À deux, le joueur 2 joue à la manette.",
  play: 'Jouer', play2: 'Jouer à 2', changeHero: 'Changer de héros', nextLevel: 'Niveau suivant', replay: 'Rejouer',
  enter: 'Entrée',
  levelDone: n => `Niveau ${n} terminé !`,
  coinsScore: (c, s) => `Pièces : ${c} · Score : ${s}`,
  bossNext: ' · Attention, le prochain niveau cache un boss !',
  gameOver: 'Game over',
  scoreLevel: (s, n) => `Score : ${s} · niveau ${n}`,
  newRecord: 'Nouveau record ! Ton nom :',
  highScores: 'Meilleurs scores', noScores: "Aucun score pour l'instant", savedLocal: 'Score gardé sur cet appareil.',
  lvl: 'niv', anon: 'Anonyme',
  chooseHero: 'Choisis ton héros', chooseWeapon: 'Choisis ton arme',
  shop: 'Boutique', shopCoins: n => `Tes pièces : ${n}`, price: n => `${n} pièces`, equipped: 'Équipée', owned: 'À toi',
  ammo: 'Munitions', ammoFor: w => `Recharge pour ${w}`, full: 'Plein !', go: 'Continuer',
  player: n => `Joueur ${n} : `,
  level: n => `Niveau ${n}`,
  boss: 'BOSS !', hudLvl: 'NIV', hudBoss: 'BOSS', megaGlorb: 'MÉGA-GLORB', bossNames: ['MÉGA-GLORB', 'GLORB BÉLIER', 'GLORB MÉTÉORE', 'GLORB SPECTRE', 'EMPEREUR GLORB'], arrival: 'ARRIVÉE',
  p: 'J', life: '+1 VIE', shield: 'BOUCLIER !', checkpoint: 'SAUVEGARDE', mush: 'CHAMPI COSMIQUE !', newFoe: 'NOUVEAU : ', out: 'ÉLIMINÉ',
  mute: 'Muet', sfx: 'Sons seuls', all: 'Musique et sons', sound: l => `Son : ${l} (touche M)`,
  padOn: '🎮 Manette connectée', padOff: 'Manette déconnectée',
  scan: 'Scanne pour jouer sur ton téléphone', qrTo: u => 'QR code vers ' + u,
  left: 'Gauche', right: 'Droite', fire: 'Tir', jump: 'Saut', fireA: 'Tirer', jumpA: 'Sauter',
  langMenu: 'Langue (touche L)', beta: 'Bêta', docBeta: 'Cosmo Squad (bêta)',
  footer: [
    '<kbd>←</kbd> <kbd>→</kbd> ou <kbd>Q</kbd> <kbd>D</kbd> se déplacer',
    '<kbd>Espace</kbd> ou <kbd>↑</kbd> sauter',
    '<kbd>X</kbd> ou <kbd>K</kbd> tirer',
    '<kbd>M</kbd> musique et sons',
    '<kbd>L</kbd> langue',
    'Fin de niveau : <kbd>Entrée</kbd> suivant, <kbd>H</kbd> changer de héros',
    'Saute sur la tête des sbires et des boss pour les écraser',
    'Caisses turquoise = munitions'
  ],
  footerModes: 'Difficulté : <kbd>←</kbd> <kbd>→</kbd> sur l’écran titre',
  pause: 'Pause', pauseInfo: n => `Niveau ${n} : la partie t’attend.`, resume: 'Reprendre', pauseA: 'Pause (touche P)',
  secretT: 'Niveau secret !', secretB: 'Grimpe jusqu’à la fusée et ramasse toutes les pièces', secretDone: 'Niveau secret terminé !', secretGo: 'Niveau secret', hudSecret: 'SECRET',
  save: 'Sauvegarder', saveName: 'Nom de la sauvegarde :', saveDef: (h, n) => `${h} · niveau ${n}`, saved: n => `Partie sauvegardée : « ${n} ». Tu pourras la reprendre depuis l’écran titre (Charger).`, saveFail: 'Impossible de sauvegarder sur cet appareil.', load: 'Charger', loadTitle: 'Parties sauvegardées', loadInfo: 'La partie reprend exactement là où tu l’as sauvegardée.', noSaves: 'Aucune sauvegarde pour l’instant.', saveLine: (d, n, h) => `${d} · niveau ${n} · ${h}`, delSave: 'Supprimer',
  tipMove: 'Glisse pour avancer', tipJump: 'Sauter', tipFire: 'Tirer',
  starsA: n => `${n} étoile${n>1?'s':''} sur 3`,
  perksX: [['Trésor', '+25 pièces pour la boutique.'], ['Recharge', 'Munitions rechargées au maximum.'], ['Gros score', '+2000 points.']],
  lvShort: 'Lv', lvUp: (h, n) => `${h} passe au Lv ${n} ! Choisis une amélioration`, perkLv: (a, m) => `Rang ${a} / ${m}`,
  perks: [['Plus rapide', 'Court 8 % plus vite.'], ['Saut plus haut', 'Saute 6 % plus haut.'], ['Une vie de plus', '+1 vie tout de suite.'],
    ['Plus de munitions', '+30 % de munitions au départ, dans les recharges et au maximum.'], ['Coups plus forts', '+1 dégât à chaque coup sur les boss.'],
    ['Protection', 'Reste invincible plus longtemps après un coup.'], ['Chance', 'Plus de bonus lâchés par les sbires, et plus d’artefacts dans les boîtes.']],
  arts: [['Bouclier', 'Encaisse un coup, puis se recharge en 8 s.'], ['Bottes de saut', 'Saute beaucoup plus haut.'], ['Épée', 'Sans munitions, Tir donne un coup d’épée.'],
    ['Plume cosmique', 'Double saut : appuie encore sur Saut en l’air.'], ['Parapluie', 'Plane : garde Saut appuyé en tombant.'],
    ['Réacteur', 'Saut en l’air = dash qui renverse les sbires.'], ['Aimant', 'Attire les pièces, et les sbires lâchent plus de bonus.']],
  artFound: a => `Artefact trouvé : ${a} !`, artSwap: 'Remplacer cet artefact', artKeep: 'Garder les miens', artLeave: a => `Laisser : ${a}`,
  artsWorn: 'Artefacts :', artsNone: 'aucun (trouve-les dans les boîtes)',
  fsEnter: 'Plein écran (touche F)', fsExit: 'Quitter le plein écran (touche F)',
  fsIos: 'Sur iPhone : touche Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite le jeu depuis son icône : il sera en plein écran.',
  footerFs: '<kbd>F</kbd> plein écran',
  footerMush: 'Certains blocs <b>?</b> cachent un champi cosmique : 15 s d\'invincibilité et de boules de feu',
  footerPad: 'Manette : <kbd>A</kbd> sauter, <kbd>X</kbd> tirer, <kbd>Y</kbd> changer de héros',
  footerCoop: "À deux : <kbd>2</kbd> sur l'écran titre, le joueur 2 à la manette",
  footerNet: 'Sur 2 téléphones : <kbd>3</kbd> sur l’écran titre',
  heroes: [
    ['Astronaute', 'Double saut : appuie encore sur Saut en l’air.'],
    ['Robot', 'Bouclier qui encaisse un coup (recharge 8 s). Écrase fort les boss.'],
    ['Alienne', 'Plane : garde Saut appuyé en tombant.'],
    ['Chien de l’espace', 'Très rapide. Saut en l’air = dash qui renverse les sbires.'],
    ['Esprit stellaire', 'Munitions doublées au début de chaque niveau et de chaque vie.'],
    ['Singe de l’espace', 'Saute beaucoup plus haut que les autres.'],
    ['Chevalier', 'Épée : le bouton Tir frappe de près quand il n’a plus de munitions.'],
    ['Pieuvre', 'Aimant à pièces, et les sbires lâchent 2 fois plus de bonus.']
  ],
  weapons: [
    ['Blaster', '15 tirs', 'Tir rapide en ligne droite.'],
    ['Triple', '8 salves', '3 tirs en éventail, parfait contre les groupes de sbires.'],
    ['Laser', '6 rayons', 'Rayon qui transperce jusqu’à 2 ennemis et fait double dégâts.'],
    ['Bombes', '5 bombes', 'Lancées en cloche, elles explosent et touchent tout autour.']
  ],
  foes: { walk: 'Glorb', fly: 'Glorb ailé', bounce: 'Glorb ressort', spit: 'Glorb cracheur', hunt: 'Glorb chasseur' },
  diff: 'Difficulté',
  modes: ['Facile', 'Normal', 'Difficile', 'Xtrem'],
  play3: "2 téléphones",
  back: "Retour", escKey: "Échap",
  cancel: "Annuler", quit: "Quitter la partie",
  netTitle: "Jouer sur 2 téléphones",
  netHostText: "Sur l'autre téléphone, scanne ce QR code avec l'appareil photo, ou ouvre le jeu, choisis « 2 téléphones » puis « Rejoindre une partie » et tape le code.",
  netCode: c => `Code : ${c}`,
  netStarting: "Création de la partie…",
  netWaiting: "En attente de l'autre téléphone…",
  netError: "Connexion impossible. Vérifie Internet et réessaie.",
  netNotFound: "Aucune partie avec ce code. Vérifie-le et réessaie.",
  netLinking: "Connexion entre les deux appareils…",
  netFail: "Les deux appareils n'arrivent pas à se relier. Réessaie (OK). Sinon, essaie sur un autre réseau (4G) ou désactive le VPN.",
  netFailHost: "Le téléphone 2 n'a pas réussi à se relier. Il peut réessayer avec le même code.",
  netJoinBtn: "Rejoindre une partie",
  netJoinTitle: "Rejoindre une partie",
  netJoinText: "Tape le code affiché sur l'autre téléphone.",
  joinCode: "Code de la partie :",
  netConnecting: "Connexion…",
  netConnected: "Connecté !",
  netWaitP1: "Le joueur 1 lance la partie…",
  waitHero: "Le joueur 2 choisit son héros sur son téléphone…",
  waitWpn: "Le joueur 2 choisit son arme sur son téléphone…",
  waitHost: "En attente du joueur 1…",
  netLost: "Connexion perdue",
  netLostText: "L'autre téléphone s'est déconnecté.",
  p2Left: "Joueur 2 déconnecté",
  time: 'Temps',
  timeIs: c => `Temps : ${c}`,
  worlds: ['Lune', 'Mars', 'Astéroïdes', 'Station', 'Vaisseau-mère']
};

const en = {
  tagline: 'From the Moon to the mothership',
  story: "Doctor Void's minions have invaded the galaxy. Help Nova reach her rocket, level after level. A boss awaits every 5 levels!",
  storyCoop: "With two players, player 2 uses the controller.",
  play: 'Play', play2: '2 players', changeHero: 'Change hero', nextLevel: 'Next level', replay: 'Play again',
  enter: 'Enter',
  levelDone: n => `Level ${n} complete!`,
  coinsScore: (c, s) => `Coins: ${c} · Score: ${s}`,
  bossNext: ' · Watch out, a boss is hiding in the next level!',
  gameOver: 'Game over',
  scoreLevel: (s, n) => `Score: ${s} · level ${n}`,
  newRecord: 'New high score! Your name:',
  highScores: 'High scores', noScores: 'No scores yet', savedLocal: 'Score saved on this device.',
  lvl: 'lvl', anon: 'Anonymous',
  chooseHero: 'Choose your hero', chooseWeapon: 'Choose your weapon',
  shop: 'Shop', shopCoins: n => `Your coins: ${n}`, price: n => `${n} coins`, equipped: 'Equipped', owned: 'Yours',
  ammo: 'Ammo', ammoFor: w => `Refill for ${w}`, full: 'Full!', go: 'Continue',
  player: n => `Player ${n}: `,
  level: n => `Level ${n}`,
  boss: 'BOSS!', hudLvl: 'LVL', hudBoss: 'BOSS', megaGlorb: 'MEGA-GLORB', arrival: 'FINISH', bossNames: ['MEGA-GLORB', 'RAM GLORB', 'METEOR GLORB', 'GHOST GLORB', 'GLORB EMPEROR'],
  p: 'P', life: '+1 LIFE', shield: 'SHIELD!', checkpoint: 'CHECKPOINT', mush: 'COSMIC MUSHROOM!', newFoe: 'NEW: ', out: 'OUT',
  mute: 'Muted', sfx: 'Sounds only', all: 'Music and sounds', sound: l => `Sound: ${l} (M key)`,
  padOn: '🎮 Controller connected', padOff: 'Controller disconnected',
  scan: 'Scan to play on your phone', qrTo: u => 'QR code to ' + u,
  left: 'Left', right: 'Right', fire: 'Fire', jump: 'Jump', fireA: 'Fire', jumpA: 'Jump',
  langMenu: 'Language (L key)', beta: 'Beta', docBeta: 'Cosmo Squad (beta)',
  footer: [
    '<kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> move',
    '<kbd>Space</kbd> or <kbd>↑</kbd> jump',
    '<kbd>X</kbd> or <kbd>K</kbd> fire',
    '<kbd>M</kbd> music and sounds',
    '<kbd>L</kbd> language',
    'End of level: <kbd>Enter</kbd> next, <kbd>H</kbd> change hero',
    "Jump on minions' and bosses' heads to squash them",
    'Turquoise crates = ammo'
  ],
  footerModes: 'Difficulty: <kbd>←</kbd> <kbd>→</kbd> on the title screen',
  pause: 'Paused', pauseInfo: n => `Level ${n}: the game is waiting for you.`, resume: 'Resume', pauseA: 'Pause (P key)',
  secretT: 'Secret level!', secretB: 'Climb up to the rocket and grab every coin', secretDone: 'Secret level complete!', secretGo: 'Secret level', hudSecret: 'SECRET',
  save: 'Save', saveName: 'Save name:', saveDef: (h, n) => `${h} · level ${n}`, saved: n => `Game saved: “${n}”. You can resume it from the title screen (Load).`, saveFail: 'Saving is not possible on this device.', load: 'Load', loadTitle: 'Saved games', loadInfo: 'The game resumes exactly where you saved it.', noSaves: 'No saved games yet.', saveLine: (d, n, h) => `${d} · level ${n} · ${h}`, delSave: 'Delete',
  tipMove: 'Slide to move', tipJump: 'Jump', tipFire: 'Shoot',
  starsA: n => `${n} star${n>1?'s':''} out of 3`,
  perksX: [['Treasure', '+25 coins for the shop.'], ['Reload', 'Ammo refilled to the max.'], ['Big score', '+2000 points.']],
  lvShort: 'Lv', lvUp: (h, n) => `${h} reaches Lv ${n}! Pick an upgrade`, perkLv: (a, m) => `Rank ${a} / ${m}`,
  perks: [['Faster', 'Run 8% faster.'], ['Higher jump', 'Jump 6% higher.'], ['Extra life', '+1 life right now.'],
    ['More ammo', '+30% ammo at start, in refills and at most.'], ['Stronger hits', '+1 damage on every boss hit.'],
    ['Protection', 'Stay invincible longer after a hit.'], ['Luck', 'Minions drop more bonuses, and boxes hold more artifacts.']],
  arts: [['Shield', 'Absorbs a hit, then recharges in 8 s.'], ['Jump boots', 'Jump much higher.'], ['Sword', 'Out of ammo, Shoot swings a sword.'],
    ['Cosmic feather', 'Double jump: press Jump again in the air.'], ['Umbrella', 'Glide: hold Jump while falling.'],
    ['Thruster', 'Jump in the air = dash that knocks minions over.'], ['Magnet', 'Pulls coins in, and minions drop more bonuses.']],
  artFound: a => `Artifact found: ${a}!`, artSwap: 'Replace this artifact', artKeep: 'Keep mine', artLeave: a => `Leave: ${a}`,
  artsWorn: 'Artifacts:', artsNone: 'none (find them in boxes)',
  fsEnter: 'Full screen (F key)', fsExit: 'Exit full screen (F key)',
  fsIos: 'On iPhone: tap Share, then “Add to Home Screen”. Then open the game from its icon: it will be full screen.',
  footerFs: '<kbd>F</kbd> full screen',
  footerMush: 'Some <b>?</b> blocks hide a cosmic mushroom: 15 s of invincibility and fireballs',
  footerPad: 'Controller: <kbd>A</kbd> jump, <kbd>X</kbd> fire, <kbd>Y</kbd> change hero',
  footerCoop: 'Two players: <kbd>2</kbd> on the title screen, player 2 on the controller',
  footerNet: 'On 2 phones: <kbd>3</kbd> on the title screen',
  heroes: [
    ['Astronaut', 'Double jump: press Jump again in mid-air.'],
    ['Robot', 'Shield that absorbs one hit (recharges in 8 s). Stomps bosses hard.'],
    ['Alien', 'Glides: hold Jump while falling.'],
    ['Space dog', 'Very fast. Jump in mid-air = a dash that knocks minions over.'],
    ['Star spirit', 'Double ammo at the start of each level and each life.'],
    ['Space monkey', 'Jumps much higher than the others.'],
    ['Knight', 'Sword: the Fire button strikes up close when out of ammo.'],
    ['Octopus', 'Coin magnet, and minions drop twice as many bonuses.']
  ],
  weapons: [
    ['Blaster', '15 shots', 'Fast straight shot.'],
    ['Triple', '8 bursts', '3 shots in a fan, perfect against groups of minions.'],
    ['Laser', '6 beams', 'A beam that pierces up to 2 enemies and deals double damage.'],
    ['Bombs', '5 bombs', 'Lobbed in an arc, they explode and hit everything around.']
  ],
  foes: { walk: 'Glorb', fly: 'Winged Glorb', bounce: 'Spring Glorb', spit: 'Spitting Glorb', hunt: 'Hunter Glorb' },
  diff: 'Difficulty',
  modes: ['Easy', 'Normal', 'Hard', 'Xtreme'],
  play3: "2 phones",
  back: "Back", escKey: "Esc",
  cancel: "Cancel", quit: "Leave game",
  netTitle: "Play on 2 phones",
  netHostText: "On the other phone, scan this QR code with the camera, or open the game, choose “2 phones”, then “Join a game” and type the code.",
  netCode: c => `Code: ${c}`,
  netStarting: "Creating the game…",
  netWaiting: "Waiting for the other phone…",
  netError: "Cannot connect. Check your Internet connection and try again.",
  netNotFound: "No game with this code. Check it and try again.",
  netLinking: "Linking the two devices…",
  netFail: "The two devices cannot link. Try again (OK). Otherwise, try another network (4G) or turn off your VPN.",
  netFailHost: "Phone 2 could not link. It can try again with the same code.",
  netJoinBtn: "Join a game",
  netJoinTitle: "Join a game",
  netJoinText: "Type the code shown on the other phone.",
  joinCode: "Game code:",
  netConnecting: "Connecting…",
  netConnected: "Connected!",
  netWaitP1: "Player 1 is starting the game…",
  waitHero: "Player 2 is choosing a hero on their phone…",
  waitWpn: "Player 2 is choosing a weapon on their phone…",
  waitHost: "Waiting for player 1…",
  netLost: "Connection lost",
  netLostText: "The other phone disconnected.",
  p2Left: "Player 2 disconnected",
  time: 'Time',
  timeIs: c => `Time: ${c}`,
  worlds: ['Moon', 'Mars', 'Asteroids', 'Station', 'Mothership']
};

const it = {
  tagline: 'Dalla Luna alla nave madre',
  story: 'Gli scagnozzi del Dottor Nulla hanno invaso la galassia. Aiuta Nova a raggiungere il suo razzo, livello dopo livello. Ogni 5 livelli ti aspetta un boss!',
  storyCoop: 'In due, il giocatore 2 usa il controller.',
  play: 'Gioca', play2: 'Gioca in 2', changeHero: 'Cambia eroe', nextLevel: 'Livello successivo', replay: 'Rigioca',
  enter: 'Invio',
  levelDone: n => `Livello ${n} completato!`,
  coinsScore: (c, s) => `Monete: ${c} · Punteggio: ${s}`,
  bossNext: ' · Attenzione, il prossimo livello nasconde un boss!',
  gameOver: 'Game over',
  scoreLevel: (s, n) => `Punteggio: ${s} · livello ${n}`,
  newRecord: 'Nuovo record! Il tuo nome:',
  highScores: 'Migliori punteggi', noScores: 'Ancora nessun punteggio', savedLocal: 'Punteggio salvato su questo dispositivo.',
  lvl: 'liv', anon: 'Anonimo',
  chooseHero: 'Scegli il tuo eroe', chooseWeapon: 'Scegli la tua arma',
  shop: 'Negozio', shopCoins: n => `Le tue monete: ${n}`, price: n => `${n} monete`, equipped: 'Equipaggiata', owned: 'Tua',
  ammo: 'Munizioni', ammoFor: w => `Ricarica per ${w}`, full: 'Pieno!', go: 'Continua',
  player: n => `Giocatore ${n}: `,
  level: n => `Livello ${n}`,
  boss: 'BOSS!', hudLvl: 'LIV', hudBoss: 'BOSS', megaGlorb: 'MEGA-GLORB', arrival: 'ARRIVO', bossNames: ['MEGA-GLORB', 'GLORB ARIETE', 'GLORB METEORA', 'GLORB SPETTRO', 'IMPERATORE GLORB'],
  p: 'G', life: '+1 VITA', shield: 'SCUDO!', checkpoint: 'SALVATAGGIO', mush: 'FUNGO COSMICO!', newFoe: 'NUOVO: ', out: 'ELIMINATO',
  mute: 'Muto', sfx: 'Solo suoni', all: 'Musica e suoni', sound: l => `Audio: ${l} (tasto M)`,
  padOn: '🎮 Controller collegato', padOff: 'Controller scollegato',
  scan: 'Inquadra per giocare sul telefono', qrTo: u => 'Codice QR verso ' + u,
  left: 'Sinistra', right: 'Destra', fire: 'Spara', jump: 'Salta', fireA: 'Sparare', jumpA: 'Saltare',
  langMenu: 'Lingua (tasto L)', beta: 'Beta', docBeta: 'Cosmo Squad (beta)',
  footer: [
    '<kbd>←</kbd> <kbd>→</kbd> o <kbd>A</kbd> <kbd>D</kbd> muoversi',
    '<kbd>Spazio</kbd> o <kbd>↑</kbd> saltare',
    '<kbd>X</kbd> o <kbd>K</kbd> sparare',
    '<kbd>M</kbd> musica e suoni',
    '<kbd>L</kbd> lingua',
    'Fine livello: <kbd>Invio</kbd> successivo, <kbd>H</kbd> cambia eroe',
    'Salta sulla testa degli scagnozzi e dei boss per schiacciarli',
    'Casse turchesi = munizioni'
  ],
  footerModes: 'Difficoltà: <kbd>←</kbd> <kbd>→</kbd> nella schermata iniziale',
  pause: 'Pausa', pauseInfo: n => `Livello ${n}: la partita ti aspetta.`, resume: 'Riprendi', pauseA: 'Pausa (tasto P)',
  secretT: 'Livello segreto!', secretB: 'Arrampicati fino al razzo e prendi tutte le monete', secretDone: 'Livello segreto completato!', secretGo: 'Livello segreto', hudSecret: 'SEGRETO',
  save: 'Salva', saveName: 'Nome del salvataggio:', saveDef: (h, n) => `${h} · livello ${n}`, saved: n => `Partita salvata: «${n}». Potrai riprenderla dalla schermata iniziale (Carica).`, saveFail: 'Impossibile salvare su questo dispositivo.', load: 'Carica', loadTitle: 'Partite salvate', loadInfo: 'La partita riprende esattamente da dove l’hai salvata.', noSaves: 'Ancora nessun salvataggio.', saveLine: (d, n, h) => `${d} · livello ${n} · ${h}`, delSave: 'Elimina',
  tipMove: 'Scorri per muoverti', tipJump: 'Salta', tipFire: 'Spara',
  starsA: n => `${n} stell${n>1?'e':'a'} su 3`,
  perksX: [['Tesoro', '+25 monete per il negozio.'], ['Ricarica', 'Munizioni ricaricate al massimo.'], ['Gran punteggio', '+2000 punti.']],
  lvShort: 'Lv', lvUp: (h, n) => `${h} sale al Lv ${n}! Scegli un potenziamento`, perkLv: (a, m) => `Grado ${a} / ${m}`,
  perks: [['Più veloce', 'Corre l’8% più veloce.'], ['Salto più alto', 'Salta il 6% più in alto.'], ['Una vita in più', '+1 vita subito.'],
    ['Più munizioni', '+30% di munizioni all’inizio, nelle ricariche e al massimo.'], ['Colpi più forti', '+1 danno a ogni colpo sui boss.'],
    ['Protezione', 'Resta invincibile più a lungo dopo un colpo.'], ['Fortuna', 'I tirapiedi lasciano più bonus e le casse hanno più artefatti.']],
  arts: [['Scudo', 'Assorbe un colpo, poi si ricarica in 8 s.'], ['Stivali da salto', 'Salta molto più in alto.'], ['Spada', 'Senza munizioni, Spara dà un colpo di spada.'],
    ['Piuma cosmica', 'Doppio salto: premi di nuovo Salta in aria.'], ['Ombrello', 'Plana: tieni premuto Salta mentre cadi.'],
    ['Reattore', 'Salto in aria = scatto che travolge i tirapiedi.'], ['Calamita', 'Attira le monete, e i tirapiedi lasciano più bonus.']],
  artFound: a => `Artefatto trovato: ${a}!`, artSwap: 'Sostituisci questo artefatto', artKeep: 'Tieni i miei', artLeave: a => `Lascia: ${a}`,
  artsWorn: 'Artefatti:', artsNone: 'nessuno (trovali nelle casse)',
  fsEnter: 'Schermo intero (tasto F)', fsExit: 'Esci dallo schermo intero (tasto F)',
  fsIos: 'Su iPhone: tocca Condividi, poi « Aggiungi alla schermata Home ». Poi apri il gioco dalla sua icona: sarà a schermo intero.',
  footerFs: '<kbd>F</kbd> schermo intero',
  footerMush: 'Alcuni blocchi <b>?</b> nascondono un fungo cosmico: 15 s di invincibilità e palle di fuoco',
  footerPad: 'Controller: <kbd>A</kbd> saltare, <kbd>X</kbd> sparare, <kbd>Y</kbd> cambia eroe',
  footerCoop: 'In due: <kbd>2</kbd> nella schermata iniziale, il giocatore 2 con il controller',
  footerNet: 'Su 2 telefoni: <kbd>3</kbd> nella schermata iniziale',
  heroes: [
    ['Astronauta', 'Doppio salto: premi di nuovo Salta in aria.'],
    ['Robot', 'Scudo che assorbe un colpo (si ricarica in 8 s). Schiaccia forte i boss.'],
    ['Aliena', 'Plana: tieni premuto Salta mentre cadi.'],
    ['Cane spaziale', 'Velocissimo. Salto in aria = scatto che travolge gli scagnozzi.'],
    ['Spirito stellare', 'Munizioni doppie all’inizio di ogni livello e di ogni vita.'],
    ['Scimmia spaziale', 'Salta molto più in alto degli altri.'],
    ['Cavaliere', 'Spada: il tasto Spara colpisce da vicino quando finiscono le munizioni.'],
    ['Polpo', 'Calamita per monete, e gli scagnozzi lasciano il doppio dei bonus.']
  ],
  weapons: [
    ['Blaster', '15 colpi', 'Colpo rapido in linea retta.'],
    ['Tripla', '8 raffiche', '3 colpi a ventaglio, perfetti contro i gruppi di scagnozzi.'],
    ['Laser', '6 raggi', 'Raggio che trapassa fino a 2 nemici e fa danni doppi.'],
    ['Bombe', '5 bombe', 'Lanciate a parabola, esplodono e colpiscono tutto intorno.']
  ],
  foes: { walk: 'Glorb', fly: 'Glorb alato', bounce: 'Glorb a molla', spit: 'Glorb sputafuoco', hunt: 'Glorb cacciatore' },
  diff: 'Difficoltà',
  modes: ['Facile', 'Normale', 'Difficile', 'Xtrem'],
  play3: "2 telefoni",
  back: "Indietro", escKey: "Esc",
  cancel: "Annulla", quit: "Esci dalla partita",
  netTitle: "Gioca su 2 telefoni",
  netHostText: "Sull'altro telefono, inquadra questo codice QR con la fotocamera, oppure apri il gioco, scegli « 2 telefoni », poi « Unisciti a una partita » e scrivi il codice.",
  netCode: c => `Codice: ${c}`,
  netStarting: "Creazione della partita…",
  netWaiting: "In attesa dell'altro telefono…",
  netError: "Connessione impossibile. Controlla Internet e riprova.",
  netNotFound: "Nessuna partita con questo codice. Controllalo e riprova.",
  netLinking: "Collegamento dei due dispositivi…",
  netFail: "I due dispositivi non riescono a collegarsi. Riprova (OK). Altrimenti prova un'altra rete (4G) o disattiva la VPN.",
  netFailHost: "Il telefono 2 non è riuscito a collegarsi. Può riprovare con lo stesso codice.",
  netJoinBtn: "Unisciti a una partita",
  netJoinTitle: "Unisciti a una partita",
  netJoinText: "Scrivi il codice mostrato sull'altro telefono.",
  joinCode: "Codice della partita:",
  netConnecting: "Connessione…",
  netConnected: "Connesso!",
  netWaitP1: "Il giocatore 1 avvia la partita…",
  waitHero: "Il giocatore 2 sceglie il suo eroe sul telefono…",
  waitWpn: "Il giocatore 2 sceglie la sua arma sul telefono…",
  waitHost: "In attesa del giocatore 1…",
  netLost: "Connessione persa",
  netLostText: "L'altro telefono si è disconnesso.",
  p2Left: "Giocatore 2 disconnesso",
  time: 'Tempo',
  timeIs: c => `Tempo: ${c}`,
  worlds: ['Luna', 'Marte', 'Asteroidi', 'Stazione', 'Nave madre']
};

const de = {
  tagline: 'Vom Mond bis zum Mutterschiff',
  story: 'Die Schergen von Doktor Nichts haben die Galaxie überfallen. Hilf Nova, Level für Level ihre Rakete zu erreichen. Alle 5 Level wartet ein Boss!',
  storyCoop: 'Zu zweit spielt Spieler 2 mit dem Controller.',
  play: 'Spielen', play2: 'Zu zweit', changeHero: 'Held wechseln', nextLevel: 'Nächstes Level', replay: 'Nochmal',
  enter: 'Eingabe',
  levelDone: n => `Level ${n} geschafft!`,
  coinsScore: (c, s) => `Münzen: ${c} · Punkte: ${s}`,
  bossNext: ' · Achtung, im nächsten Level wartet ein Boss!',
  gameOver: 'Game over',
  scoreLevel: (s, n) => `Punkte: ${s} · Level ${n}`,
  newRecord: 'Neuer Rekord! Dein Name:',
  highScores: 'Bestenliste', noScores: 'Noch keine Punkte', savedLocal: 'Punkte auf diesem Gerät gespeichert.',
  lvl: 'Lvl', anon: 'Anonym',
  chooseHero: 'Wähle deinen Helden', chooseWeapon: 'Wähle deine Waffe',
  shop: 'Laden', shopCoins: n => `Deine Münzen: ${n}`, price: n => `${n} Münzen`, equipped: 'Ausgerüstet', owned: 'Deine',
  ammo: 'Munition', ammoFor: w => `Nachschub für ${w}`, full: 'Voll!', go: 'Weiter',
  player: n => `Spieler ${n}: `,
  level: n => `Level ${n}`,
  boss: 'BOSS!', hudLvl: 'LVL', hudBoss: 'BOSS', megaGlorb: 'MEGA-GLORB', arrival: 'ZIEL', bossNames: ['MEGA-GLORB', 'WIDDER-GLORB', 'METEOR-GLORB', 'GEISTER-GLORB', 'GLORB-KAISER'],
  p: 'S', life: '+1 LEBEN', shield: 'SCHILD!', checkpoint: 'SPEICHERPUNKT', mush: 'KOSMO-PILZ!', newFoe: 'NEU: ', out: 'RAUS',
  mute: 'Stumm', sfx: 'Nur Geräusche', all: 'Musik und Geräusche', sound: l => `Ton: ${l} (Taste M)`,
  padOn: '🎮 Controller verbunden', padOff: 'Controller getrennt',
  scan: 'Scannen, um auf dem Handy zu spielen', qrTo: u => 'QR-Code zu ' + u,
  left: 'Links', right: 'Rechts', fire: 'Feuer', jump: 'Sprung', fireA: 'Schießen', jumpA: 'Springen',
  langMenu: 'Sprache (Taste L)', beta: 'Beta', docBeta: 'Cosmo Squad (Beta)',
  footer: [
    '<kbd>←</kbd> <kbd>→</kbd> oder <kbd>A</kbd> <kbd>D</kbd> bewegen',
    '<kbd>Leertaste</kbd> oder <kbd>↑</kbd> springen',
    '<kbd>X</kbd> oder <kbd>K</kbd> schießen',
    '<kbd>M</kbd> Musik und Geräusche',
    '<kbd>L</kbd> Sprache',
    'Levelende: <kbd>Eingabe</kbd> weiter, <kbd>H</kbd> Held wechseln',
    'Spring Schergen und Bossen auf den Kopf, um sie zu zerquetschen',
    'Türkise Kisten = Munition'
  ],
  footerModes: 'Schwierigkeit: <kbd>←</kbd> <kbd>→</kbd> im Titelbildschirm',
  pause: 'Pause', pauseInfo: n => `Level ${n}: Das Spiel wartet auf dich.`, resume: 'Weiter', pauseA: 'Pause (Taste P)',
  secretT: 'Geheimlevel!', secretB: 'Klettere zur Rakete und sammle alle Münzen', secretDone: 'Geheimlevel geschafft!', secretGo: 'Geheimlevel', hudSecret: 'GEHEIM',
  save: 'Speichern', saveName: 'Name des Spielstands:', saveDef: (h, n) => `${h} · Level ${n}`, saved: n => `Spiel gespeichert: „${n}“. Du kannst es im Startbildschirm fortsetzen (Laden).`, saveFail: 'Speichern ist auf diesem Gerät nicht möglich.', load: 'Laden', loadTitle: 'Gespeicherte Spiele', loadInfo: 'Das Spiel geht genau dort weiter, wo du gespeichert hast.', noSaves: 'Noch keine Spielstände.', saveLine: (d, n, h) => `${d} · Level ${n} · ${h}`, delSave: 'Löschen',
  tipMove: 'Wischen zum Laufen', tipJump: 'Springen', tipFire: 'Schießen',
  starsA: n => `${n} von 3 Sternen`,
  perksX: [['Schatz', '+25 Münzen für den Laden.'], ['Nachladen', 'Munition bis zum Maximum aufgefüllt.'], ['Viele Punkte', '+2000 Punkte.']],
  lvShort: 'Lv', lvUp: (h, n) => `${h} erreicht Lv ${n}! Wähle eine Verbesserung`, perkLv: (a, m) => `Stufe ${a} / ${m}`,
  perks: [['Schneller', 'Läuft 8 % schneller.'], ['Höher springen', 'Springt 6 % höher.'], ['Ein Leben mehr', 'Sofort +1 Leben.'],
    ['Mehr Munition', '+30 % Munition am Start, beim Nachladen und als Maximum.'], ['Stärkere Treffer', '+1 Schaden bei jedem Treffer gegen Bosse.'],
    ['Schutz', 'Nach einem Treffer länger unverwundbar.'], ['Glück', 'Schergen lassen mehr Boni fallen, Kisten enthalten öfter Artefakte.']],
  arts: [['Schild', 'Hält einen Treffer ab und lädt sich in 8 s wieder auf.'], ['Sprungstiefel', 'Springt viel höher.'], ['Schwert', 'Ohne Munition schlägt Schießen mit dem Schwert.'],
    ['Kosmische Feder', 'Doppelsprung: in der Luft nochmal Springen drücken.'], ['Regenschirm', 'Gleiten: beim Fallen Springen gedrückt halten.'],
    ['Düse', 'Sprung in der Luft = Sprint, der Schergen umwirft.'], ['Magnet', 'Zieht Münzen an, Schergen lassen mehr Boni fallen.']],
  artFound: a => `Artefakt gefunden: ${a}!`, artSwap: 'Dieses Artefakt ersetzen', artKeep: 'Meine behalten', artLeave: a => `Liegen lassen: ${a}`,
  artsWorn: 'Artefakte:', artsNone: 'keine (finde sie in Kisten)',
  fsEnter: 'Vollbild (Taste F)', fsExit: 'Vollbild beenden (Taste F)',
  fsIos: 'Auf dem iPhone: Teilen tippen, dann „Zum Home-Bildschirm“. Öffne das Spiel dann über sein Symbol: Es läuft im Vollbild.',
  footerFs: '<kbd>F</kbd> Vollbild',
  footerMush: 'Manche <b>?</b>-Blöcke verstecken einen Kosmo-Pilz: 15 s unbesiegbar mit Feuerbällen',
  footerPad: 'Controller: <kbd>A</kbd> springen, <kbd>X</kbd> schießen, <kbd>Y</kbd> Held wechseln',
  footerCoop: 'Zu zweit: <kbd>2</kbd> im Titelbildschirm, Spieler 2 mit dem Controller',
  footerNet: 'Auf 2 Handys: <kbd>3</kbd> im Titelbildschirm',
  heroes: [
    ['Astronautin', 'Doppelsprung: in der Luft nochmal Sprung drücken.'],
    ['Roboter', 'Schild, das einen Treffer abfängt (lädt in 8 s nach). Zerquetscht Bosse kräftig.'],
    ['Außerirdische', 'Gleitet: Sprung beim Fallen gedrückt halten.'],
    ['Weltraumhund', 'Sehr schnell. Sprung in der Luft = Sprint, der Schergen umwirft.'],
    ['Sternengeist', 'Doppelte Munition zu Beginn jedes Levels und jedes Lebens.'],
    ['Weltraumaffe', 'Springt viel höher als die anderen.'],
    ['Ritter', 'Schwert: Ohne Munition schlägt die Feuertaste aus der Nähe zu.'],
    ['Krake', 'Münzmagnet, und Schergen lassen doppelt so viele Boni fallen.']
  ],
  weapons: [
    ['Blaster', '15 Schüsse', 'Schneller Schuss geradeaus.'],
    ['Dreifach', '8 Salven', '3 Schüsse im Fächer, ideal gegen Gruppen von Schergen.'],
    ['Laser', '6 Strahlen', 'Strahl, der bis zu 2 Gegner durchdringt und doppelten Schaden macht.'],
    ['Bomben', '5 Bomben', 'Im Bogen geworfen, explodieren sie und treffen alles ringsum.']
  ],
  foes: { walk: 'Glorb', fly: 'Flügel-Glorb', bounce: 'Feder-Glorb', spit: 'Spuck-Glorb', hunt: 'Jäger-Glorb' },
  diff: 'Schwierigkeit',
  modes: ['Leicht', 'Normal', 'Schwer', 'Xtrem'],
  play3: "2 Handys",
  back: "Zurück", escKey: "Esc",
  cancel: "Abbrechen", quit: "Spiel verlassen",
  netTitle: "Auf 2 Handys spielen",
  netHostText: "Scanne diesen QR-Code mit der Kamera des anderen Handys, oder öffne dort das Spiel, wähle „2 Handys“, dann „Spiel beitreten“ und gib den Code ein.",
  netCode: c => `Code: ${c}`,
  netStarting: "Spiel wird erstellt…",
  netWaiting: "Warte auf das andere Handy…",
  netError: "Keine Verbindung möglich. Prüfe das Internet und versuche es erneut.",
  netNotFound: "Kein Spiel mit diesem Code. Prüfe ihn und versuche es erneut.",
  netLinking: "Die beiden Geräte werden verbunden…",
  netFail: "Die beiden Geräte können sich nicht verbinden. Versuche es erneut (OK). Sonst ein anderes Netz (4G) probieren oder das VPN ausschalten.",
  netFailHost: "Handy 2 konnte sich nicht verbinden. Es kann es mit demselben Code erneut versuchen.",
  netJoinBtn: "Spiel beitreten",
  netJoinTitle: "Spiel beitreten",
  netJoinText: "Gib den Code ein, der auf dem anderen Handy steht.",
  joinCode: "Spielcode:",
  netConnecting: "Verbinden…",
  netConnected: "Verbunden!",
  netWaitP1: "Spieler 1 startet das Spiel…",
  waitHero: "Spieler 2 wählt seinen Helden auf seinem Handy…",
  waitWpn: "Spieler 2 wählt seine Waffe auf seinem Handy…",
  waitHost: "Warte auf Spieler 1…",
  netLost: "Verbindung verloren",
  netLostText: "Das andere Handy hat die Verbindung getrennt.",
  p2Left: "Spieler 2 getrennt",
  time: 'Zeit',
  timeIs: c => `Zeit: ${c}`,
  worlds: ['Mond', 'Mars', 'Asteroiden', 'Station', 'Mutterschiff']
};

const es = {
  tagline: 'De la Luna a la nave nodriza',
  story: '¡Los secuaces del Doctor Vacío han invadido la galaxia! Ayuda a Nova a llegar a su cohete, nivel tras nivel. ¡Cada 5 niveles te espera un jefe!',
  storyCoop: 'A dos jugadores, el jugador 2 usa el mando.',
  play: 'Jugar', play2: 'Jugar a 2', changeHero: 'Cambiar de héroe', nextLevel: 'Siguiente nivel', replay: 'Volver a jugar',
  enter: 'Intro',
  levelDone: n => `¡Nivel ${n} superado!`,
  coinsScore: (c, s) => `Monedas: ${c} · Puntos: ${s}`,
  bossNext: ' · ¡Cuidado, el siguiente nivel esconde un jefe!',
  gameOver: 'Game over',
  scoreLevel: (s, n) => `Puntos: ${s} · nivel ${n}`,
  newRecord: '¡Nuevo récord! Tu nombre:',
  highScores: 'Mejores puntuaciones', noScores: 'Aún no hay puntuaciones', savedLocal: 'Puntuación guardada en este dispositivo.',
  lvl: 'niv', anon: 'Anónimo',
  chooseHero: 'Elige tu héroe', chooseWeapon: 'Elige tu arma',
  shop: 'Tienda', shopCoins: n => `Tus monedas: ${n}`, price: n => `${n} monedas`, equipped: 'Equipada', owned: 'Tuya',
  ammo: 'Munición', ammoFor: w => `Recarga para ${w}`, full: '¡Lleno!', go: 'Continuar',
  player: n => `Jugador ${n}: `,
  level: n => `Nivel ${n}`,
  boss: '¡JEFE!', hudLvl: 'NIV', hudBoss: 'JEFE', megaGlorb: 'MEGA-GLORB', arrival: 'LLEGADA', bossNames: ['MEGA-GLORB', 'GLORB CARNERO', 'GLORB METEORO', 'GLORB ESPECTRO', 'EMPERADOR GLORB'],
  p: 'J', life: '+1 VIDA', shield: '¡ESCUDO!', checkpoint: 'PUNTO DE CONTROL', mush: '¡CHAMPIÑÓN CÓSMICO!', newFoe: 'NUEVO: ', out: 'ELIMINADO',
  mute: 'Silencio', sfx: 'Solo sonidos', all: 'Música y sonidos', sound: l => `Sonido: ${l} (tecla M)`,
  padOn: '🎮 Mando conectado', padOff: 'Mando desconectado',
  scan: 'Escanea para jugar en tu móvil', qrTo: u => 'Código QR hacia ' + u,
  left: 'Izquierda', right: 'Derecha', fire: 'Disparo', jump: 'Salto', fireA: 'Disparar', jumpA: 'Saltar',
  langMenu: 'Idioma (tecla L)', beta: 'Beta', docBeta: 'Cosmo Squad (beta)',
  footer: [
    '<kbd>←</kbd> <kbd>→</kbd> o <kbd>A</kbd> <kbd>D</kbd> moverse',
    '<kbd>Espacio</kbd> o <kbd>↑</kbd> saltar',
    '<kbd>X</kbd> o <kbd>K</kbd> disparar',
    '<kbd>M</kbd> música y sonidos',
    '<kbd>L</kbd> idioma',
    'Fin de nivel: <kbd>Intro</kbd> siguiente, <kbd>H</kbd> cambiar de héroe',
    'Salta sobre la cabeza de los secuaces y los jefes para aplastarlos',
    'Cajas turquesa = munición'
  ],
  footerModes: 'Dificultad: <kbd>←</kbd> <kbd>→</kbd> en la pantalla de inicio',
  pause: 'Pausa', pauseInfo: n => `Nivel ${n}: la partida te espera.`, resume: 'Seguir', pauseA: 'Pausa (tecla P)',
  secretT: '¡Nivel secreto!', secretB: 'Sube hasta el cohete y coge todas las monedas', secretDone: '¡Nivel secreto completado!', secretGo: 'Nivel secreto', hudSecret: 'SECRETO',
  save: 'Guardar', saveName: 'Nombre de la partida:', saveDef: (h, n) => `${h} · nivel ${n}`, saved: n => `Partida guardada: «${n}». Podrás seguirla desde la pantalla de inicio (Cargar).`, saveFail: 'No se puede guardar en este dispositivo.', load: 'Cargar', loadTitle: 'Partidas guardadas', loadInfo: 'La partida sigue justo donde la guardaste.', noSaves: 'Todavía no hay partidas guardadas.', saveLine: (d, n, h) => `${d} · nivel ${n} · ${h}`, delSave: 'Borrar',
  tipMove: 'Desliza para avanzar', tipJump: 'Saltar', tipFire: 'Disparar',
  starsA: n => `${n} estrella${n>1?'s':''} de 3`,
  perksX: [['Tesoro', '+25 monedas para la tienda.'], ['Recarga', 'Munición recargada al máximo.'], ['Gran puntuación', '+2000 puntos.']],
  lvShort: 'Nv', lvUp: (h, n) => `¡${h} sube al Nv ${n}! Elige una mejora`, perkLv: (a, m) => `Rango ${a} / ${m}`,
  perks: [['Más rápido', 'Corre un 8 % más rápido.'], ['Salto más alto', 'Salta un 6 % más alto.'], ['Una vida más', '+1 vida ahora mismo.'],
    ['Más munición', '+30 % de munición al empezar, en las recargas y como máximo.'], ['Golpes más fuertes', '+1 de daño en cada golpe a los jefes.'],
    ['Protección', 'Sigue invencible más tiempo tras un golpe.'], ['Suerte', 'Los secuaces sueltan más premios y las cajas tienen más artefactos.']],
  arts: [['Escudo', 'Para un golpe y se recarga en 8 s.'], ['Botas de salto', 'Salta mucho más alto.'], ['Espada', 'Sin munición, Disparar da un espadazo.'],
    ['Pluma cósmica', 'Doble salto: pulsa Saltar otra vez en el aire.'], ['Paraguas', 'Planea: mantén Saltar al caer.'],
    ['Propulsor', 'Salto en el aire = embestida que derriba secuaces.'], ['Imán', 'Atrae las monedas, y los secuaces sueltan más premios.']],
  artFound: a => `¡Artefacto encontrado: ${a}!`, artSwap: 'Cambiar este artefacto', artKeep: 'Quedarme los míos', artLeave: a => `Dejar: ${a}`,
  artsWorn: 'Artefactos:', artsNone: 'ninguno (encuéntralos en las cajas)',
  fsEnter: 'Pantalla completa (tecla F)', fsExit: 'Salir de pantalla completa (tecla F)',
  fsIos: 'En iPhone: toca Compartir y luego « Añadir a pantalla de inicio ». Después abre el juego desde su icono: estará en pantalla completa.',
  footerFs: '<kbd>F</kbd> pantalla completa',
  footerMush: 'Algunos bloques <b>?</b> esconden un champiñón cósmico: 15 s de invencibilidad y bolas de fuego',
  footerPad: 'Mando: <kbd>A</kbd> saltar, <kbd>X</kbd> disparar, <kbd>Y</kbd> cambiar de héroe',
  footerCoop: 'A dos: <kbd>2</kbd> en la pantalla de inicio, el jugador 2 con el mando',
  footerNet: 'En 2 móviles: <kbd>3</kbd> en la pantalla de inicio',
  heroes: [
    ['Astronauta', 'Doble salto: pulsa Salto otra vez en el aire.'],
    ['Robot', 'Escudo que aguanta un golpe (se recarga en 8 s). Aplasta fuerte a los jefes.'],
    ['Alienígena', 'Planea: mantén Salto pulsado al caer.'],
    ['Perro espacial', 'Muy rápido. Salto en el aire = embestida que tumba a los secuaces.'],
    ['Espíritu estelar', 'Munición doble al empezar cada nivel y cada vida.'],
    ['Mono espacial', 'Salta mucho más alto que los demás.'],
    ['Caballero', 'Espada: el botón Disparo golpea de cerca cuando no le queda munición.'],
    ['Pulpo', 'Imán de monedas, y los secuaces sueltan el doble de bonus.']
  ],
  weapons: [
    ['Bláster', '15 disparos', 'Disparo rápido en línea recta.'],
    ['Triple', '8 ráfagas', '3 disparos en abanico, perfecto contra grupos de secuaces.'],
    ['Láser', '6 rayos', 'Rayo que atraviesa hasta 2 enemigos y hace el doble de daño.'],
    ['Bombas', '5 bombas', 'Lanzadas en parábola, explotan y alcanzan todo alrededor.']
  ],
  foes: { walk: 'Glorb', fly: 'Glorb alado', bounce: 'Glorb muelle', spit: 'Glorb escupefuego', hunt: 'Glorb cazador' },
  diff: 'Dificultad',
  modes: ['Fácil', 'Normal', 'Difícil', 'Xtrem'],
  play3: "2 móviles",
  back: "Volver", escKey: "Esc",
  cancel: "Cancelar", quit: "Salir de la partida",
  netTitle: "Jugar en 2 móviles",
  netHostText: "En el otro móvil, escanea este código QR con la cámara, o abre el juego, elige «2 móviles», luego «Unirse a una partida» y escribe el código.",
  netCode: c => `Código: ${c}`,
  netStarting: "Creando la partida…",
  netWaiting: "Esperando al otro móvil…",
  netError: "No se puede conectar. Revisa Internet y vuelve a intentarlo.",
  netNotFound: "No hay ninguna partida con este código. Revísalo y vuelve a intentarlo.",
  netLinking: "Conectando los dos dispositivos…",
  netFail: "Los dos dispositivos no logran conectarse. Vuelve a intentarlo (OK). Si no, prueba otra red (4G) o desactiva la VPN.",
  netFailHost: "El teléfono 2 no pudo conectarse. Puede volver a intentarlo con el mismo código.",
  netJoinBtn: "Unirse a una partida",
  netJoinTitle: "Unirse a una partida",
  netJoinText: "Escribe el código que aparece en el otro móvil.",
  joinCode: "Código de la partida:",
  netConnecting: "Conectando…",
  netConnected: "¡Conectado!",
  netWaitP1: "El jugador 1 inicia la partida…",
  waitHero: "El jugador 2 elige su héroe en su móvil…",
  waitWpn: "El jugador 2 elige su arma en su móvil…",
  waitHost: "Esperando al jugador 1…",
  netLost: "Conexión perdida",
  netLostText: "El otro móvil se ha desconectado.",
  p2Left: "Jugador 2 desconectado",
  time: 'Tiempo',
  timeIs: c => `Tiempo: ${c}`,
  worlds: ['Luna', 'Marte', 'Asteroides', 'Estación', 'Nave nodriza']
};

const STR = { fr, en, it, de, es };

// ---------- Langue en cours ----------

function initial() {
  try { const l = localStorage.getItem(KEYS.lang); if (LANGS.includes(l)) return l; } catch (e) {}
  return 'fr'; // français par défaut, tant que le joueur n'a pas choisi une autre langue
}

export let lang = initial();
const listeners = [];

// Texte traduit : t('play'), t('levelDone', 3)… (repli sur le français)
export function t(key, ...a) {
  const v = STR[lang][key] ?? fr[key];
  return typeof v === 'function' ? v(...a) : v;
}

// Nombre formaté à la façon de la langue (séparateur des milliers)
export const num = n => n.toLocaleString({ fr: 'fr-FR', en: 'en-GB', it: 'it-IT', de: 'de-DE', es: 'es-ES' }[lang]);

// Abonne une fonction au changement de langue
// Durée en secondes → « 1:05 » (ou « 1:02:05 » au-delà d'une heure)
export function clock(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec / 60) % 60, s = String(sec % 60).padStart(2, '0');
  return h ? h + ':' + String(m).padStart(2, '0') + ':' + s : m + ':' + s;
}

export function onLang(fn) { listeners.push(fn); }

export function setLang(l) {
  if (!LANGS.includes(l)) return;
  lang = l;
  try { localStorage.setItem(KEYS.lang, l); } catch (e) {}
  applyDom();
  for (const fn of listeners) fn();
}

export const nextLang = () => setLang(LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]);

// Textes fixes de la page : data-i18n (texte), data-i18n-aria (étiquette), pied de page
function applyDom() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
  const f = document.querySelector('footer');
  const items = t('footer').concat(FEATURES.pad ? [t('footerPad')] : [], FEATURES.coop ? [t('footerCoop')] : [], FEATURES.net ? [t('footerNet')] : [], FEATURES.modes ? [t('footerModes')] : [], FEATURES.mush ? [t('footerMush')] : [], FEATURES.fs ? [t('footerFs')] : []);
  if (f) f.innerHTML = items.map(s => `<span>${s}</span>`).join('');
  const b = document.getElementById('langb');
  if (b) { b.innerHTML = flag(lang); b.title = t('langMenu'); b.setAttribute('aria-label', t('langMenu') + ' : ' + LANG_NAMES[lang]); }
  for (const o of document.querySelectorAll('#langm button')) o.setAttribute('aria-checked', String(o.dataset.l === lang));
}

// Bouton drapeau et menu des langues
export function initLang() {
  const b = document.getElementById('langb'), m = document.getElementById('langm');
  for (const l of LANGS) {
    const o = document.createElement('button'); o.type = 'button'; o.dataset.l = l; o.setAttribute('role', 'menuitemradio');
    o.innerHTML = flag(l) + '<span>' + LANG_NAMES[l] + '</span>';
    o.addEventListener('click', () => { setLang(l); close(); b.focus({ preventScroll: true }); });
    m.append(o);
  }
  const close = () => { m.hidden = true; b.setAttribute('aria-expanded', 'false'); };
  b.addEventListener('click', e => {
    e.stopPropagation();
    m.hidden = !m.hidden; b.setAttribute('aria-expanded', String(!m.hidden));
    if (!m.hidden) m.querySelector(`[data-l="${lang}"]`).focus({ preventScroll: true });
  });
  addEventListener('click', e => { if (!m.hidden && !m.contains(e.target)) close(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && !m.hidden) { close(); b.focus({ preventScroll: true }); } });
  applyDom();
}
