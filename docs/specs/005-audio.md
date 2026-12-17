# 005 : Écouter les résumés

**Statut** : à valider. Rédigée le 18 décembre 2026, rien n’est codé. Lot 3 du plan.

## Besoin

Pouvoir suivre un résumé les yeux ailleurs : en marchant, en cuisinant, dans les transports. La voix de base du navigateur est jugée robotique sur les autres applis : elle ne sert ici qu’en secours.

## Ce que voit l’utilisateur

- **Dans la lecture**, un bouton « Écouter » sous chaque écran (phrase du livre, idée, limites, action). Il lit le texte de l’écran, puis s’arrête. Un second appui met en pause.
- **« Tout écouter »**, depuis la fiche du livre : les écrans s’enchaînent seuls, la page avance avec la voix. Le schéma reste affiché pendant que l’idée est lue. Pause, idée précédente, idée suivante.
- **Vitesse** : 1, 1,25 ou 1,5, retenue sur l’appareil.
- **Hors ligne** : « Garder l’audio de ce livre » télécharge ses fichiers. Sans cela, l’audio se charge à l’écoute et demande le réseau. La fiche indique le poids (par exemple « 6 Mo »).
- Pendant l’écoute, l’écran de verrouillage du téléphone montre le titre du livre et l’idée en cours, avec lecture et pause (Media Session).
- Les questions de révision et le quiz ne sont pas lus : il faut voir les quatre réponses.

## Règles

- **Voix enregistrée à l’avance** : un MP3 par bloc de texte, fabriqué par l’outil voix d’Horizon (Chatterbox, `horizon/outils/voix`), copié et adapté dans `outils/voix/` de Quintet. Une seule voix pour tous les livres, choisie à l’écoute par l’utilisateur parmi deux ou trois essais.
- **Fichiers** : `public/audio/<id du livre>/<bloc>.mp3`, avec `src/donnees/audio.json` (durée, empreinte du texte). Le nom du bloc suit les clés permanentes : `idee-<k>`, `phrase`, `limites`, `action`.
- **Texte et voix toujours d’accord** : un test échoue si un texte a changé depuis son enregistrement. Seuls les blocs modifiés sont refaits. Chaque prise est transcrite et refaite si elle diffère du texte, puis nettoyée (souffles, clics), comme dans Horizon.
- **Lecture à voix** : le texte lu est celui de l’écran, sans ajout. Titre de l’idée, une courte pause, puis le texte. Les chiffres et abréviations sont écrits pour être bien dits (une variante parlée du texte est permise si elle ne change pas le sens).
- **Secours** : sans fichier (bloc pas encore enregistré, erreur réseau), le bouton dit « Audio indisponible » ; pas de bascule silencieuse vers la voix du navigateur.
- **Tests muets** : aucun son ni contexte audio quand `navigator.webdriver` est vrai ; Playwright avec `--mute-audio`. Les tests vérifient l’état des boutons, pas le son.
- **Hors précache** : les MP3 ne sont pas dans le précache de la PWA (poids). Ils vont dans un cache à part, rempli à la demande ou par « Garder l’audio ».
- **Jeu** : écouter un livre jusqu’à la fin compte comme une lecture, comme lire l’action.
- Rien n’est envoyé à un service tiers : la voix est produite sur ce PC, les fichiers sont servis par GitHub Pages.

## À décider à la validation

1. Voix : laquelle, parmi les essais.
2. Poids acceptable : estimé à 5 à 8 Mo par livre en MP3 mono 48 kb/s, soit 40 à 60 Mo pour les 8 livres.
3. Faut-il attendre la relecture des résumés ? Une voix enregistrée avant relecture sera à refaire en partie (seuls les blocs changés).

## Hors périmètre

Voix générée dans le navigateur, choix de voix par l’utilisateur, lecture des questions, podcast ou export audio, notifications.

## Critères d’acceptation

- Chaque bloc de chaque livre a son MP3, et le test d’empreinte passe.
- « Écouter » et « Tout écouter » fonctionnent sur Chromium et WebKit (iPhone 12 mini), écran verrouillé compris sur un vrai iPhone.
- Un livre gardé s’écoute en mode avion.
- Aucun son pendant `npm run check` et `npm run test:e2e`.
