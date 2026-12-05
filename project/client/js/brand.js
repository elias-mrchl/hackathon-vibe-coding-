// Animation switch in the menu: the page stays usable without motion, and the choice is remembered.
(function () {
  const KEY = "unisup_motion";
  const root = document.documentElement;

  function isOff() {
    return root.getAttribute("data-motion") === "off";
  }

  function label() {
    return `Animations · ${isOff() ? "OFF" : "ON"}`;
  }

  function mount() {
    const settings = document.querySelector(".drawer-settings");
    if (!settings || document.getElementById("motion-toggle")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.id = "motion-toggle";
    button.className = "btn btn-secondary btn-sm motion-toggle";
    button.setAttribute("aria-pressed", String(!isOff()));
    button.textContent = label();
    button.addEventListener("click", () => {
      if (isOff()) {
        root.removeAttribute("data-motion");
        localStorage.setItem(KEY, "on");
      } else {
        root.setAttribute("data-motion", "off");
        localStorage.setItem(KEY, "off");
      }
      button.setAttribute("aria-pressed", String(!isOff()));
      button.textContent = label();
    });
    settings.appendChild(button);
  }

  document.addEventListener("DOMContentLoaded", mount);
  if (document.readyState !== "loading") mount();
})();
