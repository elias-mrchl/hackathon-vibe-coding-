# UniSup

> UniSup aide un lycéen ou un étudiant européen à trouver les universités qui lui correspondent : il donne sa ville, sa moyenne, son budget et ses envies, UniSup classe environ 3 200 établissements de l'UE et estime ses chances d'admission.

Projet réalisé pendant la Vibe Coding Arena II (EuraTechnologies, Lille).

## Démarrage rapide

Prérequis : Python 3.10+ et `gcc` (pour le moteur de recherche en C).

```bash
git clone https://github.com/elias-mrchl/hackathon-vibe-coding-.git
cd hackathon-vibe-coding-
pip install -r project/requirements.txt
python3 -m project.server
```

Ouvrir `http://localhost:8000`. Au premier lancement, le serveur compile le moteur C et remplit la base SQLite (`project/data/unisup.db`) avec le registre européen : comptez quelques secondes.

Pour une visite guidée prête à présenter, ouvrir `http://localhost:8000/dev/demo`.

Le mode d'emploi côté utilisateur (étudiant, école, administrateur) est dans le [guide utilisateur](project/docs/USER_GUIDE.md).

## Ce que fait l'application

| Fonction | Où | Compte requis |
| :--- | :--- | :--- |
| Questionnaire d'orientation (swipe ou liste) | `/onboarding` | Oui |
| Recherche simple par ville, domaine, pays, nom d'école | `/explore` | Non |
| Recherche détaillée, classement personnalisé, carte | `/explore?mode=advanced` | Non (meilleur avec) |
| Formations Parcoursup avec taux d'admission | `/explore`, onglet *Formations en France* | Non |
| Liste de souhaits | `/wishlist` | Non (fusionnée au compte à la connexion) |
| Tuteur IA (débouchés, salaires, critères) | `/tutor` | Oui pour une vraie réponse IA |
| Candidature et messagerie avec une école | fiche d'une université, `/messages` | Oui |
| Espace école : candidats, statuts, messages | `/school` | Compte école |
| Console d'administration | `/admin` | Admin |

L'interface existe dans les 24 langues officielles de l'UE, en thème clair ou sombre, et reste utilisable sur téléphone.

## Architecture

```mermaid
flowchart LR
    Browser["SPA vanilla JS<br/>(project/client)"] -->|"HTTP / JSON"| Server["Serveur Python<br/>http.server :8000"]
    Server -->|"ctypes"| Engine["Moteur de scoring C11<br/>libunisup_search.so"]
    Server -->|"SQL"| DB[("SQLite<br/>unisup.db")]
    Server -->|"HTTPS"| Gov["Open data Parcoursup"]
    Server -->|"HTTPS"| LLM["OpenRouter / Gemini<br/>(tuteur IA)"]
```

| Dossier | Contenu |
| :--- | :--- |
| `project/server/` | API HTTP, authentification, services (recherche, écoles, messagerie, tuteur, admin) |
| `project/c_engine/` | Moteur de scoring et de probabilité d'admission en C11, avec ses tests |
| `project/client/` | Application monopage : HTML, CSS, JavaScript sans framework, carte Leaflet |
| `project/data/` | Registre des universités et des villes d'Europe (`.json.gz`), licences dans `NOTICE.md` |
| `project/tools/` | Script de reconstruction des données (OpenAlex, ETER, Wikidata, GeoNames) |
| `project/tests/` | Tests du backend et du moteur (pytest) |

Le détail technique (algorithme de suggestion, endpoints, provenance des données, règles de l'espace école) est dans [project/README.md](project/README.md).

## Configuration

Toutes les variables sont facultatives. Le serveur lit aussi un fichier `.env` à la racine du dépôt ou dans `project/` ; une variable exportée dans le shell est prioritaire.

| Variable | Défaut | Rôle |
| :--- | :--- | :--- |
| `UNISUP_PORT` | `8000` | Port d'écoute |
| `UNISUP_HOST` | `0.0.0.0` | Interface d'écoute |
| `UNISUP_DB_PATH` | `project/data/unisup.db` | Fichier SQLite |
| `UNISUP_C_LIB_PATH` | `project/build/libunisup_search.so` | Bibliothèque du moteur C |
| `UNISUP_TOKEN_TTL` | `604800` (7 jours) | Durée de vie d'une session, en secondes |
| `UNISUP_ADMIN_EMAIL` / `UNISUP_ADMIN_PASSWORD` | *(vide)* | Crée ou met à jour un compte admin au démarrage |
| `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` | *(vide)* / `openai/gpt-4o-mini` | Tuteur IA via OpenRouter (utilisé en priorité) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | *(vide)* / `gemini-flash-lite-latest` | Tuteur IA via Gemini |

Sans clé d'API, le tuteur répond avec des conseils d'exemple et le signale à l'écran.

Pour créer un administrateur sans variable d'environnement :

```bash
python3 -m project.server.admin_service admin@unisup.test MotDePasseSolide "Admin UniSup"
```

## Commandes utiles

| Commande | Rôle |
| :--- | :--- |
| `python3 -m project.server` | Lance le site sur le port 8000 |
| `UNISUP_PORT=8010 python3 -m project.server` | Lance le site sur un autre port |
| `make -C project/c_engine test` | Tests unitaires du moteur C |
| `python3 -m pytest project/tests` | Tests du backend et du moteur (`pip install pytest` d'abord) |
| `python3 -m project.server.school_demo --university tu-munich` | Ajoute des candidats et messages d'exemple à une école qui a déjà un compte |

## Problèmes fréquents

| Symptôme | Cause et solution |
| :--- | :--- |
| Les recherches répondent `503` | Le moteur C n'a pas pu être compilé : installer `gcc` (sous Windows, passer par WSL ou MSYS2) |
| `Address already in use` | Le port 8000 est pris : `UNISUP_PORT=8010 python3 -m project.server` |
| `python3` introuvable sous Windows | Utiliser `python` ou `py` |
| Le tuteur donne toujours la même réponse | Pas de clé d'API, ou utilisateur non connecté : voir [Configuration](#configuration) |
| L'onglet *Formations en France* est vide | L'open data Parcoursup est injoignable ; un admin peut synchroniser la copie locale depuis `/admin` |

`docker-compose.yml` vient du kit de départ du hackathon et ne lance pas cette application.

## Organisation de l'équipe

Le dépôt contient aussi le kit qui a servi à coordonner l'équipe et ses agents IA pendant le hackathon :

- [TEAM_PLAYBOOK.md](TEAM_PLAYBOOK.md) : rôles, territoires de code, règle *Contract-First*.
- [MULTI_PC_SYNC.md](MULTI_PC_SYNC.md) : synchronisation Git entre les machines.
- [VCA2_STRATEGY.md](VCA2_STRATEGY.md) : grille de notation et format des battles.
- [sync/LIVE_BOARD.md](sync/LIVE_BOARD.md) : tableau de bord des agents.
- [AGENTS.md](AGENTS.md) : skills obligatoires par domaine.

Pour configurer un poste avec un rôle (1 à 6) :

```bash
./setup_agent.sh 3
```
