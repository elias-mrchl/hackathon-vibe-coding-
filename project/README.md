# UniSup - European university orientation

Python `http.server` + SQLite + a C11 search engine (ctypes) + a vanilla-JS single page app.
It suggests universities for a student living **anywhere in the EU** (plus CH, NO, IS, LI).

## Run

From the repository root (Python 3.10+ and `gcc` for the C engine):

```bash
pip install -r project/requirements.txt   # only `requests`, used by the Parcoursup / OpenAlex endpoints
python3 -m project.server                 # http://localhost:8000 - seeds demo + EU register on first start
```

The server compiles `project/build/libunisup_search.so` itself the first time. Without `gcc` (typically plain Windows)
the site and sign-in still work but searches answer 503; use WSL or install MinGW/MSYS2. On Windows, `python3` is
usually `python` or `py`. If port 8000 is taken: `UNISUP_PORT=8010 python3 -m project.server`.

```bash
make -C project/c_engine test     # C unit tests
python3 -m pytest project/tests   # backend + engine tests
```

Environment: `UNISUP_DB_PATH`, `UNISUP_HOST`, `UNISUP_PORT`, `UNISUP_C_LIB_PATH`.
`create_server(..., seed_universities=False)` (used by most tests) starts from an empty
directory; `main()` passes `True`.

## Data

`project/data/eu_universities.json.gz` (about 2,700 institutions) and `eu_places.json.gz`
(about 59,000 towns) ship with the repo; licences in `project/data/NOTICE.md`.
They are imported idempotently at start-up (`server/eu_registry.py`):

* an institution already present (curated demo data, Parcoursup) is matched by country, name tokens,
  acronym + town and distance, then only *enriched* (coordinates, ids, research profile);
* every other one is inserted with `source = 'eu_register'`;
* values the sources do not publish stay unknown: `has_admission_data`, `tuition_is_estimate`,
  `sector_known` are stored per row.

Rebuild the files (needs network access to api.openalex.org, query.wikidata.org and
raw.githubusercontent.com):

```bash
python3 project/tools/build_eu_dataset.py fetch-openalex
python3 project/tools/build_eu_dataset.py fetch-places
python3 project/tools/build_eu_dataset.py fetch-wikidata      # optional, ~10 min (1 request/min)
python3 project/tools/build_eu_dataset.py build
python3 project/tools/build_eu_dataset.py fetch-fields        # optional: unbiased study-field mix
python3 project/tools/build_eu_dataset.py build
```

## API additions

| Endpoint | Purpose |
|----------|---------|
| `GET /api/countries` | all supported countries (localised) with university counts - first onboarding question |
| `GET /api/places?q=&country=` | town autocomplete for the whole EU; accepts exonyms ("Cologne", "Wien") |
| `GET /api/universities?q=&country_code=&limit=&offset=` | paginated, accent-insensitive directory (`total_count`) |
| `POST /api/search` | the suggestion engine (below) |

`POST /api/search` accepts, besides the existing criteria preferences: `home_country`, `home_city`
(or `home_lat`/`home_lon`), `country_codes` (names, ISO2 or ISO3), `target_cities`, `max_distance_km`,
`distance_importance` (0-5), `fields` (`cs_ai`, `engineering`, `business`, `health`, `law`, `arts`,
`humanities`, `sciences`), `fields_importance`, `diplomas`, `student_grade` + `grade_scale`
(`"20"`, `"10"`, `"100"`, `"30"`, `"de"` for the German 1-5 scale), `max_budget_eur`, `is_public`.
The response has `results`, `total_matched` and `meta` (`home`, `notes`, `considered`).

## Suggestion algorithm

1. **Candidates** - the whole register, narrowed by explicit filters only (category, countries, text,
   diploma). Text matching is accent-insensitive and works on whole words (`server/textnorm.py`), so
   "nice" no longer matches "Venice".
2. **Location** - the home town is resolved through the gazetteer (or explicit coordinates). A hard
   `max_distance_km` bound uses real great-circle distances; target towns become anchors. The
   *location score* is 100 within 30 km and decays exponentially (e-folding 400 km).
3. **Pseudo-criteria** - location and study-field fit are injected into the C engine as ordinary
   weighted numeric criteria. Field fit blends the share of an institution's research in that field
   with its absolute volume, an institution-category hint and programme/name keywords.
4. **C engine** (`c_engine/search_engine.c`)
   * a missing value is *unknown*: it passes numeric bounds and is scored 50;
   * the score is shrunk towards 50 by coverage (known weight / total weight), so a sparsely documented
     record can neither win nor lose because nobody filled in its row; `coverage` is returned;
   * the admission probability is a logistic function of grade vs. typical minimum grade and is only
     reported when the institution publishes admission data (`null` otherwise);
   * ranking = preference score + up to +/-4 points of research/size prior + a realism factor that
     demotes (but never hides) schools with an admission probability under 30 %;
   * estimated tuition is only rejected by a budget when it exceeds the budget by more than 25 %.
5. Hard filters are applied once and reported in `meta`, never silently relaxed.

## Phone layout

`client/css/mobile.css` (loaded after `theme.css`) and `client/js/mobile.js` make every page usable on a phone:

* below 768 px the result tables turn into one card per row; `mobile.js` copies each column title onto its
  cells (`data-label`) because the cards need it;
* touch targets are at least 44 px, form fields are 16 px so iOS Safari does not zoom on focus;
* the header keeps brand, call to action and menu on one row (language and sign-in live in the drawer);
* the university detail opens as a bottom sheet; in the explorer, running a search or switching tab scrolls to the results;
* desktop and tablet layouts are unchanged. Pinch zoom stays enabled.

## School space and messaging

A **school account** belongs to one university. It is never self-service (anyone could claim to be a
university) and the **admin console is the only way to get one**: sign in as an admin, open `/admin`, tab
*School accounts*, pick the university, enter the contact email and an initial password (the *Generate* button
makes a strong one) and give the shown login to the school. There is no command-line or registration path, and
the role cannot be granted by editing a user's role either. The first admin comes from
`UNISUP_ADMIN_EMAIL` / `UNISUP_ADMIN_PASSWORD` or `python3 -m project.server.admin_service <email> <password>`.

For a demo, once a school account exists for a university, `python3 -m project.server.school_demo --university tu-munich`
adds six sample applicants and a few messages to it (it refuses to run for a university without a school account).

* **Students** apply from a university's detail dialog. Applying needs an explicit consent to share their name,
  country, grade, budget and study wishes (`share_profile: true`); withdrawing takes the profile back.
* **`/school`** lists the university's applicants with filters, a name search and a profile dialog (grade, budget,
  study wishes, the criteria they weight, and how well they fit the programme according to the matching engine).
  The school can accept, reject or reopen an application. Emails are never shared.
* **`/messages`** is a one-to-one inbox per (student, university) shared by all of a university's school accounts,
  refreshed every 8 seconds, with unread counters in the header. Students can write to any university that has a
  school account; a school can only write to students who applied (and still share their profile) or wrote first.
  Messages are limited to 2000 characters and 20 per minute per sender.
* Threads and applicants of another university answer 404, so ids cannot be probed.

| Endpoint | Who |
|----------|-----|
| `POST /api/applications`, `GET /api/applications/mine`, `POST /api/applications/{id}/withdraw` | student |
| `GET /api/school/overview`, `GET /api/school/students`, `GET` / `PUT /api/school/students/{application_id}` | school |
| `GET /api/messages/threads`, `GET /api/messages/threads/{id}`, `POST /api/messages`, `POST /api/messages/threads/{id}/messages`, `GET /api/messages/unread` | student, school |
| `POST /api/admin/schools`, `GET /api/admin/schools` | admin |

