// Shared session and reference data (user, categories, criteria groups, headline stats).
import { api, getToken, setToken } from "./api.js";

const DEFAULT_GRADE = 14;
const listeners = new Set();

export const store = {
  user: null,
  preferences: null,
  categories: [],
  groups: [],
  overview: null,
};

function emit() {
  listeners.forEach((fn) => fn(store));
}

export function onStoreChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Average used by default in estimates: the signed-in student's, else 14/20. */
export function referenceGrade() {
  const g = store.user?.grade_avg;
  return g === null || g === undefined ? DEFAULT_GRADE : Number(g);
}

export async function loadReferenceData() {
  const [cats, crit, overview] = await Promise.allSettled([
    api.get("/api/categories"),
    api.get("/api/criteria"),
    api.get("/api/overview"),
  ]);
  if (cats.status === "fulfilled") store.categories = cats.value.categories || [];
  if (crit.status === "fulfilled") store.groups = crit.value.groups || [];
  if (overview.status === "fulfilled") store.overview = overview.value;
  emit();
}

export async function loadSession() {
  if (!getToken()) {
    store.user = null;
    store.preferences = null;
    emit();
    return;
  }
  try {
    const [me, prefs] = await Promise.all([api.get("/api/auth/me"), api.get("/api/preferences")]);
    store.user = me.user;
    store.preferences = prefs;
  } catch {
    setToken("");
    store.user = null;
    store.preferences = null;
  }
  emit();
}

export async function signIn(token) {
  setToken(token);
  await loadSession();
}

export async function signOut() {
  try {
    await api.post("/api/auth/logout");
  } catch {
    // The token is dropped locally either way.
  }
  setToken("");
  store.user = null;
  store.preferences = null;
  emit();
}
