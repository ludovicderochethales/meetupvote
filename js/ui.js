// Rendu de l'interface : crée les éléments DOM et lit le formulaire
// Les textes saisis sont insérés avec textContent (jamais innerHTML) pour éviter l'injection de code

import { sortByVotes, filterByTheme } from './topics.js';

const listEl = document.getElementById('topic-list');
const emptyEl = document.getElementById('empty-message');
const statusEl = document.getElementById('status');
const chipGroupEl = document.querySelector('.chip-group');
const archivedToggleEl = document.getElementById('toggle-archived');
const dialogEl = document.getElementById('dialog-proposal');
const titleInput = document.getElementById('proposal-title');
const titleErrorEl = document.getElementById('proposal-title-error');
const themeSelect = document.getElementById('proposal-theme');
const proposalForm = document.getElementById('form-proposal');

// Libellé d'état affiché sur la carte
function stateLabel(topic) {
  if (topic.archived) {
    return 'Archivé';
  }
  return topic.closed ? 'Vote clôturé' : 'Vote ouvert';
}

// Bouton « ▲ 42 » : vote si possible ; si déjà voté, il reste lisible mais n'est pas désactivé,
// pour que le clic affiche le message « Vous avez déjà voté »
function buildVoteButton(topic, myVoteIds, justVoted) {
  const voteBtn = document.createElement('button');
  voteBtn.type = 'button';
  voteBtn.className = 'vote-box';
  voteBtn.dataset.action = 'vote';
  voteBtn.dataset.id = topic.id;

  const arrow = document.createElement('span');
  arrow.className = 'vote-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '▲';

  const count = document.createElement('span');
  count.className = 'vote-count';
  count.textContent = String(topic.votes);

  voteBtn.append(arrow, count);

  if (topic.closed || topic.archived) {
    voteBtn.disabled = true;
    voteBtn.classList.add('is-closed-vote');
    voteBtn.setAttribute('aria-label', `${stateLabel(topic)}, ${topic.votes} votes pour « ${topic.title} »`);
  } else if (myVoteIds.includes(topic.id)) {
    voteBtn.classList.add('is-voted');
    voteBtn.setAttribute('aria-disabled', 'true');
    voteBtn.setAttribute('aria-label', `Vous avez déjà voté pour « ${topic.title} », ${topic.votes} votes`);
    const label = document.createElement('span');
    label.className = 'vote-label';
    label.textContent = 'Déjà voté';
    voteBtn.append(label);
  } else {
    // Le nom du sujet est ajouté pour les lecteurs d'écran (plusieurs boutons « Voter » sur la page)
    voteBtn.setAttribute('aria-label', `Voter pour « ${topic.title} », ${topic.votes} votes`);
  }

  // Animation « +1 » après un vote (masquée aux lecteurs d'écran)
  if (justVoted) {
    voteBtn.classList.add('just-voted');
    const plus = document.createElement('span');
    plus.className = 'vote-plus';
    plus.setAttribute('aria-hidden', 'true');
    plus.textContent = '+1';
    voteBtn.append(plus);
  }

  return voteBtn;
}

// Boutons réservés à l'organisatrice : clôturer, archiver ou désarchiver
function buildAdminButtons(topic) {
  const admin = document.createElement('div');
  admin.className = 'topic-admin';

  if (topic.archived) {
    admin.append(buildAdminButton(topic, 'unarchive', 'Désarchiver', `Désarchiver « ${topic.title} »`));
    return admin;
  }

  if (!topic.closed) {
    admin.append(buildAdminButton(topic, 'close', 'Clôturer le vote', `Clôturer le vote de « ${topic.title} »`));
  }
  admin.append(buildAdminButton(topic, 'archive', 'Archiver', `Archiver « ${topic.title} »`));
  return admin;
}

function buildAdminButton(topic, action, text, ariaLabel) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-secondary';
  button.dataset.action = action;
  button.dataset.id = topic.id;
  button.textContent = text;
  button.setAttribute('aria-label', ariaLabel);
  return button;
}

// Construit la carte d'un sujet : infos à gauche, bouton de vote à droite
function buildTopicCard(topic, myVoteIds, organizer, justVotedId) {
  const li = document.createElement('li');
  li.className = topic.closed || topic.archived ? 'topic-card is-closed' : 'topic-card';
  li.dataset.topicId = topic.id;

  const info = document.createElement('div');
  info.className = 'topic-info';

  const heading = document.createElement('h3');
  heading.textContent = topic.title;
  // tabindex -1 : permet de placer le focus sur le titre après un vote
  heading.tabIndex = -1;

  const meta = document.createElement('p');
  meta.className = 'topic-meta';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = topic.theme;
  const state = document.createElement('span');
  state.textContent = stateLabel(topic);
  meta.append(badge, state);

  info.append(heading, meta);

  if (organizer) {
    info.append(buildAdminButtons(topic));
  }

  li.append(info, buildVoteButton(topic, myVoteIds, topic.id === justVotedId));
  return li;
}

// Affiche la liste filtrée (thème, sujets ouverts ou archivés), triée par votes
export function renderTopics(topics, myVoteIds, organizer, {
  theme = '',
  showArchived = false,
  justVotedId = null,
} = {}) {
  const inView = topics.filter((topic) => Boolean(topic.archived) === showArchived);
  const visible = sortByVotes(filterByTheme(inView, theme));
  listEl.replaceChildren(
    ...visible.map((topic) => buildTopicCard(topic, myVoteIds, organizer, justVotedId))
  );

  if (inView.length === 0) {
    emptyEl.textContent = showArchived ? 'Aucun sujet archivé.' : 'Aucun sujet pour le moment.';
  } else {
    emptyEl.textContent = 'Aucun sujet dans ce thème.';
  }
  emptyEl.hidden = visible.length > 0;
}

// Place le focus sur le titre d'un sujet (utile après un vote, le bouton devenant désactivé)
export function focusTopic(topicId) {
  const heading = listEl.querySelector(`[data-topic-id="${topicId}"] h3`);
  if (heading) {
    heading.focus();
  }
}

// Message annoncé aux lecteurs d'écran via la zone aria-live
export function setStatus(message) {
  statusEl.textContent = message;
}

// Filtres : un seul thème actif à la fois, signalé par aria-pressed
export function onThemeFilter(handler) {
  chipGroupEl.addEventListener('click', (event) => {
    const chip = event.target.closest('button[data-theme]');
    if (!chip) {
      return;
    }
    chipGroupEl.querySelectorAll('button[data-theme]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button === chip));
    });
    handler(chip.dataset.theme);
  });
}

// Bouton « Voir les archivés » : bascule entre la liste ouverte et la vue archivée
export function onArchivedToggle(handler) {
  archivedToggleEl.addEventListener('click', () => {
    const pressed = archivedToggleEl.getAttribute('aria-pressed') !== 'true';
    archivedToggleEl.setAttribute('aria-pressed', String(pressed));
    handler(pressed);
  });
}

export function openProposalDialog() {
  clearTitleError();
  dialogEl.showModal();
  titleInput.focus();
}

export function closeProposalDialog() {
  dialogEl.close();
}

export function showTitleError(message) {
  titleErrorEl.textContent = message;
  titleInput.setAttribute('aria-invalid', 'true');
  titleInput.focus();
}

export function clearTitleError() {
  titleErrorEl.textContent = '';
  titleInput.removeAttribute('aria-invalid');
}

// Renvoie les valeurs saisies dans le formulaire de proposition
export function readProposalForm() {
  return { title: titleInput.value, theme: themeSelect.value };
}

export function resetProposalForm() {
  proposalForm.reset();
  clearTitleError();
}

export function setOrganizerChecked(checked) {
  document.getElementById('organizer-toggle').checked = checked;
}
