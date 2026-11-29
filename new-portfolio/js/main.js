const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hero = document.querySelector(".hero");
const canvas = document.querySelector(".particle-field");

// Keep the project catalogue available in the source HTML first. Filtering is
// an enhancement, not a prerequisite for reading the portfolio.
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

// Lightweight atmosphere only runs while the document is visible.
if (canvas && hero && !reduceMotion) {
  const context = canvas.getContext("2d", { alpha: true });
  if (context) {
    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;
    let running = false;
    const pointer = { x: -1000, y: -1000 };

    function resizeParticles() {
      const bounds = hero.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 1.35);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(85, Math.floor((width * height) / 13000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.15 + 0.25,
        speed: Math.random() * 0.16 + 0.035,
        alpha: Math.random() * 0.34 + 0.1
      }));
    }

    function drawParticles() {
      if (document.hidden || running) return;
      running = true;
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
        const push = distance < 110 ? (110 - distance) / 110 : 0;
        const x = particle.x + (distance ? dx / distance : 0) * push * 11;
        const y = particle.y + (distance ? dy / distance : 0) * push * 11;
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(211, 244, 163, " + particle.alpha + ")";
        context.fill();
      });
      frame = requestAnimationFrame(() => {
        running = false;
        drawParticles();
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
    window.addEventListener("resize", resizeParticles, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        running = false;
      } else {
        drawParticles();
      }
    });
    resizeParticles();
    drawParticles();
  }
}

// Native details/summary keeps all chapter copy accessible without JavaScript.
document.querySelectorAll(".story-chapter").forEach((details) => {
  details.addEventListener("toggle", () => {
    if (!details.open || reduceMotion) return;
    const body = details.querySelector(".chapter-body");
    if (!body) return;
    body.classList.remove("chapter-enter");
    requestAnimationFrame(() => body.classList.add("chapter-enter"));
  });
});

// Reveal meaningful page content without hiding it when observers are absent.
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
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  revealTargets.forEach((element) => observer.observe(element));
}

async function bootTriad() {
  if (reduceMotion) return;
  try {
    const { createExperience } = await import("./scene/scene.js");
    const experience = await createExperience();
    document.documentElement.classList.add("scene-is-live");

    try {
      const [{ bindScrollStory }, { bindPointerMotion }, { playTriadIntro }] = await Promise.all([
        import("./animation/scroll-story.js"),
        import("./animation/pointer-motion.js"),
        import("./animation/intro.js")
      ]);
      playTriadIntro(experience);
      bindScrollStory(experience);
      bindPointerMotion(experience);
    } catch (motionError) {
      console.error("Triad motion modules could not be started.", motionError);
    }
  } catch (error) {
    // CSS/SVG fallbacks remain visible if WebGL or a remote module is unavailable.
    console.warn("The 3D experience is using its static fallback.", error);
  }
}

// Render the page first. The Three.js payload is fetched at idle, after the
// static hero and readable content are already on screen.
function scheduleTriad() {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => { void bootTriad(); }, { timeout: 1800 });
  } else {
    window.setTimeout(() => { void bootTriad(); }, 420);
  }
}
if (document.readyState === "complete") scheduleTriad();
else window.addEventListener("load", scheduleTriad, { once: true });
