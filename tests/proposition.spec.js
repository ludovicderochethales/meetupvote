// US1 : proposer un sujet
const { test, expect, openFreshPage, titles } = require('./helpers');

test.describe('US1 : proposer un sujet', () => {
  test('C1.1 : une proposition valide apparaît dans la liste, sans compte', async ({ page }) => {
    await openFreshPage(page);
    await page.getByRole('button', { name: '+ Proposer' }).click();
    await page.getByLabel('Titre du sujet', { exact: true }).fill('Sujet de test C1');
    await page.getByLabel('Thème', { exact: true }).selectOption('Dev');
    await page.getByRole('button', { name: 'Proposer le sujet' }).click();

    await expect(page.getByRole('heading', { name: 'Sujet de test C1' })).toBeVisible();
    await expect(page.locator('#dialog-proposal')).not.toBeVisible();
    await expect(page.locator('#status')).toHaveText('Sujet proposé. Il apparaît dans la liste.');
    await expect(page.locator('body')).not.toContainText(/connexion|inscription|mot de passe|pseudo/i);
  });

  test('C1.2 : un titre manquant affiche une erreur et ne crée pas de sujet', async ({ page }) => {
    await openFreshPage(page);
    const before = (await titles(page)).length;
    await page.getByRole('button', { name: '+ Proposer' }).click();
    await page.getByRole('button', { name: 'Proposer le sujet' }).click();

    await expect(page.locator('#proposal-title-error')).toHaveText('Le titre est obligatoire.');
    await expect(page.getByLabel('Titre du sujet', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#dialog-proposal')).toBeVisible();
    expect(await titles(page)).toHaveLength(before);
  });

  test('C1.2 bis : un titre composé d\'espaces est refusé', async ({ page }) => {
    await openFreshPage(page);
    await page.getByRole('button', { name: '+ Proposer' }).click();
    await page.getByLabel('Titre du sujet', { exact: true }).fill('      ');
    await page.getByRole('button', { name: 'Proposer le sujet' }).click();

    await expect(page.locator('#proposal-title-error')).toHaveText('Le titre est obligatoire.');
  });
});
