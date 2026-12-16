# Quintet

L’essentiel d’un livre, avec un schéma et un court texte par idée : développement personnel, productivité, management, décision, communication. Application web gratuite, en français, installable, sans compte.

**https://gharel.github.io/quintet/**

- **Lire** : 3 minutes par livre, un schéma par idée, et toujours les limites du livre.
- **Réviser** : quatre réponses au choix, et les idées reviennent après 1, 3, 7, 21 et 60 jours.
- **Progresser** : livres lus par jour, série, niveaux et badges, sans notification.
- **Agir** : une action par livre, à garder dans un carnet.

Les résumés sont des textes originaux, rédigés avec une IA. Ils ne sont pas encore relus par des personnes qui connaissent les livres, n’ont aucun lien avec les auteurs ni les éditeurs, et ne remplacent pas les livres.

## Développer

Node 24.

| Commande | Effet |
|---|---|
| `npm install` | installe les dépendances |
| `npm run dev` | lance l’application |
| `npm run check` | types, règles de code, tests unitaires |
| `npm run test:e2e` | construit puis teste dans Chromium et WebKit |

Ajouter un livre : un objet dans `src/donnees/livres.ts`. Les règles sont dans [AGENTS.md](AGENTS.md).

## Licence

MIT.
