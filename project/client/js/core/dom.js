// Minimal DOM builder: h("tag.class", { attrs, on: { click } }, ...children).

export function h(tagSpec, props = {}, ...children) {
  const [tag, ...classes] = tagSpec.split(".");
  const node = document.createElement(tag || "div");
  if (classes.length) node.className = classes.join(" ");

  for (const [key, value] of Object.entries(props || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.classList.add(...String(value).split(" ").filter(Boolean));
    else if (key === "text") node.textContent = value;
    else if (key === "on") Object.entries(value).forEach(([evt, fn]) => node.addEventListener(evt, fn));
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key === "style" && typeof value === "object") Object.assign(node.style, value);
    else if (key in node && typeof value !== "string") node[key] = value;
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  append(node, children);
  return node;
}

export function append(parent, children) {
  for (const child of [children].flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

/** Replace all children of `node`. */
export function replace(node, ...children) {
  node.replaceChildren();
  return append(node, children);
}

/** Inline status line used for loading, empty and error states. */
export function notice(text, kind = "info") {
  return h("p.notice", { class: `notice-${kind}`, role: kind === "error" ? "alert" : "status", text });
}

let idCounter = 0;
export function uid(prefix = "f") {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

/** Labelled form field: returns the wrapper; the control keeps its own reference. */
export function field(labelText, control, hint) {
  if (!control.id) control.id = uid();
  return h(
    "div.field",
    {},
    h("label", { for: control.id, text: labelText }),
    control,
    hint ? h("p.field-hint", { text: hint }) : null,
  );
}
