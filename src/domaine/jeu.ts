// Historique, série, points, niveaux et badges : tout se calcule à partir de ce qui est déjà enregistré.
import { dansJours, jourDe, type Etat } from './sauvegarde.ts';
import type { Livre } from './types.ts';

const JOUR = 864e5;
/** Numéro du jour, sans heure ni fuseau : « 2026-12-17 » vers un entier. */
const rangJour = (jour: string): number => Math.round(Date.parse(`${jour}T00:00:00Z`) / JOUR);

export interface JourLu {
  jour: string;
  date: number;
  livres: number;
}
/** Livres lus par jour sur les `n` derniers jours, aujourd’hui compris. */
export function livresParJour(e: Etat, n: number, maintenant: number): JourLu[] {
  return Array.from({ length: n }, (_, i) => {
    const date = dansJours(i - n + 1, maintenant);
    const jour = jourDe(date);
    return { jour, date, livres: e.lectures.filter(([, le]) => jourDe(le) === jour).length };
  });
}

export interface JourHistorique {
  jour: string;
  lectures: { id: string; relecture: boolean }[];
  revues: number;
  justes: number;
}
/** Jours d’activité, le plus récent d’abord. */
export function historique(e: Etat): JourHistorique[] {
  const jours = new Map<string, JourHistorique>();
  const de = (jour: string) => {
    const j = jours.get(jour) ?? { jour, lectures: [], revues: 0, justes: 0 };
    jours.set(jour, j);
    return j;
  };
  const vus = new Set<string>();
  for (const [id, le] of [...e.lectures].sort((a, b) => a[1] - b[1])) {
    de(jourDe(le)).lectures.push({ id, relecture: vus.has(id) });
    vus.add(id);
  }
  for (const [jour, [revues, justes]] of Object.entries(e.revues)) Object.assign(de(jour), { revues, justes });
  return [...jours.values()].sort((a, b) => (a.jour < b.jour ? 1 : -1));
}

/** Jours d’activité qui se suivent. Un jour manqué ne casse pas la série, deux de suite oui. */
export function serie(e: Etat, maintenant: number): { actuelle: number; record: number } {
  const jours = historique(e)
    .map((j) => rangJour(j.jour))
    .reverse();
  let suite = 0;
  let record = 0;
  jours.forEach((j, i) => {
    suite = i && j - (jours[i - 1] ?? 0) <= 2 ? suite + 1 : 1;
    record = Math.max(record, suite);
  });
  const dernier = jours.at(-1);
  const enCours = dernier !== undefined && rangJour(jourDe(maintenant)) - dernier <= 2;
  return { actuelle: enCours ? suite : 0, record };
}

export const POINTS = { livre: 20, relecture: 10, juste: 2, faux: 1 } as const;

export function points(e: Etat): number {
  return historique(e).reduce(
    (n, j) => n + j.lectures.reduce((m, l) => m + (l.relecture ? POINTS.relecture : POINTS.livre), 0) + j.justes * POINTS.juste + (j.revues - j.justes) * POINTS.faux,
    0,
  );
}

export const NIVEAUX = [
  ['Page', 0],
  ['Chapitre', 40],
  ['Livre', 100],
  ['Étagère', 200],
  ['Bibliothèque', 400],
  ['Grande bibliothèque', 800],
] as const;

export interface Niveau {
  rang: number;
  nom: string;
  points: number;
  /** Avancement vers le niveau suivant, de 0 à 1, et points manquants ; null au dernier niveau. */
  part: number;
  suivant: { nom: string; manque: number } | null;
}
export function niveau(e: Etat): Niveau {
  const p = points(e);
  const i = NIVEAUX.findLastIndex(([, seuil]) => p >= seuil);
  const [nom, bas] = NIVEAUX[i] ?? NIVEAUX[0];
  const haut = NIVEAUX[i + 1];
  return { rang: i + 1, nom, points: p, part: haut ? (p - bas) / (haut[1] - bas) : 1, suivant: haut ? { nom: haut[0], manque: haut[1] - p } : null };
}

export interface Badge {
  id: string;
  nom: string;
  regle: string;
  fait: number;
  sur: number;
}
export const obtenu = (b: Badge): boolean => b.fait >= b.sur;

export function badges(e: Etat, livres: readonly Livre[], maintenant: number): Badge[] {
  const lus = livres.filter((l) => e.lus[l.id]);
  const sujets = new Set(livres.map((l) => l.theme)).size;
  const revues = Object.values(e.revues).reduce((n, [r]) => n + r, 0);
  // Palier 3 : la carte a été réussie trois fois de suite, elle revient dans 21 jours.
  const solides = Object.values(e.cartes).filter((c) => c.n >= 3).length;
  const liste: Badge[] = [
    { id: 'premier', nom: 'Premier livre', regle: 'Finir un livre', fait: lus.length, sur: 1 },
    { id: 'trois', nom: 'Petite pile', regle: 'Finir trois livres', fait: lus.length, sur: 3 },
    { id: 'sujets', nom: 'Tour d’horizon', regle: 'Finir un livre de chaque sujet', fait: new Set(lus.map((l) => l.theme)).size, sur: sujets },
    { id: 'tous', nom: 'Étagère complète', regle: 'Finir tous les livres', fait: lus.length, sur: livres.length },
    { id: 'dix', nom: 'Bonne mémoire', regle: 'Réviser 10 idées', fait: revues, sur: 10 },
    { id: 'cent', nom: 'Mémoire longue', regle: 'Réviser 100 idées', fait: revues, sur: 100 },
    { id: 'solides', nom: 'C’est acquis', regle: 'Réussir 5 idées trois fois de suite', fait: solides, sur: 5 },
    { id: 'semaine', nom: 'Bon rythme', regle: 'Atteindre une série de 7 jours', fait: serie(e, maintenant).record, sur: 7 },
    { id: 'action', nom: 'Passage à l’acte', regle: 'Cocher une action du carnet', fait: e.actions.filter((a) => a.fait).length, sur: 1 },
  ];
  return liste.map((b) => ({ ...b, fait: Math.min(b.fait, b.sur) }));
}

/** Ce qui vient d’être gagné entre deux états : livre, niveau, badges. Vide si rien de notable. */
export function gains(avant: Etat, apres: Etat, livres: readonly Livre[], maintenant: number): string[] {
  const r: string[] = [];
  if (apres.lectures.length > avant.lectures.length) r.push(`+${points(apres) - points(avant)} points`);
  const [a, b] = [niveau(avant), niveau(apres)];
  if (b.rang > a.rang) r.push(`Niveau ${b.rang} : ${b.nom}`);
  const deja = new Set(badges(avant, livres, maintenant).filter(obtenu).map((x) => x.id));
  for (const x of badges(apres, livres, maintenant)) if (obtenu(x) && !deja.has(x.id)) r.push(`Badge : ${x.nom}`);
  return r;
}
