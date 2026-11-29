# Portfolio 2.0

This folder is the isolated development workspace for the next version of Raihan's portfolio.

## Safety boundary
- The existing portfolio at the repository root remains the production site.
- Portfolio 2.0 is developed and tested independently in this folder.
- Shared media is referenced from the parent `../assets/` directory; do not duplicate the existing asset library.
- Do not replace the root site or change the Vercel production root until Portfolio 2.0 passes the agreed QA checklist.

## Local preview
From the repository root, run any static server and open `/new-portfolio/`. The page uses relative paths so it can also be served from the deployed `/new-portfolio/` route.

## Design direction
Dark cinematic visual system with immersive but purposeful motion:
1. Cinematic scrollytelling
2. Hybrid interactive 3D
3. Kinetic typography
4. Liquid-glass surfaces
5. Image depth and parallax

Keep the existing portfolio's real copy, project data, and assets as the source of truth. Prefer progressive enhancement, responsive fallbacks, and reduced-motion support.
