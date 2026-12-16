// iPhone (WebKit), à la largeur d’un 12 mini et au zoom d’affichage (320 px).
import { aller, defauts, ECRANS, expect, ouvrir, REMPLI, test } from './outils';

test('iPhone : aucun défaut d’affichage', async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page, '', REMPLI);
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 640 });
    for (const e of ECRANS) {
      await aller(page, e);
      expect(await defauts(page, width), `${e} à ${width} px`).toEqual([]);
    }
  }
});

test('iPhone : lecture au doigt', async ({ page }) => {
  await ouvrir(page, '#livre/deep');
  await page.getByRole('link', { name: 'Lire le résumé' }).tap();
  await page.getByRole('button', { name: 'Voir les 5 idées' }).tap();
  await page.getByRole('button', { name: 'Garder cette idée' }).tap();
  await expect(page.getByRole('button', { name: 'Garder cette idée' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Suivant' }).tap();
  await expect(page.getByText('Idée 2 sur 5')).toBeVisible();
});
