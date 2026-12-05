(function () {
  const api = window.UniSupApi;
  const state = {
    user: null,
    categories: [],
    groups: [],
    criteriaByCode: {},
    preferences: null,
    onboarding: {
      step: 1,
      grade_avg: "",
      budget_max_eur: "",
      category_id: "",
      country_code: "",
      instruction_language: "",
      alternance: "",
      city_size_vibe: "",
      prio_cost: 2,
      prio_career: 2,
      prio_intl: 2,
      prio_campus: 2,
    },
    exploreTab: "unisup",
  };

  function t(key) {
    const dict = window.UNISUP_I18N[api.getLang()] || window.UNISUP_I18N.en;
    return dict[key] || key;
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === null || v === undefined) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "hidden") node.hidden = Boolean(v);
      else if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else {
        node.setAttribute(k, String(v));
      }
    });
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function updateHeader() {
    const path = window.location.pathname || "/";
    document.querySelectorAll(".nav-link").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-route") === path);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === api.getLang());
    });
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.getAttribute("data-i18n"));
    });

    const signedIn = Boolean(state.user);
    document.getElementById("nav-account-link").hidden = !signedIn;
    document.getElementById("header-login-btn").hidden = signedIn;
    document.getElementById("header-register-btn").hidden = signedIn;
    document.getElementById("header-logout-btn").hidden = !signedIn;
  }

  function navigate(path) {
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path);
    }
    renderRoute();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  async function loadMetadata() {
    const [catRes, critRes] = await Promise.all([
      api.request("/api/categories"),
      api.request("/api/criteria"),
    ]);
    state.categories = catRes.categories || [];
    state.groups = critRes.groups || [];
    state.criteriaByCode = {};
    state.groups.forEach((g) => {
      g.criteria.forEach((c) => {
        state.criteriaByCode[c.code] = c;
      });
    });
  }

  async function refreshSession() {
    if (!api.getToken()) {
      state.user = null;
      state.preferences = null;
      return;
    }
    try {
      const me = await api.request("/api/auth/me");
      state.user = me.user;
      state.preferences = await api.request("/api/preferences");
    } catch {
      api.setToken("");
      state.user = null;
      state.preferences = null;
    }
  }

  /* ---------------- LANDING PAGE (/) ---------------- */
  function renderLanding(root) {
    const hero = el("section", { class: "hero" }, [
      el("img", { src: "/assets/hero-grid.svg", alt: "", "aria-hidden": "true", class: "hero-bg" }),
      el("div", { class: "hero-vignette", "aria-hidden": "true" }),
      el("div", { class: "container hero-content" }, [
        el("div", { class: "kicker", text: t("hero_kicker") }),
        el("h1", { text: t("hero_title") }),
        el("p", { class: "hero-lead measure", text: t("hero_lead") }),
        el("div", { class: "hero-cta-row" }, [
          el("a", {
            href: state.user ? "/onboarding" : "/register",
            class: "btn btn-primary",
            text: state.user ? t("acc_re_onboard") : t("hero_cta_primary"),
            onClick: (e) => {
              e.preventDefault();
              navigate(state.user ? "/onboarding" : "/register");
            },
          }),
          el("a", {
            href: "/explore",
            class: "btn btn-secondary",
            text: t("hero_cta_secondary"),
            onClick: (e) => {
              e.preventDefault();
              navigate("/explore");
            },
          }),
        ]),
        el("div", { class: "hero-metrics" }, [
          el("div", {}, [
            el("span", { class: "metric-value tabular", text: t("metric_1_val") }),
            el("span", { class: "metric-label", text: t("metric_1_lbl") }),
          ]),
          el("div", {}, [
            el("span", { class: "metric-value green tabular", text: t("metric_2_val") }),
            el("span", { class: "metric-label", text: t("metric_2_lbl") }),
          ]),
          el("div", {}, [
            el("span", { class: "metric-value tabular", text: t("metric_3_val") }),
            el("span", { class: "metric-label", text: t("metric_3_lbl") }),
          ]),
        ]),
      ]),
    ]);

    const catList = el(
      "ul",
      { class: "key-value-list" },
      state.categories.map((c) =>
        el("li", {}, [
          el("strong", { text: c.name }),
          el("span", { class: "brand-sub", text: c.code }),
        ])
      )
    );

    const howBand = el("section", { class: "band" }, [
      el("div", { class: "container band-split" }, [
        el("div", {}, [
          el("div", { class: "kicker kicker-green", text: t("how_kicker") }),
          el("h2", { style: "margin-top:8px; font-size:26px;", text: t("how_title") }),
          el("ol", { class: "step-list" }, [
            el("li", { class: "step-item" }, [
              el("span", { class: "step-num tabular", text: "01" }),
              el("div", {}, [el("h3", { text: t("step_1_title") }), el("p", { text: t("step_1_desc") })]),
            ]),
            el("li", { class: "step-item" }, [
              el("span", { class: "step-num tabular", text: "02" }),
              el("div", {}, [el("h3", { text: t("step_2_title") }), el("p", { text: t("step_2_desc") })]),
            ]),
            el("li", { class: "step-item" }, [
              el("span", { class: "step-num tabular", text: "03" }),
              el("div", {}, [el("h3", { text: t("step_3_title") }), el("p", { text: t("step_3_desc") })]),
            ]),
          ]),
        ]),
        el("aside", { class: "panel" }, [
          el("div", { class: "kicker", text: t("cat_panel_sub") }),
          el("h3", { style: "margin-top:6px; font-size:19px;", text: t("cat_panel_title") }),
          catList,
        ]),
      ]),
    ]);

    root.appendChild(hero);
    root.appendChild(howBand);
  }

  /* ---------------- LOGIN PAGE (/login) ---------------- */
  function renderLogin(root) {
    const feedback = el("div", { "aria-live": "polite" });
    const emailInp = el("input", { id: "login-email", name: "email", type: "email", required: true });
    const passInp = el("input", { id: "login-password", name: "password", type: "password", required: true });

    const form = el("form", {
      class: "form-grid",
      onSubmit: async (e) => {
        e.preventDefault();
        feedback.innerHTML = "";
        try {
          const res = await api.request("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email: emailInp.value.trim(), password: passInp.value }),
          });
          api.setToken(res.token);
          await refreshSession();
          const hasPrefs = state.preferences && state.preferences.preferences.length > 0;
          navigate(hasPrefs ? "/account" : "/onboarding");
        } catch (err) {
          feedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
        }
      },
    }, [
      el("div", { class: "field" }, [el("label", { for: "login-email", text: t("email") }), emailInp]),
      el("div", { class: "field" }, [el("label", { for: "login-password", text: t("password") }), passInp]),
      el("button", { type: "submit", class: "btn btn-primary", text: t("login_submit") }),
    ]);

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { class: "auth-shell" }, [
          el("div", { class: "auth-header" }, [
            el("div", { class: "kicker", text: t("login_kicker") }),
            el("h1", { text: t("login_title") }),
            el("p", { text: t("login_sub") }),
          ]),
          form,
          feedback,
          el("p", { style: "margin-top:16px; font-size:14px;" }, [
            el("a", {
              href: "/register",
              style: "color:var(--blue-primary); font-weight:600;",
              text: t("login_switch"),
              onClick: (e) => { e.preventDefault(); navigate("/register"); },
            }),
          ]),
        ]),
      ])
    );
  }

  /* ---------------- REGISTER PAGE (/register) ---------------- */
  function renderRegister(root) {
    const feedback = el("div", { "aria-live": "polite" });
    const nameInp = el("input", { id: "reg-name", type: "text", required: true });
    const emailInp = el("input", { id: "reg-email", type: "email", required: true });
    const passInp = el("input", { id: "reg-pass", type: "password", minlength: "6", required: true });
    const countryInp = el("input", { id: "reg-country", type: "text", maxlength: "3", placeholder: "FR" });
    const cityInp = el("input", { id: "reg-city", type: "text", placeholder: "Lille" });
    const langSel = el("select", { id: "reg-lang" }, [
      el("option", { value: "en", text: "English (EN)" }),
      el("option", { value: "fr", text: "Français (FR)" }),
    ]);
    langSel.value = api.getLang();

    const form = el("form", {
      class: "form-grid",
      onSubmit: async (e) => {
        e.preventDefault();
        feedback.innerHTML = "";
        try {
          const res = await api.request("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({
              full_name: nameInp.value.trim(),
              email: emailInp.value.trim(),
              password: passInp.value,
              home_country: countryInp.value.trim(),
              home_city: cityInp.value.trim(),
              preferred_lang: langSel.value,
            }),
          });
          api.setToken(res.token);
          api.setLang(langSel.value);
          await refreshSession();
          state.onboarding.step = 1;
          navigate("/onboarding");
        } catch (err) {
          feedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
        }
      },
    }, [
      el("div", { class: "field" }, [el("label", { for: "reg-name", text: t("full_name") }), nameInp]),
      el("div", { class: "field" }, [el("label", { for: "reg-email", text: t("email") }), emailInp]),
      el("div", { class: "field" }, [el("label", { for: "reg-pass", text: t("password") }), passInp]),
      el("div", { class: "form-row-2" }, [
        el("div", { class: "field" }, [el("label", { for: "reg-country", text: t("home_country") }), countryInp]),
        el("div", { class: "field" }, [el("label", { for: "reg-city", text: t("home_city") }), cityInp]),
      ]),
      el("div", { class: "field" }, [el("label", { for: "reg-lang", text: t("pref_lang") }), langSel]),
      el("button", { type: "submit", class: "btn btn-green", text: t("reg_submit") }),
    ]);

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { class: "auth-shell" }, [
          el("div", { class: "auth-header" }, [
            el("div", { class: "kicker kicker-green", text: t("reg_kicker") }),
            el("h1", { text: t("reg_title") }),
            el("p", { text: t("reg_sub") }),
          ]),
          form,
          feedback,
          el("p", { style: "margin-top:16px; font-size:14px;" }, [
            el("a", {
              href: "/login",
              style: "color:var(--blue-primary); font-weight:600;",
              text: t("reg_switch"),
              onClick: (e) => { e.preventDefault(); navigate("/login"); },
            }),
          ]),
        ]),
      ])
    );
  }

  /* ---------------- ONBOARDING (/onboarding) ---------------- */
  function buildPriorityRow(title, sub, currentVal, onChange) {
    const levels = [
      { v: 1, label: t("prio_low") },
      { v: 2, label: t("prio_med") },
      { v: 3, label: t("prio_high") },
    ];
    const seg = el(
      "div",
      { class: "seg-3" },
      levels.map((lvl) =>
        el("button", {
          type: "button",
          class: currentVal === lvl.v ? (lvl.v === 3 ? "active-green" : "active") : "",
          text: lvl.label,
          onClick: () => onChange(lvl.v),
        })
      )
    );
    return el("div", { class: "priority-row" }, [
      el("div", { class: "priority-text" }, [el("strong", { text: title }), el("span", { text: sub })]),
      seg,
    ]);
  }

  function buildOnboardingPreferencesPayload() {
    const ob = state.onboarding;
    const prefs = [];
    const addPref = (code, extra) => {
      const def = state.criteriaByCode[code];
      if (def) prefs.push(Object.assign({ criterion_id: def.id }, extra));
    };

    if (ob.instruction_language) addPref("instruction_language", { target_text: ob.instruction_language, weight: 2.0 });
    if (ob.alternance === "true") addPref("alternance_available", { target_bool: true, weight: 2.5 });
    if (ob.city_size_vibe) addPref("city_size_vibe", { target_text: ob.city_size_vibe, weight: 1.5 });

    addPref("tuition_annual_eur", { weight: ob.prio_cost * 1.0 });
    addPref("total_annual_budget_eur", { weight: ob.prio_cost * 0.8 });
    addPref("wanted_salary_start_eur", { weight: ob.prio_career * 1.0 });
    addPref("graduate_employment_rate_pct", { weight: ob.prio_career * 1.0 });
    addPref("erasmus_bilateral_partners_count", { weight: ob.prio_intl * 1.0 });
    addPref("student_satisfaction_score", { weight: ob.prio_campus * 1.0 });
    if (ob.prio_campus >= 2) addPref("on_campus_housing_guaranteed", { target_bool: true, weight: ob.prio_campus * 0.6 });
    return prefs;
  }

  function renderOnboarding(root) {
    if (!state.user) {
      navigate("/register");
      return;
    }
    const ob = state.onboarding;
    if (ob.grade_avg === "" && state.user.grade_avg !== null) ob.grade_avg = state.user.grade_avg;
    if (ob.budget_max_eur === "" && state.user.budget_max_eur !== null) ob.budget_max_eur = state.user.budget_max_eur;

    const feedback = el("div", { "aria-live": "polite" });
    const stepper = el("div", { class: "stepper" }, [
      el("div", { class: `step-tab ${ob.step === 1 ? "active" : ob.step > 1 ? "done" : ""}` }, [
        el("span", { class: "step-tab-label", text: t("onb_s1_lbl") }),
        el("span", { class: "step-tab-title", text: t("onb_s1_title") }),
      ]),
      el("div", { class: `step-tab ${ob.step === 2 ? "active" : ob.step > 2 ? "done" : ""}` }, [
        el("span", { class: "step-tab-label", text: t("onb_s2_lbl") }),
        el("span", { class: "step-tab-title", text: t("onb_s2_title") }),
      ]),
      el("div", { class: `step-tab ${ob.step === 3 ? "active" : ""}` }, [
        el("span", { class: "step-tab-label", text: t("onb_s3_lbl") }),
        el("span", { class: "step-tab-title", text: t("onb_s3_title") }),
      ]),
    ]);

    const body = el("div", { class: "panel" });
    if (ob.step === 1) {
      const gradeInp = el("input", { id: "ob-grade", type: "number", step: "0.1", min: "0", max: "20", value: ob.grade_avg, placeholder: "14.5" });
      const budgetInp = el("input", { id: "ob-budget", type: "number", min: "0", value: ob.budget_max_eur, placeholder: "3000" });
      const presets = [
        { label: "€500 (Public)", val: "500" },
        { label: "€3,000", val: "3000" },
        { label: "€10,000", val: "10000" },
        { label: "€25,000+", val: "25000" },
      ];
      const presetRow = el(
        "div",
        { class: "preset-row" },
        presets.map((p) =>
          el("button", {
            type: "button",
            class: `preset-btn ${String(budgetInp.value) === p.val ? "active" : ""}`,
            text: p.label,
            onClick: (e) => {
              budgetInp.value = p.val;
              ob.budget_max_eur = p.val;
              presetRow.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
              e.currentTarget.classList.add("active");
            },
          })
        )
      );

      const catSel = el("select", { id: "ob-cat" }, [
        el("option", { value: "", text: t("all_categories") }),
        ...state.categories.map((c) => el("option", { value: c.id, text: c.name })),
      ]);
      catSel.value = ob.category_id;
      const countryInp = el("input", { id: "ob-country", type: "text", maxlength: "3", value: ob.country_code, placeholder: "FR, DE, NL..." });

      body.appendChild(
        el("div", { class: "form-grid" }, [
          el("div", { class: "field" }, [
            el("label", { for: "ob-grade", text: t("onb_grade") }),
            gradeInp,
            el("span", { class: "field-hint", text: t("onb_grade_hint") }),
          ]),
          el("div", { class: "field" }, [
            el("label", { for: "ob-budget", text: t("onb_budget") }),
            budgetInp,
            presetRow,
            el("span", { class: "field-hint", text: t("onb_budget_hint") }),
          ]),
          el("div", { class: "form-row-2" }, [
            el("div", { class: "field" }, [el("label", { for: "ob-cat", text: t("onb_target_cat") }), catSel]),
            el("div", { class: "field" }, [el("label", { for: "ob-country", text: t("onb_target_country") }), countryInp]),
          ]),
          el("div", { style: "display:flex; justify-content:space-between; margin-top:8px;" }, [
            el("button", { type: "button", class: "btn btn-ghost", text: t("onb_skip"), onClick: () => navigate("/explore") }),
            el("button", {
              type: "button",
              class: "btn btn-primary",
              text: t("onb_next"),
              onClick: () => {
                ob.grade_avg = gradeInp.value;
                ob.budget_max_eur = budgetInp.value;
                ob.category_id = catSel.value;
                ob.country_code = countryInp.value.trim().toUpperCase();
                ob.step = 2;
                renderRoute();
              },
            }),
          ]),
        ])
      );
    } else if (ob.step === 2) {
      const langSel = el("select", { id: "ob-lang" }, [
        el("option", { value: "", text: "-- Any --" }),
        el("option", { value: "local_only", text: "Local language" }),
        el("option", { value: "english_taught", text: "English-taught" }),
        el("option", { value: "bilingual", text: "Bilingual" }),
      ]);
      langSel.value = ob.instruction_language;
      langSel.addEventListener("change", () => { ob.instruction_language = langSel.value; });

      const altSel = el("select", { id: "ob-alt" }, [
        el("option", { value: "", text: "No preference" }),
        el("option", { value: "true", text: "Yes, I want work-study (Alternance)" }),
      ]);
      altSel.value = ob.alternance;
      altSel.addEventListener("change", () => { ob.alternance = altSel.value; });

      const citySel = el("select", { id: "ob-city" }, [
        el("option", { value: "", text: "Any city size" }),
        el("option", { value: "major_metropolis", text: "Major metropolis (Paris, Berlin, Madrid...)" }),
        el("option", { value: "mid_student_town", text: "Mid-sized student town (Lille, Leuven, Bologna...)" }),
        el("option", { value: "rural_campus", text: "Quiet campus town" }),
      ]);
      citySel.value = ob.city_size_vibe;
      citySel.addEventListener("change", () => { ob.city_size_vibe = citySel.value; });

      const prioBox = el("div", { style: "margin-top:8px;" }, [
        el("h3", { style: "font-size:15px; margin-bottom:4px;", text: t("onb_prio_title") }),
        buildPriorityRow(t("onb_p_cost"), t("onb_p_cost_sub"), ob.prio_cost, (v) => { ob.prio_cost = v; renderRoute(); }),
        buildPriorityRow(t("onb_p_career"), t("onb_p_career_sub"), ob.prio_career, (v) => { ob.prio_career = v; renderRoute(); }),
        buildPriorityRow(t("onb_p_intl"), t("onb_p_intl_sub"), ob.prio_intl, (v) => { ob.prio_intl = v; renderRoute(); }),
        buildPriorityRow(t("onb_p_campus"), t("onb_p_campus_sub"), ob.prio_campus, (v) => { ob.prio_campus = v; renderRoute(); }),
      ]);

      body.appendChild(
        el("div", { class: "form-grid" }, [
          el("div", { class: "form-row-2" }, [
            el("div", { class: "field" }, [el("label", { for: "ob-lang", text: t("onb_lang_q") }), langSel]),
            el("div", { class: "field" }, [el("label", { for: "ob-alt", text: t("onb_alt_q") }), altSel]),
          ]),
          el("div", { class: "field" }, [el("label", { for: "ob-city", text: t("onb_city_q") }), citySel]),
          prioBox,
          el("div", { style: "display:flex; justify-content:space-between; margin-top:12px;" }, [
            el("button", { type: "button", class: "btn btn-secondary", text: t("onb_back"), onClick: () => { ob.step = 1; renderRoute(); } }),
            el("button", { type: "button", class: "btn btn-primary", text: t("onb_next"), onClick: () => { ob.step = 3; renderRoute(); } }),
          ]),
        ])
      );
    } else {
      const prioLabel = (v) => (v === 3 ? t("prio_high") : v === 1 ? t("prio_low") : t("prio_med"));
      const catName = state.categories.find((c) => String(c.id) === String(ob.category_id))?.name || t("all_categories");

      const summary = el("ul", { class: "key-value-list" }, [
        el("li", {}, [el("span", { text: t("onb_grade") }), el("strong", { class: "tabular", text: ob.grade_avg ? `${ob.grade_avg} / 20` : "—" })]),
        el("li", {}, [el("span", { text: t("onb_budget") }), el("strong", { class: "tabular", text: ob.budget_max_eur ? `€${ob.budget_max_eur} / yr` : "No limit" })]),
        el("li", {}, [el("span", { text: t("onb_target_cat") }), el("strong", { text: catName })]),
        el("li", {}, [el("span", { text: t("onb_lang_q") }), el("strong", { text: ob.instruction_language || "Any" })]),
        el("li", {}, [el("span", { text: t("onb_p_cost") }), el("strong", { text: prioLabel(ob.prio_cost) })]),
        el("li", {}, [el("span", { text: t("onb_p_career") }), el("strong", { text: prioLabel(ob.prio_career) })]),
        el("li", {}, [el("span", { text: t("onb_p_intl") }), el("strong", { text: prioLabel(ob.prio_intl) })]),
        el("li", {}, [el("span", { text: t("onb_p_campus") }), el("strong", { text: prioLabel(ob.prio_campus) })]),
      ]);

      body.appendChild(summary);
      body.appendChild(
        el("div", { style: "display:flex; justify-content:space-between; margin-top:20px;" }, [
          el("button", { type: "button", class: "btn btn-secondary", text: t("onb_back"), onClick: () => { ob.step = 2; renderRoute(); } }),
          el("button", {
            type: "button",
            class: "btn btn-green",
            text: t("onb_finish"),
            onClick: async () => {
              feedback.innerHTML = "";
              try {
                await api.request("/api/preferences", {
                  method: "PUT",
                  body: JSON.stringify({
                    grade_avg: ob.grade_avg !== "" ? Number(ob.grade_avg) : null,
                    budget_max_eur: ob.budget_max_eur !== "" ? Number(ob.budget_max_eur) : null,
                    preferences: buildOnboardingPreferencesPayload(),
                  }),
                });
                await refreshSession();
                navigate("/explore");
              } catch (err) {
                feedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
              }
            },
          }),
        ])
      );
    }

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { class: "onboarding-shell" }, [
          el("div", { style: "margin-bottom:20px;" }, [
            el("div", { class: "kicker kicker-green", text: t("onb_kicker") }),
            el("h1", { style: "font-size:28px; margin-top:6px;", text: t("onb_title") }),
            el("p", { class: "measure", style: "margin-top:6px;", text: t("onb_sub") }),
          ]),
          stepper,
          body,
          feedback,
        ]),
      ])
    );
  }

  /* ---------------- ACCOUNT PAGE (/account) ---------------- */
  function renderAccount(root) {
    if (!state.user) {
      navigate("/login");
      return;
    }
    const u = state.user;
    const prefs = state.preferences || { preferences: [] };
    const feedback = el("div", { "aria-live": "polite" });

    const gradeInp = el("input", { id: "acc-grade", type: "number", step: "0.1", min: "0", max: "20", value: u.grade_avg ?? "" });
    const budgetInp = el("input", { id: "acc-budget", type: "number", min: "0", value: u.budget_max_eur ?? "" });

    const profilePanel = el("div", { class: "panel" }, [
      el("h2", { style: "font-size:19px;", text: t("acc_profile") }),
      el("ul", { class: "key-value-list", style: "margin-bottom:16px;" }, [
        el("li", {}, [el("span", { text: t("full_name") }), el("strong", { text: u.full_name || "—" })]),
        el("li", {}, [el("span", { text: t("email") }), el("strong", { text: u.email })]),
        el("li", {}, [el("span", { text: t("home_city") }), el("strong", { text: [u.home_city, u.home_country].filter(Boolean).join(", ") || "—" })]),
      ]),
      el("form", {
        class: "form-grid",
        onSubmit: async (e) => {
          e.preventDefault();
          feedback.innerHTML = "";
          try {
            await api.request("/api/preferences", {
              method: "PUT",
              body: JSON.stringify({
                grade_avg: gradeInp.value !== "" ? Number(gradeInp.value) : null,
                budget_max_eur: budgetInp.value !== "" ? Number(budgetInp.value) : null,
              }),
            });
            await refreshSession();
            feedback.appendChild(el("div", { class: "alert alert-success", text: t("onb_saved_ok") }));
          } catch (err) {
            feedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
          }
        },
      }, [
        el("div", { class: "field" }, [el("label", { for: "acc-grade", text: t("onb_grade") }), gradeInp]),
        el("div", { class: "field" }, [el("label", { for: "acc-budget", text: t("onb_budget") }), budgetInp]),
        el("div", { style: "display:flex; gap:10px; flex-wrap:wrap;" }, [
          el("button", { type: "submit", class: "btn btn-primary", text: t("acc_save") }),
          el("button", { type: "button", class: "btn btn-secondary", text: t("acc_re_onboard"), onClick: () => { state.onboarding.step = 1; navigate("/onboarding"); } }),
        ]),
      ]),
      feedback,
    ]);

    const critFeedback = el("div", { "aria-live": "polite" });
    const grpSel = el("select", { id: "new-crit-group" }, state.groups.map((g) => el("option", { value: g.code, text: `${g.code}. ${g.name}` })));
    const codeInp = el("input", { id: "new-crit-code", type: "text", placeholder: "bike_lanes_score", required: true });
    const nameEnInp = el("input", { id: "new-crit-en", type: "text", placeholder: "Bike lane safety score", required: true });
    const typeSel = el("select", { id: "new-crit-type" }, [
      el("option", { value: "numeric", text: "numeric" }),
      el("option", { value: "boolean", text: "boolean" }),
    ]);

    const prefsPanel = el("div", { class: "panel" }, [
      el("h2", { style: "font-size:19px;", text: t("acc_prefs") }),
      prefs.preferences.length === 0
        ? el("p", { style: "margin-top:10px;", text: t("acc_no_prefs") })
        : el(
            "ul",
            { class: "key-value-list" },
            prefs.preferences.map((p) => {
              const def = state.criteriaByCode[p.code];
              const label = def ? def.name : p.code;
              const detail = p.target_text || (p.target_bool !== null ? (p.target_bool ? "Yes" : "No") : `weight ${p.weight}`);
              return el("li", {}, [
                el("span", { text: label }),
                el("strong", { class: "tabular", text: detail }),
              ]);
            })
          ),
      el("details", { style: "margin-top:20px; border-top:1px solid var(--border-hairline); padding-top:14px;" }, [
        el("summary", { style: "cursor:pointer; font-weight:700; font-size:14px;", text: t("acc_add_crit") }),
        el("form", {
          class: "form-grid",
          style: "margin-top:12px;",
          onSubmit: async (e) => {
            e.preventDefault();
            critFeedback.innerHTML = "";
            try {
              await api.request("/api/criteria", {
                method: "POST",
                body: JSON.stringify({
                  group_code: grpSel.value,
                  code: codeInp.value.trim(),
                  name_en: nameEnInp.value.trim(),
                  name_fr: nameEnInp.value.trim(),
                  value_type: typeSel.value,
                }),
              });
              await loadMetadata();
              critFeedback.appendChild(el("div", { class: "alert alert-success", text: "Dynamic criterion added!" }));
              codeInp.value = "";
              nameEnInp.value = "";
            } catch (err) {
              critFeedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
            }
          },
        }, [
          el("div", { class: "form-row-2" }, [
            el("div", { class: "field" }, [el("label", { for: "new-crit-group", text: "Group" }), grpSel]),
            el("div", { class: "field" }, [el("label", { for: "new-crit-type", text: "Type" }), typeSel]),
          ]),
          el("div", { class: "field" }, [el("label", { for: "new-crit-code", text: "Code" }), codeInp]),
          el("div", { class: "field" }, [el("label", { for: "new-crit-en", text: "Label" }), nameEnInp]),
          el("button", { type: "submit", class: "btn btn-green btn-sm", text: "Add Criterion" }),
          critFeedback,
        ]),
      ]),
    ]);

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { style: "margin-bottom:20px;" }, [
          el("div", { class: "kicker", text: t("acc_kicker") }),
          el("h1", { style: "font-size:30px; margin-top:6px;", text: t("acc_title") }),
        ]),
        el("div", { class: "account-grid" }, [profilePanel, prefsPanel]),
      ])
    );
  }

  /* ---------------- EXPLORE PAGE (/explore) ---------------- */
  function renderExplore(root) {
    const resultsSlot = el("div", { "aria-live": "polite" });
    const catSel = el("select", { id: "exp-cat" }, [
      el("option", { value: "", text: t("all_categories") }),
      ...state.categories.map((c) => el("option", { value: c.id, text: c.name })),
    ]);
    if (state.onboarding.category_id) catSel.value = state.onboarding.category_id;

    const pubSel = el("select", { id: "exp-pub" }, [
      el("option", { value: "", text: t("any_sector") }),
      el("option", { value: "true", text: t("public_only") }),
      el("option", { value: "false", text: t("private_only") }),
    ]);
    const countryInp = el("input", {
      id: "exp-country",
      type: "text",
      maxlength: "3",
      value: state.onboarding.country_code || "",
      placeholder: "FR, DE, NL...",
    });
    const gradeInp = el("input", {
      id: "exp-grade",
      type: "number",
      step: "0.1",
      min: "0",
      max: "20",
      value: state.user?.grade_avg ?? "",
      placeholder: "14.5",
    });
    const budgetInp = el("input", {
      id: "exp-budget",
      type: "number",
      min: "0",
      value: state.user?.budget_max_eur ?? "",
      placeholder: "5000",
    });
    const qInp = el("input", { id: "exp-q", type: "text", placeholder: "Lille, engineering, Paris..." });

    const savedMap = {};
    (state.preferences?.preferences || []).forEach((p) => {
      savedMap[p.criterion_id] = p;
    });

    const critContainer = el("div", { class: "criteria-accordion" });
    state.groups.forEach((g) => {
      const details = el("details", {}, [
        el("summary", { text: `${g.code}. ${g.name} (${g.criteria.length})` }),
      ]);
      g.criteria.forEach((c) => {
        const saved = savedMap[c.id];
        let targetEl;
        if (c.value_type === "boolean") {
          targetEl = el("select", { class: "crit-target" }, [
            el("option", { value: "", text: "--" }),
            el("option", { value: "true", text: "Yes" }),
            el("option", { value: "false", text: "No" }),
          ]);
          if (saved && saved.target_bool !== null) targetEl.value = saved.target_bool ? "true" : "false";
        } else if (c.value_type === "enum") {
          targetEl = el("select", { class: "crit-target" }, [
            el("option", { value: "", text: "--" }),
            ...(c.enum_options || []).map((o) => el("option", { value: o, text: o })),
          ]);
          if (saved && saved.target_text) targetEl.value = saved.target_text;
        } else {
          targetEl = el("input", {
            type: "number",
            step: "any",
            class: "crit-target",
            placeholder: "Target",
            value: saved && saved.target_num !== null ? saved.target_num : "",
          });
        }
        const weightEl = el("input", {
          type: "number",
          step: "0.1",
          min: "0",
          max: "10",
          class: "crit-weight",
          value: saved ? saved.weight : c.default_weight,
        });
        const item = el("div", { class: "criterion-item", "data-criterion-id": c.id, "data-value-type": c.value_type }, [
          el("div", { class: "criterion-item-head" }, [
            el("span", { text: c.name }),
            el("span", { class: "brand-sub", text: c.unit || "" }),
          ]),
          el("div", { class: "criterion-controls" }, [targetEl, weightEl]),
        ]);
        details.appendChild(item);
      });
      critContainer.appendChild(details);
    });

    function collectPrefs() {
      const prefs = [];
      critContainer.querySelectorAll(".criterion-item").forEach((row) => {
        const target = row.querySelector(".crit-target").value.trim();
        const weight = Number(row.querySelector(".crit-weight").value || 1);
        if (!target) return;
        const item = { criterion_id: Number(row.dataset.criterionId), weight };
        if (row.dataset.valueType === "boolean") item.target_bool = target === "true";
        else if (row.dataset.valueType === "enum") item.target_text = target;
        else item.target_num = Number(target);
        prefs.push(item);
      });
      return prefs;
    }

    async function runSearch() {
      resultsSlot.innerHTML = "";
      if (state.exploreTab === "parcoursup") {
        try {
          const data = await api.request(`/api/gov/parcoursup?limit=100&q=${encodeURIComponent(qInp.value.trim())}`);
          const recs = data.results || [];
          if (recs.length === 0) {
            resultsSlot.appendChild(el("div", { class: "alert alert-info", text: t("no_results") }));
            return;
          }

          let map = null;
          const markers = [];
          const mapEl = el("div", { class: "explore-map", "aria-label": "Interactive schools map" });
          resultsSlot.appendChild(el("div", { class: "explore-map-wrap" }, mapEl));

          const rowEls = [];
          const selectRow = (idx, scroll = false) => {
            rowEls.forEach((tr, i) => tr.classList.toggle("selected-row", i === idx));
            if (scroll && rowEls[idx]) {
              rowEls[idx].scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          };

          const table = el("table", { class: "results-table" }, [
            el("thead", {}, el("tr", {}, [
              el("th", { text: "Institution" }),
              el("th", { text: "Program" }),
              el("th", { text: "City" }),
              el("th", { text: "Access Rate" }),
            ])),
            el("tbody", {}, recs.map((r, idx) => {
              const tr = el("tr", {
                onClick: () => {
                  selectRow(idx, false);
                  if (map && markers[idx]) {
                    map.setView(markers[idx].getLatLng(), Math.max(map.getZoom(), 11));
                    markers[idx].openPopup();
                  }
                },
              }, [
                el("td", {}, el("strong", { text: r.g_ea_lib_vx || "—" })),
                el("td", { text: r.lib_for_voe_ins || r.fili || "—" }),
                el("td", { text: r.ville_etab || r.dep_lib || "—" }),
                el("td", { class: "tabular", text: r.taux_acces_ens !== undefined ? `${r.taux_acces_ens}%` : "—" }),
              ]);
              rowEls.push(tr);
              return tr;
            })),
          ]);
          resultsSlot.appendChild(el("div", { class: "results-table-wrap" }, table));

          if (typeof L !== "undefined") {
            map = L.map(mapEl).setView([46.6, 2.4], 5);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
              attribution: "&copy; OpenStreetMap",
              maxZoom: 18,
            }).addTo(map);
            const bounds = [];
            recs.forEach((r, idx) => {
              const geo = r.g_olocalisation_des_formations;
              if (!geo || typeof geo.lat !== "number" || typeof geo.lon !== "number") return;
              const marker = L.marker([geo.lat, geo.lon]).addTo(map);
              const popupNode = el("div", {}, [
                el("strong", { style: "display:block;", text: r.g_ea_lib_vx || "—" }),
                el("span", { style: "display:block;font-size:12px;", text: r.lib_for_voe_ins || r.fili || "" }),
                r.lien_form_psup
                  ? el("a", { href: r.lien_form_psup, target: "_blank", rel: "noopener noreferrer", text: "Parcoursup →" })
                  : null,
              ].filter(Boolean));
              marker.bindPopup(popupNode);
              marker.on("click", () => selectRow(idx, true));
              markers[idx] = marker;
              bounds.push([geo.lat, geo.lon]);
            });
            if (bounds.length > 0) {
              map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
            }
          }
        } catch (err) {
          resultsSlot.appendChild(el("div", { class: "alert alert-error", text: err.message }));
        }
        return;
      }

      try {
        const localPrefs = collectPrefs();
        const data = await api.request("/api/search", {
          method: "POST",
          body: JSON.stringify({
            category_id: catSel.value ? Number(catSel.value) : null,
            is_public: pubSel.value === "" ? null : pubSel.value === "true",
            country_code: countryInp.value.trim() || null,
            student_grade: gradeInp.value !== "" ? Number(gradeInp.value) : null,
            max_budget_eur: budgetInp.value !== "" ? Number(budgetInp.value) : null,
            query: qInp.value.trim(),
            preferences: localPrefs.length > 0 ? localPrefs : undefined,
          }),
        });
        const rows = data.results || [];
        if (rows.length === 0) {
          resultsSlot.appendChild(el("div", { class: "alert alert-info", text: t("no_results") }));
          return;
        }
        const table = el("table", { class: "results-table" }, [
          el("thead", {}, el("tr", {}, [
            el("th", { text: "University" }),
            el("th", { text: "Category" }),
            el("th", { text: "Tuition" }),
            el("th", { text: "Match" }),
            el("th", { text: "Admission" }),
          ])),
          el("tbody", {}, rows.map((u) => el("tr", {}, [
            el("td", {}, [
              el("strong", { style: "display:block;", text: u.name }),
              el("span", { class: "brand-sub", text: `${u.city}, ${u.country_code}` }),
            ]),
            el("td", { text: u.category_name }),
            el("td", { class: "tabular", text: `€${u.tuition_annual_eur}` }),
            el("td", { class: `tabular ${u.match_score >= 75 ? "score-good" : "score-mid"}`, text: `${u.match_score}%` }),
            el("td", { class: "tabular", text: `${u.admission_probability}%` }),
          ]))),
        ]);
        resultsSlot.appendChild(el("div", { class: "results-table-wrap" }, table));
      } catch (err) {
        resultsSlot.appendChild(el("div", { class: "alert alert-error", text: err.message }));
      }
    }

    const tabs = el("div", { class: "segmented-tabs" }, [
      el("button", {
        type: "button",
        class: `segmented-btn ${state.exploreTab === "unisup" ? "active" : ""}`,
        text: t("tab_unisup"),
        onClick: () => { state.exploreTab = "unisup"; renderRoute(); },
      }),
      el("button", {
        type: "button",
        class: `segmented-btn ${state.exploreTab === "parcoursup" ? "active" : ""}`,
        text: t("tab_parcoursup"),
        onClick: () => { state.exploreTab = "parcoursup"; renderRoute(); },
      }),
    ]);

    const sidebar = el("aside", { class: "panel" }, [
      el("form", {
        class: "form-grid",
        onSubmit: (e) => { e.preventDefault(); runSearch(); },
      }, [
        el("div", { class: "field" }, [el("label", { for: "exp-q", text: "Keyword" }), qInp]),
        el("div", { class: "field" }, [el("label", { for: "exp-cat", text: "Category" }), catSel]),
        el("div", { class: "form-row-2" }, [
          el("div", { class: "field" }, [el("label", { for: "exp-pub", text: "Sector" }), pubSel]),
          el("div", { class: "field" }, [el("label", { for: "exp-country", text: "Country" }), countryInp]),
        ]),
        el("div", { class: "form-row-2" }, [
          el("div", { class: "field" }, [el("label", { for: "exp-grade", text: "Grade (/20)" }), gradeInp]),
          el("div", { class: "field" }, [el("label", { for: "exp-budget", text: "Max EUR" }), budgetInp]),
        ]),
        el("button", { type: "submit", class: "btn btn-primary", text: t("run_search") }),
        critContainer,
      ]),
    ]);

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { style: "margin-bottom:18px;" }, [
          el("div", { class: "kicker", text: t("exp_kicker") }),
          el("h1", { style: "font-size:30px; margin-top:6px;", text: t("exp_title") }),
        ]),
        tabs,
        el("div", { class: "workspace-grid" }, [sidebar, el("div", { style: "min-width:0;" }, resultsSlot)]),
      ])
    );
    runSearch();
  }

  /* ---------------- AI TUTOR PAGE (/tutor) ---------------- */
  function renderTutor(root) {
    const out = el("div", { "aria-live": "polite" });
    const promptInp = el("textarea", { id: "tutor-prompt", placeholder: "e.g. I enjoy math and computer science, budget under 2000 EUR/year..." });
    const careerInp = el("input", { id: "tutor-career", type: "text", placeholder: "Software Engineer, Data Scientist..." });

    const form = el("form", {
      class: "form-grid",
      onSubmit: async (e) => {
        e.preventDefault();
        out.innerHTML = "";
        try {
          const res = await api.request("/api/tutor/advice", {
            method: "POST",
            body: JSON.stringify({ prompt: promptInp.value.trim(), target_career: careerInp.value.trim() }),
          });
          const insight = res.career_salary_insight || {};
          out.appendChild(
            el("div", { class: "panel", style: "margin-top:20px;" }, [
              el("div", { class: "kicker kicker-green", text: res.message }),
              el("ul", { class: "key-value-list" }, [
                el("li", {}, [el("span", { text: "Target Career" }), el("strong", { text: insight.target_career || "—" })]),
                el("li", {}, [el("span", { text: "Expected Start Salary" }), el("strong", { class: "tabular", text: insight.estimated_start_salary_eur ? `€${insight.estimated_start_salary_eur}/yr` : "—" })]),
                el("li", {}, [el("span", { text: "Sample Hiring Companies" }), el("strong", { text: (insight.sample_companies || []).join(" · ") })]),
                el("li", {}, [el("span", { text: "Recommended Criteria" }), el("strong", { text: (res.recommended_criteria_codes || []).join(", ") })]),
              ]),
            ])
          );
        } catch (err) {
          out.appendChild(el("div", { class: "alert alert-error", text: err.message }));
        }
      },
    }, [
      el("div", { class: "field" }, [el("label", { for: "tutor-career", text: "Target Profession (optional)" }), careerInp]),
      el("div", { class: "field" }, [el("label", { for: "tutor-prompt", text: "Your question or academic profile" }), promptInp]),
      el("button", { type: "submit", class: "btn btn-primary", text: t("tutor_ask") }),
    ]);

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { style: "max-width:680px; margin:0 auto;" }, [
          el("div", { class: "kicker", text: t("tutor_kicker") }),
          el("h1", { style: "font-size:30px; margin-top:6px;", text: t("tutor_title") }),
          el("p", { class: "measure", style: "margin:8px 0 20px;", text: t("tutor_sub") }),
          el("div", { class: "panel" }, form),
          out,
        ]),
      ])
    );
  }

  function renderRoute() {
    updateHeader();
    const root = document.getElementById("main-content");
    root.innerHTML = "";
    const path = window.location.pathname || "/";
    if (path === "/login") renderLogin(root);
    else if (path === "/register") renderRegister(root);
    else if (path === "/onboarding") renderOnboarding(root);
    else if (path === "/account") renderAccount(root);
    else if (path === "/explore") renderExplore(root);
    else if (path === "/tutor") renderTutor(root);
    else renderLanding(root);
  }

  function buildTutorWidgetElements() {
    const out = el("div", { "aria-live": "polite" });
    const promptInp = el("textarea", {
      placeholder: "e.g. I enjoy math and computer science, budget under 2000 EUR/year...",
    });
    const careerInp = el("input", {
      type: "text",
      placeholder: "Software Engineer, Data Scientist...",
    });

    const form = el("form", {
      class: "form-grid",
      onSubmit: async (e) => {
        e.preventDefault();
        out.innerHTML = "";
        try {
          const res = await api.request("/api/tutor/advice", {
            method: "POST",
            body: JSON.stringify({ prompt: promptInp.value.trim(), target_career: careerInp.value.trim() }),
          });
          const insight = res.career_salary_insight || {};
          out.appendChild(
            el("div", { class: "panel", style: "margin-top:16px;" }, [
              el("div", { class: "kicker kicker-green", text: res.message }),
              el("ul", { class: "key-value-list" }, [
                el("li", {}, [el("span", { text: "Target Career" }), el("strong", { text: insight.target_career || "—" })]),
                el("li", {}, [el("span", { text: "Expected Start Salary" }), el("strong", { class: "tabular", text: insight.estimated_start_salary_eur ? `€${insight.estimated_start_salary_eur}/yr` : "—" })]),
                el("li", {}, [el("span", { text: "Sample Hiring Companies" }), el("strong", { text: (insight.sample_companies || []).join(" · ") })]),
                el("li", {}, [el("span", { text: "Recommended Criteria" }), el("strong", { text: (res.recommended_criteria_codes || []).join(", ") })]),
              ]),
            ])
          );
        } catch (err) {
          out.appendChild(el("div", { class: "alert alert-error", text: err.message }));
        }
      },
    }, [
      el("div", { class: "field" }, [el("label", { text: "Target Profession (optional)" }), careerInp]),
      el("div", { class: "field" }, [el("label", { text: "Your question or academic profile" }), promptInp]),
      el("button", { type: "submit", class: "btn btn-primary", text: t("tutor_ask") }),
    ]);

    return { form, out };
  }

  function initFloatingTutor() {
    if (document.getElementById("tutor-fab")) return;

    const { form, out } = buildTutorWidgetElements();
    const panel = el("aside", {
      id: "tutor-float",
      class: "tutor-float",
      hidden: true,
      role: "dialog",
      "aria-label": t("nav_tutor"),
    }, [
      el("div", { class: "tutor-float-head" }, [
        el("strong", { text: t("nav_tutor") }),
        el("button", {
          type: "button",
          class: "tutor-float-close",
          "aria-label": "Close",
          text: "×",
          onClick: () => { panel.hidden = true; },
        }),
      ]),
      el("div", { class: "tutor-float-body" }, [form, out]),
    ]);

    const fab = el("button", {
      id: "tutor-fab",
      type: "button",
      class: "tutor-fab",
      "aria-expanded": "false",
      onClick: () => {
        panel.hidden = !panel.hidden;
        fab.setAttribute("aria-expanded", String(!panel.hidden));
      },
    }, [
      el("span", { text: t("nav_tutor") }),
    ]);

    document.body.append(panel, fab);
  }

  async function init() {
    document.querySelectorAll("[data-route]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const route = a.getAttribute("data-route");
        if (route === "/tutor") {
          const panel = document.getElementById("tutor-float");
          const fab = document.getElementById("tutor-fab");
          if (panel && fab) {
            panel.hidden = !panel.hidden;
            fab.setAttribute("aria-expanded", String(!panel.hidden));
            return;
          }
        }
        navigate(route);
      });
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        api.setLang(btn.getAttribute("data-lang"));
        await loadMetadata();
        renderRoute();
      });
    });

    document.getElementById("header-logout-btn").addEventListener("click", async () => {
      try {
        await api.request("/api/auth/logout", { method: "POST", body: "{}" });
      } finally {
        api.setToken("");
        state.user = null;
        state.preferences = null;
        navigate("/");
      }
    });

    window.addEventListener("popstate", renderRoute);
    await Promise.all([loadMetadata(), refreshSession()]);
    renderRoute();
    initFloatingTutor();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
