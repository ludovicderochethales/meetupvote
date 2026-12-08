// US2 : voter anonymement (un vote par navigateur et par sujet)
const { test, expect, openFreshPage, reloadPage, card, counts } = require('./helpers');

test.describe('US2 : voter pour un sujet', () => {
  test('C2.1 : vote sans compte, compteur +1, cible tactile suffisante', async ({ page }) => {
    await openFreshPage(page);
    const vote = card(page, 'Agents IA').locator('.vote-box');
    await expect(vote.locator('.vote-count')).toHaveText('15');

    await vote.click();

    await expect(vote.locator('.vote-count')).toHaveText('16');
    await expect(page.locator('#status')).toHaveText('Merci, votre vote est enregistré.');
    const box = await vote.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('body')).not.toContainText(/auteur|pseudo|email/i);
  });

  test('C2.2 : un second vote sur le même sujet n\'est pas comptabilisé et affiche un message', async ({ page }) => {
    await openFreshPage(page);
    const vote = card(page, 'Agents IA').locator('.vote-box');
    await vote.click();
    await expect(vote.locator('.vote-count')).toHaveText('16');

    // Le bouton reste cliquable pour afficher le message, mais le vote n'est pas recompté
    await vote.click({ force: true });

    await expect(page.locator('#status')).toHaveText('Vous avez déjà voté pour ce sujet.');
    await expect(vote.locator('.vote-count')).toHaveText('16');

    await reloadPage(page);
    const votedAgain = card(page, 'Agents IA').locator('.vote-box');
    await expect(votedAgain).toHaveAttribute('aria-disabled', 'true');
    await expect(votedAgain).toContainText('Déjà voté');
    expect((await counts(page))[0]).toBe(16);
  });

  test('C2.3 : impossible de voter sur un sujet clôturé', async ({ page }) => {
    await openFreshPage(page);
    await page.getByLabel("Je suis l'organisatrice").check();
    page.once('dialog', (dialog) => dialog.accept());
    await card(page, 'tests unitaires').getByRole('button', { name: /Clôturer le vote de/ }).click();

    const closed = card(page, 'tests unitaires').locator('.vote-box');
    await expect(closed).toBeDisabled();
    const before = await closed.locator('.vote-count').textContent();
    await closed.click({ force: true });
    await expect(closed.locator('.vote-count')).toHaveText(before);
  });
});
