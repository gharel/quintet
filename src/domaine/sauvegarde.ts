// Tout ce que l’appli retient, gardé sur l’appareil et exportable.
import { dernierPas } from './lecture.ts';
import type { Idee, Livre } from './types.ts';

/** Carte de révision : palier atteint et jour où elle revient (millisecondes). */
export interface Carte {
  n: number;
  du: number;
}
export interface Etat {
  /** Livres finis (date) et pas atteint dans ceux en cours. */
  lus: Record<string, number>;
  pos: Record<string, number>;
  /** Idées gardées et cartes : clé « livre:numéro de l’idée ». */
  garde: string[];
  cartes: Record<string, Carte>;
  actions: { id: string; fait: boolean }[];
  /** Toutes les lectures finies, relectures comprises : livre et date. */
  lectures: [string, number][];
  /** Idées révisées par jour (« 2026-12-17 ») : nombre, dont réponses justes. */
  revues: Record<string, [number, number]>;
}
export const ETAT_INITIAL: Etat = { lus: {}, pos: {}, garde: [], cartes: {}, actions: [], lectures: [], revues: {} };

/** Jour local d’une date, « 2026-12-17 ». */
export function jourDe(date: number): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const PALIERS = [1, 3, 7, 21, 60] as const;

/** Début du jour, dans n jours : une idée lue ce soir revient demain matin. */
export const dansJours = (n: number, maintenant: number): number => {
  const d = new Date(maintenant);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
};

export const cle = (l: Livre, i: Idee): string => `${l.id}:${i.k}`;
const idDe = (c: string): string => c.split(':')[0] ?? '';
/** Retrouve l’idée d’une clé, et sa place dans la lecture. */
export function trouver(c: string, livres: readonly Livre[]): { l: Livre; idee: Idee; rang: number } | null {
  const l = livres.find((x) => x.id === idDe(c));
  const rang = l?.idees.findIndex((i) => cle(l, i) === c) ?? -1;
  const idee = l?.idees[rang];
  return l && idee ? { l, idee, rang } : null;
}

/** Cartes à revoir, la plus ancienne d’abord. */
export const aRevoir = (e: Etat, maintenant: number): string[] =>
  Object.entries(e.cartes)
    .filter(([, c]) => c.du <= maintenant)
    .sort(([, a], [, b]) => a.du - b.du)
    .map(([k]) => k);

/** Prochaine révision, de tout ou d’un seul livre. */
export const prochaine = (e: Etat, id?: string): number | null => {
  const l = Object.entries(e.cartes).flatMap(([k, c]) => (id === undefined || idDe(k) === id ? [c.du] : []));
  return l.length ? Math.min(...l) : null;
};

/** « demain », sinon « jeudi 17 décembre ». */
export const quand = (date: number, maintenant: number): string =>
  date < dansJours(2, maintenant) ? 'demain' : `${new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}`;

const palier = (c: Carte, su: boolean): number => (su ? Math.min(c.n + 1, PALIERS.length - 1) : 0);
/** Nombre de jours avant le retour de la carte, selon la réponse. */
export const delai = (c: Carte, su: boolean): number => PALIERS[palier(c, su)] ?? 1;

/** Su : palier suivant. Pas su : retour au premier. Une carte nouvelle est au palier 0 (un jour). */
export function juger(c: Carte, su: boolean, maintenant: number): Carte {
  return { n: palier(c, su), du: dansJours(delai(c, su), maintenant) };
}

/** Une réponse en révision : la carte change de date, le jour compte une idée de plus. */
export function reviser(e: Etat, k: string, su: boolean, maintenant: number): Etat {
  const c = e.cartes[k];
  if (!c) return e;
  const jour = jourDe(maintenant);
  const [n, justes] = e.revues[jour] ?? [0, 0];
  return { ...e, cartes: { ...e.cartes, [k]: juger(c, su, maintenant) }, revues: { ...e.revues, [jour]: [n + 1, justes + (su ? 1 : 0)] } };
}

/** Idées absentes de la révision : toutes avant la lecture, celles ajoutées au résumé après. */
export const pasEnRevision = (e: Etat, l: Livre): Idee[] => l.idees.filter((i) => !e.cartes[cle(l, i)]);

/** Nouvelles idées par jour : un livre long ne remplit pas la révision du lendemain. */
export const PAR_JOUR = 5;

/** Livre fini : ses idées entrent en révision dès le lendemain, PAR_JOUR à la fois. Une relecture n’ajoute que celles qui manquent, et compte une fois par jour. */
export function finir(e: Etat, l: Livre, maintenant: number): Etat {
  const manquent = pasEnRevision(e, l);
  const dejaCompte = e.lectures.some(([id, le]) => id === l.id && jourDe(le) === jourDe(maintenant));
  if (e.lus[l.id] && !manquent.length && dejaCompte) return e;
  const nouvelles = Object.fromEntries(manquent.map((i, n) => [cle(l, i), { n: 0, du: dansJours(1 + Math.floor(n / PAR_JOUR), maintenant) }]));
  return { ...e, lus: { ...e.lus, [l.id]: e.lus[l.id] ?? maintenant }, pos: sans(e.pos, l.id), cartes: { ...nouvelles, ...e.cartes }, lectures: dejaCompte ? e.lectures : [...e.lectures, [l.id, maintenant]] };
}

const sans = <T>(o: Record<string, T>, k: string): Record<string, T> => Object.fromEntries(Object.entries(o).filter(([c]) => c !== k));

export const basculer = (l: readonly string[], k: string): string[] => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]);

const objet = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const nombre = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const MAX_DATE = 8e15;

/** Relit un état enregistré ou importé : ce qui est inconnu ou abîmé est écarté. */
export function lireEtat(brut: unknown, livres: readonly Livre[]): Etat {
  const b = objet(brut);
  const ids = new Map(livres.map((l) => [l.id, l]));
  // Clé enregistrée vers clé actuelle : une idée fusionnée renvoie à celle qui l’a absorbée.
  const cles = new Map(livres.flatMap((l) => l.idees.flatMap((i) => [i.k, ...(i.absorbe ?? [])].map((k): [string, string] => [`${l.id}:${k}`, cle(l, i)]))));
  const garde = Array.isArray(b['garde']) ? b['garde'].flatMap((k) => (typeof k === 'string' ? (cles.get(k) ?? []) : [])) : [];
  const cartes: Record<string, Carte> = {};
  for (const [k, v] of Object.entries(objet(b['cartes']))) {
    const { n, du } = objet(v);
    const c = cles.get(k);
    if (!c || !nombre(n, 0, PALIERS.length - 1) || !Number.isInteger(n) || !nombre(du, 0, MAX_DATE)) continue;
    // Deux cartes fusionnées : la moins avancée l’emporte.
    const la = cartes[c];
    if (!la || n < la.n || (n === la.n && du < la.du)) cartes[c] = { n, du };
  }
  const lus = Object.fromEntries(Object.entries(objet(b['lus'])).filter((x): x is [string, number] => ids.has(x[0]) && nombre(x[1], 1, MAX_DATE)));
  const vus = new Set<string>();
  return {
    lus,
    // Un pas au-delà de la fin vient d’un résumé plus long, condensé depuis : reprise à la dernière idée.
    pos: Object.fromEntries(
      Object.entries(objet(b['pos'])).flatMap(([id, v]) => {
        const l = ids.get(id);
        return l && Number.isInteger(v) && nombre(v, 1, 99) ? [[id, v < dernierPas(l) ? v : l.idees.length]] : [];
      }),
    ),
    garde: [...new Set(garde)],
    cartes,
    actions: Array.isArray(b['actions'])
      ? b['actions'].flatMap((a: unknown) => {
          const { id, fait } = objet(a);
          if (typeof id !== 'string' || !ids.has(id) || vus.has(id)) return [];
          vus.add(id);
          return [{ id, fait: fait === true }];
        })
      : [],
    // Avant la 0.4.0, seule la première lecture de chaque livre était gardée.
    lectures: Array.isArray(b['lectures'])
      ? b['lectures'].flatMap((x: unknown): [string, number][] => (Array.isArray(x) && typeof x[0] === 'string' && ids.has(x[0]) && nombre(x[1], 1, MAX_DATE) ? [[x[0], x[1]]] : []))
      : Object.entries(lus),
    revues: Object.fromEntries(
      Object.entries(objet(b['revues'])).flatMap(([jour, v]): [string, [number, number]][] => {
        if (!/^\d{4}-\d\d-\d\d$/.test(jour) || Number.isNaN(Date.parse(jour)) || !Array.isArray(v)) return [];
        const [n, justes] = v as unknown[];
        return Number.isInteger(n) && nombre(n, 1, 1e5) && Number.isInteger(justes) && nombre(justes, 0, n) ? [[jour, [n, justes]]] : [];
      }),
    ),
  };
}

export const exporterEtat = (e: Etat, date: string): string => JSON.stringify({ appli: 'quintet', version: 1, date, etat: e }, null, 2);

/** Lit un fichier d’export ; null si ce n’en est pas un. */
export function importerEtat(texte: string, livres: readonly Livre[]): Etat | null {
  try {
    const f = objet(JSON.parse(texte));
    return f['appli'] === 'quintet' && typeof f['etat'] === 'object' && f['etat'] !== null ? lireEtat(f['etat'], livres) : null;
  } catch {
    return null;
  }
}
