/* WORKS — two independent showcases.
   Projects render first and are fully usable on their own (native horizontal
   scrolling). On screens of at least 768 x 560 with GSAP available, each
   section automatically gets its own ScrollTrigger pin and scroll-scrubbed
   timeline. This runs regardless of the "reduce motion" system setting, by
   the site owner's choice. */
(function () {
  const websiteProjects = [
    { title: "Ehtaram Events", category: "Event Management", meta: "Premium event showcase", image: "assets/optimized/projects/project images/website_image_1.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_1.jpeg", url: "https://www.ehtaramevents.com/" },
    { title: "PV Electronics", category: "Electronics", meta: "Modern electronics business", image: "assets/optimized/projects/project images/website_image_2.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_2.jpeg", url: "https://www.parankamveettilelectronics.com/" },
    { title: "Zaitoon", category: "Restaurant", meta: "Elegant food experience", image: "assets/optimized/projects/project images/website_image_3.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_3.jpeg", url: "https://zaitoon-restaurant.vercel.app/" },
    { title: "Popular Cycles", category: "Retail", meta: "Cycle showroom website", image: "assets/optimized/projects/project images/website_image_4.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_4.jpeg", url: "https://www.popularcycles.online/" },
    { title: "Talent Career Guidance Academy", category: "Education", meta: "Guidance and academy site", image: "assets/optimized/projects/project images/website_image_5.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_5.jpeg", url: "https://talent-six-smoky.vercel.app/" },
    { title: "Koshi & Associates", category: "Legal", meta: "Professional law firm site", image: "assets/optimized/projects/project images/website_image_6.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_6.jpeg", url: "https://koshi-associates.vercel.app/" },
    { title: "Classed Education", category: "Education", meta: "Consultancy and admissions", image: "assets/optimized/projects/project images/website_image_7.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_7.jpeg", url: "https://classeducationalconsultancy.vercel.app/" },
    { title: "SS Detailing Studio", category: "Automotive", meta: "Car detailing brand", image: "assets/optimized/projects/project images/website_image_8.webp", ratio: "2880 / 1568", originalImage: "assets/projects/project images/website_image_8.jpeg", url: "https://ss-detailing-studio-orpin.vercel.app/" }
  ];

  const creativeProjects = [
    { title: "MGM Media Club", category: "Reel", meta: "Short-form motion content", image: "assets/optimized/projects/project images/poster_video_1.webp", ratio: "814 / 1198", originalImage: "assets/projects/project images/poster_video_1.jpeg", url: "https://www.instagram.com/mgm_mediaclub/reel/DRmKaUnCbym/" },
    { title: "Talent Poster One", category: "Poster", meta: "Campaign visual", image: "assets/optimized/projects/project images/poster_video_2.webp", ratio: "722 / 962", originalImage: "assets/projects/project images/poster_video_2.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYzFgEiRqjJ/" },
    { title: "Company Kkar", category: "Reel", meta: "Branded motion clip", image: "assets/optimized/projects/project images/poster_video_3.webp", ratio: "1070 / 1372", originalImage: "assets/projects/project images/poster_video_3.jpeg", url: "https://www.instagram.com/company_kkar/reel/DPp0o5jkU7p/" },
    { title: "Talent Poster Two", category: "Poster", meta: "Editorial layout", image: "assets/optimized/projects/project images/poster_video_4.webp", ratio: "770 / 956", originalImage: "assets/projects/project images/poster_video_4.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYzQ787R-jJ/" },
    { title: "Talent Poster Three", category: "Poster", meta: "Brand poster design", image: "assets/optimized/projects/project images/poster_video_5.webp", ratio: "728 / 962", originalImage: "assets/projects/project images/poster_video_5.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYw29B0Cdgb/" },
    { title: "Talent Reel One", category: "Reel", meta: "Promotional edit", image: "assets/optimized/projects/project images/poster_video_6.webp", ratio: "1140 / 1416", originalImage: "assets/projects/project images/poster_video_6.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DY06zqqRXKn/" },
    { title: "Talent Poster Four", category: "Poster", meta: "Announcement design", image: "assets/optimized/projects/project images/poster_video_7.webp", ratio: "1140 / 1424", originalImage: "assets/projects/project images/poster_video_7.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYuaZF3JaeM/" },
    { title: "Talent Reel Two", category: "Reel", meta: "Dynamic motion clip", image: "assets/optimized/projects/project images/poster_video_8.webp", ratio: "1136 / 1416", originalImage: "assets/projects/project images/poster_video_8.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DYwzEJMJUvJ/" },
    { title: "Talent Reel Three", category: "Reel", meta: "Fast-paced edit", image: "assets/optimized/projects/project images/poster_video_9.webp", ratio: "1140 / 1442", originalImage: "assets/projects/project images/poster_video_9.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DY8zO3lRtLM/" },
    { title: "Talent Reel Four", category: "Reel", meta: "Cinematic social reel", image: "assets/optimized/projects/project images/poster_video_10.webp", ratio: "1132 / 1416", originalImage: "assets/projects/project images/poster_video_10.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DY4wpldMJ6L/" }
  ];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function createProjectCard(project) {
    const item = element("li", "showcase-item");
    item.style.setProperty("--ratio", project.ratio);

    const link = element("a", "showcase-link");
    link.href = project.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", project.title + " — " + project.category + ", opens in a new tab");

    const visual = element("span", "showcase-visual");
    const img = element("img");
    img.dataset.assetOriginal = project.originalImage || project.image;
    img.alt = project.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.src = project.image;
    visual.appendChild(img);

    const caption = element("span", "showcase-caption");
    const text = element("span");
    text.append(
      element("span", "showcase-name", project.title),
      element("span", "showcase-meta", project.category + " · " + project.meta)
    );
    const arrow = element("span", "showcase-arrow", "↗");
    arrow.setAttribute("aria-hidden", "true");
    caption.append(text, arrow);

    link.append(visual, caption);
    const tilt = element("span", "showcase-tilt");
    tilt.appendChild(link);
    const panel = element("span", "showcase-panel");
    panel.appendChild(tilt);
    item.appendChild(panel);
    return item;
  }

  /* Per-chapter character. rotate: cover-flow angle (deg), depth: push-back (px),
     dim: edge opacity loss, drift: vertical parallax (px), pace: scroll per pixel
     of horizontal travel. */
  const chapters = [
    { id: "projects", track: "webTrack", viewport: "webViewport", count: "webCount",
      projects: websiteProjects, rotate: 24, depth: 180, dim: 0.5, drift: 0, pace: 1.15, priority: 2 },
    { id: "creativeWorks", track: "mediaTrack", viewport: "mediaViewport", count: "creativeCount",
      projects: creativeProjects, rotate: -14, depth: 130, dim: 0.42, drift: 34, pace: 1.3, priority: 1 }
  ].map(function (chapter) {
    const section = document.getElementById(chapter.id);
    const track = document.getElementById(chapter.track);
    const viewport = document.getElementById(chapter.viewport);
    const count = document.getElementById(chapter.count);
    if (!section || !track || !viewport || !count) return null;

    const fragment = document.createDocumentFragment();
    chapter.projects.forEach(function (project) { fragment.appendChild(createProjectCard(project)); });
    track.replaceChildren(fragment);
    count.textContent = String(chapter.projects.length).padStart(2, "0");

    return Object.assign(chapter, {
      section: section, track: track, viewport: viewport, count: count,
      bar: section.querySelector(".showcase-progress span"),
      gallery: section.querySelector(".showcase-gallery"),
      head: section.querySelector(".showcase-head")
    });
  }).filter(Boolean);

  // Native-scroll progress (small screens, no GSAP).
  chapters.forEach(function (chapter) {
    let queued = false;
    chapter.viewport.addEventListener("scroll", function () {
      if (queued || chapter.section.classList.contains("is-enhanced")) return;
      queued = true;
      window.requestAnimationFrame(function () {
        const max = chapter.viewport.scrollWidth - chapter.viewport.clientWidth;
        chapter.bar.style.transform = "scaleX(" + (max > 0 ? chapter.viewport.scrollLeft / max : 0) + ")";
        queued = false;
      });
    }, { passive: true });
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  function enhance(chapter, finePointer) {
    const section = chapter.section;
    const track = chapter.track;
    const viewport = chapter.viewport;
    const items = Array.from(track.children);
    const panels = items.map(function (item) { return item.firstElementChild; });
    const cleanups = [];
    let centres = [];
    let viewWidth = 0;
    let travel = 0;

    section.classList.add("is-enhanced");
    viewport.scrollLeft = 0;

    const stage = section.querySelector(".showcase-stage");
    let distance = 0;

    // Layout is read here only, never during scroll.
    function measure() {
      viewWidth = viewport.clientWidth;
      travel = Math.max(0, track.scrollWidth - viewWidth);
      centres = items.map(function (item) { return item.offsetLeft - track.offsetLeft + item.offsetWidth / 2; });
      distance = Math.ceil(Math.max(window.innerHeight * 1.5, travel * chapter.pace));
    }

    function pose() {
      const x = Number(gsap.getProperty(track, "x"));
      const half = viewWidth / 2;
      panels.forEach(function (panel, index) {
        const d = gsap.utils.clamp(-1.3, 1.3, (centres[index] + x - half) / half);
        const away = Math.abs(d);
        const y = chapter.drift * d * (index % 2 ? -1 : 1);
        panel.style.transform = "translate3d(0," + y.toFixed(1) + "px," + (-chapter.depth * away).toFixed(1) +
          "px) rotateY(" + (-chapter.rotate * d).toFixed(2) + "deg)";
        panel.style.opacity = (1 - chapter.dim * Math.min(1, away)).toFixed(3);
      });
    }

    measure();
    ScrollTrigger.addEventListener("refreshInit", measure);

    const timeline = gsap.timeline({
      defaults: { ease: "none" },
      onUpdate: pose,
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: function () { return "+=" + distance; },
        pin: stage,
        anticipatePin: 1,
        refreshPriority: chapter.priority,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onToggle: function (self) { section.classList.toggle("is-active", self.isActive); },
        onRefresh: pose
      }
    });
    // Short holds let the first and last project rest in the centre.
    timeline
      .fromTo(track, { x: 0 }, { x: function () { return -travel; }, duration: 1 }, 0.05)
      .fromTo(chapter.bar, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0.05)
      .fromTo(chapter.count, { xPercent: 4 }, { xPercent: -4, duration: 1.1 }, 0);
    pose();

    function between(start, end) {
      return { trigger: section, start: start, end: end, scrub: 0.6, refreshPriority: chapter.priority };
    }

    // Entrances — a different gesture for each chapter.
    const enter = gsap.timeline({ scrollTrigger: between("top 85%", "top top") });
    enter.fromTo(chapter.head, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, ease: "power2.out" }, 0);
    if (chapter.id === "projects") {
      enter
        .fromTo(chapter.count, { clipPath: "inset(100% 0% 0% 0%)", yPercent: 16 },
          { clipPath: "inset(0% 0% 0% 0%)", yPercent: 0, ease: "power3.out" }, 0)
        .fromTo(chapter.gallery, { y: 120, scale: 0.9 }, { y: 0, scale: 1, ease: "power3.out" }, 0);
    } else {
      enter
        .fromTo(chapter.count, { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, ease: "power2.out" }, 0)
        .fromTo(chapter.gallery, { clipPath: "inset(0% 50% 0% 50%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut" }, 0.1)
        .fromTo(items, { y: function (i) { return 90 + (i % 3) * 50; } },
          { y: 0, stagger: 0.04, ease: "power3.out" }, 0.1);
    }

    // Exit — the stage recedes as the next chapter arrives.
    gsap.timeline({ scrollTrigger: between("bottom bottom", "bottom 25%") })
      .fromTo(viewport, { scale: 1, autoAlpha: 1 }, { scale: 0.92, autoAlpha: 0.25, ease: "none" }, 0)
      .fromTo(chapter.count, { y: 0 }, { y: -90, ease: "none" }, 0);

    // Keyboard users: scroll the page so the focused card is centred.
    function onFocus(event) {
      if (!event.target.matches(".showcase-link:focus-visible")) return;
      const index = items.indexOf(event.target.closest(".showcase-item"));
      const trigger = timeline.scrollTrigger;
      const progress = travel ? gsap.utils.clamp(0, 1, (centres[index] - viewWidth / 2) / travel) : 0;
      const time = 0.05 + progress;
      window.scrollTo(0, trigger.start + (trigger.end - trigger.start) * (time / timeline.duration()));
    }
    track.addEventListener("focusin", onFocus);
    cleanups.push(function () { track.removeEventListener("focusin", onFocus); });

    // Optional hover tilt on its own layer, so it never fights the scroll transforms.
    if (finePointer) {
      items.forEach(function (item) {
        const tilt = item.querySelector(".showcase-tilt");
        const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.5, ease: "power3.out" });
        let box = null;
        function move(event) {
          box = box || item.getBoundingClientRect();
          ry(((event.clientX - box.left) / box.width - 0.5) * 6);
          rx((0.5 - (event.clientY - box.top) / box.height) * 5);
        }
        function leave() { box = null; rx(0); ry(0); }
        item.addEventListener("pointermove", move, { passive: true });
        item.addEventListener("pointerleave", leave);
        cleanups.push(function () {
          item.removeEventListener("pointermove", move);
          item.removeEventListener("pointerleave", leave);
          gsap.set(tilt, { clearProps: "all" });
        });
      });
    }

    // Load this chapter's images shortly before it arrives.
    const preload = ScrollTrigger.create({
      trigger: section,
      start: "top 200%",
      refreshPriority: chapter.priority,
      once: true,
      onEnter: function () {
        track.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
      }
    });

    return function () {
      preload.kill();
      cleanups.forEach(function (cleanup) { cleanup(); });
      ScrollTrigger.removeEventListener("refreshInit", measure);
      section.classList.remove("is-enhanced", "is-active");
      panels.forEach(function (panel) { panel.removeAttribute("style"); });
      chapter.bar.style.removeProperty("transform");
    };
  }

  /* ---- Navigation --------------------------------------------------------
     Pins and late-loading images can move a target while the page is scrolling
     to it. After a jump to these sections, re-aim until it has arrived. Any
     input from the visitor cancels this. */
  let settleTimer = null;
  function stopSettling() { window.clearInterval(settleTimer); }
  function settle(target) {
    stopSettling();
    let lastY = -1;
    let ticks = 0;
    settleTimer = window.setInterval(function () {
      if (++ticks > 40) return stopSettling();
      if (document.body.classList.contains("loading")) return;
      const y = Math.round(window.scrollY);
      const moving = y !== lastY;
      lastY = y;
      if (moving) return;
      const top = target.getBoundingClientRect().top;
      const atEnd = y >= document.documentElement.scrollHeight - window.innerHeight - 2;
      if (Math.abs(top) <= 2 || (top > 0 && atEnd)) return stopSettling();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200);
  }
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (type) {
    window.addEventListener(type, stopSettling, { passive: true });
  });
  const targets = ["#projects", "#contact"];
  targets.forEach(function (hash) {
    document.querySelectorAll('a[href="' + hash + '"]').forEach(function (link) {
      link.addEventListener("click", function () { settle(document.querySelector(hash)); });
    });
  });
  if (targets.indexOf(window.location.hash) !== -1) settle(document.querySelector(window.location.hash));

  // matchMedia builds when the screen is large enough, and reverts every pin,
  // timeline and listener when it no longer is, so nothing is ever duplicated.
  gsap.matchMedia().add({
    roomy: "(min-width: 768px) and (min-height: 560px)",
    finePointer: "(hover: hover) and (pointer: fine)"
  }, function (context) {
    if (!context.conditions.roomy) return;

    const cleanups = chapters.map(function (chapter) {
      return enhance(chapter, context.conditions.finePointer);
    });
    // Rebuilt pins must be measured before the triggers further down the page.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    // Content above (story disclosures, skills rail, late images) changes page height.
    let timer = null;
    let alive = true;
    let lastHeight = document.body.offsetHeight;
    const observer = new ResizeObserver(function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(refreshWhenIdle, 200);
    });
    // A refresh cancels a smooth scroll in progress, so wait until it ends.
    function refreshWhenIdle() {
      if (ScrollTrigger.isScrolling()) {
        timer = window.setTimeout(refreshWhenIdle, 200);
        return;
      }
      if (Math.abs(document.body.offsetHeight - lastHeight) < 2) return;
      ScrollTrigger.refresh();
      lastHeight = document.body.offsetHeight;
    }
    observer.observe(document.body);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (alive) ScrollTrigger.refresh(); });
    }

    return function () {
      alive = false;
      window.clearTimeout(timer);
      observer.disconnect();
      cleanups.forEach(function (cleanup) { cleanup(); });
    };
  });
})();
