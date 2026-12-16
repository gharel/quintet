// Parcours d’un résumé : la phrase, 5 idées, les limites, 2 questions, l’action.
import type { Livre } from './types.ts';

export const DERNIER_PAS = 9;
const NB_IDEES = 5;

export type Etape = { genre: 'phrase' | 'limites' | 'action' } | { genre: 'idee' | 'question'; rang: number };

export function etapeDe(pas: number): Etape {
  if (pas <= 0) return { genre: 'phrase' };
  if (pas <= NB_IDEES) return { genre: 'idee', rang: pas - 1 };
  if (pas === NB_IDEES + 1) return { genre: 'limites' };
  if (pas < DERNIER_PAS) return { genre: 'question', rang: pas - NB_IDEES - 2 };
  return { genre: 'action' };
}

export const nomCourt = (l: Livre): string => l.court ?? l.titre;

/** 180 mots par minute, plus une minute pour regarder les schémas. */
export function minutes(l: Livre): number {
  const mots = [l.these, ...l.idees.flatMap((i) => [i.t, i.x]), l.limites, l.action].join(' ').split(/\s+/).length;
  return Math.ceil(mots / 180) + 1;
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

/** Une idée par jour, toujours la même pour un jour donné ; le pas de 7 évite deux idées du même livre de suite. */
export function ideeDuJour(livres: readonly Livre[], date: Date): { livre: Livre; rang: number } {
  const toutes = livres.flatMap((livre) => livre.idees.map((_, rang) => ({ livre, rang })));
  const jour = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  const choix = toutes[(jour * 7) % toutes.length];
  if (!choix) throw new Error('Aucun livre');
  return choix;
}
