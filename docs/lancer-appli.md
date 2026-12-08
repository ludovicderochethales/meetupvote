# Lancer MeetupVote

MeetupVote est une appli web en HTML, CSS et JavaScript vanilla. Elle n'a aucun framework et aucune dépendance d'exécution : les données sont stockées dans le `localStorage` du navigateur.

## Prérequis

- Node.js 18 ou plus récent (pour `npm`).

## Installation

```bash
npm install
```

## Lancer l'appli

```bash
npm start
```

Ouvrez ensuite <http://localhost:8080> dans votre navigateur.

## Utilisation

- **Proposer un sujet** : cliquez sur « + Proposer », saisissez un titre (120 caractères maximum), choisissez un thème, puis validez.
- **Filtrer** : les boutons Tous, Dev, Test, UX et Data filtrent la liste par thème.
- **Voter** : un bouton « ▲ nombre de votes » par sujet. Un seul vote par navigateur et par sujet. Le vote est anonyme.
- **Trier** : les sujets sont classés du plus voté au moins voté.
- **Mode organisatrice** : cochez « Je suis l'organisatrice » pour afficher les boutons « Clôturer le vote » et « Archiver ».
- **Sujets archivés** : le bouton « Voir les archivés » affiche les sujets archivés, qui ne sont plus votables. « Désarchiver » les remet dans la liste.
- **Exporter** : le bouton « Exporter » télécharge un fichier CSV `meetupvote-AAAA-MM-JJ.csv` avec les colonnes titre, auteur, thème et nombre de votes, du plus voté au moins voté. Le séparateur est « ; » pour s'ouvrir directement dans Excel en français.
- **Thème sombre** : automatique, selon le réglage de votre système.

## Limites connues

- Les données sont locales au navigateur : elles ne sont pas partagées entre les participants.
- Le mode organisatrice repose sur une simple case à cocher, sans authentification.
- Un vote par navigateur : un changement d'appareil ou une navigation privée permet de revoter.

## Réinitialiser les données

Pour revenir aux 8 sujets de démonstration, supprimez les clés `meetupvote.topics` et `meetupvote.mesVotes` du `localStorage` (outils de développement du navigateur, onglet Stockage).
