// Logique métier pure : aucune interaction avec le DOM ni le localStorage
// Chaque fonction renvoie de nouveaux tableaux/objets sans modifier les données reçues

export const TITLE_MAX_LENGTH = 120;

// Renvoie un message d'erreur si le titre est invalide, sinon null
export function validateTitle(title) {
  const clean = title.trim();
  if (clean === '') {
    return 'Le titre est obligatoire.';
  }
  if (clean.length > TITLE_MAX_LENGTH) {
    return `Le titre ne doit pas dépasser ${TITLE_MAX_LENGTH} caractères.`;
  }
  return null;
}

// US1 : ajoute un sujet proposé par un membre
export function createTopic(topics, { title, theme }) {
  const error = validateTitle(title);
  if (error) {
    return { topics, error };
  }
  const topic = {
    id: crypto.randomUUID(),
    title: title.trim(),
    theme,
    votes: 0,
    closed: false,
    createdAt: new Date().toISOString(),
  };
  return { topics: [...topics, topic], error: null };
}

// US2 : un vote par navigateur et par sujet ; le vote n'enregistre aucun nom
export function voteOnTopic(topics, myVoteIds, topicId) {
  const topic = topics.find((item) => item.id === topicId);
  if (!topic) {
    return { topics, myVoteIds, error: 'Sujet introuvable.' };
  }
  if (topic.closed) {
    return { topics, myVoteIds, error: 'Le vote de ce sujet est clôturé.' };
  }
  if (topic.archived) {
    return { topics, myVoteIds, error: 'Ce sujet est archivé.' };
  }
  if (myVoteIds.includes(topicId)) {
    return { topics, myVoteIds, error: 'Vous avez déjà voté pour ce sujet.' };
  }
  return {
    topics: topics.map((item) =>
      item.id === topicId ? { ...item, votes: item.votes + 1 } : item
    ),
    myVoteIds: [...myVoteIds, topicId],
    error: null,
  };
}

// US4 : l'organisatrice clôture le vote d'un sujet
export function closeTopic(topics, topicId) {
  return topics.map((item) =>
    item.id === topicId ? { ...item, closed: true } : item
  );
}

// US6 : archive ou désarchive un sujet (réservé à l'organisatrice)
export function archiveTopic(topics, topicId, archived) {
  return topics.map((item) =>
    item.id === topicId ? { ...item, archived } : item
  );
}

// US3 : tri par nombre de votes décroissant, puis par date de création pour les égalités
export function sortByVotes(topics) {
  return [...topics].sort(
    (a, b) => b.votes - a.votes || a.createdAt.localeCompare(b.createdAt)
  );
}

// US5 : filtre par thème (insensible à la casse) ; un thème vide signifie « Tous »
export function filterByTheme(topics, theme) {
  if (!theme) {
    return topics;
  }
  const wanted = theme.toLowerCase();
  return topics.filter((item) => item.theme.toLowerCase() === wanted);
}
