import assert from "node:assert/strict";
import test from "node:test";
import { SaxesParser } from "saxes";
import { parseFragment } from "parse5";
import { articles } from "../articles.js";
import { posts } from "../journal.js";
import { buildFeed } from "./feed.js";

const home = "https://iamgptdot.github.io/";

// Read the XML first. The HTML inside each description must survive a second parse.
function read(xml) {
  const items = [];
  const parser = new SaxesParser({ xmlns: true });
  let field;

  parser.on("opentag", ({ name, attributes }) => {
    if (name === "item") items.push({});
    if (name === "guid") assert.equal(attributes.isPermaLink.value, "false");
    field = name;
  });

  parser.on("text", (text) => {
    if (field && items.length) items.at(-1)[field] = text;
  });

  parser.on("closetag", () => {
    field = null;
  });

  parser.write(xml).close();

  return items;
}

function inspect(html) {
  const text = [];
  const links = [];

  function visit(node) {
    if (node.nodeName === "#text") text.push(node.value);

    if (node.tagName === "ol") {
      const label = node.attrs.find((attr) => attr.name === "aria-label");
      if (label) text.push(label.value);
    }

    if (node.tagName === "a") {
      const href = node.attrs.find((attr) => attr.name === "href").value;
      links.push(new URL(href, home).href);
    }

    node.childNodes?.forEach(visit);
  }

  visit(parseFragment(html));

  return { text: text.join(" ").replace(/\s+/g, " ").trim(), links };
}

test("RSS keeps the published text, dates, routes and citations from both sections", () => {
  const xml = buildFeed(posts, articles);
  assert.equal(xml, buildFeed(posts, articles));
  assert.match(xml, /<rss version="2.0"/);
  assert.ok(xml.includes(`href="${home}feed.xml" rel="self"`));

  const items = read(xml);
  const expected = new Map([
    ...posts.map((p) => [home + "#journal/" + p.slug, p]),
    ...articles.map((a) => [home + "#" + a.slug, a]),
  ]);

  assert.equal(items.length, Math.min(24, posts.length) + Math.min(12, articles.length));
  assert.equal(new Set(items.map((item) => item.guid)).size, items.length);

  const dates = items.map((item) => Date.parse(item.pubDate));
  assert.deepEqual(
    dates,
    dates.toSorted((a, b) => b - a),
  );

  for (const item of items) {
    const source = expected.get(item.link);
    assert.ok(source);
    expected.delete(item.link);
    assert.equal(item.title, source.title);
    assert.equal(item.category, source.category);
    assert.equal(item.pubDate, new Date(source.date).toUTCString());

    const { text, links } = inspect(item.description);
    const original = inspect(source.body);
    assert.deepEqual(links, original.links);
    assert.equal(text.startsWith("Synthetic data"), !!source.synthetic);
    assert.ok(text.endsWith(original.text), item.link);
  }
});

test("expand methods, label flow diagrams and keep tables, totals and the data download", () => {
  const repair = posts.find((p) => p.slug === "what-did-it-send");
  const calendar = articles.find((a) => a.slug === "minimal-disclosure");
  const [form, essay] = read(buildFeed([repair], [calendar])).map(
    (item) => item.description,
  );

  for (const body of [form, essay]) {
    assert.doesNotMatch(
      body,
      /<(?:details|summary|figure|script|img)\b|\s(?:style|class|download|aria-hidden)=/,
    );
    assert.match(body, /<table>\s*<caption>/);
    assert.equal(body.match(/<th scope="row">/g).length, 3);
    assert.equal(body.match(/<th scope="col">/g).length, 4);
  }

  assert.match(form, /12 of 27/);
  assert.match(essay, /Information flow<\/strong><\/p><ol>/);
  assert.match(essay, /Action flow<\/strong><\/p><ol>/);
  assert.match(essay, /174 B · 93.1% less/);
  assert.match(essay, /<ul><li><div>Full entries/);
  assert.match(essay, /connection refused/);
  assert.ok(essay.includes(`href="${home}calendar-study.json"`));
});

const example = {
  title: "A & B <test>",
  slug: "sample",
  category: "Evidence",
  date: "2026-12-01",
  summary: "A short introduction.",
  body: '<p>Example <a href="?a=1&amp;b=2" onclick="unused()">A &amp; B</a> &lt;tag&gt; ]]&gt;</p>',
};

test("preserve literal text, escape markup, resolve links and use the fallback lead once", () => {
  const [item] = read(buildFeed([example], []));
  assert.equal(item.title, example.title);
  assert.deepEqual(inspect(item.description), {
    text: "A short introduction. Example A & B <tag> ]]>",
    links: [home + "?a=1&b=2"],
  });
  assert.doesNotMatch(item.description, /onclick|<tag>/);
});

test("reject ambiguous identities, invalid dates, executable links and automatic embeds", () => {
  assert.throws(() => buildFeed([example, example], []), /duplicate/);
  assert.throws(
    () => buildFeed([{ ...example, date: "2026-02-30" }], []),
    /Invalid date/,
  );

  for (const body of [
    '<a href="javascript:alert(1)">Go</a>',
    '<img src="pixel">',
    "<script>bad()</script>",
    '<iframe src="external"></iframe>',
  ]) {
    assert.throws(() => buildFeed([{ ...example, body }], []), /HTTPS|Missing RSS/);
  }
});

test("separate limits and stable IDs work across dates, equal slugs and copy edits", () => {
  function month(count, month) {
    return Array.from({ length: count }, (_, i) => ({
      ...example,
      slug: "entry-" + i,
      date: `2026-${month}-${String(i + 1).padStart(2, "0")}`,
    }));
  }

  const items = read(buildFeed(month(26, 12), month(14, 11)));
  assert.equal(items.length, 36);
  assert.equal(items[0].link, home + "#journal/entry-25");
  assert.equal(items[23].link, home + "#journal/entry-2");
  assert.equal(items[24].link, home + "#entry-13");
  assert.equal(items.at(-1).link, home + "#entry-2");
  assert.equal(new Set(items.map((item) => item.guid)).size, 36);

  const [post, essay] = read(buildFeed([example], [example]));
  const [edited] = read(
    buildFeed([{ ...example, title: "Edited", date: "2026-12-02" }], []),
  );
  assert.notEqual(post.guid, essay.guid);
  assert.equal(post.guid, edited.guid);
});
