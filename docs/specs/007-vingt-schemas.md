# 007 : Vingt schémas nouveaux

**Statut** : codée (0.6.0). Validée le 18 décembre 2026 (tableau `docs/propositions/schemas-et-livres-ia.html`).

## Besoin

Les 24 types de la 0.5.0 ne suffisent pas aux livres à venir, surtout ceux de la catégorie IA (spec 008) : décider en cascade, comparer des profils, montrer un point de bascule ou une boucle qui s’emballe.

## Ce que voit l’utilisateur

Vingt dessins nouveaux, chacun utilisé au moins une fois par les livres de la spec 008 :

| Type | Dessin | Idée qui l’utilise |
|---|---|---|
| `arbre` | Questions en cascade : « non » sort sur le côté, « oui » descend jusqu’à la décision | Prediction Machines : découper en décisions |
| `venn` | Deux ou trois ensembles, la zone commune en avant | Human + Machine : le milieu manquant |
| `chemin` | Un parcours, chaque obstacle avec sa parade | AI Snake Oil : le battage |
| `levier` | Un petit effort, un appui, une grosse charge | Human + Machine : la machine augmente l’humain |
| `goulot` | Une chaîne d’étapes, la plus étroite limite tout | Competing : les silos |
| `pareto` | Barres classées, les premières en avant | AI Snake Oil : prédire la vie des gens |
| `radar` | Une toile, deux profils sur cinq ou six axes | Co-intelligence : la frontière irrégulière |
| `cadran` | Un anneau en secteurs, avec sa légende | AI Snake Oil : la modération |
| `seuil` | Une courbe en S et la ligne de bascule | Co-intelligence : la pire IA ; Prediction Machines : changer de modèle |
| `pont` | Deux rives et les piliers qui comblent l’écart | Human + Machine : compétences de fusion |
| `engrenages` | Des roues qui s’entraînent | Prediction Machines : le jugement prend de la valeur ; Competing : réseaux et apprentissage |
| `pile` | Couches de même largeur, chacune posée sur celle du dessous | Competing : l’usine à décisions |
| `boucles` | Une boucle qui s’emballe (+) face à une boucle qui freine (−) | Co-intelligence : s’endormir au volant |
| `nuage` | Points placés sur deux axes | AI Snake Oil : toutes les IA ne se valent pas |
| `diamant` | Ouvrir puis resserrer, deux fois | Co-intelligence : beaucoup d’idées, puis choisir |
| `cible` | Tirs groupés hors du centre face à des tirs au centre | Co-intelligence : rester l’humain dans la boucle |
| `maturite` | Marches qui montent, du plus simple au plus avancé | Competing : transformer pas à pas |
| `gardefous` | Une route bordée de barrières nommées | Human + Machine : une IA responsable |
| `boitenoire` | Entrée, boîte opaque, sortie, et la vérification qui revient | Human + Machine : entraîner, expliquer, surveiller |
| `dominos` | Une chaîne d’effets, le premier tombe | Prediction Machines : la prédiction bon marché |

## Règles

- Mêmes règles que les dessins existants : apparition échelonnée, texte jamais coupé ni superposé de 320 à 1440 px, clair et sombre, un `aria-label` qui dit le dessin en mots.
- La couleur ne porte jamais seule le sens : chaque profil, secteur ou point a son nom écrit.
- Aucun chiffre inventé n’est écrit : barres, secteurs et points donnent un ordre de grandeur, la légende le dit quand il le faut.
- `docs/CONTENU.md` liste les 44 types et leur usage.

## Hors périmètre

Les 8 livres existants gardent leurs dessins.

## Critères d’acceptation

- Les 20 types sont dans `DonneesSchema` et dessinés par `Schema.tsx`.
- Chacun sert au moins une idée ; `tests/e2e` vérifie leur affichage à toutes les tailles.
- `npm run check` et `npm run test:e2e` passent.
