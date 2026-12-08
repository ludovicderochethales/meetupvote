// US4 (clôture par l'organisatrice) et US6 (archivage, Should)
const { test, expect, openFreshPage, reloadPage, card, becomeOrganizer, titles } = require('./helpers');

test.describe('US4 : clôturer un vote', () => {
  test('C4.1 : l\'organisatrice clôture un vote', async ({ page }) => {
    await openFreshPage(page);
    await becomeOrganizer(page);
    page.once('dialog', (dialog) => dialog.accept());
    await card(page, 'tests unitaires').getByRole('button', { name: /Clôturer le vote de/ }).click();

    await expect(page.locator('#status')).toHaveText('Vote clôturé.');
    await expect(card(page, 'tests unitaires')).toContainText('Vote clôturé');
    await expect(card(page, 'tests unitaires').locator('.vote-box')).toBeDisabled();
  });

  test('C4.2 : le bouton de clôture n\'est pas affiché pour un membre', async ({ page }) => {
    await openFreshPage(page);
    await expect(page.getByRole('button', { name: /Clôturer le vote de/ })).toHaveCount(0);
  });

  test('C4.3 : le résultat figé est conservé après rechargement', async ({ page }) => {
    await openFreshPage(page);
    await becomeOrganizer(page);
    page.once('dialog', (dialog) => dialog.accept());
    await card(page, 'tests unitaires').getByRole('button', { name: /Clôturer le vote de/ }).click();
    await expect(card(page, 'tests unitaires')).toContainText('Vote clôturé');

    await reloadPage(page);

    await expect(card(page, 'tests unitaires')).toContainText('Vote clôturé');
    await expect(card(page, 'tests unitaires').locator('.vote-count')).toHaveText('12');
  });
});

test.describe('US6 : archiver un sujet', () => {
  test('C6.1 : l\'organisatrice archive un sujet, qui disparaît de la liste par défaut', async ({ page }) => {
    await openFreshPage(page);
    await becomeOrganizer(page);
    await card(page, 'Agents IA').getByRole('button', { name: /Archiver/ }).click();

    await expect(card(page, 'Agents IA')).toHaveCount(0);
    expect(await titles(page)).toHaveLength(7);
  });

  test('C6.2 : un sujet archivé est visible dans la vue Archivés, sans vote possible', async ({ page }) => {
    await openFreshPage(page);
    await becomeOrganizer(page);
    await card(page, 'Agents IA').getByRole('button', { name: /Archiver/ }).click();

    await page.getByRole('button', { name: 'Voir les archivés' }).click();

    await expect(card(page, 'Agents IA')).toBeVisible();
    await expect(card(page, 'Agents IA').locator('.vote-box')).toBeDisabled();
  });

  test('C6.3 : un sujet désarchivé réapparaît dans la liste avec ses votes d\'origine', async ({ page }) => {
    await openFreshPage(page);
    await becomeOrganizer(page);
    await card(page, 'Agents IA').getByRole('button', { name: /Archiver/ }).click();
    await page.getByRole('button', { name: 'Voir les archivés' }).click();
    await card(page, 'Agents IA').getByRole('button', { name: /Désarchiver/ }).click();

    await page.getByRole('button', { name: 'Voir les archivés' }).click();

    await expect(card(page, 'Agents IA')).toBeVisible();
    await expect(card(page, 'Agents IA').locator('.vote-count')).toHaveText('15');
  });
});
