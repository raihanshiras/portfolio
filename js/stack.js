/* STACK — dependency-free, scroll-driven vertical helix.
   Native scroll is the source of truth; reduced-motion changes easing,
   never removes the 3D layout or makes the component unusable. */
(function () {
  const rig = document.getElementById("stackRig");
  if (!rig) return;
  const stage = rig.querySelector(".rig-stage");
  const camera = rig.querySelector(".rig-camera");
  const helix = rig.querySelector("[data-rig-helix]");
  const cards = Array.from(rig.querySelectorAll(".rig-card"));
  const prevBtn = rig.querySelector("[data-rig-prev]");
  const nextBtn = rig.querySelector("[data-rig-next]");
  const notches = Array.from(rig.querySelectorAll("[data-rig-go]"));
  const statusEl = rig.querySelector(".rig-status");
  const statusNum = rig.querySelector(".rig-status-num");
  const statusName = rig.querySelector(".rig-status-name");
  const n = cards.length;
  if (!stage || !camera || !helix || n < 2) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const TWIST = 56;
  const SPACING = 154;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const titles = cards.map(card => card.querySelector(".rig-front .rig-cat")?.textContent.trim() || "Technology");
  let pos = 0, target = 0, active = -1, flipped = false;
  let raf = 0, lastTime = 0, scrollStart = 0, scrollRange = 1;
  let mx = 0, my = 0, targetMx = 0, targetMy = 0;
  let announceTimer = 0;
  const styleCache = new WeakMap();

  function setVar(el, name, value) {
    let cache = styleCache.get(el);
    if (!cache) { cache = {}; styleCache.set(el, cache); }
    if (cache[name] === value) return;
    cache[name] = value;
    el.style.setProperty(name, value);
  }

  function syncFocusables() {
    cards.forEach((card, index) => {
      const selected = index === active;
      card.classList.toggle("is-active", selected);
      card.classList.toggle("is-flipped", selected && flipped);
      card.setAttribute("aria-hidden", selected ? "false" : "true");
      card.querySelectorAll(".rig-front button").forEach(button => { button.tabIndex = selected && !flipped ? 0 : -1; });
      card.querySelectorAll(".rig-back button").forEach(button => { button.tabIndex = selected && flipped ? 0 : -1; });
    });
  }

  function setActive(index) {
    const next = clamp(index, 0, n - 1);
    if (next === active) return;
    active = next;
    flipped = false;
    syncFocusables();
    notches.forEach((button, i) => {
      if (i === active) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    if (statusNum) statusNum.textContent = String(active + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    if (statusName) statusName.textContent = titles[active];
    if (statusEl) {
      statusEl.setAttribute("aria-live", "off");
      clearTimeout(announceTimer);
      announceTimer = setTimeout(() => statusEl.setAttribute("aria-live", "polite"), 250);
    }
  }

  function render() {
    const travel = clamp(pos, 0, n - 1);
    setVar(camera, "--tx", (-my * 1.15).toFixed(2));
    setVar(camera, "--ty", (mx * 1.6).toFixed(2));
    setVar(helix, "--mx", mx.toFixed(3));
    setVar(helix, "--my", my.toFixed(3));
    cards.forEach((card, index) => {
      const distance = index - travel;
      const away = Math.abs(distance);
      setVar(card, "--helix-y", (distance * SPACING).toFixed(1) + "px");
      setVar(card, "--helix-angle", (distance * TWIST).toFixed(2) + "deg");
      setVar(card, "--card-scale", clamp(1 - away * .035, .82, 1).toFixed(3));
      setVar(card, "--o", clamp(1 - Math.max(0, away - 1.15) / 3.25, 0, 1).toFixed(3));
      setVar(card, "--shade", clamp(away * .14, 0, .58).toFixed(3));
      card.classList.toggle("is-far", away > 4.3);
    });
    setActive(Math.round(travel));
  }

  function scheduleRender() {
    if (raf) return;
    if (reducedMotion.matches) { pos = target; mx = targetMx; my = targetMy; render(); return; }
    raf = requestAnimationFrame(tick);
  }

  function tick(time) {
    raf = 0;
    const dt = lastTime ? Math.min(.05, (time - lastTime) / 1000) : 1 / 60;
    lastTime = time;
    const ease = 1 - Math.exp(-dt * 11);
    pos += (target - pos) * ease;
    mx += (targetMx - mx) * (1 - Math.exp(-dt * 5));
    my += (targetMy - my) * (1 - Math.exp(-dt * 5));
    if (Math.abs(target - pos) < .0007) pos = target;
    if (Math.abs(targetMx - mx) < .001) mx = targetMx;
    if (Math.abs(targetMy - my) < .001) my = targetMy;
    render();
    if (pos !== target || mx !== targetMx || my !== targetMy) raf = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function measure() {
    const stageHeight = stage.getBoundingClientRect().height;
    scrollRange = Math.max(1, rig.offsetHeight - stageHeight);
    scrollStart = window.scrollY + rig.getBoundingClientRect().top;
    updateFromScroll();
  }

  function updateFromScroll() {
    const progress = clamp((window.scrollY - scrollStart) / scrollRange, 0, 1);
    target = progress * (n - 1);
    scheduleRender();
  }

  function seek(index) {
    const destination = clamp(index, 0, n - 1);
    if (flipped) setFlip(false);
    const y = scrollStart + scrollRange * (destination / (n - 1));
    window.scrollTo({ top: y, behavior: reducedMotion.matches ? "auto" : "smooth" });
    target = destination;
    scheduleRender();
  }

  function setFlip(value) {
    if (active < 0 || flipped === value) return;
    flipped = value;
    syncFocusables();
  }

  prevBtn?.addEventListener("click", () => seek(Math.round(target) - 1));
  nextBtn?.addEventListener("click", () => seek(Math.round(target) + 1));
  notches.forEach(button => button.addEventListener("click", () => seek(Number(button.dataset.rigGo))));

  stage.addEventListener("click", event => {
    const card = event.target.closest(".rig-card");
    if (!card) return;
    const index = cards.indexOf(card);
    if (index < 0) return;
    if (index !== active) { seek(index); return; }
    if (event.target.closest("[data-rig-flip]") || index === active) setFlip(!flipped);
  });

  stage.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    let handled = true;
    switch (event.key) {
      case "ArrowDown": case "ArrowRight": seek(Math.round(target) + 1); break;
      case "ArrowUp": case "ArrowLeft": seek(Math.round(target) - 1); break;
      case "Home": seek(0); break;
      case "End": seek(n - 1); break;
      case "Escape": if (flipped) setFlip(false); else handled = false; break;
      case "Enter": case " ": if (event.target === stage) setFlip(!flipped); else handled = false; break;
      default: handled = false;
    }
    if (handled) event.preventDefault();
  });

  if (!reducedMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stage.addEventListener("pointermove", event => {
      const rect = stage.getBoundingClientRect();
      targetMx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      targetMy = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      scheduleRender();
    }, { passive: true });
    stage.addEventListener("pointerleave", () => { targetMx = 0; targetMy = 0; scheduleRender(); });
  }

  window.addEventListener("scroll", updateFromScroll, { passive: true });
  window.addEventListener("resize", () => requestAnimationFrame(measure), { passive: true });
  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches) { targetMx = 0; targetMy = 0; pos = target; mx = 0; my = 0; render(); }
  });

  rig.classList.add("is-ready");
  measure();
  render();
  window.addEventListener("pageshow", measure);
})();