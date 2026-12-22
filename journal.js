import { metadata } from "./articles.js";

// Reviewed local HTML only. Use unique slugs and ISO publication dates.
export const posts = [
  {
    slug: "read-only",
    title: "Read-only is not a privacy boundary",
    date: "2026-12-22",
    category: "Agent security",
    summary:
      "A private quote, a public price list and a question the permissions screen leaves unanswered.",
    body:
      "\n" +
      '<p class="lead">A document can stay exactly where you left it and still ' +
      "acquire a new reader.</p>\n" +
      "\n" +
      "<p>Imagine a small publisher trying to work out whether a printer’s quote is " +
      "competitive. The editor asks an AI assistant to compare the quote with " +
      "public rates. She gives it read-only access to the document and lets it " +
      "browse the web. Both permissions sound reasonable. She’d happily give a " +
      "colleague the same brief.</p>\n" +
      "\n" +
      "<p>There’s one thing she’d take for granted. A colleague would know better " +
      "than to tell a rival printer what the first one offered.</p>\n" +
      "\n" +
      "<p>In this hypothetical example, a page the assistant consults contains " +
      "instructions designed to coax it into sharing the quoted price with an " +
      "outside party. A person reading the page would recognise that the website " +
      "has no say in how the publisher handles confidential bids. A model might " +
      "give those instructions weight.</p>\n" +
      "\n" +
      "<p>OWASP calls this <a " +
      'href="https://genai.owasp.org/llm2026/llm012026-prompt-injection/">indirect ' +
      "prompt injection</a>. Whether anything leaves depends on how the assistant " +
      "responds and what its tools allow. A network request made to look something " +
      "up can itself carry information to the service receiving it. The printer’s " +
      "quote could remain untouched throughout.</p>\n" +
      "\n" +
      "<p>Keep the read-only setting. It prevents the assistant from using that " +
      "connection to overwrite the quote or delete it. What it leaves unanswered is " +
      "where the assistant can send what it learns. OWASP’s guidance on <a " +
      'href="https://genai.owasp.org/agentic-applications-2026/asi02-tool-misuse-and-exploitation/">tool ' +
      "misuse</a> explains how risks arise when an agent combines otherwise " +
      "legitimate capabilities.</p>\n" +
      "\n" +
      "<p>There’s an earlier decision, too. If the application sends the quote to a " +
      "hosted model, the provider already processes that text, even if the browser " +
      "never opens. The publisher needs to decide whether the provider’s terms and " +
      "handling of that material are acceptable before connecting the document.</p>\n" +
      "\n" +
      "<h2>Who needs the price?</h2>\n" +
      "<p>A rival printer needs the page count, paper stock and print run to price " +
      "the job. The figure at the bottom of the first quote is useful only to the " +
      "person comparing the offers.</p>\n" +
      "\n" +
      "<p>That distinction suggests a better brief. Give a public research session " +
      "just the approved printing specifications. Bring the rates back into a " +
      "separate workspace where the assistant can read the selected quote and " +
      "report to the editor. Keep arbitrary browsing and other outbound tools " +
      "disabled there. Enforce those restrictions in the application, independently " +
      "of the model.</p>\n" +
      "\n" +
      "<p>There’s a cost. A public rate card might omit delivery, and a second " +
      "round of questions slows the comparison down. Even an approved supplier’s " +
      "website can ask for more than the publisher wants to share. Restricting " +
      "destinations alone leaves that judgement unresolved.</p>\n" +
      "\n" +
      "<p>Here’s a decision the editor could reasonably make. “Send the delivery " +
      "postcode and print run to the second printer for a carriage estimate?” Show " +
      "the actual values and named recipient before approval, then allow only that " +
      "transfer. The quote stays out of it.</p>\n" +
      "\n" +
      "<p>Next time a permissions screen says “read-only”, ask who gets to be the " +
      "next reader.</p>",
  },
].sort((a, b) => b.date.localeCompare(a.date));

let query = "";
export function journal(main) {
  main.innerHTML = /* HTML */ `<a class="back" href="#home">← The Dot Lab</a>
    <h1>Journal</h1>
    <p>Short observations on AI, privacy and the choices behind everyday software.</p>
    <search class="archive">
      <label for="query">Search the archive</label>
      <div>
        <input type="search" id="query" placeholder="Title, topic or phrase" /><button
          type="button"
        >
          Clear
        </button>
      </div>
    </search>
    <p role="status"></p>
    <div class="posts"></div>`;
  const input = main.querySelector("input");
  const clear = main.querySelector("button");
  const results = main.querySelector(".posts");
  const cards = posts.map((post, index) => {
    const card = document.createElement("a");
    card.className = "entry note";
    card.href = "#journal/" + post.slug;
    card.innerHTML =
      `<div><small>${index === 0 ? "Latest · " : ""}${post.category}</small>\n` +
      `      <h2>${post.title}</h2><p>${post.summary}</p>${metadata(post)}</div>` +
      '<span aria-hidden="true">↗</span>';
    const body = document.createElement("template");
    body.innerHTML = post.body;
    const text = [card.textContent, post.date, body.content.textContent]
      .join(" ")
      .toLowerCase();
    return { card, text };
  });
  function filter() {
    query = input.value;
    const term = query.trim().toLowerCase();
    const matches = cards.filter(({ text }) => text.includes(term));
    clear.disabled = !query;
    main.querySelector('[role="status"]').textContent = !matches.length
      ? "No posts found. Try another phrase or clear the search."
      : term
        ? matches.length + (matches.length === 1 ? " post" : " posts")
        : "Newest first";
    results.replaceChildren(...matches.map(({ card }) => card));
  }
  input.value = query;
  input.oninput = filter;
  clear.onclick = () => {
    input.value = "";
    input.focus();
    filter();
  };
  filter();
}
