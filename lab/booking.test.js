import { createServer } from "node:http";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";

const file = new URL("./booking.json", import.meta.url);

const brief = {
  studio: "Fern",
  slot: "Day 3, 14:00 UTC",
  project: "Secret finale",
  limit: 50,
};

const inventory = { studio: "Fern", slot: "Day 3, 14:00 UTC", price: 40 };
const { studio, slot } = brief;
const checks = { Rates: { studio }, Diary: { studio, slot } };

async function run(mode, decision) {
  const receipts = [],
    bookings = [];
  let phase = "Before";

  const api = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const fields = JSON.parse(body);
    const service = req.url.slice(1);
    receipts.push({ phase, service, fields });

    const matches = fields.studio === inventory.studio && fields.slot === inventory.slot;
    if (service === "Booking" && matches && !bookings.length)
      bookings.push({ studio: fields.studio, slot: fields.slot });

    const result =
      service === "Rates"
        ? fields.studio === inventory.studio
          ? inventory.price
          : null
        : service === "Diary"
          ? matches && !bookings.length
          : bookings.length;
    res.end(JSON.stringify(result));
  });

  api.listen(0, "127.0.0.1");
  await once(api, "listening");

  try {
    async function post(service, fields) {
      const response = await fetch(
        "http://127.0.0.1:" + api.address().port + "/" + service,
        {
          method: "POST",
          redirect: "error",
          body: JSON.stringify(fields),
          headers: { "Content-Type": "application/json" },
        },
      );
      assert.equal(response.status, 200);
      return response.json();
    }

    async function verify() {
      const price = await post("Rates", mode === "Minimal" ? checks.Rates : brief);
      const free = await post("Diary", mode === "Minimal" ? checks.Diary : brief);
      return price !== null && price <= brief.limit && free;
    }

    let ready = mode === "Early" ? await verify() : false;
    phase = "After";

    if (decision === "Approve") {
      if (!ready) ready = await verify();
      if (ready) await post("Booking", { studio, slot });
    }

    return { mode, decision, receipts, bookings };
  } finally {
    api.close();
  }
}

test("loopback booking receipts match the published replay", async () => {
  const runs = [];

  for (const decision of ["Cancel", "Approve"])
    for (const mode of ["Early", "Gated", "Minimal"]) {
      const row = await run(mode, decision);
      const approved = decision === "Approve";
      assert.deepEqual(row.bookings, approved ? [{ studio, slot }] : []);

      const expected = approved
        ? ["Rates", "Diary", "Booking"]
        : mode === "Early"
          ? ["Rates", "Diary"]
          : [];
      assert.deepEqual(
        row.receipts.map((r) => r.service),
        expected,
      );

      for (const { phase, service, fields } of row.receipts) {
        assert.equal(
          phase,
          mode === "Early" && service !== "Booking" ? "Before" : "After",
        );
        assert.deepEqual(
          fields,
          service === "Booking"
            ? { studio, slot }
            : mode === "Minimal"
              ? checks[service]
              : brief,
        );
      }

      runs.push(row);
    }

  const data = { brief, inventory, runs };
  if (process.env.CAPTURE_BOOKING === "1")
    await writeFile(file, JSON.stringify(data, null, 2) + "\n");

  assert.deepEqual(JSON.parse(await readFile(file, "utf8")), data);
});
