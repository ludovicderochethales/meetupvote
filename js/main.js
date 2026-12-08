// Point d'entrée : charge les données, branche les événements et affiche la page

import {
  loadTopics,
  saveTopics,
  loadMyVotes,
  saveMyVotes,
  isOrganizer,
  setOrganizer,
} from './storage.js';
import { DEMO_TOPICS } from './data.js';
import { createTopic, voteOnTopic, closeTopic, archiveTopic } from './topics.js';
import { downloadCsv } from './export.js';
import {
  renderTopics,
  focusTopic,
  setStatus,
  showTitleError,
  clearTitleError,
  readProposalForm,
  resetProposalForm,
  setOrganizerChecked,
  onThemeFilter,
  onArchivedToggle,
  openProposalDialog,
  closeProposalDialog,
} from './ui.js';

let topics = [];
let myVoteIds = [];
let organizer = false;
let currentTheme = '';
let showArchived = false;

// Redessine la liste à partir de l'état courant ; justVotedId déclenche l'animation du vote
function refresh(justVotedId = null) {
  renderTopics(topics, myVoteIds, organizer, { theme: currentTheme, showArchived, justVotedId });
}

// US1 : proposer un sujet depuis la boîte de dialogue
function handleProposal(event) {
  event.preventDefault();
  const result = createTopic(topics, readProposalForm());
  if (result.error) {
    showTitleError(result.error);
    return;
  }
  topics = result.topics;
  saveTopics(topics);
  resetProposalForm();
  closeProposalDialog();
  setStatus('Sujet proposé. Il apparaît dans la liste.');
  refresh();
}

// US2 : voter pour un sujet ; un second vote affiche un message sans rien recompter
function handleVote(topicId) {
  const result = voteOnTopic(topics, myVoteIds, topicId);
  if (result.error) {
    setStatus(result.error);
    return;
  }
  topics = result.topics;
  myVoteIds = result.myVoteIds;
  saveTopics(topics);
  saveMyVotes(myVoteIds);
  setStatus('Merci, votre vote est enregistré.');
  refresh(topicId);
  focusTopic(topicId);
}

// US4 : clôturer un vote (réservé à l'organisatrice)
function handleClose(topicId) {
  if (!organizer) {
    return;
  }
  if (!window.confirm('Clôturer ce vote ? Il ne sera plus possible de voter pour ce sujet.')) {
    return;
  }
  topics = closeTopic(topics, topicId);
  saveTopics(topics);
  setStatus('Vote clôturé.');
  refresh();
  focusTopic(topicId);
}

// US6 : archiver ou désarchiver un sujet (réservé à l'organisatrice)
function handleArchive(topicId, archived) {
  if (!organizer) {
    return;
  }
  topics = archiveTopic(topics, topicId, archived);
  saveTopics(topics);
  setStatus(archived ? 'Sujet archivé.' : 'Sujet désarchivé.');
  refresh();
}

// Délégation : un seul écouteur gère tous les boutons de la liste
function handleListClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) {
    return;
  }
  const { action, id } = button.dataset;
  if (action === 'vote') {
    handleVote(id);
  } else if (action === 'close') {
    handleClose(id);
  } else if (action === 'archive') {
    handleArchive(id, true);
  } else if (action === 'unarchive') {
    handleArchive(id, false);
  }
}

// Export : télécharge tous les sujets avec leurs votes, au format CSV
function handleExport() {
  downloadCsv(topics);
  setStatus('Export CSV téléchargé.');
}

function handleOrganizerToggle(event) {
  organizer = event.target.checked;
  setOrganizer(organizer);
  setStatus(organizer ? 'Mode organisatrice activé.' : 'Mode organisatrice désactivé.');
  refresh();
}

function handleThemeChange(theme) {
  currentTheme = theme;
  refresh();
}

function handleArchivedView(pressed) {
  showArchived = pressed;
  refresh();
}

function init() {
  topics = loadTopics();
  if (topics.length === 0) {
    topics = DEMO_TOPICS;
    saveTopics(topics);
  }
  myVoteIds = loadMyVotes();
  organizer = isOrganizer();
  setOrganizerChecked(organizer);

  document.getElementById('export-csv').addEventListener('click', handleExport);
  document.getElementById('open-proposal').addEventListener('click', openProposalDialog);
  document.getElementById('close-proposal').addEventListener('click', closeProposalDialog);
  document.getElementById('form-proposal').addEventListener('submit', handleProposal);
  document.getElementById('proposal-title').addEventListener('input', clearTitleError);
  document.getElementById('topic-list').addEventListener('click', handleListClick);
  document.getElementById('organizer-toggle').addEventListener('change', handleOrganizerToggle);
  onThemeFilter(handleThemeChange);
  onArchivedToggle(handleArchivedView);

  refresh();
}

init();
