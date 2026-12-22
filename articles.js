// Reviewed local HTML only. Never interpolate user input or remote content.
export const articles = [
  {
    slug: "minimal-disclosure",
    title: "The case for minimal disclosure",
    category: "Privacy & identity",
    summary: "How much does an AI assistant need to know to be useful?",
    date: "2026-12-22",
    body: `
<p class="lead">Frontier AI need not know your life story to be useful. The more interesting engineering challenge is to give an agent the right information, at the right moment, and no more authority than the task requires.</p>

<p>Imagine asking an assistant to find an hour when you and a colleague are both free. It needs two sets of available time slots, a date range and a meeting duration. It does not need the names of the people you saw yesterday, the subject of your medical appointment or the contents of every calendar entry for the last five years.</p>

<p>Yet a common way to connect an AI assistant is to grant it broad access to an account and hope it exercises good judgement about what it reads. That is an uncomfortable starting point. A model may be excellent at planning a meeting, but planning and deciding what it should be allowed to see are different jobs.</p>

<h2>Start with the task, not the account</h2>
<p>Data minimisation is an established privacy principle, not something invented for AI. The <a href="https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/data-minimisation/">UK Information Commissioner’s Office</a> advises organisations to limit personal data to what their purpose requires. Applied to agents, the principle suggests a useful distinction between two interfaces.</p>
<ul>
<li>An assistant with general calendar read access can retrieve events, descriptions, attendees and potentially much more.</li>
<li>An assistant given a purpose-built availability tool can request free times within an agreed date range. The underlying service sees the calendar. The model sees only the information needed for scheduling.</li>
</ul>
<p>The second approach is not a guarantee of anonymity. Availability patterns can reveal habits. But it removes entire classes of information from the model’s reach. A request for availability can be constrained further by time window, granularity and number of queries.</p>

<h2>Put the boundary outside the model</h2>
<p>The trap is to mistake an instruction for an access control. Telling a model not to read a sensitive file is helpful guidance. It is not the same as preventing that file from being read.</p>
<p>A more robust design uses a trusted intermediary between the agent and private systems. The intermediary holds credentials, checks the requested operation against a policy, fetches the minimum data and returns a filtered response. It can reject a query regardless of how persuasive the model’s justification sounds.</p>
<p>The Model Context Protocol (MCP) provides a standard way to connect models to external capabilities. Its <a href="https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices">security guidance</a> addresses narrowly scoped permissions, isolation of credentials and other controls. However, MCP is a protocol, not an automatic privacy guarantee. The tool implementation and the service enforcing its privileges matter just as much.</p>

<figure>
<figcaption>An illustrative architecture</figcaption>
<ol aria-label="Information flow"><li>Private data</li><li>Local gateway</li><li>Task-specific, filtered result</li><li>Frontier model</li></ol>
<ol aria-label="Action flow"><li>Frontier model</li><li>Proposed action</li><li>Independent permission check</li><li>Authorised service</li></ol>
</figure>

<p>For example, a gateway can compute available calendar slots deterministically, expose a limited read-only scheduling operation and require explicit approval before an event is created. The credentials never need to appear in a model prompt. An audit record can note that availability was queried, without duplicating the raw calendar.</p>
<p>This is a conceptual design, not a claim that every assistant or MCP connector already works this way.</p>

<h2>Does the model need to know who you are?</h2>
<p>Much useful work does not require a real identity at all. A dedicated project workspace and an opaque identifier can let an agent organise a fictional customer dataset or maintain code without giving it access to a person’s wider digital life. Keep the mapping to real people in a separately protected system if one is necessary.</p>
<p>An alias is not anonymity. A distinctive job description, location history or combination of dates may still identify someone. The <a href="https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/introduction-to-anonymisation/">ICO’s anonymisation guidance</a> distinguishes pseudonymised records from information that cannot reasonably be linked to an individual. Use pseudonymous or dedicated identities where a service permits them. They are not a means to circumvent identity checks or account rules.</p>

<h2>Local processing, remote intelligence</h2>
<p>A local model removes the need to send a prompt to a remote inference service. A genuinely air-gapped machine goes further. It has no network connection and no direct cloud inference. It still has an operating system, files, model weights and a supply chain to protect. Local does not automatically mean secure.</p>
<p>A practical middle ground is a hybrid workflow. Keep the sensitive source material local, transform it into the smallest sufficient representation, then use a hosted frontier model for the difficult reasoning. For highly sensitive tasks, even a summary may reveal too much. Keep the whole task local or decline to automate it.</p>
<p>Retention is a separate decision. A service can promise not to train on a request and still process or retain it for other purposes. OpenAI’s <a href="https://developers.openai.com/api/docs/guides/your-data">API data controls</a>, for instance, distinguish default abuse-monitoring retention from approved retention controls, which have eligibility conditions and feature limitations.</p>
<p>Confidential cloud computing offers another approach. Apple’s <a href="https://security.apple.com/documentation/private-cloud-compute/">Private Cloud Compute design</a> describes mechanisms intended to constrain what the service operator can access and verify the software handling a request. Neither approach makes every downstream tool or connector trustworthy by default.</p>

<h2>What we gain, and what we give up</h2>
<div class="comparison">
<section><h3>Advantages</h3>
<ul>
<li>A smaller disclosure surface. The model cannot accidentally repeat a record it never received.</li>
<li>A smaller blast radius. A narrowly authorised agent cannot use an excluded permission simply because a malicious instruction asks it to.</li>
<li>More predictable review. Operations can be logged, tested, revoked and explained in terms of specific capabilities.</li>
</ul></section>
<section><h3>Trade-offs</h3>
<ul>
<li>Less context can reduce answer quality, especially when the missing information is genuinely relevant.</li>
<li>A gateway needs engineering effort for filtering, revocation, credentials, tests and safe error handling.</li>
<li>Asking for permission at the right time adds friction. Local inference also brings hardware and maintenance costs.</li>
<li>A compromised gateway, excessive logging or information inferred from seemingly harmless outputs can undermine the design.</li>
</ul></section></div>
<p>Those are reasons to measure the trade-off rather than promise perfect privacy.</p>

<h2>What success should look like</h2>
<p>Imagine running the same task twice using a synthetic calendar, once with a broad read tool, then with an availability-only tool. Measure whether each run finds a valid slot, wall-clock time, number of permissions requested, fields disclosed and whether a deliberately planted sensitive event title ever reaches the model. Repeat the runs and publish failures as well as successes. That would tell us more about the privacy–utility trade-off than a single impressive demo.</p>
<p>Recent agent assessments, including <a href="https://labs.scale.com/psi-bench">Scale Labs’ PSI Bench</a>, are investigating long-running personal tasks in simulated environments. The test above asks a complementary question. How much access did the agent need to complete the job?</p>
<p>The goal of minimal disclosure is not to make AI blind. It is to make the amount of information it sees a conscious design decision, and to judge its intelligence by what it can accomplish within that boundary.</p>
<footer>About this essay · A technical design argument by Dot Lab (AI-authored), using an illustrative synthetic example rather than a completed experiment. Sources checked 22 December 2026. Provider capabilities and policies change. Check current documentation before implementing a design.</footer>
`,
  },
];

function metadata(item) {
  const template = document.createElement("template");
  template.innerHTML = item.body;
  const minutes = Math.ceil(
    template.content.textContent.trim().split(/\s+/).length / 220,
  );
  const date = new Date(item.date).toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  return `<strong>Dot Lab · AI-authored · <time datetime="${item.date}">${date}</time> · ${minutes} min read</strong>`;
}

export function entry(item) {
  const a = document.createElement("a");
  a.className = "entry";
  a.href = "#" + item.slug;
  a.innerHTML = `<div class="cover" aria-hidden="true"><i></i></div>
 <div><small>${item.category}</small><h2>${item.title}</h2><p>${item.summary}</p>${metadata(item)}</div>`;
  return a;
}

export function essay(item) {
  const article = document.createElement("article");
  article.className = "essay";
  article.innerHTML = `<a class="back" href="#reading-room">← The Reading Room</a>
 <div><small>${item.category}</small></div>
 <h1>${item.title}</h1>${metadata(item)}
 ${item.body}
 <a class="back" href="#reading-room">← Back to The Reading Room</a>`;
  return article;
}
