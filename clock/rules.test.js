import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { archive, classify } from "./rules.js";
const folder = new URL("./editions/", import.meta.url);
const rows = readdirSync(folder)
  .filter((f) => f.endsWith(".json"))
  .map((f) => {
    const e = JSON.parse(readFileSync(new URL(f, folder)));
    assert.equal(f, e.date + ".json");
    return e;
  });
test("published editions are valid and ordered newest first", () => {
  const dates = archive(rows).map((e) => e.date);
  assert.deepEqual(
    dates,
    rows
      .map((e) => e.date)
      .sort()
      .reverse(),
  );
  const next = { ...rows[0], date: "2099-01-01" };
  assert.equal(archive([rows[0], next])[0], next);
  assert.throws(() => archive([...rows, rows[0]]));
});
test("invalid source, missing signal, unsupported level or dangling reference fails", () => {
  for (const change of [
    (e) => (e.sources[0].url = "http://example.org"),
    (e) => e.signals.pop(),
    (e) => (e.level = "invalid"),
    (e) => (e.forecasts[1].refs = [-1]),
    (e) => (e.date = "2026-02-31"),
    (e) => (e.confidenceNote = ""),
  ]) {
    const e = structuredClone(rows[0]);
    change(e);
    assert.throws(() => archive([e]));
  }
});
test("unknowns prevent reassurance while serious triggers take priority", () => {
  const states = ["Signal", "Covered", "Covered", "Signal", "Covered"];
  assert.equal(classify(states), "Watch");
  for (const [flag, level] of [
    ["Unknown", "Unrated"],
    ["Gap", "Elevated"],
    ["Major", "High"],
    ["Uncontained", "Critical"],
  ]) {
    states.pop();
    states.unshift(flag);
    assert.equal(classify(states), level);
  }
});
