# Cosmo Squad

Jeu de plateforme spatial dans le navigateur : 8 héros, des sbires extraterrestres (les Glorbs), un boss tous les 5 niveaux, des armes à choisir avant chaque niveau, de la musique et un tableau des 5 meilleurs scores.

## Jouer

Ouvrir `index.html` dans un navigateur (ordinateur ou téléphone). Tout le jeu tient dans ce seul fichier, sans dépendance.

## Commandes

| Action | Clavier | Téléphone |
|---|---|---|
| Se déplacer | Flèches, Q/D ou A/D | Boutons ◀ ▶ |
| Sauter | Espace, Haut, W ou Z | Saut |
| Tirer | X, K ou J | Tir |
| Son (musique+sons / sons / muet) | M | Bouton « Musique et sons » |
| Choisir héros / arme | 1–8 / 1–4, flèches + Entrée | Toucher la carte |
| Fin de niveau | Entrée = suivant, H = changer de héros | Boutons |

## Héros

Nova (double saut), Bolt (bouclier), Zia (planeur), Rex (charge), Luma (munitions doublées), Kiko (super saut), Orion (épée), Octo (aimant et bonus doublés).

## Armes

Blaster (15 tirs), Triple (8 salves en éventail), Laser (6 rayons perçants), Bombes (5 explosions de zone). Les caisses turquoise et les bonus rechargent l'arme.

## Captures

Voir le dossier `shots/`.

## Notes techniques

- HTML5 Canvas et JavaScript sans bibliothèque, niveaux générés à partir d'une graine.
- Musique et sons synthétisés en direct avec WebAudio.
- Les meilleurs scores utilisent la base de données des artifacts Claude quand elle est disponible, sinon le `localStorage` du navigateur.
