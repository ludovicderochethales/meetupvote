// Fonctions communes aux tests : état propre, lecture des cartes et des données stockées
const { test, expect } = require('@playwright/test');

// Ouvre la page avec un stockage vidé, pour partir d'un état connu
async function openFreshPage(page) {
  await page.goto('/index.html');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('.topic-card');
}

// Recharge la page en conservant les données
async function reloadPage(page) {
  await page.reload();
  await page.waitForSelector('.topic-card');
}

// Carte d'un sujet, repérée par une partie de son titre
function card(page, text) {
  return page.locator('.topic-card', { hasText: text });
}

// Titres affichés, dans l'ordre de la liste
function titles(page) {
  return page.$$eval('.topic-card h3', (els) => els.map((e) => e.textContent));
}

// Compteurs de votes affichés, dans l'ordre de la liste
function counts(page) {
  return page.$$eval('.topic-card .vote-count', (els) => els.map((e) => Number(e.textContent)));
}

// Données stockées : utilisées uniquement pour préparer une situation de test
async function getStoredTopics(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('meetupvote.topics')));
}

async function setStoredTopics(page, topics) {
  await page.evaluate((value) => localStorage.setItem('meetupvote.topics', JSON.stringify(value)), topics);
}

// Cocher « Je suis l'organisatrice » et vérifier que la case est bien active
async function becomeOrganizer(page) {
  await page.getByLabel("Je suis l'organisatrice").check();
  await expect(page.getByLabel("Je suis l'organisatrice")).toBeChecked();
}

module.exports = {
  test,
  expect,
  openFreshPage,
  reloadPage,
  card,
  titles,
  counts,
  getStoredTopics,
  setStoredTopics,
  becomeOrganizer,
};
