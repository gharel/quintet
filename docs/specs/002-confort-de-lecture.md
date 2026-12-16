# 002 : Confort de lecture et guidage

**Statut** : codée (0.2.0). Demandée le 16 décembre 2026 : audit de la 0.1.0, puis développement des points trouvés.

## Besoin

L’audit (iPhone 12 mini, 390 px, 1440 px, données vides et remplies) a montré des écrans qui n’orientent pas assez et des boutons hors de l’écran.

## Ce que voit l’utilisateur

| Constat dans la 0.1.0 | Réponse |
|---|---|
| Première visite : rien n’explique l’appli, aucun livre proposé d’abord | Une phrase de présentation et un livre pour commencer |
| Aucun livre en cours : l’accueil ne propose pas de suite | « À lire ensuite », du même sujet que le dernier livre lu si possible |
| Fiche sur téléphone : la couverture repousse « Lire le résumé » sous l’écran | Couverture réduite à côté du titre, bouton visible sans défiler |
| 27 cartes sur 80 à faire défiler sur petit écran, texte coupé net | Cartes resserrées sur écran court, fondu quand le texte continue |
| Quiz : « Suivant » mis en avant avant toute réponse | « Passer » discret, puis « Suivant » après la réponse |
| « Terminer » renvoie à la fiche sans rien dire | Message « Résumé lu », date de la première révision, livres à lire ensuite |
| Révision : boutons sous l’écran, effet du choix inconnu | Boutons toujours visibles, avec la date de retour de l’idée |
| Fin de révision : aucun bilan | Nombre d’idées revues |
| Carnet : une action ne peut pas être retirée ; une idée disparaît au premier appui | Retrait possible ; la ligne reste le temps de la visite, pour annuler |
| Recherche vide : pas d’issue | « Tout afficher » |
| Un livre commencé ressemble aux autres dans la liste | « En cours » |

## Règles

- Pas de pression : le bilan compte les idées, sans score ni série.
- Le livre suivant : non lu et non commencé ; même sujet d’abord, sinon l’ordre du catalogue.
- Les données enregistrées gardent le même format.

## Hors périmètre

Nouveaux livres, audio, nouveaux schémas.

## Critères d’acceptation

Sur 375 × 640 : « Lire le résumé » et les boutons de révision sont dans l’écran. Les autres points sont couverts par `tests/`.
