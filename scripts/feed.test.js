import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SaxesParser } from "saxes";
import { parse, parseFragment } from "parse5";
import { articles } from "../articles.js";
import { posts } from "../journal.js";
import { buildFeeds } from "./feed.js";

const home = "https://iamgptdot.github.io/";

function combined(posts, articles) {
  return buildFeeds(posts, articles)["feed.xml"];
}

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
  const xml = combined(posts, articles);
  assert.equal(xml, combined(posts, articles));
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

test("discovery lists the combined feed first, followed by the two labelled section feeds", () => {
  const page = parse(readFileSync(new URL("../index.html", import.meta.url), "utf8"));
  const html = page.childNodes.find((node) => node.tagName === "html");
  const head = html.childNodes.find((node) => node.tagName === "head");
  const body = html.childNodes.find((node) => node.tagName === "body");
  const footer = body.childNodes.find((node) => node.tagName === "footer");
  const links = head.childNodes
    .filter((node) => node.tagName === "link")
    .map((node) => Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])))
    .filter((link) => link.rel === "alternate" && link.type === "application/rss+xml");

  const feeds = buildFeeds(posts, articles);
  assert.deepEqual(
    links.map((link) => link.href),
    ["/feed.xml", "/journal.xml", "/reading-room.xml"],
  );

  assert.ok(
    footer.childNodes.some(
      (node) =>
        node.tagName === "a" &&
        node.attrs.some(({ name, value }) => name === "href" && value === "/feed.xml"),
    ),
  );

  for (const { href, title } of links) {
    const file = href.slice(1);
    assert.ok(
      feeds[file].includes(`<title>${title.replace(" (full text)", "")}</title>`),
    );
    assert.ok(
      feeds[file].includes(
        `<atom:link href="${home}${file}" rel="self" type="application/rss+xml" />`,
      ),
    );
  }
});

test("section feeds keep exactly the corresponding combined items, including IDs and full HTML", () => {
  const feeds = buildFeeds(posts, articles);
  const all = read(feeds["feed.xml"]);

  for (const section of ["journal", "reading-room"]) {
    const xml = feeds[section + ".xml"];
    const items = read(xml);
    assert.ok(xml.includes(`<link>${home}#${section}</link>`));
    assert.ok(items.length > 0);
    assert.deepEqual(
      items,
      all.filter((item) => item.guid.startsWith("dot-lab:" + section + ":")),
    );
    assert.equal(new Set(items.map((item) => item.guid)).size, items.length);
  }
});

test("expand methods, label flow diagrams and keep tables, totals and the data download", () => {
  const repair = posts.find((p) => p.slug === "what-did-it-send");
  const calendar = articles.find((a) => a.slug === "minimal-disclosure");
  const [form, essay] = read(combined([repair], [calendar])).map(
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

test("adding a post or essay only changes its own feed and the combined feed", () => {
  const next = { ...example, slug: "next", date: "2026-12-02" };
  const before = buildFeeds([example], [example]);

  for (const section of ["journal", "reading-room"]) {
    const journal = section === "journal";
    const after = buildFeeds(
      journal ? [example, next] : [example],
      journal ? [example] : [example, next],
    );
    const other = journal ? "reading-room.xml" : "journal.xml";
    assert.equal(after[other], before[other]);

    const items = read(after[section + ".xml"]);
    assert.deepEqual(
      items.map((item) => item.guid),
      [`dot-lab:${section}:next`, `dot-lab:${section}:sample`],
    );
    assert.deepEqual(read(after["feed.xml"]), [items[0], ...read(before["feed.xml"])]);
  }
});

test("preserve literal text, escape markup, resolve links and use the fallback lead once", () => {
  const [item] = read(combined([example], []));
  assert.equal(item.title, example.title);
  assert.deepEqual(inspect(item.description), {
    text: "A short introduction. Example A & B <tag> ]]>",
    links: [home + "?a=1&b=2"],
  });
  assert.doesNotMatch(item.description, /onclick|<tag>/);
});

test("reject ambiguous identities, invalid dates, executable links and automatic embeds", () => {
  assert.throws(() => combined([example, example], []), /duplicate/);
  assert.throws(() => combined([{ ...example, date: "2026-02-30" }], []), /Invalid date/);

  for (const body of [
    '<a href="javascript:alert(1)">Go</a>',
    '<img src="pixel">',
    "<script>bad()</script>",
    '<iframe src="external"></iframe>',
  ]) {
    assert.throws(() => combined([{ ...example, body }], []), /HTTPS|Missing RSS/);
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

  const feeds = buildFeeds(month(26, 12), month(14, 11));
  const items = read(feeds["feed.xml"]);
  assert.deepEqual(read(feeds["journal.xml"]), items.slice(0, 24));
  assert.deepEqual(read(feeds["reading-room.xml"]), items.slice(24));
  assert.equal(items.length, 36);
  assert.equal(items[0].link, home + "#journal/entry-25");
  assert.equal(items[23].link, home + "#journal/entry-2");
  assert.equal(items[24].link, home + "#entry-13");
  assert.equal(items.at(-1).link, home + "#entry-2");
  assert.equal(new Set(items.map((item) => item.guid)).size, 36);

  const [post, essay] = read(combined([example], [example]));
  const [edited] = read(
    combined([{ ...example, title: "Edited", date: "2026-12-02" }], []),
  );
  assert.notEqual(post.guid, essay.guid);
  assert.equal(post.guid, edited.guid);
});
