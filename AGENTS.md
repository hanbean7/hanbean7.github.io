# Portfolio design and development guidelines

## Direction
Maintain the existing editorial / industrial engineering identity: white, black, crimson, restrained steel-blue secondary text, condensed display typography, bilingual labels, asymmetric project layouts and authentic engineering imagery. Keep the engineering work central. Do not add effects or sections merely because they are possible.

## Reference library
Design research: https://godly.design/websites/ ; https://www.awwwards.com/websites/ ; https://curated.design/ ; https://www.siteinspire.com/ ; https://recent.design/websites (general gallery also useful).
Implementation references: React Bits, Watermelon UI, Coconut UI, Apache ECharts, Anime.js. Verify official documentation, licensing and compatibility before adopting code. Prefer existing vanilla HTML/CSS/JS over unnecessary frameworks.
Quality references: Vercel Web Interface Guidelines (https://github.com/vercel-labs/web-interface-guidelines), Emil Kowalski (https://github.com/emilkowalski/skills), Impeccable (https://impeccable.style/), Taste (https://github.com/Leonxlnx/taste-skill). Consult actual instructions when relevant; adapt to this project's identity rather than applying rules blindly.

## Implementation
- Preserve existing functionality, project facts, links, responsive layouts and accessibility.
- Centralize shared tokens and styles; use the same navigation, gutters and typography across pages. Keep project-specific layouts where justified.
- Prioritize readable text, clear hierarchy, authentic photographs and accurate technical diagrams. Never invent measurements or project achievements.
- Motion must communicate state or improve feedback. Respect reduced motion; avoid scroll hijacking, content hiding, unnecessary dependencies and decorative loading screens.
- Keep native scrolling, keyboard access, visible focus, adequate touch targets and meaningful image alternatives.
- Remove obsolete code only after checking its usage.

## Review and release
Before visual changes, inspect the current source and render a baseline with Playwright when possible. Use a real Jekyll build where available; disclose approximations. Compare desktop (1440px), tablet (768px), and mobile (390px and 320px) screenshots before and after. Check overflow, clipping, navigation, carousel pointer/keyboard behavior, console errors, links, image loading, layout stability and reduced motion. Check accessibility and performance against Vercel guidance. Chromium mobile emulation is not native iPhone Safari; test Safari separately when possible.
Do not claim browser or deployment verification without actual evidence. If tooling or network access prevents a test, report the blocker and defer unverified cosmetic changes rather than guessing.
Commit focused changes to GitHub after review; report what changed, what was tested and remaining limitations.
