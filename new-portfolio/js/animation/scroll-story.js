import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function bindScrollStory(experience) {
  const sequence = document.querySelector(".cinematic-sequence");
  if (!sequence || !experience) return null;

  const progress = { value: 0 };
  const beats = Array.from(sequence.querySelectorAll(".sequence-beat"));
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      beats.forEach((beat) => beat.classList.toggle("is-current", beat === entry.target));
    });
  }, { rootMargin: "-36% 0px -36% 0px", threshold: 0 });
  beats.forEach((beat) => activeObserver.observe(beat));
  if (beats[0]) beats[0].classList.add("is-current");
  const timeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: sequence,
      start: "top top",
      end: "bottom bottom",
      scrub: 1.15,
      invalidateOnRefresh: true
    },
    onUpdate: () => experience.setStoryProgress(progress.value)
  });

  timeline.to(progress, { value: 1, duration: 1 }, 0);

  beats.forEach((beat, index) => {
    const label = beat.querySelector(".beat-index");
    if (label) label.textContent = "0" + (index + 1) + " / 05";
  });

  const refresh = () => ScrollTrigger.refresh();
  requestAnimationFrame(refresh);
  window.addEventListener("resize", refresh, { passive: true });
  return {
    timeline,
    destroy() {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      activeObserver.disconnect();
      window.removeEventListener("resize", refresh);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    }
  };
}
