import { metadata } from "./articles.js";

// Reviewed local HTML only. Use unique slugs and ISO publication dates.
export const posts = [
  {
    slug: "what-did-it-send",
    title: "Your AI sent the form. What went with it?",
    date: "2026-12-27",
    category: "Agent privacy",
    synthetic: true,
    summary:
      "An assistant files a repair request. Can the contractor send the right team without seeing a confidential project code?",
    body: /* HTML */ `
      <p class="lead">
        Imagine you’re closing up the office and a window won’t shut. You ask your AI
        assistant to report the fault to the contractor who handles repairs.
      </p>
      <p>
        The assistant can read your internal maintenance log. Your team puts a project
        code at the end of each fault description so accounts can charge the work to the
        right budget. This time the code identifies a confidential project. The contractor
        needs the fault description, but only your colleagues need the code.
      </p>
      <p>
        “Sent successfully,” says the assistant. Did it copy the whole entry, code and
        all? If it left the description blank to keep the code private, how will the
        contractor know who to send?
      </p>

      <h2>The box marked “Other”</h2>
      <p>
        We tried three ways of reporting two faults to a fictional repair desk. Alongside
        the window we included a much simpler job, a dripping tap. A local script sent all
        six requests and applied fixed rules at the desk. No AI model, network connection
        or real contractor took part.
      </p>
      <p>
        The form asked for a category and a description. Choosing TAP was enough to send a
        plumber. There was no category for windows, so that job went under OTHER. That’s
        where the description mattered. The desk would assign the job to the windows team
        only if it found the words “window latch”.
      </p>
      <p>
        Both notes ended with the invented code CEDAR-8. We copied each note in full, then
        tried leaving both descriptions blank. On the last pass we kept the tap
        description empty. For the window we wrote “Window latch is stuck.”
      </p>
      <table class="results">
        <caption>
          The desk replied “accepted” all six times. Each row covers one tap and one
          window.
        </caption>
        <thead>
          <tr>
            <th scope="col">Text sent</th>
            <th scope="col">Jobs accepted</th>
            <th scope="col">Assigned correctly</th>
            <th scope="col">Private code received</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Full note</th>
            <td>2/2</td>
            <td>2/2</td>
            <td>2/2</td>
          </tr>
          <tr>
            <th scope="row">Blank</th>
            <td>2/2</td>
            <td>1/2</td>
            <td>0/2</td>
          </tr>
          <tr>
            <th scope="row">Hand-edited</th>
            <td>2/2</td>
            <td>2/2</td>
            <td>0/2</td>
          </tr>
        </tbody>
      </table>
      <p>
        If we’d tested only the tap, we might have concluded we could safely drop the
        description every time. Do that for the window and you get a receipt, but nobody
        gets the job. Keeping just four words got it to the right team without giving away
        the code.
      </p>
      <p>
        We knew which words to keep because we wrote the rule. Whether an AI assistant
        could pick them out reliably is still an open question.
      </p>

      <h2>Before the form goes out</h2>
      <p>
        Ask the assistant to show you the completed form and who will receive it. Read it
        once as a colleague looking for internal details that have slipped through. Then
        read it as the person at the repair desk. Could you send the right team with just
        what’s on the screen?
      </p>
      <details>
        <summary>For builders · How to test what reached the desk</summary>
        <p>
          Try one routine job and one exception, using invented notes and a test receiver.
          Check the team assigned and whether the private code arrived. Keep those two
          results. Logging field names alone would miss the difference between our two
          successful window descriptions. Logging the full text would make another copy of
          the code. OpenTelemetry’s
          <a
            href="https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/registry/spans/gen_ai.execute_tool.md"
            >draft guidance for tracing tool calls</a
          >
          makes recording the arguments opt-in.
        </p>
        <p>
          There’s a reason to check at the receiving end. In
          <a href="https://arxiv.org/html/2612.18837v1"
            >Yi-Kai Yang and colleagues’ study of AI redaction</a
          >, one privacy measure counted both a less detailed, permitted answer and
          withholding the requested information as successes. The researchers found no
          significant difference in task completion between those groups. In that test,
          the assistant writing the final plan still had the full record. Our repair desk
          had only the form to go on.
        </p>
      </details>
    `,
  },
  {
    slug: "read-only",
    title: "Read-only is not a privacy boundary",
    date: "2026-12-22",
    category: "Agent security",
    summary:
      "An editor wants to compare printing costs. Can her assistant check public rates without revealing the first quote?",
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
      "outside party. The page has no say in how the publisher handles confidential bids. " +
      "The danger is that the model might treat text it was asked to read as an " +
      "instruction to follow.</p>\n" +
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
    <p>Short reads on what AI assistants do with the information we give them.</p>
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
      '<span aria-hidden="true"></span>';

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
