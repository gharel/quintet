export const SUJETS = {
  perso: 'Développement personnel',
  prod: 'Productivité',
  manag: 'Management',
  decision: 'Décision',
  com: 'Communication',
  ia: 'IA',
  apprendre: 'Apprendre',
} as const;
export type Sujet = keyof typeof SUJETS;

/** Familles de sujets, pour la liste complète. Chaque sujet dans une seule. */
export const FAMILLES: readonly (readonly [string, readonly Sujet[]])[] = [
  ['Soi', ['perso', 'prod']],
  ['Les autres', ['com', 'manag']],
  ['Penser et apprendre', ['apprendre', 'decision', 'ia']],
];

/** Colonne d’un schéma : un titre, puis des lignes. */
export type Colonne = readonly [string, ...string[]];

/** Schémas paramétrés : un type et des libellés. « | » marque un retour à la ligne. */
export type DonneesSchema =
  | { type: 'versus'; a: Colonne; b: Colonne }
  | { type: 'flux'; q: string; a: Colonne; b: Colonne }
  | { type: 'etapes' | 'cycle' | 'pyramide'; n: readonly string[] }
  | { type: 'cercles'; c: readonly string[] }
  /** Quatre cases, ligne par ligne ; `fort` : la case mise en avant. */
  | { type: 'matrice'; x: readonly [string, string]; y: readonly [string, string]; c: readonly [string, string, string, string]; fort: number }
  /** `v` : place du repère, de 0 à 1 ; `ancre` : le repère est attiré vers la gauche. */
  | { type: 'spectre'; a: string; b: string; m: string; v: number; ancre?: number }
  /** Deux semaines par ligne : 1 = journée, m = une heure, 0 = rien. */
  | { type: 'rythmes'; l: readonly (readonly [string, string])[] }
  | { type: 'courbes'; x: string; y: string; l: readonly { d: string; n: string; p: readonly [number, number]; fort?: number }[] }
  | { type: 'curseur' | 'perte' | 'aires' }
  /** Points numérotés sur une ligne (`frise`), rituel coché (`coches`), filtres successifs jusqu’à `fin` (`entonnoir`). */
  | { type: 'frise' | 'coches'; n: readonly string[] }
  | { type: 'entonnoir'; n: readonly string[]; fin: string }
  /** Lignes appariées : a[i] devient b[i]. */
  | { type: 'avantapres'; a: Colonne; b: Colonne }
  /** Deux bulles [nom, parole] : la moins bonne, puis la meilleure. */
  | { type: 'bulles'; a: readonly [string, string]; b: readonly [string, string] }
  /** `h` : la partie visible ; `b` : ce qui est sous l’eau, du moins au plus profond. */
  | { type: 'iceberg'; h: string; b: readonly string[] }
  /** Trois semaines par ligne : 1 = fait, 0 = manqué. */
  | { type: 'calendrier'; l: readonly (readonly [string, string])[] }
  /** Deux plateaux ; `lourd` : celui qui descend. */
  | { type: 'balance'; a: Colonne; b: Colonne; lourd: 'a' | 'b'; m: string }
  /** Réserves [nom, niveau de 0 à 1]. */
  | { type: 'jauge'; l: readonly (readonly [string, number])[]; m: string }
  /** Un tableau commun (titre, valeur) que chaque élément de `l` alimente. */
  | { type: 'score'; titre: string; v: string; l: readonly string[] }
  /** À gauche, tout passe par `centre` ; à droite, tous reliés. */
  | { type: 'reseau'; a: string; b: string; centre: string }
  /** Questions en cascade [question, issue si non] ; `fin` : l’issue si tout est oui. */
  | { type: 'arbre'; n: readonly (readonly [string, string])[]; fin: string }
  /** Deux ou trois ensembles ; `m` : leur zone commune. */
  | { type: 'venn'; e: readonly string[]; m: string }
  /** Étapes [obstacle, parade], jusqu’à `fin`. */
  | { type: 'chemin'; n: readonly (readonly [string, string])[]; fin: string }
  | { type: 'levier'; effort: string; appui: string; charge: string; m: string }
  /** `lent` : l’étape la plus étroite. */
  | { type: 'goulot'; n: readonly string[]; lent: number; m: string }
  /** Barres [nom, valeur de 0 à 1], de la plus grande à la plus petite ; `fort` : nombre de barres en avant. */
  | { type: 'pareto'; l: readonly (readonly [string, number])[]; fort: number; m: string }
  /** Valeurs de 0 à 1 par axe : `v` le profil en avant, `w` celui de comparaison ; `noms` : [v, w]. */
  | { type: 'radar'; axes: readonly string[]; v: readonly number[]; w: readonly number[]; noms: readonly [string, string] }
  /** Secteurs [nom, part] ; le premier est en avant. */
  | { type: 'cadran'; l: readonly (readonly [string, number])[]; m: string }
  | { type: 'seuil'; x: string; y: string; avant: string; apres: string; m: string }
  /** `a` : où l’on est, `b` : où l’on va, `n` : les piliers. */
  | { type: 'pont'; a: string; b: string; n: readonly string[] }
  | { type: 'engrenages'; n: readonly string[]; m: string }
  /** Couches, du haut vers la base. */
  | { type: 'pile'; n: readonly string[] }
  /** Deux boucles de trois éléments : `a` s’emballe (+), `b` se freine (−). */
  | { type: 'boucles'; a: readonly [string, readonly string[]]; b: readonly [string, readonly string[]] }
  /** Points [nom, x, y de 0 à 1, en avant] sur deux axes. */
  | { type: 'nuage'; x: string; y: string; p: readonly (readonly [string, number, number, boolean])[]; m: string }
  /** Quatre temps (ouvrir, resserrer, ouvrir, resserrer) et le nom des deux losanges. */
  | { type: 'diamant'; n: readonly [string, string, string, string]; m: readonly [string, string] }
  /** `a` : tirs groupés hors du centre, `b` : tirs au centre. */
  | { type: 'cible'; a: string; b: string; m: string }
  | { type: 'maturite'; n: readonly string[] }
  /** Barrières du haut (`h`) et du bas (`b`) le long de la route `m`. */
  | { type: 'gardefous'; h: readonly string[]; b: readonly string[]; m: string }
  /** Entrée, boîte, sortie, et `m` : ce qui vérifie la sortie. */
  | { type: 'boitenoire'; e: string; b: string; s: string; m: string }
  | { type: 'dominos'; n: readonly string[] };

export interface Idee {
  /** Numéro permanent, clé des révisions et du carnet : l’ordre de lecture peut changer, pas lui. Jamais réutilisé. */
  k: number;
  /** Nom de la partie qui commence à cette idée (livres de plus de 10 idées). */
  partie?: string;
  /** Numéros des idées fusionnées dans celle-ci : leurs révisions et leurs signets lui reviennent. */
  absorbe?: readonly number[];
  /** Titre, texte court, schéma, question de révision. */
  t: string;
  x: string;
  s: DonneesSchema;
  q: string;
  /** Réponses proposées en révision : la bonne d’abord, puis trois fausses mais plausibles. */
  r: readonly [string, string, string, string];
}

export interface Question {
  q: string;
  r: readonly string[];
  /** Indice de la bonne réponse, et explication. */
  ok: number;
  p: string;
}

export interface Livre {
  id: string;
  titre: string;
  /** Titre court pour les petites places. */
  court?: string;
  auteur: string;
  annee: number;
  theme: Sujet;
  motif: 'marches' | 'cible' | 'boite' | 'ondes' | 'pyramide' | 'bulles' | 'deux' | 'fenetre' | 'duo' | 'courbe' | 'puce' | 'rouages' | 'loupe' | 'cerveau' | 'repetition' | 'neurone' | 'livre' | 'crayon';
  these: string;
  pour: string;
  idees: readonly Idee[];
  limites: string;
  action: string;
  quiz: readonly Question[];
  /** Vrai quand une personne qui connaît le livre a validé le résumé. */
  relu?: boolean;
}
