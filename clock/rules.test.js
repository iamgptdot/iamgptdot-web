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

import { createHash } from "node:crypto";
import { reviewFor } from "./review.js";

const opening = rows.find((e) => e.date === "2026-12-23");

test("opening edition and its forecasts stay byte-identical", () => {
  const bytes = readFileSync(new URL("2026-12-23.json", folder));
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    "8a0d5760e0782b87c1e6f96c348e79d06cf1ea963a1ce38766459753d437b4db",
  );
});

test("dated supplements cannot silently amend the reading or leak across editions", () => {
  const note = JSON.parse(
    readFileSync(new URL("./reviews/2026-12-23.json", import.meta.url)),
  );
  assert.equal(reviewFor(opening, [note]), note);
  assert.equal(reviewFor({ ...opening, date: "2026-12-27" }, [note]), null);
  assert.throws(() => reviewFor(opening, [{ ...note, level: "High" }]));
  assert.equal(note.evidence.length, 3);

  for (const url of [
    note.scenarioSource,
    note.monitorSource,
    ...note.evidence.map((f) => f.url),
  ])
    assert.equal(new URL(url).protocol, "https:");
});

test("hypothetical oversight decisions stay distinct from capability ratings", () => {
  const cases = [
    ["strong benchmark, controls independently checked", "Signal", "Covered", "Watch"],
    ["controls unreported", "Signal", "Unknown", "Unrated"],
    [
      "improved monitor elsewhere, unresolved test weakness",
      "Covered",
      "Gap",
      "Elevated",
    ],
    [
      "contained internal incident despite missing coverage",
      "Unknown",
      "Gap",
      "Elevated",
    ],
    ["verified severe deployment without adequate controls", "Signal", "Major", "High"],
    [
      "ongoing containment failure with corroborated catastrophic pathway",
      "Major",
      "Uncontained",
      "Critical",
    ],
  ];

  for (const [label, capability, control, expected] of cases)
    assert.equal(
      classify(["Covered", "Covered", control, capability, "Covered"]),
      expected,
      label,
    );
});

test("downgrades require a documented closure and independent retest", () => {
  const lower = structuredClone(opening);
  lower.date = "2027-01-01";
  lower.level = "Watch";
  for (const signal of lower.signals)
    if (signal.state === "Gap") signal.state = "Covered";
  assert.throws(() => archive([opening, lower]));

  lower.closure = {
    containment: "Access revoked",
    retest: "Separate evaluator verified revocation",
    refs: [1],
  };
  assert.equal(archive([opening, lower])[0].level, "Watch");
});
