# LifeFlow

Un calendrier personnel pour organiser sa journée avec une interface simple, en français ou en anglais.

Application React Native, Expo SDK 57 et TypeScript. Cette branche construit la première version locale à partir de la vision produit du projet Master-Calendar.

## Fonctions de cette première version

- Accueil avec fond sombre, carte découverte scientifique et message personnalisable avec un prénom.
- Rendez-vous colorés sur une ligne du temps et bouton d’ajout flottant.
- Vue Jour avec sélection de date, accès à aujourd’hui et navigation entre les jours.
- Vue Semaine du lundi au dimanche avec grille horaire, blocs colorés proportionnels à leur durée, chevauchements côte à côte et repère de l’heure actuelle.
- Zoom de 1× à 5× par pincement sur les grilles Semaine et Mois. Balayer les noms des jours vers la gauche avance de sept jours, vers la droite recule de sept jours. Les flèches conservent leur pas de semaine ou de mois.
- Vue Mois avec pastilles de couleur sur téléphone, petits titres sur grand écran, repère d’aujourd’hui et détail du jour sélectionné.
- Vue Agenda regroupant les rendez-vous à venir par date.
- Recherche dans toutes les dates par titre, lieu, catégorie, notes ou date dans le format choisi. Filtre des tâches à faire, y compris en retard.
- Répétition à la création de 2 à 52 rendez-vous indépendants, par jour, semaine, mois ou année. Les mois courts utilisent leur dernier jour si nécessaire.
- En cas de conflit, suggestion du prochain créneau libre de même durée le même jour pour un rendez-vous unique.
- Copie manuelle depuis un rendez-vous enregistré vers Google Agenda. Le bouton transmet les détails enregistrés par URL à Google, puis il faut confirmer sur Google Agenda. Les modifications ultérieures restent indépendantes.
- Création, modification et suppression de rendez-vous avec lieu facultatif et couleur.
- Validation des dates et horaires ; avertissement lorsque deux rendez-vous se chevauchent.
- Sauvegarde locale des rendez-vous et préférences, avec gestion des erreurs de lecture et d’écriture.
- Thèmes clair/sombre, français/anglais et choix du format d’affichage des dates.
- Textes redimensionnables, boutons nommés pour les lecteurs d’écran et actions accessibles sans glissement obligatoire.

Le projet utilise Expo Router pour la navigation. Les anciens imports vers des écrans absents et les références à des images non publiées ont été remplacés.

Le thème sombre est proposé par défaut pour les nouvelles installations. Un choix de thème déjà enregistré est conservé. Un calendrier exemple permet de découvrir les quatre vues depuis un calendrier vide, avec des rendez-vous aujourd’hui et dans les jours suivants ; ces rendez-vous restent fictifs jusqu’à l’enregistrement explicite d’un formulaire.

Dans la semaine, appuyer sur un bloc ouvre sa fiche complète puis permet de le modifier. Une case horaire vide ouvre la création à cette date et cette heure. Le bouton d’agrandissement affiche des colonnes plus larges, que l’on peut faire défiler horizontalement ; le même bouton revient aux sept jours visibles. Les heures défilent verticalement de minuit à minuit. Le déplacement et le redimensionnement par glissement ne sont pas encore implémentés.

La présentation de la grille s’inspire de la capture fournie et des conventions de [consultation des événements dans Google Calendar](https://support.google.com/calendar/answer/6110849?hl=fr&co=GENIE.Platform%3DAndroid).

Les cartes découvertes proposent trois faits en rotation avec un lien vers leur source sur NASA Science. Le prénom se règle dans les paramètres et reste sur l’appareil.

## Installer et lancer

Prérequis : Node.js 24 LTS avec npm, Git et un environnement Expo compatible avec le SDK 57.

~~~bash
git clone https://github.com/louisleducpro/Master-Calendar.git
cd Master-Calendar
git switch codex/lifeflow-calendar
npm ci
npm start
~~~

La commande de changement de branche suppose que celle-ci a été publiée sur le dépôt distant. Si vous utilisez une archive de cette version, exécutez simplement les commandes d’installation et de lancement dans son dossier.

Suivre les instructions du terminal pour ouvrir l’application sur un appareil ou un émulateur compatible. Le simulateur iOS nécessite macOS et Xcode.

~~~bash
npm run android   # Expo et ouverture sur Android
npm run ios       # Expo et ouverture dans le simulateur iOS
npm run web       # Aperçu dans le navigateur
~~~

Documentation : [installation Expo](https://docs.expo.dev/get-started/set-up-your-environment/) et [référence SDK 57](https://docs.expo.dev/versions/v57.0.0/).

## Tester sur téléphone depuis Codex Cloud

Dans **Edit Environment → HTTP Previews**, ajouter le port **3000** et sélectionner **Apply to this chat**. Depuis le dépôt installé, vérifier la page et son bundle après chaque modification. Cette commande relance Expo si nécessaire.

~~~bash
bash scripts/mobile-preview.sh
~~~

Ouvrir le lien HTTPS privé de l’aperçu 3000 dans le navigateur du téléphone avec le même compte Codex. Garder la page ouverte pendant les modifications. Expo recharge le code automatiquement tant que le serveur et la connexion WebSocket restent actifs. Si le téléphone suspend l’onglet, actualiser la page. Après un redémarrage du cloud, vérifier le serveur et le lien.

Pour installer LifeFlow sur l’écran d’accueil, ouvrir la page principale dans Safari sur iPhone (Partager → Sur l’écran d’accueil) ou Chrome sur Android (⋮ → Ajouter à l’écran d’accueil → Installer si proposé). Le serveur doit rester accessible. Aucune copie hors ligne du code n’est conservée par un service worker.

Pour tester les gestes, ouvrir `/?preview=1` avec un calendrier vide, faire défiler la journée puis passer à Semaine. Glisser verticalement sur les heures, puis toucher les flèches diagonales et glisser horizontalement sur les colonnes agrandies. Vérifier aussi que le bouton Enregistrer est accessible en bas du formulaire.

Cet aperçu utilise la version Web. Les données de test restent dans le navigateur pour cette adresse. Les fonctions natives nécessitent un test distinct sur appareil.

## Journées entières et affichage

Activer « Toute la journée » pour un anniversaire ou une date sans horaire. Les événements de journée entière arrivent en tête des listes et ne bloquent aucun créneau. Dans la grille Semaine, ils disposent de leur propre bandeau. Dans le mois, un trait coloré les distingue des points. La répétition annuelle crée des copies indépendantes. Le 29 février est ramené au 28 les années non bissextiles.

La vue Mois adapte les rangées à la place disponible. Toucher une date puis le résumé au bas de la grille pour ouvrir la journée. Une fois la grille agrandie, glisser en diagonale pour déplacer les deux axes ensemble.

Le stockage local conserve les événements, les réglages et le choix Grille ou Liste. Sur le Web, utiliser le même navigateur, le même profil et la même adresse de site. Effacer les données du site supprime les événements locaux.

## Tâches et catégories

En haut à droite, le calendrier ouvre l’agenda et la liste ouvre « Mes tâches ». Le bouton + ajoute une tâche sans date, avec une durée en minutes (30 par défaut). Le tiroir affiche aussi les tâches déjà placées sur le calendrier. Cocher une tâche planifiée la marque terminée. Les suppressions individuelles ou groupées demandent confirmation et retirent les tâches concernées du calendrier.

Glisser la poignée à gauche de la tâche sur une case de la semaine ou du mois. Depuis les autres vues, la grille hebdomadaire apparaît pendant le geste. Le dépôt propose une date et une heure à confirmer. Toucher le titre permet aussi de les saisir. Dans le mois, la proposition conserve l’heure existante ou utilise 09:00. Si la durée dépasse le temps restant, le début est avancé pour terminer avant minuit.

Les paramètres proposent neuf catégories et permettent d’en créer d’autres. Toucher une catégorie puis une couleur modifie aussi les événements déjà associés. Dans le formulaire, toucher de nouveau la catégorie choisie permet de revenir à une couleur individuelle.

## Reporter un rendez-vous

- Toucher Début ou Fin, faire tourner les heures et les minutes, puis valider avec OK. La modification du début conserve la durée si la journée le permet.
- Maintenir une carte ou un bloc pendant environ une demi-seconde. Glisser verticalement pour ajuster l’heure par pas de cinq minutes, horizontalement pour changer de jour. Sur les cartes Jour et Agenda, 80 points horizontaux correspondent à un jour et 60 points verticaux à une heure.
- Dans la grille Mois, maintenir une case occupée, puis la déposer sur une date. L’heure est conservée. Si plusieurs rendez-vous partagent la date de départ, sélectionner celui à déplacer dans la fenêtre de confirmation.
- Dans les grilles, maintenir le doigt près du bord gauche ou droit pendant environ 650 ms pour passer à la semaine ou au mois voisin. Revenir vers le centre pour arrêter le défilement.
- Au relâchement, toucher le rendez-vous proposé pour confirmer ou Annuler pour garder son horaire. Les changements sur les exemples restent temporaires.

## Vérifier le projet

~~~bash
npm run typecheck
npm run lint
npm test
npx expo-doctor
npx expo export --platform all
~~~

Les tests utilisent le lanceur natif de Node.js et couvrent les règles du calendrier, les chevauchements et la persistance. Un export vérifie la construction des bundles ; il ne remplace pas un test sur Android ou iOS.

## Données et limites actuelles

Les données sont conservées dans AsyncStorage sur l’appareil. Il n’existe pas encore de compte, de sauvegarde distante ni de synchronisation entre appareils. La désinstallation ou l’effacement du stockage peut supprimer les données.

- Les rendez-vous se déroulent sur une seule journée, avec une fin postérieure au début.
- La date et les heures sont locales : les créneaux restent des heures civiles, sans adaptation automatique lors d’un changement de fuseau horaire.
- Les dates complètes suivent le format choisi dans les paramètres (JJ/MM/AAAA ou AAAA-MM-JJ), y compris dans la recherche et la saisie. Les heures utilisent HH:mm sur 24 heures.
- Les notifications, groupes, fonctions de suivi sportif et nutritionnel et abonnements sont prévus pour des étapes ultérieures.
- Les interfaces mobiles et leur accessibilité doivent être validées sur appareils réels avant toute diffusion.

En cas d’erreur de chargement, l’application conserve le contenu stocké et propose de réessayer. Elle ne réinitialise pas silencieusement le calendrier.

## Structure

~~~text
src/
├── app/          # Routes : planning, rendez-vous et paramètres
├── components/   # Éléments d’interface et palettes
├── data/         # Lecture et écriture du stockage local
├── domain/       # Types, dates, validation et chevauchements
├── i18n/         # Textes français et anglais
├── state/        # Chargement et mutations persistantes
└── utils/        # Formats d’affichage
tests/           # Tests du calendrier et du stockage
~~~

## Suite du projet

La [vision originale](VISION.md) est conservée. Les [spécifications](SPECIFICATIONS.md) proposent les étapes et critères d’acceptation. Les [idées priorisées](IDEES.md) présentent les ajouts proposés : rappels, récurrences, recherche et sauvegarde exportable.

Les vues Semaine et Mois partagent la même sélection de date que la vue Jour. La semaine commence le lundi dans les deux langues. Après ajout ou modification d’un rendez-vous, l’application retrouve le type de vue utilisé et la grille hebdomadaire se place près du créneau enregistré. Les onglets passent sur deux rangées lorsque le texte est agrandi.

Lire [AGENTS.md](AGENTS.md) avant de modifier les dépendances ou l’architecture.

## Licence

Le dépôt contient une [licence MIT](LICENSE). Conserver les mentions de copyright existantes.
