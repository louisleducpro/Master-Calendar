# LifeFlow

Un calendrier personnel pour organiser sa journée avec une interface simple, en français ou en anglais.

Application React Native, Expo SDK 57 et TypeScript. Cette branche construit la première version locale à partir de la vision produit du projet Master-Calendar.

## Fonctions de cette première version

- Accueil avec fond sombre, carte découverte scientifique et message personnalisable avec un prénom.
- Rendez-vous colorés sur une ligne du temps et bouton d’ajout flottant.
- Vue Jour avec sélection de date, accès à aujourd’hui et navigation entre les jours.
- Vue Semaine du lundi au dimanche avec grille horaire, blocs colorés proportionnels à leur durée, chevauchements côte à côte et repère de l’heure actuelle.
- Zoom horizontal pour lire les titres sur téléphone et alternative Semaine en liste.
- Vue Mois avec pastilles de couleur sur téléphone, petits titres sur grand écran, repère d’aujourd’hui et détail du jour sélectionné.
- Vue Agenda regroupant les rendez-vous à venir par date.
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
- Les formulaires utilisent AAAA-MM-JJ pour les dates et HH:mm sur 24 heures pour les horaires ; le format préféré s’applique à la consultation.
- Les événements récurrents, notifications, groupes, tâches, sport, nutrition et abonnements sont prévus pour des étapes ultérieures.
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
