// Бүкіл платформаны бір HTML файлға жинайды: node offline/build.mjs  →  dist/zhady-sandygy.html
import { build } from "esbuild"; import postcss from "postcss"; import tailwind from "@tailwindcss/postcss"; import { scrypt } from "@noble/hashes/scrypt.js"; import { bytesToHex, utf8ToBytes } from "@noble/hashes/utils.js"; import { gcm } from "@noble/ciphers/aes.js";
import { gzipSync } from "node:zlib"; import { createHash, randomBytes } from "node:crypto"; import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const root = path.resolve(import.meta.dirname, ".."), o = (p) => path.join(root, "offline", p), r = (p) => path.join(root, p); process.chdir(root);
const PW = process.env.TEACHER_PASSWORD; if (!PW || PW.length < 12) { console.error("TEACHER_PASSWORD керек (кемі 12 таңба). Ол файлға жазылмайды, тек шифр кілтін жасайды."); process.exit(1); }
const dpath = process.env.DIAGNOSTICS || "data/diagnostics.private.json"; const diag = fs.existsSync(dpath) ? JSON.parse(fs.readFileSync(dpath, "utf8")) : { a: [], b: [], instructions: "" };

const map = { "server-only": o("shim/empty.ts"), "next/link": o("shim/link.tsx"), "next/navigation": o("shim/router.ts"), "next/dynamic": o("shim/dynamic.tsx"), "next/headers": o("shim/headers.ts"), "node:crypto": o("shim/crypto.ts"), "node:path": o("shim/path.ts"), pdfmake: o("shim/pdfmake.ts"), "@/components/offline": o("extras.tsx"), "@/lib/db": o("db.ts") };
const js = await build({
  entryPoints: [o("main.tsx")], bundle: true, write: false, format: "iife", platform: "browser", target: "es2022", minify: true, keepNames: false, legalComments: "none", tsconfigRaw: { compilerOptions: { jsx: "react-jsx" } },
  jsx: "automatic", jsxImportSource: "@offline", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning",
  plugins: [{ name: "offline", setup(b) {
    b.onResolve({ filter: /^(server-only|next\/|node:|pdfmake$|@\/components\/offline$|@\/lib\/db$)/ }, (a) => (map[a.path] ? { path: map[a.path] } : { errors: [{ text: a.path }] }));
    b.onResolve({ filter: /^@offline\/jsx-runtime$/ }, () => ({ path: o("jsx/jsx-runtime.ts") }));
    b.onResolve({ filter: /^\.\/(db|key)$/ }, (a) => (a.importer.includes("/src/lib/") ? { path: o(a.path.slice(2) + ".ts") } : undefined));
    b.onResolve({ filter: /^@content\// }, (a) => ({ path: r(a.path.replace("@content", "content")) }));
    b.onResolve({ filter: /^@\// }, (a) => b.resolve("./" + a.path.slice(2), { resolveDir: r("src"), kind: a.kind }));
    b.onLoad({ filter: /\.css$/ }, () => ({ contents: "" })); // стильдер бөлек жиналады
    b.onResolve({ filter: /^@fontsource/ }, () => ({ path: "font", namespace: "none" })); b.onLoad({ filter: /.*/, namespace: "none" }, () => ({ contents: "" }));
  } }],
});
const css = (await postcss([tailwind({ optimize: { minify: true } })]).process(fs.readFileSync(r("src/app/globals.css"), "utf8"), { from: r("src/app/globals.css") })).css;
let fonts = "";
for (const f of ["noto-serif-display", "source-serif-4", "golos-text"]) { const dir = r(`node_modules/@fontsource-variable/${f}`); for (const m of fs.readFileSync(dir + "/index.css", "utf8").matchAll(/@font-face\s*{[^}]+}/g)) if (/-(latin|cyrillic|cyrillic-ext)-wght/.test(m[0])) fonts += m[0].replace(/url\((.+?)\)/, (_, u) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(dir, u)).toString("base64")})`).replace(/\s+/g, " "); }

const A = []; const add = (n, buf) => A.push(`<script type="text/plain" data-a="${n}">${typeof buf === "string" ? buf : buf.toString("base64")}</script>`);
for (const d of ["img", "img/pdf", "models"]) for (const f of fs.readdirSync(r("public/" + d))) if (/\.(webp|jpg|glb)$/.test(f)) add(`/${d}/${f}`, fs.readFileSync(r(`public/${d}/${f}`)));
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "fonts-"));
for (const n of ["NotoSerif-400", "NotoSerif-700", "NotoSans-400", "NotoSans-700"]) { const src = r(`assets/fonts/${n}.ttf`), out = path.join(tmp, n + ".ttf"); let f = src; try { execFileSync(process.env.PYFTSUBSET || "pyftsubset", [src, "--unicodes=U+20-24F,U+2B0-2FF,U+300-36F,U+400-52F,U+2000-206F,U+20A0-20BF,U+2116,U+2190-2193,U+2212", "--layout-features=*", `--output-file=${out}`]); f = out; } catch { console.warn("pyftsubset табылмады, толық қаріп салынады"); } add(`/fonts/${n}.ttf`, fs.readFileSync(f)); }
fs.rmSync(tmp, { recursive: true });
add("/lib/pdfmake.js", gzipSync(fs.readFileSync(r("node_modules/pdfmake/build/pdfmake.min.js")), { level: 9 })); add("/lib/sql.wasm", fs.readFileSync(r("node_modules/sql.js/dist/sql-wasm-browser.wasm")));
// Пароль өзгермесе, бұрынғы тұз қалады: әйтпесе браузерде сақталған балдар мен көшірмелер жаңа нұсқада ашылмас еді
const derive = (salt) => scrypt(utf8ToBytes(PW.normalize("NFC")), salt, { N: 2 ** 15, r: 8, p: 1, dkLen: 32 });
let salt = randomBytes(16), k = null; const iv = randomBytes(12);
try { const old = JSON.parse(fs.readFileSync(r("dist/zhady-sandygy.html"), "utf8").match(/data-a="vault">(.*?)<\/script>/)[1]); const hex = (h) => new Uint8Array(Buffer.from(h, "hex")); const ok = derive(hex(old.salt)); gcm(ok, hex(old.box.slice(0, 24))).decrypt(hex(old.box.slice(24))); salt = hex(old.salt); k = ok; } catch { console.warn("Жаңа шифр кілті жасалды"); }
k ??= derive(salt);
add("vault", JSON.stringify({ salt: bytesToHex(salt), box: bytesToHex(iv) + bytesToHex(gcm(k, iv).encrypt(utf8ToBytes(JSON.stringify(diag)))) }));
add("app", gzipSync(js.outputFiles[0].contents, { level: 9 }));

const extra = `#splash{position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:2rem;text-align:center;background:#07131f;color:#d6b57a;font:1.15rem/1.6 Georgia,serif;transition:opacity .6s}#splash[data-off]{opacity:0;pointer-events:none}#splash svg{width:84px;animation:sp 1.8s ease-in-out infinite alternate}@keyframes sp{from{opacity:.35}to{opacity:1}}#toast{position:fixed;left:50%;bottom:24px;z-index:80;max-width:min(92vw,560px);transform:translate(-50%,20px);padding:.8rem 1.3rem;border:1px solid #d6b57a;border-radius:10px;background:#101c30;color:#f5efe3;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}#toast[data-on="1"]{opacity:1;transform:translate(-50%,0)}#toast[data-bad="1"]{border-color:#f0a28e;background:#40201c}`;
const html = `<!DOCTYPE html>
<html lang="kk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#07131f"><title>Жады сандығы · интерактивті әдеби мұражай</title><meta name="description" content="Төрт жәдігер. Төрт тағдыр. Бір әулеттің тарихы">
<meta property="og:title" content="Жады сандығы"><meta property="og:description" content="Төрт жәдігер. Төрт тағдыр. Бір әулеттің тарихы. Интерактивті әдеби мұражай"><meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 -10 64 64' fill='none' stroke='%23b38c48' stroke-width='3'%3E%3Cpath d='M4 18C4 9 8 4 14 4h36c6 0 10 5 10 14v20H4zM4 18h22m12 0h22M32 12l6 6v6l-6 6-6-6v-6z'/%3E%3C/svg%3E">
<style>html{background:#07131f}${extra}</style></head><body>
<div id="splash"><div><svg viewBox="0 0 64 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 18C4 9 8 4 14 4h36c6 0 10 5 10 14v20H4zM4 18h22m12 0h22M14 4c4 3 5 8 5 14v20M50 4c-4 3-5 8-5 14v20M4 38v4h7M60 38v4h-7M32 12l6 6v6l-6 6-6-6v-6zM32 18v5"/></svg><p>Мұражай ашылып жатыр…</p><noscript>Мұражай жұмыс істеуі үшін браузерде JavaScript қосулы болуы керек.</noscript></div></div>
<div id="root"></div>
<style>${fonts}${css}</style>
${A.join("\n")}
<script>${fs.readFileSync(o("boot.js"), "utf8")}</script>
</body></html>`;
fs.mkdirSync(r("dist"), { recursive: true }); fs.writeFileSync(r("dist/zhady-sandygy.html"), html);
// GitHub Pages: Settings → Pages → осы тармақ, /docs
fs.writeFileSync(r("docs/index.html"), html); fs.writeFileSync(r("docs/.nojekyll"), "");
console.log("dist/zhady-sandygy.html", (html.length / 1048576).toFixed(1), "MiB", createHash("sha256").update(html).digest("hex").slice(0, 12), "js", (js.outputFiles[0].contents.length / 1048576).toFixed(1));
