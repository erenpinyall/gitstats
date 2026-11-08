export const MONTHS = [
  "Oca",
  "Şub",
  "Mar",
  "Nis",
  "May",
  "Haz",
  "Tem",
  "Ağu",
  "Eyl",
  "Eki",
  "Kas",
  "Ara",
];

const DAY_NAMES = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

export function buildLanguageInsights(repos = [], limit = 8) {
  const counts = {};
  repos.forEach((repo) => {
    if (!repo.language) return;
    counts[repo.language] = (counts[repo.language] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "tr"))
    .slice(0, limit);
}

export function buildHeatmap(events = []) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  const mondayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - mondayOffset);

  const days = {};
  for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
    days[d.toISOString().slice(0, 10)] = 0;
  }
  events.forEach((event) => {
    const key = event.created_at?.slice(0, 10);
    if (key && days[key] !== undefined) days[key]++;
  });

  const entries = Object.entries(days);
  const maxVal = Math.max(...Object.values(days), 1);
  const activeDays = Object.values(days).filter((value) => value > 0).length;

  const weeks = [];
  for (let i = 0; i < entries.length; i += 7) {
    const week = entries.slice(i, i + 7);
    if (week.length) weeks.push(week);
  }

  const monthLabels = [];
  weeks.forEach((week, index) => {
    const date = new Date(week[0][0]);
    if (date.getDate() <= 7) {
      monthLabels.push({ index, label: MONTHS[date.getMonth()] });
    }
  });

  return { weeks, monthLabels, maxVal, activeDays, total: events.length };
}

export function buildRhythm(events = []) {
  const hours = Array(24).fill(0);
  const dayActivity = Array(7).fill(0);

  events.forEach((event) => {
    const date = new Date(event.created_at);
    hours[date.getHours()]++;
    dayActivity[date.getDay()]++;
  });

  const maxHour = Math.max(...hours, 1);
  const maxDay = Math.max(...dayActivity, 1);
  const peakHour = hours.indexOf(Math.max(...hours));
  const peakDay = DAY_NAMES[dayActivity.indexOf(Math.max(...dayActivity))];

  return { hours, dayActivity, dayNames: DAY_NAMES, maxHour, maxDay, peakHour, peakDay };
}

export function buildEventTypes(events = []) {
  const typeMap = {};
  events.forEach((event) => {
    const type = event.type || "Unknown";
    typeMap[type] = (typeMap[type] || 0) + 1;
  });

  const types = Object.entries(typeMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const total = types.reduce((sum, [, count]) => sum + count, 0);

  return { types, total };
}

export function buildActivitySeries(events = [], mode = "weekly", year) {
  if (!events.length) return [];

  const filtered = events.filter(
    (event) =>
      mode === "yearly" || new Date(event.created_at).getFullYear() === year
  );

  if (mode === "weekly") {
    const keys = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    const map = Object.fromEntries(keys.map((key) => [key, 0]));
    filtered.forEach((event) => {
      const weekday = new Date(event.created_at).toLocaleDateString("tr-TR", {
        weekday: "short",
      });
      const key = weekday.charAt(0).toUpperCase() + weekday.slice(1, 3);
      if (map[key] !== undefined) map[key]++;
    });
    return keys.map((key) => ({ label: key, value: map[key] }));
  }

  if (mode === "monthly") {
    const map = Object.fromEntries(MONTHS.map((key) => [key, 0]));
    filtered.forEach((event) => {
      map[MONTHS[new Date(event.created_at).getMonth()]]++;
    });
    return MONTHS.map((key) => ({ label: key, value: map[key] }));
  }

  const map = {};
  events.forEach((event) => {
    const key = new Date(event.created_at).getFullYear().toString();
    map[key] = (map[key] || 0) + 1;
  });
  return Object.entries(map)
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([label, value]) => ({ label, value }));
}

export function getActivityYears(events = []) {
  const years = [
    ...new Set(events.map((event) => new Date(event.created_at).getFullYear())),
  ].sort((a, b) => b - a);
  if (years.length === 0) years.push(new Date().getFullYear());
  return years;
}
