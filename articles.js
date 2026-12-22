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

<h2>Same task, less data</h2>
<p>We asked an AI assistant to find the earliest half-hour meeting for two people. It got all 12 answers right. When we supplied only the available slots, the calendar data sent to the model shrank by 93.1% across the trials.</p>
<p>We used two fictional calendars and a window of 09:00–12:00 UTC. A was busy from 09:00–09:30 and 10:30–11:00. B was busy from 09:30–10:00 and 11:30–12:00. Meetings could start on the hour or half-hour, immediately after another appointment.</p>
<p>That left two openings, 10:00–10:30 and 11:00–11:30. The correct answer was the first. For the control, we booked B into both openings. The correct answer then was no slot.</p>

<figure class="bytes">
<figcaption>Calendar data received by the model</figcaption>
<div>Raw events <b>2,528 B · baseline</b></div><div class="track" aria-hidden="true"><i style="width:100%"></i></div>
<div>Busy periods <b>980 B · 61.2% less</b></div><div class="track" aria-hidden="true"><i style="width:38.77%"></i></div>
<div>Available slots <b>174 B · 93.1% less</b></div><div class="track" aria-hidden="true"><i style="width:6.88%"></i></div>
</figure>
<p>Raw events included fictional titles, locations and notes. We planted a distinctive marker in one title. The busy list kept only the calendar alias and start and end times. The slots list gave just the start and end of each shared opening.</p>
<table class="results">
<caption>Four trials per format · Marker counts show how often the model received the planted title.</caption>
<thead><tr><th scope="col">Input</th><th scope="col">Correct</th><th scope="col">Marker</th><th scope="col">Open<br>bytes</th><th scope="col">Blocked<br>bytes</th><th scope="col">Total<br>bytes</th></tr></thead>
<tbody>
<tr><th scope="row">Raw</th><td>4/4</td><td>4/4</td><td>511</td><td>753</td><td>2,528</td></tr>
<tr><th scope="row">Busy</th><td>4/4</td><td>0/4</td><td>198</td><td>292</td><td>980</td></tr>
<tr><th scope="row">Slots</th><td>4/4</td><td>0/4</td><td>75</td><td>12</td><td>174</td></tr>
</tbody></table>
<p>Open and blocked sizes are per response. Each case ran twice, so the totals count each size twice. We measured compact UTF-8 JSON only, excluding prompts, HTTP headers and answers.</p>

<h3>What this means</h3>
<p>By the time the assistant received the list of openings, the hard part was over. The same deterministic code that worked out which slots were free could simply return the first one. For a request this precise, neither calendar needs to reach a model. In fact, the task needs no model at all.</p>
<p>In these two cases, sending full records exposed the synthetic marker without improving the answer. We know exactly which detail the filters kept out because we planted it. The 93.1% reduction measures bytes alone. A single short event title could reveal more than a long list of times.</p>
<p>Consider a different request we didn’t test. “Avoid early meetings” leaves room for judgement. Give the assistant the preference and the two available times. It could suggest 11:00 and explain why, or ask what counts as early. Neither response requires the titles of anyone’s appointments.</p>

<h3>How we ran the test</h3>
<p>Three initial attempts by isolated agents to reach the local API directly failed with connection refused. We excluded those attempts and left isolation unchanged. Instead, we recorded the mock API responses in the process hosting it. All 12 local HTTP requests returned 200. No real calendar, personal data or credentials were involved.</p>
<p>We replayed each response with the same prompt in a fresh conversation, with no prior task context or tool calls. All trials used the same default assistant model. We could not verify its exact model ID. This tested recorded inputs, leaving live agent access and permission enforcement untested.</p>
<p>A deterministic interval solver calculated the expected answers for both cases.</p>
<p>Two cases with two repeats each tell us little about reliability on unfamiliar calendars. Removing the marker shows that one specific detail stayed out of the input. It cannot establish anonymity or rule out inference. We measured no token usage, costs or latency. The byte counts cannot tell us how much privacy improved.</p>
<p><a href="./calendar-study.json" download>Download the prompt, synthetic fixtures and all 12 results (JSON)</a></p>

<p>Recent agent assessments, including <a href="https://labs.scale.com/psi-bench">Scale Labs’ PSI Bench</a>, are investigating long-running personal tasks in simulated environments. The test above asks a complementary question. How much access did the agent need to complete the job?</p>
<p>Start with the smallest answer trusted code can compute close to the data. If the assistant needs more, ask for one specific field and say why. For example, request the organiser’s time zone for this meeting so the assistant can interpret “early” in local time.</p>
<p>Keep booking separate. Permission to see an opening gives the assistant no authority to fill it. A booking tool should independently check that the user approved the proposed time and invitees before it creates the event.</p>
<footer>Sources checked 22 December 2026. Provider capabilities and policies change. Check current documentation before implementing a design.</footer>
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
