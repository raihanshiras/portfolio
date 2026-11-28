/* Use generated WebP media when available; keep originals as fallback.
   The site works normally before the optional optimization command is run. */
(function () {
  const manifestUrl = "assets/optimized/manifest.json";

  fetch(manifestUrl, { cache: "force-cache" })
    .then(function (response) {
      if (!response.ok) return null;
      return response.json();
    })
    .then(function (manifest) {
      if (!manifest || typeof manifest !== "object") return;

      document.querySelectorAll("img[data-asset-original]").forEach(function (img) {
        const original = img.dataset.assetOriginal;
        const optimized = manifest[original];
        if (!optimized || optimized === original) return;

        img.addEventListener("error", function () {
          img.src = original;
        }, { once: true });
        img.src = optimized;
      });

      const branchImage = manifest["assets/transparent-branch.png"];
      if (branchImage) {
        document.documentElement.style.setProperty("--branch-image", 'url("' + branchImage + '")');
      }

      const videoSource = document.querySelector("#definesVideo source[data-src]");
      const optimizedVideo = manifest["assets/whoamibg.mp4"];
      if (videoSource && optimizedVideo) {
        videoSource.dataset.optimizedSrc = optimizedVideo;
      }
    })
    .catch(function () {
      // An absent manifest is expected until npm run optimize:images is run.
    });
})();
