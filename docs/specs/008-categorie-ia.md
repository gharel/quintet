# 008 : Catégorie IA

**Statut** : codée (0.6.0). Validée le 18 décembre 2026.

## Besoin

L’utilisateur veut les meilleurs livres d’experts sur la mise en place de l’IA en entreprise et sur sa bonne utilisation.

## Ce que voit l’utilisateur

- Un sujet nouveau, « IA », avec sa couleur (violet, teinte 300) et son filtre dans Livres.
- Cinq livres, chacun avec sa couverture et son motif :

| `id` | Livre | Auteurs | Année |
|---|---|---|---|
| `cointelligence` | Co-intelligence | Ethan Mollick | 2024 |
| `prediction` | Prediction Machines | Ajay Agrawal, Joshua Gans, Avi Goldfarb | 2018 |
| `competing` | Competing in the Age of AI | Marco Iansiti, Karim R. Lakhani | 2020 |
| `humain-machine` | Human + Machine | Paul R. Daugherty, H. James Wilson | 2018 |
| `snake-oil` | AI Snake Oil | Arvind Narayanan, Sayash Kapoor | 2024 |

## Règles

- Méthode de `docs/CONTENU.md` : nombre d’idées propre à chaque livre, limites, une action, quiz, quatre réponses plausibles.
- Titre français quand il existe (Co-intelligence), sinon titre original.
- `relu` absent : la fiche dit que le résumé n’est pas relu.
- Les éditions augmentées (2022, 2024) sont citées dans les limites quand le résumé ne les couvre pas.

## Hors périmètre

D’autres livres sur l’IA ; l’audio (spec 005).

## Critères d’acceptation

- Le filtre « IA » montre les 5 livres.
- `tests/donnees` vérifie leur complétude et l’inventaire de `docs/CONTENU.md`.
- Toutes les étapes de lecture passent `tests/e2e`.
