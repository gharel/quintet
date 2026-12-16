// Un livre incomplet ou mal écrit ne se publie pas (règles : AGENTS.md).
import { describe, expect, it } from 'vitest';
import { LIVRES } from '../../src/donnees/livres.ts';

const mots = (s: string) => s.split(/\s+/).length;

it('identifiants uniques', () => {
  expect(new Set(LIVRES.map((l) => l.id)).size).toBe(LIVRES.length);
});

describe.each(LIVRES.map((l) => [l.id, l] as const))('%s', (_, l) => {
  it('est complet', () => {
    expect(l.id).toMatch(/^[a-z0-9-]+$/);
    expect(l.idees).toHaveLength(5);
    expect(l.quiz).toHaveLength(2);
    expect(mots(l.limites)).toBeGreaterThan(20);
    expect(l.action.length).toBeGreaterThan(20);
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
