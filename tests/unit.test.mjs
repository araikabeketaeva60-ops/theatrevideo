import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import { analyse, fmt, gain, total } from "../src/lib/analytics.ts";
const N = [null, null, null, null, null]; const p = (grp, pre, post) => ({ grp, pre, post });
test("жеке өсім = қорытынды − бастапқы", () => assert.equal(gain(p("control", [1, 1, 0, 1, 0], [2, 1, 1, 1, 1])), 3));
test("дерек жоқ болса 0 емес, null", () => { assert.equal(total(N), null); assert.equal(total([0, 0, 0, 0, null]), null); assert.equal(total([0, 0, 0, 0, 0]), 0); assert.equal(gain(p("control", [1, 1, 1, 1, 1], N)), null); });
test("топ өсімі тек екі өлшеуі бар оқушыға бөлінеді", () => {
  const r = analyse([p("control", [1, 0, 0, 0, 0], [2, 0, 0, 0, 0]), p("control", [2, 2, 2, 2, 2], N), p("experiment", [0, 0, 0, 0, 0], [1, 1, 1, 0, 0]), p("experiment", [1, 1, 1, 1, 1], [2, 2, 2, 2, 2])]);
  assert.equal(r.control.completed, 1); assert.equal(r.control.actual, 2); assert.equal(r.control.pre, 1); assert.equal(r.control.gain, 1); assert.equal(r.experiment.gain, 4); assert.equal(r.difference, 3); assert.equal(r.experiment.skill[0].gain, 1);
});
test("бос деректе ешбір сан шықпайды", () => { const r = analyse([p("control", N, N), p("experiment", N, N)]); assert.equal(r.actual, 0); assert.equal(r.difference, null); assert.equal(fmt(r.control.pre), "—"); });
test("контент: 4 жәдігер, 5 кезең, 5 станция; ашық файлда жалған дереккөз жоқ", () => {
  const j = (f) => JSON.parse(readFileSync(new URL(`../content/${f}.json`, import.meta.url)));
  assert.equal(j("artifacts").length, 4); assert.equal(j("model").length, 5); assert.equal(Object.keys(j("lab")).length, 5);
  for (const a of j("artifacts")) for (const v of Object.values(a.passport)) assert.ok(v.trim());
});
