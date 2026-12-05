// Locale-aware formatting helpers (currency, percentages, country names).
import { getLang, t } from "./i18n.js";

const LOCALES = { fr: "fr-FR", en: "en-GB" };

function locale() {
  return LOCALES[getLang()] || getLang();
}

// French grouping uses U+202F, which our web fonts render with no width: use a regular nbsp.
function readable(text) {
  return text.replace(/\u202f/g, "\u00a0");
}

export function euros(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return readable(
    new Intl.NumberFormat(locale(), { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value),
  );
}

export function tuition(value) {
  return Number(value) === 0 ? t("common.free") : t("common.perYear", { amount: euros(value) });
}

export function percent(value) {
  if (value === null || value === undefined) return "—";
  return `${Math.round(Number(value))}${getLang() === "fr" ? "\u00a0%" : "%"}`;
}

export function number(value, digits = 0) {
  if (value === null || value === undefined) return "—";
  return readable(new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(value));
}

export function grade(value) {
  return number(value, 1);
}

export function country(code) {
  if (!code) return "";
  try {
    return new Intl.DisplayNames([locale()], { type: "region" }).of(code.toUpperCase()) || code;
  } catch {
    return code;
  }
}

/** Chance tier used for colour and wording across views. */
export function chanceTier(pct) {
  if (pct >= 70) return "high";
  if (pct >= 40) return "mid";
  if (pct >= 15) return "low";
  return "vlow";
}
