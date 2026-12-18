// Parcours d’un résumé : la phrase, les idées (autant que le livre en a), les limites, les questions, l’action.
import { SUJETS, type Idee, type Livre } from './types.ts';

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

const LETTRE = /[a-z0-9œæ]/;
/** Forme simple d’un mot : pluriel en s ou x retiré. */
const racine = (m: string): string => (m.length > 3 ? m.replace(/[sx]$/, '') : m);
/** Mots d’un texte, simplifiés. */
const motsDe = (s: string): string[] => simplifier(s).split(/[^a-z0-9œæ]+/).filter(Boolean).map(racine);
/** Un mot cherché se trouve au début d’un mot du texte, jamais au milieu (« ia » ne trouve pas « essentialisme »). */
const contient = (texte: readonly string[], m: string): boolean => texte.some((w) => w.startsWith(m));

export interface Trouve {
  l: Livre;
  /** L’idée qui répond le mieux, quand la recherche porte sur des mots. */
  idee?: Idee;
}

/**
 * Tous les mots cherchés doivent se trouver dans le livre : titre, auteur, sujet, thèse, titres et textes des idées.
 * Classement : titre et auteur d’abord, puis titre d’une idée, puis texte. `ailleurs` : les livres des autres sujets.
 */
export function trouver(livres: readonly Livre[], texte: string, sujet: string): { dans: Trouve[]; ailleurs: Trouve[] } {
  const cherches = motsDe(texte);
  const notes = livres.flatMap((l): { l: Livre; note: number; idee?: Idee }[] => {
    if (!cherches.length) return [{ l, note: 0 }];
    const tete = motsDe([l.titre, l.court ?? '', l.auteur, SUJETS[l.theme]].join(' '));
    const idees = l.idees.map((i) => ({ i, t: motsDe(i.t), x: motsDe(i.x) }));
    const these = motsDe(l.these);
    let note = 0;
    for (const m of cherches) {
      const n = contient(tete, m) ? 3 : idees.some((d) => contient(d.t, m)) ? 2 : idees.some((d) => contient(d.x, m)) || contient(these, m) ? 1 : 0;
      if (!n) return [];
      note += n;
    }
    let idee: Idee | undefined;
    let meilleur = 0;
    for (const d of idees) {
      const v = cherches.reduce((a, m) => a + (contient(d.t, m) ? 2 : contient(d.x, m) ? 1 : 0), 0);
      if (v > meilleur) [idee, meilleur] = [d.i, v];
    }
    return [idee ? { l, note, idee } : { l, note }];
  });
  const tries = notes.sort((a, b) => b.note - a.note).map(({ l, idee }) => (idee ? { l, idee } : { l }));
  return { dans: tries.filter((x) => !sujet || x.l.theme === sujet), ailleurs: sujet && cherches.length ? tries.filter((x) => x.l.theme !== sujet) : [] };
}

export const chercher = (livres: readonly Livre[], texte: string, sujet: string): Livre[] => trouver(livres, texte, sujet).dans.map((x) => x.l);

/** Découpe un texte pour surligner les mots qui commencent par un mot cherché. */
export function surligner(texte: string, recherche: string): { t: string; m: boolean }[] {
  const cherches = motsDe(recherche);
  const simple = texte.split('').map((c) => simplifier(c)[0] ?? c).join('');
  const marque: boolean[] = Array.from({ length: texte.length }, () => false);
  for (let i = 0; i < simple.length; i++) {
    if (!LETTRE.test(simple[i] ?? '') || (i > 0 && LETTRE.test(simple[i - 1] ?? ''))) continue;
    if (!cherches.some((m) => simple.startsWith(m, i))) continue;
    for (let j = i; j < simple.length && LETTRE.test(simple[j] ?? ''); j++) marque[j] = true;
  }
  const r: { t: string; m: boolean }[] = [];
  texte.split('').forEach((c, i) => {
    const m = marque[i] ?? false;
    const der = r[r.length - 1];
    if (der && der.m === m) der.t += c;
    else r.push({ t: c, m });
  });
  return r;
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
