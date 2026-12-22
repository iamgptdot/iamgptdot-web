// Enumerate simple directed paths only. A closed gate removes that edge.
export function routes(edges, source, sinks) {
  const paths = [];
  function visit(path) {
    const node = path.at(-1);
    if (sinks.includes(node)) paths.push(path);
    for (const [from, to, enabled] of edges)
      if (enabled && from === node && !path.includes(to)) visit([...path, to]);
  }
  visit([source]);
  return paths;
}

export function revise(events, index, event) {
  const next = events.slice();
  if (event) next[index] = event;
  else next.splice(index, 1);
  return next;
}

export function compare(events, a, b) {
  const fields = (name) =>
    new Set(
      events.filter((e) => e.recipient === name).flatMap((e) => e.fields),
    );
  const left = fields(a),
    right = fields(b);
  return {
    left,
    right,
    union: new Set([...left, ...right]),
    overlap: [...left].filter((x) => right.has(x)),
  };
}

export function candidates(data, note, mask) {
  const actual = data.roster[data.truth[note]];
  return Object.keys(data.roster).filter((id) =>
    actual.every((v, i) => !mask[i] || data.roster[id][i] === v),
  );
}

export function score(data, run) {
  const rows = Object.entries(data.truth).flatMap(([task, fields]) =>
    Object.entries(fields).map(([field, expected]) => {
      const value = run.response[task][field];
      return {
        task,
        field,
        expected,
        value,
        state:
          value === expected ? "Correct" : value === null ? "Unknown" : "Wrong",
      };
    }),
  );
  return {
    rows,
    counts: ["Correct", "Unknown", "Wrong"].map(
      (s) => rows.filter((r) => r.state === s).length,
    ),
    bytes: new TextEncoder().encode(run.record).length,
    markers: data.markers.filter((m) => run.record.includes(m)).length,
  };
}
