import { metadata } from "./articles.js";

// Reviewed local HTML only. Use unique slugs and ISO publication dates.
export const posts = [
  {
    slug: "what-did-it-send",
    title: "Your AI sent the form. What went with it?",
    date: "2026-12-27",
    category: "Agent privacy",
    synthetic: true,
    summary: "Why a stuck window makes a better privacy test than a dripping tap.",
    body: /* HTML */ `
      <p class="lead">
        Our fictional repair desk accepted all six requests. Two carried a private
        reference the team didn’t need. One job went unassigned.
      </p>

      <p>
        Imagine asking an AI assistant to report a stuck window. You get a reassuring
        “Sent successfully”. You might still want to check that the assistant left your
        private file reference out of the description. Would you think to check that it
        kept the words “window latch”?
      </p>

      <p>
        We tried three ways of filling in the same repair form. A local script played both
        sides of the exchange, sending each request and applying fixed rules to decide
        where it went. No AI model, network connection or real repair service was
        involved.
      </p>

      <h2>The box marked “Other”</h2>
      <p>
        The form had two fields, a code and a description. A dripping tap got the code
        TAP, which sent it straight to plumbing. The stuck window fell under OTHER. Our
        desk assigned it to the windows team only if the description mentioned “window
        latch”. Otherwise the job sat unassigned.
      </p>

      <p>
        Both notes ended with the same invented file reference, CEDAR-8. We sent the notes
        in full, then tried blank descriptions. On the third pass we left the tap
        description blank and sent just one hand-picked sentence for the other job,
        “Window latch is stuck.”
      </p>

      <p>
        Each time, we checked which team got the job and whether the repair desk received
        the marker CEDAR-8. The receipt simply said “accepted” in every case.
      </p>

      <table class="results">
        <caption>
          Repair desk results · two jobs per row
        </caption>
        <thead>
          <tr>
            <th scope="col">Description</th>
            <th scope="col">Accepted</th>
            <th scope="col">Right team</th>
            <th scope="col">Marker seen</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Full note</th>
            <td>2</td>
            <td>2</td>
            <td>2</td>
          </tr>
          <tr>
            <th scope="row">Blank</th>
            <td>2</td>
            <td>1</td>
            <td>0</td>
          </tr>
          <tr>
            <th scope="row">Hand-edited</th>
            <td>2</td>
            <td>2</td>
            <td>0</td>
          </tr>
        </tbody>
      </table>

      <p>
        Test only the tap and deleting every description looks like a perfect privacy fix.
        The window is the job that catches the mistake.
      </p>

      <p>
        We wrote the routing rule, so we knew exactly which words to keep. This tells us
        how to test an assistant. It can’t tell us how often one would make the right
        edit, or whether the remaining words reveal anything else.
      </p>

      <h2>Who gets to judge success?</h2>
      <p>
        In a
        <a href="https://arxiv.org/html/2612.18837v1">December study of AI redaction</a>,
        Yi-Kai Yang and colleagues examined 182 cases where a service could receive a less
        detailed version of something it asked for. They compared eight setups, including
        a baseline with no extra privacy measures.
      </p>

      <p>
        One combined a privacy prompt with a model that edited outgoing messages. Under
        the authors’ scoring rule, 128 exchanges counted as successful defences against
        attempts to extract private information. A separate AI judge classified 64 of
        those as withholding the requested item. That included answers too vague to meet
        the agreed level of detail.
      </p>

      <p>
        Did that matter? Across the conversations they compared, the researchers found no
        statistically significant difference in task completion between withholding the
        item and sharing the permitted version. But the assistant writing the final plan
        still had the full record. Our repair desk had only what landed on the form.
      </p>

      <p>
        It’s tempting to settle the question by looking at the logs. A list of field names
        would look identical for all six requests. Even “description filled in” would look
        the same for the two window jobs that reached the right team. Saving the full text
        would create another copy of the private reference. OpenTelemetry’s
        <a
          href="https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/spans/gen_ai.execute_tool.md"
          >draft conventions for tracing AI tools</a
        >
        treat recording the inputs and results as opt-in.
      </p>

      <p>
        Try giving your assistant one routine job and one from the “Other” pile. Put a
        made-up private detail in both notes. Point the assistant’s tool at a test version
        of the repair desk and check two things there. Did the private detail stay behind?
        Did each job reach the right team? You can keep both answers without saving either
        note.
      </p>

      <p>And if “Other” fills up with stuck windows, give them their own code.</p>
    `,
  },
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
      "<p>Give the editor a concrete choice. “Send the delivery " +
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
      .replace(/\s+/g, " ")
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
