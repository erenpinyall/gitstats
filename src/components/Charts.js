import { useState, useEffect, useRef } from "react";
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
import { COLORS, LANG_META, FALLBACK_COLORS } from "../constants";

export function LangPieChart({ languages, totalRepos }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !languages.length) return;
    if (typeof window.Chart === "undefined") return;
    const colors = languages.map(
      (l, i) =>
        LANG_META[l.name]?.color ||
        FALLBACK_COLORS[i % FALLBACK_COLORS.length]
    );
    const icons = languages.map(
      (l) => LANG_META[l.name]?.icon || l.name.slice(0, 2).toUpperCase()
    );
    const texts = languages.map((l) => LANG_META[l.name]?.text || "#fff");

    if (chartRef.current) chartRef.current.destroy();
    chartRef.current = new window.Chart(canvasRef.current, {
      type: "doughnut",
      data: {
        labels: languages.map((l) => l.name),
        datasets: [
          {
            data: languages.map((l) => l.count),
            backgroundColor: colors,
            borderColor: "transparent",
            borderWidth: 0,
            hoverOffset: 24,
          },
          {
            data: languages.map((l) => l.count),
            backgroundColor: colors.map((c) => c + "30"),
            borderColor: "transparent",
            borderWidth: 0,
            weight: 0.15,
            hoverOffset: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "50%",
        plugins: {
          legend: { display: false },
          tooltip: {
            filter: (item) => item.datasetIndex === 0,
            callbacks: {
              label: (ctx) => {
                const pct = ((ctx.parsed / totalRepos) * 100).toFixed(1);
                return ` ${ctx.label}: projelerin %${pct}'i`;
              },
            },
            backgroundColor: "#0d1117",
            borderColor: "#00ff88",
            borderWidth: 1,
            titleColor: "#e6edf3",
            bodyColor: "#7d8590",
            padding: 12,
            cornerRadius: 10,
          },
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 1000,
          easing: "easeInOutQuart",
        },
      },
      plugins: [
        {
          id: "iconLabels",
          afterDatasetsDraw(chart) {
            const { ctx } = chart;
            const meta = chart.getDatasetMeta(0);
            meta.data.forEach((arc, i) => {
              if (i >= languages.length) return;
              const pct = languages[i].count / totalRepos;
              if (pct < 0.05) return;
              const angle = (arc.startAngle + arc.endAngle) / 2;
              const r = (arc.outerRadius + arc.innerRadius) / 2;
              const x = arc.x + Math.cos(angle) * r;
              const y = arc.y + Math.sin(angle) * r;
              ctx.save();
              ctx.fillStyle = texts[i];
              ctx.font = "bold 10px 'JetBrains Mono', monospace";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(icons[i], x, y);
              ctx.restore();
            });
          },
        },
      ],
    });
    return () => chartRef.current?.destroy();
  }, [languages, totalRepos]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "24px",
        }}
      >
        {languages.map((l, i) => {
          const color =
            LANG_META[l.name]?.color ||
            FALLBACK_COLORS[i % FALLBACK_COLORS.length];
          const pct = ((l.count / totalRepos) * 100).toFixed(1);
          return (
            <span
              key={l.name}
              className="lang-badge"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                fontSize: "12px",
                color: COLORS.muted,
                background: "rgba(255,255,255,0.04)",
                padding: "5px 13px",
                borderRadius: "20px",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <span
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "3px",
                  background: color,
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
              <b style={{ fontWeight: "600", color: COLORS.text }}>
                {l.name}
              </b>
              <span style={{ color, fontWeight: "700" }}>%{pct}</span>
            </span>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div
          style={{
            position: "relative",
            height: "300px",
            width: "100%",
            maxWidth: "480px",
          }}
        >
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
}

export function HeatMap({ events }) {
  if (!events || events.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = {};
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days[d.toISOString().slice(0, 10)] = 0;
  }
  events.forEach((e) => {
    const key = e.created_at?.slice(0, 10);
    if (key && days[key] !== undefined) days[key]++;
  });

  const entries = Object.entries(days);
  const maxVal = Math.max(...Object.values(days), 1);
  const totalActive = Object.values(days).filter((v) => v > 0).length;

  const getColor = (val) => {
    if (val === 0) return "rgba(255,255,255,0.04)";
    const i = val / maxVal;
    if (i < 0.25) return "rgba(0,255,136,0.2)";
    if (i < 0.5) return "rgba(0,255,136,0.45)";
    if (i < 0.75) return "rgba(0,255,136,0.7)";
    return "#00ff88";
  };

  const months = [
    "Oca", "Şub", "Mar", "Nis", "May", "Haz",
    "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
  ];
  const weeks = [];
  for (let i = 0; i < entries.length; i += 7)
    weeks.push(entries.slice(i, i + 7));

  const monthLabels = [];
  weeks.forEach((week, wi) => {
    const d = new Date(week[0][0]);
    if (d.getDate() <= 7)
      monthLabels.push({ idx: wi, label: months[d.getMonth()] });
  });

  return (
    <div>
      <div style={{ fontSize: "13px", color: COLORS.muted, marginBottom: "14px" }}>
        Son 365 günde{" "}
        <b style={{ color: COLORS.accent }}>{totalActive} gün</b> aktif olmuşsun
      </div>
      <div style={{ overflowX: "auto", paddingBottom: "8px" }}>
        <div style={{ display: "flex", marginBottom: "4px" }}>
          {weeks.map((_, wi) => {
            const ml = monthLabels.find((m) => m.idx === wi);
            return (
              <div
                key={wi}
                style={{
                  width: "14px",
                  flexShrink: 0,
                  fontSize: "9px",
                  color: COLORS.muted,
                }}
              >
                {ml ? ml.label : ""}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: "2px" }}>
          {weeks.map((week, wi) => (
            <div
              key={wi}
              style={{ display: "flex", flexDirection: "column", gap: "2px" }}
            >
              {week.map(([date, count]) => (
                <div
                  key={date}
                  className="heat-cell"
                  title={`${date}: ${count} aktivite`}
                  style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "2px",
                    background: getColor(count),
                    border: "1px solid rgba(255,255,255,0.04)",
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            marginTop: "10px",
            fontSize: "10px",
            color: COLORS.muted,
          }}
        >
          <span>Az</span>
          {[
            "rgba(255,255,255,0.04)",
            "rgba(0,255,136,0.2)",
            "rgba(0,255,136,0.45)",
            "rgba(0,255,136,0.7)",
            "#00ff88",
          ].map((c, i) => (
            <div
              key={i}
              style={{
                width: "11px",
                height: "11px",
                borderRadius: "2px",
                background: c,
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            />
          ))}
          <span>Çok</span>
        </div>
      </div>
    </div>
  );
}

export function CommitTimeHeatmap({ events }) {
  if (!events || events.length === 0) return null;

  const hours = Array(24).fill(0);
  const dayNames = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  const dayActivity = Array(7).fill(0);

  events.forEach((e) => {
    const d = new Date(e.created_at);
    hours[d.getHours()]++;
    dayActivity[d.getDay()]++;
  });

  const maxHour = Math.max(...hours, 1);
  const maxDay = Math.max(...dayActivity, 1);

  const getBarColor = (val, max) => {
    const ratio = val / max;
    if (ratio === 0) return "rgba(255,255,255,0.04)";
    if (ratio < 0.25) return "rgba(0,255,136,0.25)";
    if (ratio < 0.5) return "rgba(0,255,136,0.45)";
    if (ratio < 0.75) return "rgba(0,255,136,0.7)";
    return COLORS.accent;
  };

  const peakHour = hours.indexOf(Math.max(...hours));
  const peakDay = dayNames[dayActivity.indexOf(Math.max(...dayActivity))];

  return (
    <div>
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "20px" }}>
        <div style={{ fontSize: "13px", color: COLORS.muted }}>
          En aktif saat: <b style={{ color: COLORS.accent }}>{peakHour}:00 - {peakHour + 1}:00</b>
        </div>
        <div style={{ fontSize: "13px", color: COLORS.muted }}>
          En aktif gün: <b style={{ color: COLORS.accent4 }}>{peakDay}</b>
        </div>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <div style={{ fontSize: "12px", color: COLORS.muted, marginBottom: "10px", fontWeight: "600" }}>
          Saatlik Aktivite
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: "3px", height: "80px" }}>
          {hours.map((count, h) => (
            <div
              key={h}
              title={`${h}:00 - ${count} aktivite`}
              style={{
                flex: 1,
                height: `${Math.max((count / maxHour) * 100, 3)}%`,
                background: getBarColor(count, maxHour),
                borderRadius: "3px 3px 0 0",
                transition: "height 0.3s ease, background 0.2s ease",
                cursor: "pointer",
                minWidth: "8px",
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
          {[0, 6, 12, 18, 23].map((h) => (
            <span key={h} style={{ fontSize: "9px", color: COLORS.muted }}>{h}h</span>
          ))}
        </div>
      </div>

      <div>
        <div style={{ fontSize: "12px", color: COLORS.muted, marginBottom: "10px", fontWeight: "600" }}>
          Günlük Aktivite
        </div>
        <div style={{ display: "flex", gap: "6px" }}>
          {dayNames.map((name, d) => (
            <div
              key={d}
              title={`${name}: ${dayActivity[d]} aktivite`}
              style={{
                flex: 1,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  height: `${Math.max((dayActivity[d] / maxDay) * 60, 4)}px`,
                  background: getBarColor(dayActivity[d], maxDay),
                  borderRadius: "4px",
                  marginBottom: "4px",
                  transition: "height 0.3s ease",
                }}
              />
              <span style={{ fontSize: "9px", color: COLORS.muted }}>
                {name.slice(0, 2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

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

  const barColors = [
    COLORS.accent, COLORS.accent3, COLORS.accent4, COLORS.gold,
    COLORS.accent2, "#f97316", "#06b6d4", "#e879f9",
  ];

  const total = types.reduce((s, [, c]) => s + c, 0);

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {types.map(([type, count], i) => {
          const pct = ((count / total) * 100).toFixed(1);
          return (
            <div key={type} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "12px", color: COLORS.muted, width: "120px", flexShrink: 0, textAlign: "right" }}>
                {type.replace("Event", "")}
              </span>
              <div style={{ flex: 1, height: "20px", background: "rgba(255,255,255,0.04)", borderRadius: "6px", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: barColors[i % barColors.length],
                    borderRadius: "6px",
                    transition: "width 0.6s cubic-bezier(.34,1.2,.64,1)",
                    minWidth: "2px",
                  }}
                />
              </div>
              <span style={{ fontSize: "12px", color: COLORS.muted, width: "50px" }}>
                {count} <span style={{ color: barColors[i % barColors.length], fontWeight: "700" }}>({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ActivityChart({ username }) {
  const [mode, setMode] = useState("weekly");
  const [year, setYear] = useState(new Date().getFullYear());
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allEvents, setAllEvents] = useState([]);

  useEffect(() => {
    if (!username) return;
    setLoading(true);
    import("axios").then(({ default: axios }) =>
      axios
        .get(`/api/github?username=${encodeURIComponent(username)}&type=events`)
        .then((res) => setAllEvents(res.data.events || []))
        .catch(() => {})
        .finally(() => setLoading(false))
    );
  }, [username]);

  useEffect(() => {
    if (!allEvents.length) return;
    buildChart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allEvents, mode, year]);

  function buildChart() {
    const filtered = allEvents.filter((e) => {
      if (mode === "yearly") return true;
      return new Date(e.created_at).getFullYear() === year;
    });

    if (mode === "weekly") {
      const keys = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
      const map = {};
      keys.forEach((k) => {
        map[k] = 0;
      });
      filtered.forEach((e) => {
        const short = new Date(e.created_at).toLocaleDateString("tr-TR", {
          weekday: "short",
        });
        const key = short.charAt(0).toUpperCase() + short.slice(1, 3);
        if (map[key] !== undefined) map[key]++;
      });
      setChartData(keys.map((k) => ({ label: k, aktivite: map[k] })));
    } else if (mode === "monthly") {
      const keys = [
        "Oca", "Şub", "Mar", "Nis", "May", "Haz",
        "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
      ];
      const map = {};
      keys.forEach((k) => {
        map[k] = 0;
      });
      filtered.forEach((e) => {
        map[keys[new Date(e.created_at).getMonth()]]++;
      });
      setChartData(keys.map((k) => ({ label: k, aktivite: map[k] })));
    } else {
      const map = {};
      allEvents.forEach((e) => {
        const y = new Date(e.created_at).getFullYear().toString();
        map[y] = (map[y] || 0) + 1;
      });
      setChartData(
        Object.entries(map)
          .sort((a, b) => a[0] - b[0])
          .map(([y, v]) => ({ label: y, aktivite: v }))
      );
    }
  }

  const currentYear = new Date().getFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];

  const tabStyle = (active) => ({
    padding: "6px 16px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    border: `1px solid ${active ? "rgba(0,255,136,0.5)" : "rgba(255,255,255,0.08)"}`,
    background: active ? "rgba(0,255,136,0.1)" : "transparent",
    color: active ? COLORS.accent : COLORS.muted,
    cursor: "pointer",
  });

  return (
    <div>
      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginBottom: "20px",
          alignItems: "center",
        }}
      >
        {[
          ["weekly", "Haftalık"],
          ["monthly", "Aylık"],
          ["yearly", "Yıllık"],
        ].map(([m, label]) => (
          <button
            key={m}
            className="tab-btn"
            style={tabStyle(mode === m)}
            onClick={() => setMode(m)}
          >
            {label}
          </button>
        ))}
        {mode !== "yearly" && (
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: "6px",
              flexWrap: "wrap",
            }}
          >
            {years.map((y) => (
              <button
                key={y}
                className="tab-btn"
                style={tabStyle(year === y)}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            color: COLORS.muted,
          }}
        >
          Yükleniyor...
        </div>
      ) : chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart
            data={chartData}
            margin={{ top: 8, right: 16, bottom: 0, left: -10 }}
          >
            <defs>
              <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor={COLORS.accent}
                  stopOpacity={0.25}
                />
                <stop
                  offset="95%"
                  stopColor={COLORS.accent}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.05)"
            />
            <XAxis
              dataKey="label"
              tick={{ fill: COLORS.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: COLORS.muted, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(v) => [v, "Aktivite"]}
              labelFormatter={(l) => `${l}`}
              contentStyle={{
                background: COLORS.card,
                border: `1px solid ${COLORS.accent}`,
                borderRadius: "12px",
              }}
              labelStyle={{ color: COLORS.text }}
              itemStyle={{ color: COLORS.muted }}
            />
            <Area
              type="monotone"
              dataKey="aktivite"
              stroke="none"
              fill="url(#actGrad)"
            />
            <Line
              type="monotone"
              dataKey="aktivite"
              name="Aktivite"
              stroke={COLORS.accent}
              strokeWidth={2.5}
              dot={{ r: 5, fill: COLORS.accent, strokeWidth: 0 }}
              activeDot={{ r: 7, fill: COLORS.accent }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            color: COLORS.muted,
          }}
        >
          Bu dönem için veri bulunamadı.
        </div>
      )}

      {allEvents.length > 0 && (
        <div
          style={{
            marginTop: "28px",
            paddingTop: "24px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              fontWeight: "600",
              marginBottom: "14px",
              color: COLORS.text,
            }}
          >
            📅 Aktivite Isı Haritası
          </div>
          <HeatMap events={allEvents} />
        </div>
      )}
    </div>
  );
}
