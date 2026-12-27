import assert from "node:assert/strict";
import test from "node:test";
import people from "./people.json" with { type: "json" };

test("Clock companion links distinct contributors to dated work and professional roles", () => {
  assert.ok(people.length);
  assert.equal(new Set(people.map((p) => p.name)).size, people.length);

  for (const p of people) {
    for (const field of ["topic", "name", "role", "title", "text"])
      assert.ok(p[field].trim());
    assert.notEqual(p.topic, "All");
    assert.equal(new Date(p.checked).toISOString().slice(0, 10), p.checked);
    assert.ok(
      Number.isInteger(p.year) &&
        p.year > 1900 &&
        p.year <= Number(p.checked.slice(0, 4)),
    );
    assert.notEqual(p.source, p.affiliation);

    for (const link of [p.source, p.affiliation]) {
      const u = new URL(link);
      assert.equal(u.protocol, "https:");
      assert.equal(u.username + u.password + u.search, "");
    }
  }
});
