// School comparator (/compare): up to four universities side by side. The selection lives in
// localStorage so it survives navigation, and the page URL carries the ids so a comparison can be shared.
(function () {
  const app = window.UniSupApp;
  if (!app) return;
  const { api, el, navigate, openUniversityModal, countryNames, fmtTuition, state } = app;

  const STORAGE_KEY = "unisup_compare_v1";
  const MAX = 4;

  const STR = {
    en: {
      kicker: "Side by side",
      title: "Compare schools",
      lead: "Up to four schools. The best value of each row is shown in green.",
      add: "Add a school",
      add_ph: "Type a school name…",
      from_wishlist: "From your wishlist",
      full: "Four schools at most: remove one to add another.",
      empty: "Pick at least two schools to compare them.",
      remove: "Remove",
      remove_label: "Remove {name} from the comparison",
      open: "Open the school sheet",
      only_diff: "Only show differences",
      copy: "Copy link",
      copied: "Link copied",
      clear: "Clear",
      hidden_rows: "{n} criteria hidden: no data for any of these schools.",
      best: "best",
      unknown: "—",
      no_match: "No school found.",
      loading: "Loading…",
      tray: "{n} to compare",
      tray_btn: "Compare",
      btn_add: "Compare",
      btn_added: "In comparison",
      btn_label_add: "Add {name} to the comparison",
      btn_label_remove: "Remove {name} from the comparison",
      row_place: "Location",
      row_type: "Type",
      row_sector: "Sector",
      public: "Public",
      private: "Private",
      row_tuition: "Tuition per year",
      row_accept: "Acceptance rate",
      row_grade: "Estimated min. grade",
      row_students: "Students",
      row_salary: "Average starting salary",
      row_exchange: "Exchange agreements",
      row_programs: "Parcoursup programs",
      row_fields: "Strongest fields",
      row_site: "Website",
      per_year: "/yr",
    },
    fr: {
      kicker: "Côte à côte",
      title: "Comparer les écoles",
      lead: "Jusqu'à quatre établissements. La meilleure valeur de chaque ligne est en vert.",
      add: "Ajouter une école",
      add_ph: "Tapez le nom d'une école…",
      from_wishlist: "Depuis votre liste de souhaits",
      full: "Quatre écoles maximum : retirez-en une pour en ajouter une autre.",
      empty: "Choisissez au moins deux écoles pour les comparer.",
      remove: "Retirer",
      remove_label: "Retirer {name} de la comparaison",
      open: "Ouvrir la fiche de l'école",
      only_diff: "N'afficher que les différences",
      copy: "Copier le lien",
      copied: "Lien copié",
      clear: "Tout retirer",
      hidden_rows: "{n} critère(s) masqué(s) : aucune donnée pour ces écoles.",
      best: "meilleur",
      unknown: "—",
      no_match: "Aucune école trouvée.",
      loading: "Chargement…",
      tray: "{n} à comparer",
      tray_btn: "Comparer",
      btn_add: "Comparer",
      btn_added: "Dans le comparateur",
      btn_label_add: "Ajouter {name} au comparateur",
      btn_label_remove: "Retirer {name} du comparateur",
      row_place: "Lieu",
      row_type: "Type",
      row_sector: "Statut",
      public: "Public",
      private: "Privé",
      row_tuition: "Frais par an",
      row_accept: "Taux d'admission",
      row_grade: "Note min. estimée",
      row_students: "Étudiants",
      row_salary: "Salaire de départ moyen",
      row_exchange: "Accords d'échange",
      row_programs: "Formations Parcoursup",
      row_fields: "Domaines forts",
      row_site: "Site officiel",
      per_year: "/an",
    },
  };

  function s(key, vars) {
    const text = (STR[api.getLang()] || STR.en)[key] || STR.en[key] || key;
    return vars ? text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? "")) : text;
  }

  function readIds() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(raw) ? cleanIds(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function cleanIds(list) {
    const ids = [];
    list.forEach((v) => {
      const id = Number(v);
      if (Number.isInteger(id) && id > 0 && !ids.includes(id)) ids.push(id);
    });
    return ids.slice(0, MAX);
  }

  function writeIds(ids) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ids)); } catch (_) { /* storage blocked */ }
    document.dispatchEvent(new CustomEvent("unisup:compare"));
  }

  function toggle(u) {
    const id = Number(u.id);
    const ids = readIds();
    if (ids.includes(id)) {
      writeIds(ids.filter((x) => x !== id));
      return true;
    }
    if (ids.length >= MAX) return false;
    writeIds([...ids, id]);
    return true;
  }

  function svgColumns() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/>';
    return svg;
  }

  function syncButton(btn) {
    const id = Number(btn.getAttribute("data-compare-btn"));
    const name = btn.getAttribute("data-uni-name") || "";
    const on = readIds().includes(id);
    const label = s(on ? "btn_label_remove" : "btn_label_add", { name });
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", String(on));
    btn.setAttribute("aria-label", label);
    btn.title = label;
    const text = btn.querySelector(".compare-btn-label");
    if (text) text.textContent = on ? s("btn_added") : s("btn_add");
  }

  // Toggle used in result rows, the wishlist and the school sheet.
  function button(u, { compact = true } = {}) {
    const btn = el("button", {
      type: "button",
      class: compact ? "compare-btn compare-btn-compact" : "compare-btn btn btn-secondary",
      "data-compare-btn": String(u.id),
      "data-uni-name": u.name || "",
      onClick: (e) => {
        e.stopPropagation();
        if (!toggle(u)) {
          btn.title = s("full");
          flashTray(s("full"));
        }
      },
    }, [svgColumns(), compact ? null : el("span", { class: "compare-btn-label" })]);
    syncButton(btn);
    return btn;
  }

  let tray = null;
  let trayMsgTimer = 0;

  function flashTray(message) {
    renderTray();
    if (!tray) return;
    const note = tray.querySelector(".compare-tray-note");
    note.textContent = message;
    note.hidden = false;
    clearTimeout(trayMsgTimer);
    trayMsgTimer = setTimeout(() => { note.hidden = true; }, 3500);
  }

  function renderTray() {
    const ids = readIds();
    const onPage = window.location.pathname === "/compare";
    if (ids.length === 0 || onPage) {
      if (tray) tray.hidden = true;
      return;
    }
    if (!tray) {
      tray = el("div", { class: "compare-tray", role: "region", "aria-label": s("title") }, [
        el("span", { class: "compare-tray-count tabular" }),
        el("span", { class: "compare-tray-note", role: "status", hidden: true }),
        el("div", { class: "compare-tray-actions" }, [
          el("button", { type: "button", class: "btn btn-secondary btn-sm compare-tray-clear", onClick: () => writeIds([]) }),
          el("button", { type: "button", class: "btn btn-primary btn-sm compare-tray-go", onClick: () => navigate(comparePath(readIds())) }),
        ]),
      ]);
      document.body.appendChild(tray);
    }
    tray.hidden = false;
    tray.querySelector(".compare-tray-count").textContent = `${s("tray", { n: ids.length })} · ${ids.length}/${MAX}`;
    tray.querySelector(".compare-tray-clear").textContent = s("clear");
    const go = tray.querySelector(".compare-tray-go");
    go.textContent = s("tray_btn");
    go.disabled = ids.length < 2;
    go.title = ids.length < 2 ? s("empty") : "";
  }

  function comparePath(ids) {
    return ids.length ? `/compare?ids=${ids.join(",")}` : "/compare";
  }

  document.addEventListener("unisup:compare", () => {
    document.querySelectorAll("[data-compare-btn]").forEach(syncButton);
    renderTray();
  });

  // Rows are compared on numbers when there is a "better" direction; the best cell is the one
  // the student would pick on that criterion alone, and only when the values actually differ.
  function avgSalary(u) {
    const vals = (u.career_outcomes || []).map((c) => Number(c.salary_start_eur)).filter((v) => v > 0);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  }

  const FIELD_KEYS = ["cs_ai", "engineering", "business", "health", "law", "arts", "humanities", "sciences"];

  function topFields(u) {
    const profile = u.field_profile || {};
    const top = FIELD_KEYS
      .filter((k) => profile[k] >= 0.12)
      .sort((a, b) => profile[b] - profile[a])
      .slice(0, 3)
      .map((k) => app.t(`field_${k}`));
    return top.length ? top.join(", ") : null;
  }

  function num(v) {
    return v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? null : Number(v);
  }

  function rowsFor(lang) {
    const n = (v) => v.toLocaleString(lang);
    return [
      { key: "row_place", text: (u) => [u.city, countryNames(u.country_code)].filter(Boolean).join(", ") || null },
      { key: "row_type", text: (u) => u.category_name || null },
      { key: "row_sector", text: (u) => (u.is_public === true ? s("public") : u.is_public === false ? s("private") : null) },
      { key: "row_tuition", value: (u) => num(u.tuition_annual_eur), better: "low", fmt: (v, u) => fmtTuition(u) },
      { key: "row_accept", value: (u) => num(u.acceptance_rate), better: "high", fmt: (v) => `${Math.round(v)}%` },
      { key: "row_grade", value: (u) => num(u.min_grade), better: "low", fmt: (v) => `${v}/20` },
      { key: "row_students", value: (u) => num(u.students) || null, fmt: (v) => n(v) },
      { key: "row_salary", value: avgSalary, better: "high", fmt: (v) => `€${n(v)}${s("per_year")}` },
      { key: "row_exchange", value: (u) => (u.exchange_agreements || []).length || null, better: "high", fmt: (v) => n(v) },
      { key: "row_programs", value: (u) => (u.parcoursup_formations || []).length || null, fmt: (v) => n(v) },
      { key: "row_fields", text: topFields },
      { key: "row_site", link: (u) => app.safeHttpUrl(u.website) },
    ];
  }

  function bestIndexes(values, better) {
    if (!better) return new Set();
    const known = values.filter((v) => v !== null);
    if (known.length < 2) return new Set();
    const target = better === "low" ? Math.min(...known) : Math.max(...known);
    if (known.every((v) => v === target)) return new Set();
    return new Set(values.map((v, i) => (v === target ? i : -1)).filter((i) => i >= 0));
  }

  function renderCompare(root) {
    const lang = api.getLang();
    const params = new URLSearchParams(window.location.search);
    if (params.has("ids")) writeIds(cleanIds(params.get("ids").split(",")));

    let onlyDiff = false;
    const cache = new Map();
    const tableSlot = el("div", { class: "compare-table-slot", "aria-live": "polite" });
    const addSlot = el("div", { class: "compare-add" });
    const copyBtn = el("button", {
      type: "button",
      class: "btn btn-secondary btn-sm",
      text: s("copy"),
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyBtn.textContent = s("copied");
          setTimeout(() => { copyBtn.textContent = s("copy"); }, 2000);
        } catch (_) { /* clipboard blocked: the URL bar still has it */ }
      },
    });
    const diffBox = el("input", {
      type: "checkbox",
      id: "compare-only-diff",
      onChange: (e) => { onlyDiff = e.target.checked; paintTable(); },
    });

    async function load(ids) {
      const missing = ids.filter((id) => !cache.has(id));
      await Promise.all(missing.map(async (id) => {
        try {
          const res = await api.request(`/api/universities/${id}`);
          cache.set(id, res.university);
        } catch (_) {
          cache.set(id, null);
        }
      }));
    }

    async function refresh() {
      const ids = readIds();
      window.history.replaceState({}, "", comparePath(ids));
      if (ids.some((id) => !cache.has(id))) {
        tableSlot.innerHTML = "";
        tableSlot.appendChild(el("p", { class: "compare-note", text: s("loading") }));
        await load(ids);
        if (!document.contains(tableSlot)) return;
      }
      const gone = ids.filter((id) => cache.get(id) === null);
      if (gone.length) writeIds(ids.filter((id) => !gone.includes(id)));
      paintAdd();
      paintTable();
    }

    function paintTable() {
      const unis = readIds().map((id) => cache.get(id)).filter(Boolean);
      tableSlot.innerHTML = "";
      copyBtn.hidden = unis.length < 2;
      if (unis.length === 0) {
        tableSlot.appendChild(el("p", { class: "compare-note", text: s("empty") }));
        return;
      }

      let hidden = 0;
      const body = [];
      rowsFor(lang).forEach((row) => {
        const values = row.value ? unis.map(row.value) : null;
        const cells = unis.map((u, i) => {
          if (row.link) return row.link(u);
          if (row.text) return row.text(u);
          return values[i] === null ? null : row.fmt(values[i], u);
        });
        if (cells.every((c) => c === null)) { hidden += 1; return; }
        if (onlyDiff && unis.length > 1 && cells.every((c) => c === cells[0])) return;
        const best = values ? bestIndexes(values, row.better) : new Set();
        body.push(el("tr", {}, [
          el("th", { scope: "row", text: s(row.key) }),
          ...cells.map((c, i) => {
            if (c === null) return el("td", { class: "is-unknown", text: s("unknown") });
            if (row.link) {
              return el("td", {}, el("a", { href: c, target: "_blank", rel: "noopener noreferrer", text: new URL(c).hostname.replace(/^www\./, "") }));
            }
            return el("td", { class: best.has(i) ? "tabular is-best" : "tabular" }, [
              c,
              best.has(i) ? el("span", { class: "compare-sr", text: ` (${s("best")})` }) : null,
            ]);
          }),
        ]));
      });

      const head = el("tr", {}, [
        el("td", { class: "compare-corner" }),
        ...unis.map((u) => el("th", { scope: "col" }, [
          el("span", { class: "compare-col-kind", text: u.category_name || "" }),
          el("button", {
            type: "button",
            class: "compare-col-name",
            title: s("open"),
            onClick: () => openUniversityModal(u.id, u),
            text: u.name,
          }),
          el("button", {
            type: "button",
            class: "compare-col-remove",
            "aria-label": s("remove_label", { name: u.name }),
            text: s("remove"),
            onClick: () => toggle(u),
          }),
        ])),
      ]);

      tableSlot.append(...[
        el("div", { class: "compare-scroll" }, el("table", { class: `compare-table cols-${unis.length}` }, [
          el("thead", {}, head),
          el("tbody", {}, body),
        ])),
        hidden ? el("p", { class: "compare-note", text: s("hidden_rows", { n: hidden }) }) : null,
        unis.length === 1 ? el("p", { class: "compare-note", text: s("empty") }) : null,
      ].filter(Boolean));
    }

    let searchTimer = 0;
    let searchSeq = 0;

    function paintAdd() {
      const ids = readIds();
      addSlot.innerHTML = "";
      if (ids.length >= MAX) {
        addSlot.appendChild(el("p", { class: "compare-note", text: s("full") }));
        return;
      }

      const list = el("ul", { class: "compare-suggest", hidden: true });
      const input = el("input", {
        type: "search",
        id: "compare-search",
        class: "compare-search-input",
        placeholder: s("add_ph"),
        autocomplete: "off",
        onInput: () => {
          clearTimeout(searchTimer);
          const q = input.value.trim();
          if (q.length < 2) { list.hidden = true; return; }
          searchTimer = setTimeout(() => search(q, list), 220);
        },
      });

      const picks = state.wishlistItems.filter((u) => !ids.includes(Number(u.id))).slice(0, 8);
      addSlot.append(...[
        el("label", { for: "compare-search", class: "compare-add-label", text: s("add") }),
        el("div", { class: "compare-search" }, [input, list]),
        picks.length
          ? el("div", { class: "compare-picks" }, [
              el("span", { class: "compare-picks-label", text: s("from_wishlist") }),
              ...picks.map((u) => el("button", {
                type: "button",
                class: "compare-pick",
                text: u.name,
                onClick: () => toggle(u),
              })),
            ])
          : null,
      ].filter(Boolean));
    }

    async function search(q, list) {
      const seq = ++searchSeq;
      let unis = [];
      try {
        const res = await api.request(`/api/universities?q=${encodeURIComponent(q)}&limit=6`);
        unis = res.universities || [];
      } catch (_) { /* leave the list empty */ }
      if (seq !== searchSeq) return;
      const ids = readIds();
      list.innerHTML = "";
      list.hidden = false;
      if (unis.length === 0) {
        list.appendChild(el("li", { class: "compare-suggest-empty", text: s("no_match") }));
        return;
      }
      unis.forEach((u) => {
        const taken = ids.includes(Number(u.id));
        list.appendChild(el("li", {}, el("button", {
          type: "button",
          disabled: taken,
          onClick: () => toggle(u),
        }, [
          el("strong", { text: u.name }),
          el("span", { text: [u.city, countryNames(u.country_code)].filter(Boolean).join(", ") }),
        ])));
      });
    }

    root.appendChild(
      el("section", { class: "page-section container compare-page" }, [
        el("header", { class: "explore-head compare-head" }, [
          el("div", {}, [
            el("div", { class: "kicker", text: s("kicker") }),
            el("h1", { text: s("title") }),
            el("p", { class: "explore-lead", text: s("lead") }),
          ]),
          el("div", { class: "compare-head-actions" }, [
            el("label", { class: "compare-diff", for: "compare-only-diff" }, [diffBox, el("span", { text: s("only_diff") })]),
            copyBtn,
          ]),
        ]),
        addSlot,
        tableSlot,
      ])
    );
    // Any toggle (remove button, school sheet, quick picks) repaints the table.
    const onChange = () => {
      if (document.contains(tableSlot)) refresh();
      else document.removeEventListener("unisup:compare", onChange);
    };
    document.addEventListener("unisup:compare", onChange);
    refresh();
  }

  // The tray follows page changes: hidden on /compare, back everywhere else.
  document.addEventListener("DOMContentLoaded", () => {
    const main = document.getElementById("main-content");
    if (main) new MutationObserver(renderTray).observe(main, { childList: true });
    renderTray();
  });

  window.UniSupCompare = { button, toggle, ids: readIds };
  window.UniSupRoutes = Object.assign(window.UniSupRoutes || {}, { "/compare": renderCompare });
})();
