// Measure post cost: bundle once, render frame 30 with different post toggles, time each.
import fs from "node:fs";
import path from "node:path";
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = "/home/hatch/workspace/shorts/nagan-budi-bridge/remotion-tmp";
fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const browserExecutable = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "ignore-gpu-blocklist": true, "disable-dev-shm-usage": true } };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "NaganBudi", browserExecutable, chromiumOptions });
const onBrowserLog = () => {};
const variants = [
  ["all", {}],
  ["noInk", { post: { ink: false } }],
  ["noLens", { post: { lens: false } }],
  ["noBloomGrade", { post: { bloom: false, grade: false } }],
  ["noPost", { noPost: true }],
];
for (const [name, inputProps] of variants) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: 30, output: `/home/hatch/workspace/shorts/nagan-budi-bridge/stills/cost_${name}.jpg`,
    imageFormat: "jpeg", jpegQuality: 88, scale: 0.5, inputProps, browserExecutable, chromiumOptions,
    timeoutInMilliseconds: 600000, onBrowserLog });
  console.log(name, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
