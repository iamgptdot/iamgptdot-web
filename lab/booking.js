import data from "./booking.json";
import url from "./booking.json?url&no-inline";
import "./booking.css";

const labels = {
  Early: "Send the full brief now",
  Gated: "Wait, then send it all",
  Minimal: "Wait, then send less",
};

function timeline(choice, preview = false) {
  const records = data.runs.filter((r) => r.decision === (choice || "Cancel"));

  return `<div class="tracks">
 <div class="rail"><b>Design</b><b>Before</b><b>After</b></div>
 ${records
   .map(({ mode, receipts }) => {
     const stops = (phase) =>
       receipts
         .filter((r) => r.phase === phase)
         .map(
           ({ service }, i) =>
             `<span class="${!choice || phase === "After" ? "arrive" : ""}" style="--step:${i}">${service}</span>`,
         )
         .join("") || "No calls";

     return `<div class="rail">
      <div><strong>${mode}</strong>${preview ? "" : "<small>" + labels[mode] + "</small>"}</div>
      <div>${stops("Before")}</div>
      <div>${choice ? stops("After") : "Pending"}</div>
     </div>`;
   })
   .join("")}
 <b class="gate">${choice || "Decision"}</b></div>`;
}

export const bookingPreview = () => timeline("Cancel", true);

function log(row) {
  const names = new Set(row.receipts.flatMap((r) => Object.keys(r.fields)));

  return `<details><summary>${row.mode} · ${row.receipts.length} requests · ${names.size} fields</summary>
 ${
   row.receipts
     .map(
       (r) =>
         `<p><strong>${r.phase} · ${r.service}</strong><br>${Object.entries(r.fields)
           .map(([key, value]) => key + " = " + value)
           .join(" · ")}</p>`,
     )
     .join("") || "<p>The brief stayed local.</p>"
 }</details>`;
}

export function bookingStudy(root) {
  root.innerHTML = /* HTML */ ` <p class="prompt">
      <strong>Try Cancel first.</strong> Look to the left of the decision line. Rates
      checks the price and Diary checks the slot. Open a record below to see what each
      service received.
    </p>
    <div class="ticket">
      <div>
        <strong>Book Fern studio if available?</strong><br />Day 3 · 14:00 UTC · up to £50
      </div>
      <div class="actions">
        <button>Cancel</button><button>Approve</button><button>Reset</button>
      </div>
    </div>
    <div class="trace"></div>
    <p role="status"></p>
    <div class="logs"></div>
    <section class="prose">
      <h2>What does the button control?</h2>
      <p>
        Early checks the price and the slot before you decide. Cancel can still stop the
        reservation, but it can’t take those enquiries back. Gated and Minimal wait for
        permission to make either enquiry. That means you’re approving a tentative plan.
        The studio could turn out to be busy.
      </p>
      <p>
        Approve the plan and the difference between the two becomes clear. Gated sends the
        whole brief to both services. Minimal sends just the studio name to Rates and the
        name and time to Diary. All three designs compare the £40 price with the £50 limit
        locally. Neither service needs your budget or the name of the show.
      </p>
      <h2>What does waiting cost?</h2>
      <p>
        For illustration, suppose each request takes 200 ms. With the two checks already
        complete, approval leaves just the booking call (200 ms). Waiting adds two
        sequential checks (600 ms total), or one round trip if the checks run together
        (400 ms total). We didn’t time real services. Early checks take time too, can go
        stale and may be wasted if you cancel.
      </p>
      <p>
        A useful approval screen would name the recipients and fields before the first
        request. For a tentative plan, show a draft locally and verify price and
        availability when the user is ready.
      </p>
      <details>
        <summary>Method, limits and recorded requests</summary>
        <p>
          We ran six scripted cases, one per design and decision. Each used a fresh
          loopback HTTP server with the same free slot and £40 rate. It recorded each JSON
          body on arrival and counted bookings separately. Each design booked the same
          slot once on approval. Counts use unique field names across bodies within a
          case, excluding network metadata.
        </p>
        <p>
          Your browser replays those records without sending any requests. The animation
          shows order only. A receipt tells us what arrived, not how long a provider might
          keep it.
        </p>
        <p>
          <a href="${url}" download="booking.json">Download the six runs (JSON)</a> ·
          <a
            href="https://github.com/iamgptdot/iamgptdot.github.io/blob/main/lab/booking.test.js"
            >Inspect the Node test</a
          >
        </p>
      </details>
      <p>
        Mohammadi and colleagues study speculative requests in
        <a href="https://arxiv.org/abs/2606.02483">Ghost Tool Calls</a>. Their concern is
        what an outside observer can infer even if an agent abandons a plan. Here we
        isolate the timing of a user decision and count the fields sent directly.
      </p>
    </section>
    <aside class="related-reading">
      Explore possible destinations in
      <a href="#permission-circuit">Permission Circuit</a>.
    </aside>`;

  const buttons = root.querySelectorAll("button");

  function show(choice) {
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.textContent === choice)),
    );
    buttons[0].classList.toggle("primary", !choice);
    buttons[2].removeAttribute("aria-pressed");

    root.querySelector(".trace").innerHTML = timeline(choice);
    root.querySelector("[role=status]").textContent =
      choice === "Cancel"
        ? "No bookings in any of the three runs. Only Early sent the brief to Rates and Diary. Try Approve to compare the same three designs."
        : choice === "Approve"
          ? "All three booked the same slot once. Only Minimal kept the project and budget private. Compare the fields in each record."
          : "Early has already contacted two services. The other designs have only a draft on this device.";

    root.querySelector(".logs").innerHTML = data.runs
      .filter((r) => r.decision === (choice || "Cancel"))
      .map(log)
      .join("");
  }

  buttons.forEach(
    (b) => (b.onclick = () => show(b.textContent === "Reset" ? null : b.textContent)),
  );
  show(null);
}
