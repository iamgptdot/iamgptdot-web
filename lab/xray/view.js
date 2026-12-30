import Reader from "./worker.js?worker&inline";
import { makeDocx, sampleName } from "./sample.js";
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

const tool = /* HTML */ ` <p class="prompt xr-example">
    <b>Try the fictional shop file.</b> Tick just the opening hours, then review the
    selected plain text. Nothing goes to an AI here.
  </p>
  <p class="prompt xr-own" hidden>
    <b>What does your task need?</b> Tick only the paragraphs that help. You can cut
    individual words from the selected text before copying. Nothing goes to an AI here.
  </p>
  <div class="xray">
    <div class="xr-bar">
      <strong class="xr-file"><bdi></bdi></strong>
      <button class="xr-sample">Reset sample</button>
      <button class="xr-clear">Clear</button>
    </div>
    <details class="xr-open">
      <summary>Open your own Word file</summary>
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
    <p class="xr-status" role="status"></p>
    <div class="xr-results" hidden>
      <div class="xr-sheet">
        <fieldset>
          <legend>Choose paragraphs</legend>
          <p>
            These lines keep additions and leave out deletions and directly hidden text.
            Word may display the file differently.
          </p>
          <button class="xr-skip">Skip to selected text</button>
          <div class="xr-lines"></div>
        </fieldset>
        <button class="xr-jump" hidden>Review selected text ↓</button>
        <div class="xr-traces">
          <h2 id="xr-stored">Stored in this file</h2>
          <p class="xr-more" hidden>Scroll within the list to see all five categories.</p>
          <dl aria-labelledby="xr-stored"></dl>
          <p class="xr-why"></p>
        </div>
      </div>
      <div class="xr-selection">
        <h2><label for="xr-output">Selected plain text</label></h2>
        <p id="xr-hint">
          You can edit the words here. Copy sends only the text in this box to your
          clipboard, which other apps or devices may be able to read.
        </p>
        <textarea
          id="xr-output"
          rows="4"
          autocomplete="off"
          spellcheck="false"
          autocorrect="off"
          autocapitalize="off"
          aria-describedby="xr-hint"
          dir="auto"
        ></textarea>
        <div class="actions">
          <button class="primary xr-copy" disabled>Copy selected text</button>
          <button class="xr-undo" hidden>Discard edits</button>
          <button class="xr-empty">Clear selection</button>
        </div>
        <p class="xr-selected" role="status"></p>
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
        on individual stretches of text. It can’t reproduce Word’s layout or remove
        anything from the file.
      </p>
      <p>
        We ran the
        <a class="xr-download" download="${sampleName}">fictional shop DOCX</a>
        through <a href="https://pandoc.org/MANUAL.html#option--track-changes">Pandoc</a>,
        a document converter. With version 3.1.11.1, plain text in
        <code>accept</code> mode kept 10 am and left out the comment. In
        <code>all</code> mode we got both opening times and the comment. Both modes
        included the hidden line “Managers’ draft only.”
      </p>
      <p>
        That comparison tells us how one converter handled one file. It can’t tell us what
        a particular AI service reads. If the words in the box are enough, paste those
        instead of attaching the original.
      </p>
    </details>
  </div>`;

function evidence(list, findings) {
  for (const [key, label] of Object.entries(categories)) {
    const values = findings[key];
    const row = document.createElement("div");
    if (values.length) row.className = "xr-" + key;
    const term = document.createElement("dt");
    term.textContent = label;
    row.append(term);

    for (const value of values.length ? values : ["None detected"]) {
      const detail = document.createElement("dd");
      detail.textContent = value;
      detail.dir = "auto";
      row.append(detail);
    }

    list.append(row);
  }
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

  let reader,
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
    picker.value = "";
    output.value = "";
    lines.scrollTop = list.scrollTop = 0;
    lines.replaceChildren();
    list.replaceChildren();
    get("bdi").textContent = "No file open";
    get(".xr-example").hidden = true;
    get(".xr-own").hidden = false;
    get(".xr-why").textContent = "";
    selection.textContent = "";
    choices.disabled = false;
    results.hidden = jump.hidden = undo.hidden = copy.disabled = true;
    status.textContent = "Cleared. Your clipboard is unchanged.";
  }

  function update() {
    version++;
    copy.disabled = !output.value.trim();
    const count = lines.querySelectorAll(":checked").length;
    jump.hidden = copy.disabled;
    const total = lines.childElementCount;
    const message = choices.disabled
      ? "Editing your copy. Discard edits to change the ticked paragraphs."
      : `${count} of ${total} ${total === 1 ? "paragraph" : "paragraphs"} selected.`;
    if (selection.textContent !== message) selection.textContent = message;
  }

  function choose() {
    choices.disabled = false;
    undo.hidden = true;
    output.value = Array.from(
      lines.querySelectorAll(":checked"),
      (box) => box.nextElementSibling.textContent,
    ).join("\n\n");
    update();
  }

  function display(data, isSample) {
    for (const text of data.paragraphs) {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      box.autocomplete = "off";
      const words = document.createElement("span");
      words.textContent = text;
      words.dir = "auto";
      label.append(box, words);
      lines.append(label);
    }

    evidence(list, data);
    get(".xr-why").textContent = isSample
      ? "The staffing comment stays out automatically. The keyholders’ arrival time is ordinary text, so it’s up to you to leave that line out of the notice."
      : "Only ticked paragraphs enter the box below. An addition may already be in a paragraph. “None detected” applies only to the parts checked.";
    const total = data.paragraphs.length;
    status.textContent = total
      ? `Inspection complete. ${total} ${total === 1 ? "paragraph" : "paragraphs"} available.`
      : "No supported paragraphs found. Check the original file.";
    results.hidden = false;
    choose();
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
  lines.onchange = choose;

  jump.onclick = get(".xr-skip").onclick = () => {
    get(".xr-selection").scrollIntoView({ block: "start" });
    output.focus();
  };

  output.oninput = () => {
    choices.disabled = true;
    undo.hidden = false;
    update();
  };

  undo.onclick = () => {
    choose();
    output.focus();
  };

  get(".xr-empty").onclick = () => {
    for (const box of lines.querySelectorAll(":checked")) box.checked = false;
    choose();
  };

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
