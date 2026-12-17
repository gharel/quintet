# 006 : Schémas plus variés

**Statut** : codée (0.5.0). Validée le 18 décembre 2026.

## Besoin

Les mêmes dessins reviennent dans chaque livre : 29 idées sur 55 sont des colonnes « versus » (16) ou un escalier « étapes » (13). L’escalier décale les listes numérotées, ce qui gêne la lecture.

## Ce que voit l’utilisateur

- **Étapes** : la liste numérotée est alignée à gauche, sans escalier. La dernière étape reste mise en avant.
- Onze dessins nouveaux, chacun pour une idée où il dit mieux que les colonnes ou la liste :

| Type | Dessin | Idées |
|---|---|---|
| `frise` | Points numérotés sur une ligne, dans l’ordre | GTD 1 (cinq gestes), CNV 0 (quatre temps) |
| `coches` | Rituel en cases cochées | Deep Work 4 (fermer la journée) |
| `avantapres` | Lignes appariées, une flèche de chaque « avant » vers son « après » | Habitudes 7 (lieu et heure), GTD 3 (prochain geste) |
| `bulles` | Deux bulles de dialogue, la moins bonne puis la meilleure | CNV 1 (décrire), Candor 2 (dire le vrai), Candor 1 (demander) |
| `iceberg` | La partie visible, et ce qui est sous l’eau | Système 1 et 2, idée 1 (ce qu’on voit), CNV 2 (besoin sous les mots) |
| `calendrier` | Semaines en cases, un jour manqué n’en entraîne pas un second | Habitudes 10 (jamais deux fois) |
| `balance` | Plateaux, ce qu’un outil apporte face à ce qu’il coûte | Deep Work 6 (distractions) |
| `jauge` | Réserves qui se vident et se rechargent | 7 habitudes 9 (affûter la scie) |
| `entonnoir` | Filtres successifs jusqu’au choix | GTD 8 (selon le moment) |
| `score` | Un tableau commun, alimenté par chaque service | Équipe 4 (un seul score) |
| `reseau` | Chef au centre, face à des collègues reliés entre eux | Équipe 5 (exigence entre collègues) |

Après la répartition : versus 8, étapes 8, aucun type au-delà de 8 idées.

## Règles

- Les textes du dessin sont repris de l’idée ou en sont des exemples de notre main ; aucune citation du livre, aucun chiffre présenté comme une donnée.
- Chaque dessin a un nom accessible (`aria-label` ou texte lisible) qui dit tout ce qu’il montre.
- Thème clair et sombre, de 320 à 1440 px, sans texte qui sort ou se chevauche : les tests d’affichage passent sur chaque idée.
- Apparition progressive comme les autres schémas (`.ap`), coupée si l’on réduit les animations.
- `docs/CONTENU.md` liste les types et l’usage de chacun, pour les futurs livres.

## Hors périmètre

Contenu des idées (titres, textes, questions inchangés), nouveaux livres.

## Critères d’acceptation

- Aucune liste `étapes` décalée.
- Les 16 idées citées utilisent leur nouveau dessin ; `npm run check` et `npm run test:e2e` passent.
