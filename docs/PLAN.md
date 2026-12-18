# Plan : Quintet (résumés de livres visuels)

Maquette, nom et icône validés le 16 décembre 2026. Lot 1 codé (specs 001 à 004), version 0.4.1 en ligne le 17 décembre 2026. Lot 2 en pause à la demande. Lot 3 (audio) : spec 005 validée le 18 décembre 2026, non codée.

## 1. Le produit

Application web installable, en français, gratuite, sans compte. Chaque livre a autant d’idées qu’il en contient vraiment (règle : `CONTENU.md`), chaque idée tient en un schéma et un court texte. Sujets : développement personnel, productivité, management, décision, communication.

## 2. Benchmark

Recherche rapide du 16 décembre 2026, sur des pages publiques ; les applis n’ont pas été ouvertes. Prix et tailles de catalogue à revérifier avant de les citer ailleurs.

| Appli | Format | Ce qu’on garde | Ce qu’on évite |
|---|---|---|---|
| [Koober](https://digitiz.fr/blog/koober/) | Texte et audio en français, moins de 20 min ; [7,99 € par mois](https://apps.apple.com/FR/app/id1062596311) | Le français, le choix des sujets | Pas de schémas repérés, abonnement |
| [Headway](https://www.autonomous.ai/ourblog/headway-app-review) | Texte, audio, défis, cartes de révision | La révision espacée | Nombreuses notifications, [plaintes sur l’abonnement](https://uk.trustpilot.com/review/makeheadway.com?page=6) |
| [Blinkist](https://www.blinkist.com/en/learn/blinkist-vs-headway-which-book-summary-app-is-better-in-2026) | Environ 15 min, très grand catalogue | Le découpage en idées | La course au volume |
| [Imprint](https://apps.apple.com/us/app/imprint-learn-visually/id1482780647) | Cartes illustrées et quiz, en anglais | Une idée par écran, le visuel d’abord | Relances commerciales |
| [Uptime](https://apps.apple.com/us/app/uptime-get-smarter-stand-out/id1505323328) | 5 min, cartes à balayer | La durée courte | Résumés jugés répétitifs |

## 3. Ce qui distingue Quintet

1. **Le schéma porte l’idée.** Il n’est pas décoratif : il doit se comprendre sans le texte.
2. **Les limites du livre** ont leur propre écran, dans chaque résumé.
3. **Retenir sans pression** : révision à 1, 3, 7, 21 et 60 jours, sans notification ni relance (série, points et badges depuis la 0.4.0, un jour manqué ne coûte rien).
4. **Passer à l’acte** : chaque résumé finit par une action à mettre dans le carnet.

## 4. Écrans

Cinq onglets : **Aujourd’hui** (reprendre, idées à revoir, une idée), **Livres** (recherche, sujets), **Réviser**, **Carnet** (actions, idées gardées), **Progrès** (graphique, série, badges, historique). La lecture est en plein écran, pas à pas : la phrase, les idées, les limites, les questions, l’action.

## 5. Contenu

- **Textes originaux** : idées reformulées, aucune phrase reprise du livre, aucune couverture d’éditeur. Chaque fiche dit qu’elle ne remplace pas le livre.
- **Droit** : les idées ne sont pas protégées, leur expression et le plan détaillé d’un livre peuvent l’être. C’est une règle générale rappelée de mémoire : les recherches n’ont donné aucune source fiable. **À vérifier avant de publier.**
- **Taille** : 35 livres, 221 idées, de 5 à 12 par livre après condensation (0.4.0), dont 5 livres sur l’IA (0.6.0) et 5 sur l’apprentissage (0.7.0) ; 5 livres par sujet depuis la 0.8.0. Chaque idée a une question de révision à quatre réponses, trois fausses mais plausibles (0.4.1).
- **Relecture** : les 35 résumés ont été écrits par l’IA à partir de sa connaissance des livres, sans le texte sous les yeux. Chacun porte le statut « à relire » tant qu’une personne qui connaît le livre ne l’a pas validé.
- **Fabrication** : un livre = un objet de données. 44 types de schémas paramétrés (liste dans `CONTENU.md`, dessins dans `src/schemas/Schema.tsx` et `suite.tsx`), dont trois propres à une idée. Un nouveau livre ne demande presque jamais de nouveau code.

## 6. Lots

| Lot | Contenu |
|---|---|
| 1 | **Fait (0.1.0 à 0.4.1).** Application installable et hors ligne, 8 livres (à relire), révision à choix, carnet, progrès et jeu, export et import des données |
| 2 | Catalogue porté à 30 livres, par séries de 5 ou 6. **En pause** depuis le 17 décembre 2026 : ne pas proposer de liste de livres sans demande. Le 18 décembre, 5 livres sur l’IA (spec 008) et 5 sur l’apprentissage (spec 009) ajoutés à la demande, puis de quoi porter chaque sujet à 5 livres (spec 010) |
| 3 | Version audio : MP3 générés à l’avance par l’outil voix d’Horizon. Spec `005-audio.md`, validée, non codée |

## 7. Technique

Même pile que Boussole : Preact, TypeScript, Vite, PWA, Vitest, Playwright. Socle et module `maj.ts` de `perso/socle`, Inter. Données dans `localStorage`. Un test refuse un livre incomplet (idées, schéma, question, limites, action, quiz).

## 8. Identité proposée

| Élément | Proposition |
|---|---|
| Nom | **Quintet**, choisi le 16 décembre 2026 : cinq idées par livre à l’origine. Le nombre d’idées est libre depuis la 0.3.0 ; le nom reste, porté par les cinq livres de l’icône. Cherché sur l’App Store français seulement ; pas de recherche de marque déposée |
| Marque | vert fougère, teinte 137 : `oklch(0.5 0.12 137)`, sombre `oklch(0.8 0.14 137)`. Écart à la règle des 25° : 17° de Clean, 18° de Tea Time |
| Icône | **cinq livres, un penché** (piste 3), choisie le 16 décembre 2026 : `identite/quintet.svg`. Autres pistes dans `identite/pistes-icones` |
| Adresse | `www/quintet`, `gharel/quintet`, gharel.github.io/quintet |

## 9. Reste ouvert

1. Relecture des 35 résumés par une personne qui connaît les livres.
2. Vérification juridique sur les résumés.
3. Essai sur un vrai iPhone 12 mini (révision à choix, graphique de Progrès, message des points).
4. Recherche de marque déposée sur le nom.
5. Spec 005 (audio) : choisir la voix et mesurer le poids au moment du codage.
6. Choix des livres du lot 2, quand il reprendra.
