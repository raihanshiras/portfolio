/* WORKS — render first, animate progressively.
   The stage is CSS-sticky on desktop; no forced ScrollTrigger pinType. */
(function () {
  const portal = document.querySelector(".works-portal");
  const windowEl = document.getElementById("worksWindow");
  const sky = document.getElementById("worksSky");
  const header = document.getElementById("worksHeader");
  const gallery = document.getElementById("worksGallery");
  const webTrack = document.getElementById("webTrack");
  const mediaTrack = document.getElementById("mediaTrack");
  const webViewport = document.getElementById("webViewport");
  const mediaViewport = document.getElementById("mediaViewport");

  if (!portal || !windowEl || !sky || !header || !gallery ||
      !webTrack || !mediaTrack || !webViewport || !mediaViewport) return;

  const websiteProjects = [
    { title: "Ehtaram Events", category: "Event Management", meta: "Premium event showcase", image: "assets/optimized/projects/project images/website_image_1.webp", originalImage: "assets/projects/project images/website_image_1.jpeg", url: "https://www.ehtaramevents.com/" },
    { title: "PV Electronics", category: "Electronics", meta: "Modern electronics business", image: "assets/optimized/projects/project images/website_image_2.webp", originalImage: "assets/projects/project images/website_image_2.jpeg", url: "https://www.parankamveettilelectronics.com/" },
    { title: "Zaitoon", category: "Restaurant", meta: "Elegant food experience", image: "assets/optimized/projects/project images/website_image_3.webp", originalImage: "assets/projects/project images/website_image_3.jpeg", url: "https://zaitoon-restaurant.vercel.app/" },
    { title: "Popular Cycles", category: "Retail", meta: "Cycle showroom website", image: "assets/optimized/projects/project images/website_image_4.webp", originalImage: "assets/projects/project images/website_image_4.jpeg", url: "https://www.popularcycles.online/" },
    { title: "Talent Career Guidance Academy", category: "Education", meta: "Guidance and academy site", image: "assets/optimized/projects/project images/website_image_5.webp", originalImage: "assets/projects/project images/website_image_5.jpeg", url: "https://talent-six-smoky.vercel.app/" },
    { title: "Koshi & Associates", category: "Legal", meta: "Professional law firm site", image: "assets/optimized/projects/project images/website_image_6.webp", originalImage: "assets/projects/project images/website_image_6.jpeg", url: "https://koshi-associates.vercel.app/" },
    { title: "Classed Education", category: "Education", meta: "Consultancy and admissions", image: "assets/optimized/projects/project images/website_image_7.webp", originalImage: "assets/projects/project images/website_image_7.jpeg", url: "https://classeducationalconsultancy.vercel.app/" },
    { title: "SS Detailing Studio", category: "Automotive", meta: "Car detailing brand", image: "assets/optimized/projects/project images/website_image_8.webp", originalImage: "assets/projects/project images/website_image_8.jpeg", url: "https://ss-detailing-studio-orpin.vercel.app/" }
  ];

  const creativeProjects = [
    { title: "MGM Media Club", category: "Reel", meta: "Short-form motion content", image: "assets/optimized/projects/project images/poster_video_1.webp", originalImage: "assets/projects/project images/poster_video_1.jpeg", url: "https://www.instagram.com/mgm_mediaclub/reel/DRmKaUnCbym/" },
    { title: "Talent Poster One", category: "Poster", meta: "Campaign visual", image: "assets/optimized/projects/project images/poster_video_2.webp", originalImage: "assets/projects/project images/poster_video_2.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYzFgEiRqjJ/" },
    { title: "Company Kkar", category: "Reel", meta: "Branded motion clip", image: "assets/optimized/projects/project images/poster_video_3.webp", originalImage: "assets/projects/project images/poster_video_3.jpeg", url: "https://www.instagram.com/company_kkar/reel/DPp0o5jkU7p/" },
    { title: "Talent Poster Two", category: "Poster", meta: "Editorial layout", image: "assets/optimized/projects/project images/poster_video_4.webp", originalImage: "assets/projects/project images/poster_video_4.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYzQ787R-jJ/" },
    { title: "Talent Poster Three", category: "Poster", meta: "Brand poster design", image: "assets/optimized/projects/project images/poster_video_5.webp", originalImage: "assets/projects/project images/poster_video_5.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYw29B0Cdgb/" },
    { title: "Talent Reel One", category: "Reel", meta: "Promotional edit", image: "assets/optimized/projects/project images/poster_video_6.webp", originalImage: "assets/projects/project images/poster_video_6.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DY06zqqRXKn/" },
    { title: "Talent Poster Four", category: "Poster", meta: "Announcement design", image: "assets/optimized/projects/project images/poster_video_7.webp", originalImage: "assets/projects/project images/poster_video_7.jpeg", url: "https://www.instagram.com/talent.international_academy/p/DYuaZF3JaeM/" },
    { title: "Talent Reel Two", category: "Reel", meta: "Dynamic motion clip", image: "assets/optimized/projects/project images/poster_video_8.webp", originalImage: "assets/projects/project images/poster_video_8.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DYwzEJMJUvJ/" },
    { title: "Talent Reel Three", category: "Reel", meta: "Fast-paced edit", image: "assets/optimized/projects/project images/poster_video_9.webp", originalImage: "assets/projects/project images/poster_video_9.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DY8zO3lRtLM/" },
    { title: "Talent Reel Four", category: "Reel", meta: "Cinematic social reel", image: "assets/optimized/projects/project images/poster_video_10.webp", originalImage: "assets/projects/project images/poster_video_10.jpeg", url: "https://www.instagram.com/talent.international_academy/reel/DY4wpldMJ6L/" }
  ];


  function createProjectCard(project) {
    const card = document.createElement("a");
    card.className = "project-card";
    card.href = project.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.setAttribute("aria-label", project.title + " — " + project.category + ", opens in a new tab");

    const visual = document.createElement("div");
    visual.className = "project-visual";

    const img = document.createElement("img");
    img.src = project.image;
    img.dataset.assetOriginal = project.originalImage || project.image;
    img.alt = project.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.fetchPriority = "low";
    visual.appendChild(img);

    const body = document.createElement("div");
    body.className = "project-body";

    const content = document.createElement("div");
    const tag = document.createElement("p");
    tag.className = "project-tag";
    tag.textContent = project.category;

    const name = document.createElement("h3");
    name.className = "project-name";
    name.textContent = project.title;

    const meta = document.createElement("p");
    meta.className = "project-meta";
    meta.textContent = project.meta || "View project";

    content.append(tag, name, meta);

    const arrow = document.createElement("span");
    arrow.className = "project-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    body.append(content, arrow);
    card.append(visual, body);
    return card;
  }

  function renderProjects() {
    const webFrag = document.createDocumentFragment();
    const mediaFrag = document.createDocumentFragment();

    websiteProjects.forEach((project) => webFrag.appendChild(createProjectCard(project)));
    creativeProjects.forEach((project) => mediaFrag.appendChild(createProjectCard(project)));

    webTrack.replaceChildren(webFrag);
    mediaTrack.replaceChildren(mediaFrag);
    portal.dataset.projectsRendered = "true";
  }

  function showStaticWorks() {
    portal.classList.remove("is-enhanced");
    portal.classList.add("is-static");
    portal.style.removeProperty("height");
    header.style.opacity = "1";
    header.style.visibility = "visible";
    header.style.transform = "none";
    gallery.style.opacity = "1";
    gallery.style.visibility = "visible";
    gallery.style.transform = "none";
    windowEl.style.removeProperty("transform");
  }

  // Always populate both rails before checking GSAP or motion preferences.
  renderProjects();

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktopViewport = window.matchMedia("(min-width: 901px)").matches;
  const canAnimate = Boolean(window.gsap && window.ScrollTrigger && !prefersReducedMotion && desktopViewport);

  if (!canAnimate) {
    showStaticWorks();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  portal.classList.add("is-enhanced");

  let webDistance = 0;
  let mediaDistance = 0;
  let scrollLength = 0;
  let resizeTimer = null;

  function measureWorks() {
    webDistance = Math.max(0, webTrack.scrollWidth - webViewport.clientWidth);
    mediaDistance = Math.max(0, mediaTrack.scrollWidth - mediaViewport.clientWidth);
    const rowSpan = Math.max(webDistance, mediaDistance);

    // The section includes one viewport for the sticky stage plus its scrub range.
    // A longer range gives both project rails time to be seen instead of racing past.
    scrollLength = Math.max(window.innerHeight * 2.4, rowSpan * 1.65);
    portal.style.height = Math.ceil(window.innerHeight + scrollLength) + "px";
  }

  measureWorks();

  gsap.set(header, { autoAlpha: 0, y: 18 });
  gsap.set(gallery, { autoAlpha: 0, y: 26 });

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: portal,
      start: "top top",
      end: function () { return "+=" + scrollLength; },
      scrub: 0.5,
      invalidateOnRefresh: true,
      anticipatePin: 1
    }
  });

  timeline.fromTo(
    windowEl,
    { scale: 0.72, borderRadius: "999px", borderWidth: "14px", y: 0 },
    { scale: 1, width: "100vw", height: "100vh", borderRadius: "0px", borderWidth: "0px", y: 0, ease: "none", duration: 0.4 },
    0
  );

  timeline.fromTo(
    sky,
    { scale: 1, filter: "saturate(1.02) contrast(1.02) brightness(.98)" },
    { scale: 1.04, filter: "saturate(1.03) contrast(1.03) brightness(.94)", ease: "none", duration: 0.42 },
    0
  );

  timeline.to(header, { autoAlpha: 1, y: 0, ease: "none", duration: 0.2 }, 0.32);
  timeline.to(sky, { filter: "saturate(1.02) contrast(1.02) brightness(.90)", ease: "none", duration: 0.2 }, 0.46);
  timeline.to(header, { autoAlpha: 0, y: -24, ease: "none", duration: 0.24 }, 0.64);
  timeline.to(gallery, { autoAlpha: 1, y: 0, ease: "none", duration: 0.24 }, 0.74);
  timeline.to(sky, { filter: "saturate(1.01) contrast(1.01) brightness(.86)", ease: "none", duration: 0.3 }, 0.78);

  timeline.fromTo(webTrack, { x: 0 }, { x: function () { return -webDistance; }, ease: "none", duration: 1.1 }, 0.88);
  timeline.fromTo(mediaTrack, { x: function () { return -mediaDistance; } }, { x: 0, ease: "none", duration: 1.1 }, 0.88);

  function refreshWorks() {
    measureWorks();
    ScrollTrigger.refresh();
  }

  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refreshWorks, 180);
  }, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshWorks).catch(function () {});
  }

  window.addEventListener("load", function () {
    window.requestAnimationFrame(refreshWorks);
  }, { once: true });
})();
