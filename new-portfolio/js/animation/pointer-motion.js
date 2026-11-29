export function bindPointerMotion(experience) {
  const canvas = document.getElementById("triadCanvas");
  if (!canvas || !experience) return () => {};
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!finePointer.matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let frame = 0;

  function move(event) {
    const rect = canvas.getBoundingClientRect();
    targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    if (!frame) frame = requestAnimationFrame(update);
  }
  function update() {
    frame = 0;
    pointerX += (targetX - pointerX) * 0.14;
    pointerY += (targetY - pointerY) * 0.14;
    experience.setPointer?.(pointerX, pointerY);
    if (Math.abs(targetX - pointerX) > 0.003 || Math.abs(targetY - pointerY) > 0.003) {
      frame = requestAnimationFrame(update);
    }
  }
  function reset() {
    targetX = 0;
    targetY = 0;
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("blur", reset);
  return () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("blur", reset);
    if (frame) cancelAnimationFrame(frame);
  };
}
