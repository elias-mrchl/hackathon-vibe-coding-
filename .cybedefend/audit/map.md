# Security Audit Map — UniSup

## Guarantees
- Only authenticated administrators (not any self-registered student) may create global criteria definitions (`POST /api/criteria`) or global universities (`POST /api/universities`), or trigger external Parcoursup dataset synchronization (`POST /api/gov/parcoursup/sync`).
- Static file serving (`GET /*`) only serves files strictly inside `project/client/` and never traverses into sibling directories or outside `CLIENT_DIR`.
- A user's bearer token is only valid for their own account and is never accepted for privileged operations or leaked to untrusted origins.
- HTTP request parsing (`_read_json`) and query/search parameters (`limit`, `offset`, `category_id`, `grade_avg`, `budget_max_eur`, `target_cities`, `fields`, `diplomas`) validate types, finite numbers, and bounded sizes without crashing (`500`) or exhausting memory/CPU.
- External URLs (`website`, `lien_form_psup`) stored or rendered in the browser only allow `http:` / `https:` schemes, never `javascript:` or `data:`.
- The C search engine (`search_universities`) never reads/writes out of bounds, dereferences NULL pointers, or invokes undefined behavior on `NaN` or extreme integer inputs.

Surfaces: identity-and-http, browser, native-and-local
Families: rights, identity, limits, data-that-leaves, dangerous-calls, configuration-in-code

## Entry Points

| Entry point | Who may call it | Reads / changes | The check that enforces it (file:line) | Verdict |
|---|---|---|---|---|
| `GET /*` (static) | anyone | reads files under `CLIENT_DIR` | `target.is_relative_to(client_root)`, `project/server/main.py:61` | ok (`target.is_relative_to(client_root)`, `main.py:61`) |
| `OPTIONS /*` | anyone | CORS preflight headers | `Access-Control-Allow-Origin: *`, `project/server/main.py:34` | ok (`Access-Control-Allow-Origin: *` without `Allow-Credentials`, `main.py:34`) |
| `GET /api/health` | anyone | checks C engine load status | public health check, `project/server/main.py:92-95` | ok (read-only health status, `main.py:92-95`) |
| `GET /api/auth/me` | authenticated user | reads caller's own user record | `if not user` (`auth.get_user_by_token`), `project/server/main.py:97-102` | ok (`if not user`, `main.py:98`) |
| `GET /api/categories` | anyone | reads `categories` table | public read-only catalog, `project/server/main.py:104-106` | ok (public read-only catalog, `main.py:104-106`) |
| `GET /api/criteria` | anyone | reads `criteria_definitions` table | public read-only catalog, `project/server/main.py:108-110` | ok (public read-only catalog, `main.py:108-110`) |
| `GET /api/preferences` | authenticated user | reads caller's `user_preferences` | `if not user` + `int(user["id"])`, `project/server/main.py:112-117` | ok (`if not user` + `int(user["id"])`, `main.py:113-116`) |
| `GET /api/universities` | anyone | reads `universities` via `list_universities` | `try/except ValueError` on `cat_raw`, `project/server/main.py:122-126` | ok (`try/except ValueError` returning 400, `main.py:122-126`) |
| `GET /api/universities/:id` | anyone | reads `universities` + `parcoursup_formations` | `raw_id.isdigit()`, `project/server/main.py:137-147` | ok (`raw_id.isdigit()`, `main.py:139`) |
| `GET /api/gov/parcoursup/status` | anyone | reads sync status metadata | public read-only status, `project/server/main.py:150-152` | ok (read-only metadata, `main.py:150-152`) |
| `GET /api/gov/parcoursup/cartography` | anyone | reads `parcoursup_cartography` | `limit` clamped 1..100, `offset >= 0`, `project/server/main.py:159-160` | ok (`limit` clamped 1..100, `main.py:159-160`) |
| `GET /api/gov/parcoursup/apprenticeships` | anyone | reads `parcoursup_apprenticeships` | `limit` clamped 1..100, `offset >= 0`, `project/server/main.py:159-160` | ok (`limit` clamped 1..100, `main.py:159-160`) |
| `GET /api/gov/parcoursup/specialties` | anyone | reads `parcoursup_specialties` | `limit` clamped 1..100, `offset >= 0`, `project/server/main.py:159-160` | ok (`limit` clamped 1..100, `main.py:159-160`) |
| `GET /api/gov/parcoursup` | anyone | reads `parcoursup_formations` | `limit` clamped 1..100, `offset >= 0`, `project/server/main.py:159-160` | ok (`limit` clamped 1..100, `main.py:159-160`) |
| `POST /api/auth/register` | anyone | creates user (`role='student'`) + token | `_parse_optional_finite_float` + `MAX_PASSWORD_LENGTH`, `project/server/auth.py:100-108` | ok (finite float + length checks, `auth.py:100-108`) |
| `POST /api/auth/login` | anyone | verifies password, issues token | `hmac.compare_digest` + dummy PBKDF2 on miss, `project/server/auth.py:166-175` | ok (`hmac.compare_digest` + constant-time miss, `auth.py:166-175`) |
| `POST /api/auth/logout` | authenticated user | deletes caller's `auth_tokens` row | `if not user or not token`, `project/server/main.py:227-233` | ok (`if not user or not token`, `main.py:228`) |
| `POST /api/criteria` | authenticated admin | inserts into global `criteria_definitions` | `user.get("role") != "admin"` -> 403, `project/server/main.py:239-241` | ok (`role == 'admin'` enforced, `main.py:239-241`) |
| `POST /api/universities` | authenticated admin | inserts into global `universities` | `user.get("role") != "admin"` -> 403 + `_is_valid_http_url`, `project/server/main.py:249-251` | ok (`role == 'admin'` + URL scheme validated, `main.py:249-251`, `university_service.py:213`) |
| `POST /api/search` | anyone | queries DB + invokes C `search_universities` | `_parse_int_range` + `_parse_finite_float` + list cap 50, `project/server/search_bridge.py:575-591` | ok (int/float/list bounds validated, `search_bridge.py:575-591`) |
| `POST /api/gov/parcoursup/sync` | authenticated admin | fetches external gov APIs + writes SQLite | `if not user` + `role == 'admin'`, `project/server/main.py:263-269` | ok (`role == 'admin'` enforced + generic 502, `main.py:263-274`) |
| `POST /api/tutor/advice` | anyone (optional user) | generates advice, persists if authenticated | `user` optional, `project/server/main.py:277-280` | ok (stub advice, persists only for `user["id"]`, `ai_tutor_stub.py:30-35`) |
| `PUT /api/preferences` | authenticated user | updates caller's `user_preferences` | `isinstance(prefs, list)` + `Mapping` + `_parse_finite_float`, `project/server/criteria_service.py:237-265` | ok (type & finite float checks, `criteria_service.py:237-265`) |
| `C: search_universities` | Python `search_bridge` | scores and sorts `out_results` | NULL guards + NaN-safe / overflow-safe `compare_results`, `project/c_engine/search_engine.c:34,98,137` | ok (NULL/NaN/overflow guards, `search_engine.c:34,98,137`) |
