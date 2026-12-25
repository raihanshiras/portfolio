# Raihan Shiras — Portfolio

A static, editorial-style portfolio built with semantic HTML, CSS, vanilla JavaScript, and GSAP/ScrollTrigger for desktop scroll choreography.

## Project structure

- `index.html` — page content and section structure
- `css/styles.css` — global visual system, layout, responsive rules, and motion fallbacks
- `css/blueprint.css` — isolated Digital Blueprint section styles
- `js/core.js` — loader, hero, horizontal skills track, navigation, and lazy video loading
- `js/story.js` — editorial story animations
- `js/works.js` — project data, card rendering, and the Works scroll experience
- `js/scroll-effects.js` — contact/footer scroll reveal
- `js/theme-flow.js` — shared cream, charcoal, and white background transitions
- `js/optimized-assets.js` — optional WebP manifest loader
- `scripts/` — repository checks and optional media optimization

## Run locally

This is a static site; no frontend framework or build server is required. Open `index.html` with a local static server, for example:

```bash
npx serve .
```

## Checks

Requires Node.js 18 or newer.

```bash
npm run check
```

The check verifies unique IDs, in-page navigation targets, the Digital Blueprint placement and stylesheet, required Works elements, local media references, and JavaScript syntax.

## Optional image/video optimization

The source repository keeps original assets as fallbacks. To generate smaller WebP variants:

```bash
npm install
npm run optimize:images
```

The optimizer writes WebP variants under `assets/optimized/` and updates `assets/optimized/manifest.json`. The site automatically uses a generated variant when it is present and falls back to the original asset if it is missing or fails to load. If FFmpeg is installed, the script also creates a smaller, silent MP4 version of the decorative background video.

After optimization, commit the new `assets/optimized/` directory so the deployed site can use those variants.

## Animation and fallback behavior

- Desktop uses GSAP/ScrollTrigger for the hero/story choreography and the zooming Works sequence.
- The Works project cards are rendered independently of GSAP, so a CDN failure or reduced-motion preference does not leave an empty gallery.
- The Works stage uses CSS `position: sticky` and a scrubbed timeline; it does not force ScrollTrigger's pin implementation.
- Compact screens use a touch-scrollable project gallery and normal document scrolling instead of a desktop-only gate.
- The decorative video is requested only when it approaches the viewport and is not autoplayed when reduced motion is requested.
- The Digital Blueprint combines a semantic, responsive SVG/CSS schematic, an interactive component catalogue, and a restrained Three.js depth layer. SVG remains responsible for routes, labels, modules, and hit targets; Three.js adds translucent dimensional frames, connector geometry, and eased pointer-driven camera parallax. The 3D renderer is imported only when the section approaches the viewport, pauses when offscreen or the tab is hidden, caps pixel ratio, and falls back to the SVG/CSS blueprint if WebGL or the CDN is unavailable. Reduced-motion preferences disable camera movement.

## Notes

The project is intentionally dependency-light at runtime. GSAP and ScrollTrigger are loaded from the pinned CDN version referenced in `index.html`; all other application code is plain JavaScript.
