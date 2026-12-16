/* node maquette/verifier.mjs : erreurs, débordements, textes de schéma coupés, axe-core, parcours, captures. Emprunte les modules de ../fonte. */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
const r = createRequire(new URL('../../fonte/package.json', import.meta.url));
const { chromium } = r('@playwright/test'), Axe = r('@axe-core/playwright').default;
const u = new URL('index.html', import.meta.url).href, cap = fileURLToPath(new URL('captures/', import.meta.url));
mkdirSync(cap, { recursive: true });
const b = await chromium.launch({ args: ['--mute-audio'] });
let ko = 0;
const dit = (...a) => { ko++; console.log(...a); };
const ids = ['habitudes', 'sept', 'gtd', 'deep', 'equipe', 'candor', 'systemes', 'cnv'];
const ecrans = ['aujourdhui', 'livres', 'reviser', 'carnet', ...ids.map(i => 'livre/' + i), ...ids.flatMap(i => Array.from({ length: 10 }, (_, n) => `lire/${i}/${n}`))];
for (const w of [320, 390, 820, 1440]) for (const t of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: w, height: w === 320 ? 693 : w < 500 ? 844 : 900 }, colorScheme: t, hasTouch: w < 900, isMobile: w < 500, reducedMotion: 'reduce' });
  const p = await c.newPage();
  p.on('pageerror', e => dit('ERREUR', e.message));
  for (const e of ecrans) {
    await p.goto(u + '#' + e);
    await p.waitForTimeout(40);
    const d = await p.evaluate(w => {
      const l = [];
      /* w et non innerWidth : sur mobile, innerWidth s’élargit avec la page */
      if (document.documentElement.scrollWidth > w) l.push('page ' + (document.documentElement.scrollWidth - w));
      for (const s of document.querySelectorAll('.sch')) {
        const v = s.getBoundingClientRect(), T = [...s.querySelectorAll('text')].map(x => [x.textContent, x.getBoundingClientRect()]);
        for (const [n, q] of T) if (q.left < v.left - 1 || q.right > v.right + 1 || q.top < v.top - 3 || q.bottom > v.bottom + 3) l.push('texte hors schéma : ' + n);
        T.forEach(([n, q], i) => T.slice(i + 1).forEach(([m, o]) => { if (q.left < o.right && o.left < q.right && q.top < o.bottom - 2 && o.top < q.bottom - 2) l.push(`textes superposés : ${n} / ${m}`); }));
      }
      for (const x of document.querySelectorAll('.couv,.versus>div,.flux>div,.etapes li')) if (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 1) l.push('coupé : ' + x.textContent.slice(0, 40));
      return l;
    }, w);
    for (const x of d) dit('RENDU', w, e, x);
    if (w === 390 || w === 1440) {
      const a = await new Axe({ page: p }).analyze();
      for (const v of a.violations) dit('AXE', w, t, e, v.id, v.nodes.length, String(v.nodes[0].target), v.nodes[0].any[0]?.message ?? '');
    }
    if (w !== 820) await p.screenshot({ path: `${cap}${e.replaceAll('/', '-')}-${w}-${t}.png`, fullPage: !e.startsWith('lire') });
  }
  await c.close();
}
/* Parcours complet, appli vide */
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
p.on('pageerror', e => dit('ERREUR', e.message));
const veut = async (n, f) => { if (!await f()) dit('PARCOURS', n); };
await p.goto(u + '#carnet');
await p.getByRole('button', { name: 'Voir l’appli vide' }).click();
await veut('vide : rien à reprendre', async () => !await p.getByText('Reprendre la lecture').count());
await p.goto(u + '#livres');
await p.getByLabel('Chercher un titre').fill('kahneman');
await veut('recherche', async () => await p.locator('#grille .livre').count() === 1);
await p.locator('#grille .livre').click();
await p.getByRole('link', { name: 'Lire le résumé' }).click();
await p.getByRole('button', { name: 'Voir les 5 idées' }).click();
await p.getByRole('button', { name: 'Garder cette idée' }).click();
for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowRight');
await p.locator('[data-rep="1"]').click();
await veut('bonne réponse', async () => (await p.locator('#expl').textContent()).startsWith('Oui'));
await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
await p.getByRole('button', { name: 'Ajouter à mon carnet' }).click();
await p.getByRole('button', { name: 'Terminer' }).click();
await p.goto(u + '#carnet');
await veut('carnet', async () => await p.locator('.faire li').count() === 1 && await p.locator('.idee').count() === 1);
await p.goto(u + '#reviser');
await veut('révision dès demain', async () => await p.getByText('Rien à revoir aujourd’hui').count() === 1);
await p.goto(u + '#carnet');
await p.getByRole('button', { name: 'Remettre les données d’essai' }).click();
await p.goto(u + '#reviser');
for (let i = 0; i < 4; i++) { await p.getByRole('button', { name: 'Voir la réponse' }).click(); await p.getByRole('button', { name: 'Je savais' }).click(); }
await veut('révision finie', async () => await p.getByText('Rien à revoir').count() === 1);
await b.close();
console.log(ko ? `${ko} problème(s)` : `Tout est bon : ${ecrans.length} écrans, 4 largeurs, 2 thèmes, parcours complet`);
process.exit(ko ? 1 : 0);
