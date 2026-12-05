"""UniSup HTTP server built on Python's standard http.server module."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path
from typing import Any, Optional
from urllib.parse import parse_qs, urlparse

from . import (
    ai_tutor_stub,
    auth,
    c_build,
    career_service,
    config,
    criteria_service,
    db,
    demo_seed,
    gov_api_service,
    search_bridge,
    university_service,
)
from .i18n import msg, resolve_lang


class UniSupRequestHandler(BaseHTTPRequestHandler):
    """HTTP request router for UniSup REST API and static frontend."""

    db_path: Optional[str] = None
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_json(self, status: int, payload: Any) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> Optional[dict[str, Any]]:
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None
        return data if isinstance(data, dict) else None

    def _serve_static(self, req_path: str) -> None:
        # Client-side routes (no file extension) all serve the single-page shell.
        last_segment = req_path.rstrip("/").rsplit("/", 1)[-1]
        rel = "index.html" if "." not in last_segment else req_path.lstrip("/")
        client_root = config.CLIENT_DIR.resolve()
        target = (client_root / rel).resolve()
        if not str(target).startswith(str(client_root)) or not target.is_file():
            self._send_json(404, {"error": msg("not_found", "en")})
            return
        mime, _ = mimetypes.guess_type(str(target))
        mime = mime or "application/octet-stream"
        content_type = f"{mime}; charset=utf-8" if (mime.startswith("text/") or mime == "application/javascript") else mime
        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def do_OPTIONS(self) -> None:
        self._send_json(204, {})

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        if not path.startswith("/api/"):
            self._serve_static(path)
            return

        query = parse_qs(parsed.query)
        token = auth.extract_bearer_token(self.headers)
        with db.get_connection(self.db_path) as conn:
            user = auth.get_user_by_token(conn, token)
            lang = resolve_lang(query, self.headers, user)

            if path == "/api/health":
                lib = search_bridge.load_c_engine()
                self._send_json(200, {"status": "ok", "c_engine_loaded": lib is not None, "lang": lang})
                return

            if path == "/api/auth/me":
                if not user:
                    self._send_json(401, {"error": msg("unauthorized", lang)})
                    return
                self._send_json(200, {"user": user})
                return

            if path == "/api/categories":
                self._send_json(200, {"categories": university_service.list_categories(conn, lang)})
                return

            if path == "/api/overview":
                self._send_json(200, career_service.get_overview(conn))
                return

            if path == "/api/careers":
                careers = career_service.list_careers(
                    conn,
                    lang,
                    sector=query.get("sector", [None])[0],
                    query_text=query.get("q", [None])[0],
                )
                self._send_json(200, {"careers": careers})
                return

            if path == "/api/criteria":
                self._send_json(200, {"groups": criteria_service.list_criteria_grouped(conn, lang)})
                return

            if path == "/api/preferences":
                if not user:
                    self._send_json(401, {"error": msg("unauthorized", lang)})
                    return
                self._send_json(200, criteria_service.get_user_preferences(conn, int(user["id"])))
                return

            if path == "/api/universities":
                cat_raw = query.get("category_id", [None])[0]
                pub_raw = query.get("is_public", [None])[0]
                unis = university_service.list_universities(
                    conn,
                    lang,
                    category_id=int(cat_raw) if cat_raw else None,
                    country_code=query.get("country_code", [None])[0],
                    is_public=None if pub_raw is None else (1 if pub_raw.lower() in ("1", "true") else 0),
                    query_text=query.get("q", [None])[0],
                )
                self._send_json(200, {"universities": unis})
                return

            if path.startswith("/api/universities/"):
                raw_id = path.removeprefix("/api/universities/").strip("/")
                if not raw_id.isdigit():
                    self._send_json(404, {"error": msg("not_found", lang)})
                    return
                detail = university_service.get_university_detail(conn, int(raw_id), lang)
                if not detail:
                    self._send_json(404, {"error": msg("not_found", lang)})
                    return
                self._send_json(200, {"university": detail})
                return

            if path == "/api/gov/parcoursup":
                try:
                    limit = int(query.get("limit", ["10"])[0])
                    offset = int(query.get("offset", ["0"])[0])
                except ValueError:
                    self._send_json(400, {"error": msg("bad_request", lang)})
                    return
                try:
                    data = gov_api_service.fetch_parcoursup_records(
                        limit=limit,
                        offset=offset,
                        lang=query.get("lang", [lang])[0],
                        q=query.get("q", [None])[0],
                        where=query.get("where", [None])[0],
                    )
                except gov_api_service.GovApiError as exc:
                    self._send_json(502, {"error": str(exc)})
                    return
                self._send_json(200, data)
                return

            self._send_json(404, {"error": msg("not_found", lang)})

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)
        token = auth.extract_bearer_token(self.headers)

        with db.get_connection(self.db_path) as conn:
            user = auth.get_user_by_token(conn, token)
            lang = resolve_lang(query, self.headers, user)
            payload = self._read_json()
            if payload is None:
                self._send_json(400, {"error": msg("invalid_json", lang)})
                return

            if path == "/api/auth/register":
                status, body = auth.register_user(conn, payload, lang)
                self._send_json(status, body)
                return

            if path == "/api/auth/login":
                status, body = auth.login_user(conn, payload, lang)
                self._send_json(status, body)
                return

            if path == "/api/auth/logout":
                if not user or not token:
                    self._send_json(401, {"error": msg("unauthorized", lang)})
                    return
                status, body = auth.logout_user(conn, token, lang)
                self._send_json(status, body)
                return

            if path == "/api/criteria":
                if not user:
                    self._send_json(401, {"error": msg("unauthorized", lang)})
                    return
                status, body = criteria_service.create_criterion(conn, payload, lang)
                self._send_json(status, body)
                return

            if path == "/api/universities":
                if not user:
                    self._send_json(401, {"error": msg("unauthorized", lang)})
                    return
                status, body = university_service.create_university(conn, payload, lang)
                self._send_json(status, body)
                return

            if path == "/api/search":
                status, body = search_bridge.run_c_search(conn, payload, lang, user)
                self._send_json(status, body)
                return

            if path == "/api/tutor/advice":
                status, body = ai_tutor_stub.generate_tutor_stub_advice(conn, user, payload, lang)
                self._send_json(status, body)
                return

            self._send_json(404, {"error": msg("not_found", lang)})

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        query = parse_qs(parsed.query)
        token = auth.extract_bearer_token(self.headers)

        with db.get_connection(self.db_path) as conn:
            user = auth.get_user_by_token(conn, token)
            lang = resolve_lang(query, self.headers, user)
            if not user:
                self._send_json(401, {"error": msg("unauthorized", lang)})
                return
            payload = self._read_json()
            if payload is None:
                self._send_json(400, {"error": msg("invalid_json", lang)})
                return

            if parsed.path == "/api/preferences":
                status, body = criteria_service.save_user_preferences(conn, int(user["id"]), payload, lang)
                self._send_json(status, body)
                return

            self._send_json(404, {"error": msg("not_found", lang)})


def create_server(
    host: str = config.HOST,
    port: int = config.PORT,
    db_path: Optional[str] = None,
    demo_data: Optional[bool] = None,
) -> ThreadingHTTPServer:
    """Initialize SQLite (+ demo schools if empty) and the C engine, return the server."""
    db.init_db(db_path)
    if config.DEMO_DATA if demo_data is None else demo_data:
        with db.get_connection(db_path) as conn:
            demo_seed.seed_demo_universities(conn)
    c_build.ensure_c_engine_built()
    search_bridge.load_c_engine()

    class BoundHandler(UniSupRequestHandler):
        pass

    BoundHandler.db_path = db_path
    return ThreadingHTTPServer((host, port), BoundHandler)


def main() -> None:
    server = create_server()
    host, port = server.server_address
    print(f"UniSup server listening on http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
