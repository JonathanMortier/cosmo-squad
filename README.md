# Cosmo Squad

Jeu de plateforme spatial dans le navigateur : 8 héros, des sbires extraterrestres (les Glorbs), un boss tous les 5 niveaux, des armes à choisir avant chaque niveau, de la musique et un tableau des 5 meilleurs scores.

## Jouer

En ligne : https://jonathanmortier.github.io/cosmo-squad/ (une fois GitHub Pages activé). L'écran d'accueil affiche un QR code vers cette adresse pour ouvrir le jeu sur un téléphone.

En local, le jeu utilise des modules JavaScript, que les navigateurs refusent d'ouvrir directement depuis le disque (`file://`). Il faut lancer un petit serveur dans le dossier du projet :

```bash
python3 -m http.server 8000
```

puis ouvrir http://localhost:8000. Aucune installation ni compilation n'est nécessaire.

## Commandes

| Action | Clavier | Manette Xbox | Téléphone |
|---|---|---|---|
| Se déplacer | Flèches, Q/D ou A/D | Stick gauche ou croix | Boutons ◀ ▶ |
| Sauter | Espace, Haut, W ou Z | A | Saut |
| Tirer | X, K ou J | X, B ou gâchette droite | Tir |
| Pause | P ou Échap | Start | Bouton ⏸ en haut à droite |
| Son (musique+sons / sons / muet) | M | View | Bouton « Musique et sons » |
| Choisir héros / arme | 1–8 / 1–4, flèches + Entrée | Croix ou stick + A | Toucher la carte |
| Fin de niveau | Entrée = suivant, H = changer de héros | A ou Start = suivant, Y = changer de héros | Boutons |
| Nom du record | Clavier | Haut/bas = lettre, droite = lettre suivante, gauche = effacer, A = valider | Clavier |

Sur la bêta, dans les menus, **X** valide aussi et **Y** revient en arrière (choix de l'arme, boutique). La croix marche aussi sur les manettes de téléphone qui la signalent autrement (axes ou flèches du clavier), et la carte choisie reste éclairée même après avoir touché l'écran. Pour voir ce qu'envoie une manette, ajoute `?pad` à l'adresse. Le bouton qui lance le niveau ne fait ni sauter ni tirer tant qu'il n'est pas relâché.

La manette marche en USB ou en Bluetooth sur Chrome, Edge, Firefox et Safari. Si elle n'est pas détectée, appuie sur un bouton : le navigateur ne la montre qu'après un premier appui.

## Pause et téléphone

- **Pause** : touche P ou Échap, Start à la manette, ou le bouton ⏸ sous le score sur téléphone. Le jeu se met aussi en pause tout seul quand on quitte l'appli (appel, autre appli, écran verrouillé). Le menu pause propose « Reprendre » (Entrée) et « Quitter la partie » (Q), et donne accès à la langue, au son et au plein écran. Pas de pause sur 2 téléphones, pour ne pas bloquer l'autre joueur.
- **Menus sur téléphone** : les boutons de jeu ne s'affichent que pendant un niveau. L'écran titre est plus compact, pour que « Jouer » reste visible même sur un petit iPhone ou en paysage. En paysage, la barre du haut se cache pendant le jeu.
- **Retour au choix de l'arme** : le bouton « ← Retour » (ou Échap) ramène au choix du héros.
- **Écrans de choix sans défilement** : le choix du héros, de l'arme et la boutique s'adaptent à l'écran (portrait, paysage, ordinateur) : le jeu choisit le nombre de colonnes, place l'image à côté ou au-dessus du texte et réduit un peu les cartes si besoin, pour que tout tienne sans faire défiler (`js/ui/fit.js`).
- **Confort sur téléphone** : boutons langue, son, plein écran et difficulté d'au moins 44 px ; en portrait, en-tête sur une ligne et zone de jeu agrandie (environ 70 % de l'écran, personnages plus grands) ; barre d'infos agrandie pour rester lisible ; un « 0 » rouge sur le bouton Tir quand il n'y a plus de munitions.
- **Fin de niveau** : les pièces et le score du niveau défilent, puis 1 à 3 étoiles selon le temps (3 étoiles en moins de 2 fois le temps de traversée du niveau sans s'arrêter, 2 en moins de 3,5 fois ; pour un boss : 45 s et 90 s).
- **Game over** : le nom du dernier record est déjà rempli. Sur téléphone, le clavier ne s'ouvre que si on touche le champ : un seul « OK » suffit.
- **Commandes tactiles** : on peut glisser le doigt de ◀ à ▶ sans le lever. Au premier niveau joué sur téléphone, des bulles montrent une seule fois à quoi servent les boutons.

## Niveau secret (bêta)

Après chaque boss, le bouton « Niveau secret » (Entrée) emmène dans un niveau caché : un grand puits **vertical**, **sans aucun sbire**, à grimper de plateforme en plateforme jusqu'à la fusée tout en haut. Il devient plus difficile à chaque boss : puits plus haut (85 cases au 1er, jusqu'à 150), plateformes plus étroites (5 cases, puis 3), plateformes friables à partir du 2e boss et plateformes mobiles à partir du 3e. Il est rempli de pièces : les étoiles de fin dépendent de la part des pièces ramassées. Tomber ne coûte rien (on retombe plus bas, sans perdre de vie). « Changer de héros » (H) le passe. Toujours le même pour un boss donné ; pas sur 2 téléphones.

## Sauvegardes (bêta)

- **Sauvegarder** : en pause, bouton « 💾 Sauvegarder » (touche S, ou Y à la manette). Un nom est proposé (héros et niveau) ; on peut le changer, puis OK. La date et l'heure sont enregistrées avec. Une sauvegarde du même nom est remplacée ; 12 sauvegardes au plus (les plus anciennes partent).
- **Charger** : sur l'écran titre, bouton « 📂 Charger » (touche S) quand il y a des sauvegardes. La liste montre le nom, la date, le niveau, les héros et le mode ; ✕ supprime une sauvegarde. La partie reprend **au point exact** de la sauvegarde, en pause (Reprendre pour continuer) : position des joueurs, sbires et boss, pièces déjà ramassées, blocs frappés, bonus au sol, chrono, score, pièces, vies, et pour chaque joueur héros, arme, munitions, Lv, améliorations et artefacts.
- Les sauvegardes restent dans le navigateur de l'appareil (`js/ui/saves.js`). Pas de sauvegarde sur 2 téléphones.

## Plein écran

Le bouton ⛶ à côté du son (ou la touche **F**) passe le jeu en plein écran ; la touche Échap ou le même bouton en sortent. Sur ordinateur, le jeu prend alors tout l'écran et les boutons langue, son et plein écran se rangent en bas à droite.

Sur iPhone, Safari ne permet pas le plein écran : touche Partager, puis « Sur l'écran d'accueil ». Ouvert depuis son icône, le jeu s'affiche sans les barres du navigateur (sur Android aussi, avec « Ajouter à l'écran d'accueil »).

### Installer le jeu et jouer hors connexion

- **iPhone (Safari)** : bouton Partager, puis « Sur l'écran d'accueil ».
- **Android (Chrome)** : menu ⋮, puis « Installer l'application » (ou « Ajouter à l'écran d'accueil »).

Sur la bêta, le jeu marche aussi **sans Internet** une fois qu'il a été ouvert une fois en ligne (`sw.js`, un « service worker ») : tous ses fichiers sont gardés sur l'appareil. En ligne, il charge toujours la dernière version ; hors ligne, il prend la copie. Le jeu sur 2 téléphones a besoin d'Internet. main et la bêta ont chacun leur copie. Quand on ajoute un fichier au jeu, il faut l'ajouter à la liste `FILES` de `sw.js` et augmenter `VERSION`.

## Langues

Le bouton drapeau, en haut à droite, change la langue du jeu : français, anglais, italien, allemand ou espagnol (touche <kbd>L</kbd> pour passer à la suivante). Le jeu démarre en français ; la langue choisie est ensuite gardée sur l'appareil. Tous les textes sont dans `js/i18n.js`.

## Difficulté progressive

Chaque niveau est un peu plus dur que le précédent, et la bannière de début de niveau affiche la difficulté (1 à 5 étoiles, une de plus à chaque monde) :

- niveaux plus longs, trous plus larges ;
- sbires plus nombreux (jusqu'à 6 par zone), plus rapides et plus souvent blindés ;
- plus de Glorbs ressorts, cracheurs et ailés, qui ondulent plus haut ;
- dès le niveau 8, des **Glorbs chasseurs** (œil rouge) foncent vers le joueur proche, sans sauter dans le vide ;
- caisses de munitions et bonus lâchés un peu plus rares ;
- boss plus résistants, plus rapides et qui tirent plus souvent.

## Chronomètre

Un chronomètre tourne pendant chaque niveau (en haut, à côté du score). Plus on finit vite, plus le bonus en entrant dans la fusée est grand. L'écran de fin de niveau rappelle le temps du niveau. Au game over, le temps total de la partie s'affiche avec le score et il est enregistré dans le tableau des meilleurs scores.

## Jouer à 2 (coop locale, bêta)

Sur l'écran titre, choisis **Jouer à 2** (touche <kbd>2</kbd>, ou <kbd>Y</kbd> à la manette).

- Le joueur 1 joue au clavier, le joueur 2 à la manette. Avec deux manettes, chacun prend la sienne.
- Chaque joueur choisit son héros et son arme, et garde ses munitions.
- Les vies (5 au départ) et le score sont communs.
- Un joueur touché revient près de son coéquipier. S'il n'y a plus de vie, il est éliminé et revient dès que l'équipe en regagne une (bonus vie ou 100 pièces).
- La partie s'arrête quand les deux joueurs sont éliminés.
- La caméra suit les deux joueurs, qui doivent rester dans le même écran.
- Le premier qui entre dans la fusée termine le niveau pour toute l'équipe.
- Les boss ont 50 % de vie en plus.

![Deux joueurs](shots/11-coop.png)

## Jouer sur 2 téléphones (bêta)

Chaque joueur joue sur son propre téléphone, et les deux écrans montrent la même partie.

1. Sur le téléphone 1, choisis **2 téléphones** sur l'écran titre (touche <kbd>3</kbd>). Un QR code et un code à 4 caractères s'affichent.
2. Sur le téléphone 2, scanne le QR code avec l'appareil photo. Ou ouvre le jeu, choisis **2 téléphones**, puis **Rejoindre une partie**, et tape le code.
3. Chaque joueur choisit son héros et son arme sur son téléphone, puis la partie commence. Les règles sont celles de la coop locale.

Fonctionnement :

- Le téléphone 1 fait tourner la partie. Il envoie l'état du jeu au téléphone 2 environ 20 fois par seconde.
- Le téléphone 2 envoie seulement ses commandes.
- La liaison est directe entre les deux appareils (WebRTC, avec la bibliothèque PeerJS). Le service public de PeerJS (0.peerjs.com) ne sert qu'à mettre les deux téléphones en relation : il voit leurs adresses IP, pas la partie. Si la liaison directe échoue, les relais TURN de PeerJS prennent le relais, par exemple sur certains réseaux mobiles.
- Le bouton **Annuler** (en haut à gauche, ou <kbd>Échap</kbd>) ramène à l'écran titre à tout moment.
- Si les deux appareils n'arrivent pas à se relier en 20 secondes, un message le dit ; le téléphone 2 peut réessayer avec le même code.
- Si un téléphone ne donne plus de nouvelles pendant 6 secondes, la partie continue en solo sur le téléphone 1. Sur le téléphone 2, un message invite à revenir au menu.
- Il y a un léger décalage sur le téléphone 2, surtout en 4G/5G. Les bruitages se jouent sur le téléphone 1 ; le téléphone 2 a la musique et les jingles.

![Deux téléphones](shots/12-deux-telephones.png)

## Modes de difficulté

Sur l'écran titre, choisis **Facile**, **Normal**, **Difficile** ou, sur la bêta, **Xtrem** (ou <kbd>←</kbd> <kbd>→</kbd>). Le choix est gardé sur l'appareil.

| | Facile | Normal | Difficile | Xtrem (bêta) |
|---|---|---|---|---|
| Vitesse des sbires (et du boss) | × 0,75 | × 1 | × 1,25 | × 1,5 |
| Nombre de sbires | environ 1/3 en moins | normal | environ 40 % en plus | presque tous en duo (environ 85 % en plus) |
| Sbires blindés | beaucoup plus rares | normal | plus fréquents, 3 points de vie | encore plus fréquents, 3 points de vie |
| Sbires spéciaux (ailés, ressorts, cracheurs) | 1 point de vie | 1 | la moitié à 2 | tous à 2 |
| Sbires simples | 1 point de vie | 1 | un quart à 2 | la moitié à 2 |
| Vie du boss | × 0,7 | × 1 | × 1,4 | × 2 |
| Munitions (au départ et par recharge) | normales | normales | × 0,6 | × 0,45 |
| Caisses turquoise et bonus d'arme | normaux | normaux | environ moitié moins | environ 2/3 en moins |
| Vies lâchées par les sbires | normales | normales | normales | 2 fois plus rares |
| Vies au départ | 3 | 3 | 3 | 2 (4 à deux) |

En Difficile et en Xtrem, les sbires renforcés sont **rouges** (halo rouge pour les sbires spéciaux). Au-dessus de chaque sbire qui a plus d'un point de vie, de petits carrés montrent les points qui lui restent.

Le décor des niveaux est le même dans les trois modes (en Difficile, certaines caisses turquoise sont seulement remplacées par des blocs **?**) ; Normal est le jeu d'origine. Le mode s'affiche au début de chaque niveau et dans les meilleurs scores (sauf Normal).

## Plateformes mobiles

À partir du niveau 3, des plateformes bougent au-dessus des trous : de gauche à droite, puis aussi de haut en bas à partir du niveau 5 (avec des pièces en haut). Plus on avance, plus il y en a et plus elles vont vite. Le héros posé dessus est emporté ; on les traverse par en dessous.

## Boutique

Au niveau 1, on choisit son arme comme avant. Ensuite, à la fin de chaque niveau, la boutique remplace le choix de l'arme : on dépense les pièces ramassées.

| Arme | Prix | Recharge de munitions |
|---|---|---|
| Blaster | 15 pièces | +15 tirs pour 8 pièces |
| Triple | 25 pièces | +8 salves pour 10 pièces |
| Laser | 40 pièces | +6 rayons pour 15 pièces |
| Bombes | 30 pièces | +5 bombes pour 12 pièces |

- Une arme achetée est livrée chargée et reste à toi jusqu'au game over : on peut en changer gratuitement dans la boutique, chaque arme garde ses munitions.
- Les munitions se gardent d'un niveau à l'autre ; au début d'un niveau, on en a au moins la moitié d'une dotation de départ.
- Une recharge ne dépasse pas le maximum de l'arme. En Difficile, les recharges sont plus petites (comme les bonus d'arme).
- Les cartes trop chères sont grisées. Touches 1 à 4 : armes, 5 : munitions, Entrée : continuer, Échap : retour.
- Le bouton **Retour** revient à l'écran précédent : le choix du héros (si on a demandé à en changer), la boutique du joueur 1 (en coop), ou sinon l'écran de fin de niveau.
- Une vie toutes les 100 pièces **ramassées**, même si on en a dépensé.
- En coop, les pièces sont communes et chaque joueur passe à la boutique à son tour. Sur 2 téléphones, le joueur 2 choisit encore son arme sans payer.

## Pièges et décor

De nouveaux éléments apparaissent au fil des niveaux (pas dans les arènes de boss) :

| Élément | Dès le niveau | Effet |
|---|---|---|
| Ressort (orange et jaune) | 2 | Marche ou tombe dessus : il te propulse tout en haut de l'écran, où des pièces t'attendent |
| Pics (gris, sur le sol) | 4 | Les toucher fait perdre une vie ; saute par-dessus (1 à 3 cases) |
| Plateforme friable (bois fissuré) | 6 | Elle tremble dès qu'on s'y pose, tombe une demi-seconde plus tard et revient après 5 secondes. Parfois un pont entier au-dessus d'un trou : ne t'arrête pas ! |
| Zone de basse gravité (voile turquoise) | 8 | Au-dessus de certains trous : on saute un peu plus haut et on retombe lentement ; des pièces flottent plus haut |

Plus on avance, plus il y en a.

**Décor de fond animé (bêta)** : derrière les collines dérivent des satellites qui tournent doucement, et de temps en temps passe une étoile filante (`js/render/backdrop.js`).

**Le château du boss au loin (bêta)** : dans les 4 niveaux avant chaque boss, on voit au loin, sur une montagne, le château où il attend (lueur aux couleurs du monde, drapeau rouge à couronne). Il grossit à chaque niveau, à mesure qu'on s'en approche, et sa lueur devient plus forte.

**Boss dans un château (bêta)** : les niveaux de boss (tous les 5 niveaux) se passent à l'intérieur d'un château de l'espace : mur de pierre avec de grandes fenêtres en arc qui donnent sur l'espace, piliers avec bannières à l'œil de Glorb et torches d'énergie, voûte au plafond et sol en dalles, aux couleurs du monde.

## RPG : Lv du héros, améliorations et artefacts

- **XP** : chaque sbire battu rapporte de l'XP au joueur qui l'a battu (10 à 15, +5 pour un sbire blindé ou coriace). Battre un boss en donne à toute l'équipe. La jauge violette sous « Lv » dans la barre d'infos montre la progression.
- **Lv** : il faut 40 XP pour passer au Lv 2, puis 25 de plus à chaque Lv. À chaque Lv, le jeu se fige et montre le héros avec 3 améliorations tirées au hasard (touches 1 à 3, flèches ou doigt) :

| Amélioration | Effet | Max |
|---|---|---|
| Plus rapide | +8 % de vitesse | 5 |
| Saut plus haut | +6 % de hauteur | 4 |
| Une vie de plus | +1 vie tout de suite | — |
| Plus de munitions | +30 % au départ, dans les recharges et au maximum | 3 |
| Coups plus forts | +1 dégât à chaque coup sur les boss | 3 |
| Protection | +0,75 s d'invincibilité après un coup | 2 |
| Chance | plus de bonus lâchés et plus d'artefacts dans les boîtes | 3 |

Il n'y a pas de Lv maximum. Quand il reste moins de 3 améliorations possibles (rangs au maximum, 9 vies), l'écran propose aussi des choix sans limite : 💰 Trésor (+25 pièces), 🎯 Recharge (munitions au maximum) et ⭐ Gros score (+2000 points).

- **Artefacts** : une boîte (caisse turquoise ou bloc ?) contient parfois un artefact (20 %, plus avec la Chance). Le héros en porte 2 au plus ; s'il en trouve un 3e, il choisit lequel remplacer, ou le laisse. Sur la bêta, le jeu ne s'arrête plus : l'artefact va dans le sac (🎒 et leur nombre dans la barre d'infos) et le choix se fait à la fin du niveau, avant la boutique (curseur sur « Garder les miens », pour ne rien remplacer par mégarde). Ils donnent le pouvoir d'un autre héros : 🛡️ Bouclier, 🥾 Bottes de saut, 🗡️ Épée, 🪶 Plume cosmique (double saut), ☂️ Parapluie (vol plané), 🚀 Réacteur (dash), 🧲 Aimant. Un héros ne trouve jamais un artefact qu'il porte déjà, ni son propre pouvoir.
- Lv, améliorations et artefacts se gardent toute la partie (même en changeant de héros) et repartent de zéro à la partie suivante. En coop, chaque joueur a les siens. Pas de RPG sur 2 téléphones.
- Code : `js/rpg.js` (XP, écrans, artefacts), `heroStats()` dans `js/state.js` (caractéristiques du héros avec améliorations et artefacts), `PERKS` et `ARTS` dans `js/config.js`.

## Bonus des sbires de plus en plus rares

Quand un sbire lâche un bonus, c'est une arme, une vie ou des points. Les vies et les armes deviennent plus rares au fil des niveaux, et ce qu'elles perdent devient des points (`dropOdds()` dans `js/combat.js`) :

| Niveau | 1 | 5 | 10 | 15 | 20 | 25 et + |
|---|---|---|---|---|---|---|
| Vie | 22 % | 19 % | 15 % | 11 % | 7 % | 5,5 % |
| Arme (Facile, Normal) | 45 % | 40 % | 33 % | 26 % | 19 % | 13,5 % |
| Arme (Difficile) | 25 % | 22 % | 18 % | 14 % | 11 % | 7,5 % |

La chance qu'un sbire lâche un bonus baisse aussi à partir du niveau 10 (35 % → 22 %). Les vies gagnées en battant un boss et toutes les 100 pièces ne changent pas.

## Champi cosmique

Dans chaque niveau (sauf les boss), un des blocs **?** cache un champi cosmique. Frappe le bloc par-dessous : le champi sort et glisse. Si tu l'attrapes, pendant 15 secondes :

- ton héros est invincible et 1,5 fois plus grand ; il renverse les sbires qu'il touche ;
- Tir lance des boules de feu à volonté, qui rebondissent (tes munitions ne bougent pas).

Le compte à rebours s'affiche dans la barre d'infos, et le héros clignote pendant les 3 dernières secondes.

## Héros

Nova (double saut), Bolt (bouclier), Zia (planeur), Rex (charge), Luma (munitions doublées), Kiko (super saut), Orion (épée), Octo (aimant et bonus doublés).

## Monstres

| Monstre | Dès le niveau | Comportement | Points |
|---|---|---|---|
| Glorb (violet) | 1 | Marche et fait demi-tour au bord du vide ; version casquée (2 coups) dès le niveau 3 | 200 |
| Glorb ailé (bleu) | 2 | Vole en ondulant au-dessus des trous et des plateformes | 250 |
| Glorb ressort (rose) | 3 | Rebondit sans arrêt sur son ressort | 250 |
| Glorb cracheur (orange) | 4 | S'arrête, se charge, puis crache des boules de feu qui rebondissent 3 fois | 300 |
| Glorb chasseur (œil rouge) | 8 | Repère le joueur proche et fonce vers lui, mais s'arrête au bord du vide | 200 |
| Méga-Glorb (boss) | 5, 10, 15… | Saute, tire du plasma, appelle des renforts | 5 000 × numéro |

Chaque monde a son propre boss :

| Boss | Niveau | Attaques |
|---|---|---|
| Méga-Glorb (violet) | 5 | Saute, tire du plasma, appelle des renforts |
| Glorb bélier (rouge, cornes) | 10 | Tremble puis charge à toute vitesse ; s'il percute un mur, il reste sonné quelques secondes (c'est le moment de l'écraser). Lance aussi des boules de feu qui rebondissent |
| Glorb météore (gris, roche en fusion) | 15 | Saute et fait tomber une pluie de météores autour du héros : leur ombre au sol grossit avant l'impact |
| Glorb spectre (turquoise, translucide) | 20 | Disparaît (intouchable), réapparaît au-dessus du héros et tire un cercle de plasma ; appelle des Glorbs ailés |
| Empereur Glorb (rose, couronne) | 25, 30… | Change d'attaque toutes les 6 secondes : celles des quatre autres boss |

Chaque nouveau monstre est présenté par son nom la première fois qu'on le croise. Plus on avance, plus ils sont nombreux. L'épée d'Orion renvoie les boules de feu, et les bombes les éteignent.

## Armes

Blaster (15 tirs), Triple (8 salves en éventail), Laser (6 rayons qui transpercent jusqu'à 2 ennemis, double dégâts), Bombes (5 explosions de zone). Les caisses turquoise et les bonus rechargent l'arme.

## Version bêta (branche develop)

| Branche | Adresse |
|---|---|
| `main` | https://jonathanmortier.github.io/cosmo-squad/ |
| `develop` | https://jonathanmortier.github.io/cosmo-squad/beta/ |

- Les nouveautés se font sur la branche `develop` ; chaque envoi sur `develop` met à jour la bêta.
- Quand la bêta est prête, on fusionne `develop` dans `main` pour la publier.
- Le jeu détecte tout seul qu'il tourne depuis `/beta/` : il affiche un badge « Bêta » et garde ses réglages et ses meilleurs scores à part (clés `cosmo-squad-beta-…` dans le navigateur).
- Certaines fonctions ne sont actives que sur la bêta, le temps de les tester : la coop à 2, le jeu sur 2 téléphones, le sac d'artefacts, les boutons X/Y de la manette dans les menus, le mode Xtrem, le décor de fond animé, les boss dans un château, le mode hors connexion, les sauvegardes, le niveau secret, des sauts moins hauts, pas de pièces à hauteur des blocs des niveaux de plus en plus longs et des boss 2 fois plus résistants (`FEATURES` dans `js/config.js`). En local (`localhost`), elles sont actives ; ajoute `?main` à l'adresse pour voir le jeu comme sur `main`.
- Le site est assemblé par GitHub Actions (`.github/workflows/pages.yml`). Réglage nécessaire une seule fois : **Settings → Pages → Build and deployment → Source : GitHub Actions**.

## Organisation du code

```
index.html            page : structure HTML uniquement
css/style.css         mise en page, écrans, boutons tactiles
js/
  main.js             point d'entrée : initialisation et boucle de jeu
  config.js           constantes : physique, héros, armes, mondes
  state.js            état partagé de la partie (objet S)
  utils.js            outils : hasard à graine, collisions, stockage local
  level.js            génération des niveaux et des arènes de boss
  physics.js          déplacement avec collisions, particules, textes
  lifts.js            plateformes mobiles
  decor.js            ressorts, pics, plateformes friables, basse gravité
  game.js             mise à jour d'une image : bonus, pièces, fusée, caméra
  player.js           héros : course, sauts, pouvoirs, blocs frappés
  weapons.js          tirs et épée
  enemies.js          sbires, boss et plasma
  combat.js           dégâts, explosions, bonus lâchés
  audio.js            musique et sons (WebAudio)
  input.js            clavier et boutons tactiles
  gamepad.js          manette (API Gamepad)
  i18n.js             langues et traductions
  net.js              jeu sur 2 téléphones (WebRTC)
  render/
    canvas.js         canevas et adaptation à l'écran
    world.js          dessin du décor et du niveau
    backdrop.js       décor de fond animé : satellites, étoiles filantes, château du boss au loin et salle du château des boss (bêta)
    sprites.js        dessin des héros, des sbires et des armes
    hud.js            barre d'infos en jeu
  ui/
    screens.js        écrans titre, fin de niveau, game over, enchaînement
    choosers.js       choix du héros et de l'arme
    shop.js           boutique : armes et munitions contre des pièces
    fullscreen.js     plein écran (et aide pour l'iPhone)
    scores.js         meilleurs scores
    qr.js             QR codes (écran d'accueil, jeu sur 2 téléphones)
    saves.js          sauvegardes : enregistrer depuis la pause, charger depuis l'écran titre (bêta)
  vendor/qrcode.mjs   bibliothèque QR code (Kazuhiko Arase, licence MIT)
  vendor/peerjs.min.js  PeerJS 1.5.5, liaison WebRTC (licence MIT, voir peerjs.LICENSE)
```

Toutes les données de la partie vivent dans l'objet `S` de `state.js` ; les modules le lisent et le modifient. Pour ajouter un héros ou une arme, on commence par `config.js`, puis on ajoute son dessin dans `render/sprites.js`.

## Captures

Voir le dossier `shots/`.

## Notes techniques

- HTML5 Canvas et JavaScript (modules ES), sans compilation ; bibliothèques : le générateur de QR code et PeerJS (chargé seulement pour le jeu sur 2 téléphones). Niveaux générés à partir d'une graine.
- Musique et sons synthétisés en direct avec WebAudio.
- Les meilleurs scores utilisent la base de données des artifacts Claude quand elle est disponible, sinon le `localStorage` du navigateur.
