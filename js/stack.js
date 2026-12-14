/* STACK — scroll-driven vertical helix.
   Cards occupy different heights and angles around one vertical axis.
   One scroll coordinate moves every card upward and around the same axis. */
(function () {
  const section = document.getElementById("stack");
  const rig = section && section.querySelector(".rig");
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

  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMq.matches || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const TWIST = 56;
  const SPACING = 154;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const titles = cards.map((card) => {
    const title = card.querySelector(".rig-front .rig-cat");
    return title ? title.textContent.trim() : "Technology";
  });
  const cache = new WeakMap();
  let pos = 0, tpos = 0, active = -1, flipped = false;
  let raf = 0, lastT = 0, scrollTrigger = null;
  let visible = false, mx = 0, my = 0, tmx = 0, tmy = 0;
  let announceTimer = 0;
  const now = () => performance.now();

  function setVar(el, name, value) {
    let values = cache.get(el);
    if (!values) { values = {}; cache.set(el, values); }
    if (values[name] === value) return;
    values[name] = value;
    el.style.setProperty(name, value);
  }

  function syncFocusables() {
    cards.forEach((card, index) => {
      const isActive = index === active;
      card.classList.toggle("is-active", isActive);
      card.classList.toggle("is-flipped", isActive && flipped);
      card.setAttribute("aria-hidden", isActive ? "false" : "true");
      card.querySelectorAll(".rig-front button").forEach((button) => { button.tabIndex = isActive && !flipped ? 0 : -1; });
      card.querySelectorAll(".rig-back button").forEach((button) => { button.tabIndex = isActive && flipped ? 0 : -1; });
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
      window.clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => statusEl.setAttribute("aria-live", "polite"), 300);
    }
  }

  function setFlip(value) {
    if (active < 0 || flipped === value) return;
    flipped = value;
    syncFocusables();
    kick();
  }

  function seek(index) {
    const target = clamp(index, 0, n - 1);
    if (flipped) setFlip(false);
    tpos = target;
    if (scrollTrigger) {
      const progress = target / (n - 1);
      const y = scrollTrigger.start + (scrollTrigger.end - scrollTrigger.start) * progress;
      window.scrollTo({ top: y, behavior: "smooth" });
    } else kick();
  }

  if (prevBtn) prevBtn.addEventListener("click", () => seek(Math.round(tpos) - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => seek(Math.round(tpos) + 1));
  notches.forEach((button) => button.addEventListener("click", () => seek(Number(button.dataset.rigGo))));

  stage.addEventListener("click", (event) => {
    const card = event.target.closest(".rig-card");
    if (!card) return;
    const index = cards.indexOf(card);
    if (index < 0) return;
    if (index !== active) { seek(index); return; }
    if (event.target.closest("[data-rig-flip]") || index === active) setFlip(!flipped);
  });

  stage.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case "ArrowDown": case "ArrowRight": seek(Math.round(tpos) + 1); break;
      case "ArrowUp": case "ArrowLeft": seek(Math.round(tpos) - 1); break;
      case "Home": seek(0); break;
      case "End": seek(n - 1); break;
      case "Escape": if (!flipped) return; setFlip(false); break;
      case "Enter": case " ":
        if (event.target !== stage) return;
        setFlip(!flipped);
        break;
      default: return;
    }
    event.preventDefault();
  });

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stage.addEventListener("pointermove", (event) => {
      const rect = stage.getBoundingClientRect();
      tmx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      tmy = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      kick();
    }, { passive: true });
    stage.addEventListener("pointerleave", () => { tmx = 0; tmy = 0; kick(); });
  }

  function kick() {
    if (raf) return;
    lastT = 0;
    raf = requestAnimationFrame(tick);
  }

  function tick(timestamp) {
    raf = 0;
    const dt = lastT ? Math.min(0.05, (timestamp - lastT) / 1000) : 1 / 60;
    lastT = timestamp;
    const ease = 1 - Math.exp(-dt * 10.5);
    pos += (tpos - pos) * ease;
    if (Math.abs(tpos - pos) < 0.0008) pos = tpos;
    mx += (tmx - mx) * (1 - Math.exp(-dt * 5.5));
    my += (tmy - my) * (1 - Math.exp(-dt * 5.5));
    render();
    const moving = Math.abs(tpos - pos) > 0.0008 || Math.abs(tmx - mx) > 0.002 || Math.abs(tmy - my) > 0.002;
    if (moving) raf = requestAnimationFrame(tick);
  }

  function render() {
    const travel = clamp(pos, 0, n - 1);
    setVar(camera, "--fy", "0px");
    setVar(camera, "--tx", (-my * 1.15).toFixed(2));
    setVar(camera, "--ty", (mx * 1.6).toFixed(2));
    setVar(helix, "--mx", mx.toFixed(3));
    setVar(helix, "--my", my.toFixed(3));
    cards.forEach((card, index) => {
      const distance = index - travel;
      const away = Math.abs(distance);
      const opacity = clamp(1 - Math.max(0, away - 1.15) / 3.25, 0, 1);
      setVar(card, "--helix-y", (distance * SPACING).toFixed(1) + "px");
      setVar(card, "--helix-angle", (distance * TWIST).toFixed(2) + "deg");
      setVar(card, "--card-scale", clamp(1 - away * 0.035, 0.82, 1).toFixed(3));
      setVar(card, "--o", opacity.toFixed(3));
      setVar(card, "--shade", clamp(away * 0.14, 0, 0.58).toFixed(3));
      card.classList.toggle("is-far", away > 4.3);
    });
    setActive(Math.round(travel));
    rig.dataset.state = Math.abs(tpos - pos) > 0.001 ? "settling" : "scrolling";
  }

  const observer = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) kick();
  }, { rootMargin: "140px 0px" });
  observer.observe(rig);

  scrollTrigger = ScrollTrigger.create({
    trigger: rig,
    start: "top top",
    end: () => "+=" + ((n - 1) * SPACING),
    pin: rig,
    pinSpacing: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => { tpos = self.progress * (n - 1); kick(); },
    onRefresh: (self) => { tpos = self.progress * (n - 1); pos = tpos; render(); }
  });

  rig.classList.add("is-ready");
  render();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  window.addEventListener("resize", () => { window.requestAnimationFrame(() => ScrollTrigger.refresh()); }, { passive: true });
  window.addEventListener("pagehide", () => {
    observer.disconnect();
    if (raf) cancelAnimationFrame(raf);
    if (scrollTrigger) scrollTrigger.kill();
  }, { once: true });
  ScrollTrigger.refresh();
})();
