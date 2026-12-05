"""Translation helpers for the UniSup backend (messages in EN/FR, language tags for all 24 EU languages)."""

from typing import Any, Mapping, Optional

from . import config

MESSAGES = {
    "en": {
        "invalid_json": "Invalid JSON payload.",
        "bad_request": "Invalid or missing request parameter.",
        "forbidden": "You do not have access to this resource.",
        "consent_required": "Sharing your profile with the school must be accepted to apply.",
        "student_only": "Only student accounts can do this.",
        "school_only": "Only school accounts can do this.",
        "school_unavailable": "This university has no school account on UniSup yet.",
        "message_empty": "The message is empty.",
        "message_too_long": "The message is too long (2000 characters maximum).",
        "rate_limited": "Too many messages in a short time. Please wait a moment.",
        "cannot_write": "You can only write to students who applied to your university or wrote to you first.",
        "account_exists": "An account with this email already exists.",
        "missing_credentials": "Email and password are required.",
        "invalid_email": "Please provide a valid email address.",
        "weak_password": "Password must be at least 6 characters long.",
        "email_taken": "An account with this email already exists.",
        "invalid_login": "Invalid email or password.",
        "unauthorized": "Authentication required or token expired.",
        "logged_out": "Logged out successfully.",
        "not_found": "Resource not found.",
        "invalid_criterion": "Missing or invalid criterion fields.",
        "criterion_exists": "A criterion with this code already exists.",
        "group_not_found": "Criteria group not found.",
        "category_not_found": "University category not found.",
        "invalid_university": "Missing required university fields.",
        "preferences_saved": "Preferences saved.",
        "c_engine_unavailable": "C search engine library is unavailable.",
        "tutor_stub_msg": "Adaptive AI tutor module ready (stub mode).",
    },
    "fr": {
        "invalid_json": "Corps JSON invalide.",
        "bad_request": "Paramètre de requête invalide ou manquant.",
        "forbidden": "Vous n'avez pas accès à cette ressource.",
        "consent_required": "Il faut accepter de partager votre profil avec l'école pour candidater.",
        "student_only": "Seuls les comptes élèves peuvent faire cela.",
        "school_only": "Seuls les comptes école peuvent faire cela.",
        "school_unavailable": "Cette université n'a pas encore de compte école sur UniSup.",
        "message_empty": "Le message est vide.",
        "message_too_long": "Le message est trop long (2000 caractères maximum).",
        "rate_limited": "Trop de messages en peu de temps. Patientez un instant.",
        "cannot_write": "Vous ne pouvez écrire qu'aux élèves qui ont candidaté chez vous ou vous ont écrit.",
        "account_exists": "Un compte avec cet email existe déjà.",
        "missing_credentials": "L'email et le mot de passe sont requis.",
        "invalid_email": "Veuillez fournir une adresse email valide.",
        "weak_password": "Le mot de passe doit contenir au moins 6 caractères.",
        "email_taken": "Un compte avec cet email existe déjà.",
        "invalid_login": "Email ou mot de passe incorrect.",
        "unauthorized": "Authentification requise ou jeton expiré.",
        "logged_out": "Déconnexion réussie.",
        "not_found": "Ressource introuvable.",
        "invalid_criterion": "Champs de critère manquants ou invalides.",
        "criterion_exists": "Un critère avec ce code existe déjà.",
        "group_not_found": "Groupe de critères introuvable.",
        "category_not_found": "Catégorie d'université introuvable.",
        "invalid_university": "Champs universitaires obligatoires manquants.",
        "preferences_saved": "Préférences enregistrées.",
        "c_engine_unavailable": "La bibliothèque C de recherche est indisponible.",
        "tutor_stub_msg": "Module tuteur IA adaptatif prêt (mode stub).",
    },
}


def normalize_lang(raw: Optional[str]) -> str:
    """Return the supported language code for a tag/Accept-Language header (default: en)."""
    if not raw:
        return config.DEFAULT_LANG
    short = raw.strip().lower().split(",")[0].split(";")[0].split("-")[0]
    return short if short in config.SUPPORTED_LANGS else config.DEFAULT_LANG


def resolve_lang(
    query_params: Mapping[str, list[str]],
    headers: Mapping[str, str],
    user: Optional[Mapping[str, Any]] = None,
) -> str:
    """Determine request language from query string, user profile, or header."""
    if "lang" in query_params and query_params["lang"]:
        return normalize_lang(query_params["lang"][0])
    if user and user.get("preferred_lang"):
        return normalize_lang(str(user["preferred_lang"]))
    accept_lang = headers.get("Accept-Language") or headers.get("accept-language")
    return normalize_lang(accept_lang)


def msg(key: str, lang: str) -> str:
    """Fetch a localized status or error message."""
    safe_lang = normalize_lang(lang)
    bucket = MESSAGES.get(safe_lang, MESSAGES["en"])
    return bucket.get(key, MESSAGES["en"].get(key, key))


def pick_localized(row: Mapping[str, Any], field_base: str, lang: str) -> Any:
    """Return localized column `<field_base>_<lang>` with English fallback."""
    safe_lang = normalize_lang(lang)
    key = f"{field_base}_{safe_lang}"
    if key in row.keys() if hasattr(row, "keys") else key in row:
        val = row[key]
        if val:
            return val
    return row[f"{field_base}_en"]

