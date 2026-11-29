import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function bindScrollStory(experience) {
  const sequence = document.querySelector(".cinematic-sequence");
  if (!sequence || !experience) return null;

  const progress = { value: 0 };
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

  const beats = Array.from(sequence.querySelectorAll(".sequence-beat"));
  beats.forEach((beat, index) => {
    const label = beat.querySelector(".beat-index");
    if (label) label.textContent = "0" + (index + 1) + " / 05";
  });

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh, { once: true });
  return {
    timeline,
    destroy() {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      window.removeEventListener("load", refresh);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    }
  };
}
