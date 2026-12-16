// Chaque écran, de 320 à 1440 px, en clair et en sombre : débordements, schémas, accessibilité.
import { aller, defauts, ECRANS, expect, ouvrir, REMPLI, TAILLES, test, violationsAxe } from './outils';

for (const t of TAILLES)
  test(`aucun défaut d’affichage à ${t.width} px`, async ({ page }) => {
    test.setTimeout(200_000);
    await page.setViewportSize(t);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ouvrir(page, '', REMPLI);
    for (const e of ECRANS) {
      await aller(page, e);
      expect(await defauts(page, t.width), e).toEqual([]);
    }
  });

for (const colorScheme of ['light', 'dark'] as const)
  for (const width of [390, 1440])
    test(`accessibilité (${colorScheme}, ${width} px)`, async ({ page }) => {
      test.setTimeout(400_000);
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      await ouvrir(page, '', REMPLI);
      for (const e of ECRANS) {
        await aller(page, e);
        expect(await violationsAxe(page), e).toEqual([]);
      }
      await aller(page, '#reviser');
      await page.getByRole('button', { name: 'Voir la réponse' }).click();
      expect(await violationsAxe(page), 'réponse').toEqual([]);
      await aller(page, '#lire/cnv/11');
      await page.getByRole('button', { name: 'Tu es distrait' }).click();
      expect(await violationsAxe(page), 'quiz répondu').toEqual([]);
    });
