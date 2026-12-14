/* ================================================================
   THE INSTRUMENT ROOM — metallic 3D carousel controller

   One model, one writer:
   - `pos` is a continuous card index (0 = first card, 1 = second ...).
     Everything on screen is derived from it, so cards never jump.
   - Inputs only change targets: drag moves `pos` directly, buttons / keys
     / pager move `tpos`, scroll feeds `scrollP`, the pointer feeds `tmx/tmy`.
   - A single requestAnimationFrame loop smooths those inputs and writes
     CSS custom properties (on .rig-cylinder, .rig-camera, each .rig-card).
     No other code writes those transforms.
   Priority: dragging > settling > flipping > idle. Idle sway fades out the
   moment anything else is happening and the loop stops when the section is
   off screen and nothing is animating.
   ================================================================ */
(function () {
  const section = document.getElementById("stack");
  const rig = section && section.querySelector(".rig");
  if (!rig) return;

  const stage = rig.querySelector(".rig-stage");
  const camera = rig.querySelector(".rig-camera");
  const cylinder = rig.querySelector(".rig-cylinder");
  const cards = Array.from(rig.querySelectorAll(".rig-card"));
  const prevBtn = rig.querySelector("[data-rig-prev]");
  const nextBtn = rig.querySelector("[data-rig-next]");
  const notches = Array.from(rig.querySelectorAll("[data-rig-go]"));
  const statusEl = rig.querySelector(".rig-status");
  const statusNum = rig.querySelector(".rig-status-num");
  const statusName = rig.querySelector(".rig-status-name");
  const n = cards.length;
  if (!stage || !camera || !cylinder || !n) return;

  const STEP = 360 / n;
  const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const wrap = (v) => { // signed distance on the ring, in cards: [-n/2, n/2)
    let d = v % n;
    if (d >= n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };
  const titles = cards.map((c) => c.querySelector(".rig-front .rig-cat").textContent.trim());

  /* ---------------- state ---------------- */
  let pos = 0, tpos = 0;          // current / target card position
  let active = -1;                // index of the front card
  let flipped = false;            // the active card is turned over
  let dragging = false;
  let flipUntil = 0;              // timestamp: flip transition still running
  let lastInput = -1e9;           // timestamp of the last direct interaction
  let visible = false;
  let raf = 0, lastT = 0;

  let scrollP = 0.5;              // 0-1 progress through the section (ScrollTrigger)
  let hasScroll = false;          // true once a ScrollTrigger drives enter/exit
  let enter = 1, enterT = 1;      // entrance (smoothed / target)
  let exit = 0, exitT = 0;        // exit (smoothed / target)
  let scrollRot = 0, scrollRotT = 0;

  let idleT = 0, idleAmp = 0;
  let mx = 0, my = 0, tmx = 0, tmy = 0; // pointer parallax (smoothed / target)

  const cache = new WeakMap();    // last written values per card, to skip no-op writes

  const motionOK = () => !reducedMq.matches;
  const now = () => performance.now();
  const mode = () => (dragging ? "dragging" : Math.abs(tpos - pos) > 0.0008 ? "settling" : now() < flipUntil ? "flipping" : "idle");

  /* ---------------- active card / flip ---------------- */
  function syncFocusables() {
    cards.forEach((card, i) => {
      const isActive = i === active;
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-hidden", isActive ? "false" : "true");
      const isFlipped = isActive && flipped;
      card.classList.toggle("is-flipped", isFlipped);
      card.querySelectorAll(".rig-front button").forEach((b) => { b.tabIndex = isActive && !isFlipped ? 0 : -1; });
      card.querySelectorAll(".rig-back button").forEach((b) => { b.tabIndex = isActive && isFlipped ? 0 : -1; });
    });
  }

  let announceTimer = 0;
  function setActive(i) {
    if (i === active) return;
    active = i;
    flipped = false; // one card is ever turned over, and only the active one
    syncFocusables();
    notches.forEach((b, k) => {
      if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    // The label updates at once; screen-reader announcements are debounced so a drag doesn't chatter.
    if (statusNum) statusNum.textContent = String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    if (statusName) statusName.textContent = titles[i];
    if (statusEl) {
      statusEl.setAttribute("aria-live", "off");
      window.clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => statusEl.setAttribute("aria-live", "polite"), 350);
    }
  }

  function setFlip(value) {
    if (active < 0 || flipped === value) return;
    flipped = value;
    flipUntil = now() + 950;
    lastInput = now();
    syncFocusables();
    kick();
  }

  /* ---------------- navigation ---------------- */
  function go(delta) {
    lastInput = now();
    if (flipped) { flipped = false; syncFocusables(); }
    tpos = Math.round(tpos) + delta;
    kick();
  }
  function goTo(i) {
    lastInput = now();
    const base = Math.round(tpos);
    const d = wrap(i - base);
    if (flipped) { flipped = false; syncFocusables(); }
    tpos = base + d;
    kick();
  }

  prevBtn && prevBtn.addEventListener("click", () => go(-1));
  nextBtn && nextBtn.addEventListener("click", () => go(1));
  notches.forEach((b) => b.addEventListener("click", () => goTo(Number(b.dataset.rigGo))));

  // Cards: front-card tap turns it over; a neighbour comes to the front first.
  let suppressClick = false;
  stage.addEventListener("click", (e) => {
    if (suppressClick) { suppressClick = false; return; }
    const card = e.target.closest(".rig-card");
    if (!card) return;
    const i = cards.indexOf(card);
    if (i !== active) { goTo(i); return; }
    setFlip(!flipped);
  });

  stage.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowRight": case "ArrowDown": go(1); break;
      case "ArrowLeft": case "ArrowUp": go(-1); break;
      case "Home": goTo(0); break;
      case "End": goTo(n - 1); break;
      case "Escape": if (flipped) setFlip(false); else return; break;
      case "Enter": case " ":
        if (e.target !== stage) return; // buttons handle themselves
        setFlip(!flipped); break;
      default: return;
    }
    e.preventDefault();
  });

  /* ---------------- pointer: drag + parallax ---------------- */
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.target.closest("button")) return;
    suppressClick = false;
    drag = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY, pos0: pos, moved: false,
      pxPer: Math.max(140, cards[0].offsetWidth * 0.82),
      samples: [{ t: e.timeStamp, x: e.clientX }]
    };
  });

  stage.addEventListener("pointermove", (e) => {
    if (fineMq.matches && motionOK() && !drag) {
      const r = stage.getBoundingClientRect();
      tmx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      tmy = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      kick();
    }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
      drag.moved = true;
      dragging = true;
      lastInput = now();
      if (flipped) { flipped = false; syncFocusables(); }
      stage.classList.add("is-dragging");
      try { stage.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
    }
    pos = drag.pos0 - dx / drag.pxPer;
    tpos = pos;
    drag.samples.push({ t: e.timeStamp, x: e.clientX });
    if (drag.samples.length > 6) drag.samples.shift();
    lastInput = now();
    kick();
  });

  function endDrag(e, cancelled) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    dragging = false;
    suppressClick = true;
    stage.classList.remove("is-dragging");
    try { stage.releasePointerCapture(d.id); } catch (_) { /* already released */ }
    let vel = 0; // cards per second, from the last ~120ms of movement
    const s = d.samples;
    if (!cancelled && s.length > 1) {
      const a = s[0], b = s[s.length - 1];
      if (b.t - a.t > 0 && b.t - a.t < 160) vel = -((b.x - a.x) / (b.t - a.t)) * 1000 / d.pxPer;
    }
    tpos = Math.round(pos + clamp(vel * 0.18, -1.4, 1.4));
    lastInput = now();
    kick();
  }
  stage.addEventListener("pointerup", (e) => endDrag(e, false));
  stage.addEventListener("pointercancel", (e) => endDrag(e, true));
  stage.addEventListener("lostpointercapture", (e) => endDrag(e, true));
  stage.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && !drag) { tmx = 0; tmy = 0; kick(); }
  });
  // Suppress the browser's native image/text drag ghost inside the stage.
  stage.addEventListener("dragstart", (e) => e.preventDefault());

  /* ---------------- frame loop ---------------- */
  function kick() {
    if (raf) return;
    lastT = 0;
    raf = requestAnimationFrame(tick);
  }

  function tick(t) {
    raf = 0;
    const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 1 / 60;
    lastT = t;
    const ok = motionOK();
    const m = mode();

    // settle toward the target (exponential ease; instant for reduced motion)
    if (!dragging && Math.abs(tpos - pos) > 0.0008) {
      pos += (tpos - pos) * (ok ? 1 - Math.exp(-dt * 7.5) : 1);
      if (Math.abs(tpos - pos) < 0.0008) pos = tpos;
    }

    // scroll-driven values, smoothed so they glide rather than step
    const ks = ok ? 1 - Math.exp(-dt * 8) : 1;
    enter += (enterT - enter) * ks;
    exit += (exitT - exit) * ks;
    scrollRot += (scrollRotT - scrollRot) * ks;

    // idle sway fades in only when nothing else is going on and the section is visible
    const idleWanted = ok && visible && m === "idle" && t - lastInput > 2500 ? 1 : 0;
    idleAmp += (idleWanted - idleAmp) * (1 - Math.exp(-dt * 1.6));
    idleT += dt;

    // pointer parallax
    const kp = 1 - Math.exp(-dt * 5);
    mx += (tmx - mx) * kp;
    my += (tmy - my) * kp;
    if (!ok || dragging) { tmx = 0; tmy = 0; }

    render(ok);

    const busy = m !== "idle" || Math.abs(enterT - enter) > 0.002 || Math.abs(exitT - exit) > 0.002 ||
      Math.abs(scrollRotT - scrollRot) > 0.02 || Math.abs(tmx - mx) > 0.002 || Math.abs(tmy - my) > 0.002 ||
      idleAmp > 0.002;
    if (busy || (visible && idleWanted)) raf = requestAnimationFrame(tick);
  }

  function setVar(el, name, value) {
    const key = el;
    let c = cache.get(key);
    if (!c) { c = {}; cache.set(key, c); }
    if (c[name] === value) return;
    c[name] = value;
    el.style.setProperty(name, value);
  }

  function render(ok) {
    const sway = ok ? Math.sin(idleT * 0.55) * 3.4 * idleAmp : 0;
    const bob = ok ? Math.sin(idleT * 0.8) * 4.5 * idleAmp : 0;
    const rot = -pos * STEP + scrollRot + sway - (1 - enter) * 42 + exit * 9;
    setVar(cylinder, "--rot", rot.toFixed(2));
    setVar(cylinder, "--push", ((1 - enter) * 300 + exit * 60).toFixed(1));
    setVar(camera, "--fy", (bob + (1 - enter) * 26).toFixed(1));
    setVar(camera, "--ty", (mx * 3.6).toFixed(2));
    setVar(camera, "--tx", (-my * 2.4).toFixed(2));
    setVar(rig, "--mx", mx.toFixed(3));
    setVar(rig, "--my", my.toFixed(3));

    const fade = enter * (1 - exit * 0.35);
    for (let i = 0; i < n; i++) {
      const card = cards[i];
      const s = wrap(i - pos);
      const d = Math.abs(s);
      const o = clamp(1 - (d - 1.05) / 0.6, 0, 1) * fade; // neighbours stay solid, the far side of the ring is gone
      setVar(card, "--s", s.toFixed(3));
      setVar(card, "--o", o.toFixed(3));
      setVar(card, "--shade", clamp(d * 0.5, 0, 0.62).toFixed(3));
      card.classList.toggle("is-far", o < 0.01);
    }

    setActive(((Math.round(pos) % n) + n) % n);
    const state = mode();
    if (rig.dataset.state !== state) rig.dataset.state = state;
  }

  /* ---------------- visibility (pauses idle work off screen) ---------------- */
  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) kick();
    }, { rootMargin: "120px 0px" });
    io.observe(rig);
  } else {
    visible = true;
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  const onMotionChange = () => { tmx = tmy = 0; kick(); };
  if (reducedMq.addEventListener) reducedMq.addEventListener("change", onMotionChange);

  /* ---------------- scroll choreography (ScrollTrigger, optional) ---------------- */
  function applyScroll() {
    const p = scrollP;
    enterT = smooth(clamp(p / 0.26, 0, 1));
    exitT = smooth(clamp((p - 0.8) / 0.2, 0, 1));
    scrollRotT = (p - 0.5) * 26;
  }

  function initScroll() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
      hasScroll = true;
      const st = ScrollTrigger.create({
        trigger: rig,
        start: "top 95%",
        end: "bottom 5%",
        onUpdate: (self) => { scrollP = self.progress; applyScroll(); kick(); },
        onRefresh: (self) => { scrollP = self.progress; applyScroll(); kick(); }
      });
      scrollP = st.progress;
      applyScroll();
      enter = enterT; exit = exitT; scrollRot = scrollRotT; // start in the right place, no flash
      kick();
      return function () {
        st.kill();
        hasScroll = false;
        enterT = 1; exitT = 0; scrollRotT = 0;
        kick();
      };
    });
  }

  /* ---------------- start ---------------- */
  setActive(0);
  rig.classList.add("is-ready");
  initScroll();
  if (!hasScroll) { enter = enterT = 1; exit = exitT = 0; scrollRot = scrollRotT = 0; }
  render(motionOK());
  // The section's height changed when the fallback layout became the carousel.
  if (window.ScrollTrigger) ScrollTrigger.refresh();
  kick();

  window.addEventListener("pagehide", () => {
    if (raf) cancelAnimationFrame(raf);
    if (io) io.disconnect();
  });

  /* ---------------- heading reveal (unchanged behaviour) ---------------- */
  const inner = section.querySelector(".stack-inner");
  if (inner && "IntersectionObserver" in window && !document.documentElement.classList.contains("motion-static")) {
    inner.classList.add("js-reveal");
    const targets = Array.from(inner.querySelectorAll(".stack-head > *"));
    let seen = 0;
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const delay = (seen++ % 6) * 90;
          setTimeout(() => e.target.classList.add("is-in"), delay);
          reveal.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach((t) => reveal.observe(t));
  }
})();
