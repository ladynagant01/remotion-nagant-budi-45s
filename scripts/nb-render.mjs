// Render NaganBudi frames [from-to] to MP4 (silent video; audio is muxed separately).
// usage: node scripts/nb-render.mjs <out.mp4> <from> <to> [scale] [propsJson]
import fs from "node:fs";
import path from "node:path";
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = "/home/hatch/workspace/shorts/nagan-budi-bridge/remotion-tmp";
fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
const [out, from, to, scale = "0.5", propsJson] = process.argv.slice(2);
const browserExecutable = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "ignore-gpu-blocklist": true, "disable-dev-shm-usage": true } };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "NaganBudi", browserExecutable, chromiumOptions });
const t0 = Date.now();
let last = 0;
await renderMedia({
  composition: { ...composition },
  serveUrl, codec: "h264", outputLocation: out, inputProps: propsJson ? JSON.parse(propsJson) : {},
  browserExecutable, chromiumOptions, scale: Number(scale), crf: 16, imageFormat: "jpeg",
  frameRange: [Number(from), Number(to)], concurrency: 1, timeoutInMilliseconds: 3600000,
  onProgress: ({ renderedFrames }) => {
    if (renderedFrames - last >= 5 || renderedFrames === Number(to) - Number(from) + 1) {
      last = renderedFrames;
      const el = (Date.now() - t0) / 1000;
      console.log(`frame ${renderedFrames}/${Number(to) - Number(from) + 1} ${(el / Math.max(1, renderedFrames)).toFixed(1)}s/f elapsed ${el.toFixed(0)}s`);
    }
  },
});
console.log("done", out, ((Date.now() - t0) / 1000).toFixed(1) + "s total");
