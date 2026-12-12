Vision globale et objectifs de l'application
L'application est une application mobile multiplateforme développée avec React Native, Expo et TypeScript, conçue pour offrir une organisation quotidienne claire, fluide et rassurante. Une attention particulière est portée à l'accessibilité et au confort des personnes âgées, tout en restant complète et pertinente pour les familles, les groupes d'amis, les professionnels ou les enseignants.

L'interface privilégie la simplicité, la lisibilité et la prévisibilité : des textes bien contrastés, une typographie claire, des zones tactiles larges et bien espacées, des écrans aérés sans surcharge visuelle et une navigation intuitive où chaque action reste évidente.

Identité visuelle, thèmes et fenêtres glissantes
L'application propose un mode clair et un mode sombre, avec un contraste marqué afin de faciliter la lecture selon l'éclairage ambiant et la sensibilité visuelle de chacun. Le choix du thème est mémorisé localement sur l'appareil.

L'utilisateur peut également choisir sa langue entre le français et l'anglais, ainsi que son format de date préféré (par exemple jour/mois/année ou année-mois-jour). Toutes ces préférences sont conservées localement d'une session à l'autre.

Pour éviter les écrans trop longs, encombrés ou intimidants, le paramétrage et les choix d'options s'appuient sur des fenêtres glissantes (sélections horizontales fluides ou panneaux coulissants compacts) : choix de la langue, du format de date, des plages horaires, des créneaux de rendez-vous, des couleurs d'événements ou des catégories. Seules quelques options visibles et bien espacées apparaissent à la fois, ce qui allège la lecture et limite les erreurs de manipulation.

Pour garantir une traduction naturelle et fidèle dans chaque langue, l'application repose sur des phrases complètes plutôt que sur de la concaténation mot à mot, évitant ainsi les tournures grammaticalement maladroites. Les étiquettes de jours utilisent un format court et universel sur trois lettres accompagné du numéro du jour (comme « Lun 22 » en français ou « Mon 22 » en anglais), avec une mise en forme propre de la majuscule et sans ponctuation parasite.

Écran d'accueil, vues du calendrier et gestion des événements
L'écran d'accueil constitue le point d'entrée principal. Il comprend un en-tête épuré donnant accès aux paramètres, un message d'accueil personnalisé et un accès rapide vers la To-Do List du jour. Une carte « Fun Fact » ou découverte scientifique propose un court encart informatif et accessible pour ponctuer la journée d'une note culturelle ou curieuse.

La navigation temporelle s'articule autour de quatre vues complémentaires :

La vue Jour (affichée par défaut) : elle propose un accès rapide aux jours proches (aujourd'hui, demain, après-demain) avec des libellés courts et un titre de section qui s'adapte automatiquement à la date choisie et à la langue active (par exemple « Planning d'aujourd'hui » ou « Today's Schedule »), accompagné de la chronologie des événements de la journée.

La vue Semaine : elle offre une vision sur sept jours avec navigation d'une semaine à l'autre, mise en évidence du jour actuel et de la date sélectionnée, et repères visuels indiquant les journées contenant des événements.

La vue Mois : elle présente une grille mensuelle classique permettant de naviguer de mois en mois, d'identifier rapidement le jour en cours, de repérer les jours comportant des événements et de sélectionner une date pour en consulter le détail.

La vue Liste (ou Agenda) : elle regroupe les événements de manière chronologique par date afin de parcourir facilement les rendez-vous à venir.

Chaque événement rassemble les informations essentielles : un identifiant unique, un titre, une date, une heure de début et une heure de fin, un lieu facultatif, une catégorie éventuelle, son origine (personnel, groupe, rendez-vous ou classe) et une couleur distinctive affichée sur le bord de la carte pour faciliter le repérage visuel. Les événements sont enregistrés localement sur l'appareil, triés par ordre chronologique, filtrés selon la date consultée et peuvent être ajoutés via le bouton d'action principal (« + »), modifiés ou supprimés.

Gestion des chevauchements d'événements :
Lorsque deux événements se superposent sur une même plage horaire, l'application le détecte et en informe clairement l'utilisateur lors de la création ou de la modification (sans le bloquer de force). Dans la chronologie, l'affichage évite d'écraser les textes ou de réduire les cartes à une taille illisible : les créneaux qui se chevauchent sont regroupés ou présentés de manière ordonnée et aérée avec un repère visuel explicite sur leurs horaires afin de rester parfaitement lisibles.

Groupes d'amis, cercle familial, rendez-vous et classes d'élèves
L'application intègre une dimension sociale et collaborative pensée pour rester simple, rassurante et facile à utiliser, même pour les personnes peu à l'aise avec le numérique :

Création et gestion de groupes (Amis, Famille, Aidants) :

L'utilisateur peut créer des groupes restreints (par exemple « Famille », « Amis de rando », « Voisins ») et y inviter ses proches de manière intuitive via un code simple, un lien ou un QR code lisible.

Chaque groupe dispose d'un espace dédié où l'on visualise facilement les membres, leurs disponibilités partagées (selon les permissions choisies par chacun) et les événements communs.

Événements partagés : un membre peut proposer une sortie, un repas ou un rendez-vous au groupe. Chacun peut indiquer sa présence (« Je participe », « Peut-être », « Absent ») en un seul appui large, et l'événement s'ajoute automatiquement dans le planning personnel des participants.

Partage d'événements pour la prise de rendez-vous :

L'utilisateur peut proposer une sélection de créneaux libres ou de disponibilités (par exemple deux ou trois horaires possibles) plutôt que d'échanger de longs messages.

L'invité consulte ces créneaux lisiblement, choisit celui qui lui convient en un appui large, et le rendez-vous confirmé s'ajoute automatiquement au planning des deux parties, sans exposer l'ensemble de l'agenda personnel.

Partage vers une classe d'élèves (ou groupe de suivi) :

Un enseignant, formateur ou référent peut créer un espace « Classe / Groupe » accessible via un code court pour diffuser des dates et repères importants (échéances, contrôles, sorties, consignes ou événements du calendrier).

Les éléments diffusés apparaissent dans le calendrier des élèves ou membres concernés avec une couleur ou un repère distinctif afin de distinguer clairement le cadre collectif de l'organisation personnelle.

Listes coopératives en temps réel :

En complément de la To-Do List personnelle, l'application permet de créer des listes partagées et coopératives rattachées à un groupe, un événement ou un projet collectif (courses communes, préparation d'un repas, affaires à prévoir, tâches d'entraide).

Chaque membre peut ajouter un élément, se l'attribuer pour éviter les doublons et le cocher une fois réalisé, avec des repères visuels simples (initiales ou couleur) et un historique clair des éléments terminés.

Respect de la vie privée :

Le partage reste toujours maîtrisé : un événement ou une liste reste strictement privé par défaut, et n'est visible par un groupe ou une classe que si l'utilisateur choisit explicitement de le partager.

To-Do List personnelle et modules Sport & Nutrition
Au-delà du calendrier et des fonctions collaboratives, l'application intègre des outils quotidiens simples et concrets :

La To-Do List et les rappels du quotidien : accessible directement depuis l'en-tête, elle permet de noter des tâches rapides, des rappels simples (hydratation, démarches, courses, petits objectifs) ou des actions récurrentes. Elle propose des cases à cocher larges, une validation visuelle nette, le report facile d'une tâche non terminée et la possibilité de convertir une tâche en événement planifié à une heure précise.

Le module Sport : il permet de suivre l'activité physique (marche, course, renforcement musculaire, mobilité ou étirements), de fixer des repères simples et d'intégrer directement des séances au planning.

Le module Nutrition : il aide à suivre les repas et les grands repères nutritionnels de la journée (apports énergétiques, macronutriments, hydratation) ainsi que des fiches pratiques sur les aliments courants, sans complexité excessive.

Modèle économique freemium hybride
L'application repose sur un modèle freemium hybride combinant abonnement et publicité :

Accès gratuit de base : les fonctions essentielles d'organisation (calendrier, gestion des événements, To-Do List personnelle, ainsi que la participation ou la création d'un premier cercle collaboratif) restent accessibles gratuitement.

Déblocage par publicité des modules avancés : les modules à forte valeur ajoutée comme le Sport et la Nutrition (ainsi que certaines options avancées de groupes, de rendez-vous, de classes ou de listes coopératives multiples) peuvent être utilisés sans abonnement par les utilisateurs gratuits après le visionnage d'une ou deux publicités.

Abonnement Premium : les abonnés bénéficient d'un accès immédiat, illimité et sans aucune interruption publicitaire à l'ensemble des modules et fonctionnalités de l'application.

Ce fonctionnement permet à chacun de découvrir et d'utiliser gratuitement toute la valeur de l'application, favorise le partage avec les proches ou les groupes, et crée une incitation naturelle à passer à l'abonnement pour les utilisateurs réguliers recherchant plus de confort.

Contraintes techniques et qualité du code
Le projet est structuré de manière modulaire afin de séparer clairement l'interface, les feuilles de styles, la logique de dates, les traductions, les types de données et les états globaux (thème, préférences, événements, tâches, groupes/classes/rendez-vous, abonnement). Les fichiers sont découpés par grandes sections (« régions ») pour rester lisibles, propres et faciles à maintenir.

Les données personnelles de base sont sauvegardées localement pour garantir un fonctionnement fluide et immédiat, tandis que les fonctionnalités collaboratives (groupes, listes coopératives, propositions de créneaux, classes) s'appuient sur une synchronisation en ligne avec gestion du mode hors-ligne. L'architecture isole également la gestion de l'abonnement et de la publicité afin de faciliter leur intégration progressive.

Le code vise une grande fiabilité en TypeScript strict, sans raccourcis ni fonctionnalités inachevées, et veille aux performances en évitant les recalculs inutiles lors des rendus de l'interface.
