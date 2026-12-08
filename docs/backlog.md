# Backlog MeetupVote

Source : notes de la réunion de lancement (Marie, Karim, Sofia, Tom).
Priorisation : MoSCoW (Must, Should, Could, Won't).

## Vue d'ensemble

| # | User story | Priorité |
|---|---|---|
| US1 | Proposer un sujet | Must |
| US2 | Voter anonymement pour un sujet (1 vote par personne et par sujet) | Must |
| US3 | Trier les sujets par nombre de votes | Must |
| US4 | Clôturer un vote | Must |
| US5 | Filtrer les sujets par thème | Should |
| US6 | Archiver un sujet | Should |

Hors backlog pour l'instant (décision métier requise, voir plus bas) : voir qui a voté, export pour le programme.

---

## US1 : Proposer un sujet

**En tant que** membre de la communauté,
**je veux** proposer un sujet pour un prochain meetup,
**afin de** faire remonter les thèmes qui m'intéressent.

**Priorité : Must**

**Critères d'acceptation**

```gherkin
Scénario : proposition d'un sujet valide
  Étant donné que je suis sur la page de proposition de sujets
  Quand je saisis un titre et je choisis un thème
  Et que je valide la proposition
  Alors le sujet apparaît dans la liste des sujets ouverts au vote
  Et il ne me demande aucun compte ni inscription

Scénario : titre manquant
  Étant donné que je suis sur la page de proposition de sujets
  Quand je valide la proposition sans saisir de titre
  Alors un message d'erreur explicite s'affiche près du champ titre
  Et le sujet n'est pas créé
```

---

## US2 : Voter anonymement pour un sujet

**En tant que** membre de la communauté, utilisant souvent mon téléphone pendant les pauses,
**je veux** voter pour les sujets proposés de manière anonyme, sans créer de compte,
**afin de** exprimer mon avis sans crainte d'être jugé.

**Priorité : Must**

**Critères d'acceptation**

```gherkin
Scénario : vote sur mobile sans compte
  Étant donné que je consulte un sujet ouvert au vote depuis mon téléphone
  Quand j'appuie sur le bouton « Voter »
  Alors mon vote est enregistré
  Et le compteur de votes du sujet augmente de 1
  Et aucune information permettant de m'identifier n'est affichée

Scénario : un seul vote par personne et par sujet
  Étant donné que j'ai déjà voté pour un sujet
  Quand je tente de voter à nouveau pour ce même sujet
  Alors mon second vote n'est pas comptabilisé
  Et un message m'indique que j'ai déjà voté pour ce sujet

Scénario : vote sur un sujet clôturé
  Étant donné qu'un vote a été clôturé par l'organisatrice
  Quand je consulte ce sujet
  Alors le bouton « Voter » est désactivé
```

---

## US3 : Trier les sujets par nombre de votes

**En tant que** membre de la communauté,
**je veux** voir les sujets classés par nombre de votes,
**afin de** repérer rapidement les sujets les plus plébiscités.

**Priorité : Must**

**Critères d'acceptation**

```gherkin
Scénario : tri décroissant par défaut
  Étant donné que plusieurs sujets ont des nombres de votes différents
  Quand j'ouvre la liste des sujets
  Alors les sujets sont affichés du plus voté au moins voté

Scénario : mise à jour après un vote
  Étant donné que la liste des sujets est affichée
  Quand un vote est enregistré sur un sujet en bas de liste
  Alors ce sujet remonte à sa nouvelle position selon son nombre de votes

Scénario : égalité de votes
  Étant donné que deux sujets ont le même nombre de votes
  Quand j'ouvre la liste des sujets
  Alors ces deux sujets sont affichés dans un ordre stable et prévisible (par exemple date de création)
```

---

## US4 : Clôturer un vote

**En tant qu'** organisatrice (Marie),
**je veux** clôturer le vote d'un sujet,
**afin de** figer le résultat avant la préparation du prochain meetup.

**Priorité : Must**

**Critères d'acceptation**

```gherkin
Scénario : clôture d'un vote par l'organisatrice
  Étant donné que je suis connectée en tant qu'organisatrice
  Et que je consulte un sujet ouvert au vote
  Quand je clôture le vote de ce sujet
  Alors le sujet est marqué comme clôturé
  Et plus aucun vote n'est accepté sur ce sujet

Scénario : accès réservé à l'organisatrice
  Étant donné que je suis un membre qui n'est pas organisatrice
  Quand je consulte un sujet ouvert au vote
  Alors le bouton « Clôturer le vote » n'est pas affiché

Scénario : conservation du résultat
  Étant donné qu'un vote a été clôturé
  Quand je consulte la liste des sujets
  Alors le nombre de votes final reste visible et ne change plus
```

---

## US5 : Filtrer les sujets par thème

**En tant que** membre de la communauté,
**je veux** filtrer les sujets par thème (dev, test, UX, data…),
**afin de** ne voir que les sujets qui me concernent.

**Priorité : Should**

**Critères d'acceptation**

```gherkin
Scénario : filtre par thème
  Étant donné que des sujets de plusieurs thèmes existent
  Quand je sélectionne le thème « test »
  Alors seuls les sujets du thème « test » sont affichés
  Et ils restent triés par nombre de votes

Scénario : retour à la liste complète
  Étant donné que le filtre « test » est actif
  Quand je désélectionne le filtre
  Alors tous les sujets sont à nouveau affichés

Scénario : aucun sujet dans le thème
  Étant donné qu'aucun sujet n'existe pour le thème « data »
  Quand je sélectionne le thème « data »
  Alors un message indique qu'aucun sujet ne correspond à ce filtre
```

---

## US6 : Archiver un sujet

**En tant qu'** organisatrice (Marie),
**je veux** archiver un sujet,
**afin de** retirer de la vue les sujets qui ne seront pas retenus, sans les supprimer.

**Priorité : Should**

**Critères d'acceptation**

```gherkin
Scénario : archivage d'un sujet
  Étant donné que je suis connectée en tant qu'organisatrice
  Quand j'archive un sujet
  Alors ce sujet n'apparaît plus dans la liste par défaut
  Et il reste accessible dans une vue « Archivés »

Scénario : sujet archivé non votable
  Étant donné qu'un sujet est archivé
  Quand un membre consulte ce sujet
  Alors aucun vote n'est possible

Scénario : désarchivage
  Étant donné qu'un sujet est archivé
  Quand l'organisatrice le désarchive
  Alors il réapparaît dans la liste par défaut avec ses votes d'origine
```

---

## Exigences transverses

- Interface pensée mobile d'abord (Sofia : usage principal sur téléphone pendant les pauses).
- Accessibilité WCAG AA obligatoire.
- Aucun compte utilisateur.

---

## Incohérences relevées

1. **Votes anonymes vs « afficher qui a voté »** : Marie demande des votes anonymes, Karim propose d'afficher les votants pour relancer ceux qui ne votent jamais. Les deux exigences s'excluent.
2. **Pas de compte vs « 1 seul vote par personne »** : sans compte, il faut un moyen d'identifier une personne (cookie, stockage local, adresse IP, etc.). Chaque solution a des limites (changement d'appareil, navigation privée, partage d'IP).
3. **« Clôturer » vs « archiver »** : les deux mettent fin à l'exposition d'un sujet, mais les effets sur le vote et la visibilité ne sont pas définis.
4. **Deadline « dans 3 semaines »** : s'agit-il de la date de fin des votes (fermeture automatique) ou de la date du prochain meetup ? Rien n'est précisé sur une fermeture automatique.
5. **Export « à voir »** : besoin non tranché, donc non priorisé dans le backlog.
6. **Organisatrice sans compte** : si aucun compte n'existe, comment Marie s'authentifie-t-elle pour clôturer ou archiver ?

## Questions à poser au métier

1. Préférez-vous des votes strictement anonymes, ou la visibilité des votants (pour relances) est-elle acceptable ? Si oui, pour qui ?
2. Comment garantir « 1 vote par personne » sans compte : accepte-t-on qu'un changement d'appareil permette de revoter ?
3. Quelle différence attendez-vous entre clôturer et archiver ? Un sujet archivé peut-il être réouvert ?
4. La « deadline dans 3 semaines » correspond-elle à une fermeture automatique des votes ? Qui décide de la date du meetup ?
5. La liste des thèmes est-elle fixe (dev, test, UX, data…) ou peut-elle être étendue par l'organisatrice ?
6. Tout le monde peut-il proposer un sujet, sans modération préalable ? Faut-il prévoir un moyen de signaler un contenu abusif ?
7. Quel format d'export est attendu (CSV, impression, autre) et pour quel usage précis ?
8. Comment Marie s'authentifie-t-elle pour les actions d'organisatrice, si aucun compte n'est créé ?
