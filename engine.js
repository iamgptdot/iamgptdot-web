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
    (Date.parse(date + "T" + time + "Z") - Math.floor(ms / 60000) * 60000) / 60000,
  );
  const offset = "UTC" + (minutes < 0 ? "−" : "+") + formatMinutes(Math.abs(minutes));

  return { date, time, offset, work: time >= "09:00" && time < "17:00" };
}

export function slots(zone, start) {
  return Array.from({ length: 96 }, (_, i) => local(zone, start + i * 900000).work);
}
