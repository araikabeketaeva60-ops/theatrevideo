// Кей ортада (мысалы, алдын ала қарау терезесі) браузер жады жабық болады: онда деректер бет жабылғанша ғана сақталады.
for (const n of ["localStorage", "sessionStorage"]) { let ok = false; try { window[n].setItem("zhs:t", "1"); window[n].removeItem("zhs:t"); ok = true; } catch (e) {} if (!ok) { const m = new Map(); Object.defineProperty(window, n, { configurable: true, value: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) } }); } }
window.process = { env: {}, cwd: () => "" };
(async () => {
  const b = atob(document.querySelector('script[data-a="app"]').textContent), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  const s = document.createElement("script"); s.textContent = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text(); document.body.append(s);
})().catch(() => { document.getElementById("splash").textContent = "Мұражай ашылмады. Браузерді жаңартып (Chrome, Edge, Safari 16.4, Firefox 113 не одан жаңа), файлды қайта ашыңыз."; });
