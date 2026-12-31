import test, { after, before } from "node:test"; import assert from "node:assert/strict"; import start from "./server.cjs";
let S; before(async () => { S = await start(3217); }); after(() => S?.stop());
class Client { jar = new Map(); async req(m, u, b, h = {}) { const r = await fetch(S.url + u, { method: m, redirect: "manual", headers: { ...(b ? { "Content-Type": "application/json" } : {}), cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join("; "), ...h }, body: b && JSON.stringify(b) }); for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(";")[0].split("="); v ? this.jar.set(k, v) : this.jar.delete(k); this.last = c; } return r; } async json(m, u, b) { const r = await this.req(m, u, b); return { s: r.status, j: await r.json() }; } }
const T = new Client(), A = new Client(), B = new Client(), G = new Client(); let sid, ps;
const stage = (text) => ({ kind: "stage", ref: "kebezhe:1", data: { text, evidence: "", page: "" } });

test("мұғалім API-і авторизациясыз жабық", async () => {
  for (const [m, u] of [["GET", "/api/teacher/sessions"], ["POST", "/api/teacher/sessions"], ["GET", "/api/teacher/content/diagnostics"], ["PUT", "/api/teacher/content/diagnostics"], ["PUT", "/api/teacher/grades"], ["GET", "/api/teacher/export/1"], ["GET", "/api/teacher/workspace/1"], ["PUT", "/api/teacher/reviews"], ["GET", "/api/pdf/keys/a"], ["GET", "/api/pdf/diagnostic/a"], ["GET", "/api/pdf/package"], ["GET", "/api/pdf/cards/1"], ["GET", "/api/pdf/protocols/1"]]) assert.equal((await G.req(m, u, m === "GET" ? undefined : {})).status, 401, u);
  assert.equal((await G.req("GET", "/mugalim/analitika")).headers.get("location"), "/mugalim");
});
test("қате пароль өтпейді, дұрысы httpOnly cookie береді", async () => { assert.equal((await T.json("POST", "/api/teacher/login", { password: "qate-parol" })).s, 401); assert.equal((await T.json("POST", "/api/teacher/login", { password: S.password })).s, 200); assert.match(T.last, /HttpOnly/i); });
test("бөтен Origin-нен жазу әрекеті қабылданбайды", async () => assert.equal((await T.req("POST", "/api/teacher/sessions", { name: "x", control: 1, experiment: 1 }, { origin: "https://evil.example" })).status, 403));
test("сессия 12+12, кодтар мен кілттер бірегей", async () => {
  sid = (await T.json("POST", "/api/teacher/sessions", { name: "Сынақ", control: 12, experiment: 12 })).j.id; const d = (await T.json("GET", `/api/teacher/sessions/${sid}`)).j; ps = d.participants;
  assert.equal(ps.length, 24); assert.equal(d.session.control, 12); assert.equal(ps[0].code, "К01"); assert.equal(new Set(ps.map((p) => p.key)).size, 24); assert.deepEqual(ps[0].pre, [null, null, null, null, null]);
});
test("сессия басталмай қатысушы кіре алмайды; бақылау тобы мүлде кірмейді", async () => {
  const e = ps.filter((p) => p.grp === "experiment"), c = ps.find((p) => p.grp === "control"); assert.equal((await A.json("POST", "/api/auth/participant", { code: e[0].code, key: e[0].key })).s, 403);
  await T.json("PATCH", `/api/teacher/sessions/${sid}`, { action: "start" });
  assert.equal((await A.json("POST", "/api/auth/participant", { code: c.code, key: c.key })).s, 403); assert.equal((await A.json("POST", "/api/auth/participant", { code: e[0].code, key: e[1].key })).s, 401);
  assert.equal((await A.json("POST", "/api/auth/participant", { code: "k" + +e[0].code.slice(1), key: e[0].key.toLowerCase() })).s, 200, "латын k де жарайды"); assert.equal((await B.json("POST", "/api/auth/participant", { code: e[1].code, key: e[1].key })).s, 200);
});
test("екі құрылғының жауаптары араласпайды, қайта кіргенде сақталады", async () => {
  await A.json("PUT", "/api/entries", stage("А жауабы")); await B.json("PUT", "/api/entries", stage("Б жауабы")); assert.equal((await A.json("GET", "/api/me")).j.entries[0].data.text, "А жауабы"); assert.equal((await B.json("GET", "/api/me")).j.entries[0].data.text, "Б жауабы");
  const e = ps.filter((p) => p.grp === "experiment")[0]; const A2 = new Client(); await A2.json("POST", "/api/auth/participant", { code: e.code, key: e.key }); assert.equal((await A2.json("GET", "/api/me")).j.entries[0].data.text, "А жауабы");
});
test("зертхана: кілт алдын ала берілмейді, түсіндірме жауаптан кейін ғана", async () => {
  const html = await (await G.req("GET", "/zertkhana/fakt")).text(); assert.ok(!html.includes('"key":"fact"') && !html.includes('\\"key\\":\\"fact')); assert.ok(!html.includes("саусақпен"));
  const ids = ["f1", "f2", "f3", "f4", "i1", "i2", "i3", "i4"]; assert.equal((await G.json("GET", "/api/me")).j.feedback.III, undefined); assert.equal((await G.json("POST", "/api/lab/check", { answers: { f1: "fact" } })).s, 400);
  const r = await G.json("POST", "/api/lab/check", { answers: Object.fromEntries(ids.map((i) => [i, "fact"])) }); assert.equal(r.j.correct, 4); assert.ok((await G.json("GET", "/api/me")).j.feedback.III);
});
test("қате не бөгде жазба қабылданбайды", async () => { for (const b of [{ kind: "stage", ref: "kebezhe:9", data: { text: "x" } }, { kind: "lab", ref: "III", data: { correct: 8 } }, { kind: "admin", ref: "x", data: {} }, { kind: "bookmark", ref: "//evil.example", data: { title: "x" } }, { kind: "bookmark", ref: "https://evil.example", data: { title: "x" } }]) assert.equal((await G.json("PUT", "/api/entries", b)).s, 400, JSON.stringify(b)); });
test("есеп бес кезең толмайынша берілмейді, толған соң PDF шығады", async () => {
  assert.equal((await A.req("GET", "/api/pdf/report/kebezhe")).status, 409); for (let n = 1; n <= 5; n++) await A.json("PUT", "/api/entries", { kind: "stage", ref: `kebezhe:${n}`, data: { text: `Жауап ${n}: әғқңөұүһі`, evidence: "дәлел", page: "180" } });
  for (const u of ["report/kebezhe", "conclusion", "passport/kiiz-uy"]) { const r = await A.req("GET", `/api/pdf/${u}`); assert.equal(r.status, 200, u); assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0, 5).toString(), "%PDF-"); }
});
test("бағалау, дерек жоқ мәртебесі және CSV", async () => {
  const p = ps[0]; await T.json("PUT", "/api/teacher/grades", { pid: p.id, phase: "pre", scores: [0, 1, 1, 0, 0] }); await T.json("PUT", "/api/teacher/grades", { pid: p.id, phase: "post", scores: [2, 1, 1, 1, null] }); assert.equal((await T.json("PUT", "/api/teacher/grades", { pid: p.id, phase: "post", scores: [3, 0, 0, 0, 0] })).s, 400);
  const d = (await T.json("GET", `/api/teacher/sessions/${sid}`)).j.participants[0]; assert.deepEqual(d.post, [2, 1, 1, 1, null]); const raw = Buffer.from(await (await T.req("GET", `/api/teacher/export/${sid}`)).arrayBuffer()).toString("utf8");
  assert.ok(raw.startsWith("\ufeff")); const l = raw.split("\r\n"); assert.equal(l.length, 26); assert.match(l[1], /Нақты дерек;Сынақ;К01;.*;0;1;1;0;0;2;2;1;1;1;Дерек жоқ;Дерек жоқ;Дерек жоқ$/);
});
test("диагностика: бос кезде жалған парақ шықпайды, енгізілген соң шығады, оқушыға жабық", async () => {
  assert.equal((await T.req("GET", "/api/pdf/diagnostic/a")).status, 409); await T.json("PUT", "/api/teacher/content/diagnostics", { a: [{ skill: 0, text: "Құпия тапсырма мәтіні", key: "құпия кілт" }], b: [], instructions: "" });
  assert.equal((await T.req("GET", "/api/pdf/diagnostic/a")).status, 200); assert.equal((await T.req("GET", "/api/pdf/keys/a")).status, 200); assert.equal((await A.req("GET", "/api/pdf/keys/a")).status, 401);
  for (const u of ["/", "/zertkhana", "/derekqor", "/kabinet"]) assert.ok(!(await (await A.req("GET", u)).text()).includes("ұпия тапсырма"));
});
test("мұғалімнің қалған PDF құжаттары", async () => { for (const u of ["package", `cards/${sid}`, `protocols/${sid}`]) assert.equal((await T.req("GET", `/api/pdf/${u}`)).status, 200, u); });
test("дереккөздер: javascript: сілтемесі өтпейді, енгізілгені көрінеді", async () => { assert.equal((await T.json("PUT", "/api/teacher/content/sources", [{ citation: "x", url: "javascript:alert(1)", topic: "" }])).s, 400); await T.json("PUT", "/api/teacher/content/sources", [{ citation: "Сынақ дереккөзі", url: "", topic: "" }]); assert.ok((await (await G.req("GET", "/derekqor?bolim=derekkoz")).text()).includes("Сынақ дереккөзі")); });
test("үлгілік сессия бөлек белгіленеді", async () => { const id = (await T.json("POST", "/api/teacher/sessions", { demo: true })).j.id; assert.equal((await T.json("GET", `/api/teacher/sessions/${id}`)).j.session.is_demo, 1); assert.match(await (await T.req("GET", `/api/teacher/export/${id}`)).text(), /ҮЛГІЛІК ДЕРЕК/); assert.equal((await T.json("GET", `/api/teacher/sessions/${sid}`)).j.participants.length, 24); });
test("аяқталған сессияда жазу жабылады, оқу қалады", async () => { await T.json("PATCH", `/api/teacher/sessions/${sid}`, { action: "finish" }); assert.equal((await A.json("PUT", "/api/entries", stage("кеш"))).s, 403); const m = (await A.json("GET", "/api/me")).j; assert.equal(m.readOnly, true); assert.equal(m.entries.length, 5); });
test("шыққан мұғалімнің токені жарамсыз", async () => { const old = new Map(T.jar); await T.json("DELETE", "/api/teacher/login"); T.jar = old; assert.equal((await T.json("GET", "/api/teacher/sessions")).s, 401); });
test("пароль таңдауға шектеу бар", async () => { const X = new Client(); let last; for (let i = 0; i < 9; i++) last = (await X.json("POST", "/api/teacher/login", { password: "zzz" })).s; assert.equal(last, 429); });
