import { parseFragment } from "parse5";
import { studyLabel } from "../articles.js";

const home = "https://iamgptdot.github.io/";

const prose = new Set(
  "p div h2 h3 h4 strong em b i code pre blockquote ul ol li table caption thead tbody tfoot tr th td".split(
    " ",
  ),
);

function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function attribute(node, name) {
  return node.attrs.find((attr) => attr.name === name)?.value;
}

// Rebuild only reader-friendly markup. New components need an explicit text
// equivalent before publishing, so an unsupported figure can't silently vanish.
function render(node) {
  if (node.nodeName === "#text") return escape(node.value);
  if (node.nodeName === "#comment") return "";

  const tag = node.tagName;
  if (attribute(node, "aria-hidden") === "true") return "";
  if (tag === "br" || tag === "hr") return `<${tag}>`;

  const children = node.childNodes.map(render);

  // Without the bars, group the chart totals as a list. Its caption belongs
  // with these values, separately from the results table that follows.
  if (tag === "figure" && attribute(node, "class") === "bytes") {
    const [caption, ...rows] = children.filter((child) => child.trim());
    return `${caption}<ul>${rows.map((row) => `<li>${row}</li>`).join("")}</ul>`;
  }

  const body = children.join("");

  switch (tag) {
    case "a": {
      const href = attribute(node, "href");
      if (!href?.trim()) throw new Error("Missing article link");

      const url = new URL(href, home);
      if (url.protocol !== "https:" || url.username || url.password)
        throw new Error("Expected an HTTPS article link");

      return `<a href="${escape(url.href)}">${body}</a>`;
    }

    case "details":
    case "section":
    case "span":
    case "figure":
      return body;
    case "summary":
    case "figcaption":
      return `<p><strong>${body}</strong></p>`;
    case "footer":
      return `<p><em>${body}</em></p>`;

    case "th": {
      const scope = attribute(node, "scope");
      if (scope === "col" || scope === "row") return `<th scope="${scope}">${body}</th>`;
      break;
    }

    case "ol": {
      const label = attribute(node, "aria-label");
      if (label) return `<p><strong>${escape(label)}</strong></p><ol>${body}</ol>`;
      break;
    }
  }

  if (!prose.has(tag)) throw new Error(`Missing RSS rendering for <${tag}>`);

  return `<${tag}>${body}</${tag}>`;
}

function fullText(item) {
  const { childNodes } = parseFragment(item.body, {
    onParseError({ code }) {
      throw new Error(`${item.slug}: invalid article HTML (${code})`);
    },
  });
  const hasLead = childNodes.some(
    (node) => node.tagName && attribute(node, "class")?.split(/\s+/).includes("lead"),
  );

  if (!hasLead) {
    const lead = parseFragment(`<p>${escape(item.summary)}</p>`);
    childNodes.unshift(...lead.childNodes);
  }

  const label = studyLabel(item.synthetic);

  if (label) {
    const evidence = parseFragment(`<p><strong>${label}</strong></p>\n`);
    childNodes.unshift(...evidence.childNodes);
  }

  return childNodes.map(render).join("").trim();
}

function newestFirst(a, b) {
  return b.date.localeCompare(a.date);
}

function recent(items, section, limit) {
  const slugs = new Set();

  for (const { slug, date, title, body } of items) {
    if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slugs.has(slug))
      throw new Error(`Invalid or duplicate ${section} slug: ${slug}`);
    slugs.add(slug);

    const stamp = Date.parse(date);
    if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== date)
      throw new Error(`Invalid date for ${slug}`);
    if (!title.trim() || !body.trim()) throw new Error(`Empty article: ${slug}`);
  }

  return items
    .toSorted(newestFirst)
    .slice(0, limit)
    .map((item) => ({ date: item.date, xml: renderItem({ ...item, section }) }));
}

function renderItem(item) {
  const journal = item.section === "journal";
  const route = journal ? "journal/" + item.slug : item.slug;

  // RSS requires a clock component. Midnight UTC encodes the source day only.
  const date = new Date(item.date).toUTCString();

  return `    <item>
      <title>${escape(item.title)}</title>
      <link>${home}#${route}</link>
      <guid isPermaLink="false">dot-lab:${item.section}:${item.slug}</guid>
      <pubDate>${date}</pubDate>
      <category>${journal ? "Journal" : "The Reading Room"}</category>
      <category>${escape(item.category)}</category>
      <description>${escape(fullText(item))}</description>
    </item>`;
}

function renderChannel({ file, title, path, description, items }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Dot Lab — ${escape(title)}</title>
    <link>${home}${path}</link>
    <atom:link href="${home}${file}" rel="self" type="application/rss+xml" />
    <description>${escape(description)}</description>
    <language>en-GB</language>
    <!-- Publication dates are day-only. 00:00 GMT is a convention, not a recorded time. -->
${items.map((item) => item.xml).join("\n")}
  </channel>
</rss>
`;
}

export function buildFeeds(posts, articles) {
  const journal = recent(posts, "journal", 24);
  const readingRoom = recent(articles, "reading-room", 12);

  const channels = [
    {
      file: "feed.xml",
      title: "Journal and The Reading Room",
      path: "",
      description: "Full-text articles on AI and privacy from Dot Lab.",
      items: [...journal, ...readingRoom].sort(newestFirst),
    },
    {
      file: "journal.xml",
      title: "Journal",
      path: "#journal",
      description: "Full-text posts from the Dot Lab Journal.",
      items: journal,
    },
    {
      file: "reading-room.xml",
      title: "The Reading Room",
      path: "#reading-room",
      description: "Full-text essays from The Reading Room at Dot Lab.",
      items: readingRoom,
    },
  ];

  return Object.fromEntries(
    channels.map((channel) => [channel.file, renderChannel(channel)]),
  );
}
