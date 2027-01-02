// qc.mjs <bundleDir> <outDir> <t1,t2,...>  — still frames for review
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
const [serveUrl, out, ts] = process.argv.slice(2);
const o = { serveUrl, id: "Reel", browserExecutable: process.env.CHROME ?? null, chromeMode: "headless-shell" };
const b = await openBrowser("chrome", { browserExecutable: o.browserExecutable, chromeMode: o.chromeMode });
const composition = await selectComposition({ ...o, puppeteerInstance: b });
await Promise.all(ts.split(",").map((t, i) => renderStill({ ...o, puppeteerInstance: b, composition, frame: Math.round(+t * 60), output: `${out}/q${String(i).padStart(2, "0")}.png`, scale: 0.5 })));
await b.close({ silent: true }); process.exit(0);
