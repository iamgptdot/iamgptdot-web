import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { routes, compare, revise, candidates, score } from "./core.js";

const load = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));

test("cycles terminate, closed edges and reverse paths stay blocked", () => {
  const graph = [
    [0, 1, true],
    [1, 2, true],
    [2, 1, true],
    [1, 3, false],
    [2, 4, true],
    [5, 2, true],
  ];

  assert.deepEqual(routes(graph, 0, [3, 4, 5]), [[0, 1, 2, 4]]);
  assert.deepEqual(routes(graph, 4, [0]), []);
});

test("multiple independent paths can reach the same destination", () => {
  assert.deepEqual(
    routes(
      [
        [0, 2, 1],
        [0, 1, 1],
        [1, 2, 1],
      ],
      0,
      [2],
    ),
    [
      [0, 2],
      [0, 1, 2],
    ],
  );
});

test("recipient history deduplicates fields and excludes other services", () => {
  const e = [
    { recipient: 0, fields: [1, 2] },
    { recipient: 1, fields: [2, 3] },
    { recipient: 0, fields: [1] },
    { recipient: 2, fields: [4] },
  ];

  const result = compare(e, 0, 1);
  assert.deepEqual([...result.union], [1, 2, 3]);
  assert.deepEqual(result.overlap, [2]);
  assert.equal(result.left.size, 2);

  const edited = revise(e, 0, { recipient: 1, fields: [3] });
  assert.deepEqual(compare(edited, 0, 1).overlap, []);

  const removed = revise(edited, 2);
  assert.equal(compare(removed, 0, 1).left.size, 0);
  assert.equal(compare(revise(removed, removed.length, e[0]), 0, 1).left.size, 2);
  assert.equal(e[0].recipient, 0);
});

test("all observed sets agree with the independent attribute filter", () => {
  const data = load("mosaic.json");
  assert.equal(data.runs.length, 3);

  for (const { stage, response, prompt } of data.runs) {
    const sizes = [];

    for (const note of Object.keys(data.notes)) {
      assert.ok(prompt.includes(data.notes[note].slice(0, stage).join("; ")));
      const ids = candidates(data, note, [stage >= 1, stage >= 2, stage >= 3]);
      assert.deepEqual(response[note], ids);
      sizes.push(ids.length);
    }

    assert.equal(sizes.reduce((a, b) => a + b) / 8, [4, 2, 1][stage - 1]);
    assert.equal(sizes.filter((n) => n === 1).length, stage === 3 ? 8 : 0);
  }

  assert.equal(candidates(data, "N1", []).length, 8);
  assert.deepEqual(candidates(data, "N1", [true, false, true]), ["V4", "B6"]);
});

test("memory scores separate missing facts from stale values", () => {
  const data = load("memory.json");
  assert.equal(data.runs.length, 4);

  data.runs.forEach((run, i) => {
    const { counts, markers, bytes, rows } = score(data, run);
    assert.deepEqual(
      counts,
      [
        [15, 0, 0],
        [15, 0, 0],
        [3, 12, 0],
        [10, 3, 2],
      ][i],
    );
    assert.equal(markers, i === 0 ? 3 : 0);
    assert.equal(bytes, Buffer.byteLength(run.record));
    assert.ok(run.prompt.endsWith(run.record + "\n" + data.request));
    if (i === 3)
      assert.deepEqual(
        rows.filter((r) => r.state === "Wrong").map((r) => r.value),
        ["XLSX", "Thursday"],
      );
  });
});
