/* ================================================================
   THEME FLOW — one controller for both background transitions
   cream -> charcoal (before Web Experiences)
   charcoal -> white (after Creative Works, before the closing section)

   A fixed surface (#themeSurface) holds a cream base plus a charcoal layer
   and a white layer. Scroll progress sets the opacity of those layers, so
   the whole viewport changes colour (compositor-only, no parent transforms,
   nothing that could disturb the pinned showcases in works.js).

   Three ScrollTriggers (observers only: no pin, no animation of their own)
   report progress; a single render() owns the surface. matchMedia tears
   everything down cleanly if motion is switched off, so nothing duplicates.
   ================================================================ */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (document.documentElement.classList.contains("motion-static")) return;

  const surface = document.getElementById("themeSurface");
  const gapIn = document.getElementById("themeGapIn");
  const gapOut = document.getElementById("themeGapOut");
  const blueprint = document.getElementById("technologyBlueprint");
  if (!surface || !gapIn || !gapOut || !blueprint) return;

  gsap.registerPlugin(ScrollTrigger);

  const dark = surface.querySelector(".theme-surface-dark");
  const light = surface.querySelector(".theme-surface-light");
  const ease = gsap.parseEase("power2.inOut");
  const root = document.documentElement;

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", function () {
    // Raw scroll progress (0-1) as reported by the triggers, and the
    // lightly smoothed values that actually drive the surface.
    const state = { fade: 0, toDark: 0, toLight: 0 };

    function render() {
      surface.style.opacity = state.fade.toFixed(4);
      dark.style.opacity = ease(state.toDark).toFixed(4);
      light.style.opacity = ease(state.toLight).toFixed(4);
    }

    const smooth = { duration: 0.45, ease: "power3.out", onUpdate: render };
    const follow = {
      fade: gsap.quickTo(state, "fade", smooth),
      toDark: gsap.quickTo(state, "toDark", smooth),
      toLight: gsap.quickTo(state, "toLight", smooth)
    };

    function watch(key, vars) {
      return ScrollTrigger.create(Object.assign({
        invalidateOnRefresh: true,
        onUpdate: function (self) { follow[key](self.progress); },
        // After layout changes, snap to the true position rather than easing there.
        onRefresh: function (self) {
          gsap.killTweensOf(state, key);
          state[key] = self.progress;
          render();
        }
      }, vars));
    }

    root.classList.add("theme-flow");

    // The surface joins the page as the blueprint section arrives. It starts
    // out cream, matching the editorial background of the preceding story section.
    const fadeTrigger = watch("fade", { trigger: blueprint, start: "top bottom", end: "top 35%" });
    // Cream -> charcoal. Held until the blueprint has left the screen, and
    // finished before Web Experiences begins its own entrance (its top at 85%).
    const darkTrigger = watch("toDark", { trigger: gapIn, start: "top 10%", end: "bottom 92%" });
    // Charcoal -> white. Held until Creative Works has finished leaving,
    // and finished before the closing section reveals itself (top 72%).
    const lightTrigger = watch("toLight", { trigger: gapOut, start: "top 8%", end: "bottom 80%" });
    const triggers = [fadeTrigger, darkTrigger, lightTrigger];

    // The gaps are new height above the pins; measure everything once more.
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    state.fade = fadeTrigger.progress;
    state.toDark = darkTrigger.progress;
    state.toLight = lightTrigger.progress;
    render();

    return function () {
      triggers.forEach(function (t) { t.kill(); });
      gsap.killTweensOf(state);
      root.classList.remove("theme-flow");
      surface.style.removeProperty("opacity");
      dark.style.removeProperty("opacity");
      light.style.removeProperty("opacity");
    };
  });
})();
