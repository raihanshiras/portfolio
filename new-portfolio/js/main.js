const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hero = document.querySelector(".hero");
const art = document.querySelector(".hero-art");
const canvas = document.querySelector(".particle-field");

if (canvas && hero && !reduceMotion) {
  const context = canvas.getContext("2d", { alpha: true });
  let width = 0;
  let height = 0;
  let particles = [];
  let frame = 0;
  const pointer = { x: -1000, y: -1000 };

  function resize() {
    const bounds = hero.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(95, Math.floor((width * height) / 11500));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.25 + .25,
      speed: Math.random() * .18 + .035,
      alpha: Math.random() * .42 + .12
    }));
  }

  function draw() {
    context.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.y -= p.speed;
      if (p.y < -3) { p.y = height + 3; p.x = Math.random() * width; }
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      const push = distance < 115 ? (115 - distance) / 115 : 0;
      const x = p.x + (distance ? dx / distance : 0) * push * 13;
      const y = p.y + (distance ? dy / distance : 0) * push * 13;
      context.beginPath();
      context.arc(x, y, p.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(211, 244, 163, ${p.alpha})`;
      context.fill();
    }
    frame = requestAnimationFrame(draw);
  }

  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { pointer.x = -1000; pointer.y = -1000; }, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  resize();
  draw();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else draw();
  });
}

if (hero && art && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let pointerFrame = 0;
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      art.style.transform = `translate3d(${x * -10}px, ${y * -10}px, 0) rotateY(${x * 3}deg) rotateX(${y * -3}deg)`;
    });
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    art.style.transform = "translate3d(0,0,0) rotateY(0) rotateX(0)";
  }, { passive: true });
}

const revealTargets = document.querySelectorAll(".section-rail, .statement-content, .story-heading, .discipline-card, .work-heading, .work-card, .contact-content");
if ("IntersectionObserver" in window && !reduceMotion) {
  document.documentElement.classList.add("has-reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: "0px 0px -5% 0px" });
  revealTargets.forEach((element) => observer.observe(element));
}

const depthCards = document.querySelectorAll("[data-depth]");
if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  depthCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 1.5}deg) rotateX(${y * -1.5}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "perspective(900px) rotateY(0) rotateX(0)";
    });
  });
}
