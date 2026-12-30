// These are editorial choices for Saturday hours.docx only. A file opened by
// the reader never gets a preset, even if its contents or name match the sample.
const briefs = {
  notice: [0, 1],
  staff: [0, 2],
};

export function selectRows(paragraphs, action, sample) {
  return paragraphs.map(
    (_, index) =>
      action === "all" || (sample && briefs[action]?.includes(index) === true),
  );
}

export function handoff(paragraphs, checked, sample) {
  const rows = paragraphs.filter((_, index) => checked[index]);
  const count = rows.length;
  const total = paragraphs.length;
  const result = {
    text: rows.join("\n\n"),
    choice: "",
    summary: `${count} of ${total} ${total === 1 ? "paragraph" : "paragraphs"} selected`,
    reason: "",
  };

  if (!total) result.reason = "Review the stored details below.";
  else if (!count) {
    result.reason =
      "Tick a paragraph to put it in the copy. The original file stays unchanged.";
  } else if (count === total) {
    result.choice = "all";
    result.reason = sample
      ? "Even without the staffing comment, you’d share when keyholders arrive and how much the shop saves in wages."
      : "All the paragraphs found are in the copy. Ordinary text can still contain private details.";
  } else if (sample) {
    for (const [choice, indexes] of Object.entries(briefs)) {
      if (count === indexes.length && indexes.every((index) => checked[index]))
        result.choice = choice;
    }

    if (result.choice === "notice")
      result.reason =
        "Customers need the opening and collection times. The keyholders’ arrival time and the wage saving stay out.";
    else if (result.choice === "staff")
      result.reason =
        "Keyholders need to know when to arrive. The reminder leaves out collection times and the wage saving.";
    else {
      const topics = [
        "the opening time",
        "the collection time",
        "the keyholders’ arrival time",
        "the wage saving",
      ];
      result.reason =
        "You’ve left out " +
        new Intl.ListFormat("en-GB").format(topics.filter((_, i) => !checked[i])) +
        ".";
    }
  } else {
    result.reason =
      "Only the ticked paragraphs go into the copy. Check each one for details your task doesn’t need.";
  }

  return result;
}

// Literal substring comparison only. The parser adds display labels to core
// properties, so compare the original values without those labels. Keep work
// bounded even if someone pastes a much larger text into the editor.
export function compareValue(text, group, value) {
  if (text.length > 120000) return "Not compared";
  const needle =
    group === "metadata" ? value.replace(/^(Creator|Last saved by) · /, "") : value;
  return needle && text.includes(needle) ? "Exact match" : "No exact match";
}
