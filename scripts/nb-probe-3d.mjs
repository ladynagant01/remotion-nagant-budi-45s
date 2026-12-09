// Probe pendek SalinTeksFoto3D: render frame range ke MP4 (silent, post off).
// usage: node scripts/nb-probe-3d.mjs <out.mp4> <from> <to> [scale]
import fs from "node:fs";
import path from "node:path";
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = "/home/hatch/workspace/remotion-45s-salin-teks/remotion-tmp";
fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
const [out, from, to, scale = "0.5"] = process.argv.slice(2);
const browserExecutable = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "ignore-gpu-blocklist": true, "disable-dev-shm-usage": true } };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "SalinTeksFoto3D", browserExecutable, chromiumOptions });
const t0 = Date.now();
let last = 0;
await renderMedia({
  composition: { ...composition },
  serveUrl, codec: "h264", outputLocation: out,
  inputProps: { post: { ink: false, lens: false, bloom: false, grade: false } },
  browserExecutable, chromiumOptions, scale: Number(scale), crf: 16, imageFormat: "jpeg",
  frameRange: [Number(from), Number(to)], concurrency: 1, timeoutInMilliseconds: 3600000,
  onProgress: ({ renderedFrames }) => {
    if (renderedFrames - last >= 10 || renderedFrames === Number(to) - Number(from) + 1) {
      last = renderedFrames;
      const el = (Date.now() - t0) / 1000;
      console.log(`frame ${renderedFrames}/${Number(to) - Number(from) + 1} ${(el / Math.max(1, renderedFrames)).toFixed(1)}s/f elapsed ${el.toFixed(0)}s`);
    }
  },
});
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(1) + "s total");
