import { readdir, mkdir, readFile, writeFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assetRoot = join(root, "assets");
const outputRoot = join(assetRoot, "optimized");
const manifestPath = join(outputRoot, "manifest.json");
const manifest = {};
let originalBytes = 0;
let optimizedBytes = 0;

async function walk(directory) {
  const items = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const item of items) {
    if (item.name === "optimized" || item.name === ".DS_Store") continue;
    const fullPath = join(directory, item.name);
    if (item.isDirectory()) files.push(...await walk(fullPath));
    else if (/\.(jpe?g|png)$/i.test(item.name)) files.push(fullPath);
  }
  return files;
}

await mkdir(outputRoot, { recursive: true });
for (const input of await walk(assetRoot)) {
  const rel = relative(assetRoot, input);
  const outputRel = rel.replace(/\.(jpe?g|png)$/i, ".webp");
  const output = join(outputRoot, outputRel);
  await mkdir(dirname(output), { recursive: true });

  const inputInfo = await stat(input);
  const isPng = extname(input).toLowerCase() === ".png";
  await sharp(input)
    .rotate()
    .webp({
      quality: isPng ? 84 : 80,
      alphaQuality: 90,
      effort: 5,
      smartSubsample: true
    })
    .toFile(output);

  const outputInfo = await stat(output);
  const sourceKey = "assets/" + rel.split(sep).join("/");
  const outputKey = "assets/optimized/" + outputRel.split(sep).join("/");
  manifest[sourceKey] = outputKey;
  originalBytes += inputInfo.size;
  optimizedBytes += outputInfo.size;
  console.log(sourceKey + " -> " + outputKey + " (" +
    Math.round((1 - outputInfo.size / inputInfo.size) * 100) + "% smaller)");
}

const ffmpegCheck = spawnSync("ffmpeg", ["-version"], { stdio: "ignore" });
const sourceVideo = join(assetRoot, "whoamibg.mp4");
if (ffmpegCheck.status === 0 && existsSync(sourceVideo)) {
  const outputVideo = join(outputRoot, "whoamibg.mp4");
  await mkdir(dirname(outputVideo), { recursive: true });
  const result = spawnSync("ffmpeg", [
    "-y", "-i", sourceVideo, "-an", "-vf", "scale='min(1280,iw)':-2",
    "-c:v", "libx264", "-preset", "slow", "-crf", "27",
    "-movflags", "+faststart", outputVideo
  ], { stdio: "inherit" });
  if (result.status === 0) {
    manifest["assets/whoamibg.mp4"] = "assets/optimized/whoamibg.mp4";
    const inputInfo = await stat(sourceVideo);
    const outputInfo = await stat(outputVideo);
    originalBytes += inputInfo.size;
    optimizedBytes += outputInfo.size;
    console.log("assets/whoamibg.mp4 -> assets/optimized/whoamibg.mp4");
  } else {
    console.warn("ffmpeg was found but the video optimization failed; original video remains in use.");
  }
} else {
  console.log("ffmpeg not found; skipped optional video recompression.");
}

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
console.log("\nOptimized " + Object.keys(manifest).length + " media files.");
console.log("Original: " + (originalBytes / 1024 / 1024).toFixed(2) + " MB");
console.log("Optimized: " + (optimizedBytes / 1024 / 1024).toFixed(2) + " MB");
console.log("The original files are kept as fallbacks.");
