# Combien d’idées par livre

**Règle : le plus petit nombre d’idées qui garde tout ce que le livre a d’important.** Aucun nombre n’est visé. Un livre qui tient en 3 idées en a 3. Un livre très riche en a davantage, mais il est condensé : un lecteur doit pouvoir s’en souvenir.

## Méthode, pour tout livre ajouté ou revu

1. **Lister** toutes les idées du livre, chapitre par chapitre, avant d’écrire.
2. **Garder** une idée si l’auteur la défend vraiment, et si elle change ce que le lecteur comprend ou fait.
3. **Fusionner** celles qui ont la même cause, le même remède ou la même leçon. Exemple : « petits nombres » et « retour à la moyenne » deviennent « Le hasard se déguise en cause ». L’idée fusionnée a une seule leçon ; les autres deviennent ses exemples.
4. **Ne jamais diluer** : pas d’idée coupée en deux, pas d’exemple promu en idée, pas de vue d’ensemble qui répète les suivantes.
5. **Ne jamais perdre un sujet** : si le livre annonce une liste (7 habitudes, 5 dysfonctions), chaque élément se retrouve dans une idée.
6. **Au-delà de 12 idées, recommencer l’étape 3.** Ce n’est pas une limite, c’est un signal : dépasser 12 se justifie dans l’inventaire.
7. **Noter** le résultat dans l’inventaire, avec ce qui a été fusionné ou écarté.

Un livre très riche reste un résumé : reformuler, choisir ses propres exemples, ne pas suivre le plan détaillé du livre (voir « Droit » dans `PLAN.md`).

## Réponses de révision

Chaque idée a quatre réponses (`r`) : la bonne en premier, puis trois fausses. L’appli les mélange. Les mêmes règles valent pour les questions du quiz.

**Essai à faire pour chaque question : quelqu’un qui n’a pas lu le livre doit hésiter.** Si le bon sens ou la politesse suffit à trouver, c’est la question qu’il faut changer.

- **Mettre en situation** : partir d’un cas concret où le réflexe naturel est l’erreur que le livre corrige. Préférer « Vous avez manqué une séance, que faire ? » à « Que dit l’auteur des oublis ? ».
- **Plausibles** : un conseil raisonnable que donnerait un ami sensé, une idée reçue, ou une autre idée du même livre. Au moins une doit être presque juste. Pour une liste ordonnée, échanger deux éléments voisins.
- **Fausses sans discussion** : si un lecteur peut défendre la réponse, la changer ou préciser la question.
- **De même forme** : même construction et longueur proche. La bonne ne doit pas se repérer parce qu’elle est la plus longue ou la plus précise.
- **Sans indice** : pas de « toujours », « jamais » ou « seul » qui trahit une fausse réponse, ni de mot de la question repris dans la bonne seulement.
- **Ni absurdes, ni pièges de mots**, ni « toutes les réponses ».

## Schémas

Choisir le dessin qui dit l’idée à lui seul, et varier : dans un livre, pas plus de deux fois le même type si un autre convient. Types de `src/schemas/Schema.tsx` :

| Type | Pour |
|---|---|
| `versus` | Deux façons opposées, en colonnes |
| `avantapres` | Chaque élément transformé, ligne à ligne |
| `bulles` | Deux manières de dire la même chose |
| `flux` | Une question qui oriente vers deux voies |
| `etapes` | Une suite numérotée, verticale |
| `frise` | Une suite courte de mots brefs, sur une ligne |
| `coches` | Un rituel ou une liste de contrôle |
| `entonnoir` | Des filtres successifs jusqu’à un choix |
| `cycle` | Une boucle qui revient au début |
| `pyramide` | Des niveaux qui reposent sur une base |
| `cercles` | Des zones emboîtées |
| `iceberg` | Ce qui se voit et ce qui est caché dessous |
| `matrice` | Deux critères croisés, quatre cases |
| `spectre` | Une position entre deux extrêmes |
| `balance` | Ce qu’on gagne face à ce qu’on perd |
| `jauge` | Des réserves qui se vident et se rechargent |
| `calendrier` | La régularité, jour après jour |
| `rythmes` | Des façons de répartir le temps |
| `courbes` | Une évolution dans le temps |
| `score` | Un but commun que chacun alimente |
| `reseau` | Qui est relié à qui |
| `arbre` | Des questions en cascade jusqu’à une décision |
| `venn` | Deux ou trois ensembles et leur zone commune |
| `chemin` | Un parcours, chaque obstacle avec sa parade |
| `levier` | Un petit effort bien placé qui soulève beaucoup |
| `goulot` | L’étape la plus étroite qui limite tout |
| `pareto` | Des barres classées, les premières en avant |
| `radar` | Deux profils comparés sur plusieurs axes |
| `cadran` | Un tout partagé en secteurs |
| `seuil` | Un point de bascule |
| `pont` | L’écart entre deux états et ce qui le comble |
| `engrenages` | Des éléments qui s’entraînent |
| `pile` | Des couches qui reposent les unes sur les autres |
| `boucles` | Une boucle qui s’emballe face à une boucle qui freine |
| `nuage` | Des éléments placés sur deux axes |
| `diamant` | Ouvrir puis resserrer, deux fois |
| `cible` | Sûr de soi ou exact |
| `maturite` | Des niveaux qui montent |
| `gardefous` | Les règles qui bordent une décision |
| `boitenoire` | Entrée, boîte opaque, sortie à vérifier |
| `dominos` | Une réaction en chaîne |
| `perte`, `aires`, `curseur` | Propres à une idée |

## Ce qui suit le nombre d’idées

- **Plus de 10 idées** : les regrouper en parties (`partie` sur la première idée de chacune).
- **Questions du quiz** : au moins une pour 5 idées, et 2 au minimum.
- **Révision** : 5 nouvelles idées par jour au plus après la lecture.
- **Numéro `k`** : permanent, jamais réutilisé. Une idée ajoutée prend le numéro suivant. Une idée fusionnée est inscrite dans `absorbe` de celle qui la reprend, pour garder les révisions et les signets.
- **Textes de l’appli** : ne jamais écrire un nombre d’idées fixe, le calculer.

## Inventaire

Vérifié par `tests/donnees/livres.test.ts` : un livre absent ou un nombre faux fait échouer les tests.

| Livre | Idées | Fusionné ou écarté |
|---|---|---|
| `habitudes` | 8 | Retard des résultats, entourage, boucle, heure et lieu, bilan : repris dans l’idée voisine. Écarté : talents et gènes |
| `sept` | 7 | Les 7 habitudes. Compte de confiance avec l’accord gagnant, autonomie avec la coopération, poule aux œufs d’or avec l’entretien |
| `mindset` | 5 | Anxiété d’échec, défis et effort réunis (le cercle d’évitement). Chefs d’entreprise et couples en une idée. Faux état d’esprit de développement dans l’éloge et les limites. Écarté : sport, éducation des enfants détaillée |
| `flow` | 6 | Attention limitée et maîtrise de la conscience en une idée. Plaisir et joie, personnalité autotélique avec le flux qui fait grandir. Sens de la vie et but ultime en une idée. Écarté : relations et famille, histoire des cultures |
| `sens` | 6 | Plaisir et pouvoir avec le besoin de sens. Trois valeurs (œuvre, amour, souffrance) en une idée. Bonheur et succès qui découlent en une idée. Écarté : phases du camp, déréflexion |
| `gtd` | 7 | Agenda avec le tri, projet avec le prochain geste, prise de hauteur avec le pourquoi. Écarté : matériel de bureau |
| `deep` | 6 | Paraître occupé avec le travail de surface, heures planifiées avec le rythme, choix des outils avec les distractions |
| `essentialisme` | 7 | Exploration en une idée ; intention claire avec le critère exigeant ; désengagement avec le non ; marge, petits pas et routine en une idée. Écarté : exemples détaillés d’entreprises |
| `quatre-mille-semaines` | 6 | Insignifiance cosmique avec les 4 000 semaines ; trois règles de renoncement en une idée ; présent en attente avec le contrôle de l’avenir. Écarté : économie de l’attention, temps des autres |
| `one-thing` | 7 | Mensonges de la discipline et de la volonté en une idée ; blocage de temps avec les quatre voleurs ; voir grand avec la planification jusqu’à maintenant. Écarté : histoires de réussites |
| `equipe` | 5 | Les 5 dysfonctions. L’enchaînement est expliqué avec la confiance |
| `candor` | 5 | Trois conversations, rythmes de carrière et tête-à-tête en une idée. Écarté : embauche, types de réunions |
| `drive` | 6 | Défauts des primes en deux idées. Rémunération juste avec la prime annoncée. Flux et asymptote de la maîtrise en une idée. Écarté : boîte à outils |
| `high-output` | 6 | Résultat du manager avec les activités à fort levier. Quantité et qualité en indicateurs jumelés. Écarté : recrutement, évaluations, organisation en matrice, tête-à-tête (déjà dans `candor`) |
| `good-to-great` | 7 | Les sept concepts de l’auteur, un par idée. Volant d’inertie avec la boucle fatale. Écarté : cas détaillés, entreprises témoins (citées dans les limites) |
| `systemes` | 12 | 11 idées fusionnées : aisance et halo, disponibilité, Linda, retour à la moyenne, règles simples, échec imaginé, dotation, coûts engagés, formulation, loupe. Écarté : amorçage (cité dans les limites) |
| `nudge` | 5 | Architecture du choix avec l’inertie des réglages et l’effet des autres, paternalisme libéral avec ses bornes. Écarté : exemples détaillés d’épargne, de santé, de dons d’organes |
| `cygne-noir` | 6 | Narration rétrospective et preuves silencieuses en une idée ; prévision d’experts avec l’excès de confiance. Écarté : erreur ludique, lois de puissance |
| `thinking-in-bets` | 5 | Biais du résultat avec l’auto-attribution, pari avec poker contre échecs, autopsie préalable avec le voyage mental dans le temps. Écarté : cas de poker détaillés |
| `superforecasting` | 6 | Découpage avec la vue extérieure, état d’esprit avec le travail d’équipe. Écarté : récit du concours, portraits |
| `cointelligence` | 8 | Quatre règles de l’auteur réparties dans les idées. Fusionnés : rôle et personne, tâches à garder et centaure ou cyborg. Écarté : scénarios d’avenir (cités dans les limites), école |
| `prediction` | 7 | Prédiction et jugement avec leurs compléments, trois sortes de données en une idée, canevas avec le découpage en décisions. Écarté : politique publique |
| `competing` | 6 | Usine à décisions et architecture, effets de réseau et d’apprentissage, transformation avec la gouvernance. Écarté : cas détaillés |
| `humain-machine` | 6 | Les trois rôles humains en une idée, les trois aides de la machine en une autre. Les huit compétences de fusion : exemples dans une idée |
| `snake-oil` | 6 | Prédiction de la vie des gens avec l’opacité, battage et mesures trompeuses en une idée. Écarté : histoire des réseaux de neurones |
| `apprendre` | 5 | Les quatre piliers de l’auteur, un par idée, après le cerveau qui prédit. Écarté : apprentissage des machines, école |
| `make-it-stick` | 6 | Génération, élaboration et réflexion avec les difficultés utiles, état d’esprit avec les styles. Écarté : récits détaillés |
| `activer-neurones` | 6 | Répétition avec l’espacement. Écarté : exemples de classe |
| `apprenant-adulte` | 6 | Les six postulats de l’andragogie, prêt à apprendre avec l’orientation vers les problèmes ; démarche et contrat en une idée |
| `design-learn` | 6 | Écarts de connaissance, de savoir-faire, de motivation, d’habitude et d’environnement en une idée ; mémoire et attention ensemble. Écarté : choix des médias |
| `cnv` | 5 | Sentiments avec l’observation, « je choisis » avec le besoin, quatre façons d’entendre avec l’écoute, merci avec les quatre temps |
| `influence` | 7 | Les six principes, un par idée, après le raccourci mental qui les relie ; défense dans chaque idée. Écarté : récits, septième principe (unité) cité dans les limites |
| `amis` | 6 | Les quatre parties du livre condensées en six idées. Écarté : anecdotes |
| `conversations-cruciales` | 7 | Choix de dupe avec ce que je veux, silence et violence avec les signaux, sécurité avec le contraste. Écarté : cas détaillés |
| `negociation` | 6 | Les quatre principes, un par idée, plus la solution de rechange et l’adversaire dur. Écarté : cas diplomatiques |
