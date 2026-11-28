/* STORY — progressive disclosure with optional, restrained entrance motion. */
(function () {
  const disclosures = document.querySelectorAll(".story-disclosure");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  disclosures.forEach((disclosure) => {
    disclosure.addEventListener("toggle", () => {
      if (!disclosure.open || prefersReducedMotion || !window.gsap) return;

      const targets = disclosure.querySelectorAll(
        ".chapter-sticky > *, .chapter-body > *"
      );
      if (!targets.length) return;

      gsap.fromTo(
        targets,
        { autoAlpha: 0, y: 15 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.58,
          stagger: 0.035,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "opacity,visibility,transform"
        }
      );
    });
  });

  const ending = document.querySelector(".story-ending");
  if (ending && window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.fromTo(
      ending.querySelectorAll("h2, p"),
      { autoAlpha: 0, y: 22 },
      {
        autoAlpha: 1,
        y: 0,
        stagger: 0.1,
        duration: 0.72,
        ease: "power3.out",
        scrollTrigger: { trigger: ending, start: "top 84%" }
      }
    );
  }
})();
