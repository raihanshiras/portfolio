/* ================================================================
   SCRIPT 2 — EDITORIAL STORY (GSAP ScrollTrigger)
   ================================================================ */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.registerPlugin(ScrollTrigger);

  const chapters = document.querySelectorAll(".story-chapter");

  chapters.forEach((chapter) => {
    const rule = chapter.querySelector(".chapter-rule");
    const bgWord = chapter.querySelector(".story-bg-word");
    const label = chapter.querySelector(".chapter-label");
    const title = chapter.querySelector(".chapter-title");
    const kicker = chapter.querySelector(".chapter-kicker");
    const paragraphs = chapter.querySelectorAll(".chapter-paragraph");
    const capabilities = chapter.querySelectorAll(".capability");
    const quote = chapter.querySelector(".story-quote");
    const metrics = chapter.querySelectorAll(".metric");
    const metricValues = chapter.querySelectorAll(".metric .value");

    gsap.set([label, title, kicker, rule, paragraphs, capabilities, quote, metrics], { autoAlpha: 0, y: -14 });
    gsap.set(bgWord, { autoAlpha: 0, scale: 1.15, y: -40 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: chapter,
        start: "top 98%",
        end: "bottom 35%",
        scrub: 0.6
      }
    });

    tl.to(bgWord, { autoAlpha: 0.12, y: 0, scale: 1, ease: "power2.out", duration: 1 }, 0);
    tl.to(label, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" }, 0.08);
    tl.to(title, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.12);
    tl.to(rule, { autoAlpha: 1, scaleX: 1, y: 0, duration: 0.35, ease: "power3.out" }, 0.18);
    tl.to(kicker, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" }, 0.22);
    tl.to(paragraphs, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.5, ease: "power3.out" }, 0.28);
    tl.to(capabilities, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.35, ease: "power3.out" }, 0.45);
    tl.to(quote, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.56);
    tl.to(metrics, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.35, ease: "power3.out" }, 0.67);

    metricValues.forEach((el) => {
      const endValue = parseInt(el.dataset.count || "0", 10);
      const obj = { val: 0 };
      ScrollTrigger.create({
        trigger: chapter,
        start: "top 65%",
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            val: endValue,
            duration: 1.3,
            ease: "power2.out",
            onUpdate: () => { el.textContent = Math.round(obj.val); }
          });
        }
      });
    });
  });

  const ending = document.querySelector(".story-ending");
  if (ending) {
    gsap.fromTo(
      ending.querySelectorAll("h2, p"),
      { autoAlpha: 0, y: 30 },
      {
        autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.7, ease: "power3.out",
        scrollTrigger: { trigger: ending, start: "top 80%" }
      }
    );
  }

  // Tech stack + Now section reveal (same lightweight pattern as
  // the rest of the editorial content).
  const stackItems = document.querySelectorAll(".stack-item");
  if (stackItems.length) {
    gsap.set(stackItems, { autoAlpha: 0, y: 18 });
    gsap.to(stackItems, {
      autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.5, ease: "power3.out",
      scrollTrigger: { trigger: ".stack-section", start: "top 82%" }
    });
  }
  const nowCard = document.querySelector(".now-card");
  if (nowCard) {
    gsap.fromTo(nowCard, { autoAlpha: 0, y: 24 }, {
      autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out",
      scrollTrigger: { trigger: nowCard, start: "top 85%" }
    });
  }
})();

