import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const htmlPath = join(root, "index.html");
if (!existsSync(htmlPath)) throw new Error("Run this check from the portfolio root.");

const html = readFileSync(htmlPath, "utf8");
const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) throw new Error("Duplicate HTML IDs: " + [...new Set(duplicates)].join(", "));

const idSet = new Set(ids);
const stackCards = [...html.matchAll(/<article class="rig-card"/g)];
if (stackCards.length !== 12) throw new Error("Expected exactly 12 cards in the technology helix.");
const stackPagers = [...html.matchAll(/data-rig-go="/g)];
if (stackPagers.length !== 12) throw new Error("Every technology card must have a matching navigation marker.");
if (!html.includes('data-rig-helix') || !html.includes('id="stackStage"')) throw new Error("The scroll-driven technology helix hooks are missing.");

const missingAnchors = [...html.matchAll(/href=["']#([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((id) => !idSet.has(id));
if (missingAnchors.length) throw new Error("Broken in-page links: " + [...new Set(missingAnchors)].join(", "));

const requiredIds = [
  "hero", "editorialStory", "stack", "projects", "worksHeader",
  "worksGallery", "webViewport", "webTrack", "mediaViewport",
  "mediaTrack", "webCount", "creativeWorks", "creativeHeader",
  "creativeGallery", "creativeCount", "contact", "stackRig", "stackStage"
];
const missingIds = requiredIds.filter((id) => !idSet.has(id));
if (missingIds.length) throw new Error("Required elements missing: " + missingIds.join(", "));

const localRefs = [
  ...html.matchAll(/(?:src|href|data-src)=["']((?:css|js|assets)\/[^"']+)["']/g)
].map((match) => match[1]);

const jsDir = join(root, "js");
const scriptFiles = [
  "core.js", "story.js", "works.js", "scroll-effects.js",
  "stack.js", "theme-flow.js", "optimized-assets.js"
];
const moduleFiles = ["scripts/check-portfolio.mjs", "scripts/optimize-images.mjs"];
for (const file of scriptFiles) {
  const full = join(jsDir, file);
  if (!existsSync(full)) throw new Error("Missing script: js/" + file);
  const result = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
  if (result.status !== 0) throw new Error("JavaScript syntax error in " + file + ":\n" + result.stderr);
}

const stackSource = readFileSync(join(jsDir, "stack.js"), "utf8");
if (!stackSource.includes('const progress = clamp((window.scrollY - scrollStart) / scrollRange, 0, 1);')) {\n  throw new Error("The technology helix scroll progress must increase as the page scrolls down.");\n}\nif (!stackSource.includes('window.addEventListener("scroll", updateFromScroll') ||
    !stackSource.includes('prefers-reduced-motion: reduce') ||
    !stackSource.includes('window.scrollTo({ top: y, behavior: reducedMotion.matches ? "auto" : "smooth" })') ||
    stackSource.includes('!window.gsap') || stackSource.includes('reducedMq.matches ||')) {
  throw new Error("The technology helix must use native scroll and remain initialized under reduced motion and without GSAP.");
}
if (!stackSource.includes('card.classList.toggle("is-flipped", selected && flipped)')) {
  throw new Error("The active technology card must reflect its flip state in the UI.");
}
const coreSource = readFileSync(join(jsDir, "core.js"), "utf8");
const navStart = coreSource.indexOf("SCRIPT 1b — FLOATING NAV");
const navSource = navStart >= 0 ? coreSource.slice(navStart) : "";
if (!navSource.includes("const reducedMotion = window.matchMedia") ||
    !navSource.includes("behavior: reducedMotion ? 'auto' : 'smooth'")) {
  throw new Error("Floating navigation must respect the reduced-motion preference in its own scope.");
}

const cssFile = join(root, "css", "styles.css");
if (!existsSync(cssFile)) throw new Error("Missing css/styles.css");
const cssSource = readFileSync(cssFile, "utf8");
if (!cssSource.includes(".rig.is-ready .rig-stage{position:sticky") ||
    cssSource.includes(".rig:not(.is-ready) .rig-camera,.rig:not(.is-ready) .rig-cylinder{position:static")) {
  throw new Error("The technology helix must retain a 3D sticky layout, including its no-JavaScript fallback.");
}
const referencedAssets = new Set(localRefs.filter((ref) => ref.startsWith("assets/")));
for (const match of cssSource.matchAll(/url\(\s*["']?(assets\/[^"')]+)["']?\s*\)/g)) {
  referencedAssets.add(match[1]);
}
for (const file of moduleFiles) {
  const full = join(root, file);
  if (!existsSync(full)) throw new Error("Missing module: " + file);
  const result = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
  if (result.status !== 0) throw new Error("JavaScript module syntax error in " + file + ":\\n" + result.stderr);
}
const manifestPath = join(root, "assets", "optimized", "manifest.json");
if (!existsSync(manifestPath)) throw new Error("Missing optimized asset manifest.");
JSON.parse(readFileSync(manifestPath, "utf8"));
for (const file of scriptFiles) {
  const source = readFileSync(join(jsDir, file), "utf8");
  for (const match of source.matchAll(/(?:image:\s*|data-src\s*=\s*["'])(assets\/[^"']+?)(?=["'])/g)) {
    referencedAssets.add(match[1]);
  }
}
const worksSource = readFileSync(join(jsDir, "works.js"), "utf8");
for (const match of worksSource.matchAll(/(?:image|originalImage):\s*"(assets\/[^"]+)"/g)) {
  referencedAssets.add(match[1]);
}
for (const asset of referencedAssets) {
  const full = resolve(root, asset);
  if (!existsSync(full)) throw new Error("Missing asset: " + asset);
}

if (html.includes('id="mobileDesktopGate"')) throw new Error("The desktop-only mobile gate is still present.");
if (html.includes('class="defines-section"') || html.includes('id="definesVideo"')) throw new Error("The removed What Defines Me section is still present.");
if (html.includes('From Thought') || html.includes('class="works-intro"') || html.includes('id="worksWindow"') || html.includes('id="worksSky"')) throw new Error("The removed Thought to Design / image-window showcase is still present.");
if (html.includes('class="story-metrics"') || html.includes('data-count=')) throw new Error("Placeholder story counters must not return.");
if ((html.match(/class="story-disclosure"/g) || []).length !== 3) throw new Error("All three optional story disclosures must be present.");
if (html.includes("<style>")) throw new Error("Inline CSS remains; expected css/styles.css.");
if (/<script>\s*[\s\S]*?<\/script>/i.test(html)) throw new Error("Inline JavaScript remains; expected external JS modules.");

const showcases = [...html.matchAll(/<section class="showcase [\s\S]*?<\/section>/g)].map((match) => match[0]);
if (showcases.length !== 2 || showcases.some((block) => (block.match(/<section/g) || []).length !== 1)) {
  throw new Error("Expected two independent, non-nested showcase sections.");
}
if (!showcases[0].includes('id="projects"') || !showcases[0].includes('id="webTrack"') ||
    !showcases[1].includes('id="creativeWorks"') || !showcases[1].includes('id="mediaTrack"')) {
  throw new Error("Each showcase must own its ID and gallery track.");
}

console.log("Portfolio checks passed.");
console.log("Validated " + ids.length + " unique IDs, " + referencedAssets.size + " referenced assets, and " + scriptFiles.length + " JavaScript files.");
