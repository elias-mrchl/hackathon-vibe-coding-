(function () {
  let observer = null;
  let scrollRaf = 0;
  let tracked = [];
  let heroEl = null;
  let cleanupFns = [];

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function destroy() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (scrollRaf) {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = 0;
    }
    cleanupFns.forEach((fn) => fn());
    cleanupFns = [];
    tracked = [];
    heroEl = null;
  }

  function tagSubpageElements(root) {
    if (!root || root.querySelector(".hero")) return;
    const vh = window.innerHeight || 800;

    const candidates = root.querySelectorAll(
      ".page-section .kicker, .page-section h1, .page-section .measure, .panel, .auth-shell, .school-card, .band"
    );

    let idx = 0;
    candidates.forEach((el) => {
      if (el.hasAttribute("data-reveal")) return;
      if (el.closest(".ob-card, .explore-map-wrap, .tutor-float, .modal-box")) return;
      if (el.querySelector("#explore-map, .explore-map, table.results-table")) return;
      if (el.offsetHeight > vh * 0.88) return;

      const rect = el.getBoundingClientRect();
      // Keep initial top-of-page heading stable; animate panels and lower sections noticeably
      if (rect.top < vh * 0.35 && (el.tagName === "H1" || el.classList.contains("kicker") || el.classList.contains("measure"))) {
        return;
      }

      const dir = el.classList.contains("panel") || el.classList.contains("school-card")
        ? (idx % 2 === 0 ? "left" : "right")
        : "up";
      el.setAttribute("data-reveal", dir);
      el.setAttribute("data-reveal-delay", String(idx % 3));
      idx += 1;
    });
  }

  function setInitialState(el, vh) {
    const rect = el.getBoundingClientRect();
    el.classList.remove("is-in-view", "is-above", "is-below");
    if (rect.top < vh - 20 && rect.bottom > 20) {
      el.classList.add("is-in-view");
    } else if (rect.bottom <= 20) {
      el.classList.add("is-above");
    } else {
      el.classList.add("is-below");
    }
  }

  function updateHeroScroll() {
    if (!heroEl) return;
    const h = heroEl.offsetHeight || 520;
    const progress = Math.max(0, Math.min(1, window.scrollY / (h * 0.92)));
    heroEl.style.setProperty("--hero-scroll", progress.toFixed(4));
  }

  function syncScrollEdges() {
    const vh = window.innerHeight || 800;
    const atTop = window.scrollY <= 6;
    const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 12;

    if (atTop || atBottom) {
      tracked.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (atTop && rect.top < vh - 16 && rect.bottom > 0) {
          el.classList.remove("is-above", "is-below");
          el.classList.add("is-in-view");
        } else if (atBottom && rect.bottom > 16 && rect.top < vh) {
          el.classList.remove("is-above", "is-below");
          el.classList.add("is-in-view");
        }
      });
    }
    updateHeroScroll();
  }

  function observe(root) {
    destroy();
    const docEl = document.documentElement;
    if (prefersReducedMotion()) {
      docEl.classList.remove("has-scroll-motion");
      return;
    }

    docEl.classList.add("has-scroll-motion");
    const scope = root || document.getElementById("main-content");
    if (!scope) return;

    tagSubpageElements(scope);

    const footerInner = document.querySelector(".site-footer .footer-inner");
    if (footerInner && !footerInner.hasAttribute("data-reveal")) {
      footerInner.setAttribute("data-reveal", "up");
    }

    heroEl = scope.querySelector(".hero");
    if (heroEl) updateHeroScroll();

    tracked = Array.from(document.querySelectorAll("[data-reveal]"));
    if (tracked.length === 0 && !heroEl) return;

    const vh = window.innerHeight || 800;
    tracked.forEach((el) => setInitialState(el, vh));

    if ("IntersectionObserver" in window && tracked.length > 0) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const target = entry.target;
            if (entry.isIntersecting) {
              target.classList.remove("is-above", "is-below");
              target.classList.add("is-in-view");
              return;
            }
            const topEdge = entry.rootBounds ? entry.rootBounds.top : 28;
            target.classList.remove("is-in-view", "is-above", "is-below");
            if (entry.boundingClientRect.top < topEdge) {
              target.classList.add("is-above");
            } else {
              target.classList.add("is-below");
            }
          });
        },
        {
          root: null,
          rootMargin: "-28px 0px -28px 0px",
          threshold: 0.01,
        }
      );

      // Defer observation by one frame so initial above-fold items do not flash on route switch
      requestAnimationFrame(() => {
        if (!observer) return;
        tracked.forEach((el) => observer.observe(el));
      });
    }

    function onScroll() {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        syncScrollEdges();
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    cleanupFns.push(() => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    });
  }

  window.UniSupMotion = { observe, destroy };
})();

