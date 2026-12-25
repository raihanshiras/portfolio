(function () {
  "use strict";

  const section = document.getElementById("technologyBlueprint");
  if (!section || !Array.isArray(window.BLUEPRINT_DATA)) return;

  const data = window.BLUEPRINT_DATA;
  const byName = new Map(data.map((item) => [item.name, item]));
  const board = section.querySelector("#blueprintBoard");
  const panel = section.querySelector("#blueprintDetailPanel");
  const closeButton = section.querySelector("#blueprintDetailClose");
  const resetButton = section.querySelector("#blueprintReset");
  const hint = section.querySelector("#blueprintInteractionHint");
  const title = section.querySelector("#blueprintDetailTitle");
  const category = section.querySelector("#blueprintDetailCategory");
  const description = section.querySelector("#blueprintDetailDescription");
  const status = section.querySelector("#blueprintDetailStatus");
  const reference = section.querySelector("#blueprintDetailReference");
  const indexLabel = section.querySelector("#blueprintDetailIndex");
  const relatedList = section.querySelector("#blueprintRelatedList");

  if (!board || !panel || !closeButton || !resetButton || !hint) return;

  let activeName = null;
  let lastTrigger = null;
  let hoveredName = null;

  const components = Array.from(section.querySelectorAll(".blueprint-component-list li"));
  components.forEach((item) => {
    const name = item.textContent.trim();
    const record = byName.get(name);
    if (!record) {
      item.classList.add("is-unmapped");
      return;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "blueprint-component";
    button.dataset.component = name;
    button.textContent = name;
    button.setAttribute("aria-label", "Inspect " + name);
    button.setAttribute("aria-pressed", "false");
    item.replaceWith(button);

    button.addEventListener("click", () => selectComponent(name, button));
    button.addEventListener("mouseenter", () => previewComponent(name));
    button.addEventListener("mouseleave", clearPreview);
    button.addEventListener("focus", () => previewComponent(name));
    button.addEventListener("blur", clearPreview);
  });

  function relatedNames(name) {
    const record = byName.get(name);
    return record ? record.related.filter((related) => byName.has(related)) : [];
  }

  function applyHighlight(name) {
    const related = new Set(relatedNames(name));
    related.add(name);
    section.querySelectorAll(".blueprint-component").forEach((node) => {
      const nodeName = node.dataset.component;
      node.classList.toggle("is-active", nodeName === name);
      node.classList.toggle("is-related", related.has(nodeName) && nodeName !== name);
      node.classList.toggle("is-dimmed", !related.has(nodeName));
      node.setAttribute("aria-pressed", nodeName === activeName ? "true" : "false");
    });
    section.querySelectorAll(".blueprint-module").forEach((module) => {
      const hasActive = Array.from(module.querySelectorAll(".blueprint-component"))
        .some((node) => node.dataset.component === name);
      const hasRelated = Array.from(module.querySelectorAll(".blueprint-component"))
        .some((node) => related.has(node.dataset.component));
      module.classList.toggle("has-active-component", hasActive);
      module.classList.toggle("has-related-component", hasRelated && !hasActive);
      module.classList.toggle("is-dimmed", !hasRelated);
    });
    section.classList.toggle("has-component-focus", Boolean(name));
  }

  function previewComponent(name) {
    if (activeName) return;
    hoveredName = name;
    applyHighlight(name);
  }

  function clearPreview() {
    hoveredName = null;
    if (activeName) applyHighlight(activeName);
    else clearHighlight();
  }

  function clearHighlight() {
    section.classList.remove("has-component-focus");
    section.querySelectorAll(".blueprint-component").forEach((node) => {
      node.classList.remove("is-active", "is-related", "is-dimmed");
      node.setAttribute("aria-pressed", "false");
    });
    section.querySelectorAll(".blueprint-module").forEach((module) => {
      module.classList.remove("has-active-component", "has-related-component", "is-dimmed");
    });
  }

  function renderRelated(record) {
    relatedList.replaceChildren();
    const names = relatedNames(record.name);
    if (!names.length) {
      const empty = document.createElement("span");
      empty.className = "blueprint-related-empty";
      empty.textContent = "No linked components";
      relatedList.append(empty);
      return;
    }
    names.forEach((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "blueprint-related-chip";
      button.textContent = name;
      button.addEventListener("click", () => {
        const trigger = section.querySelector('[data-component="' + CSS.escape(name) + '"]');
        selectComponent(name, trigger || button);
      });
      relatedList.append(button);
    });
  }

  function selectComponent(name, trigger) {
    const record = byName.get(name);
    if (!record) return;
    activeName = name;
    hoveredName = null;
    lastTrigger = trigger || lastTrigger;
    const number = data.indexOf(record) + 1;

    title.textContent = record.name;
    category.textContent = record.category;
    description.textContent = record.description;
    status.textContent = record.status;
    reference.textContent = "COMPONENT / " + String(number).padStart(3, "0");
    indexLabel.textContent = String(number).padStart(2, "0") + " / " + String(data.length).padStart(2, "0");
    renderRelated(record);
    applyHighlight(name);

    panel.hidden = false;
    panel.classList.remove("is-closing");
    panel.classList.add("is-open");
    hint.classList.add("is-obscured");

    const module = trigger && trigger.closest(".blueprint-module");
    if (module && window.matchMedia("(max-width: 680px)").matches) {
      module.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "nearest"
      });
    }
  }

  function closePanel(restoreFocus) {
    if (panel.hidden) return;
    panel.classList.remove("is-open");
    panel.classList.add("is-closing");
    activeName = null;
    hoveredName = null;
    clearHighlight();
    hint.classList.remove("is-obscured");
    panel.hidden = true;
    panel.classList.remove("is-closing");
    if (restoreFocus && lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  }

  closeButton.addEventListener("click", () => closePanel(true));
  resetButton.addEventListener("click", () => closePanel(false));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      event.preventDefault();
      closePanel(true);
    }
  });

  section.addEventListener("click", (event) => {
    if (panel.hidden) return;
    if (panel.contains(event.target)) return;
    if (event.target.closest(".blueprint-component, .blueprint-related-chip, #blueprintReset")) return;
    closePanel(false);
  });

  section.querySelectorAll(".blueprint-component-list").forEach((list) => {
    list.setAttribute("aria-label", "Select a technology component");
  });

  // Keep the catalogue and visible component count in sync.
  const summaryCount = section.querySelector(".blueprint-summary-item:nth-child(2) strong");
  if (summaryCount) summaryCount.textContent = String(data.length).padStart(2, "0");
})();