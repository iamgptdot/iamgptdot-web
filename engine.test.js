import test from "node:test";
import assert from "node:assert/strict";
import { formatMinutes, solve, local, slots } from "./engine.js";
test("clock rollover, fractional offsets and both DST boundaries", () => {
  const time = (zone, date) => local(zone, Date.parse(date + "Z"));
  assert.equal(time("Asia/Tokyo", "2026-12-31T16:00").date, "2027-01-01");
  assert.equal(time("Asia/Kolkata", "2026-01-01T00:00").time, "05:30");
  assert.equal(time("Asia/Kathmandu", "2026-01-01T00:00").offset, "UTC+05:45");
  const ny = "America/New_York";
  assert.equal(time(ny, "2026-03-08T06:59").time, "01:59");
  assert.equal(time(ny, "2026-03-08T07:00").time, "03:00");
  assert.notEqual(
    time(ny, "2026-11-01T05:30").offset,
    time(ny, "2026-11-01T06:30").offset,
  );
});
test("shared hours change when US and UK clocks move separately", () => {
  function shared(date, count) {
    const rows = ["Europe/London", "America/New_York", "Asia/Tokyo"]
      .slice(0, count)
      .map((z) => slots(z, Date.parse(date)));
    return rows[0].filter((_, i) => rows.every((r) => r[i])).length / 4;
  }
  assert.equal(shared("2026-03-01", 2), 3);
  assert.equal(shared("2026-03-15", 2), 4);
  assert.equal(shared("2026-04-01", 2), 3);
  assert.equal(shared("2026-04-01", 3), 0);
});
test("detour, blocked and zero-length routes", () => {
  for (const a of [true, false]) {
    assert.equal(solve(3, 3, 0, 2, new Set([1, 4]), a).path.length, 7);
    assert.equal(solve(3, 3, 0, 2, new Set([1, 4, 7]), a).path.length, 0);
    assert.deepEqual(solve(3, 3, 4, 4, new Set(), a).path, [4]);
  }
});
test("all 3 by 3 obstacle layouts agree and routes never cross walls or wrap", () => {
  for (let mask = 0; mask < 128; mask++) {
    const walls = new Set(
      Array.from({ length: 7 }, (_, i) => i + 1).filter(
        (i) => mask & (1 << (i - 1)),
      ),
    );
    const paths = [false, true].map((a) => solve(3, 3, 0, 8, walls, a).path);
    assert.equal(paths[0].length, paths[1].length);
    for (const path of paths)
      path.forEach((v, i) => {
        assert(!walls.has(v));
        const u = path[i - 1];
        if (i)
          assert.equal(
            Math.abs((v % 3) - (u % 3)) +
              Math.abs(Math.floor(v / 3) - Math.floor(u / 3)),
            1,
          );
      });
  }
});

test("UTC labels cover each minute and the final 24:00 boundary", () => {
  for (let minute = 0; minute < 1440; minute++) {
    const expected = new Date(minute * 60000).toISOString().slice(11, 16);
    assert.equal(formatMinutes(minute), expected);
  }
  assert.equal(formatMinutes(12.133333333333333 * 60), "12:08");
  assert.equal(formatMinutes((728 / 15) * 15), "12:08");
  assert.equal(formatMinutes(59.49), "00:59");
  assert.equal(formatMinutes(59.5), "01:00");
  assert.equal(formatMinutes(1440), "24:00");
});
