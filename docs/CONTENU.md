# Combien d’idées par livre

**Règle : un livre a autant d’idées qu’il en contient vraiment.** Aucun nombre n’est visé, ni 5, ni un autre. Un livre qui tient en 3 idées en a 3 ; un livre qui en porte 30 en a 30.

## Méthode, pour tout livre ajouté ou revu

1. **Lister** toutes les idées du livre, chapitre par chapitre, avant d’écrire.
2. **Garder** une idée si elle passe les trois questions :
   - Est-elle **distincte** ? Retirée, il manquerait quelque chose qu’aucune autre idée ne dit.
   - Est-elle **au livre** ? L’auteur la défend, ce n’est pas une anecdote ni une remarque en passant.
   - **Change-t-elle** ce que le lecteur comprend ou fait ?
3. **Fusionner** deux idées qui donneraient la même réponse à la question de révision, ou presque le même schéma.
4. **Ne jamais diluer** : pas d’idée coupée en deux, pas d’exemple promu en idée, pas de vue d’ensemble qui répète les suivantes.
5. **Ne jamais tronquer** : si le livre annonce une liste (7 habitudes, 5 dysfonctions), chaque élément se retrouve dans une idée.
6. **Noter** le résultat dans le tableau ci-dessous, avec ce qui a été écarté et pourquoi.

Un livre très riche reste un résumé : reformuler, choisir ses propres exemples, ne pas suivre le plan détaillé du livre (voir « Droit » dans `PLAN.md`).

## Ce qui suit le nombre d’idées

- **Plus de 12 idées** : les regrouper en parties (`partie` sur la première idée de chacune).
- **Questions du quiz** : une pour 5 idées, arrondi au-dessus, et 2 au moins.
- **Révision** : 5 nouvelles idées par jour au plus après la lecture.
- **Numéro `k`** : permanent. Une idée ajoutée prend le numéro suivant, où qu’elle soit placée. Le numéro d’une idée retirée n’est jamais réutilisé.
- **Textes de l’appli** : ne jamais écrire un nombre d’idées fixe, le calculer.

## Inventaire

Vérifié par `tests/donnees/livres.test.ts` : un livre absent ou un nombre faux bloque la publication.

| Livre | Idées | Écarté, et pourquoi |
|---|---|---|
| `habitudes` | 13 | Associer corvée et plaisir : un moyen du réglage « attirante ». Suivi sur un calendrier : un moyen de « Ne manquez jamais deux fois ». Talents et gènes : remarque annexe |
| `sept` | 10 | Les 7 habitudes y sont. S’y ajoutent la poule aux œufs d’or, les trois stades et le compte de confiance. Changement de regard : déjà dans « Commencez par la fin » |
| `gtd` | 10 | Dossiers datés et matériel de bureau : détails d’époque. Liste d’attente : une sortie du tri |
| `deep` | 9 | Grands gestes et suivi des heures : des moyens de tenir son rythme. Rareté du travail profond : c’est la phrase du livre |
| `equipe` | 6 | Les 5 dysfonctions, plus leur enchaînement. La fable : support du récit |
| `candor` | 7 | Types de réunions et conseils d’embauche : application des mêmes idées |
| `systemes` | 23 | Amorçage : expériences non retrouvées, cité dans les limites. Formules de la théorie des perspectives : trop techniques. Biais voisins : fusionnés |
| `cnv` | 9 | Colère : cas particulier de « Un reproche s’entend de quatre façons ». Usage protecteur de la force : cité dans les limites |
