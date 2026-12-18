# 011 : Recherche des livres

**Statut** : codée (0.9.0). Demandée le 19 décembre 2026 : « améliore l’UX du formulaire de recherche, il va y avoir à terme pas mal de catégories, et des exemples de recherche en placeholder ». Maquette validée : `maquette/recherche.html`.

## Ce que voit l’utilisateur

- **Champ** : loupe, bouton pour effacer, exemple en indication (« Ex. : habitudes, Kahneman »), tiré au hasard à chaque visite.
- **Suggestions** : trois mots cliquables sous le champ tant qu’il est vide.
- **Sujets** : une seule ligne qui défile, pastille de couleur et nombre de livres ; le sujet choisi passe en tête. « Sujets » ouvre la liste complète, regroupée par famille (Soi, Les autres, Penser et apprendre), avec un champ de filtre dès 12 sujets.
- **Résultats** : « 1 livre pour « motivation » dans Management » ; le mot et le sujet se retirent d’un geste. Sous chaque livre, l’idée qui répond, mots surlignés. Avec un sujet choisi, les livres des autres sujets suivent sous « Aussi dans d’autres sujets ».
- **Aucun résultat** : dire pourquoi, proposer « Chercher dans tous les sujets » quand d’autres sujets en parlent, sinon « Tout afficher » ; puis des exemples.

## Règles de recherche

- Chaque mot cherché doit se trouver dans le livre : titre, auteur, sujet, thèse, titres et textes des idées.
- Au début d’un mot seulement (« IA » ne trouve pas « essentialisme »), sans accents ni majuscules, pluriel en s ou x toléré.
- Classement : titre, auteur ou sujet d’abord, puis titre d’une idée, puis texte.
- Exemples : `src/donnees/exemples.ts`, chacun trouve au moins un livre (test). Familles : `FAMILLES` dans `src/domaine/types.ts`, chaque sujet dans une seule (test).

## Critères d’acceptation

- `npm run check` et `npm run test:e2e` passent ; le parcours e2e couvre la liste des sujets, l’absence de résultat et l’effacement.
