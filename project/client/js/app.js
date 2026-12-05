(function () {
  const api = window.UniSupApi;
  let criteriaGroups = [];
  let currentOffset = 0;
  const PAGE_SIZE = 6;
  let schoolsMap = null;
  let markersLayer = null;
  let markerByIndex = [];
  let displayedItems = [];

  const SURPRISE_QUERIES = [
    "informatique",
    "architecture",
    "cinéma",
    "biologie",
    "robotique",
    "journalisme",
    "psychologie",
    "aéronautique",
  ];

  function t(key) {
    const dict = window.UNISUP_I18N[api.getLang()] || window.UNISUP_I18N.fr;
    return dict[key] ?? key;
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
  }

  function renderAuth(user) {
    const status = document.getElementById("auth-status");
    const openBtn = document.getElementById("open-auth-btn");
    const logoutBtn = document.getElementById("logout-btn");
    if (user) {
      status.textContent = `${t("signed_in_as")} ${user.full_name || user.email}`;
      status.hidden = false;
      openBtn.hidden = true;
      logoutBtn.hidden = false;
    } else {
      status.textContent = "";
      status.hidden = true;
      openBtn.hidden = false;
      logoutBtn.hidden = true;
    }
  }

  async function loadCategories() {
    try {
      const data = await api.request("/api/categories");
      const select = document.getElementById("category-select");
      select.innerHTML = `<option value="">${t("all_categories")}</option>`;
      (data.categories || []).forEach((c) => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name;
        select.appendChild(opt);
      });
    } catch {
      // Optional metadata; ignore if unavailable
    }
  }

  function renderCriterionInput(c) {
    const row = document.createElement("div");
    row.className = "criterion-row";
    row.dataset.criterionId = c.id;
    row.dataset.valueType = c.value_type;

    const label = document.createElement("label");
    label.textContent = `${c.name}${c.unit ? " (" + c.unit + ")" : ""}`;
    row.appendChild(label);

    if (c.value_type === "boolean") {
      const sel = document.createElement("select");
      sel.className = "crit-target";
      sel.innerHTML = '<option value="">--</option><option value="true">Oui</option><option value="false">Non</option>';
      row.appendChild(sel);
    } else if (c.value_type === "enum") {
      const sel = document.createElement("select");
      sel.className = "crit-target";
      sel.innerHTML = '<option value="">--</option>';
      (c.enum_options || []).forEach((optVal) => {
        const opt = document.createElement("option");
        opt.value = optVal;
        opt.textContent = optVal;
        sel.appendChild(opt);
      });
      row.appendChild(sel);
    } else {
      const inp = document.createElement("input");
      inp.type = "number";
      inp.step = "any";
      inp.className = "crit-target";
      inp.placeholder = t("target");
      row.appendChild(inp);
    }

    const weightInp = document.createElement("input");
    weightInp.type = "number";
    weightInp.step = "0.1";
    weightInp.min = "0";
    weightInp.max = "10";
    weightInp.className = "crit-weight";
    weightInp.value = c.default_weight;
    weightInp.title = t("weight");
    row.appendChild(weightInp);
    return row;
  }

  async function loadCriteria() {
    try {
      const data = await api.request("/api/criteria");
      criteriaGroups = data.groups || [];
      const container = document.getElementById("criteria-container");
      container.innerHTML = "";
      criteriaGroups.forEach((g) => {
        const fs = document.createElement("fieldset");
        const legend = document.createElement("legend");
        legend.textContent = `${g.name}`;
        fs.appendChild(legend);
        g.criteria.forEach((c) => fs.appendChild(renderCriterionInput(c)));
        container.appendChild(fs);
      });
    } catch {
      // Optional advanced criteria
    }
  }

  function collectPreferences() {
    const prefs = [];
    document.querySelectorAll(".criterion-row").forEach((row) => {
      const targetEl = row.querySelector(".crit-target");
      const weightEl = row.querySelector(".crit-weight");
      const raw = targetEl ? targetEl.value.trim() : "";
      if (!raw) return;
      const item = {
        criterion_id: Number(row.dataset.criterionId),
        weight: Number(weightEl.value || 1),
      };
      if (row.dataset.valueType === "boolean") {
        item.target_bool = raw === "true";
      } else if (row.dataset.valueType === "enum") {
        item.target_text = raw;
      } else {
        item.target_num = Number(raw);
      }
      prefs.push(item);
    });
    return prefs;
  }

  function createMeter(labelText, percentValue) {
    const pct = Math.max(0, Math.min(100, Math.round(Number(percentValue) || 0)));
    const wrap = document.createElement("div");
    wrap.className = "card-meter";

    const label = document.createElement("div");
    label.className = "meter-label";
    const left = document.createElement("span");
    left.textContent = labelText;
    const right = document.createElement("span");
    right.textContent = `${pct}%`;
    label.append(left, right);

    const track = document.createElement("div");
    track.className = "meter-track";
    const fill = document.createElement("div");
    fill.className = "meter-fill";
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    wrap.append(label, track);
    return wrap;
  }

  function initMap() {
    const mapEl = document.getElementById("schools-map");
    if (!mapEl || typeof L === "undefined") return;
    schoolsMap = L.map(mapEl).setView([46.6, 2.4], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 18,
    }).addTo(schoolsMap);
    markersLayer = L.layerGroup().addTo(schoolsMap);
  }

  function selectCard(idx, scrollIntoView = false) {
    const cards = document.querySelectorAll("#results-container .result-card");
    cards.forEach((c, i) => c.classList.toggle("selected", i === idx));
    if (scrollIntoView && cards[idx]) {
      cards[idx].scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function updateMapMarkers(items) {
    if (!schoolsMap || !markersLayer) return;
    markersLayer.clearLayers();
    markerByIndex = [];
    const bounds = [];

    items.forEach((item, idx) => {
      if (typeof item.lat !== "number" || typeof item.lon !== "number") return;
      const marker = L.marker([item.lat, item.lon]);
      const popup = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = item.title;
      const sub = document.createElement("div");
      sub.textContent = item.subtitle;
      popup.append(strong, sub);
      if (item.link) {
        const a = document.createElement("a");
        a.href = item.link;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = t("see_sheet");
        popup.appendChild(a);
      }
      marker.bindPopup(popup);
      marker.on("click", () => selectCard(idx, true));
      marker.addTo(markersLayer);
      markerByIndex[idx] = marker;
      bounds.push([item.lat, item.lon]);
    });

    if (bounds.length > 0) {
      schoolsMap.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
    } else {
      schoolsMap.setView([46.6, 2.4], 5);
    }
  }

  function renderCards(items, append = false) {
    const container = document.getElementById("results-container");
    const countPill = document.getElementById("results-count");
    if (!append) {
      container.innerHTML = "";
      displayedItems = [];
    }

    if (!append && (!items || items.length === 0)) {
      countPill.hidden = true;
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = t("no_results");
      container.appendChild(empty);
      updateMapMarkers([]);
      return;
    }

    const startIndex = displayedItems.length;
    displayedItems = displayedItems.concat(items);

    items.forEach((item, localIdx) => {
      const idx = startIndex + localIdx;
      const card = document.createElement("article");
      card.className = "result-card";
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        selectCard(idx, false);
        const marker = markerByIndex[idx];
        if (marker && schoolsMap) {
          schoolsMap.setView(marker.getLatLng(), Math.max(schoolsMap.getZoom(), 11));
          marker.openPopup();
        }
      });

      const top = document.createElement("div");
      top.className = "card-top";

      const heading = document.createElement("div");
      const title = document.createElement("h3");
      title.className = "card-title";
      title.textContent = item.title;

      const place = document.createElement("p");
      place.className = "card-place";
      place.textContent = item.subtitle;
      heading.append(title, place);
      top.appendChild(heading);

      if (item.badge) {
        const badge = document.createElement("span");
        badge.className = "card-badge";
        badge.textContent = item.badge;
        top.appendChild(badge);
      }

      card.appendChild(top);

      if (item.meterValue !== null && item.meterValue !== undefined) {
        card.appendChild(createMeter(item.meterLabel, item.meterValue));
      }

      const footer = document.createElement("div");
      footer.className = "card-footer";
      const meta = document.createElement("span");
      meta.textContent = item.footerText || "";
      footer.appendChild(meta);

      if (item.link) {
        const a = document.createElement("a");
        a.className = "card-link";
        a.href = item.link;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = t("see_sheet");
        footer.appendChild(a);
      }

      card.appendChild(footer);
      container.appendChild(card);
    });

    const totalShown = container.querySelectorAll(".result-card").length;
    countPill.textContent = String(totalShown);
    countPill.hidden = totalShown === 0;
    updateMapMarkers(displayedItems);
  }

  function mapParcoursupRecords(records) {
    return (records || []).map((r) => {
      const title = r.lib_for_voe_ins || r.form_lib_voe_acc || "Formation";
      const school = r.g_ea_lib_vx || "";
      const city = r.ville_etab || "";
      const isPublic = (r.contrat_etab || "").toLowerCase().includes("public");
      const geo = r.g_olocalisation_des_formations;
      return {
        title,
        subtitle: [school, city].filter(Boolean).join(" · "),
        badge: isPublic ? t("sector_public") : t("sector_private"),
        meterLabel: t("access_rate"),
        meterValue: r.taux_acces_ens ?? null,
        footerText: r.capa_fin ? `${r.capa_fin} ${t("places")}` : (r.fili || ""),
        link: r.lien_form_psup || null,
        lat: geo && typeof geo.lat === "number" ? geo.lat : null,
        lon: geo && typeof geo.lon === "number" ? geo.lon : null,
      };
    });
  }

  function mapUniSupResults(rows) {
    return (rows || []).map((u) => ({
      title: u.name,
      subtitle: `${u.city}, ${u.country_code} · ${u.category_name || ""}`,
      badge: u.is_public ? t("sector_public") : t("sector_private"),
      meterLabel: t("match_score"),
      meterValue: u.match_score ?? u.admission_probability ?? null,
      footerText: u.tuition_annual_eur != null ? `${u.tuition_annual_eur} €/an` : "",
      link: null,
    }));
  }

  async function runSearch(append = false) {
    const feedback = document.getElementById("search-feedback");
    const loadMoreWrap = document.getElementById("load-more-wrap");
    feedback.textContent = t("loading");

    if (!append) {
      currentOffset = 0;
    }

    const source = document.getElementById("source-select").value;
    const query = document.getElementById("query-input").value.trim();
    const pub = document.getElementById("public-select").value;

    try {
      if (source === "parcoursup") {
        const params = new URLSearchParams({
          limit: String(PAGE_SIZE),
          offset: String(currentOffset),
          lang: "fr",
        });
        if (query) params.set("q", query);
        if (pub === "true") params.set("where", 'contrat_etab="Public"');
        if (pub === "false") params.set("where", 'contrat_etab!="Public"');

        const data = await api.request(`/api/gov/parcoursup?${params.toString()}`);
        const items = mapParcoursupRecords(data.results);
        renderCards(items, append);
        currentOffset += items.length;
        loadMoreWrap.hidden = items.length < PAGE_SIZE;
        feedback.textContent = "";
        return;
      }

      loadMoreWrap.hidden = true;

      // EU / UniSup search (uses C engine if available, falls back to /api/universities)
      const cat = document.getElementById("category-select").value;
      const country = document.getElementById("country-input").value.trim();
      const grade = document.getElementById("grade-input").value;
      const budget = document.getElementById("budget-input").value;

      try {
        const data = await api.request("/api/search", {
          method: "POST",
          body: JSON.stringify({
            category_id: cat ? Number(cat) : null,
            is_public: pub === "" ? null : pub === "true",
            country_code: country || null,
            student_grade: grade ? Number(grade) : null,
            max_budget_eur: budget ? Number(budget) : null,
            query: query || "",
            preferences: collectPreferences(),
          }),
        });
        renderCards(mapUniSupResults(data.results));
        feedback.textContent = "";
      } catch {
        const qs = new URLSearchParams();
        if (cat) qs.set("category_id", cat);
        if (pub !== "") qs.set("is_public", pub);
        if (country) qs.set("country_code", country);
        if (query) qs.set("q", query);
        const data = await api.request(`/api/universities?${qs.toString()}`);
        renderCards(mapUniSupResults(data.universities));
        feedback.textContent = "";
      }
    } catch (err) {
      feedback.textContent = err.message;
    }
  }

  async function refreshSession() {
    if (!api.getToken()) {
      renderAuth(null);
      return;
    }
    try {
      const data = await api.request("/api/auth/me");
      renderAuth(data.user);
    } catch {
      api.setToken("");
      renderAuth(null);
    }
  }

  function setupAuthDialog() {
    const dialog = document.getElementById("auth-dialog");
    const openBtn = document.getElementById("open-auth-btn");
    const closeBtn = document.getElementById("close-auth-btn");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const tabs = document.querySelectorAll(".tab-btn");

    openBtn.addEventListener("click", () => dialog.showModal());
    closeBtn.addEventListener("click", () => dialog.close());

    // Fallback for browsers without <dialog closedby="any">
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((btn) => btn.classList.toggle("active", btn === tab));
        const isLogin = tab.dataset.tab === "login";
        loginForm.hidden = !isLogin;
        registerForm.hidden = isLogin;
        document.getElementById("auth-feedback").textContent = "";
      });
    });
  }

  async function init() {
    const langSel = document.getElementById("lang-select");
    if (!localStorage.getItem("unisup_lang")) {
      api.setLang("fr");
    }
    langSel.value = api.getLang();
    applyTranslations();
    setupAuthDialog();
    initMap();

    const toggleMapBtn = document.getElementById("toggle-map-btn");
    const mapWrapper = document.getElementById("map-wrapper");
    toggleMapBtn.addEventListener("click", () => {
      mapWrapper.hidden = !mapWrapper.hidden;
      toggleMapBtn.textContent = t(mapWrapper.hidden ? "map_show" : "map_hide");
      if (!mapWrapper.hidden && schoolsMap) {
        schoolsMap.invalidateSize();
      }
    });

    const gradeRange = document.getElementById("grade-range");
    const gradeInput = document.getElementById("grade-input");
    const gradeDisplay = document.getElementById("grade-display");
    gradeRange.addEventListener("input", () => {
      gradeInput.value = gradeRange.value;
      gradeDisplay.textContent = `${gradeRange.value} / 20`;
    });

    document.querySelectorAll(".chip[data-quick]").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        document.getElementById("query-input").value = chip.dataset.quick;
        runSearch();
      });
    });

    document.getElementById("surprise-btn").addEventListener("click", () => {
      const pick = SURPRISE_QUERIES[Math.floor(Math.random() * SURPRISE_QUERIES.length)];
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      document.getElementById("query-input").value = pick;
      runSearch();
    });

    langSel.addEventListener("change", async () => {
      api.setLang(langSel.value);
      applyTranslations();
      await Promise.all([loadCategories(), loadCriteria()]);
    });

    document.getElementById("register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      if (!payload.grade_avg) delete payload.grade_avg;
      try {
        const res = await api.request("/api/auth/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        api.setToken(res.token);
        renderAuth(res.user);
        document.getElementById("auth-dialog").close();
      } catch (err) {
        document.getElementById("auth-feedback").textContent = err.message;
      }
    });

    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await api.request("/api/auth/login", {
          method: "POST",
          body: JSON.stringify(Object.fromEntries(fd.entries())),
        });
        api.setToken(res.token);
        renderAuth(res.user);
        document.getElementById("auth-dialog").close();
      } catch (err) {
        document.getElementById("auth-feedback").textContent = err.message;
      }
    });

    document.getElementById("logout-btn").addEventListener("click", async () => {
      try {
        await api.request("/api/auth/logout", { method: "POST", body: "{}" });
      } finally {
        api.setToken("");
        renderAuth(null);
      }
    });

    document.getElementById("load-more-btn").addEventListener("click", () => {
      runSearch(true);
    });

    document.getElementById("search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      runSearch(false);
    });

    await Promise.all([loadCategories(), loadCriteria(), refreshSession()]);
    runSearch();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
