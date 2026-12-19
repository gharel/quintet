import { readFileSync } from 'node:fs';
import { LIVRES } from '../../src/donnees/livres';
import { aller, expect, ouvrir, REMPLI, test } from './outils';

test('du premier livre à la révision du lendemain', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 16, 21) });
  await ouvrir(page);
  await expect(page.getByText('Reprendre la lecture')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Pour commencer', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Livres', exact: true }).click();
  await page.getByLabel('Chercher un titre').fill('zzz');
  await page.getByRole('button', { name: 'Tout afficher' }).click();
  await expect(page.getByText(`${LIVRES.length} livres`)).toBeVisible();
  await page.getByRole('button', { name: 'IA', exact: true }).click();
  await expect(page.getByText('5 livres')).toBeVisible();
  await page.getByRole('button', { name: 'Apprendre', exact: true }).click();
  await expect(page.getByText('5 livres')).toBeVisible();
  await page.getByRole('button', { name: 'Sujets', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: /Décision/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Décision', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Chercher un titre').fill('motivation');
  await expect(page.getByText('Aucun livre sur « motivation » en Décision.')).toBeVisible();
  await page.getByRole('button', { name: 'Chercher dans tous les sujets' }).click();
  await expect(page.getByText('Trois versions de la motivation')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer la recherche' }).click();
  await page.getByRole('button', { name: 'Tous', exact: true }).click();
  await page.getByLabel('Chercher un titre').fill('kahneman');
  await expect(page.getByText('1 livre', { exact: true })).toBeVisible();
  await page.locator('.grille a').click();
  await page.getByRole('link', { name: 'Lire le résumé' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.getByRole('button', { name: 'Garder cette idée' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('Idée 2 sur 12')).toBeVisible();

  // Interrompu, puis repris au même endroit.
  await page.keyboard.press('Escape');
  await page.reload();
  await page.getByRole('link', { name: 'Reprendre la lecture' }).click();
  await expect(page.getByText('Idée 2 sur 12')).toBeVisible();
  for (let i = 0; i < 11; i++) await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Passer au quiz' }).click();
  await expect(page.getByRole('button', { name: 'Passer' })).toBeVisible();
  await page.getByRole('button', { name: 'L’aversion à la perte' }).click();
  await expect(page.getByText('Non, c’est « L’ancrage ».')).toBeVisible();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Ce qu’ont duré des travaux semblables' }).click();
  await expect(page.getByText('Oui.')).toBeVisible();
  await page.getByRole('button', { name: 'Suivant' }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Passer' }).click();
  await page.getByRole('button', { name: 'Ajouter à mon carnet' }).click();
  await page.getByRole('button', { name: 'Terminer' }).click();
  await expect(page.getByRole('link', { name: 'Relire le résumé' })).toBeVisible();
  await expect(page.locator('.annonce')).toContainText('+20 points. Badge : Premier livre');
  await expect(page.getByText('Ses idées reviennent dans Réviser demain.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'À lire ensuite' })).toBeVisible();

  await page.getByRole('link', { name: 'Carnet' }).click();
  await page.getByRole('checkbox').check();
  await expect(page.locator('.idee')).toHaveCount(1);
  await page.getByRole('link', { name: 'Réviser' }).click();
  await expect(page.getByText('Rien à revoir aujourd’hui. Prochaine idée demain.')).toBeVisible();

  // Le lendemain.
  await page.clock.setFixedTime(new Date(2026, 11, 17, 8));
  await page.reload();
  // Les cinq premières idées : une erreur, un oubli, une réponse devinée, deux justes.
  const idees = LIVRES.find((l) => l.id === 'systemes')?.idees ?? [];
  for (const [n, geste] of ['faux', 'passe', 'devine', 'juste', 'juste'].entries()) {
    const r = idees[n]?.r ?? ['', ''];
    await expect(page.locator('.choix button')).toHaveCount(4);
    if (geste === 'passe') await page.getByRole('button', { name: 'Je ne sais pas' }).click();
    else await page.getByRole('button', { name: geste === 'faux' ? r[1] : r[0], exact: true }).click();
    await expect(page.locator('.verdict')).toContainText(geste === 'faux' ? 'Non, c’est' : geste === 'passe' ? 'La réponse' : 'Oui.');
    await page.getByRole('button', { name: geste === 'devine' ? 'J’ai deviné' : 'Continuer' }).click();
  }
  await expect(page.getByText('2 sur 5. Série de 2 jours.')).toBeVisible();
  await expect(page.getByText('5 idées revues. Prochaine idée demain.')).toBeVisible();
  await page.getByRole('link', { name: 'Voir mes progrès' }).click();
  await expect(page.getByText('5 idées revues, 2 bonnes réponses')).toBeVisible();
  await expect(page.getByText('27 points')).toBeVisible();
  await expect(page.locator('.jour-barre i')).toHaveCount(1);
  await page.locator('.jour-barre').nth(12).hover();
  await expect(page.locator('.bulle')).toHaveText('1 livremercredi 16 décembre');
  await page.getByRole('button', { name: '30 jours' }).click();
  await expect(page.locator('.jour-barre')).toHaveCount(30);
  await page.getByRole('link', { name: 'Carnet' }).click();
  await expect(page.getByRole('checkbox')).toBeChecked();
});

test('livre lu avant l’ajout d’idées : signalé, puis complété par une relecture', async ({ page }) => {
  const cartes = Object.fromEntries([0, 1, 2, 3].map((k) => [`equipe:${k}`, { n: 0, du: 4e12 }]));
  await ouvrir(page, '#livre/equipe', { lus: { equipe: 1 }, cartes });
  await expect(page.getByText('Depuis, 2 idées ont été ajoutées : relisez le résumé pour les réviser.')).toBeVisible();
  await aller(page, '#lire/equipe/9');
  await page.getByRole('button', { name: 'Terminer' }).click();
  await expect(page.getByText('Résumé lu.')).toBeVisible();
  await expect(page.getByText('ajoutées')).toHaveCount(0);
});

test('carnet : retirer puis annuler', async ({ page }) => {
  await ouvrir(page, '#carnet', REMPLI);
  await page.getByRole('button', { name: 'Retirer cette action' }).last().click();
  await expect(page.getByText('Retirée du carnet')).toBeVisible();
  await page.getByRole('button', { name: 'Remettre cette action' }).click();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(1);
  await page.locator('.idee').first().getByRole('button').click();
  await expect(page.locator('.idee')).toHaveCount(3);
  await page.reload();
  await expect(page.locator('.idee')).toHaveCount(2);
  await expect(page.getByRole('checkbox')).toHaveCount(2);
});

test('le bouton retour sort de la lecture', async ({ page }) => {
  await ouvrir(page, '#livres');
  await page.locator('.grille a').first().click();
  await page.getByRole('link', { name: 'Lire le résumé' }).click();
  for (const b of ['Commencer', 'Suivant', 'Suivant']) await page.getByRole('button', { name: b }).click();
  await page.goBack();
  await expect(page.getByRole('link', { name: 'Reprendre la lecture' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Livres' })).toBeVisible();
});

test('export, effacement, import', async ({ page }) => {
  await ouvrir(page, '#reglages', REMPLI);
  const attente = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter' }).click();
  const fichier = await (await attente).path();
  expect(JSON.parse(readFileSync(fichier, 'utf8'))).toMatchObject({ appli: 'quintet', etat: { garde: REMPLI.garde } });
  await page.getByRole('button', { name: 'Tout effacer' }).click();
  await page.getByRole('button', { name: 'Effacer', exact: true }).click();
  await expect(page.getByText('Données effacées.')).toBeVisible();
  await page.locator('#fichier-import').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByText('Ce fichier ne vient pas de Quintet.')).toBeVisible();
  await page.locator('#fichier-import').setInputFiles({ name: 'q.json', mimeType: 'application/json', buffer: readFileSync(fichier) });
  await page.getByRole('button', { name: 'Remplacer' }).click();
  await aller(page, '#carnet');
  await expect(page.locator('.idee')).toHaveCount(3);
});

test('schéma à curseur', async ({ page }) => {
  await ouvrir(page, '#lire/habitudes/1');
  await page.getByRole('slider').fill('365');
  await expect(page.getByText('× 37,8')).toBeVisible();
  await page.getByRole('slider').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByText('Après 364 jours')).toBeVisible();
  await expect(page.getByText('Idée 1 sur 8')).toBeVisible();
});

test('thème choisi gardé, adresse inconnue sans erreur', async ({ page }) => {
  await ouvrir(page, '#lire/inconnu/4');
  await expect(page.getByRole('heading', { level: 1, name: 'Livres' })).toBeVisible();
  await page.getByRole('button', { name: 'Changer de thème' }).click();
  await page.getByRole('button', { name: 'Changer de thème' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('fonctionne hors ligne après la première visite', async ({ page, context }) => {
  await ouvrir(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await aller(page, '#lire/equipe/1');
  await expect(page.getByRole('heading', { level: 1, name: 'Tout commence par la confiance' })).toBeVisible();
});

test('retour sur la bibliothèque : même recherche et même position, quel que soit le lien', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await ouvrir(page, '#livres');
  await page.getByLabel('Chercher un titre').fill('a');
  await page.evaluate(() => scrollTo(0, 900));
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(900);
  for (const sortie of ['goBack', 'lien', 'onglet'] as const) {
    await page.locator('a.livre').nth(8).click();
    await expect(page.locator('main h1')).toBeFocused();
    expect(await page.evaluate(() => Math.round(scrollY)), `fiche (${sortie})`).toBe(0);
    if (sortie === 'goBack') await page.goBack();
    else if (sortie === 'lien') await page.locator('a.retour').first().click();
    else await page.locator('nav.nav a[href="#livres"]').click();
    await expect(page.getByLabel('Chercher un titre')).toHaveValue('a');
    await expect.poll(() => page.evaluate(() => Math.round(scrollY)), sortie).toBe(900);
  }
});
