const hero = document.querySelector(".hero");
const orb = document.querySelector(".hero-orb");

if (hero && orb && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let frame = 0;
  hero.addEventListener("pointermove", (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      orb.style.transform = `translate3d(${x * 16}px, ${y * 16}px, 0)`;
    });
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    orb.style.transform = "translate3d(0, 0, 0)";
  }, { passive: true });
}
