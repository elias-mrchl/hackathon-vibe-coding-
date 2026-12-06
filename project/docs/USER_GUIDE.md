# Guide utilisateur UniSup

UniSup classe les universités d'Europe selon votre profil (ville, moyenne, budget, domaine) et estime vos chances d'admission. Ce guide explique comment s'en servir, que vous soyez étudiant, école ou administrateur.

- [Étudiant](#étudiant)
- [École](#école)
- [Administrateur](#administrateur)
- [Questions fréquentes](#questions-fréquentes)

Le site tourne en local sur `http://localhost:8000` (voir le [README](../../README.md) pour le lancer).

---

## Étudiant

### Ce qui marche sans compte

| Vous voulez | Allez sur |
| :--- | :--- |
| Chercher une école par ville, domaine ou nom | **Explorer**, mode *Simple* |
| Parcourir les formations Parcoursup | **Explorer**, mode *Détaillée*, onglet *Formations en France* |
| Voir toutes les universités d'Europe sur une carte | **Explorer**, mode *Détaillée*, onglet *Toute l'Europe* |
| Garder des écoles de côté | Bouton *Ajouter aux souhaits* sur une fiche |

Sans compte, la liste de souhaits est gardée dans votre navigateur. Elle est ajoutée à votre compte dès que vous vous connectez.

Il faut un compte pour le questionnaire, les suggestions personnalisées, le tuteur IA et les candidatures.

### 1. Créer un compte

1. Cliquez sur **Créer un compte** (en haut à droite, ou dans le menu sur téléphone).
2. Renseignez nom, email, mot de passe (6 caractères minimum), pays, ville et langue.
3. Cliquez sur **Créer le compte & Continuer**.

UniSup propose alors deux choix :

- **Commencer le questionnaire** : environ 20 questions, pour un classement sur mesure.
- **Passer pour l'instant** : vous y reviendrez par le menu, rubrique *Onboarding guidé*.

### 2. Répondre au questionnaire

Chaque question porte sur un point précis : distance acceptée, pays et villes visés, diplôme, durée, domaine, frais de scolarité, budget total, aides financières, salaire visé, type d'école, public ou privé, façon d'apprendre, mobilité internationale, moyenne, logement, transport.

Deux façons de répondre, au choix en haut de l'écran :

| Mode | Comment |
| :--- | :--- |
| **Swipe** | Glissez une carte à droite pour la choisir, à gauche pour la passer (ou flèches droite / gauche du clavier). *Annuler* revient sur le dernier geste. |
| **Liste** | Cochez les options, puis passez à la question suivante. |

Vous pouvez aussi répondre **Je ne sais pas**, **Passer** une question ou revenir en arrière avec **Retour**. Le questionnaire saute ce qu'il connaît déjà (par exemple la ville donnée à l'inscription).

À la fin, cliquez sur **Voir les suggestions**.

### 3. Lire vos suggestions

Les universités sont classées de la plus adaptée à la moins adaptée. Pour chacune :

| Indication | Signification |
| :--- | :--- |
| **Probable** | Votre moyenne dépasse nettement le niveau habituel d'admission |
| **Possible** | Votre moyenne est proche du niveau habituel |
| **Ambitieux** | Admission peu probable, mais pas impossible |
| `~` devant un chiffre | Estimation : l'établissement ne publie pas ce chiffre |
| *données limitées* | Peu d'informations publiques : le classement repose surtout sur la distance et le domaine |

Une école sans statistiques d'admission publiques n'affiche pas de chances, plutôt que d'afficher un chiffre inventé.

Si aucune école ne passe tous vos filtres, UniSup élargit la recherche (par exemple à 150 km) et l'indique au-dessus des résultats. Pour changer vos critères, cliquez sur **Modifier mes réponses**.

### 4. Explorer par vous-même

Ouvrez **Explorer**. Deux modes :

**Simple** : remplissez *Ville*, *Domaine* et *Pays*, puis **Rechercher**. *Plus de filtres* ajoute le nom de l'établissement, la distance maximale autour de la ville, les frais par an et public ou privé.

**Détaillée** : part de vos réponses au questionnaire, que vous pouvez modifier. Trois onglets :

| Onglet | Contenu |
| :--- | :--- |
| *Classées pour vous* | Le classement personnalisé, triable par *Meilleur choix*, *Plus proche* ou *Moins cher* |
| *Formations en France* | Les formations Parcoursup avec le taux d'admission de l'an dernier |
| *Toute l'Europe* | Toutes les universités connues, avec ville, site et carte |

Cliquez sur une école pour ouvrir sa fiche : site officiel, frais, nombre d'étudiants, domaines de recherche, formations Parcoursup, et comment candidater.

### 5. Liste de souhaits

Sur une fiche, cliquez sur **Ajouter aux souhaits**. Retrouvez vos écoles dans le menu, rubrique **Liste de souhaits**. Cliquez à nouveau sur le bouton (*Dans ma liste*) pour retirer une école.

### 6. Tuteur IA

Menu, rubrique **Tuteur IA**. Écrivez votre question, et si vous le souhaitez le métier visé, puis **Demander au tuteur**.

Exemple : *J'habite à Lille, j'ai de bonnes notes, j'adore le code et l'IA, et mon budget est de moins de 3 000 € par an. Où devrais-je postuler ?*

Le tuteur répond avec un conseil, une fourchette de salaire de sortie, des exemples d'employeurs et les critères à privilégier.

- La question est limitée à 2 000 caractères.
- Au plus 6 questions par minute et 100 par jour.
- Seuls votre question, le métier visé, la langue et votre pays sont envoyés au service d'IA. Jamais votre nom ni votre email.
- Si vous n'êtes pas connecté, ou si le site n'a pas de clé d'IA configurée, le tuteur affiche un conseil d'exemple et le dit.

### 7. Candidater et écrire à une école

Sur la fiche d'une université :

- **Comment candidater** donne le site officiel, la plateforme de candidature et l'email des admissions. Pour une licence en France, la candidature se fait sur Parcoursup. UniSup n'envoie rien à votre place.
- Si l'école a un compte sur UniSup, deux boutons de plus apparaissent :
  - **Candidater dans cette université** : cochez l'accord de partage (nom, pays, moyenne, budget, souhaits d'études), puis **Envoyer ma candidature**. Vous suivez son statut sur la même fiche et pouvez la **retirer** à tout moment ; l'école ne voit alors plus votre profil.
  - **Écrire à l'école** : ouvre une conversation dans **Messages**.

Votre email n'est jamais montré à l'école.

### 8. Gérer votre compte

Menu, rubrique **Mon compte** :

| Section | Ce que vous pouvez faire |
| :--- | :--- |
| Informations personnelles | Changer nom, email, pays, ville, langue |
| Profil académique | Mettre à jour moyenne et budget (utilisés pour vos chances) |
| Mot de passe | Le changer ; vos autres sessions sont déconnectées |
| Supprimer le compte | Effacement définitif du compte et des préférences, après saisie du mot de passe |

### Langue et apparence

Ouvrez le menu (en haut à droite), section **Paramètres** :

- **Langue** : les 24 langues officielles de l'UE.
- **Apparence** : thème clair ou sombre.

---

## École

Un compte école est rattaché à une seule université. On ne peut pas le créer soi-même : c'est un administrateur UniSup qui le crée et vous transmet l'identifiant et le mot de passe initial.

### Se connecter

Connectez-vous avec ces identifiants via **Connexion**. Vous arrivez directement sur l'espace **École** (`/school`). Pensez à changer le mot de passe dans **Mon compte**.

### Suivre les candidats

L'espace **École** liste les étudiants qui ont candidaté chez vous.

1. Filtrez par statut ou cherchez un nom.
2. Ouvrez un candidat pour voir sa moyenne, son budget, ses souhaits d'études, les critères qui comptent pour lui et son adéquation avec votre établissement.
3. Changez le statut : **Accepter**, **Refuser** ou **Remettre en attente**.
4. **Envoyer un message** ouvre la conversation avec cet étudiant.

Un étudiant qui retire sa candidature disparaît de votre liste.

### Messagerie

**Messages** regroupe une conversation par étudiant, partagée entre tous les comptes de votre université. La page se met à jour toute seule toutes les 8 secondes ; le nombre de messages non lus s'affiche dans l'en-tête.

| Règle | Détail |
| :--- | :--- |
| À qui écrire | Aux étudiants qui ont candidaté (et partagent toujours leur profil) ou qui vous ont écrit en premier |
| Longueur | 2 000 caractères par message |
| Débit | 20 messages par minute |

---

## Administrateur

### Obtenir l'accès

Le premier administrateur est créé par la personne qui installe le site (voir [Configuration](../../README.md#configuration) dans le README). Une fois connecté, la rubrique **Admin** apparaît dans le menu.

### Console d'administration

| Onglet | Usage |
| :--- | :--- |
| *Vue d'ensemble & Sync* | Statistiques du site ; **Synchroniser Parcoursup** copie l'open data Parcoursup dans la base locale |
| *Universités* | Ajouter ou supprimer une université |
| *Critères* | Ajouter ou supprimer un critère d'orientation |
| *Utilisateurs & Rôles* | Passer un compte en admin ou en étudiant |
| *Comptes école* | Créer et lister les comptes école |

### Créer un compte école

1. Onglet **Comptes école**.
2. Cherchez et choisissez l'université.
3. Saisissez l'email de contact, le nom du contact (facultatif) et un mot de passe initial de 10 caractères minimum. **Générer** en propose un solide.
4. **Créer le compte école**, puis **Copier les identifiants** et transmettez-les à l'école.

Le mot de passe n'est affiché qu'une fois. Le rôle *école* ne peut être donné que par ce formulaire, pas depuis *Utilisateurs & Rôles*.

### Démonstration

`http://localhost:8000/dev/demo` enchaîne les vraies pages avec un étudiant fictif de Lille (informatique, bonnes notes, budget moyen) : questionnaire, résultats, fiche école, explorer, tuteur IA, profil, côté écoles. Les flèches droite et gauche du clavier passent d'une étape à l'autre.

La démo vous connecte sur un compte de démonstration créé pour l'occasion : reconnectez-vous avec votre propre compte ensuite.

---

## Questions fréquentes

**UniSup est-il gratuit ?**
Oui, pour les étudiants : compte, recherche, carte et tuteur IA.

**D'où viennent les données ?**
Universités : OpenAlex et ETER (registre officiel européen), complétés par Wikidata. Villes : GeoNames. Formations françaises : open data Parcoursup. Certains chiffres (frais, effectifs) sont des estimations et sont marqués `~`.

**Comment sont calculées mes chances ?**
Votre moyenne est convertie dans le système de notation du pays de l'école, puis comparée à la note minimale habituelle d'admission. Sans données publiées par l'école, aucune probabilité n'est affichée.

**Pourquoi une école que je connais n'apparaît pas ?**
Vérifiez vos filtres (pays, distance, budget, type d'école). Les filtres stricts ne sont jamais assouplis en silence : UniSup indique toujours ce qu'il a élargi.

**Je ne trouve pas ma ville.**
Essayez le nom local ou le nom français (« Cologne » et « Köln » fonctionnent tous les deux). Si elle reste introuvable, les distances sont ignorées et un message le signale au-dessus des résultats.

**Une information sur une école est fausse.**
Utilisez le lien *Signaler une info erronée sur une école* en bas de page.
