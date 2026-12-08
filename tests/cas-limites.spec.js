// Cas limites : longueur du titre, emojis, injection HTML, erreurs console
const { test, expect, openFreshPage, reloadPage, titles } = require('./helpers');

test.describe('Cas limites', () => {
  test('titre de 300 caractères : erreur explicite, aucun sujet créé', async ({ page }) => {
    await openFreshPage(page);
    const before = (await titles(page)).length;
    await page.getByRole('button', { name: '+ Proposer' }).click();
    await page.getByLabel('Titre du sujet', { exact: true }).fill('a'.repeat(300));
    await page.getByRole('button', { name: 'Proposer le sujet' }).click();

    await expect(page.locator('#proposal-title-error')).toHaveText('Le titre ne doit pas dépasser 120 caractères.');
    await expect(page.locator('#dialog-proposal')).toBeVisible();
    expect(await titles(page)).toHaveLength(before);
  });

  test('emojis et accents : affichés et conservés après rechargement', async ({ page }) => {
    await openFreshPage(page);
    const title = '🎉 IA & émojis 🚀 « test » 100%';
    await page.getByRole('button', { name: '+ Proposer' }).click();
    await page.getByLabel('Titre du sujet', { exact: true }).fill(title);
    await page.getByRole('button', { name: 'Proposer le sujet' }).click();
    await reloadPage(page);

    expect(await titles(page)).toContain(title);
  });

  test('<script> dans un titre : affiché comme texte, aucune exécution', async ({ page }) => {
    await openFreshPage(page);
    const payload = '<script>alert(1)</script>';
    let alertFired = false;
    page.on('dialog', (dialog) => {
      alertFired = true;
      dialog.dismiss();
    });

    await page.getByRole('button', { name: '+ Proposer' }).click();
    await page.getByLabel('Titre du sujet', { exact: true }).fill(payload);
    await page.getByRole('button', { name: 'Proposer le sujet' }).click();
    await reloadPage(page);

    expect(await titles(page)).toContain(payload);
    await expect(page.locator('.topic-card script')).toHaveCount(0);
    expect(alertFired).toBe(false);
  });

  test('la page se charge sans erreur console', async ({ page }) => {
    const errors = [];
    page.on('console', (message) => {
      if (message.type() === 'error') {
        errors.push(message.text());
      }
    });
    await openFreshPage(page);

    expect(errors).toEqual([]);
  });
});
