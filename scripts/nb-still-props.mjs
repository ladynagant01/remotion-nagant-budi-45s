import fs from "node:fs";
import path from "node:path";
process.env.TEMP = process.env.TMP = process.env.REMOTION_TMP = "/home/hatch/workspace/shorts/nagan-budi-bridge/remotion-tmp";
fs.mkdirSync(process.env.REMOTION_TMP, { recursive: true });
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
const [out, frame, propsJson] = process.argv.slice(2);
const browserExecutable = "/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "ignore-gpu-blocklist": true, "disable-dev-shm-usage": true } };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "NaganBudi", browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { console.log(`[${l.type}]`, l.text.slice(0, 500)); };
await renderStill({ composition, serveUrl, frame: Number(frame), output: out, imageFormat: "jpeg", jpegQuality: 88, scale: 0.5,
  inputProps: propsJson ? JSON.parse(propsJson) : {}, browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000, onBrowserLog });
console.log("done", out);
