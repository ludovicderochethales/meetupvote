// Export CSV des sujets et de leurs votes (bouton « Exporter »)
const fs = require('fs');
const { test, expect, openFreshPage, reloadPage, getStoredTopics, setStoredTopics } = require('./helpers');

// Télécharge le CSV via le bouton « Exporter » et renvoie le fichier téléchargé
async function exportCsv(page) {
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter', exact: true }).click();
  return downloadPromise;
}

// Lit le contenu d'un fichier téléchargé, sans le BOM UTF-8 en tête
async function readCsv(download) {
  const raw = fs.readFileSync(await download.path(), 'utf8');
  return raw.replace(/^\uFEFF/, '');
}

test.describe('Export CSV : exporter les sujets et les votes', () => {
  test('C7.1 : le fichier est nommé meetupvote-AAAA-MM-JJ.csv, à la date du jour', async ({ page }) => {
    await openFreshPage(page);
    const download = await exportCsv(page);

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const expected = `meetupvote-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.csv`;
    expect(download.suggestedFilename()).toBe(expected);
  });

  test('C7.2 : le CSV a l\'en-tête titre, auteur, thème, nombre de votes, puis un sujet par ligne triés par votes', async ({ page }) => {
    await openFreshPage(page);
    const content = await readCsv(await exportCsv(page));
    const lines = content.split('\r\n').filter((line) => line !== '');

    expect(lines[0]).toBe('titre;auteur;thème;nombre de votes');
    expect(lines).toHaveLength(9);
    expect(lines[1]).toBe('Agents IA : orchestrer des outils sans perdre le contrôle;;Dev;15');

    const votes = lines.slice(1).map((line) => Number(line.split(';').pop()));
    expect(votes).toEqual([...votes].sort((a, b) => b - a));
  });

  test('C7.3 : les titres avec ; ou guillemets sont entre guillemets, et une formule est neutralisée', async ({ page }) => {
    await openFreshPage(page);
    await setStoredTopics(page, [
      { id: 'export-1', title: 'Outils "IA"; démo', theme: 'Dev', votes: 3, closed: false, createdAt: '2026-11-01T09:00:00.000Z' },
      { id: 'export-2', title: '=2+2 formule', theme: 'Data', votes: 1, closed: false, createdAt: '2026-11-02T09:00:00.000Z' },
    ]);
    await reloadPage(page);

    const content = await readCsv(await exportCsv(page));
    const lines = content.split('\r\n').filter((line) => line !== '');

    expect(lines).toEqual([
      'titre;auteur;thème;nombre de votes',
      '"Outils ""IA""; démo";;Dev;3',
      '\'=2+2 formule;;Data;1',
    ]);
  });

  test('C7.4 : l\'export ne modifie pas les sujets stockés', async ({ page }) => {
    await openFreshPage(page);
    const before = await getStoredTopics(page);
    await exportCsv(page);
    expect(await getStoredTopics(page)).toEqual(before);
  });
});
