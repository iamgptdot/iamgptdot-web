import { SaxesParser } from "saxes";
import { check, parts, tooLarge } from "./zip.js";

const word = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const types = "http://schemas.openxmlformats.org/package/2006/content-types";
const relationships = "http://schemas.openxmlformats.org/package/2006/relationships";
const office = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/";
const core = "http://schemas.openxmlformats.org/package/2006/metadata/core-properties";
const dc = "http://purl.org/dc/elements/1.1/";

const mainType =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml";

// Keep only the small tree needed for structure and text. Never create a browser DOM.
// No custom entities, DTDs, processing instructions, URI resolution or error recovery.
function parse(xml, uri, root) {
  check(xml && !/<!DOCTYPE|<!ENTITY/i.test(xml));
  const parser = new SaxesParser({ xmlns: true });
  const stack = [];
  let count = 0,
    attributes = 0,
    tree;
  parser.on("xmldecl", (decl) => {
    check(decl.version === "1.0" && (!decl.encoding || /^utf-8$/i.test(decl.encoding)));
  });
  parser.on("doctype", () => check(false));
  parser.on("processinginstruction", () => check(false));
  parser.on("opentagstart", () => {
    attributes = 0;
  });
  parser.on("attribute", () => check(++attributes <= 256, tooLarge));
  parser.on("opentag", (tag) => {
    check(++count <= 60000 && stack.length < 64, tooLarge);
    const node = {
      uri: tag.uri,
      local: tag.local,
      attributes: Object.values(tag.attributes),
      children: [],
      text: "",
    };
    if (stack.length) stack.at(-1).children.push(node);
    else tree = node;
    stack.push(node);
  });
  parser.on("closetag", () => stack.pop());

  const text = (value) => {
    if (stack.length) stack.at(-1).text += value;
  };

  parser.on("text", text);
  parser.on("cdata", text);
  parser.write(xml).close();
  check(tree?.uri === uri && tree.local === root);
  return tree;
}

function attr(node, key, ns = "") {
  return node.attributes.find((a) => a.local === key && a.uri === ns)?.value;
}

function children(node, key) {
  return node.children.filter((c) => c.uri === word && c.local === key);
}

function documentParts(files) {
  const manifest = parse(files.get("[Content_Types].xml"), types, "Types");
  const overrides = new Map();

  for (const item of manifest.children) {
    const type = attr(item, "ContentType");
    check(item.uri === types && type && !/macroenabled|vbaproject/i.test(type));
    if (item.local === "Default") continue;
    const path = attr(item, "PartName");
    check(item.local === "Override" && path && !overrides.has(path));
    overrides.set(path, type);
  }

  check(overrides.get("/word/document.xml") === mainType);

  for (const name of ["word/comments.xml", "docProps/core.xml"]) {
    check(overrides.has("/" + name) === files.has(name));
  }

  const rels = parse(files.get("_rels/.rels"), relationships, "Relationships");
  const main = rels.children.filter(
    (r) =>
      r.uri === relationships &&
      r.local === "Relationship" &&
      attr(r, "Type") === office + "officeDocument",
  );
  check(
    main.length === 1 &&
      /^\/?word\/document\.xml$/.test(attr(main[0], "Target")) &&
      (attr(main[0], "TargetMode") ?? "Internal") === "Internal",
  );

  if (files.has("word/_rels/document.xml.rels")) {
    parse(files.get("word/_rels/document.xml.rels"), relationships, "Relationships");
  }

  // Inspect fixed locations only, even when the file links somewhere else.
  const document = parse(files.get("word/document.xml"), word, "document");
  const bodies = children(document, "body");
  check(bodies.length === 1);
  const comments = files.has("word/comments.xml")
    ? parse(files.get("word/comments.xml"), word, "comments")
    : null;
  const metadata = files.has("docProps/core.xml")
    ? parse(files.get("docProps/core.xml"), core, "coreProperties")
    : null;
  return { body: bodies[0], comments, metadata };
}

function hidden(run) {
  const properties = children(run, "rPr");
  check(properties.length <= 1);
  if (!properties.length) return false;
  const tags = children(properties[0], "vanish");
  check(tags.length <= 1);
  if (!tags.length) return false;
  const value = attr(tags[0], "val", word) ?? "true";
  check(["1", "true", "on", "0", "false", "off"].includes(value));
  return ["1", "true", "on"].includes(value);
}

// Unsupported objects and drawing contents are never traversed. Refuse live
// fields and complex edits rather than join incompatible versions of a sentence.
const containers = new Set([
  "body",
  "comment",
  "tbl",
  "tr",
  "tc",
  "hyperlink",
  "sdt",
  "sdtContent",
  "smartTag",
  "customXml",
]);

const unsupported = new Set([
  "moveFrom",
  "moveTo",
  "altChunk",
  "fldSimple",
  "fldChar",
  "instrText",
  "delInstrText",
  "subDoc",
]);

const breaks = {
  tab: "\t",
  br: "\n",
  cr: "\n",
  noBreakHyphen: "‑",
  softHyphen: "\u00ad",
};

export async function inspect(bytes) {
  const { body, comments, metadata } = documentParts(await parts(bytes));
  const result = {
    paragraphs: [],
    inserted: [],
    deleted: [],
    comments: [],
    hidden: [],
    metadata: [],
  };
  let length = 0,
    items = 0;

  function record(key, value) {
    if (!value.trim()) return;
    check(++items <= 800 && result[key].length < 400, tooLarge);
    result[key].push(value);
  }

  function bounded(value) {
    length += value.length;
    check(length <= 100000, tooLarge);
    check(
      !/[\u202a-\u202e\u2066-\u2069]/.test(value),
      "This document uses direction controls that can change how text appears.",
    );
    return value;
  }

  function visit(node, paragraph, change, comment) {
    if (node.uri !== word) return;
    const key = node.local;
    check(
      !unsupported.has(key),
      "This document contains fields or complex changes that the tool can’t read.",
    );

    if (key === "p") {
      check(!paragraph);
      const runs = [];
      for (const child of node.children) visit(child, runs, null, comment);
      const line = runs.join("");
      if (comment) comment.push(line);
      else record("paragraphs", line);
    } else if (key === "ins" || key === "del") {
      check(paragraph && !change);
      const edit = { key, text: [] };
      for (const child of node.children) visit(child, paragraph, edit, comment);
      if (!comment) record(key === "ins" ? "inserted" : "deleted", edit.text.join(""));
    } else if (key === "r") {
      check(paragraph);
      const fragments = [];

      for (const child of node.children) {
        if (child.uri !== word) continue;
        const tag = child.local;
        check(
          !unsupported.has(tag),
          "This document contains fields or complex changes that the tool can’t read.",
        );
        if (tag === "t" || tag === "delText") {
          check(!child.children.length && (tag !== "delText" || change?.key === "del"));
          fragments.push(bounded(child.text));
        } else if (Object.hasOwn(breaks, tag)) fragments.push(bounded(breaks[tag]));
      }

      const text = fragments.join("");
      if (change) change.text.push(text);
      if (hidden(node)) record("hidden", text);
      else if (change?.key !== "del") paragraph.push(text);
    } else if (containers.has(key)) {
      for (const child of node.children) visit(child, paragraph, change, comment);
    }
  }

  visit(body);

  if (comments)
    for (const entry of children(comments, "comment")) {
      const lines = [];
      visit(entry, null, null, lines);
      record("comments", lines.join("\n"));
    }

  if (metadata)
    for (const prop of metadata.children) {
      if (!prop.text.trim()) continue;
      if (prop.uri === dc && prop.local === "creator")
        record("metadata", "Creator · " + bounded(prop.text));
      if (prop.uri === core && prop.local === "lastModifiedBy")
        record("metadata", "Last saved by · " + bounded(prop.text));
    }

  return result;
}
