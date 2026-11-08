import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
} from "recharts";
import { COLORS, EVENT_TITLES, langColor } from "../constants";

/* ---------------------------------------------------------
   Dil kompozisyonu — halka grafik yerine baskı şeridi
   --------------------------------------------------------- */

export function LanguageComposition({ languages, totalRepos }) {
  if (!languages?.length) return null;
  const total = totalRepos || languages.reduce((s, l) => s + l.count, 0);

  return (
    <div>
      <div
        className="langbar"
        role="img"
        aria-label={languages
          .map((l) => `${l.name} yüzde ${Math.round((l.count / total) * 100)}`)
          .join(", ")}
      >
        {languages.map((l, i) => (
          <div
            key={l.name}
            className="langbar__seg"
            style={{
              width: `${(l.count / total) * 100}%`,
              background: langColor(l.name, i),
            }}
            title={`${l.name}: ${l.count} repo`}
          />
        ))}
      </div>

      <div className="legend">
        {languages.map((l, i) => {
          const pct = (l.count / total) * 100;
          return (
            <div className="legend__row" key={l.name}>
              <span className="legend__dot" style={{ background: langColor(l.name, i) }} />
              <span className="legend__name">{l.name}</span>
              <span className="legend__count">{l.count} repo</span>
              <span className="legend__pct">%{pct.toFixed(pct < 10 ? 1 : 0)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Katkı ısı haritası — gravür nokta ızgarası
   --------------------------------------------------------- */

const HEAT_STEPS = [
  "rgba(22,23,27,0.045)",
  "rgba(22,23,27,0.20)",
  "rgba(22,23,27,0.36)",
  "rgba(22,23,27,0.56)",
  "rgba(22,23,27,0.82)",
];

const MONTHS = [
  "Oca", "Şub", "Mar", "Nis", "May", "Haz",
  "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
];

export function HeatMap({ events }) {
  if (!events || events.length === 0) return null;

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
  events.forEach((e) => {
    const key = e.created_at?.slice(0, 10);
    if (key && days[key] !== undefined) days[key]++;
  });

  const entries = Object.entries(days);
  const maxVal = Math.max(...Object.values(days), 1);
  const activeDays = Object.values(days).filter((v) => v > 0).length;

  const step = (val) => {
    if (val === 0) return HEAT_STEPS[0];
    const i = Math.min(4, 1 + Math.floor((val / maxVal) * 3.999));
    return HEAT_STEPS[i];
  };

  const weeks = [];
  for (let i = 0; i < entries.length; i += 7) {
    const week = entries.slice(i, i + 7);
    if (week.length) weeks.push(week);
  }

  const monthLabels = [];
  weeks.forEach((week, wi) => {
    const d = new Date(week[0][0]);
    if (d.getDate() <= 7) monthLabels.push({ idx: wi, label: MONTHS[d.getMonth()] });
  });

  return (
    <div>
      <div className="chart-note">
        <span>
          Son 52 haftada <b>{activeDays} gün</b> aktif
        </span>
        <span>En yoğun gün {maxVal} olay</span>
        <span>GitHub olay akışı son 90 günü kapsar</span>
      </div>

      <div className="heat">
        <div className="heat__months" aria-hidden="true">
          {weeks.map((_, wi) => {
            const ml = monthLabels.find((m) => m.idx === wi);
            return (
              <div key={wi} className="heat__month">
                {ml ? ml.label : ""}
              </div>
            );
          })}
        </div>
        <div className="heat__grid">
          {weeks.map((week, wi) => (
            <div className="heat__week" key={wi}>
              {week.map(([date, count]) => (
                <div
                  key={date}
                  className="heat__cell"
                  title={`${date}: ${count} olay`}
                  style={{ background: step(count) }}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="heat__scale">
          <span>Az</span>
          {HEAT_STEPS.map((c, i) => (
            <span
              key={i}
              style={{
                width: 10,
                height: 10,
                background: c,
                border: "1px solid rgba(22,23,27,0.12)",
                display: "inline-block",
              }}
            />
          ))}
          <span>Çok</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Saatlik / günlük ritim
   --------------------------------------------------------- */

export function CommitTimeHeatmap({ events }) {
  if (!events || events.length === 0) return null;

  const hours = Array(24).fill(0);
  const dayNames = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const dayActivity = Array(7).fill(0);

  events.forEach((e) => {
    const d = new Date(e.created_at);
    hours[d.getHours()]++;
    dayActivity[d.getDay()]++;
  });

  const maxHour = Math.max(...hours, 1);
  const maxDay = Math.max(...dayActivity, 1);
  const peakHour = hours.indexOf(Math.max(...hours));
  const peakDay = dayNames[dayActivity.indexOf(Math.max(...dayActivity))];

  return (
    <div>
      <div className="chart-note">
        <span>
          En aktif saat <b>{String(peakHour).padStart(2, "0")}:00</b>
        </span>
        <span>
          En aktif gün <b>{peakDay}</b>
        </span>
      </div>

      <div style={{ marginBottom: 24 }}>
        <div className="tally__label" style={{ margin: "0 0 10px" }}>
          Saatlik dağılım
        </div>
        <div className="hist">
          {hours.map((count, h) => (
            <div
              key={h}
              className="hist__bar"
              title={`${h}:00 — ${count} olay`}
              style={{ height: `${Math.max((count / maxHour) * 100, 2)}%` }}
            />
          ))}
        </div>
        <div className="hist__axis" aria-hidden="true">
          {[0, 6, 12, 18, 23].map((h) => (
            <span key={h}>{String(h).padStart(2, "0")}:00</span>
          ))}
        </div>
      </div>

      <div>
        <div className="tally__label" style={{ margin: "0 0 10px" }}>
          Günlük dağılım
        </div>
        <div className="daybars">
          {dayNames.map((name, d) => (
            <div className="daybars__col" key={d} title={`${name}: ${dayActivity[d]} olay`}>
              <div
                className="daybars__bar"
                style={{ height: `${Math.max((dayActivity[d] / maxDay) * 52, 3)}px` }}
              />
              <span className="daybars__label">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Olay türleri
   --------------------------------------------------------- */

const BAR_INKS = [
  COLORS.vermilion,
  COLORS.teal,
  COLORS.ochre,
  COLORS.indigo,
  COLORS.olive,
  COLORS.plum,
  COLORS.petrol,
  COLORS.rust,
];

export function ContributionTypeChart({ events }) {
  if (!events || events.length === 0) return null;

  const typeMap = {};
  events.forEach((e) => {
    const type = e.type || "Unknown";
    typeMap[type] = (typeMap[type] || 0) + 1;
  });

  const types = Object.entries(typeMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const total = types.reduce((s, [, c]) => s + c, 0);

  return (
    <div>
      <div className="chart-note">
        <span>Son {events.length} olay</span>
        <span>{types.length} tür</span>
      </div>
      <div className="hbars">
        {types.map(([type, count], i) => {
          const pct = (count / total) * 100;
          const label = EVENT_TITLES[type] || type.replace("Event", "");
          return (
            <div className="hbar" key={type}>
              <span className="hbar__label" title={label}>
                {label}
              </span>
              <div className="hbar__track">
                <div
                  className="hbar__fill"
                  style={{ width: `${pct}%`, background: BAR_INKS[i % BAR_INKS.length] }}
                />
              </div>
              <span className="hbar__val">
                {count} · %{pct.toFixed(0)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------
   Aktivite eğrisi
   --------------------------------------------------------- */

export function ActivityChart({ username, initialEvents }) {
  const [mode, setMode] = useState("weekly");
  const [year, setYear] = useState(new Date().getFullYear());
  const [allEvents, setAllEvents] = useState(initialEvents || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialEvents?.length) {
      setAllEvents(initialEvents);
      return;
    }
    if (!username) return;
    setLoading(true);
    import("axios").then(({ default: axios }) =>
      axios
        .get(`/api/github?username=${encodeURIComponent(username)}&type=events`)
        .then((res) => setAllEvents(res.data.events || []))
        .catch(() => {})
        .finally(() => setLoading(false))
    );
  }, [username, initialEvents]);

  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];

  let chartData = [];
  if (allEvents.length) {
    const filtered = allEvents.filter(
      (e) => mode === "yearly" || new Date(e.created_at).getFullYear() === year
    );

    if (mode === "weekly") {
      const keys = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
      const map = Object.fromEntries(keys.map((k) => [k, 0]));
      filtered.forEach((e) => {
        const short = new Date(e.created_at).toLocaleDateString("tr-TR", {
          weekday: "short",
        });
        const key = short.charAt(0).toUpperCase() + short.slice(1, 3);
        if (map[key] !== undefined) map[key]++;
      });
      chartData = keys.map((k) => ({ label: k, aktivite: map[k] }));
    } else if (mode === "monthly") {
      const keys = MONTHS;
      const map = Object.fromEntries(keys.map((k) => [k, 0]));
      filtered.forEach((e) => {
        map[keys[new Date(e.created_at).getMonth()]]++;
      });
      chartData = keys.map((k) => ({ label: k, aktivite: map[k] }));
    } else {
      const map = {};
      allEvents.forEach((e) => {
        const y = new Date(e.created_at).getFullYear().toString();
        map[y] = (map[y] || 0) + 1;
      });
      chartData = Object.entries(map)
        .sort((a, b) => a[0] - b[0])
        .map(([y, v]) => ({ label: y, aktivite: v }));
    }
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "center",
          marginBottom: 18,
        }}
      >
        <div className="seg" role="group" aria-label="Zaman aralığı">
          {[
            ["weekly", "Haftalık"],
            ["monthly", "Aylık"],
            ["yearly", "Yıllık"],
          ].map(([m, label]) => (
            <button
              key={m}
              type="button"
              className="seg__btn"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
            >
              {label}
            </button>
          ))}
        </div>

        {mode !== "yearly" && (
          <div className="years">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                className="years__btn"
                aria-pressed={year === y}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="empty">Veri getiriliyor…</div>
      ) : chartData.length > 0 && chartData.some((d) => d.aktivite > 0) ? (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={chartData} margin={{ top: 10, right: 8, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.vermilion} stopOpacity={0.14} />
                <stop offset="100%" stopColor={COLORS.vermilion} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={COLORS.rule} strokeDasharray="1 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: COLORS.ink3, fontSize: 10, fontFamily: "Azeret Mono" }}
              axisLine={{ stroke: COLORS.ruleStrong }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: COLORS.ink3, fontSize: 10, fontFamily: "Azeret Mono" }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              formatter={(v) => [v, "Olay"]}
              contentStyle={{
                background: COLORS.paperHi,
                border: `1px solid ${COLORS.ink}`,
                borderRadius: 0,
                fontFamily: "Azeret Mono, monospace",
                fontSize: 11,
                color: COLORS.ink,
              }}
              labelStyle={{ color: COLORS.ink3, fontSize: 10 }}
              itemStyle={{ color: COLORS.vermilion }}
              cursor={{ stroke: COLORS.vermilion, strokeDasharray: "2 3" }}
            />
            <Area type="monotone" dataKey="aktivite" stroke="none" fill="url(#actGrad)" />
            <Line
              type="monotone"
              dataKey="aktivite"
              name="Olay"
              stroke={COLORS.ink}
              strokeWidth={1.6}
              dot={{ r: 3, fill: COLORS.vermilion, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: COLORS.vermilion, stroke: COLORS.ink, strokeWidth: 1 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="empty">Bu dönem için veri bulunamadı.</div>
      )}
    </div>
  );
}
