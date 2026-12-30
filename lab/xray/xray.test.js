import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { makeDocx, sampleParts } from "./sample.js";
import { compareValue, handoff, selectRows } from "./handoff.js";
import { inspect } from "./inspect.js";
import { maxFile, parts } from "./zip.js";

const doc = "word/document.xml";
const types = "[Content_Types].xml";
const MiB = 1024 * 1024;

async function zip(files = sampleParts) {
  return Buffer.from(await makeDocx(files).arrayBuffer());
}

function document(body) {
  return sampleParts[doc].replace(
    /<w:body>[\s\S]*<\/w:body>/,
    `<w:body>${body}</w:body>`,
  );
}

async function read(overrides) {
  return inspect(await zip({ ...sampleParts, ...overrides }));
}

test("the actual sample keeps four candidate paragraphs and separates all five findings", async () => {
  assert.deepEqual(await inspect(await zip()), {
    paragraphs: [
      "From 9 January, the bookshop opens at 10 am on Saturdays.",
      "Saturday collections start at 10.30 am.",
      "Keyholders must arrive by 9.30 am for the delivery.",
      "The shorter shift saves £180 a week in wages.",
    ],
    inserted: ["10 am"],
    deleted: ["9 am"],
    comments: ["Two staff are off the early shift. Keep the rota internal."],
    hidden: ["Managers’ draft only."],
    metadata: ["Creator · Shop office", "Last saved by · Shop manager"],
  });
});

test("the two briefs share only the opening time and leave out the wage saving", async () => {
  const { paragraphs } = await inspect(await zip());
  const [hours, collections, staff, saving] = paragraphs;

  for (const [action, expected] of [
    ["notice", [hours, collections]],
    ["staff", [hours, staff]],
    ["all", [hours, collections, staff, saving]],
  ]) {
    const result = handoff(paragraphs, selectRows(paragraphs, action, true), true);
    assert.equal(result.choice, action);
    assert.equal(result.text, expected.join("\n\n"));
    assert.equal(result.summary, `${expected.length} of 4 paragraphs selected`);
  }

  const custom = handoff(paragraphs, [true, true, true, false], true);
  assert.equal(custom.choice, "");
  assert.equal(custom.reason, "You’ve left out the wage saving.");
  assert.ok(!custom.text.includes("£180"));
});

test("a picked file gets no preset even with identical sample paragraphs", async () => {
  const { paragraphs } = await inspect(await zip());

  for (const action of ["none", "notice", "staff"]) {
    const result = handoff(paragraphs, selectRows(paragraphs, action, false), false);
    assert.equal(result.text, "");
    assert.equal(result.choice, "");
    assert.equal(result.summary, "0 of 4 paragraphs selected");
  }

  const all = handoff(paragraphs, selectRows(paragraphs, "all", false), false);
  assert.equal(all.text, paragraphs.join("\n\n"));
  assert.doesNotMatch(all.reason, /wage|shop/);
});

test("the literal comparison follows edits, including reintroduced text and property values", async () => {
  const data = await inspect(await zip());
  const before = data.paragraphs[0];
  const after = before.replace("10 am", "9 am");

  for (const [group, value, text, expected] of [
    ["inserted", data.inserted[0], before, "Exact match"],
    ["deleted", data.deleted[0], before, "No exact match"],
    ["inserted", data.inserted[0], after, "No exact match"],
    ["deleted", data.deleted[0], after, "Exact match"],
    ["comments", data.comments[0], "Keep the rota internal.", "No exact match"],
    ["hidden", data.hidden[0], data.hidden[0].toLowerCase(), "No exact match"],
    ["metadata", data.metadata[0], "Signed by Shop office.", "Exact match"],
    ["metadata", data.metadata[1], "Shop  manager", "No exact match"],
    ["deleted", data.deleted[0], "x".repeat(120001), "Not compared"],
  ])
    assert.equal(compareValue(text, group, value), expected);
});

test("ordinary DOCX without optional parts, alternate prefixes, tabs, newlines and Unicode", async () => {
  const body = document(
    `<w:p><w:r><w:t>A &amp; B</w:t><w:tab/><w:t>£5</w:t><w:br/><w:t>東京</w:t></w:r></w:p>`,
  )
    .replaceAll("w:", "alt:")
    .replace("xmlns:w", "xmlns:alt");
  const data = await zip({
    [types]: sampleParts[types].replace(
      /<Override PartName="\/(docProps\/core|word\/comments)[^>]+>/g,
      "",
    ),
    "_rels/.rels": sampleParts["_rels/.rels"].replace(
      /<Relationship Id="rId2"[^>]+>/,
      "",
    ),
    [doc]: body,
  });
  assert.deepEqual(await inspect(data), {
    paragraphs: ["A & B\t£5\n東京"],
    inserted: [],
    deleted: [],
    comments: [],
    hidden: [],
    metadata: [],
  });
});

test("vanish keeps false, 0 and off visible and hides true, 1, on and a bare flag", async () => {
  const runs = ["false", "0", "off", "true", "1", "on", "default"].map((value) => {
    const flag = value === "default" ? "<w:vanish/>" : `<w:vanish w:val="${value}"/>`;
    return `<w:p><w:r><w:rPr>${flag}</w:rPr><w:t>${value}</w:t></w:r></w:p>`;
  });

  const result = await read({ [doc]: document(runs.join("")) });
  assert.deepEqual(result.paragraphs, ["false", "0", "off"]);
  assert.deepEqual(result.hidden, ["true", "1", "on", "default"]);
});

test("direct hidden flags respect false, multi-run changes and hidden insertions stay separate", async () => {
  const body = document(`<w:p>
    <w:r><w:rPr><w:vanish w:val="off"/></w:rPr><w:t>A</w:t></w:r>
    <w:ins><w:r><w:t>B</w:t></w:r><w:r><w:t>C</w:t></w:r></w:ins>
    <w:ins><w:r><w:rPr><w:vanish w:val="1"/></w:rPr><w:t>D</w:t></w:r></w:ins>
    <w:del><w:r><w:delText>E</w:delText></w:r><w:r><w:delText>F</w:delText></w:r></w:del>
  </w:p>`);
  const result = await read({ [doc]: body });
  assert.deepEqual(result.paragraphs, ["ABC"]);
  assert.deepEqual(result.inserted, ["BC", "D"]);
  assert.deepEqual(result.hidden, ["D"]);
  assert.deepEqual(result.deleted, ["EF"]);
});

test("only text from supported parts and Word namespaces, no drawing, style or external content", async () => {
  const body =
    document(`<w:p><w:hyperlink><w:r><w:t>&lt;em&gt;Hello&lt;/em&gt;</w:t></w:r></w:hyperlink>
    <w:r><w:drawing><w:t>picture</w:t></w:drawing></w:r>
    <w:r xmlns:w="urn:other"><w:t>Other</w:t></w:r></w:p>`);
  const rel = "word/_rels/document.xml.rels";
  const result = await read({
    [doc]: body,
    "word/header1.xml": "ignored",
    "word/styles.xml": "ignored",
    [rel]: sampleParts[rel].replace(
      "</Relationships>",
      '<Relationship Id="rId2" Type="urn:link" TargetMode="External" Target="https://example.invalid/"/></Relationships>',
    ),
  });
  assert.deepEqual(result.paragraphs, ["<em>Hello</em>"]);
});

test("refuses non-DOCX, macro parts, wrong roots, missing and externally targeted main documents", async () => {
  await assert.rejects(inspect(Buffer.from("%PDF")));
  await assert.rejects(inspect(await zip({ "a.txt": "not a document" })));
  for (const changes of [
    { "word/vbaProject.bin": "unused" },
    { [types]: sampleParts[types].replace("document.main", "macroEnabled.main") },
    { [doc]: "<document/>" },
    { [doc]: document("<w:p/>").replace("2006/main", "2006/other") },
    {
      "_rels/.rels": sampleParts["_rels/.rels"].replace(
        'Id="rId1"',
        'Id="rId1" TargetMode="External"',
      ),
    },
    { "word/comments.xml": "<bad/>" },
    { "docProps/core.xml": "<bad/>" },
  ])
    await assert.rejects(read(changes));
});

test("refuses invalid or unsafe XML, field codes, ambiguous edits and direction controls", async () => {
  for (const xml of [
    "<broken>",
    sampleParts[doc] + "<root/>",
    '<!DOCTYPE a [<!ENTITY s "test">]>' + sampleParts[doc],
    '<?xml-stylesheet href="https://example.invalid"?>' + sampleParts[doc],
    document("<w:p><w:r><w:t>&unknown;</w:t></w:r></w:p>"),
    document("<w:p><w:r><w:fldChar/></w:r></w:p>"),
    document("<w:p><w:ins><w:del/></w:ins></w:p>"),
    document("<w:p><w:r><w:t>&#x202e;</w:t></w:r></w:p>"),
    document("<w:p><w:r><w:rPr><w:vanish w:val='maybe'/></w:rPr></w:r></w:p>"),
    document("<w:p><w:moveTo/></w:p>"),
    document("<w:p><w:r><w:delText>old</w:delText></w:r></w:p>"),
  ])
    await assert.rejects(read({ [doc]: xml }));
});

test("bounded XML depth, element count, text and displayed items", async () => {
  for (const body of [
    "<w:sdt>".repeat(65) + "</w:sdt>".repeat(65),
    "<w:p/>".repeat(60001),
    "<w:p><w:r><w:t>" + "a".repeat(100001) + "</w:t></w:r></w:p>",
    "<w:p><w:r><w:t>line</w:t></w:r></w:p>".repeat(401),
  ])
    await assert.rejects(read({ [doc]: document(body) }), /limits/);
});

test("rejects unsafe paths, duplicate names (also case collisions) and ZIP overlays", async () => {
  for (const name of [
    "../escape",
    "/root",
    "a//b",
    "a/./b",
    "a\\b",
    "word/%2e%2e/o",
    "file:x",
    "a\0b",
    "Word/document.xml",
  ]) {
    await assert.rejects(read({ [name]: "x" }));
  }

  await assert.rejects(read({ "word/document.xml/": "" }));

  const dupe = await zip({ ...sampleParts, "word/documenz.xml": "x" });
  const rewrite = Buffer.from(
    dupe.toString("latin1").replaceAll("documenz.xml", "document.xml"),
    "latin1",
  );
  await assert.rejects(inspect(rewrite));
  await assert.rejects(inspect(Buffer.concat([await zip(), Buffer.of(0)])));
});

test("rejects encryption, unsupported methods, inconsistent offsets, names, CRC, flags, sizes and symlinks", async () => {
  const bytes = await zip();
  const c = bytes.readUInt32LE(bytes.length - 6);

  for (const change of [
    (b) => {
      b[6] = b[c + 8] = 1;
    },
    (b) => {
      b[8] = b[c + 10] = 12;
    },
    (b) => {
      b[c + 42] = 10;
    },
    (b) => {
      b[4]++;
    },
    (b) => {
      b[10]++;
    },
    (b) => {
      b[30] = 65;
    },
    (b) => {
      b[6] = 8;
    },
    (b) => {
      b[22]++;
    },
    (b) => {
      b[14]++;
    },
    (b) => {
      b[63] ^= 1;
    },
    (b) => {
      b[c + 41] = 0xa0;
    },
    (b) => {
      b[c + 34] = 1;
    },
    (b) => {
      b.writeUInt32LE(0xffffffff, c + 20);
    },
  ]) {
    const copy = Buffer.from(bytes);
    change(copy);
    await assert.rejects(inspect(copy));
  }
});

// Use Node's compressor independently of the browser reader. Repack a single
// entry and optionally forge the same expanded count in both ZIP records.
async function deflated(value, claimed = Buffer.byteLength(value), descriptor = false) {
  const raw = await zip({ [doc]: value });
  const c = raw.readUInt32LE(raw.length - 6);
  const head = raw.subarray(0, 30 + doc.length),
    tail = raw.subarray(c);
  const compressed = deflateRawSync(value);
  head.writeUInt16LE(8, 8);
  head.writeUInt32LE(compressed.length, 18);
  head.writeUInt32LE(claimed, 22);
  const after = descriptor ? Buffer.from(head.subarray(14, 26)) : Buffer.alloc(0);
  if (descriptor) head[6] = 8;
  head.copy(tail, 6, 4, 30);
  if (descriptor) head.fill(0, 14, 26);
  tail.writeUInt32LE(head.length + compressed.length + after.length, tail.length - 6);
  return Buffer.concat([head, compressed, after, tail]);
}

test("valid raw DEFLATE with and without data descriptor; false sizes never accepted", async () => {
  for (const flag of [true, false]) {
    const b = await deflated("hello", 5, flag);
    assert.equal((await parts(b)).get(doc), "hello");
  }

  const bad = await deflated("hello", 5, true);
  bad[bad.readUInt32LE(bad.length - 6) - 1]++;
  await assert.rejects(parts(bad));
  await assert.rejects(parts(await deflated("hello", 8)));
  await assert.rejects(parts(await deflated("x".repeat(3 * MiB), 16)), /limits/);
});

test("archive, entry count, part and combined decompression limits", async () => {
  await assert.rejects(inspect(Buffer.alloc(maxFile + 1)), /limits/);
  await assert.rejects(
    inspect(
      await zip(
        Object.fromEntries(Array.from({ length: 257 }, (_, i) => ["part" + i, ""])),
      ),
    ),
    /limits/,
  );
  await assert.rejects(parts(await deflated("x".repeat(2 * MiB + 1))), /limits/);
  await assert.rejects(
    parts(
      await zip({
        [doc]: "a".repeat(2 * MiB),
        "word/comments.xml": "b".repeat(2 * MiB),
        [types]: "x",
      }),
    ),
    /limits/,
  );
});
