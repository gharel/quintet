import { describe, expect, it } from 'vitest';
import { badges, gains, historique, livresParJour, niveau, NIVEAUX, obtenu, points, serie } from '../../src/domaine/jeu.ts';
import { melanger } from '../../src/domaine/lecture.ts';
import { ETAT_INITIAL, finir, jourDe, reviser, type Etat } from '../../src/domaine/sauvegarde.ts';
import { LIVRES } from '../../src/donnees/livres.ts';

const le = (jour: number, heure = 12) => new Date(2026, 11, jour, heure).getTime();
const [a, b] = LIVRES;
if (!a || !b) throw new Error('livres absents');
const actif = (...jours: number[]): Etat => ({ ...ETAT_INITIAL, revues: Object.fromEntries(jours.map((j) => [jourDe(le(j)), [1, 1]])) });

describe('série', () => {
  it('un jour manqué ne la casse pas, deux oui', () => {
    expect(serie(actif(10, 11, 13), le(13))).toEqual({ actuelle: 3, record: 3 });
    expect(serie(actif(8, 9, 10, 13), le(13))).toEqual({ actuelle: 1, record: 3 });
  });
  it('tient encore le lendemain et le surlendemain, puis s’arrête', () => {
    expect([13, 14, 15, 16].map((j) => serie(actif(12, 13), le(j)).actuelle)).toEqual([2, 2, 2, 0]);
    expect(serie(ETAT_INITIAL, le(13))).toEqual({ actuelle: 0, record: 0 });
  });
  it('passe le changement d’heure et l’année', () => {
    const e: Etat = { ...ETAT_INITIAL, revues: { '2026-10-24': [1, 1], '2026-10-25': [1, 0], '2026-10-26': [1, 1], '2026-12-31': [1, 1], '2027-01-01': [1, 1] } };
    expect(serie(e, new Date(2027, 0, 1, 9).getTime())).toEqual({ actuelle: 2, record: 3 });
  });
});

describe('lectures', () => {
  const e = finir(finir(finir(finir(ETAT_INITIAL, a, le(10, 0)), b, le(10, 23)), a, le(12)), a, le(12, 18));
  it('livres par jour, aujourd’hui en dernier, une relecture par jour', () => {
    expect(livresParJour(e, 4, le(12)).map((j) => [j.jour, j.livres])).toEqual([['2026-12-09', 0], ['2026-12-10', 2], ['2026-12-11', 0], ['2026-12-12', 1]]);
  });
  it('historique et points', () => {
    expect(historique(e).map((j) => j.lectures)).toEqual([[{ id: a.id, relecture: true }], [{ id: a.id, relecture: false }, { id: b.id, relecture: false }]]);
    expect(points(e)).toBe(50);
    const k = `${a.id}:${a.idees[0]?.k ?? 0}`;
    const r = reviser(reviser(e, k, true, le(12)), k, false, le(12));
    expect(r.revues).toEqual({ '2026-12-12': [2, 1] });
    expect(points(r)).toBe(53);
    expect(reviser(e, 'inconnu:0', true, le(12))).toBe(e);
  });
});

describe('niveaux et badges', () => {
  it('niveaux atteints aux seuils', () => {
    for (const [i, [nom, seuil]] of NIVEAUX.entries()) {
      const e: Etat = { ...ETAT_INITIAL, revues: seuil ? { '2026-12-01': [seuil / 2, seuil / 2] } : {} };
      expect(niveau(e)).toMatchObject({ rang: i + 1, nom, points: seuil, part: i === NIVEAUX.length - 1 ? 1 : 0 });
    }
  });
  it('annonce un premier livre, rien pour une révision ordinaire', () => {
    const e = finir(ETAT_INITIAL, a, le(10));
    expect(gains(ETAT_INITIAL, e, LIVRES, le(10))).toEqual(['+20 points', 'Badge : Premier livre']);
    expect(gains(e, reviser(e, `${a.id}:${a.idees[0]?.k ?? 0}`, true, le(11)), LIVRES, le(11))).toEqual([]);
  });
  it('tous les badges peuvent être obtenus', () => {
    const tout = LIVRES.reduce((e, l) => finir(e, l, le(10)), ETAT_INITIAL);
    const e: Etat = {
      ...tout,
      cartes: Object.fromEntries(Object.entries(tout.cartes).map(([k, c]) => [k, { ...c, n: 3 }])),
      actions: [{ id: a.id, fait: true }],
      revues: Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((j) => [jourDe(le(j)), [20, 10]])),
    };
    expect(badges(e, LIVRES, le(10)).filter((x) => !obtenu(x))).toEqual([]);
    expect(badges(ETAT_INITIAL, LIVRES, le(10)).filter(obtenu)).toEqual([]);
  });
});

it('mélange : mêmes éléments, chaque place possible', () => {
  const places = new Set<number>();
  for (let n = 0; n < 200; n++) {
    const m = melanger([0, 1, 2, 3], Math.random);
    expect([...m].sort()).toEqual([0, 1, 2, 3]);
    places.add(m.indexOf(0));
  }
  expect(places.size).toBe(4);
});
