/* ================================================================
   SCRIPT 4 — FINAL CHAPTER REVEAL
   ================================================================ */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger);

  const contact = document.querySelector(".contact-section");
  const footer = document.querySelector(".site-footer");
  if (!contact) return;

  const eyebrow = contact.querySelector(".contact-eyebrow");
  const line = contact.querySelector(".contact-topline");
  const title = contact.querySelector(".contact-title");
  const copy = contact.querySelector(".contact-copy");
  const linkRow = contact.querySelector(".contact-link-row");
  const cta = contact.querySelector(".contact-cta");
  const footerInner = contact.querySelector(".contact-footer");

  const tl = gsap.timeline({
    scrollTrigger: { trigger: contact, start: "top 72%" }
  });

  tl.to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0)
    .to(line, { scaleX: 1, duration: 0.5, ease: "power3.out" }, 0.05)
    .to(title, { autoAlpha: 1, y: 0, duration: 0.75, ease: "power3.out" }, 0.1)
    .to(copy, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.22)
    .to(linkRow, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.34)
    .to(cta, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.46)
    .to(footerInner, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power3.out" }, 0.62);

  if (footer) {
    gsap.fromTo(
      footer,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: contact, start: "top 55%" }
      }
    );
  }
})();
