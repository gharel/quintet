# 004 : Idées condensées, réponses au choix, progrès

**Statut** : codée (0.4.0). Demandée le 17 décembre 2026.

## Besoin

Vingt-trois idées pour un livre, c’est trop. La révision sans proposition demande de se juger soi-même. Rien ne montre ce qui a été lu, ni quand.

## Ce que voit l’utilisateur

- **Idées** : 55 au lieu de 87, de 5 à 12 par livre.
- **Réviser** : quatre réponses à chaque question, une seule juste. « Je ne sais pas » montre la réponse. Après une bonne réponse, « J’ai deviné » fait revenir l’idée demain.
- **Progrès** (nouvel onglet) : niveau et points, série de jours, livres lus par jour sur 14 ou 30 jours, badges, historique jour par jour.
- Un message bref annonce les points d’un livre fini, un niveau ou un badge.

## Règles

- Livre fini : 20 points. Relecture : 10, une fois par jour et par livre. Idée révisée : 2 si juste, 1 sinon. Les points ne baissent jamais.
- Série : jours où l’on a fini un livre ou révisé une idée. Un jour manqué ne la casse pas, deux de suite oui.
- Points, série et badges se calculent à partir des données : rien d’autre n’est enregistré que les lectures et le nombre de révisions par jour.
- Données d’avant la 0.4.0 : la première lecture de chaque livre est reprise avec sa date. Les révisions passées n’étaient pas comptées, elles n’apparaissent pas.
- Idées fusionnées : les signets suivent, et la carte de révision la moins avancée est gardée.

## Hors périmètre

Notifications, classement entre personnes, catalogue.

## Critères d’acceptation

Couverts par `tests/`.
