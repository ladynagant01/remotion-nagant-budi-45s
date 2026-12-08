// usage: node scripts/nb-stills.mjs <outPrefix> <frame,frame,...> [scale]
// Renders Remotion stills of the SalinTeksFoto3D composition with the Playwright Chromium binary.
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

// Remotion bundles fill the temp dir: /tmp here is a 512 MB tmpfs, so keep bundles on the home drive.
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = "/home/hatch/workspace/remotion-45s-salin-teks/remotion-tmp";
fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
const postOff = process.env.NB_POST_OFF === "1";
const inputProps = postOff ? { post: { ink: false, lens: false, bloom: false, grade: false } } : {};
const browserExecutable = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "ignore-gpu-blocklist": true, "disable-dev-shm-usage": true } };
fs.mkdirSync(path.dirname(prefix), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "SalinTeksFoto3D", browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { console.log(`[${l.type}]`, l.text.slice(0, 500)); };
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
    inputProps, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000, onBrowserLog });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
