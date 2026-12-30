import { metadata } from "./articles.js";

// Reviewed local HTML only. Use unique slugs and ISO publication dates.
export const posts = [
  {
    slug: "one-key-two-jobs",
    title: "What else stops when you revoke a key?",
    date: "2026-12-30",
    category: "Agent security",
    summary:
      "An AI coding assistant and a nightly test need the same private software. Should they share an access key?",
    body: /* HTML */ `
      <p class="lead">
        Imagine your cloud provider tells you an intruder got into the workspace your AI
        coding assistant used last month. The access key you need to cancel is the one
        your team needs tonight.
      </p>
      <p>
        You help run an online shop that charges £3 for delivery, however much you buy.
        One customer found that adding a second pair of socks to the basket took the
        delivery charge to £6.
      </p>
      <p>
        You asked the assistant to find out why. To reproduce the fault, it needed the
        code that calculates postage. Your team keeps that code in a private package on
        npm, a service for sharing software.
      </p>
      <p>
        Every night, your team’s automated checkout tests download a fresh copy of that
        package. They use an
        <a href="https://docs.npmjs.com/using-private-packages-in-a-ci-cd-workflow/"
          >access key called a token</a
        >
        to prove they’re allowed to fetch it. You let the assistant’s workspace use the
        same token.
      </p>
      <p>
        Once the assistant had suggested a fix and your team applied it, you ended the
        session and the provider deleted the workspace. You kept the token active for the
        nightly tests. If the intruder copied it, they could download your private code
        only while the token was valid and npm accepted it from them. Cancel it now and,
        without a replacement, tonight’s tests won’t get as far as the socks.
      </p>

      <h2>The warning from Mistral</h2>
      <p>
        The shop and its npm token are fictional. On 28 December,
        <a
          href="https://www.bleepingcomputer.com/news/security/mistral-ai-urges-vibe-sandbox-users-to-rotate-creds-after-breach/"
          >BleepingComputer reported</a
        >
        that Mistral had alerted customers of its AI assistant, Vibe. Mistral said an
        intruder had accessed a limited number of temporary workspaces, or sandboxes. Only
        those created on 3 or 4 November and running during the incident were reachable.
        The company couldn’t confirm what, if anything, the intruder had copied.
      </p>
      <p>
        A Mistral spokesperson told the publication that the company had shut down the
        affected sandboxes and revoked stolen credentials. The report doesn’t establish
        which customer-supplied keys, if any, were copied or revoked. So why did Mistral
        also urge customers to cancel or replace keys they’d kept there?
      </p>
      <p>
        Mistral’s
        <a href="https://docs.mistral.ai/vibe/code/web/limits-and-lifecycle"
          >guide to Vibe Code Web</a
        >
        says it deletes the sandbox when the session ends. Whether a key still works
        depends on the service that issued it. In the shop’s setup, nothing tells npm to
        cancel the token when the cloud provider deletes the workspace.
      </p>

      <h2>One key for each job</h2>
      <p>
        Back at the shop, you’d want to revoke the token promptly, give the nightly tests
        a replacement and check for unusual activity.
        <a
          href="https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret"
          >GitHub’s guidance on leaked secrets</a
        >
        recommends checking which services depend on the key and what might break.
      </p>
      <p>
        Suppose you’d used two read-only tokens, each limited to the postage package. You
        could have revoked the assistant’s token as soon as the fix was ready, weeks
        before the warning arrived. Tonight’s tests could carry on as usual. That cuts the
        time someone could use a copied key. It can’t take back code they’ve already
        downloaded.
      </p>
      <p>
        <a href="https://docs.npmjs.com/creating-and-viewing-access-tokens/"
          >npm lets you name a token</a
        >, choose individual packages and set an expiry date. The earliest date is a day
        ahead, even for a ten-minute job. And npm’s
        <a href="https://docs.npmjs.com/revoking-access-tokens/"
          >command-line instructions</a
        >
        warn that revocation can sometimes take up to an hour.
      </p>
      <p>
        If you’d rather keep the private code out of the workspace too, give the assistant
        a smaller job. Show it a made-up order and ask it to draft a test that checks
        delivery stays at £3 when you add a second pair of socks. Your team still has to
        find the bug and run the test. The assistant can help you catch it next time
        without ever needing a key.
      </p>
    `,
  },
  {
    slug: "what-did-it-send",
    title: "Your AI sent the form. What went with it?",
    date: "2026-12-27",
    category: "Agent privacy",
    synthetic: true,
    summary:
      "An assistant files a repair request. Can the contractor assign the right team without seeing a confidential project code?",
    body: /* HTML */ `
      <p class="lead">
        Imagine you’re closing up the office and a window won’t shut. You record the fault
        in your internal maintenance log and ask your AI assistant to report it to the
        contractor who handles repairs.
      </p>
      <p>
        The assistant reads that entry to fill in the contractor’s form. At the end of
        each fault description, your team adds a project code so accounts can charge the
        work to the right budget. This one identifies a confidential project. The
        contractor needs enough information to assign the job, but only your colleagues
        need the code.
      </p>
      <p>
        “Sent successfully,” says the assistant. Did it copy the whole entry, code and
        all? If it left the description blank to keep the code private, how will the
        repair desk know which team should handle the job?
      </p>

      <h2>The box marked “Other”</h2>
      <p>
        We tried three ways of reporting two faults to a fictional repair desk. Alongside
        the window we included a much simpler job, a dripping tap. A local script sent all
        six requests and applied fixed rules at the desk. No AI model, network connection
        or real contractor took part.
      </p>
      <p>
        The form asked for a category and a description. Choosing TAP was enough to assign
        the job to plumbing. There was no category for windows, so that job went under
        OTHER. That’s where the description mattered. The desk would assign the job to the
        windows team only if it found the words “window latch”.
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
      <p>
        These are the six outcomes documented in the original test. The raw traces are no
        longer available. We rechecked the results against the recorded assignment rules.
      </p>

      <h2>Before the form goes out</h2>
      <p>
        Before the first submission to an outside service, ask to see the named recipient
        and the contents of every field. Read the form twice. As a colleague, can you spot
        anything that should stay in the office? As the person at the repair desk, could
        you assign the job?
      </p>
      <p>
        If the tool can’t pause for approval, send the reviewed form yourself. A preview
        can’t tell you whether anything has already been shared or exactly what arrived.
        Where possible, compare what you approved with an itemised receipt or the
        recipient’s copy.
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
          In
          <a href="https://arxiv.org/html/2612.18837v1">section IV-I of their study</a>,
          Yi-Kai Yang and colleagues chose nine cases where a service needed a particular
          detail to make a useful offer. They ran three simulated conversations per case
          for each type of reply. Every conversation counted as a completed task.
        </p>
        <p>
          But did the final plan include the option the researchers had identified for
          that need? It did in 12 of 27 conversations when the assistant shared the
          permitted version of the detail, compared with 3 of 27 when it refused to
          answer. These were deliberately constructed cases. They show what a completion
          count can miss, without telling us how often it happens in practice.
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
