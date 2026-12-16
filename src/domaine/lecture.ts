// Parcours d’un résumé : la phrase, les idées (autant que le livre en a), les limites, les questions, l’action.
import type { Idee, Livre } from './types.ts';

export const dernierPas = (l: Livre): number => l.idees.length + l.quiz.length + 2;

export type Etape = { genre: 'phrase' | 'limites' | 'action' } | { genre: 'idee' | 'question'; rang: number };

export function etapeDe(l: Livre, pas: number): Etape {
  const n = l.idees.length;
  if (pas <= 0) return { genre: 'phrase' };
  if (pas <= n) return { genre: 'idee', rang: pas - 1 };
  if (pas === n + 1) return { genre: 'limites' };
  if (pas < dernierPas(l)) return { genre: 'question', rang: pas - n - 2 };
  return { genre: 'action' };
}

export const nomCourt = (l: Livre): string => l.court ?? l.titre;

interface Partie {
  nom: string;
  idees: { i: Idee; rang: number }[];
}
/** Idées regroupées par partie ; une seule, sans nom, pour un livre court. `rang` : place dans la lecture. */
export function parties(l: Livre): Partie[] {
  const r: Partie[] = [];
  l.idees.forEach((i, rang) => {
    if (i.partie || !r.length) r.push({ nom: i.partie ?? '', idees: [] });
    r.at(-1)?.idees.push({ i, rang });
  });
  return r;
}

/** 180 mots par minute, plus 12 secondes par schéma. */
export function minutes(l: Livre): number {
  const mots = [l.these, ...l.idees.flatMap((i) => [i.t, i.x]), l.limites, l.action].join(' ').split(/\s+/).length;
  return Math.ceil(mots / 180 + l.idees.length / 5);
}

/** Sans accents ni majuscules, apostrophes droites. */
export const simplifier = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'");

/** Tous les mots cherchés doivent se trouver dans le titre, l’auteur ou les titres des idées. */
export function chercher(livres: readonly Livre[], texte: string, sujet: string): Livre[] {
  const mots = simplifier(texte).split(/\s+/).filter(Boolean);
  return livres.filter((l) => {
    if (sujet && l.theme !== sujet) return false;
    const foin = simplifier([l.titre, l.court ?? '', l.auteur, ...l.idees.map((i) => i.t)].join(' '));
    return mots.every((m) => foin.includes(m));
  });
}

/** Livres ni lus ni commencés : ceux du même sujet d’abord, puis l’ordre du catalogue. */
export function aLire(livres: readonly Livre[], e: { lus: Record<string, number>; pos: Record<string, number> }, sujet?: string): Livre[] {
  const l = livres.filter((x) => !e.lus[x.id] && !e.pos[x.id]);
  return [...l.filter((x) => x.theme === sujet), ...l.filter((x) => x.theme !== sujet)];
}

/** Copie mélangée (Fisher-Yates). `hasard` : nombre de 0 à 1 exclu. */
export function melanger<T>(l: readonly T[], hasard: () => number): T[] {
  const r = [...l];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [r[i], r[j]] = [r[j] as T, r[i] as T];
  }
  return r;
}

const pgcd = (a: number, b: number): number => (b ? pgcd(b, a % b) : a);

/** Une idée par jour, toujours la même pour un jour donné. Grand pas, premier avec le total : toutes passent, sans deux idées du même livre de suite. */
export function ideeDuJour(livres: readonly Livre[], date: Date): { livre: Livre; rang: number } {
  const toutes = livres.flatMap((livre) => livre.idees.map((_, rang) => ({ livre, rang })));
  const jour = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  let saut = Math.ceil(toutes.length * 0.38);
  while (pgcd(saut, toutes.length) > 1) saut++;
  const choix = toutes[(jour * saut) % toutes.length];
  if (!choix) throw new Error('Aucun livre');
  return choix;
}
