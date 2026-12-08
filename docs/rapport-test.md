# Rapport de test exploratoire : MeetupVote

- Date : 2026-12-08
- Cible : http://localhost:8080/index.html (Chromium, Playwright MCP)
- Périmètre : chaque critère Gherkin de `docs/backlog.md` (US1 à US6) et cas limites.
- Méthode : scénarios Playwright exécutés via le MCP, avec un `localStorage` vidé avant chaque scénario.
- Gravités : **Bloquant**, **Élevé**, **Moyen**, **Faible**, ou **—** si aucun défaut.

## Légende des conditions de test

- **C3.2, C3.3, C5.3** : les données ont été modifiées dans le `localStorage` pour créer la situation (score à 9 votes, suppression des sujets « Data »). Ce sont des données de test, pas des actions utilisateur.
- **C4.1** : `window.confirm` a été remplacé par `() => true` avant le clic, car la boîte native bloquait le MCP. Le dialogue de confirmation existe bien dans l'appli.

## Résultats par critère

| Critère | Résultat | Preuve | Gravité |
|---|---|---|---|
| **US1 C1.1** : proposition valide apparaît dans la liste, sans compte | OK | Sujet « Sujet de test C1 » présent, dialogue fermé, statut « Sujet proposé. Il apparaît dans la liste. », aucun mot « connexion/inscription/pseudo » sur la page | — |
| **US1 C1.2** : titre manquant, erreur et sujet non créé | OK | Erreur « Le titre est obligatoire. », `aria-invalid="true"`, dialogue toujours ouvert, nombre de sujets inchangé (8) | — |
| **US2 C2.1** : vote sur mobile sans compte, compteur +1, aucune identité affichée | OK | Viewport 390 px : 15 → 16 votes, statut « Merci, votre vote est enregistré. », bouton 76×72 px, aucun mot « auteur/pseudo/email » | — |
| **US2 C2.2** : double vote non comptabilisé, avec message | **Partiel** | Deux clics forcés sur le bouton désactivé : compteur reste 16, vote conservé après rechargement. **Le message « Vous avez déjà voté » n'est pas visible** : le texte n'existe que dans `aria-label`, le bouton affiche seulement « ▲ 16 ». | **Moyen** |
| **US2 C2.3** : vote impossible sur sujet clôturé, bouton désactivé | OK | Bouton désactivé, compteur figé à 12, état « Vote clôturé » conservé après rechargement | — |
| **US3 C3.1** : tri du plus voté au moins voté | OK | Compteurs : [15, 12, 11, 9, 8, 7, 5, 4] | — |
| **US3 C3.2** : sujet remonte après un vote | OK | Sujet à 9 votes (position 4) passe à 10 votes (position 3) | — |
| **US3 C3.3** : égalité, ordre stable | OK | Deux sujets à 9 votes : « RAG… » (position 3) avant « Modèles… » (position 4), créé plus tôt | — |
| **US4 C4.1** : l'organisatrice clôture un vote | OK | Statut « Vote clôturé. », carte « Vote clôturé », bouton désactivé, compteur 12 | — |
| **US4 C4.2** : bouton de clôture absent pour un membre | OK | 0 bouton « Clôturer le vote de… » sans case cochée (8 avec la case cochée) | — |
| **US4 C4.3** : résultat figé et conservé | OK | Après rechargement : sujet toujours clôturé, compteur 12 | — |
| **US5 C5.1** (Should) : filtre par thème | OK | Filtre « Test » : 2 sujets (12 puis 8 votes), triés | — |
| **US5 C5.2** (Should) : retour à la liste complète | OK | 8 sujets, bouton « Tous » en `aria-pressed="true"` | — |
| **US5 C5.3** (Should) : message si aucun sujet dans le thème | OK | « Aucun sujet dans ce thème. » visible (thème « Data » vidé) | — |
| **US6 C6.1** (Should) : archiver un sujet | **Non implémenté** | 0 bouton « archiver » pour l'organisatrice | **Moyen** |
| **US6 C6.2 et C6.3** (Should) : sujet archivé non votable, désarchivage | **Non implémenté** | Dépend de C6.1 | **Moyen** |

## Cas limites

| Cas | Résultat | Preuve | Gravité |
|---|---|---|---|
| Titre vide | OK | Message « Le titre est obligatoire. » | — |
| Espaces seuls (`"      "`) | OK | Traités comme vides, même message | — |
| 300 caractères | **Partiel** | Le champ s'arrête à 120 caractères (`maxlength`) sans message ; le sujet est créé avec 120 caractères. L'utilisateur ne sait pas que son texte a été tronqué. | **Faible** |
| Emojis et accents (`🎉 IA & émojis 🚀 « test » 100%`) | OK | Enregistré, affiché, présent après rechargement | — |
| Double vote | Voir C2.2 | Compteur inchangé, mais message invisible | **Moyen** |
| `<script>alert(1)</script>` | OK | Affiché comme texte, 0 balise `<script>` dans les cartes, 0 alerte, identique après rechargement | — |

## Autres observations

| Observation | Preuve | Gravité |
|---|---|---|
| `favicon.ico` absent : erreur 404 au chargement | Erreur console `favicon.ico` 404 | **Faible** |
| Un vote par navigateur : effacer le `localStorage` permet de revoter | Non testé directement ; conséquence du stockage local, déjà signalée dans `docs/lancer-appli.md` | **Moyen** |
| Mode sombre et rendu visuel | Non testés ici (voir revue d'accessibilité) | — |

## Synthèse

- **Critères Must (US1 à US4)** : 10 critères sur 11 OK. Le message de double vote est le seul écart.
- **Should** : filtres OK, archivage non implémenté.
- **Défauts à traiter en priorité** : message de double vote invisible (Moyen), archivage absent (Moyen), troncature silencieuse à 120 caractères (Faible), favicon 404 (Faible).
