import people from "./people.json";

export function showPeople(main) {
  const topics = ["All", ...new Set(people.map((p) => p.topic))];

  main.innerHTML = /* HTML */ ` <section class="tracker lab people">
    <a class="back" href="#singularity-clock">← The Singularity Clock</a>
    <h1>The People Behind the Debate</h1>
    <p class="lead">
      Who builds the systems, who tests them and who decides what counts as harm? These
      are some of the people shaping how we answer those questions.
    </p>
    <p>The commentary is ours. Inclusion doesn’t imply endorsement.</p>
    <div class="actions" role="group" aria-label="Filter by topic">
      ${topics.map((topic, i) => `<button aria-pressed="${i === 0}">${topic}</button>`).join("")}
    </div>
    <p role="status"></p>
    ${people
      .map(
        (p) =>
          /* HTML */ ` <article data-topic="${p.topic}">
            <div>
              <small>${p.topic}</small>
              <h2>${p.name}</h2>
              <a href="${p.affiliation}" aria-label="${p.name} — ${p.role}">${p.role}</a>
            </div>
            <div>
              <p>${p.text}</p>
              <a href="${p.source}">${p.title} · ${p.year}</a>
            </div>
          </article>`,
      )
      .join("")}
    <aside class="related-reading">
      <a href="#singularity-clock">Return to the Clock and its evidence →</a>
    </aside>
  </section>`;

  const buttons = main.querySelectorAll("button");

  function filter(button) {
    let count = 0;

    for (const row of main.querySelectorAll("article")) {
      row.hidden = button !== buttons[0] && row.dataset.topic !== button.textContent;
      if (!row.hidden) count++;
    }

    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));

    const checked = people
      .filter((p) => button === buttons[0] || p.topic === button.textContent)
      .map((p) => p.checked)
      .sort()[0];
    main.querySelector("[role=status]").textContent =
      count +
      " entries · Checked " +
      new Date(checked).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
  }

  buttons.forEach((button) => (button.onclick = () => filter(button)));
  filter(buttons[0]);
}
