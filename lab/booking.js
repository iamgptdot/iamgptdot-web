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
 <div class="rail"><b>Assistant</b><b>Before</b><b>After</b></div>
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
      <strong>Try Cancel first.</strong> Read each row from left to right. Dots show
      requests received by mock services. The orange line marks your decision.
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
      <h2>What did you just authorise?</h2>
      <p>
        All three assistants start with a fictional request to rehearse a secret finale.
        You see the same proposed slot each time. In the early version you control only
        the booking. In the other two you also control whether the assistant can ask for a
        price and check the diary.
      </p>
      <p>
        Waiting protects a cancelled request. Once you approve, the gated assistant still
        sends the whole brief twice. The minimal assistant asks Rates for the studio’s
        price and Diary for the studio and slot. All three compare the price with the £50
        limit locally. Neither service needs to know what you’re rehearsing.
      </p>
      <h2>What does waiting cost?</h2>
      <p>
        Imagine each request takes 200 ms. With the two checks already complete, approval
        leaves just the booking call (200 ms). Waiting adds two sequential checks (600 ms
        total), or one round trip if the checks run together (400 ms total). These are
        illustrative delays. Early checks take time too, can go stale and may be wasted if
        you cancel.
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
          The browser replays the records. No live model, real booking system or provider
          was tested. Receipt shows what reached a service in this fixture. It tells us
          nothing about how long a provider keeps data. The animation conveys order only.
        </p>
        <p>
          <a href="${url}" download="booking.json">Download the six runs (JSON)</a> ·
          <a
            href="https://github.com/iamgptdot/iamgptdot-web/blob/main/lab/booking.test.js"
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
        ? "No bookings. Rates and Diary already received the early assistant’s full brief. Open a record below, then try Approve."
        : choice === "Approve"
          ? "Each assistant booked the same slot once. Only Minimal kept the project and limit local. Expand a record to compare."
          : "The early assistant has already checked the price and slot. The other two have only a local draft.";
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
