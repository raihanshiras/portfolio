/* Runtime feature detection and reduced-motion baseline. */
(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasAnimationEngine = Boolean(window.gsap && window.ScrollTrigger);
  if (reducedMotion || !hasAnimationEngine) {
    document.documentElement.classList.add("motion-static");
  }
})();

/* ================================================================
   SCRIPT 0 — GLOBAL SCROLL/GSAP PERFORMANCE CONFIG
   Runs once, before every other script below. ignoreMobileResize
   stops ScrollTrigger from recalculating every pin on mobile when
   only the address bar shows/hides (the biggest source of janky
   re-layout on phones). normalizeScroll smooths out the native
   scroll so pinned/scrubbed sections (like the project showcase)
   don't feel like they're stepping instead of gliding.
   ================================================================ */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.ticker.lagSmoothing(1000, 33);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // Keep native scrolling in control; ScrollTrigger only observes it.
})();


/* ================================================================
   LOADER — lightweight asset-free intro sequence
   ================================================================ */
(function () {
  const loader = document.getElementById("siteLoader");
  const progressFill = document.getElementById("loaderProgressFill");
  const progressValue = document.getElementById("loaderProgressValue");
  const message = document.getElementById("loaderMessage");

  if (!loader || !progressFill || !progressValue || !message) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const messages = [
    "Crafting Something Exceptional",
    "Building The Frame",
    "Setting The Type",
    "Composing The Experience",
    "Almost There"
  ];

  let progress = 0;
  let target = 92;
  let startedAt = performance.now();
  let loaded = document.readyState === "complete";
  let finished = false;
  let messageIndex = 0;
  let messageTimer = null;

  const setProgress = (value) => {
    const clamped = Math.max(0, Math.min(100, value));
    progress = clamped;
    progressFill.style.transform = `scaleX(${clamped / 100})`;
    progressValue.textContent = `${Math.round(clamped).toString().padStart(2, "0")}%`;

    const nextIndex = Math.min(
      messages.length - 1,
      Math.floor(clamped / 20)
    );

    if (nextIndex !== messageIndex) {
      messageIndex = nextIndex;
      message.textContent = messages[messageIndex];
    }
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    setProgress(100);
    message.textContent = "Entering The Experience";

    const exitDelay = reducedMotion ? 150 : 520;

    window.setTimeout(() => {
      loader.classList.add("is-exiting");
      document.body.classList.remove("loading");

      window.setTimeout(() => {
        loader.remove();
      }, reducedMotion ? 0 : 1100);
    }, exitDelay);
  };

  const tick = (now) => {
    if (finished) return;

    // Let the loader feel like a real loading sequence without
    // artificially blocking the page for too long.
    if (loaded) {
      target = 100;
    } else if (now - startedAt > 4200) {
      // Safety fallback for slow/blocked assets.
      target = 100;
    }

    const step = reducedMotion ? 100 : (target - progress) * 0.055;
    const next = target === 100
      ? Math.min(100, progress + Math.max(0.7, step))
      : Math.min(target, progress + Math.max(0.18, step));

    setProgress(next);

    if (target === 100 && next >= 99.95) {
      finish();
      return;
    }

    requestAnimationFrame(tick);
  };

  messageTimer = window.setInterval(() => {
    if (finished || progress >= 95) return;
    messageIndex = (messageIndex + 1) % messages.length;
    message.textContent = messages[messageIndex];
  }, 950);

  window.addEventListener("load", () => {
    loaded = true;
  }, { once: true });

  window.setTimeout(() => {
    loaded = true;
  }, 4500);

  setProgress(0);
  requestAnimationFrame(tick);

  // Avoid leaving a timer behind if the loader is removed early.
  const observer = new MutationObserver(() => {
    if (!document.body.contains(loader)) {
      window.clearInterval(messageTimer);
      observer.disconnect();
    }
  });
  observer.observe(document.body, { childList: true });

  // Make the loader available to keyboard/screen-reader users without
  // trapping focus behind it.
  loader.setAttribute("role", "status");
})();

/* ================================================================
   SCRIPT 1 — HERO + BRANCH + HORIZONTAL SKILLS
   Uses a lightweight lerp loop so scroll-driven values glide
   toward their target instead of snapping to the raw scroll
   position (a manual, dependency-free "inertia").

   PERF NOTE: the animation loop only runs while values are still
   settling (or while the user is actively scrolling/resizing).
   Layout-dependent measurements (offsetTop/offsetHeight) are
   cached on load/resize instead of being re-read every frame,
   which was the main source of forced-reflow jank during scroll.
   ================================================================ */
(function () {
  const root = document.documentElement;
  const skillsShell = document.getElementById('skillsShell');
  const skillsReveal = document.getElementById('skillsReveal');
  const skillTrack = document.getElementById('skillTrack');
  const cardCounter = document.getElementById('cardCounter');
  const cards = Array.from(document.querySelectorAll('.skill-card'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let mouseX = window.innerWidth * 0.5;
  let mouseY = window.innerHeight * 0.35;
  let branchRaf = null;

  let maxTrackX = 0;
  let targetTrackX = 0;   // where the track wants to be (raw scroll mapping)
  let currentTrackX = 0;  // where it visually is (eased toward target)

  let targetNameOpacity = 0, currentNameOpacity = 0;
  let targetRaihanOffset = 0, currentRaihanOffset = 0;
  let targetShirasOffset = 0, currentShirasOffset = 0;
  let targetSectionOpacity = 0, currentSectionOpacity = 0;

  let rafId = null;
  let isTicking = false;

  // Cached, layout-dependent measurements — recomputed only on
  // load/resize, never inside the per-frame loop.
  let cachedShellTop = 0;
  let cachedScrollRange = 1;
  let cachedPinOffset = 0;

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function updateBranchMotion() {
    const xRatio = mouseX / window.innerWidth;
    const yRatio = mouseY / window.innerHeight;
    const x = clamp((xRatio - 0.5) * 8, -4, 4);
    const y = clamp((yRatio - 0.5) * 6, -3, 3);
    const rot = clamp((xRatio - 0.5) * 0.8, -0.4, 0.4);
    root.style.setProperty('--branch-x', `${x.toFixed(2)}px`);
    root.style.setProperty('--branch-y', `${y.toFixed(2)}px`);
    root.style.setProperty('--branch-rot', `${rot.toFixed(2)}deg`);
    branchRaf = null;
  }

  function measureHorizontal() {
    const gap = parseFloat(getComputedStyle(skillTrack).gap) || 0;
    const paddingLeft = parseFloat(getComputedStyle(skillTrack).paddingLeft) || 0;
    const paddingRight = parseFloat(getComputedStyle(skillTrack).paddingRight) || 0;
    const cardWidth = cards[0] ? cards[0].getBoundingClientRect().width : 0;

    const totalTrackWidth = (cardWidth * cards.length) + (gap * (cards.length - 1)) + paddingLeft + paddingRight;
    maxTrackX = Math.max(0, totalTrackWidth - window.innerWidth);

    const topGap = window.innerHeight * 0.12;
    const bottomGap = window.innerHeight * 0.10;
    skillsShell.style.height = `${window.innerHeight + maxTrackX + topGap + bottomGap}px`;

    // Cache the values that used to be read every animation frame.
    cachedPinOffset = window.innerHeight * 0.12;
    cachedShellTop = skillsShell.offsetTop + cachedPinOffset;
    cachedScrollRange = Math.max(1, skillsShell.offsetHeight - window.innerHeight - (window.innerHeight * 0.22));
  }

  function computeTargets() {
    // Hero name split
    const heroHeight = window.innerHeight;
    const heroProgress = clamp(window.scrollY / (heroHeight * 0.45), 0, 1);
    if (heroProgress >= 0.15) {
      const t = clamp((heroProgress - 0.15) / 0.85, 0, 1);
      targetNameOpacity = 1 - t;
      targetRaihanOffset = lerp(0, -400, t);
      targetShirasOffset = lerp(0, 400, t);
    } else {
      targetNameOpacity = 1;
      targetRaihanOffset = 0;
      targetShirasOffset = 0;
    }

    // Horizontal skills track — uses cached shellTop/scrollRange,
    // no layout reads happen here.
    const trackProgress = clamp((window.scrollY - cachedShellTop) / cachedScrollRange, 0, 1);
    targetTrackX = -maxTrackX * trackProgress;

    const viewportH = window.innerHeight;
    const fadeProgress = clamp((window.scrollY - cachedShellTop + viewportH * 0.12) / (viewportH * 0.5), 0, 1);
    targetSectionOpacity = fadeProgress;

    const visibleIndex = clamp(Math.round(trackProgress * (cards.length - 1)), 0, cards.length - 1);
    cardCounter.querySelectorAll('span').forEach((span, index) => {
      span.classList.toggle('active', index === visibleIndex);
    });
  }

  function valuesSettled() {
    const eps = 0.05;
    return (
      Math.abs(currentTrackX - targetTrackX) < eps &&
      Math.abs(currentNameOpacity - targetNameOpacity) < 0.002 &&
      Math.abs(currentRaihanOffset - targetRaihanOffset) < eps &&
      Math.abs(currentShirasOffset - targetShirasOffset) < eps &&
      Math.abs(currentSectionOpacity - targetSectionOpacity) < 0.002
    );
  }

  function tick() {
    computeTargets();

    // Smoothing factor: lower = more inertia/glide, higher = snappier.
    const ease = prefersReduced ? 1 : 0.2;

    currentTrackX = lerp(currentTrackX, targetTrackX, ease);
    currentNameOpacity = lerp(currentNameOpacity, targetNameOpacity, ease);
    currentRaihanOffset = lerp(currentRaihanOffset, targetRaihanOffset, ease);
    currentShirasOffset = lerp(currentShirasOffset, targetShirasOffset, ease);
    currentSectionOpacity = lerp(currentSectionOpacity, targetSectionOpacity, ease);

    root.style.setProperty('--track-x', `${currentTrackX.toFixed(2)}px`);
    root.style.setProperty('--name-opacity', currentNameOpacity.toFixed(3));
    root.style.setProperty('--raihan-offset-x', `${currentRaihanOffset.toFixed(2)}px`);
    root.style.setProperty('--shiras-offset-x', `${currentShirasOffset.toFixed(2)}px`);
    root.style.setProperty('--section-opacity', currentSectionOpacity.toFixed(3));
    root.style.setProperty('--section-translate', `${lerp(18, 0, currentSectionOpacity).toFixed(2)}px`);

    // Stop the loop once everything has settled instead of running
    // forever — this was the biggest continuous CPU/GPU cost on the
    // page. It restarts instantly on the next scroll/resize event.
    if (valuesSettled()) {
      isTicking = false;
      rafId = null;
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (!isTicking) {
      isTicking = true;
      if (!rafId) rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!branchRaf) branchRaf = requestAnimationFrame(updateBranchMotion);
  });

  window.addEventListener('mouseleave', () => {
    root.style.setProperty('--branch-x', '0px');
    root.style.setProperty('--branch-y', '0px');
    root.style.setProperty('--branch-rot', '0deg');
  });

  window.addEventListener('scroll', requestTick, { passive: true });

  window.addEventListener('DOMContentLoaded', () => {
    requestAnimationFrame(() => {
      document.body.classList.add('loaded');
      measureHorizontal();
      computeTargets();
      currentTrackX = targetTrackX;
      currentNameOpacity = targetNameOpacity;
      currentRaihanOffset = targetRaihanOffset;
      currentShirasOffset = targetShirasOffset;
      currentSectionOpacity = targetSectionOpacity;
      skillsReveal.classList.add('is-visible');
      requestTick();
    });
  });

  window.addEventListener('load', () => { measureHorizontal(); requestTick(); });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      measureHorizontal();
      requestTick();
    }, 120);
  }, { passive: true });
})();

/* ================================================================
   SCRIPT 1b — FLOATING NAV (scroll shadow + smooth anchor scroll)
   ================================================================ */
(function () {
  const nav = document.getElementById('floatingNav');
  if (!nav) return;

  let navTicking = false;
  window.addEventListener('scroll', () => {
    if (navTicking) return;
    navTicking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
      navTicking = false;
    });
  }, { passive: true });

  nav.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').slice(1);
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* ================================================================
   SCRIPT 1c — Respect reduced motion for the autoplaying video
   ================================================================ */
(function () {
  const video = document.getElementById('definesVideo');
  if (!video) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }
})();


/* Defer the decorative background video until it approaches the viewport. */
(function () {
  const video = document.getElementById("definesVideo");
  const source = video && video.querySelector("source[data-src]");
  if (!video || !source) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    video.removeAttribute("autoplay");
    video.pause();
    return;
  }

  let loaded = false;
  video.addEventListener("error", function () {
    if (source.dataset.fallbackUsed === "true" || !source.dataset.src) return;
    source.dataset.fallbackUsed = "true";
    source.src = source.dataset.src;
    video.load();
    const retry = video.play();
    if (retry && typeof retry.catch === "function") retry.catch(function () {});
  }, { once: true });

  function loadVideo() {
    if (loaded) return;
    loaded = true;
    source.src = source.dataset.optimizedSrc || source.dataset.src;
    video.load();
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {
        // Autoplay can be denied by browser policy; the rest of the page is unaffected.
      });
    }
  }

  const wrapper = video.closest(".defines-video-wrapper") || video;
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        loadVideo();
        observer.disconnect();
      }
    }, { rootMargin: "250px 0px", threshold: 0.01 });
    observer.observe(wrapper);
  } else {
    loadVideo();
  }
})();
