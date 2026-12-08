// US3 (tri par votes) et US5 (filtre par thème)
const { test, expect, openFreshPage, reloadPage, card, titles, counts, getStoredTopics, setStoredTopics } = require('./helpers');

test.describe('US3 : trier les sujets par votes', () => {
  test('C3.1 : les sujets sont classés du plus voté au moins voté', async ({ page }) => {
    await openFreshPage(page);
    const values = await counts(page);
    expect(values).toEqual([...values].sort((a, b) => b - a));
  });

  test('C3.2 : un sujet remonte après un vote', async ({ page }) => {
    await openFreshPage(page);
    // Prépare un sujet à 9 votes, juste sous celui à 9 votes créé plus tôt
    const topics = await getStoredTopics(page);
    topics.find((t) => t.id === 'demo-8').votes = 9;
    await setStoredTopics(page, topics);
    await reloadPage(page);

    const indexBefore = (await titles(page)).findIndex((t) => t.startsWith('Modèles open source'));
    await card(page, 'Modèles open source').locator('.vote-box').click();
    await expect(card(page, 'Modèles open source').locator('.vote-count')).toHaveText('10');
    const indexAfter = (await titles(page)).findIndex((t) => t.startsWith('Modèles open source'));

    expect(indexAfter).toBeLessThan(indexBefore);
  });

  test('C3.3 : à égalité de votes, l\'ordre est stable (date de création)', async ({ page }) => {
    await openFreshPage(page);
    const topics = await getStoredTopics(page);
    topics.find((t) => t.id === 'demo-8').votes = 9;
    await setStoredTopics(page, topics);
    await reloadPage(page);

    const list = await titles(page);
    const rag = list.findIndex((t) => t.startsWith('RAG en production'));
    const open = list.findIndex((t) => t.startsWith('Modèles open source'));
    expect(rag).toBeLessThan(open);
  });
});

test.describe('US5 : filtrer par thème', () => {
  test('C5.1 : le filtre Test n\'affiche que les sujets Test, triés par votes', async ({ page }) => {
    await openFreshPage(page);
    await page.getByRole('button', { name: 'Test', exact: true }).click();

    expect(await titles(page)).toEqual([
      'Quand l\'IA générative remplace-t-elle nos tests unitaires ?',
      'Détecter les hallucinations dans un chatbot métier',
    ]);
    expect(await counts(page)).toEqual([12, 8]);
  });

  test('C5.2 : revenir sur Tous affiche de nouveau la liste complète', async ({ page }) => {
    await openFreshPage(page);
    await page.getByRole('button', { name: 'Test', exact: true }).click();
    await page.getByRole('button', { name: 'Tous', exact: true }).click();

    expect(await titles(page)).toHaveLength(8);
    await expect(page.getByRole('button', { name: 'Tous', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });

  test('C5.3 : un thème sans sujet affiche un message', async ({ page }) => {
    await openFreshPage(page);
    const topics = (await getStoredTopics(page)).filter((t) => t.theme !== 'Data');
    await setStoredTopics(page, topics);
    await reloadPage(page);

    await page.getByRole('button', { name: 'Data', exact: true }).click();

    expect(await titles(page)).toHaveLength(0);
    await expect(page.locator('#empty-message')).toBeVisible();
    await expect(page.locator('#empty-message')).toHaveText('Aucun sujet dans ce thème.');
  });
});
