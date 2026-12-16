// Un livre incomplet ou mal écrit ne se publie pas (règles : AGENTS.md).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LIVRES } from '../../src/donnees/livres.ts';

const mots = (s: string) => s.split(/\s+/).length;

it('identifiants uniques', () => {
  expect(new Set(LIVRES.map((l) => l.id)).size).toBe(LIVRES.length);
});

it('nombre d’idées noté et justifié dans docs/CONTENU.md', () => {
  const lignes = [...readFileSync('docs/CONTENU.md', 'utf8').matchAll(/^\| `([a-z0-9-]+)` \| (\d+) \| \S/gm)];
  expect(Object.fromEntries(lignes.map((m) => [m[1], Number(m[2])]))).toEqual(Object.fromEntries(LIVRES.map((l) => [l.id, l.idees.length])));
});

it('les idées de la 0.1.0 gardent leur numéro', () => {
  const titre = (id: string, k: number) => LIVRES.find((l) => l.id === id)?.idees.find((i) => i.k === k)?.t;
  expect(titre('equipe', 4)).toBe('Un seul tableau de score');
  expect(titre('sept', 2)).toBe('Protégez l’important qui n’est pas urgent');
  expect(titre('systemes', 3)).toBe('Perdre fait plus mal que gagner ne fait plaisir');
  expect(titre('gtd', 4)).toBe('Relisez tout une fois par semaine');
});

describe.each(LIVRES.map((l) => [l.id, l] as const))('%s', (_, l) => {
  it('est complet', () => {
    expect(l.id).toMatch(/^[a-z0-9-]+$/);
    expect(l.idees.length).toBeGreaterThan(0);
    expect(l.quiz).toHaveLength(Math.max(2, Math.ceil(l.idees.length / 5)));
    expect(mots(l.limites)).toBeGreaterThan(20);
    expect(l.action.length).toBeGreaterThan(20);
  });
  it('a des idées numérotées, distinctes, en parties au-delà de 12', () => {
    for (const c of ['k', 't', 'q'] as const) expect(new Set(l.idees.map((i) => i[c])).size, c).toBe(l.idees.length);
    const noms = l.idees.flatMap((i) => i.partie ?? []);
    expect(new Set(noms).size).toBe(noms.length);
    if (l.idees.length > 12) expect(noms.length).toBeGreaterThan(1);
    if (noms.length) expect(l.idees[0]?.partie).toBeDefined();
  });
  it('a des idées courtes, chacune avec sa question', () => {
    for (const i of l.idees) {
      expect(mots(i.x), i.t).toBeLessThanOrEqual(60);
      expect(i.t, i.t).not.toMatch(/[.?]$/);
      expect(i.q, i.t).toMatch(/ \?$/);
    }
  });
  it('a des questions avec une seule bonne réponse possible', () => {
    for (const q of l.quiz) {
      expect(q.r.length).toBeGreaterThanOrEqual(3);
      expect(new Set(q.r).size).toBe(q.r.length);
      expect(q.r[q.ok], q.q).toBeDefined();
    }
  });
  it('respecte la typographie', () => {
    const textes = JSON.stringify(l);
    expect(textes).not.toMatch(/—|–|\w'\w|\.\.\./);
    expect(textes).not.toMatch(/[a-zà-ÿ][;!?»]/i);
  });
});
