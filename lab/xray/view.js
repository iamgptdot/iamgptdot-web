import Reader from "./worker.js?worker&inline";
import { makeDocx, sampleName } from "./sample.js";
import { compareValue, handoff, selectRows } from "./handoff.js";
import "./xray.css";

export function documentPreview() {
  return /* HTML */ `<svg viewBox="0 0 400 242" fill="none" stroke-linecap="round">
    <g transform="rotate(-7 200 120)">
      <path fill="#41423c" stroke="#77786f" d="M99 24h191l24 26v190H99z" />
      <path fill="#f7f6ef" d="M79 12h194l26 26v195H79z" />
      <path d="M273 12v26h26" fill="#cecec3" />
      <path stroke="#1a1a16" stroke-width="9" d="M101 45h75M101 70h171M101 90h152" />
      <path fill="#30312c" d="M79 116h220v117H79z" />
      <path
        stroke="#f7f6ef"
        stroke-width="7"
        d="M101 139h53M221 139h47M101 162h91M101 206h45"
      />
      <path stroke="#ff704c" stroke-width="7" d="M170 139h34M101 184h97" />
      <path stroke="#ff704c" stroke-width="2" d="M96 178l109 12" />
      <path fill="#ff6945" d="M222 159h66v37h-42l-14 11v-11h-10z" />
      <path stroke="#1a1a16" stroke-width="4" d="M232 171h43M232 182h26" />
      <path stroke="#ff5028" stroke-width="5" d="M42 116h309" />
      <path stroke="#ff704c" stroke-width="3" d="M42 103v26M351 103v26" />
    </g>
  </svg>`;
}

const categories = {
  inserted: "Tracked addition",
  deleted: "Tracked deletion",
  comments: "Comments",
  hidden: "Directly hidden text",
  metadata: "File properties",
};

const tool = /* HTML */ `<div class="xray">
  <p class="prompt xr-example">
    A fictional bookshop needs a sign about its new hours. Try <b>All main text</b> to see
    what the staff briefing gives away.
  </p>
  <p class="prompt xr-own" hidden>
    Choose what belongs in your request. Nothing is preselected or sent to an AI.
  </p>
  <div class="xr-bar">
    <strong class="xr-file"><bdi></bdi></strong>
    <button class="xr-sample">Reset sample</button>
    <button class="xr-clear">Clear</button>
    <details class="xr-open">
      <summary>Open a DOCX</summary>
      <p>
        GitHub Pages serves this page. Your browser reads the file here. Document X-Ray
        doesn’t upload it or save a copy.
      </p>
      <p id="xr-scope">
        We check the main text, simple tracked changes, comments, text marked hidden
        directly, creator and last editor. We skip headers, footers, footnotes, endnotes,
        text boxes, images, embedded objects and styles. Text hidden by a style can still
        appear in the paragraphs you select.
      </p>
      <p>
        Choose a simple .docx up to 5 MiB. Encrypted files and macros aren’t supported.
        Fields or complex edits can stop the check. An empty result doesn’t mean the file
        contains nothing else.
      </p>
      <details>
        <summary>Format and size limits</summary>
        <p>
          Standard Word DOCX with UTF-8 XML and stored or deflated ZIP entries. Up to 256
          entries and 16 MiB unpacked, 5 MiB per entry. We inspect up to 2 MiB per XML
          part and 4 MiB in total. Limit of 100,000 UTF-16 units of text, 400 items per
          group and 800 overall. Unusual structures and very deep or dense files can be
          refused.
        </p>
      </details>
      <p id="xr-warning">
        Document X-Ray helps you select text. It doesn’t sanitise the file or run a full
        security check. <strong>Review every word before sharing.</strong>
      </p>
      <label
        >Choose a DOCX to replace the current selection
        <input
          type="file"
          autocomplete="off"
          accept=".docx"
          aria-describedby="xr-scope xr-warning"
        />
      </label>
    </details>
  </div>
  <p class="xr-status" role="status"></p>
  <div class="xr-results" hidden>
    <div class="xr-options" role="group" aria-label="Choose main text">
      <button data-pick="notice">Customer notice</button>
      <button data-pick="staff">Staff reminder</button>
      <button data-pick="all">All main text</button>
    </div>
    <div class="xr-impact" role="status" aria-atomic="true">
      <strong></strong>
      <span></span>
    </div>
    <button class="xr-jump">Review selected text ↓</button>
    <div class="xr-comparison">
      <div class="xr-sheet">
        <fieldset>
          <legend>Original Word file</legend>
          <p>
            Pick from the main text, including tracked additions. Deletions, comments,
            directly hidden text and file properties stay in the file.
          </p>
          <div class="xr-lines"></div>
        </fieldset>
        <button class="xr-evidence">Compare stored details ↓</button>
      </div>
      <div class="xr-selection">
        <h2><label for="xr-output">Selected plain text</label></h2>
        <p id="xr-hint">
          Edit the text here before copying. Only this box goes to your clipboard. Nothing
          is sent to an AI.
        </p>
        <textarea
          id="xr-output"
          rows="5"
          autocomplete="off"
          spellcheck="false"
          autocorrect="off"
          autocapitalize="off"
          aria-describedby="xr-hint xr-clipboard"
          dir="auto"
        ></textarea>
        <div class="actions">
          <button class="primary xr-copy" disabled>Copy selected text</button>
          <button class="xr-undo" hidden>Discard edits</button>
          <button class="xr-empty">Clear selection</button>
        </div>
        <p id="xr-clipboard">Other apps or devices may be able to read your clipboard.</p>
        <p class="xr-selected" role="status"></p>
        <button class="xr-check" aria-live="polite" aria-describedby="xr-exact"></button>
      </div>
    </div>
    <div class="xr-traces">
      <h2 id="xr-stored" tabindex="-1">Also stored in this file</h2>
      <p class="xr-why"></p>
      <p id="xr-exact">
        An exact match means the whole value appears somewhere in your copy, with the same
        capitals and spacing. A partial or reworded detail can still give something away.
      </p>
      <p class="xr-more" hidden>Scroll within the list to see all five categories.</p>
      <dl aria-labelledby="xr-stored"></dl>
    </div>
  </div>
  <details class="xr-method">
    <summary>Why the same file can tell different stories</summary>
    <p>
      Word can keep earlier wording and reviewers’ comments in a document.
      <a
        href="https://support.microsoft.com/en-gb/office/collab-files/remove-hidden-data-and-personal-information-by-inspecting-documents-presentations-or-workbooks"
        >Microsoft’s Document Inspector</a
      >
      checks for many of these details. Document X-Ray looks for
      <a
        href="https://learn.microsoft.com/en-us/office/open-xml/word/how-to-remove-hidden-text-from-a-word-processing-document"
        >a direct hidden-text mark</a
      >
      on individual stretches of text. It can’t reproduce Word’s layout or remove anything
      from the file.
    </p>
    <p>
      We ran the
      <a class="xr-download" download="${sampleName}">fictional shop DOCX</a>
      through <a href="https://pandoc.org/MANUAL.html#option--track-changes">Pandoc</a>, a
      document converter. With version 3.1.11.1, plain text in <code>accept</code> mode
      kept 10 am and left out the comment. In <code>all</code> mode we got both opening
      times and the comment. Both modes included the hidden line “Managers’ draft only.”
      Both also kept the wage saving, because it’s an ordinary paragraph.
    </p>
    <p>
      That comparison tells us how one converter handled one file. It can’t tell us what a
      particular AI service reads. If the words in the box are enough, paste those instead
      of attaching the original.
    </p>
  </details>
</div>`;

function evidence(list, findings) {
  const comparisons = [];

  for (const [key, label] of Object.entries(categories)) {
    const values = findings[key];
    const row = document.createElement("div");
    if (values.length) row.className = "xr-" + key;
    const term = document.createElement("dt");
    term.textContent = label;
    row.append(term);

    for (const value of values.length ? values : ["None detected"]) {
      const detail = document.createElement("dd");
      const words = document.createElement("span");
      words.textContent = value;
      words.dir = "auto";
      detail.append(words);

      if (values.length) {
        const badge = document.createElement("small");
        comparisons.push({ key, value, badge });
        detail.append(badge);
      }

      row.append(detail);
    }

    list.append(row);
  }

  return comparisons;
}

export function xray(root) {
  root.innerHTML = tool;
  const get = (s) => root.querySelector(s);
  const picker = get("[type=file]"),
    output = get("textarea"),
    choices = get("fieldset");
  const results = get(".xr-results"),
    lines = get(".xr-lines"),
    list = get("dl");
  const status = get(".xr-status"),
    selection = get(".xr-selected");
  const copy = get(".xr-copy"),
    undo = get(".xr-undo"),
    jump = get(".xr-jump");
  const presets = [...root.querySelectorAll("[data-pick]")];
  const impact = get(".xr-impact");
  const matches = get(".xr-check");
  const sample = makeDocx();
  const download = URL.createObjectURL(sample);
  get(".xr-download").href = download;

  // Long comments can push the last category out of view on a phone.
  const monitor = new ResizeObserver(() => {
    const scrollable = list.scrollHeight > list.clientHeight;
    get(".xr-more").hidden = !scrollable;
    if (scrollable) list.tabIndex = 0;
    else list.removeAttribute("tabindex");
  });
  monitor.observe(list);

  let comparisons = [],
    paragraphs = [],
    usingSample = false,
    reader,
    timeout,
    version = 0;

  function stop() {
    clearTimeout(timeout);
    reader?.terminate();
    reader = null;
  }

  function reset() {
    stop();
    version++;
    paragraphs = [];
    usingSample = false;
    picker.value = "";
    output.value = "";
    lines.scrollTop = list.scrollTop = 0;
    lines.replaceChildren();
    list.replaceChildren();
    get("bdi").textContent = "No file open";
    get(".xr-example").hidden = true;
    get(".xr-own").hidden = false;
    get(".xr-why").textContent = "";
    comparisons = [];
    matches.textContent = "";
    impact.querySelector("strong").textContent = "";
    impact.querySelector("span").textContent = "";
    selection.textContent = "";
    status.classList.remove("xr-complete");
    choices.disabled = false;
    results.hidden = jump.hidden = undo.hidden = copy.disabled = true;
    status.textContent = "Cleared. Your clipboard is unchanged.";
  }

  const editing = "Editing your copy. Discard edits to change the ticked paragraphs.";

  function compare(text) {
    let count = 0;
    let category;
    let skipped = false;

    for (const { key, value, badge } of comparisons) {
      const label = compareValue(text, key, value);

      if (label === "Exact match") {
        count++;
        category = categories[key];
      }

      if (label === "Not compared") skipped = true;
      if (badge.textContent === label) continue;
      badge.textContent = label;
      badge.classList.toggle("xr-match", label === "Exact match");
    }

    matches.hidden = !comparisons.length;
    let message = `${count} exact matches in stored details ↓`;
    if (count === 1) message = `Exact match · ${category} ↓`;
    if (skipped) message = "Copy too long for comparison ↓";
    if (matches.textContent !== message) matches.textContent = message;
  }

  function update(result) {
    version++;
    const edited = !result;
    const text = output.value;
    copy.disabled = !text.trim();
    compare(text);
    const feedback = edited ? editing : "";
    if (selection.textContent !== feedback) selection.textContent = feedback;
    if (edited && choices.disabled) return;

    choices.disabled = edited;
    undo.hidden = !edited;
    jump.hidden = false;

    for (const button of presets) {
      button.disabled = edited || !paragraphs.length;
      button.setAttribute("aria-pressed", String(button.dataset.pick === result?.choice));
    }

    impact.querySelector("strong").textContent = edited ? "Edited text" : result.summary;
    impact.querySelector("span").textContent = edited
      ? "The ticks show your starting point. Check the box itself to see what you’ll copy."
      : result.reason;
  }

  function choose(action) {
    const boxes = [...lines.querySelectorAll("input")];

    if (action) {
      const selected = selectRows(paragraphs, action, usingSample);
      boxes.forEach((box, index) => (box.checked = selected[index]));
    }

    const result = handoff(
      paragraphs,
      boxes.map((box) => box.checked),
      usingSample,
    );
    output.value = result.text;
    output.scrollTop = 0;
    update(result);
  }

  function display(data, isSample) {
    usingSample = isSample;
    paragraphs = data.paragraphs;
    for (const button of presets)
      button.hidden = !isSample && button.dataset.pick !== "all";

    for (const text of data.paragraphs) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.autocomplete = "off";
      const words = document.createElement("span");
      words.textContent = text;
      words.dir = "auto";
      const state = document.createElement("small");
      state.setAttribute("aria-hidden", "true");
      label.append(box, words, state);
      lines.append(label);
    }

    comparisons = evidence(list, data);
    get(".xr-why").textContent = isSample
      ? "The old time and the staffing comment are still in the Word file. In the customer notice, change 10 am to 9 am to see the match move from the addition to the deletion."
      : "See “Open a DOCX” for the parts we check. “None detected” doesn’t mean the file is empty. The original file stays unchanged.";
    const total = paragraphs.length;
    status.textContent = total
      ? `Inspection complete. ${total} ${total === 1 ? "paragraph" : "paragraphs"} available.`
      : "No supported paragraphs found. Check the original file.";
    status.classList.toggle("xr-complete", total > 0);
    results.hidden = false;
    choose(isSample ? "notice" : "none");
  }

  function open(file) {
    reset();
    const isSample = file === sample;
    get(".xr-example").hidden = !isSample;
    get(".xr-own").hidden = isSample;
    get("bdi").textContent = isSample ? "Sample · " + sampleName : file.name;
    get(".xr-open").open = false;
    status.textContent = "Reading in this browser…";

    function fail(reason) {
      stop();
      status.textContent =
        reason + " No text selected. Choose another file or reset the sample.";
    }

    try {
      const job = new Reader();
      reader = job;
      timeout = setTimeout(() => fail("Inspection timed out."), 10000);

      job.onmessage = ({ data }) => {
        if (reader !== job) return;
        stop();
        if (data.error) fail(data.error);
        else display(data.result, isSample);
      };

      job.onerror = (event) => {
        event.preventDefault();
        if (reader === job) fail("Inspection is unavailable in this browser.");
      };

      job.postMessage(file);
    } catch {
      fail("Inspection is unavailable in this browser.");
    }
  }

  picker.onchange = () => {
    const file = picker.files[0];

    if (file) {
      open(file);
      get(".xr-open summary").focus();
    }
  };

  get(".xr-sample").onclick = () => open(sample);
  get(".xr-clear").onclick = reset;
  lines.onchange = () => choose();
  for (const button of presets) button.onclick = () => choose(button.dataset.pick);

  jump.onclick = () => {
    get(".xr-selection").scrollIntoView({ block: "start" });
    output.focus({ preventScroll: true });
  };

  matches.onclick = get(".xr-evidence").onclick = () => {
    get(".xr-traces").scrollIntoView({ block: "start" });
    get("#xr-stored").focus({ preventScroll: true });
  };

  output.oninput = () => update();

  undo.onclick = () => {
    choose();
    output.focus();
  };

  get(".xr-empty").onclick = () => choose("none");

  copy.onclick = async () => {
    const current = version;

    try {
      await navigator.clipboard.writeText(output.value);
      if (current === version)
        selection.textContent =
          "Copied the selected plain text. The original file is unchanged.";
    } catch {
      if (current !== version) return;
      output.focus();
      output.select();
      selection.textContent =
        "Automatic copying is unavailable. Use your device’s Copy command on the highlighted text.";
    }
  };

  open(sample);
  window.addEventListener("pagehide", reset);

  return () => {
    monitor.disconnect();
    reset();
    URL.revokeObjectURL(download);
    window.removeEventListener("pagehide", reset);
  };
}
