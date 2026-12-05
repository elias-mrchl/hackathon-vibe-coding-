// Language state and translation helpers. To add a language: create js/i18n/<code>.js
// with the same keys and register it in DICTIONARIES.
import fr from "../i18n/fr.js";
import en from "../i18n/en.js";

const DICTIONARIES = { fr, en };
const STORAGE_KEY = "unisup_lang";
const FALLBACK = "fr";
const listeners = new Set();

export const LANGS = Object.keys(DICTIONARIES);

// French first (our users and jury are in France); the choice is remembered once made.
function detectLang() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved && DICTIONARIES[saved] ? saved : FALLBACK;
}

let current = detectLang();
document.documentElement.lang = current;

export function getLang() {
  return current;
}

export function setLang(lang) {
  if (!DICTIONARIES[lang] || lang === current) return;
  current = lang;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Translate a key, replacing {placeholders} with values from `vars`. */
export function t(key, vars = {}) {
  const raw = DICTIONARIES[current][key] ?? DICTIONARIES[FALLBACK][key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

/** Translate if the key exists, otherwise return the fallback text. */
export function tOr(key, fallback) {
  return DICTIONARIES[current][key] ?? fallback;
}

/** Fill static markup: data-i18n (text) and data-i18n-aria (aria-label). */
export function translateStatic(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  root.querySelectorAll("[data-i18n-aria]").forEach((node) => {
    node.setAttribute("aria-label", t(node.dataset.i18nAria));
  });
}
