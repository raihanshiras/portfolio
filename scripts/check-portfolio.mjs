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
const missingAnchors = [...html.matchAll(/href=["']#([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((id) => !idSet.has(id));
if (missingAnchors.length) throw new Error("Broken in-page links: " + [...new Set(missingAnchors)].join(", "));

const requiredIds = [
  "hero", "editorialStory", "technologyBlueprint", "blueprintBoard", "blueprintDetailPanel", "blueprintDetailClose", "themeGapIn",
  "projects", "worksHeader", "worksGallery", "webViewport", "webTrack",
  "mediaViewport", "mediaTrack", "webCount", "creativeWorks",
  "creativeHeader", "creativeGallery", "creativeCount", "contact"
];
const missingIds = requiredIds.filter((id) => !idSet.has(id));
if (missingIds.length) throw new Error("Required elements missing: " + missingIds.join(", "));

const blueprintIndex = html.indexOf('id="technologyBlueprint"');
const themeGapIndex = html.indexOf('id="themeGapIn"');
if (blueprintIndex < 0 || themeGapIndex < 0 || blueprintIndex > themeGapIndex) {
  throw new Error("Digital Blueprint must appear before the incoming theme-transition gap.");
}
if (!html.includes('src="js/blueprint-data.js"') || !html.includes('src="js/blueprint.js"')) throw new Error("Blueprint interaction scripts must be loaded.");
if (!html.includes('src="js/blueprint-depth.js"') || !html.includes('id="blueprintDepthCanvas"')) throw new Error("Blueprint depth layer must be mounted and loaded.");
if (!html.includes('href="css/blueprint.css"')) {
  throw new Error("The isolated blueprint stylesheet must be linked from index.html.");
}

const localRefs = [
  ...html.matchAll(/(?:src|href|data-src)=["']((?:css|js|assets)\/[^"']+)["']/g)
].map((match) => match[1]);

const cssPaths = ["css/styles.css", "css/blueprint.css"].map((file) => join(root, file));
for (const file of cssPaths) {
  if (!existsSync(file)) throw new Error("Missing stylesheet: " + file.replace(root + "/", ""));
}
const cssSource = cssPaths.map((file) => readFileSync(file, "utf8")).join("\n");
const stylesheetRefs = localRefs.filter((ref) => ref.startsWith("css/"));
for (const ref of stylesheetRefs) {
  if (!existsSync(join(root, ref))) throw new Error("Missing stylesheet reference: " + ref);
}

const jsDir = join(root, "js");
const scriptFiles = [
  "core.js", "story.js", "works.js", "scroll-effects.js",
  "theme-flow.js", "optimized-assets.js", "blueprint-data.js", "blueprint.js", "blueprint-motion.js", "blueprint-depth.js"
];
const moduleFiles = ["scripts/check-portfolio.mjs", "scripts/optimize-images.mjs"];
for (const file of scriptFiles) {
  const full = join(jsDir, file);
  if (!existsSync(full)) throw new Error("Missing script: js/" + file);
  const result = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
  if (result.status !== 0) throw new Error("JavaScript syntax error in " + file + ":\n" + result.stderr);
}

const coreSource = readFileSync(join(jsDir, "core.js"), "utf8");
const navStart = coreSource.indexOf("SCRIPT 1b — FLOATING NAV");
const navSource = navStart >= 0 ? coreSource.slice(navStart) : "";
if (!navSource.includes("const reducedMotion = window.matchMedia") ||
    !navSource.includes("behavior: reducedMotion ? 'auto' : 'smooth'")) {
  throw new Error("Floating navigation must respect the reduced-motion preference in its own scope.");
}

const referencedAssets = new Set(localRefs.filter((ref) => ref.startsWith("assets/")));
for (const match of cssSource.matchAll(/url\(\s*["']?(assets\/[^"')]+)["']?\s*\)/g)) {
  referencedAssets.add(match[1]);
}
for (const file of moduleFiles) {
  const full = join(root, file);
  if (!existsSync(full)) throw new Error("Missing module: " + file);
  const result = spawnSync(process.execPath, ["--check", full], { encoding: "utf8" });
  if (result.status !== 0) throw new Error("JavaScript module syntax error in " + file + ":\n" + result.stderr);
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
if (html.includes("<style>")) throw new Error("Inline CSS remains; expected external stylesheets.");
if (/<script>\s*[\s\S]*?<\/script>/i.test(html)) throw new Error("Inline JavaScript remains; expected external JS modules.");
if (html.includes('id="stack"')) throw new Error("The removed legacy Technology Stack section must stay removed.");
if (html.includes("blueprint-interaction-hint") || html.includes("blueprint-board-bottom") || html.includes("blueprintReset")) throw new Error("The Digital Blueprint bottom ribbons must stay removed.");

const blueprintSource = readFileSync(join(jsDir, "blueprint.js"), "utf8");
const blueprintDataSource = readFileSync(join(jsDir, "blueprint-data.js"), "utf8");
if (!blueprintSource.includes('addEventListener("keydown"') || !blueprintSource.includes('event.key === "Escape"')) throw new Error("Blueprint must support Escape to close the detail panel.");
if (!blueprintSource.includes("aria-pressed") || !blueprintSource.includes("blueprintRelatedList")) throw new Error("Blueprint component selection and related links must remain accessible.");
if (!blueprintSource.includes('addEventListener("mouseenter"') || !blueprintSource.includes("hover: none")) throw new Error("Blueprint inspection must open on hover and retain a touch fallback.");
if (!blueprintSource.includes('addEventListener("pointermove"') || !blueprintSource.includes("window.innerWidth")) throw new Error("Blueprint detail card must follow the pointer and remain within the viewport.");
if (!blueprintSource.includes('event.target.closest(".blueprint-component, .blueprint-related-chip")') || !blueprintSource.includes("hidePanel(false)")) throw new Error("Blueprint detail card must dismiss when the pointer leaves a skill.");
if (!cssSource.includes("cursor:pointer") || cssSource.includes("cursor:help")) throw new Error("Blueprint skills must use a standard pointer cursor.");
if (html.includes("blueprint-central-label")) throw new Error("The central integration circle must stay removed.");
if (!blueprintDataSource.includes("window.BLUEPRINT_DATA")) throw new Error("Blueprint component data catalogue is missing.");
if (!html.includes('src="js/blueprint-motion.js"')) throw new Error("Blueprint motion script must be loaded.");
const blueprintMotionSource = readFileSync(join(jsDir, "blueprint-motion.js"), "utf8");
if (!blueprintMotionSource.includes("IntersectionObserver") || !blueprintMotionSource.includes("prefers-reduced-motion")) throw new Error("Blueprint motion must be viewport-triggered and reduced-motion aware.");
for (const stage of ["is-drawn", "is-routed", "is-assembled", "is-complete"]) {
  if (!blueprintMotionSource.includes(stage)) throw new Error("Missing blueprint assembly stage: " + stage);
}
if (!cssSource.includes(".blueprint-section.is-routed") || !cssSource.includes(".blueprint-section.is-assembled")) throw new Error("Blueprint staged drawing styles are missing.");
const blueprintComponentCount = [...blueprintDataSource.matchAll(/"id": "component-/g)].length;
if (blueprintComponentCount !== 32) throw new Error("Expected 32 documented blueprint components; found " + blueprintComponentCount + ".");
const themeFlowSource = readFileSync(join(jsDir, "theme-flow.js"), "utf8");
if (!themeFlowSource.includes('getElementById("technologyBlueprint")')) {
  throw new Error("Theme flow must use the Digital Blueprint as its incoming transition trigger.");
}

const showcases = [...html.matchAll(/<section class="showcase [\s\S]*?<\/section>/g)].map((match) => match[0]);
if (showcases.length !== 2 || showcases.some((block) => (block.match(/<section/g) || []).length !== 1)) {
  throw new Error("Expected two independent, non-nested showcase sections.");
}
if (!showcases[0].includes('id="projects"') || !showcases[0].includes('id="webTrack"') ||
    !showcases[1].includes('id="creativeWorks"') || !showcases[1].includes('id="mediaTrack"')) {
  throw new Error("Each showcase must own its ID and gallery track.");
}

console.log("Portfolio checks passed.");
console.log("Validated " + ids.length + " unique IDs, " + referencedAssets.size + " referenced assets, " + scriptFiles.length + " JavaScript files, and the Digital Blueprint section.");

const depthSource = readFileSync(join(jsDir, "blueprint-depth.js"), "utf8");
for (const token of ["IntersectionObserver", "ResizeObserver", "visibilitychange", "prefers-reduced-motion", "powerPreference", "WebGLRenderer"]) {
  if (!depthSource.includes(token)) throw new Error("Blueprint 3D layer missing required behavior: " + token);
}
if (!depthSource.includes("three@0.170.0")) throw new Error("Three.js dependency must remain version-pinned.");
if (!cssSource.includes(".blueprint-depth-canvas")) throw new Error("Blueprint depth canvas styles are missing.");

const forbiddenBlueprintMarkup = ["blueprint-board-topline", "blueprint-module-symbol", "blueprint-module-description", "blueprint-module-footer", "blueprint-detail-status"];
for (const selector of forbiddenBlueprintMarkup) {
  if (html.includes(selector)) throw new Error("Decorative blueprint element should be absent: " + selector);
}
