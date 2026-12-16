# 003 : Nombre d’idées propre à chaque livre

**Statut** : codée (0.3.0). Demandée le 16 décembre 2026.

## Besoin

Cinq idées pour tous les livres : un livre court était dilué, un livre riche était réduit.

## Ce que voit l’utilisateur

- Chaque livre affiche son nombre d’idées et sa durée. Les 8 livres passent de 40 à 87 idées, de 6 à 23 selon le livre.
- Au-delà de 12 idées, la fiche et la lecture les regroupent en parties nommées.
- Un livre déjà lu signale les idées ajoutées depuis ; le relire les met en révision.

## Règles

- Choix des idées, parties, quiz : `docs/CONTENU.md`.
- Révision : 5 nouvelles idées par jour au plus. Une relecture n’ajoute que les idées manquantes et ne change pas les autres.
- Chaque idée a un numéro permanent : les révisions et le carnet d’avant la 0.3.0 restent justes, même si l’ordre change.

## Hors périmètre

Nouveaux livres. Reprise au pas exact d’un livre commencé avant la 0.3.0 : elle peut tomber sur une idée voisine.

## Critères d’acceptation

Couverts par `tests/` : inventaire égal aux données, numéros d’origine inchangés, étalement de la révision, relecture.
