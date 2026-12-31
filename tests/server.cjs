// Уақытша дерекқормен өндірістік серверді көтереді. Алдымен `npm run build` керек.
const { spawn, execFileSync } = require("node:child_process"); const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
module.exports = async function start(port) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "museum-")); const env = { ...process.env, DATA_DIR: dir, NEW_PASSWORD: "synaq-parol-1" }; const root = path.join(__dirname, "..");
  execFileSync(process.execPath, ["scripts/set-password.mjs"], { cwd: root, env, stdio: "ignore" });
  const p = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { cwd: root, env, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://localhost:${port}/api/me`); return { url: `http://localhost:${port}`, password: env.NEW_PASSWORD, stop: () => { p.kill(); fs.rmSync(dir, { recursive: true, force: true }); } }; } catch { await new Promise((r) => setTimeout(r, 250)); } }
  p.kill(); throw new Error("Сервер көтерілмеді. Алдымен npm run build орындаңыз.");
};
