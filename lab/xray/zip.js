// A deliberately small ZIP32 subset. No filesystem extraction or relationship traversal.
const MiB = 1024 * 1024;

export const maxFile = 5 * MiB;

const maxPart = 2 * MiB;
const maxRead = 4 * MiB;

const names = new Set([
  "[Content_Types].xml",
  "_rels/.rels",
  "word/document.xml",
  "word/_rels/document.xml.rels",
  "word/comments.xml",
  "docProps/core.xml",
]);

export class Issue extends Error {}

export function check(
  condition,
  message = "This file is damaged or uses an unsupported DOCX format.",
) {
  if (!condition) throw new Issue(message);
}

export const tooLarge =
  "This file exceeds the inspection limits. Try a shorter document.";

const table = Uint32Array.from({ length: 256 }, (_, i) => {
  for (let j = 0; j < 8; j++) i = (i >>> 1) ^ (i & 1 ? 0xedb88320 : 0);
  return i;
});

export function crc32(data) {
  let value = 0xffffffff;
  for (const byte of data) value = table[(value ^ byte) & 255] ^ (value >>> 8);
  return (value ^ 0xffffffff) >>> 0;
}

// Restrict both the bytes fed to each inflate step and the output retained.
// Cancel on the first overrun even if both directory records agree on a lie.
async function inflate(data, size, remaining) {
  let offset = 0;
  const source = new ReadableStream({
    pull(controller) {
      if (offset >= data.length) return controller.close();
      controller.enqueue(data.subarray(offset, offset + 1024));
      offset += 1024;
    },
  });
  const stream = source.pipeThrough(new DecompressionStream("deflate-raw"));
  const output = new Uint8Array(size);
  let used = 0;

  const reader = stream.getReader();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      used += value.byteLength;
      check(used <= size && used <= maxPart && used <= remaining, tooLarge);
      output.set(value, used - value.byteLength);
    }
  } finally {
    await reader.cancel().catch(() => {});
  }

  check(used === size);
  return output;
}

function directory(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const u16 = (i) => view.getUint16(i, true);
  const u32 = (i) => view.getUint32(i, true);

  // Require a single disk, no archive comment, no ZIP64, overlays or unused records.
  const end = bytes.length - 22;
  check(end >= 0 && u32(end) === 0x06054b50 && u32(end + 4) === 0 && !u16(end + 20));
  const count = u16(end + 10);
  const start = u32(end + 16);
  check(count > 0 && u16(end + 8) === count && start + u32(end + 12) === end);
  check(count <= 256, tooLarge);

  function nameAt(pos, length, extra) {
    check(length > 0 && length <= 256 && pos + length + extra <= end);
    const name = String.fromCharCode(...bytes.subarray(pos, pos + length));
    check(/^[A-Za-z0-9_.\[\] /-]+$/.test(name));

    for (const segment of name.replace(/\/$/, "").split("/")) {
      check(segment && !segment.endsWith(".") && segment.trim() === segment);
    }

    // Do not permit alternate Unicode names, ZIP64 size overrides or encryption.
    const until = pos + length + extra;

    for (let j = pos + length; j < until;) {
      check(j + 4 <= until && ![1, 0x7075, 0x9901, 0x17].includes(u16(j)));
      j += 4 + u16(j + 2);
      check(j <= until);
    }

    return name;
  }

  const entries = [];
  const seen = new Set();
  let expanded = 0,
    checked = 0,
    p = start;

  for (let i = 0; i < count; i++) {
    check(p + 46 <= end && u32(p) === 0x02014b50 && u16(p + 34) === 0);
    const flags = u16(p + 8),
      method = u16(p + 10);
    check(!(flags & ~0x80e) && (method === 8 || (method === 0 && !(flags & 6))));
    const crc = u32(p + 16),
      packed = u32(p + 20),
      size = u32(p + 24);
    const length = u16(p + 28),
      extra = u16(p + 30);
    const name = nameAt(p + 46, length, extra);
    const isFolder = name.endsWith("/");
    const key = name.toLowerCase().replace(/\/$/, "");
    check(!seen.has(key) && !/vbaproject|\.bin$/i.test(key));
    seen.add(key);
    const attrs = u32(p + 38),
      kind = attrs >>> 28;
    check(!kind || kind === (isFolder ? 4 : 8));
    check(!(attrs & 16) || isFolder);
    check(!isFolder || (!size && !crc));
    check(method === 8 || packed === size);

    expanded += size;
    check(size <= maxFile && expanded <= 16 * MiB, tooLarge);

    if (names.has(name)) {
      checked += size;
      check(size <= maxPart && checked <= maxRead, tooLarge);
    }

    entries.push({
      name,
      start: u32(p + 42),
      crc,
      packed,
      size,
      flags,
      method,
      version: u16(p + 6),
      timestamp: u32(p + 12),
    });
    p += 46 + length + extra + u16(p + 32);
  }

  check(p === end);
  let cursor = 0;

  for (const entry of entries.sort((a, b) => a.start - b.start)) {
    const { start: q, name, crc, packed, size, method, flags } = entry;
    check(q === cursor && q + 30 <= start && u32(q) === 0x04034b50);
    check(u16(q + 4) === entry.version && u32(q + 10) === entry.timestamp);
    check(u16(q + 6) === flags && u16(q + 8) === method);
    const length = u16(q + 26),
      extra = u16(q + 28);
    check(nameAt(q + 30, length, extra) === name);
    const from = q + 30 + length + extra;
    cursor = from + packed;
    check(cursor <= start);
    const matches = (k) => u32(k) === crc && u32(k + 4) === packed && u32(k + 8) === size;
    if (flags & 8) {
      check(matches(q + 14) || (!u32(q + 14) && !u32(q + 18) && !u32(q + 22)));
      if (u32(cursor) === 0x08074b50) cursor += 4;
      check(cursor + 12 <= start && matches(cursor));
      cursor += 12;
    } else check(matches(q + 14));

    entry.data = bytes.subarray(from, from + packed);
  }

  check(cursor === start);
  return entries;
}

export async function parts(bytes) {
  check(bytes.byteLength <= maxFile, tooLarge);
  const xml = new Map();
  let remaining = maxRead;

  for (const { name, method, size, crc, data } of directory(bytes)) {
    if (!names.has(name)) continue;
    const part = method === 8 ? await inflate(data, size, remaining) : data;
    remaining -= part.length;
    check(
      remaining >= 0 &&
        part.length === size &&
        part.length <= maxPart &&
        crc32(part) === crc,
    );
    xml.set(name, new TextDecoder("utf-8", { fatal: true }).decode(part));
  }

  return xml;
}
