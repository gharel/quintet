import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';
import { dernierPas } from '../../src/domaine/lecture';
import { LIVRES } from '../../src/donnees/livres';

/** Échoue sur toute erreur JavaScript ou console pendant le test. */
export const test = base.extend<{ erreurs: string[] }>({
  erreurs: [
    async ({ page }, use) => {
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !m.text().includes('ERR_INTERNET_DISCONNECTED')) erreurs.push(m.text());
      });
      await use(erreurs);
      expect(erreurs, 'erreurs dans la console').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Données remplies : les écrans vides cachent les débordements. */
export const REMPLI = {
  lus: { habitudes: 1, candor: 1 },
  pos: { deep: 3 },
  garde: ['habitudes:2', 'candor:0', 'deep:2'],
  actions: [
    { id: 'habitudes', fait: true },
    { id: 'candor', fait: false },
  ],
  lectures: Array.from({ length: 9 }, (_, i) => [i % 2 ? 'habitudes' : 'candor', Date.now() - ((i * i) % 13) * 864e5]),
  revues: { [new Date().toLocaleDateString('en-CA')]: [12, 9] },
  cartes: { 'habitudes:0': { n: 0, du: 1 }, 'habitudes:1': { n: 0, du: 2 }, 'candor:0': { n: 0, du: 3 } },
};
export const ECRANS = ['#aujourdhui', '#livres', '#reviser', '#carnet', '#progres', '#reglages', ...LIVRES.flatMap((l) => [`#livre/${l.id}`, ...Array.from({ length: dernierPas(l) + 1 }, (_, i) => `#lire/${l.id}/${i}`)])];
export const TAILLES = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 },
];

/** Ouvre une ancre. `etat` : données déjà gardées, posées une seule fois (un rechargement garde la suite). */
export async function ouvrir(page: Page, ancre = '', etat?: object): Promise<void> {
  if (etat)
    await page.addInitScript((e) => {
      if (!localStorage.getItem('quintet:etat')) localStorage.setItem('quintet:etat', JSON.stringify(e));
    }, etat);
  await page.goto(`./${ancre}`);
  await expect(page.locator('#lancement')).toHaveCount(0);
  await expect(page.locator('main h1')).toHaveCount(1);
}
export async function aller(page: Page, ancre: string): Promise<void> {
  await page.evaluate((a) => {
    location.hash = a;
  }, ancre);
  await page.waitForTimeout(50);
  await expect(page.locator('main h1')).toHaveCount(1);
}

export async function violationsAxe(page: Page): Promise<string[]> {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
  return r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Page qui défile en largeur, élément coupé, texte de schéma qui sort du dessin ou en recouvre un autre. */
export const defauts = (page: Page, largeur: number): Promise<string[]> =>
  page.evaluate((l) => {
    const r = document.documentElement.scrollWidth > l ? ['la page défile'] : [];
    for (const e of document.querySelectorAll('main *')) {
      const b = e.getBoundingClientRect();
      // La ligne des sujets défile en largeur : ce qui en sort est voulu.
      if (b.width && b.right > l + 1 && !e.closest('.rangee')) r.push(`dépasse : ${e.tagName} ${e.getAttribute('class') ?? ''}`);
    }
    for (const e of document.querySelectorAll('.couv,.versus>div,.flux>div,.etapes li')) if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) r.push(`coupé : ${e.textContent}`);
    for (const s of document.querySelectorAll('.sch')) {
      const v = s.getBoundingClientRect();
      const t = [...s.querySelectorAll('text')].map((x) => ({ n: x.textContent, b: x.getBoundingClientRect() }));
      t.forEach(({ n, b }, i) => {
        if (b.left < v.left - 1 || b.right > v.right + 1 || b.top < v.top - 3 || b.bottom > v.bottom + 3) r.push(`hors du schéma : ${n}`);
        for (const o of t.slice(i + 1)) if (b.left < o.b.right && o.b.left < b.right && b.top < o.b.bottom - 2 && o.b.top < b.bottom - 2) r.push(`superposés : ${n} / ${o.n}`);
      });
    }
    return r.slice(0, 6);
  }, largeur);
