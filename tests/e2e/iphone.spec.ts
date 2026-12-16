// iPhone (WebKit), à la largeur d’un 12 mini et au zoom d’affichage (320 px).
import { aller, defauts, ECRANS, expect, ouvrir, REMPLI, test } from './outils';

test('iPhone : aucun défaut d’affichage', async ({ page }) => {
  test.setTimeout(300_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ouvrir(page, '', REMPLI);
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 640 });
    for (const e of ECRANS) {
      await aller(page, e);
      // Safari refuse plus de 100 changements d’historique en 10 secondes : pas plus de 8 écrans par seconde.
      await page.waitForTimeout(80);
      expect(await defauts(page, width), `${e} à ${width} px`).toEqual([]);
    }
  }
});

test('iPhone : boutons principaux visibles sans défiler', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 640 });
  await ouvrir(page, '#livre/habitudes', REMPLI);
  await expect(page.getByRole('link', { name: 'Relire le résumé' })).toBeInViewport({ ratio: 1 });
  for (const l of ['equipe', 'sept', 'cnv']) {
    await aller(page, `#livre/${l}`);
    await expect(page.getByRole('link', { name: 'Lire le résumé' })).toBeInViewport({ ratio: 1 });
  }
  await aller(page, '#reviser');
  await expect(page.locator('.choix button').last()).toBeInViewport({ ratio: 0.9 });
  await page.getByRole('button', { name: 'Je ne sais pas' }).tap();
  await expect(page.locator('.verdict')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeInViewport({ ratio: 1 });
  await aller(page, '#progres');
  await page.locator('.jour-barre').nth(13).tap();
  await expect(page.locator('.bulle')).toBeVisible();
});

test('iPhone : lecture au doigt', async ({ page }) => {
  await ouvrir(page, '#livre/deep');
  await page.getByRole('link', { name: 'Lire le résumé' }).tap();
  await page.getByRole('button', { name: 'Commencer' }).tap();
  await page.getByRole('button', { name: 'Garder cette idée' }).tap();
  await expect(page.getByRole('button', { name: 'Garder cette idée' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Suivant' }).tap();
  await expect(page.getByText('Idée 2 sur 6')).toBeVisible();
});
