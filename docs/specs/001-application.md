# 001 : Application, lecture, révision, carnet

**Statut** : codée (0.1.0). Maquette validée le 16 décembre 2026.

## Besoin

Comprendre l’essentiel d’un livre en 3 minutes, par des schémas, et s’en souvenir.

## Ce que voit l’utilisateur

- **Aujourd’hui** : le dernier livre en cours, les idées à revoir, une idée du jour, quatre livres non lus.
- **Livres** : recherche (titre, auteur, idées ; sans accents), filtre par sujet, fiche d’un livre.
- **Lecture** en 10 pas : la phrase, 5 idées, les limites, 2 questions, l’action. Boutons, balayage ou flèches du clavier ; Échap ferme.
- **Réviser** : une question, la réponse avec son schéma, « À revoir » ou « Je savais ».
- **Carnet** : actions à cocher, idées gardées.
- **Réglages** : export, import, effacement, version et mise à jour.

## Règles

- Un livre fini ajoute ses 5 idées à la révision, dès le lendemain matin. Relire ne remet rien à zéro.
- Paliers : 1, 3, 7, 21, 60 jours. « À revoir » ramène à 1 jour.
- La lecture reprend au pas atteint. Le bouton retour du téléphone sort de la lecture.
- Un fichier importé est contrôlé : ce qui est inconnu ou abîmé est écarté.
- Aucune mise à jour n’interrompt une lecture.

## Hors périmètre

Audio, comptes, synchronisation, notifications.

## Critères d’acceptation

Couverts par `tests/` : parcours complet, hors ligne, aucun débordement de 320 à 1440 px, axe-core sans violation en clair et en sombre.
