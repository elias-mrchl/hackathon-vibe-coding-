(function () {
  const api = window.UniSupApi;
  function defaultOnboardingAnswers() {
    return {
      countries: [],
      tuition_range: "",
      total_budget: "",
      aid_options: [],
      salary_range: "",
      career_support: [],
      career_path: "",
      sector: "",
      category_codes: [],
      teaching_style: "",
      assessment_method: "",
      academic_extras: [],
      intl_mobility: [],
      intl_ratio: "",
      grade_range: "",
      entry_style: [],
      class_env: [],
      loc_vibe: [],
      housing_prefs: [],
      campus_facilities: [],
      student_life: [],
    };
  }

  const state = {
    user: null,
    categories: [],
    groups: [],
    criteriaByCode: {},
    preferences: null,
    onboarding: {
      step: 0,
      dir: "next",
      done: false,
      loading: false,
      suggestions: null,
      answers: defaultOnboardingAnswers(),
    },
    exploreTab: "unisup",
  };

  function resetOnboarding() {
    state.onboarding = {
      step: 0,
      dir: "next",
      done: false,
      loading: false,
      suggestions: null,
      answers: defaultOnboardingAnswers(),
    };
  }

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
    document.querySelectorAll(".nav-link, .drawer-link").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-route") === path);
    });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang") === api.getLang());
    });
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.getAttribute("data-i18n"));
    });

    const signedIn = Boolean(state.user);
    const navAcc = document.getElementById("nav-account-link");
    if (navAcc) navAcc.hidden = !signedIn;
    document.getElementById("header-login-btn").hidden = signedIn;
    document.getElementById("header-register-btn").hidden = signedIn;

    const dUserBox = document.getElementById("drawer-user-box");
    if (dUserBox) {
      dUserBox.hidden = !signedIn;
      if (signedIn) {
        document.getElementById("drawer-user-name").textContent = state.user.full_name || state.user.email;
        document.getElementById("drawer-user-email").textContent = state.user.email;
      }
    }
    const dAcc = document.getElementById("drawer-account-link");
    const dOnb = document.getElementById("drawer-onboarding-link");
    const dLogout = document.getElementById("drawer-logout-btn");
    const dLogin = document.getElementById("drawer-login-link");
    const dReg = document.getElementById("drawer-register-link");
    if (dAcc) dAcc.hidden = !signedIn;
    if (dOnb) dOnb.hidden = !signedIn;
    if (dLogout) dLogout.hidden = !signedIn;
    if (dLogin) dLogin.hidden = signedIn;
    if (dReg) dReg.hidden = signedIn;
  }

  function openDrawer() {
    const drawer = document.getElementById("nav-drawer");
    const scrim = document.getElementById("drawer-scrim");
    const btn = document.getElementById("menu-toggle-btn");
    if (!drawer || !scrim) return;
    drawer.hidden = false;
    scrim.hidden = false;
    requestAnimationFrame(() => drawer.classList.add("open"));
    if (btn) btn.setAttribute("aria-expanded", "true");
  }

  function closeDrawer() {
    const drawer = document.getElementById("nav-drawer");
    const scrim = document.getElementById("drawer-scrim");
    const btn = document.getElementById("menu-toggle-btn");
    if (!drawer || !scrim) return;
    drawer.classList.remove("open");
    drawer.hidden = true;
    scrim.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  async function performLogout() {
    closeDrawer();
    try {
      await api.request("/api/auth/logout", { method: "POST", body: "{}" });
    } finally {
      api.setToken("");
      state.user = null;
      state.preferences = null;
      resetOnboarding();
      navigate("/");
    }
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
  function svgEye(visible) {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("width", "18");
    s.setAttribute("height", "18");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "1.8");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    if (visible) {
      const p1 = document.createElementNS(ns, "path");
      p1.setAttribute("d", "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94");
      const p2 = document.createElementNS(ns, "path");
      p2.setAttribute("d", "M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19");
      const p3 = document.createElementNS(ns, "line");
      p3.setAttribute("x1", "1");
      p3.setAttribute("y1", "1");
      p3.setAttribute("x2", "23");
      p3.setAttribute("y2", "23");
      s.append(p1, p2, p3);
    } else {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z");
      const c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", "12");
      c.setAttribute("cy", "12");
      c.setAttribute("r", "3");
      s.append(p, c);
    }
    return s;
  }

  function passwordField(id, passInp) {
    const toggleBtn = el("button", {
      type: "button",
      class: "password-toggle",
      "aria-label": t("show_password"),
      "aria-pressed": "false",
    }, svgEye(false));

    toggleBtn.addEventListener("click", () => {
      const showing = passInp.type === "text";
      passInp.type = showing ? "password" : "text";
      toggleBtn.setAttribute("aria-label", showing ? t("show_password") : t("hide_password"));
      toggleBtn.setAttribute("aria-pressed", String(!showing));
      toggleBtn.innerHTML = "";
      toggleBtn.appendChild(svgEye(!showing));
    });

    return el("div", { class: "field" }, [
      el("label", { for: id, text: t("password") }),
      el("div", { class: "password-wrap" }, [passInp, toggleBtn]),
    ]);
  }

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
      passwordField("login-password", passInp),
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
          resetOnboarding();
          navigate("/onboarding");
        } catch (err) {
          feedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
        }
      },
    }, [
      el("div", { class: "field" }, [el("label", { for: "reg-name", text: t("full_name") }), nameInp]),
      el("div", { class: "field" }, [el("label", { for: "reg-email", text: t("email") }), emailInp]),
      passwordField("reg-pass", passInp),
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
  function svgCheck() {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("width", "13");
    s.setAttribute("height", "13");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "3");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(ns, "polyline");
    p.setAttribute("points", "20 6 9 17 4 12");
    s.appendChild(p);
    return s;
  }

  function svgArrowRight() {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("width", "20");
    s.setAttribute("height", "20");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2.2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    const l = document.createElementNS(ns, "line");
    l.setAttribute("x1", "5");
    l.setAttribute("y1", "12");
    l.setAttribute("x2", "19");
    l.setAttribute("y2", "12");
    const p = document.createElementNS(ns, "polyline");
    p.setAttribute("points", "12 5 19 12 12 19");
    s.append(l, p);
    return s;
  }

  const EU_COUNTRIES = [
    { code: "FR", en: "France", fr: "France" },
    { code: "DE", en: "Germany", fr: "Allemagne" },
    { code: "CH", en: "Switzerland", fr: "Suisse" },
    { code: "NL", en: "Netherlands", fr: "Pays-Bas" },
    { code: "BE", en: "Belgium", fr: "Belgique" },
    { code: "ES", en: "Spain", fr: "Espagne" },
    { code: "IT", en: "Italy", fr: "Italie" },
    { code: "AT", en: "Austria", fr: "Autriche" },
    { code: "SE", en: "Sweden", fr: "Suède" },
    { code: "DK", en: "Denmark", fr: "Danemark" },
    { code: "FI", en: "Finland", fr: "Finlande" },
    { code: "IE", en: "Ireland", fr: "Irlande" },
    { code: "PT", en: "Portugal", fr: "Portugal" },
    { code: "PL", en: "Poland", fr: "Pologne" },
    { code: "CZ", en: "Czechia", fr: "Tchéquie" },
    { code: "NO", en: "Norway", fr: "Norvège" },
  ];

  function getOnboardingQuestions() {
    const fr = api.getLang() === "fr";
    const specializedCodes = [
      "engineering_school",
      "business_school",
      "applied_sciences",
      "grande_ecole",
      "medical_health",
      "law_political",
      "vocational_alternance",
      "art_conservatory",
      "agricultural_vet",
      "journalism_media",
      "hospitality_tourism",
      "teacher_education",
      "social_work",
      "sports_staps",
      "research_institute",
      "open_online",
    ];
    const catOpts = [
      {
        value: "general_university",
        label: fr ? "Université généraliste (Licence / Bachelor / Master)" : "General University (Bachelor / Master)",
      },
      ...specializedCodes
        .map((code) => {
          const cat = state.categories.find((c) => c.code === code);
          return cat ? { value: code, label: cat.name } : null;
        })
        .filter(Boolean),
      ...state.categories
        .filter((c) => !specializedCodes.includes(c.code) && c.code !== "public_university" && c.code !== "private_university")
        .map((c) => ({ value: c.code, label: c.name })),
    ];

    return [
      {
        key: "countries",
        type: "country_autofill",
        kicker: fr ? "Localisation" : "Location & Distance",
        title: t("q_country_title"),
        desc: t("q_country_desc"),
      },
      {
        key: "tuition_range",
        multi: false,
        cols: 2,
        kicker: fr ? "Financement & Aides" : "Finances & Aid",
        title: t("q_tuition_title"),
        desc: t("q_tuition_desc"),
        options: [
          { value: "500", label: fr ? "Moins de 500 € / an" : "Under €500 / yr", sub: fr ? "Public / gratuit" : "Public / free" },
          { value: "3000", label: fr ? "500 € – 3 000 € / an" : "€500 – €3,000 / yr", sub: fr ? "Frais modérés" : "Low tuition" },
          { value: "10000", label: fr ? "3 000 € – 10 000 € / an" : "€3,000 – €10,000 / yr", sub: fr ? "Écoles privées" : "Mid-range private" },
          { value: "any", label: fr ? "10 000 €+ / Tout budget" : "€10,000+ / Any", sub: fr ? "Toutes écoles" : "All schools" },
        ],
      },
      {
        key: "total_budget",
        multi: false,
        cols: 2,
        kicker: fr ? "Financement & Aides" : "Finances & Aid",
        title: t("q_total_budget_title"),
        desc: t("q_total_budget_desc"),
        options: [
          { value: "8000", label: fr ? "Moins de 8 000 € / an" : "Under €8,000 / yr", sub: fr ? "Ville abordable" : "Affordable city" },
          { value: "13000", label: fr ? "8 000 € – 13 000 € / an" : "€8,000 – €13,000 / yr", sub: fr ? "Budget standard" : "Standard budget" },
          { value: "20000", label: fr ? "13 000 € – 20 000 € / an" : "€13,000 – €20,000 / yr", sub: fr ? "Grandes métropoles" : "Major cities" },
          { value: "any", label: fr ? "20 000 €+ / Aucune limite" : "€20,000+ / No limit", sub: fr ? "Tout inclure" : "Include all" },
        ],
      },
      {
        key: "aid_options",
        multi: true,
        cols: 2,
        kicker: fr ? "Financement & Aides" : "Finances & Aid",
        title: t("q_aid_title"),
        desc: t("q_aid_desc"),
        options: [
          { value: "need_aid", label: fr ? "Bourses sur critères sociaux" : "Need-based grants" },
          { value: "merit", label: fr ? "Bourses au mérite" : "Merit scholarships" },
          { value: "alternance", label: fr ? "Alternance (salaire + frais payés)" : "Work-study (alternance)" },
          { value: "part_time", label: fr ? "Jobs étudiants sur place" : "Part-time student jobs" },
          { value: "hardship", label: fr ? "Fonds d'aide d'urgence" : "Emergency hardship funds" },
        ],
      },
      {
        key: "salary_range",
        multi: false,
        cols: 2,
        kicker: fr ? "Carrière & ROI" : "Future Career & ROI",
        title: t("q_salary_title"),
        desc: t("q_salary_desc"),
        options: [
          { value: "28000", label: "28 000 €+ / an" },
          { value: "35000", label: "35 000 €+ / an" },
          { value: "45000", label: "45 000 €+ / an" },
          { value: "60000", label: "60 000 €+ / an" },
        ],
      },
      {
        key: "career_support",
        multi: true,
        cols: 2,
        kicker: fr ? "Carrière & ROI" : "Future Career & ROI",
        title: t("q_career_sup_title"),
        desc: t("q_career_sup_desc"),
        options: [
          { value: "fast_job", label: fr ? "Insertion rapide (90%+ à 6 mois)" : "90%+ job placement in 6 months" },
          { value: "internships", label: fr ? "Stages obligatoires & accompagnés" : "Mandatory paid internships" },
          { value: "alumni", label: fr ? "Réseau alumni & mentorat" : "Strong alumni network" },
          { value: "recruiting", label: fr ? "Forums entreprises sur le campus" : "On-campus recruiting fairs" },
          { value: "startups", label: fr ? "Incubateur & entrepreneuriat" : "Startup incubators" },
        ],
      },
      {
        key: "career_path",
        multi: false,
        cols: 2,
        kicker: fr ? "Carrière & ROI" : "Future Career & ROI",
        title: t("q_career_path_title"),
        desc: t("q_career_path_desc"),
        options: [
          { value: "prestige_driven", label: fr ? "Prestige & management" : "Prestige & leadership" },
          { value: "skill_portfolio_driven", label: fr ? "Compétences pratiques & projets" : "Hands-on skills & portfolio" },
          { value: "research_academic", label: fr ? "Recherche, Master ou Doctorat" : "Research, Master's or PhD" },
          { value: "balanced", label: fr ? "Parcours polyvalent" : "Balanced across paths" },
        ],
      },
      {
        key: "sector",
        multi: false,
        cols: 1,
        kicker: fr ? "Statut de l'établissement" : "Institution Sector",
        title: t("q_sector_title"),
        desc: t("q_sector_desc"),
        options: [
          { value: "public", label: fr ? "Public (financé par l'État)" : "Public (state-funded)" },
          { value: "private", label: fr ? "Privé" : "Private" },
          { value: "any", label: fr ? "Les deux / Peu importe" : "Both / No preference" },
        ],
      },
      {
        key: "category_codes",
        multi: true,
        cols: 2,
        scrollable: true,
        kicker: fr ? "Études & Pédagogie" : "Academics & Structure",
        title: t("q_cat_title"),
        desc: t("q_cat_desc"),
        options: catOpts,
      },
      {
        key: "teaching_style",
        multi: false,
        cols: 1,
        kicker: fr ? "Études & Pédagogie" : "Academics & Structure",
        title: t("q_teach_title"),
        desc: t("q_teach_desc"),
        options: [
          { value: "hands_on_project", label: fr ? "Projets concrets & travaux pratiques" : "Hands-on projects & workshops" },
          { value: "theoretical_lecture", label: fr ? "Cours magistraux & théorie solide" : "Lectures & deep theory" },
          { value: "flipped_hybrid", label: fr ? "Pédagogie hybride / classe inversée" : "Mixed / flipped classroom" },
        ],
      },
      {
        key: "assessment_method",
        multi: false,
        cols: 1,
        kicker: fr ? "Études & Pédagogie" : "Academics & Structure",
        title: t("q_assess_title"),
        desc: t("q_assess_desc"),
        options: [
          { value: "continuous_projects", label: fr ? "Contrôle continu & projets" : "Continuous coursework & projects" },
          { value: "final_exams", label: fr ? "Examens finaux" : "Final exams" },
          { value: "mixed", label: fr ? "Un mélange des deux" : "A mix of both" },
        ],
      },
      {
        key: "academic_extras",
        multi: true,
        cols: 2,
        kicker: fr ? "Études & Pédagogie" : "Academics & Structure",
        title: t("q_acad_extra_title"),
        desc: t("q_acad_extra_desc"),
        options: [
          { value: "english", label: fr ? "Cours en anglais" : "English-taught" },
          { value: "bilingual", label: fr ? "Cursus bilingue" : "Bilingual tracks" },
          { value: "local", label: fr ? "Langue locale" : "Local language" },
          { value: "double_major", label: fr ? "Doubles licences & mineures" : "Double majors & minors" },
          { value: "research", label: fr ? "Recherche dès la licence" : "Undergrad research labs" },
          { value: "electives", label: fr ? "Libre choix de modules" : "Flexible elective courses" },
        ],
      },
      {
        key: "intl_mobility",
        multi: true,
        cols: 2,
        kicker: fr ? "International & Mobilité" : "International & Mobility",
        title: t("q_intl_mob_title"),
        desc: t("q_intl_mob_desc"),
        options: [
          { value: "erasmus", label: fr ? "Réseau Erasmus+ étendu" : "Strong Erasmus+ network" },
          { value: "double_degree", label: fr ? "Doubles diplômes internationaux" : "International double degrees" },
          { value: "mandatory_abroad", label: fr ? "Semestre obligatoire à l'étranger" : "Mandatory semester abroad" },
          { value: "lang_support", label: fr ? "Cours de langues gratuits" : "Free language courses" },
        ],
      },
      {
        key: "intl_ratio",
        multi: false,
        cols: 1,
        kicker: fr ? "International & Mobilité" : "International & Mobility",
        title: t("q_intl_ratio_title"),
        desc: t("q_intl_ratio_desc"),
        options: [
          { value: "30", label: fr ? "Très international (25%+ d'étrangers)" : "Very international (25%+)" },
          { value: "15", label: fr ? "Modérément ouvert (10–25%)" : "Moderately diverse (10–25%)" },
          { value: "5", label: fr ? "Plutôt local" : "Mostly local students" },
        ],
      },
      {
        key: "grade_range",
        multi: false,
        cols: 2,
        kicker: fr ? "Admissions" : "Admissions",
        title: t("q_grade_title"),
        desc: t("q_grade_desc"),
        options: [
          { value: "high", label: "16 – 20 / 20", sub: fr ? "Mention Très Bien" : "Top honors" },
          { value: "good", label: "13 – 15.9 / 20", sub: fr ? "Mention Assez Bien / Bien" : "Above average" },
          { value: "pass", label: "10 – 12.9 / 20", sub: fr ? "Niveau moyen" : "Passing average" },
        ],
      },
      {
        key: "entry_style",
        multi: true,
        cols: 2,
        kicker: fr ? "Admissions" : "Admissions",
        title: t("q_entry_title"),
        desc: t("q_entry_desc"),
        options: [
          { value: "open_admission", label: fr ? "Non sélective / accès ouvert" : "Open admission" },
          { value: "grades_only", label: fr ? "Sélection sur dossier scolaire" : "Grades / transcript review" },
          { value: "exam_required", label: fr ? "Concours d'entrée" : "Entrance exam" },
          { value: "interview_portfolio", label: fr ? "Entretien ou portfolio" : "Interview or portfolio" },
        ],
      },
      {
        key: "class_env",
        multi: true,
        cols: 2,
        kicker: fr ? "Admissions & Cadre" : "Academic Environment",
        title: t("q_class_env_title"),
        desc: t("q_class_env_desc"),
        options: [
          { value: "small", label: fr ? "Petites classes (< 40 étudiants)" : "Small classes (< 40 students)" },
          { value: "medium", label: fr ? "Promos moyennes (40–100)" : "Medium classes (40–100)" },
          { value: "large", label: fr ? "Grands amphis (100+)" : "Large lecture halls (100+)" },
          { value: "recorded", label: fr ? "Cours enregistrés / assiduité souple" : "Recorded lectures & flexible attendance" },
        ],
      },
      {
        key: "loc_vibe",
        multi: true,
        cols: 2,
        kicker: fr ? "Localisation & Transports" : "Location & Distance",
        title: t("q_loc_vibe_title"),
        desc: t("q_loc_vibe_desc"),
        options: [
          { value: "major_metropolis", label: fr ? "Grande ville (Paris, Lyon, Munich...)" : "Big city (Paris, Lyon, Munich...)" },
          { value: "mid_student_town", label: fr ? "Ville étudiante (Lille, Louvain...)" : "Student town (Lille, Leuven...)" },
          { value: "rural_campus", label: fr ? "Campus calme" : "Quiet campus town" },
          { value: "rail", label: fr ? "Liaisons TGV & aéroport" : "High-speed rail & airport links" },
          { value: "transit", label: fr ? "Transports en commun efficaces" : "Strong local public transit" },
          { value: "safe", label: fr ? "Quartiers sûrs & pistes cyclables" : "Safe & bikeable neighborhoods" },
        ],
      },
      {
        key: "housing_prefs",
        multi: true,
        cols: 2,
        kicker: fr ? "Logement & Quotidien" : "Housing & Daily Logistics",
        title: t("q_housing_title"),
        desc: t("q_housing_desc"),
        options: [
          { value: "with_parents", label: fr ? "Chez mes parents (trajet quotidien)" : "Living with parents (commuting)" },
          { value: "dorms", label: fr ? "Logement sur campus / CROUS" : "On-campus dorms / CROUS" },
          { value: "rental_ease", label: fr ? "Loyers privés faciles à trouver" : "Easy off-campus rentals" },
          { value: "meals", label: fr ? "Restauration universitaire" : "Campus meal plans" },
          { value: "walkable", label: fr ? "Proche à pied des amphis" : "Walking distance to classes" },
          { value: "essentials", label: fr ? "Commerces & gare à proximité" : "Close to shops & trains" },
        ],
      },
      {
        key: "campus_facilities",
        multi: true,
        cols: 2,
        kicker: fr ? "Campus & Équipements" : "Campus & Facilities",
        title: t("q_campus_fac_title"),
        desc: t("q_campus_fac_desc"),
        options: [
          { value: "library", label: fr ? "Bibliothèque ouverte 24/7" : "24/7 library & study spaces" },
          { value: "labs", label: fr ? "Labos & ateliers modernes" : "Modern labs & workshops" },
          { value: "wifi", label: fr ? "Bon Wi-Fi & salles info" : "Fast Wi-Fi & computer labs" },
          { value: "sports", label: fr ? "Infrastructures sportives" : "Gyms & sports facilities" },
          { value: "green", label: fr ? "Campus vert regroupé" : "Self-contained green campus" },
        ],
      },
      {
        key: "student_life",
        multi: true,
        cols: 2,
        kicker: fr ? "Vie Étudiante & Soutien" : "Student Life & Support",
        title: t("q_student_life_title"),
        desc: t("q_student_life_desc"),
        options: [
          { value: "clubs", label: fr ? "Associations & clubs actifs" : "Active student clubs" },
          { value: "lively", label: fr ? "Vie sociale animée" : "Lively social scene" },
          { value: "quiet", label: fr ? "Ambiance studieuse et calme" : "Quiet academic culture" },
          { value: "health", label: fr ? "Santé & soutien psychologique" : "Health & counseling services" },
          { value: "disability", label: fr ? "Aménagements handicap / TND" : "Disability & learning support" },
        ],
      },
    ];
  }

  function mapAnswersToQuery() {
    const a = state.onboarding.answers;
    const gradeMap = { high: 17.0, good: 14.5, pass: 11.5 };
    const grade_avg = gradeMap[a.grade_range] ?? null;

    let budget_max_eur = null;
    if (a.tuition_range && a.tuition_range !== "any") {
      budget_max_eur = Number(a.tuition_range);
    } else if (a.total_budget === "8000") {
      budget_max_eur = 1000;
    } else if (a.total_budget === "13000") {
      budget_max_eur = 3500;
    } else if (a.total_budget === "20000") {
      budget_max_eur = 12000;
    }

    const expandedCatCodes = [];
    a.category_codes.forEach((code) => {
      if (code === "general_university") {
        expandedCatCodes.push("public_university", "private_university");
      } else {
        expandedCatCodes.push(code);
      }
    });
    const category_ids = expandedCatCodes
      .map((code) => state.categories.find((c) => c.code === code)?.id)
      .filter((id) => id !== undefined);
    const is_public = a.sector === "public" ? true : a.sector === "private" ? false : null;

    const prefs = [];
    const addPref = (code, extra) => {
      const def = state.criteriaByCode[code];
      if (def) prefs.push(Object.assign({ criterion_id: def.id }, extra));
    };

    if (budget_max_eur !== null) {
      addPref("tuition_annual_eur", { target_num: budget_max_eur, weight: 2.2 });
    }
    if (a.total_budget && a.total_budget !== "any") {
      addPref("total_annual_budget_eur", { target_num: Number(a.total_budget), weight: 2.0 });
    }
    if (a.aid_options.includes("need_aid")) addPref("parents_income_aid_threshold_eur", { weight: 1.6 });
    if (a.aid_options.includes("merit")) addPref("merit_scholarships_available", { target_bool: true, weight: 1.8 });
    if (a.aid_options.includes("alternance")) addPref("alternance_available", { target_bool: true, weight: 2.4 });
    if (a.aid_options.includes("part_time")) addPref("part_time_work_availability", { weight: 1.5 });
    if (a.aid_options.includes("hardship")) addPref("emergency_hardship_funds", { target_bool: true, weight: 1.4 });

    if (a.salary_range) addPref("wanted_salary_start_eur", { target_num: Number(a.salary_range), weight: 2.0 });
    if (a.career_support.includes("fast_job")) addPref("graduate_employment_rate_pct", { target_num: 94, weight: 2.0 });
    if (a.career_support.includes("internships")) addPref("mandatory_internships_score", { weight: 1.8 });
    if (a.career_support.includes("alumni")) addPref("alumni_network_score", { weight: 1.7 });
    if (a.career_support.includes("recruiting")) addPref("on_campus_recruiting_score", { weight: 1.7 });
    if (a.career_support.includes("startups")) addPref("entrepreneurship_support_score", { weight: 1.6 });
    if (a.career_path) {
      addPref("industry_alignment_type", { target_text: a.career_path, weight: 1.8 });
      if (a.career_path === "research_academic") addPref("further_study_pathway_pct", { weight: 1.8 });
    }

    if (a.teaching_style) addPref("teaching_style", { target_text: a.teaching_style, weight: 1.8 });
    if (a.assessment_method) addPref("assessment_method", { target_text: a.assessment_method, weight: 1.6 });

    const langs = a.academic_extras.filter((x) => x === "english" || x === "bilingual" || x === "local");
    if (langs.length === 1) {
      const lMap = { english: "english_taught", bilingual: "bilingual", local: "local_only" };
      addPref("instruction_language", { target_text: lMap[langs[0]], weight: 2.0 });
    }
    if (a.academic_extras.includes("double_major")) addPref("interdisciplinary_flexibility", { target_bool: true, weight: 1.7 });
    if (a.academic_extras.includes("research")) addPref("undergrad_research_opportunities", { target_bool: true, weight: 1.8 });
    if (a.academic_extras.includes("electives")) addPref("curriculum_elective_flexibility", { weight: 1.5 });

    if (a.intl_mobility.includes("erasmus")) addPref("erasmus_bilateral_partners_count", { weight: 1.8 });
    if (a.intl_mobility.includes("double_degree")) addPref("double_degree_international", { target_bool: true, weight: 1.8 });
    if (a.intl_mobility.includes("mandatory_abroad")) addPref("mandatory_study_abroad", { target_bool: true, weight: 1.6 });
    if (a.intl_mobility.includes("lang_support")) addPref("language_learning_support", { target_bool: true, weight: 1.5 });
    if (a.intl_ratio) addPref("international_student_ratio_pct", { target_num: Number(a.intl_ratio), weight: 1.7 });

    if (a.entry_style.length === 1) {
      addPref("entry_requirement_type", { target_text: a.entry_style[0], weight: 1.8 });
    }
    if (a.class_env.includes("small") && !a.class_env.includes("large")) {
      addPref("typical_class_size", { target_num: 35, weight: 2.0 });
      addPref("faculty_student_ratio_score", { weight: 1.6 });
    } else if (a.class_env.includes("medium")) {
      addPref("typical_class_size", { target_num: 70, weight: 1.6 });
    }
    if (a.class_env.includes("recorded")) addPref("flexible_attendance_recorded", { target_bool: true, weight: 1.5 });

    const cities = a.loc_vibe.filter((x) => x === "major_metropolis" || x === "mid_student_town" || x === "rural_campus");
    if (cities.length === 1) addPref("city_size_vibe", { target_text: cities[0], weight: 2.0 });
    if (a.loc_vibe.includes("rail")) addPref("transport_links_score", { weight: 1.6 });
    if (a.loc_vibe.includes("transit")) addPref("local_transit_quality_score", { weight: 1.6 });
    if (a.loc_vibe.includes("safe")) addPref("safety_walkability_score", { weight: 1.6 });

    if (a.housing_prefs.includes("with_parents")) {
      addPref("local_transit_quality_score", { weight: 1.8 });
      addPref("essentials_proximity_score", { weight: 1.6 });
    }
    if (a.housing_prefs.includes("dorms")) addPref("on_campus_housing_guaranteed", { target_bool: true, weight: 2.0 });
    if (a.housing_prefs.includes("rental_ease")) addPref("off_campus_rental_ease", { weight: 1.6 });
    if (a.housing_prefs.includes("meals")) addPref("catered_meal_plan_available", { target_bool: true, weight: 1.4 });
    if (a.housing_prefs.includes("walkable")) addPref("housing_proximity_minutes", { target_num: 12, weight: 1.6 });
    if (a.housing_prefs.includes("essentials")) addPref("essentials_proximity_score", { weight: 1.5 });

    if (a.campus_facilities.includes("library")) addPref("library_study_24_7", { target_bool: true, weight: 1.7 });
    if (a.campus_facilities.includes("labs")) addPref("department_facilities_score", { weight: 1.7 });
    if (a.campus_facilities.includes("wifi")) addPref("campus_it_wifi_score", { weight: 1.4 });
    if (a.campus_facilities.includes("sports")) addPref("sports_facilities_score", { weight: 1.6 });
    if (a.campus_facilities.includes("green")) addPref("campus_layout_type", { target_text: "self_contained_green", weight: 1.6 });

    if (a.student_life.includes("clubs")) addPref("student_clubs_score", { weight: 1.6 });
    if (a.student_life.includes("lively") && !a.student_life.includes("quiet")) {
      addPref("social_scene_intensity", { target_num: 8, weight: 1.6 });
    } else if (a.student_life.includes("quiet") && !a.student_life.includes("lively")) {
      addPref("social_scene_intensity", { target_num: 4, weight: 1.6 });
    }
    if (a.student_life.includes("health")) addPref("health_mental_services_score", { weight: 1.6 });
    if (a.student_life.includes("disability")) addPref("disability_neurodiversity_support", { target_bool: true, weight: 2.2 });

    return {
      grade_avg,
      budget_max_eur,
      is_public,
      category_ids,
      country_codes: a.countries.slice(),
      prefer_city: a.housing_prefs.includes("with_parents") ? (state.user?.home_city || "") : "",
      preferences: prefs,
    };
  }

  function buildCountryAutocomplete(ob, refreshProgressBar) {
    const lang = api.getLang() === "fr" ? "fr" : "en";
    const wrap = el("div", { class: "ob-auto-wrap" });
    const inp = el("input", {
      type: "text",
      placeholder: t("q_country_placeholder"),
      autocapitalize: "none",
      autocorrect: "off",
      autocomplete: "off",
      spellcheck: "false",
    });
    const list = el("div", { class: "ob-auto-list", role: "listbox", hidden: true });
    const tagsRow = el("div", { class: "ob-tag-row" });
    let activeIdx = -1;
    let matches = [];

    function renderTags() {
      tagsRow.innerHTML = "";
      ob.answers.countries.forEach((code) => {
        const entry = EU_COUNTRIES.find((c) => c.code === code);
        const label = entry ? `${entry[lang]} (${entry.code})` : code;
        tagsRow.appendChild(
          el("span", { class: "ob-tag" }, [
            el("span", { text: label }),
            el("button", {
              type: "button",
              class: "ob-tag-remove",
              "aria-label": `Remove ${label}`,
              text: "×",
              onClick: () => {
                ob.answers.countries = ob.answers.countries.filter((c) => c !== code);
                renderTags();
                renderList();
                refreshProgressBar();
              },
            }),
          ])
        );
      });
    }

    function addCountry(code) {
      if (!ob.answers.countries.includes(code)) {
        ob.answers.countries.push(code);
      }
      inp.value = "";
      activeIdx = -1;
      list.hidden = true;
      renderTags();
      refreshProgressBar();
    }

    function renderList() {
      const q = inp.value.trim().toLowerCase();
      matches = EU_COUNTRIES.filter((c) => {
        if (ob.answers.countries.includes(c.code)) return false;
        if (!q) return true;
        return (
          c.en.toLowerCase().includes(q) ||
          c.fr.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q)
        );
      });
      list.innerHTML = "";
      if (matches.length === 0) {
        list.hidden = true;
        return;
      }
      if (activeIdx >= matches.length) activeIdx = matches.length - 1;
      matches.slice(0, 8).forEach((c, idx) => {
        const btn = el("button", {
          type: "button",
          class: `ob-auto-item ${idx === activeIdx ? "active" : ""}`,
          role: "option",
          onMouseDown: (e) => {
            e.preventDefault();
            addCountry(c.code);
          },
        }, [
          el("span", { text: c[lang] }),
          el("span", { class: "brand-sub tabular", text: c.code }),
        ]);
        list.appendChild(btn);
      });
      list.hidden = false;
    }

    inp.addEventListener("focus", () => {
      activeIdx = 0;
      renderList();
    });
    inp.addEventListener("input", () => {
      activeIdx = 0;
      renderList();
    });
    inp.addEventListener("blur", () => {
      setTimeout(() => { list.hidden = true; }, 120);
    });
    inp.addEventListener("keydown", (e) => {
      const visibleCount = Math.min(matches.length, 8);
      if (e.key === "ArrowDown" && visibleCount > 0) {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % visibleCount;
        renderList();
      } else if (e.key === "ArrowUp" && visibleCount > 0) {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + visibleCount) % visibleCount;
        renderList();
      } else if (e.key === "Enter" && !list.hidden && visibleCount > 0 && (inp.value.trim() || activeIdx >= 0)) {
        if (inp.value.trim() !== "") {
          e.preventDefault();
          addCountry(matches[Math.max(0, activeIdx)].code);
        }
      } else if (e.key === "Escape") {
        list.hidden = true;
      }
    });

    renderTags();
    wrap.append(inp, list, tagsRow);
    return wrap;
  }

  function hasQuestionAnswer(q) {
    const val = state.onboarding.answers[q.key];
    return Array.isArray(val) ? val.length > 0 : Boolean(val);
  }

  function computeOnboardingProgress(questions) {
    const ob = state.onboarding;
    if (ob.done) return 100;
    const currentAnswered = hasQuestionAnswer(questions[ob.step]) ? 1 : 0;
    return Math.min(100, Math.round(((ob.step + currentAnswered) / questions.length) * 100));
  }

  async function openUniversityModal(uniId) {
    const existing = document.getElementById("uni-detail-modal");
    if (existing) existing.remove();

    const scrim = el("div", { id: "uni-detail-modal", class: "modal-scrim", role: "dialog", "aria-modal": "true" });
    const box = el("div", { class: "modal-box" }, [
      el("div", { class: "modal-body", text: t("sug_loading") }),
    ]);
    scrim.appendChild(box);
    scrim.addEventListener("click", (e) => {
      if (e.target === scrim) scrim.remove();
    });
    document.body.appendChild(scrim);

    try {
      const res = await api.request(`/api/universities/${uniId}`);
      const u = res.university;
      box.innerHTML = "";
      box.append(
        el("div", { class: "modal-head" }, [
          el("div", {}, [
            el("div", { class: "kicker", text: `${u.city}, ${u.country_code} · ${u.category_name}` }),
            el("h2", { style: "font-size:21px; margin-top:4px;", text: u.name }),
          ]),
          el("button", {
            type: "button",
            class: "drawer-close-btn",
            "aria-label": t("sug_close"),
            text: "×",
            onClick: () => scrim.remove(),
          }),
        ]),
        el("div", { class: "modal-body" }, [
          u.summary ? el("p", { style: "margin-bottom:14px;", text: u.summary }) : null,
          el("ul", { class: "key-value-list" }, [
            el("li", {}, [el("span", { text: "Tuition / yr" }), el("strong", { class: "tabular", text: `€${u.tuition_annual_eur}` })]),
            el("li", {}, [el("span", { text: "Acceptance rate" }), el("strong", { class: "tabular", text: `${u.acceptance_rate}%` })]),
            el("li", {}, [el("span", { text: "Estimated min grade" }), el("strong", { class: "tabular", text: `${u.min_grade} / 20` })]),
            u.website
              ? el("li", {}, [
                  el("span", { text: "Website" }),
                  el("a", { href: u.website, target: "_blank", rel: "noopener noreferrer", style: "color:var(--blue-primary); font-weight:600;", text: t("sug_website") }),
                ])
              : null,
          ].filter(Boolean)),
          u.parcoursup_formations && u.parcoursup_formations.length > 0
            ? el("div", { style: "margin-top:18px;" }, [
                el("h3", { style: "font-size:15px; margin-bottom:8px;", text: `${t("sug_programs")} (${u.parcoursup_formations.length})` }),
                el(
                  "ul",
                  { class: "key-value-list" },
                  u.parcoursup_formations.slice(0, 8).map((pf) =>
                    el("li", {}, [
                      el("span", { text: pf.lib_for_voe_ins || pf.fili }),
                      el("strong", { class: "tabular", text: pf.taux_acces_ens !== null ? `${pf.taux_acces_ens}%` : "—" }),
                    ])
                  )
                ),
              ])
            : null,
        ].filter(Boolean))
      );
    } catch (err) {
      box.innerHTML = "";
      box.appendChild(el("div", { class: "modal-body" }, el("div", { class: "alert alert-error", text: err.message })));
    }
  }

  function renderSuggestions(root) {
    const ob = state.onboarding;
    const rows = ob.suggestions || [];
    const subText = t("sug_sub").replace("{count}", String(rows.length));

    const content = rows.length === 0
      ? el("div", { class: "panel" }, [
          el("p", { text: t("sug_empty") }),
          el("div", { style: "margin-top:14px; display:flex; gap:10px; flex-wrap:wrap;" }, [
            el("button", {
              type: "button",
              class: "btn btn-primary",
              text: t("sug_edit"),
              onClick: () => {
                ob.done = false;
                ob.step = 0;
                ob.dir = "prev";
                renderRoute();
              },
            }),
            el("button", {
              type: "button",
              class: "btn btn-secondary",
              text: t("sug_explore"),
              onClick: () => navigate("/explore"),
            }),
          ]),
        ])
      : el("div", { class: "results-table-wrap" }, [
          el("table", { class: "results-table" }, [
            el("thead", {}, el("tr", {}, [
              el("th", { text: "#" }),
              el("th", { text: "University" }),
              el("th", { text: "Category" }),
              el("th", { text: "Tuition" }),
              el("th", { text: "Match" }),
              el("th", { text: "Admission" }),
            ])),
            el("tbody", {}, rows.map((u, idx) =>
              el("tr", { onClick: () => openUniversityModal(u.id) }, [
                el("td", { class: "tabular", text: String(idx + 1) }),
                el("td", {}, [
                  el("strong", { style: "display:block;", text: u.name }),
                  el("span", { class: "brand-sub", text: `${u.city}, ${u.country_code}` }),
                ]),
                el("td", { text: u.category_name }),
                el("td", { class: "tabular", text: `€${u.tuition_annual_eur}` }),
                el("td", { class: `tabular ${u.match_score >= 75 ? "score-good" : "score-mid"}`, text: `${u.match_score}%` }),
                el("td", { class: "tabular", text: `${u.admission_probability}%` }),
              ])
            )),
          ]),
        ]);

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { class: "suggestions-shell" }, [
          el("div", { class: "suggestions-head" }, [
            el("div", {}, [
              el("div", { class: "kicker kicker-green", text: t("sug_kicker") }),
              el("h1", { style: "font-size:30px; margin-top:6px;", text: t("sug_title") }),
              el("p", { style: "margin-top:6px;", text: subText }),
            ]),
            el("div", { style: "display:flex; gap:10px; flex-wrap:wrap;" }, [
              el("button", {
                type: "button",
                class: "btn btn-secondary",
                text: t("sug_edit"),
                onClick: () => {
                  ob.done = false;
                  ob.step = 0;
                  ob.dir = "prev";
                  renderRoute();
                },
              }),
              el("button", {
                type: "button",
                class: "btn btn-primary",
                text: t("sug_explore"),
                onClick: () => navigate("/explore"),
              }),
            ]),
          ]),
          content,
        ]),
      ])
    );
  }

  function renderOnboarding(root) {
    if (!state.user) {
      navigate("/register");
      return;
    }
    const ob = state.onboarding;
    if (ob.done) {
      renderSuggestions(root);
      return;
    }

    const questions = getOnboardingQuestions();
    if (ob.step >= questions.length) ob.step = questions.length - 1;
    if (ob.step < 0) ob.step = 0;
    const q = questions[ob.step];
    const isLast = ob.step === questions.length - 1;

    const feedback = el("div", { "aria-live": "polite" });
    const pct = computeOnboardingProgress(questions);
    const pctLabel = el("span", { class: "tabular", text: `${pct}%` });
    const progressFill = el("div", { class: "ob-progress-fill", style: `width:${pct}%` });

    function refreshProgressBar() {
      const nextPct = computeOnboardingProgress(questions);
      progressFill.style.width = `${nextPct}%`;
      pctLabel.textContent = `${nextPct}%`;
    }

    let bodyControl;
    if (q.type === "country_autofill") {
      bodyControl = buildCountryAutocomplete(ob, refreshProgressBar);
    } else {
      const optionsWrap = el("div", { class: `ob-options ${q.cols === 2 ? "cols-2" : ""} ${q.scrollable ? "scrollable" : ""}` });
      q.options.forEach((opt) => {
        const val = ob.answers[q.key];
        const isChecked = q.multi ? val.includes(opt.value) : val === opt.value;
        const input = el("input", {
          type: "checkbox",
          name: q.key,
          value: opt.value,
        });
        input.checked = isChecked;

        const label = el("label", { class: `ob-option ${isChecked ? "checked" : ""}` }, [
          input,
          el("span", { class: "ob-check-box" }, svgCheck()),
          el("span", { class: "ob-option-text" }, [
            el("span", { class: "ob-option-title", text: opt.label }),
            opt.sub ? el("span", { class: "ob-option-sub", text: opt.sub }) : null,
          ].filter(Boolean)),
        ]);

        input.addEventListener("change", () => {
          if (q.multi) {
            const arr = ob.answers[q.key];
            if (input.checked) {
              if (!arr.includes(opt.value)) arr.push(opt.value);
            } else {
              ob.answers[q.key] = arr.filter((item) => item !== opt.value);
            }
            label.classList.toggle("checked", input.checked);
          } else {
            ob.answers[q.key] = input.checked ? opt.value : "";
            optionsWrap.querySelectorAll(".ob-option").forEach((node) => {
              const cb = node.querySelector("input");
              const active = cb === input && input.checked;
              cb.checked = active;
              node.classList.toggle("checked", active);
            });
          }
          refreshProgressBar();
        });

        optionsWrap.appendChild(label);
      });
      bodyControl = optionsWrap;
    }

    async function handleAdvance() {
      if (!isLast) {
        ob.dir = "next";
        ob.step += 1;
        renderRoute();
        return;
      }
      if (ob.loading) return;
      ob.loading = true;
      feedback.innerHTML = "";
      try {
        const mapped = mapAnswersToQuery();
        await api.request("/api/preferences", {
          method: "PUT",
          body: JSON.stringify({
            grade_avg: mapped.grade_avg,
            budget_max_eur: mapped.budget_max_eur,
            preferences: mapped.preferences,
          }),
        });
        await refreshSession();
        const searchRes = await api.request("/api/search", {
          method: "POST",
          body: JSON.stringify({
            is_public: mapped.is_public,
            category_ids: mapped.category_ids,
            country_codes: mapped.country_codes,
            prefer_city: mapped.prefer_city || undefined,
            student_grade: mapped.grade_avg,
            max_budget_eur: mapped.budget_max_eur,
            preferences: mapped.preferences,
            limit: 25,
          }),
        });
        ob.suggestions = searchRes.results || [];
        ob.done = true;
        renderRoute();
      } catch (err) {
        feedback.appendChild(el("div", { class: "alert alert-error", text: err.message }));
      } finally {
        ob.loading = false;
      }
    }

    const actionBtn = isLast
      ? el("button", {
          type: "button",
          class: "btn btn-green",
          text: t("onb_see_suggestions"),
          onClick: handleAdvance,
        })
      : el("button", {
          type: "button",
          class: "btn-circle-next",
          "aria-label": t("onb_next_aria"),
          onClick: handleAdvance,
        }, svgArrowRight());

    const notSureBtn = el("button", {
      type: "button",
      class: "btn btn-secondary btn-sm",
      text: t("onb_not_sure"),
      onClick: () => {
        ob.answers[q.key] = Array.isArray(ob.answers[q.key]) ? [] : "";
        handleAdvance();
      },
    });

    const card = el("div", { class: `ob-card ${ob.dir === "prev" ? "anim-prev" : "anim-next"}` }, [
      el("div", { class: "kicker kicker-green", text: q.kicker || t("onb_kicker") }),
      el("h1", { class: "ob-q-title", text: q.title }),
      el("p", { class: "ob-q-desc", text: q.desc }),
      bodyControl,
      el("div", { class: "ob-actions" }, [
        el("div", { class: "ob-actions-left" }, [
          ob.step > 0
            ? el("button", {
                type: "button",
                class: "btn btn-secondary btn-sm",
                text: t("onb_back"),
                onClick: () => {
                  ob.dir = "prev";
                  ob.step -= 1;
                  renderRoute();
                },
              })
            : null,
          el("button", {
            type: "button",
            class: "btn btn-ghost btn-sm",
            text: t("onb_skip"),
            onClick: () => navigate("/explore"),
          }),
        ].filter(Boolean)),
        el("div", { class: "ob-actions-right" }, [
          notSureBtn,
          actionBtn,
        ]),
      ]),
    ]);

    const counterText = t("onb_q_counter")
      .replace("{n}", String(ob.step + 1))
      .replace("{total}", String(questions.length));

    root.appendChild(
      el("section", { class: "page-section container" }, [
        el("div", { class: "ob-stage" }, [
          el("div", { class: "ob-progress-wrap" }, [
            el("div", { class: "ob-progress-meta" }, [
              el("span", { class: "tabular", text: counterText }),
              pctLabel,
            ]),
            el("div", { class: "ob-progress-track" }, progressFill),
          ]),
          card,
          feedback,
        ]),
      ])
    );

    card.dataset.advanceReady = "true";
    window._obAdvanceHandler = handleAdvance;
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
          el("button", { type: "button", class: "btn btn-secondary", text: t("acc_re_onboard"), onClick: () => { resetOnboarding(); navigate("/onboarding"); } }),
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
    const mappedExploreCat = state.onboarding.answers?.category_codes?.[0]
      ? state.categories.find((c) => c.code === state.onboarding.answers.category_codes[0])?.id
      : "";
    if (mappedExploreCat) catSel.value = mappedExploreCat;

    const pubSel = el("select", { id: "exp-pub" }, [
      el("option", { value: "", text: t("any_sector") }),
      el("option", { value: "true", text: t("public_only") }),
      el("option", { value: "false", text: t("private_only") }),
    ]);
    const countryInp = el("input", {
      id: "exp-country",
      type: "text",
      maxlength: "3",
      value: state.onboarding.answers?.countries?.[0] || "",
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
        closeDrawer();
        const route = a.getAttribute("data-route");
        if (route === "/onboarding") {
          resetOnboarding();
        }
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

    const menuBtn = document.getElementById("menu-toggle-btn");
    const closeBtn = document.getElementById("drawer-close-btn");
    const scrim = document.getElementById("drawer-scrim");
    const drawerLogout = document.getElementById("drawer-logout-btn");
    if (menuBtn) menuBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (scrim) scrim.addEventListener("click", closeDrawer);
    if (drawerLogout) drawerLogout.addEventListener("click", performLogout);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDrawer();
        const modal = document.getElementById("uni-detail-modal");
        if (modal) modal.remove();
        return;
      }
      if (e.key === "Enter" && !e.defaultPrevented && window.location.pathname === "/onboarding" && !state.onboarding.done) {
        const drawerOpen = !document.getElementById("nav-drawer")?.hidden;
        const modalOpen = Boolean(document.getElementById("uni-detail-modal"));
        if (drawerOpen || modalOpen) return;
        const tag = document.activeElement?.tagName;
        if (tag === "BUTTON" || tag === "A") return;
        if (typeof window._obAdvanceHandler === "function") {
          e.preventDefault();
          window._obAdvanceHandler();
        }
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        api.setLang(btn.getAttribute("data-lang"));
        await loadMetadata();
        renderRoute();
      });
    });

    window.addEventListener("popstate", renderRoute);
    await Promise.all([loadMetadata(), refreshSession()]);
    renderRoute();
    initFloatingTutor();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
