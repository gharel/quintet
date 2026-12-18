# 009 : Catégorie Apprendre

**Statut** : codée (0.7.0). Validée le 18 décembre 2026.

## Besoin

L’utilisateur forme des adultes et veut les meilleurs livres d’experts sur les neurosciences et l’apprentissage.

## Ce que voit l’utilisateur

- Un sujet nouveau, « Apprendre », avec sa couleur (bleu-vert, teinte 205) et son filtre dans Livres.
- Cinq livres, chacun avec sa couverture et son motif :

| `id` | Livre | Auteurs | Année |
|---|---|---|---|
| `apprendre` | Apprendre ! | Stanislas Dehaene | 2018 |
| `make-it-stick` | Mets-toi ça dans la tête ! | Peter C. Brown, Henry L. Roediger, Mark A. McDaniel | 2014 |
| `activer-neurones` | Activer ses neurones pour mieux apprendre et enseigner | Steve Masson | 2020 |
| `apprenant-adulte` | L’apprenant adulte | Malcolm S. Knowles | 1973 |
| `design-learn` | Design for How People Learn | Julie Dirksen | 2012 |

## Règles

- Méthode de `docs/CONTENU.md`, comme la spec 008. Titre français quand il existe.
- `relu` absent : chaque fiche dit que le résumé n’est pas relu.
- Schémas variés, pris parmi les 44 types.

## Hors périmètre

D’autres livres ; l’audio (spec 005).

## Critères d’acceptation

- Le filtre « Apprendre » montre les 5 livres.
- `tests/donnees` et `tests/e2e` passent pour toutes les étapes.
