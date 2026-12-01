/* Live GitHub contributions for the activity box.
   Reads the public contributions calendar (no token needed) and is cached by
   Next for an hour, so the box refreshes itself without a redeploy. */

export type Day = { date: string; level: number; count: number } | null; // null = future padding
export type Activity = { weeks: Day[][]; total: number; from: string; to: string };

const WEEKS = 26;

export async function getActivity(user: string): Promise<Activity | null> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { "User-Agent": "Mozilla/5.0 (portfolio-site)" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const html = await res.text();

    const counts = new Map<string, number>();
    for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
      const n = m[2].match(/^(\d+|No) contribution/);
      if (n) counts.set(m[1], n[1] === "No" ? 0 : +n[1]);
    }
    const byDate = new Map<string, { level: number; count: number }>();
    for (const m of html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/g)) {
      const tag = m[0];
      const date = tag.match(/data-date="([^"]+)"/)?.[1];
      const level = +(tag.match(/data-level="(\d)"/)?.[1] ?? 0);
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      if (date) byDate.set(date, { level, count: id ? counts.get(id) ?? 0 : 0 });
    }
    if (!byDate.size) return null;

    const dates = [...byDate.keys()].sort();
    const last = new Date(dates[dates.length - 1] + "T00:00:00Z");
    const start = new Date(last);
    start.setUTCDate(start.getUTCDate() - last.getUTCDay() - (WEEKS - 1) * 7); // the Sunday 25 weeks back

    const weeks: Day[][] = [];
    let total = 0;
    for (let w = 0; w < WEEKS; w++) {
      const week: Day[] = [];
      for (let d = 0; d < 7; d++) {
        const day = new Date(start);
        day.setUTCDate(start.getUTCDate() + w * 7 + d);
        const key = day.toISOString().slice(0, 10);
        const v = byDate.get(key);
        if (day > last || !v) week.push(null);
        else { week.push({ date: key, ...v }); total += v.count; }
      }
      weeks.push(week);
    }
    return { weeks, total, from: start.toISOString().slice(0, 10), to: dates[dates.length - 1] };
  } catch {
    return null;
  }
}
