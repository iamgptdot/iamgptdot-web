export const levels = ["Watch", "Elevated", "High", "Critical"];

export const rules = [
  "Watch requires evidence covering all five areas and no substantiated gap. A capability signal alone prompts closer review.",
  "Elevated requires a documented, consequential oversight gap in a test or a contained incident. An assessment can show opportunity without proving intent.",
  "High follows a substantiated major control failure in operational use or verified deployment of severe capabilities with materially inadequate safeguards.",
  "Critical requires an ongoing, independently corroborated failure to contain activity with a credible path to catastrophic harm.",
];

export const areas = [
  "Autonomy",
  "AI research and self-improvement",
  "Loss of control",
  "Dangerous capabilities",
  "Exposure and safeguards",
];

export function classify(states) {
  for (const [flag, level] of [
    ["Uncontained", "Critical"],
    ["Major", "High"],
    ["Gap", "Elevated"],
    ["Unknown", "Unrated"],
  ])
    if (states.includes(flag)) return level;

  return "Watch";
}

export function archive(rows) {
  const dates = new Set();

  function requireValue(ok) {
    if (!ok) throw Error("Invalid clock edition");
  }

  function prose(...values) {
    requireValue(values.every((v) => typeof v === "string" && v.trim()));
  }

  requireValue(rows.length);

  for (const e of rows) {
    requireValue(
      !dates.has(e.date) &&
        /^\d{4}-\d\d-\d\d$/.test(e.date) &&
        new Date(e.date).toISOString().startsWith(e.date),
    );
    dates.add(e.date);

    requireValue(e.version === 1 && ["Low", "Moderate", "High"].includes(e.confidence));
    prose(e.change, e.headline, e.summary, e.contextNote, e.confidenceNote);
    requireValue(
      e.signals.length === 5 &&
        e.forecasts.length === 3 &&
        e.coverage.length &&
        e.sources.length,
    );

    for (const s of e.sources) {
      prose(s.title, s.date, s.type, s.url);
      const u = new URL(s.url);
      requireValue(u.protocol === "https:" && !u.username && !u.password);
    }

    function links(refs) {
      requireValue(
        Array.isArray(refs) &&
          refs.length &&
          refs.every((i) => Number.isInteger(i) && e.sources[i]),
      );
    }

    links(e.confidenceRefs);
    links(e.context);

    e.signals.forEach((s, i) => {
      requireValue(
        s.title === areas[i] &&
          ["Unknown", "Covered", "Signal", "Gap", "Major", "Uncontained"].includes(
            s.state,
          ),
      );
      prose(s.finding, s.limit, s.watch);
      links(s.refs);
    });
    requireValue(e.level === classify(e.signals.map((s) => s.state)));

    requireValue(new Set(e.forecasts.map((f) => f.title)).size === 3);

    for (const f of e.forecasts) {
      prose(f.title, f.status, f.criterion, f.outlook);
      links(f.refs);
    }

    for (const c of e.coverage) {
      prose(c.text);
      links(c.refs);
    }
  }

  const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date));

  for (const [i, current] of sorted.entries()) {
    const prior = sorted[i + 1];
    if (
      !prior ||
      levels.indexOf(prior.level) < 1 ||
      levels.indexOf(current.level) >= levels.indexOf(prior.level)
    )
      continue;

    const closure = current.closure;
    prose(closure?.containment, closure?.retest);
    requireValue(
      Array.isArray(closure.refs) &&
        closure.refs.length &&
        closure.refs.every((n) => Number.isInteger(n) && current.sources[n]),
    );
  }

  return sorted;
}
