# LifeFlow — Spécifications et étapes de réalisation

> Document de travail proposé à partir de la vision du dépôt Master-Calendar. Les fonctions ci-dessous sont des objectifs à développer et à vérifier, pas une liste de fonctions déjà livrées.

## 1. Objectif

Créer une application mobile d’organisation quotidienne claire, accessible et rassurante, notamment pour les personnes âgées. Le calendrier personnel constitue le premier usage. Les fonctions collectives et les modules complémentaires sont ajoutés progressivement après validation de cette base.

Socle du projet : React Native, Expo et TypeScript strict. Plateformes prioritaires : Android et iOS. La prise en charge du Web sera évaluée séparément.

## 2. Point de départ constaté

Au commit `8403203`, le dépôt publie le point d’entrée, la configuration, les dépendances et un texte décrivant la vision produit.

- `App.tsx` référence des écrans et contextes dans un dossier `src/` absent.
- `app.json` référence des images dans un dossier `assets/` absent.
- Aucun fonctionnement du calendrier n’a pu être validé à partir du dépôt publié.
- `AGENTS.md` demande Expo Router, tandis que `App.tsx` utilise actuellement une sélection d’écran avec un état React et que `expo-router` n’est pas déclaré dans les dépendances.

Avant de recréer les fichiers manquants, vérifier s’ils existent dans le projet original et les récupérer si possible. Si aucune source n’est disponible, reconstruire une première version selon le périmètre suivant, en signalant ce choix dans le compte rendu.

## 3. Première version : calendrier personnel local

### Parcours principal

L’utilisateur ouvre l’application sur la journée actuelle, ajoute un rendez-vous, le retrouve dans son planning, le modifie et peut le supprimer. Ses rendez-vous et ses préférences restent présents après fermeture puis réouverture de l’application.

### Accueil et navigation

- Vue Jour par défaut, avec accès à aujourd’hui, demain et après-demain.
- Sélection d’une autre date et retour explicite à aujourd’hui.
- Vue Agenda listant les événements à venir, regroupés par date.
- Accès aux paramètres et bouton d’ajout d’événement visible et nommé.
- État vide explicite lorsqu’une journée ne contient aucun événement.
- Annulation d’un formulaire sans modification des données existantes.

### Événements

Champs de la première version :

| Champ | Règle |
| --- | --- |
| Identifiant | Unique et stable pendant les modifications |
| Titre | Obligatoire après suppression des espaces de début et de fin |
| Date | Date civile locale au format de stockage `YYYY-MM-DD` |
| Début et fin | Heures locales au format de stockage `HH:mm` |
| Lieu | Facultatif |
| Catégorie et couleur | Facultatives ; la couleur ne porte jamais seule une information |
| Origine | `personal` dans cette première version |

Le format de stockage reste indépendant de la langue d’affichage. La première version couvre les événements d’une seule journée : la fin doit être strictement postérieure au début. Les événements sur plusieurs jours, les récurrences et les changements de fuseau horaire ne sont pas pris en charge dans cette étape et doivent être documentés comme limites.

- Créer, consulter, modifier et supprimer un événement.
- Demander confirmation avant une suppression, avec possibilité d’annuler.
- Trier les événements par heure de début, puis par heure de fin et identifiant pour stabiliser l’affichage.
- Filtrer la vue Jour selon la date sélectionnée.
- Éviter les conversions UTC implicites lors du stockage d’une date civile.
- Actualiser la notion d’aujourd’hui lors du retour au premier plan après un changement de jour.

### Chevauchements

Deux événements de même date se chevauchent lorsque `debutA < finB` et `debutB < finA`. Deux créneaux consécutifs, par exemple 10 h–11 h et 11 h–12 h, ne se chevauchent pas. Lors d’une modification, exclure l’événement modifié de la comparaison.

Afficher un avertissement compréhensible en permettant de continuer ou de revenir au formulaire. Dans la vue Jour, conserver des cartes lisibles avec leurs horaires explicites, y compris en cas de chevauchement. Une liste verticale convient à cette première version.

### Sauvegarde locale

- Sauvegarder événements et préférences sur l’appareil avec une version du schéma de données.
- Attendre la fin du chargement initial avant toute sauvegarde automatique.
- Ne pas remplacer silencieusement des données illisibles par une liste vide.
- En cas d’échec de lecture ou d’écriture, afficher un message et proposer de réessayer ; une modification non enregistrée ne doit pas être présentée comme définitivement sauvegardée.
- Documenter que les données ne sont pas synchronisées entre appareils et peuvent être perdues lors d’une désinstallation ou d’un effacement du stockage.

### Préférences et langues

- Français et anglais, avec traductions de tous les textes visibles, erreurs et confirmations compris.
- Phrases complètes traduites, sans assemblage grammatical mot par mot.
- Thème clair et sombre, mémorisé localement.
- Formats de date `JJ/MM/AAAA` et `AAAA-MM-JJ`.
- Libellés courts localisés, par exemple « Lun 22 » et « Mon 22 ».
- Changer de langue ou de thème conserve les événements et la date consultée.

### Accessibilité et présentation

- Zones tactiles d’au moins 48 × 48 unités logiques comme objectif de conception.
- Textes redimensionnables, contraste lisible et absence de texte tronqué sur les actions principales.
- Libellés accessibles pour les boutons composés uniquement d’une icône.
- Utilisation possible avec VoiceOver et TalkBack, sans dépendre d’un geste de glissement.
- Panneaux coulissants possibles pour les choix courts, avec action explicite pour fermer et annuler.
- Vérifier le formulaire avec le clavier ouvert et sur un petit écran.

### Critères d’acceptation de la première version

- [ ] L’application se lance sur Android et iOS sans référence à un module ou une image absent.
- [ ] Un rendez-vous créé apparaît à la bonne date avec les bons horaires.
- [ ] Il reste identique après fermeture et réouverture.
- [ ] La modification conserve l’identifiant et ne crée aucun doublon.
- [ ] Annuler une modification ou une suppression laisse l’événement intact.
- [ ] Un titre vide, une date invalide ou une fin antérieure ou égale au début sont refusés avec un message traduit.
- [ ] Le chevauchement déclenche un avertissement sans empêcher un enregistrement explicitement confirmé.
- [ ] Deux rendez-vous consécutifs ne déclenchent aucun avertissement.
- [ ] Les changements de mois, d’année et les jours d’année bissextile sont correctement traités.
- [ ] Préférences et données restent cohérentes après redémarrage.
- [ ] Un échec de stockage ne provoque pas de perte silencieuse des données.
- [ ] Les actions principales sont utilisables avec lecteur d’écran et texte agrandi.
- [ ] Les contrôles de types et de lint passent ; les vérifications sur appareils sont rapportées séparément.

## 4. Étapes suivantes

| Étape | Contenu | Condition pour passer à la suivante |
| --- | --- | --- |
| 1 — Calendrier local | Périmètre et critères ci-dessus | Parcours complet validé, sauvegarde comprise |
| 2 — Organisation personnelle | Vues Semaine et Mois, To-Do List, report de tâches, conversion en événement ; carte découverte facultative | Navigation cohérente et absence de duplication lors des conversions |
| 3 — Collaboration | Comptes, groupes famille/amis/aidants, invitations, participations, listes partagées | Permissions vérifiées côté serveur et synchronisation fiable |
| 4 — Rendez-vous et classes | Propositions de créneaux, réservations, diffusion à une classe | Réservation concurrente et rôles de publication validés |
| 5 — Modules et monétisation | Sport, nutrition, Premium et publicités récompensées | Règles d’accès définies et achats/restauration testés en environnement de test |

Les rappels par notification, les tâches récurrentes et les événements récurrents nécessitent chacun des règles et des scénarios spécifiques avant leur réalisation.

## 5. Décisions à prendre avant la collaboration

- Choisir le serveur, la base de données et le mode de connexion des comptes.
- Définir les rôles : propriétaire, membre, enseignant, élève et, si nécessaire, aidant.
- Définir précisément ce que chaque rôle peut lire, créer, modifier et supprimer.
- Conserver événements et listes privés par défaut ; demander un choix explicite de partage.
- Prévoir l’expiration et la révocation des invitations ainsi que le départ d’un groupe.
- Définir les règles de conflit hors ligne : modifications simultanées, suppressions et reconnexion.
- Empêcher la réservation simultanée d’un même créneau par une vérification atomique côté serveur.
- Prévoir la suppression du compte et le devenir de ses éléments partagés.

## 6. Décisions à prendre avant la monétisation

- Définir quelles fonctions restent gratuites et les limites éventuelles des groupes.
- Préciser la durée et la portée d’un accès obtenu par publicité.
- Prévoir les cas de publicité indisponible, interrompue ou déjà récompensée.
- Définir les droits Premium, leur restauration et leur comportement hors ligne.
- Préserver l’accès aux événements et tâches personnels lorsque l’abonnement se termine.

## 7. Organisation et documentation

Suivre les consignes de `AGENTS.md`, notamment pour Expo Router et les versions Expo. Séparer écrans, composants, logique de dates, stockage, traductions et types. Ne pas créer d’interfaces vides pour donner l’impression que les fonctions futures existent déjà.

Le README présente le projet, son état réel, l’installation et les commandes vérifiées. Ce document conserve les objectifs et critères de réalisation. Une checklist de validation distingue les tests automatisés, les contrôles sur appareils et les points encore non vérifiés.
