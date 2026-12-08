// Export CSV de la liste des sujets : titre, auteur, thème et nombre de votes
// Séparateur « ; » et BOM UTF-8 : Excel en français ouvre ainsi le fichier avec les accents corrects

import { sortByVotes } from './topics.js';

const HEADER = ['titre', 'auteur', 'thème', 'nombre de votes'];

// Une valeur commençant par = + - @ ou une tabulation est lue comme une formule par Excel
const FORMULA_START = /^[=+\-@\t\r]/;

// Protège une cellule : préfixe anti-formule, puis guillemets si la valeur contient ; guillemet ou saut de ligne
export function escapeCsvCell(value) {
  let text = value == null ? '' : String(value);
  if (FORMULA_START.test(text)) {
    text = `'${text}`;
  }
  if (/[";\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

// Construit le contenu CSV : une ligne d'en-tête, puis un sujet par ligne, du plus voté au moins voté
export function buildCsv(topics) {
  // Les sujets n'enregistrent pas encore d'auteur : la colonne reste vide tant que ce champ n'existe pas
  const rows = sortByVotes(topics).map((topic) => [
    topic.title,
    topic.author ?? '',
    topic.theme,
    topic.votes,
  ]);
  return [HEADER, ...rows]
    .map((row) => row.map(escapeCsvCell).join(';'))
    .concat('')
    .join('\r\n');
}

// Nom du fichier : meetupvote-AAAA-MM-JJ.csv, avec la date locale de l'export
export function exportFileName(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `meetupvote-${year}-${month}-${day}.csv`;
}

// Déclenche le téléchargement du fichier CSV dans le navigateur
export function downloadCsv(topics) {
  const content = `\uFEFF${buildCsv(topics)}`;
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = exportFileName();
  document.body.append(link);
  link.click();
  link.remove();

  // Libère le fichier temporaire une fois le téléchargement lancé
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
