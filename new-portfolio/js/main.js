const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hero = document.querySelector(".hero");
const art = document.querySelector(".hero-art");
const canvas = document.querySelector(".particle-field");

// Accessible project filtering. All 18 cards are present in the HTML first,
// so the portfolio remains useful when JavaScript is unavailable.
const projectCards = Array.from(document.querySelectorAll(".project-card"));
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const projectCount = document.getElementById("projectCount");

function setProjectFilter(filter) {
  let visible = 0;
  projectCards.forEach((card) => {
    const matches = filter === "all" || card.dataset.category === filter;
    card.hidden = !matches;
    if (matches) visible += 1;
  });
  filterButtons.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
  if (projectCount) {
    const noun = visible === 1 ? "project" : "projects";
    projectCount.textContent = "Showing " + visible + " " + noun;
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setProjectFilter(button.dataset.filter || "all"));
});
if (projectCards.length) setProjectFilter("all");

// Canvas ambience: capped particle count and pixel ratio to keep the hero light.
if (canvas && hero && !reduceMotion) {
  const context = canvas.getContext("2d", { alpha: true });
  if (context) {
    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let isRunning = false;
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
      if (document.hidden || isRunning) return;
      isRunning = true;
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        particle.y -= particle.speed;
        if (particle.y < -3) {
          particle.y = height + 3;
          particle.x = Math.random() * width;
        }
        const dx = particle.x - pointer.x;
        const dy = particle.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const push = distance < 115 ? (115 - distance) / 115 : 0;
        const x = particle.x + (distance ? dx / distance : 0) * push * 13;
        const y = particle.y + (distance ? dy / distance : 0) * push * 13;
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(211, 244, 163, " + particle.alpha + ")";
        context.fill();
      });
      frame = requestAnimationFrame(() => {
        isRunning = false;
        draw();
      });
    }

    hero.addEventListener("pointermove", (event) => {
      const bounds = hero.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      pointer.x = -1000;
      pointer.y = -1000;
    }, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    resize();
    draw();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        isRunning = false;
      } else {
        draw();
      }
    });
  }
}

if (hero && art && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let pointerFrame = 0;
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    cancelAnimationFrame(pointerFrame);
    pointerFrame = requestAnimationFrame(() => {
      art.style.transform = "translate3d(" + (x * -10) + "px, " + (y * -10) + "px, 0) rotateY(" + (x * 3) + "deg) rotateX(" + (y * -3) + "deg)";
    });
  }, { passive: true });
  hero.addEventListener("pointerleave", () => {
    art.style.transform = "translate3d(0,0,0) rotateY(0) rotateX(0)";
  }, { passive: true });
}

// Story chapters use native details/summary, so expanded content is accessible
// and remains readable even if this script does not run.
const storyDetails = Array.from(document.querySelectorAll(".story-chapter"));
storyDetails.forEach((details) => {
  details.addEventListener("toggle", () => {
    if (!details.open || reduceMotion) return;
    const body = details.querySelector(".chapter-body");
    if (!body) return;
    body.classList.remove("chapter-enter");
    requestAnimationFrame(() => body.classList.add("chapter-enter"));
  });
});

const revealTargets = document.querySelectorAll(
  ".section-rail, .statement-content, .story-heading, .story-chapter, .stack-heading, .stack-card, .work-heading, .work-card, .contact-content"
);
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
