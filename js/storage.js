// Accès au localStorage du navigateur : seul fichier qui lit ou écrit les données

const TOPICS_KEY = 'meetupvote.topics';
const MY_VOTES_KEY = 'meetupvote.mesVotes';
const ORGANIZER_KEY = 'meetupvote.organisatrice';

// Lit une valeur JSON ; renvoie la valeur par défaut si rien n'est stocké ou si le JSON est invalide
function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    console.warn(`Lecture impossible pour ${key}`, error);
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadTopics() {
  return readJson(TOPICS_KEY, []);
}

export function saveTopics(topics) {
  writeJson(TOPICS_KEY, topics);
}

// Identifiants des sujets pour lesquels ce navigateur a déjà voté
export function loadMyVotes() {
  return readJson(MY_VOTES_KEY, []);
}

export function saveMyVotes(topicIds) {
  writeJson(MY_VOTES_KEY, topicIds);
}

export function isOrganizer() {
  return localStorage.getItem(ORGANIZER_KEY) === 'oui';
}

export function setOrganizer(value) {
  if (value) {
    localStorage.setItem(ORGANIZER_KEY, 'oui');
  } else {
    localStorage.removeItem(ORGANIZER_KEY);
  }
}
