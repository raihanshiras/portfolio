import { gsap } from "gsap";

export function playTriadIntro(experience) {
  if (!experience?.introRig) return null;
  const rig = experience.introRig;
  const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

  timeline.to(rig.scale, {
    x: 1,
    y: 1,
    z: 1,
    duration: 1.65,
    ease: "power3.out"
  }, 0);
  timeline.to(rig.position, {
    y: 0,
    duration: 1.5,
    ease: "power2.out"
  }, 0);
  timeline.to(rig.rotation, {
    x: 0,
    y: 0,
    z: 0,
    duration: 1.8,
    ease: "power3.out"
  }, 0);
  return timeline;
}
