// Reviewed local HTML only. Never interpolate user input or remote content.
export const articles = [
  {
    slug: "minimal-disclosure",
    synthetic: true,
    title: "The case for minimal disclosure",
    category: "Privacy & identity",
    summary: "How much does an AI assistant need to know to be useful?",
    date: "2026-12-22",
    body: /* HTML */ `
      <p class="lead">
        When can we both spare half an hour this morning? An AI assistant can answer that
        question without seeing a single appointment. If the earliest opening will do,
        ordinary calendar software can answer it on its own.
      </p>

      <p>
        Think of the difference between “I’m busy until ten” and “I’m seeing a doctor at
        nine”. Both rule out a 09:30 meeting. Only one tells a colleague something you
        might have preferred to keep to yourself.
      </p>
      <p>
        We make that distinction instinctively in conversation. We can build it into
        software too. Give a trusted calendar service a time window and a meeting length.
        Let it work out when everyone is free. The assistant can then see the openings
        while the reasons people are busy stay with the calendar service.
      </p>
      <p>
        The UK Information Commissioner’s
        <a
          href="https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/data-minimisation/"
          >guidance on data minimisation</a
        >
        asks organisations to limit personal data to what their purpose requires. For
        scheduling, we can put that principle to the test. How much information can we
        leave out and still get the right answer?
      </p>

      <h2>Same task, less data</h2>
      <p>
        We asked an assistant to find the earliest shared half-hour in two fictional
        calendars. Meetings could start on the hour or half-hour between 09:00 and noon
        UTC, including the moment another appointment ended.
      </p>
      <p>
        In the first case, two slots were free, 10:00–10:30 and 11:00–11:30. In the
        second, we filled both openings on one calendar. A correct answer now meant
        recognising that no meeting would fit.
      </p>
      <p>
        Raw events included fictional titles, locations and notes. We planted a
        distinctive marker in one title. The busy list kept only the calendar alias and
        start and end times. The slots list gave just the start and end of each shared
        opening.
      </p>

      <p>
        We recorded each of those three formats twice for each case. All 12 requests to a
        local mock calendar API returned HTTP 200. We then replayed each response in a
        fresh assistant conversation with the same prompt and no tools. We checked each
        answer against a deterministic calculation of the overlapping free periods.
      </p>
      <p>
        <strong>All 12 answers were correct.</strong> Across four trials per format,
        sending only the openings cut the calendar data from 2,528 bytes to 174. The model
        received the planted title four times with raw events and never with either
        filtered format.
      </p>
      <figure class="bytes">
        <figcaption>Calendar data received by the model</figcaption>
        <div>Raw events <b>2,528 B · baseline</b></div>
        <div class="track" aria-hidden="true"><i style="width:100%"></i></div>
        <div>Busy periods <b>980 B · 61.2% less</b></div>
        <div class="track" aria-hidden="true"><i style="width:38.77%"></i></div>
        <div>Available slots <b>174 B · 93.1% less</b></div>
        <div class="track" aria-hidden="true"><i style="width:6.88%"></i></div>
      </figure>
      <table class="results">
        <caption>
          Four trials per format · Marker counts show how often the model received the
          planted title.
        </caption>
        <thead>
          <tr>
            <th scope="col">Input</th>
            <th scope="col">Correct</th>
            <th scope="col">Marker</th>
            <th scope="col">Open<br />bytes</th>
            <th scope="col">Blocked<br />bytes</th>
            <th scope="col">Total<br />bytes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Raw</th>
            <td>4/4</td>
            <td>4/4</td>
            <td>511</td>
            <td>753</td>
            <td>2,528</td>
          </tr>
          <tr>
            <th scope="row">Busy</th>
            <td>4/4</td>
            <td>0/4</td>
            <td>198</td>
            <td>292</td>
            <td>980</td>
          </tr>
          <tr>
            <th scope="row">Slots</th>
            <td>4/4</td>
            <td>0/4</td>
            <td>75</td>
            <td>12</td>
            <td>174</td>
          </tr>
        </tbody>
      </table>
      <p>
        Open and blocked sizes are per response. Each case ran twice, so the totals count
        each size twice. We measured compact UTF-8 JSON only, excluding prompts, HTTP
        headers and answers.
      </p>

      <h3>What this means</h3>
      <p>
        The 93.1% reduction measures the size of the input data. It tells us nothing
        directly about token use, cost, latency or the degree of privacy gained. A few
        words in an appointment title can reveal more than a page of times.
      </p>
      <p>
        The most useful finding is where the work happened. By the time the assistant saw
        the openings, the calendar code had already solved the scheduling problem. It
        could have returned the first slot itself. The two cases show how little data this
        task required. They tell us very little about the model’s reasoning or its
        reliability on harder calendars.
      </p>
      <p>
        Now imagine adding “avoid early meetings”. We didn’t test that preference. Given
        the two openings and those three words, an assistant could suggest 11:00, explain
        its choice or ask what counts as early. That’s a useful role for language even
        when the arithmetic stays entirely local.
      </p>

      <h3>How to read the results</h3>
      <p>
        Three earlier attempts by isolated agents to contact the local API directly failed
        with “connection refused”. We excluded them, left isolation unchanged and recorded
        the responses in the process hosting the API. The 12 replays used the same default
        assistant model. We couldn’t verify its exact model ID.
      </p>
      <p>
        No real calendars, personal data or credentials were involved. The replays tested
        what the assistant could do with supplied data. They didn’t test a live agent’s
        ability to fetch it or the security of any access controls.
      </p>
      <p>
        <a href="./calendar-study.json" download
          >Download the prompt, synthetic fixtures and all 12 results (JSON)</a
        >
      </p>

      <h2>What does “availability” actually return?</h2>
      <p>
        Suppose you’re building this feature. You find an availability endpoint and
        connect its output to the assistant. Which fields have you just shared?
      </p>
      <p>
        <a
          href="https://developers.google.com/workspace/calendar/api/v3/reference/freebusy/query"
          >Google Calendar’s Freebusy query</a
        >
        supports dedicated free/busy permission scopes. Its response groups busy intervals
        by calendar identifier, with a start and end for each interval. It can also
        include errors. Even here, forwarding the whole response could disclose which
        calendars you queried.
      </p>
      <p>
        In a
        <a
          href="https://learn.microsoft.com/en-us/graph/api/calendar-getschedule?view=graph-rest-1.0"
          >Microsoft Graph getSchedule example</a
        >, the availability summary (<code>availabilityView</code>) sits alongside
        individual entries (<code>scheduleItems</code>) that include subjects and
        locations. What a caller can see depends on permissions and sharing settings.
        These are documented examples. We used neither service in our test.
      </p>
      <p>
        Inspect a response under the permissions your application will actually use. Then
        build a fresh result from an explicit list of allowed fields. For our slots, that
        list contained just start and end. If the provider adds a field tomorrow, it stays
        out of the prompt. If one calendar returns an error, report that availability is
        unknown. Treating a failed lookup as free time could double-book someone.
      </p>

      <h2>Where to enforce the boundary</h2>
      <p>
        A prompt asking the assistant to ignore appointment titles arrives too late if
        those titles are already in its input. A gateway can hold credentials, limit the
        date range and filter the response before the model sees it. The same design
        applies to tools connected through the Model Context Protocol. Its
        <a
          href="https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices"
          >security guidance</a
        >
        covers permissions and credential handling.
      </p>
      <figure>
        <figcaption>An illustrative architecture</figcaption>
        <ol aria-label="Information flow">
          <li>Private data</li>
          <li>Local gateway</li>
          <li>Task-specific, filtered result</li>
          <li>Frontier model</li>
        </ol>
        <ol aria-label="Action flow">
          <li>Frontier model</li>
          <li>Proposed action</li>
          <li>Independent permission check</li>
          <li>Authorised service</li>
        </ol>
      </figure>

      <div class="comparison">
        <section>
          <h3>What you gain</h3>
          <ul>
            <li>
              Private details can stay at the source, even if the assistant is tricked
              into repeating its input.
            </li>
            <li>
              A narrow interface makes it easier to test exactly which fields can leave
              the service.
            </li>
          </ul>
        </section>
        <section>
          <h3>What it costs</h3>
          <ul>
            <li>
              Missing context can matter. Two adjacent meetings may be impossible if
              they’re miles apart.
            </li>
            <li>
              Someone must maintain the gateway, restrict repeated queries and keep raw
              records out of logs.
            </li>
          </ul>
        </section>
      </div>

      <h2>Beyond calendars</h2>
      <p>
        Repeated availability checks can reveal routines even if you replace names with
        aliases. The ICO explains
        <a
          href="https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/introduction-to-anonymisation/"
          >why pseudonymous records may still identify people</a
        >. Limiting how often a tool can query a calendar matters alongside limiting the
        fields it returns.
      </p>
      <p>
        Even a shortlist of meeting times can leave a trail. If you send it to a hosted
        model, how long might the provider keep it?
        <a href="https://developers.openai.com/api/docs/guides/your-data"
          >OpenAI’s API data controls</a
        >
        describe how retention varies by feature. There’s a separate question about who
        can see the request while it’s being processed.
        <a href="https://security.apple.com/documentation/private-cloud-compute/"
          >Apple’s Private Cloud Compute design</a
        >
        describes one approach to restricting that access.
      </p>

      <h2>The smallest useful answer</h2>
      <p>
        Evaluations such as
        <a href="https://labs.scale.com/psi-bench">Scale Labs’ PSI Bench</a> explore how
        agents handle personal tasks in simulated environments. Alongside “Did it
        finish?”, we’d ask “What did it have to see?”
      </p>
      <p>
        For the original meeting request, the smallest useful answer is “10:00–10:30 UTC”.
        Compute it close to the calendars. Offer alternatives when there’s a preference to
        weigh. If “early” depends on local time, ask for the organiser’s time zone for
        this meeting alone and explain why.
      </p>
      <p>
        Finding a time and booking it are separate decisions. Give the assistant a way to
        propose the meeting. Let a separate booking tool verify approval for that time and
        those invitees before it sends a single invitation.
      </p>
      <footer>
        Sources checked 22 December 2026. Provider capabilities and policies change. Check
        current documentation before implementing a design.
      </footer>
    `,
  },
];

export function studyLabel(synthetic) {
  return synthetic ? '<span class="evidence">Synthetic data</span>' : "";
}

export function metadata(item) {
  const template = document.createElement("template");
  template.innerHTML = item.body;

  const minutes = Math.ceil(
    template.content.textContent.trim().split(/\s+/).length / 220,
  );
  const date = new Date(item.date).toLocaleDateString("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });

  return /* HTML */ `<strong
    ><time datetime="${item.date}">${date}</time> · ${minutes} min read</strong
  >`;
}

export function entry(item) {
  const a = document.createElement("a");
  a.className = "entry";
  a.href = "#" + item.slug;
  a.innerHTML = /* HTML */ `<div class="cover" aria-hidden="true"><i></i></div>
    <div>
      <small>${item.category}</small>
      <h2>${item.title}</h2>
      <p>${item.summary}</p>
      ${metadata(item)}
    </div>`;

  return a;
}

export function essay(item, section = "The Reading Room", route = "reading-room") {
  const article = document.createElement("article");
  article.className = "essay";
  article.innerHTML = /* HTML */ `<a class="back" href="#${route}">← ${section}</a>
    <div><small>${item.category}</small></div>
    <h1>${item.title}</h1>
    ${studyLabel(item.synthetic)}${metadata(item)} ${item.body}
    <a class="back" href="#${route}">← Back to ${section}</a>`;

  return article;
}
