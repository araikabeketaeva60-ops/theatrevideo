// contact stills: node scripts/stills.mjs OUTDIR frame frame ...
import { bundle } from "@remotion/bundler"; import { selectComposition, renderStill, openBrowser } from "@remotion/renderer";
const [out, ...fr] = process.argv.slice(2); const browserExecutable = process.env.BROWSER_EXE || undefined;
const serveUrl = await bundle({ entryPoint: "src/index.ts" });
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id: "Reel", browserExecutable, puppeteerInstance });
const q = fr.map(Number); await Promise.all([0, 1, 2].map(async () => { let f; while ((f = q.shift()) !== undefined)
  await renderStill({ composition, serveUrl, frame: f, output: `${out}/s${String(f).padStart(4, "0")}.jpeg`, imageFormat: "jpeg", jpegQuality: 88, browserExecutable, puppeteerInstance }); }));
await puppeteerInstance.close({ silent: true });
