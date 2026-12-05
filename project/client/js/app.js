(function () {
  const api = window.UniSupApi;
  let criteriaGroups = [];

  function t(key) {
    const dict = window.UNISUP_I18N[api.getLang()] || window.UNISUP_I18N.en;
    return dict[key] || key;
  }

  function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
  }

  function renderAuth(user) {
    const status = document.getElementById("auth-status");
    const logoutBtn = document.getElementById("logout-btn");
    if (user) {
      status.textContent = t("signed_in_as") + " " + (user.full_name || user.email);
      logoutBtn.hidden = false;
    } else {
      status.textContent = t("guest");
      logoutBtn.hidden = true;
    }
  }

  async function loadCategories() {
    const data = await api.request("/api/categories");
    const select = document.getElementById("category-select");
    select.innerHTML = `<option value="">${t("all_categories")}</option>`;
    data.categories.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.name;
      select.appendChild(opt);
    });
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
      sel.innerHTML = '<option value="">--</option><option value="true">Yes</option><option value="false">No</option>';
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
    const data = await api.request("/api/criteria");
    criteriaGroups = data.groups || [];
    const container = document.getElementById("criteria-container");
    container.innerHTML = "";
    criteriaGroups.forEach((g) => {
      const fs = document.createElement("fieldset");
      const legend = document.createElement("legend");
      legend.textContent = `${g.code}. ${g.name} (${g.criteria.length})`;
      fs.appendChild(legend);
      g.criteria.forEach((c) => fs.appendChild(renderCriterionInput(c)));
      container.appendChild(fs);
    });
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

  function renderResults(data) {
    const container = document.getElementById("results-container");
    if (!data.results || data.results.length === 0) {
      container.innerHTML = `<p>${t("no_results")}</p>`;
      return;
    }
    container.innerHTML = "";
    data.results.forEach((u) => {
      const card = document.createElement("article");
      card.className = "result-card";
      const title = document.createElement("strong");
      title.textContent = u.name;
      const meta = document.createTextNode(
        ` (${u.city}, ${u.country_code}) — ${u.category_name}`
      );
      const metrics = document.createElement("div");
      metrics.textContent =
        `Match: ${u.match_score}% | Admission: ${u.admission_probability}% | Tuition: €${u.tuition_annual_eur}/yr`;
      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(metrics);
      container.appendChild(card);
    });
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

  async function init() {
    const langSel = document.getElementById("lang-select");
    langSel.value = api.getLang();
    applyTranslations();
    await Promise.all([loadCategories(), loadCriteria(), refreshSession()]);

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
        const res = await api.request("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
        api.setToken(res.token);
        renderAuth(res.user);
        document.getElementById("auth-feedback").textContent = "Registered & signed in.";
      } catch (err) {
        document.getElementById("auth-feedback").textContent = err.message;
      }
    });

    document.getElementById("login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await api.request("/api/auth/login", { method: "POST", body: JSON.stringify(Object.fromEntries(fd.entries())) });
        api.setToken(res.token);
        renderAuth(res.user);
        document.getElementById("auth-feedback").textContent = "Signed in.";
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

    document.getElementById("save-prefs-btn").addEventListener("click", async () => {
      try {
        const grade = document.getElementById("grade-input").value;
        const budget = document.getElementById("budget-input").value;
        await api.request("/api/preferences", {
          method: "PUT",
          body: JSON.stringify({
            grade_avg: grade ? Number(grade) : null,
            budget_max_eur: budget ? Number(budget) : null,
            preferences: collectPreferences(),
          }),
        });
        document.getElementById("search-feedback").textContent = "Preferences saved.";
      } catch (err) {
        document.getElementById("search-feedback").textContent = err.message;
      }
    });

    document.getElementById("search-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const cat = document.getElementById("category-select").value;
      const pub = document.getElementById("public-select").value;
      const country = document.getElementById("country-input").value.trim();
      const grade = document.getElementById("grade-input").value;
      const budget = document.getElementById("budget-input").value;
      const query = document.getElementById("query-input").value.trim();
      const payload = {
        category_id: cat ? Number(cat) : null,
        is_public: pub === "" ? null : pub === "true",
        country_code: country || null,
        student_grade: grade ? Number(grade) : null,
        max_budget_eur: budget ? Number(budget) : null,
        query: query || "",
        preferences: collectPreferences(),
      };
      try {
        const data = await api.request("/api/search", { method: "POST", body: JSON.stringify(payload) });
        renderResults(data);
        document.getElementById("search-feedback").textContent = `C Engine returned ${data.count} result(s).`;
      } catch (err) {
        document.getElementById("search-feedback").textContent = err.message;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
