import { describe, expect, it } from 'vitest';
import { aLire, chercher, dernierPas, etapeDe, ideeDuJour, minutes, parties, surligner, trouver as trouverLivres } from '../../src/domaine/lecture.ts';
import { FAMILLES, SUJETS } from '../../src/domaine/types.ts';
import { EXEMPLES } from '../../src/donnees/exemples.ts';
import { aRevoir, dansJours, delai, ETAT_INITIAL, exporterEtat, finir, importerEtat, juger, lireEtat, pasEnRevision, prochaine, quand, trouver } from '../../src/domaine/sauvegarde.ts';
import { livre, LIVRES } from '../../src/donnees/livres.ts';

const SOIR = new Date(2026, 11, 16, 22, 30).getTime();
const deep = livre('deep');
const systemes = livre('systemes');
if (!deep || !systemes) throw new Error('livre absent');

describe('révision', () => {
  it('un livre lu le soir revient le lendemain matin', () => {
    const e = finir({ ...ETAT_INITIAL, pos: { deep: 8, gtd: 2 } }, deep, SOIR);
    expect(e.pos).toEqual({ gtd: 2 });
    expect(aRevoir(e, SOIR)).toEqual([]);
    expect(aRevoir(e, new Date(2026, 11, 17, 0, 0).getTime())).toHaveLength(5);
  });
  it('un livre long s’étale : cinq idées par jour, dans l’ordre de lecture', () => {
    const e = finir(ETAT_INITIAL, systemes, SOIR);
    const jours = systemes.idees.map((i) => e.cartes[`systemes:${i.k}`]?.du);
    expect(jours).toEqual(systemes.idees.map((_, n) => dansJours(1 + Math.floor(n / 5), SOIR)));
  });
  it('un livre lu avant l’ajout d’idées garde ses cartes ; le relire ajoute les nouvelles', () => {
    const cartes = Object.fromEntries([0, 1, 2, 4].map((k) => [`deep:${k}`, { n: 2, du: 5 }]));
    const avant = { ...ETAT_INITIAL, lus: { deep: 1 }, cartes };
    expect(pasEnRevision(avant, deep)).toHaveLength(deep.idees.length - 4);
    const e = finir(avant, deep, SOIR);
    expect(e.lus).toEqual({ deep: 1 });
    expect(e.cartes).toMatchObject(cartes);
    expect(Object.keys(e.cartes)).toHaveLength(deep.idees.length);
    expect(trouver('deep:4', LIVRES)).toMatchObject({ rang: deep.idees.length - 1, idee: { k: 4 } });
    expect(trouver('deep:99', LIVRES)).toBeNull();
  });
  it('une relecture ne remet rien à zéro', () => {
    const e = finir(ETAT_INITIAL, deep, SOIR);
    const avance = { ...e, cartes: { ...e.cartes, 'deep:0': { n: 3, du: SOIR + 1e9 } } };
    expect(finir(avance, deep, SOIR + 1000)).toBe(avance);
    const relu = finir(avance, deep, SOIR + 5e8);
    expect(relu).toEqual({ ...avance, lectures: [['deep', SOIR], ['deep', SOIR + 5e8]] });
  });
  it('1, 3, 7, 21, 60 jours, puis reste à 60 ; un oubli revient à 1', () => {
    let c = { n: 0, du: SOIR };
    const jours = [3, 7, 21, 60, 60].map((j) => {
      c = juger(c, true, SOIR);
      return c.du === dansJours(j, SOIR);
    });
    expect(jours).toEqual([true, true, true, true, true]);
    expect(juger(c, false, SOIR)).toEqual({ n: 0, du: dansJours(1, SOIR) });
  });
  it('la plus ancienne carte d’abord, et la prochaine date', () => {
    const e = { ...ETAT_INITIAL, cartes: { 'deep:0': { n: 0, du: 20 }, 'deep:1': { n: 0, du: 10 }, 'deep:2': { n: 0, du: 99 } } };
    expect(aRevoir(e, 50)).toEqual(['deep:1', 'deep:0']);
    expect(prochaine(e)).toBe(10);
    expect(prochaine(ETAT_INITIAL)).toBeNull();
    expect(prochaine(e, 'gtd')).toBeNull();
  });
  it('annonce le délai appliqué, et la date en clair', () => {
    for (const n of [0, 1, 2, 3, 4]) for (const su of [true, false]) expect(juger({ n, du: 0 }, su, SOIR).du).toBe(dansJours(delai({ n, du: 0 }, su), SOIR));
    expect(quand(dansJours(1, SOIR), SOIR)).toBe('demain');
    expect(quand(dansJours(2, SOIR), SOIR)).toBe('vendredi 18 décembre');
  });
});

describe('sauvegarde', () => {
  it('export puis import rend le même état', () => {
    const e = { ...finir(ETAT_INITIAL, deep, SOIR), pos: { gtd: 3 }, garde: ['deep:2'], actions: [{ id: 'deep', fait: true }], revues: { '2026-12-16': [5, 3] as [number, number] } };
    expect(importerEtat(exporterEtat(e, '2026-12-16'), LIVRES)).toEqual(e);
  });
  it('idées fusionnées : signets et cartes suivent, la carte la moins avancée est gardée', () => {
    const e = lireEtat(
      { lus: { systemes: 5 }, pos: { gtd: 12 }, garde: ['systemes:17', 'systemes:3'], cartes: { 'systemes:3': { n: 3, du: 90 }, 'systemes:17': { n: 1, du: 50 }, 'systemes:19': { n: 1, du: 40 }, 'systemes:0': { n: 2, du: 7 } } },
      LIVRES,
    );
    expect(e.garde).toEqual(['systemes:3']);
    expect(e.cartes).toEqual({ 'systemes:3': { n: 1, du: 40 }, 'systemes:0': { n: 2, du: 7 } });
    expect(e.lectures).toEqual([['systemes', 5]]);
    expect(e.pos).toEqual({ gtd: livre('gtd')?.idees.length });
  });
  it('refuse un autre fichier', () => {
    for (const t of ['', '[]', 'null', '{"appli":"boussole","etat":{}}', '{"appli":"quintet"}']) expect(importerEtat(t, LIVRES)).toBeNull();
  });
  it('écarte ce qui est abîmé ou inconnu', () => {
    const e = lireEtat(
      { lus: { deep: 'hier', inconnu: 5 }, pos: { gtd: 100, deep: 2.5 }, garde: ['deep:99', 'deep:1', 'deep:1', 4], cartes: { 'deep:0': { n: 9, du: 1 }, 'deep:1': null, '__proto__': {} }, actions: [{ id: 'deep' }, { id: 'deep', fait: true }, null], lectures: [['deep', 'x'], ['inconnu', 5], 3], revues: { hier: [1, 1], '2026-12-16': [2, 3], '2026-99-99': [1, 1] } },
      LIVRES,
    );
    expect(e).toEqual({ lus: {}, pos: {}, garde: ['deep:1'], cartes: {}, actions: [{ id: 'deep', fait: false }], lectures: [], revues: {} });
    expect(lireEtat('n’importe quoi', LIVRES)).toEqual(ETAT_INITIAL);
  });
});

describe('lecture', () => {
  it('les pas suivent le nombre d’idées et de questions', () => {
    for (const l of LIVRES)
      expect(Array.from({ length: dernierPas(l) + 1 }, (_, i) => etapeDe(l, i).genre)).toEqual(['phrase', ...l.idees.map(() => 'idee'), 'limites', ...l.quiz.map(() => 'question'), 'action']);
  });
  it('parties : toutes les idées, dans l’ordre', () => {
    for (const l of LIVRES) expect(parties(l).flatMap((p) => p.idees.map((x) => x.rang))).toEqual(l.idees.map((_, i) => i));
    expect(parties(systemes)).toHaveLength(4);
  });
  it('recherche sans accents, dans le désordre, avec le sujet', () => {
    expect(chercher(LIVRES, 'kahneman', '').map((l) => l.id)).toEqual(['systemes']);
    expect(chercher(LIVRES, 'reussir organiser', '').map((l) => l.id)).toEqual(['gtd']);
    expect(chercher(LIVRES, "l'urgent zzz", '')).toEqual([]);
    expect(chercher(LIVRES, '', 'manag')).toHaveLength(5);
  });
  it('recherche : début des mots, pluriels, textes des idées, autres sujets', () => {
    expect(chercher(LIVRES, 'IA', '').every((l) => l.theme === 'ia')).toBe(true);
    expect(chercher(LIVRES, 'habitude', '')).toEqual(chercher(LIVRES, 'habitudes', ''));
    expect(chercher(LIVRES, 'mémoire', '').length).toBeGreaterThan(0);
    const r = trouverLivres(LIVRES, 'motivation', 'manag');
    expect(r.dans.map((x) => x.l.id)).toEqual(['drive']);
    expect(r.dans[0]?.idee?.t).toBe('Trois versions de la motivation');
    expect(r.ailleurs.every((x) => x.l.theme !== 'manag')).toBe(true);
    expect(r.ailleurs.length).toBeGreaterThan(0);
    expect(trouverLivres(LIVRES, '', 'manag').ailleurs).toEqual([]);
  });
  it('les exemples trouvent tous un livre', () => {
    for (const m of EXEMPLES) expect(chercher(LIVRES, m, ''), m).not.toHaveLength(0);
  });
  it('surligner : mots entiers, sans accents', () => {
    expect(surligner('La motivation vient', 'MOTIV')).toEqual([{ t: 'La ', m: false }, { t: 'motivation', m: true }, { t: ' vient', m: false }]);
    expect(surligner('Les émotions', 'emotion')).toEqual([{ t: 'Les ', m: false }, { t: 'émotions', m: true }]);
    expect(surligner('essentialisme', 'ia')).toEqual([{ t: 'essentialisme', m: false }]);
  });
  it('familles : chaque sujet dans une seule', () => {
    expect(FAMILLES.flatMap(([, k]) => k).sort()).toEqual(Object.keys(SUJETS).sort());
  });
  it('idée du jour : stable dans la journée, toutes passent', () => {
    const j = (n: number) => ideeDuJour(LIVRES, new Date(2026, 0, 1 + n, 9));
    expect(ideeDuJour(LIVRES, new Date(2026, 0, 1, 23, 59))).toEqual(j(0));
    const total = LIVRES.reduce((n, l) => n + l.idees.length, 0);
    expect(new Set(Array.from({ length: total }, (_, n) => `${j(n).livre.id}:${j(n).rang}`)).size).toBe(total);
    for (let n = 0; n < total; n++) expect(j(n).livre.id).not.toBe(j(n + 1).livre.id);
  });
  it('livre suivant : même sujet d’abord, ni lu ni commencé', () => {
    const l = aLire(LIVRES, { lus: { equipe: 1 }, pos: { habitudes: 2 } }, 'manag');
    expect(l[0]?.id).toBe('candor');
    expect(l.map((x) => x.id)).not.toContain('habitudes');
    expect(l).toHaveLength(LIVRES.length - 2);
  });
  it('durée : moins d’une demi-minute par idée, plus l’entrée et la fin', () => {
    for (const l of LIVRES) expect(minutes(l), l.id).toBeLessThanOrEqual(2 + l.idees.length / 2);
  });
});
