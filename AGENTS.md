# AGENTS.md : Quintet (résumés de livres visuels)

Consignes pour les agents de code et les humains. Produit : `docs/PLAN.md`. Fonctionnalités : `docs/specs/`. Les demandes explicites de l’utilisateur priment sur ce document.

## État

16 décembre 2026 : maquette, nom et icône validés ; 0.1.0 codée (spec 001), dépôt public `gharel/quintet`, publiée sur gharel.github.io/quintet. Puis 0.2.0 : confort de lecture et guidage (spec 002). Puis 0.3.0 : nombre d’idées propre à chaque livre (spec 003). Puis 0.4.0 : idées condensées, réponses au choix, écran Progrès (spec 004). Puis 0.5.0 : schémas plus variés (spec 006). Puis 0.6.0 : catégorie IA et vingt schémas nouveaux (specs 007 et 008). Puis 0.7.0 : catégorie Apprendre (spec 009). Puis 0.8.0 : cinq livres par sujet (spec 010). Puis 0.9.0 : recherche des livres (spec 011). Puis 0.9.1 : la liste des livres retrouve sa position au retour d’une fiche.

## Règles

- **Contenu original** : reformuler les idées, ne jamais recopier une phrase du livre, ne jamais inventer une citation ou un chiffre. Pas de couverture d’éditeur.
- **Nombre d’idées : celui du livre, jamais un nombre fixe.** Condenser : fusionner les idées voisines, sans diluer ni perdre un sujet. Avant d’ajouter ou de revoir un livre, suivre `docs/CONTENU.md` (méthode, seuils, inventaire à compléter).
- **Un livre** = ses idées, les limites, une action, une question pour 5 idées et 2 au moins (vérifié par `tests/donnees`). Une idée = un titre qui affirme, 60 mots au plus, un schéma, une question de révision.
- **Schéma** : il explique l’idée à lui seul. Reprendre un type existant de `src/schemas/Schema.tsx` ou `suite.tsx` ; n’en créer un que si aucun ne convient. Varier : types et usages dans `docs/CONTENU.md`.
- **Limites** : toujours présentes et précises (preuves faibles, public visé, contexte daté).
- **Relecture** : `relu: true` seulement quand une personne qui connaît le livre a validé le résumé. Sans cela, la fiche dit qu’il n’est pas relu ; ne pas retirer cette mention.
- **Identifiants** : l’`id` d’un livre et le numéro `k` de chaque idée servent de clés aux données des utilisateurs. Ne jamais les changer ni les réutiliser ; l’ordre des idées, lui, est libre.
- **Jeu, sans pression** (demandé le 17 décembre 2026, remplace « ni série ni points ») : série, points, niveaux et badges dans Progrès. Un jour manqué ne casse pas la série. Toujours ni notification, ni relance, ni perte de points, ni reproche.
- **Révision** : chaque idée a une bonne réponse et trois fausses, plausibles (règles : `docs/CONTENU.md`).
- **Données personnelles** : sur l’appareil seulement ; aucun service tiers.
- **Design** : `perso/design.md`, socle copié sans modification, Inter, marque vert fougère (teinte 137). Une couleur par sujet, toujours avec son nom.
- **Icône** : `docs/identite/quintet.svg`, une seule source (copiée dans `public/favicon.svg`).
- **Textes** : vouvoiement, phrases courtes, typographie française, ni emoji ni tiret cadratin.
- **Tests muets** : navigateur lancé avec `--mute-audio` ; aucun son si `navigator.webdriver`.
- **Specs** : une fonctionnalité nouvelle = un fichier dans `docs/specs/`, validé avant le code.

## Code

- Preact, signaux, TypeScript strict, Vite. Données dans `localStorage` (`quintet:etat`, `src/domaine/sauvegarde.ts`).
- `src/domaine/` : logique pure, testée. `src/donnees/livres.ts` : les résumés. `src/schemas/` : le moteur de dessins. `src/ecrans/` : les écrans.
- `src/app/maj.ts` et `src/styles/socle-shadcn.css` : copies de `perso/socle`, à ne pas modifier ici.
- Espaces insécables : posées à l’affichage par `typographie-dom.ts` ; écrire des espaces simples.
- Avant de pousser : `npm run check` et `npm run test:e2e`. Un push sur `main` publie.

## Maquette

`maquette/index.html`, vérifiée par `node maquette/verifier.mjs` (emprunte Playwright à `../fonte`). Référence visuelle, pas base de code.
