export function formatMinutes(value) {
  const minutes = Math.round(value);
  const pad = (n) => String(n).padStart(2, "0");
  return pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60);
}

const formats = new Map();
export function local(zone, ms) {
  if (!formats.has(zone))
    formats.set(
      zone,
      new Intl.DateTimeFormat("sv-SE", {
        timeZone: zone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }),
    );
  const [date, time] = formats.get(zone).format(ms).split(" ");
  const minutes = Math.round(
    (Date.parse(date + "T" + time + "Z") - Math.floor(ms / 60000) * 60000) /
      60000,
  );
  const offset = "UTC" + (minutes < 0 ? "−" : "+") + formatMinutes(Math.abs(minutes));
  return { date, time, offset, work: time >= "09:00" && time < "17:00" };
}
export function slots(zone, start) {
  return Array.from(
    { length: 96 },
    (_, i) => local(zone, start + i * 900000).work,
  );
}
export function solve(width, height, start, end, walls, astar) {
  const x = (i) => i % width,
    y = (i) => Math.floor(i / width);
  const distance = (a, b) => Math.abs(x(a) - x(b)) + Math.abs(y(a) - y(b));
  const h = (i) => (astar ? distance(i, end) : 0);
  const g = Array(width * height).fill(Infinity),
    parent = [],
    order = [],
    open = new Set([start]);
  g[start] = 0;
  while (open.size) {
    let u;
    for (const i of open) {
      if (
        u === undefined ||
        g[i] + h(i) < g[u] + h(u) ||
        (g[i] + h(i) === g[u] + h(u) && h(i) < h(u))
      )
        u = i;
    }
    open.delete(u);
    order.push(u);
    if (u === end) {
      const path = [];
      for (let i = u; i !== undefined; i = parent[i]) path.push(i);
      return { order, path: path.reverse() };
    }
    for (const v of [u + 1, u + width, u - 1, u - width]) {
      if (distance(u, v) === 1 && !walls.has(v) && g[u] + 1 < g[v]) {
        g[v] = g[u] + 1;
        parent[v] = u;
        open.add(v);
      }
    }
  }
  return { order, path: [] };
}
