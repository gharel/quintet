export const SUJETS = {
  perso: 'Développement personnel',
  prod: 'Productivité',
  manag: 'Management',
  decision: 'Décision',
  com: 'Communication',
} as const;
export type Sujet = keyof typeof SUJETS;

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
  | { type: 'curseur' | 'perte' | 'aires' };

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
  motif: 'marches' | 'cible' | 'boite' | 'ondes' | 'pyramide' | 'bulles' | 'deux' | 'fenetre';
  these: string;
  pour: string;
  idees: readonly Idee[];
  limites: string;
  action: string;
  quiz: readonly Question[];
  /** Vrai quand une personne qui connaît le livre a validé le résumé. */
  relu?: boolean;
}
