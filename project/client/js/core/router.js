// History-API router. Views are modules exporting { nav, title(params), render(root, ctx) }.
// render may return a cleanup function, called before the next view renders.

const routes = [];
let outlet = null;
let cleanup = null;
let afterRender = () => {};

export function defineRoute(pattern, view) {
  const keys = [];
  const regex = new RegExp(
    `^${pattern.replace(/\/:(\w+)/g, (_, key) => {
      keys.push(key);
      return "/([^/]+)";
    })}/?$`,
  );
  routes.push({ regex, keys, view });
}

function match(pathname) {
  for (const route of routes) {
    const found = pathname.match(route.regex);
    if (found) {
      const params = Object.fromEntries(route.keys.map((k, i) => [k, decodeURIComponent(found[i + 1])]));
      return { view: route.view, params };
    }
  }
  return null;
}

export function navigate(href, { replace = false } = {}) {
  const url = new URL(href, window.location.origin);
  if (url.pathname + url.search === window.location.pathname + window.location.search) {
    render();
    return;
  }
  window.history[replace ? "replaceState" : "pushState"]({}, "", url.pathname + url.search);
  render({ scroll: true });
}

export function render({ scroll = false, focus = scroll } = {}) {
  if (!outlet) return;
  const { pathname, search } = window.location;
  const found = match(pathname) || match("/404");
  if (typeof cleanup === "function") cleanup();
  outlet.replaceChildren();
  const ctx = { params: found.params, query: new URLSearchParams(search), navigate };
  cleanup = found.view.render(outlet, ctx) || null;
  afterRender(found.view, ctx);
  if (scroll) window.scrollTo({ top: 0 });
  if (focus) outlet.focus({ preventScroll: true });
}

export function startRouter(mainElement, { onRender } = {}) {
  outlet = mainElement;
  if (onRender) afterRender = onRender;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-link]");
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(link.getAttribute("href"));
  });
  window.addEventListener("popstate", () => render());
  render();
}
