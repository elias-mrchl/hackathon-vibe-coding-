window.UniSupApi = (function () {
  const TOKEN_KEY = "unisup_token";
  const LANG_KEY = "unisup_lang";

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || "";
  }

  function setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  function getLang() {
    return localStorage.getItem(LANG_KEY) || "en";
  }

  function setLang(lang) {
    localStorage.setItem(LANG_KEY, lang === "fr" ? "fr" : "en");
  }

  async function request(path, options = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    const token = getToken();
    if (token) {
      headers.Authorization = "Bearer " + token;
    }
    const sep = path.includes("?") ? "&" : "?";
    const url = path + sep + "lang=" + encodeURIComponent(getLang());
    const resp = await fetch(url, Object.assign({}, options, { headers }));
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data.error || ("HTTP " + resp.status));
    }
    return data;
  }

  return { getToken, setToken, getLang, setLang, request };
})();
