(function () {
  "use strict";

  const section = document.getElementById("technologyBlueprint");
  if (!section) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const board = section.querySelector("#blueprintBoard");
  const routes = Array.from(section.querySelectorAll(".blueprint-routing .blueprint-route"));

  function revealImmediately() {
    section.classList.add("is-drawn", "is-routed", "is-assembled", "is-complete");
  }

  if (reducedMotion || !("IntersectionObserver" in window) || !board) {
    revealImmediately();
    return;
  }

  // Measure SVG paths once so each route draws at its actual path length.
  routes.forEach((path) => {
    try {
      path.style.setProperty("--route-length", String(Math.ceil(path.getTotalLength())));
    } catch (error) {
      path.style.removeProperty("--route-length");
    }
  });

  section.classList.add("blueprint-motion-ready");
  let hasPlayed = false;
  let timers = [];

  function playAssembly() {
    if (hasPlayed) return;
    hasPlayed = true;
    section.classList.add("is-drawn");
    timers.push(window.setTimeout(() => section.classList.add("is-routed"), 420));
    timers.push(window.setTimeout(() => section.classList.add("is-assembled"), 1050));
    timers.push(window.setTimeout(() => section.classList.add("is-complete"), 2050));
  }

  const observer = new IntersectionObserver((entries) => {
    const entry = entries[0];
    if (!entry || !entry.isIntersecting) return;
    observer.disconnect();
    playAssembly();
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  observer.observe(section);

  // A preference change mid-sequence cancels pending stages and reveals all.
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handleMotionPreference = (event) => {
    if (!event.matches) return;
    timers.forEach(window.clearTimeout);
    timers = [];
    revealImmediately();
    observer.disconnect();
  };
  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", handleMotionPreference);
  } else if (typeof motionQuery.addListener === "function") {
    motionQuery.addListener(handleMotionPreference);
  }
})();
