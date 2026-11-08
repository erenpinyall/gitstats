const CX = 380;
const CY = 380;

const RING_OUTER = 296;
const RING_HOUSE = 270;
const RING_LANG_OUT = 246;
const RING_LANG_MID = 232;
const RING_LANG_IN = 218;
const RING_STARS_OUT = 202;
const RING_STARS_IN = 104;
const RING_CORE = 64;

export const YZ_COLORS = {
  gold: "#d8b46f",
  goldHi: "#f0d39a",
  bone: "#f0e9da",
  muted: "#b4ad9e",
  dim: "#8e897d",
  line: "rgba(214,178,108,0.26)",
  lineSoft: "rgba(214,178,108,0.12)",
  rose: "#d28b8b",
  sky: "#86b9d4",
  sage: "#9ac4a5",
  lilac: "#b9a6d8",
  rust: "#cf8a63",
  amber: "#d6a35f",
  teal: "#7fc4c0",
};

const LANG_COLORS = {
  TypeScript: YZ_COLORS.sky,
  JavaScript: YZ_COLORS.gold,
  Python: YZ_COLORS.sage,
  HTML: YZ_COLORS.rose,
  CSS: YZ_COLORS.lilac,
  Rust: YZ_COLORS.rust,
  Go: YZ_COLORS.teal,
  Shell: "#c2b280",
  Java: YZ_COLORS.amber,
  "C++": "#9aa8d8",
  C: "#a8a8a0",
  Ruby: "#d47f7f",
  PHP: "#a69bd6",
  Swift: "#e0a06a",
  Kotlin: "#b59ad6",
  Dart: "#7cc0a6",
  Vue: "#8fc49a",
  Svelte: "#dd8a6a",
  "Jupyter Notebook": "#d8a25f",
  Lua: "#8da0d6",
  R: "#7fb4d8",
  Scala: "#d88b8b",
  Elixir: "#b79ad0",
  Haskell: "#9da9c9",
  "C#": "#b29ad0",
  "Objective-C": "#9ea8b6",
  Assembly: "#a7aaa8",
  Perl: "#93a9c9",
  Nix: "#8fb6d1",
};

const FALLBACK = [
  YZ_COLORS.sky,
  YZ_COLORS.gold,
  YZ_COLORS.sage,
  YZ_COLORS.rose,
  YZ_COLORS.lilac,
  YZ_COLORS.rust,
  YZ_COLORS.teal,
];

export function yzLangColor(name, index = 0) {
  if (name === "Dil yok" || name === "Belirtilmemiş") return "#6b7892";
  if (!name || name === "Diğer") return "rgba(216,180,111,0.52)";
  return LANG_COLORS[name] || FALLBACK[index % FALLBACK.length];
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function polar(radius, degrees) {
  const radians = ((degrees - 90) * Math.PI) / 180;
  return [CX + radius * Math.cos(radians), CY + radius * Math.sin(radians)];
}

function arcPath(radius, start, end) {
  const [x1, y1] = polar(radius, start);
  const [x2, y2] = polar(radius, end);
  const largeArc = end - start > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
}

export function buildLanguages(repos = []) {
  const counts = {};
  repos.forEach((repo) => {
    const key = repo.language || "Dil yok";
    counts[key] = (counts[key] || 0) + 1;
  });

  const sorted = Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "tr"));

  const top = sorted.slice(0, 6);
  const rest = sorted.slice(6).reduce((sum, language) => sum + language.count, 0);
  if (rest > 0) top.push({ name: "Diğer", count: rest });
  return top;
}

function layout(repos, languages) {
  const total = languages.reduce((sum, language) => sum + language.count, 0) || 1;
  let cursor = -90;

  const arcs = languages.map((language, index) => {
    const span = (language.count / total) * 360;
    const gap = span > 10 ? 1.6 : 0.7;
    const start = cursor + gap;
    const end = cursor + span - gap;
    cursor += span;
    return {
      ...language,
      start,
      end,
      mid: start + (end - start) / 2,
      color: yzLangColor(language.name, index),
    };
  });

  const maxStars = Math.max(1, ...repos.map((repo) => repo.stars || 0));

  const stars = repos.map((repo, index) => {
    const language = repo.language || "Dil yok";
    const arc =
      arcs.find((item) => item.name === language) ||
      arcs.find((item) => item.name === "Diğer") ||
      null;

    const angle = arc
      ? arc.start +
        (0.18 + hash(`${repo.name}:angle`) * 0.64) * Math.max(6, arc.end - arc.start)
      : -90 + hash(`${repo.name}:angle`) * 360;

    const ratio = Math.sqrt((repo.stars || 0) / maxStars);
    const radius =
      RING_STARS_IN +
      ratio * (RING_STARS_OUT - RING_STARS_IN) +
      (hash(`${repo.name}:radius`) - 0.5) * 12;

    return {
      ...repo,
      index,
      angle,
      radius,
      dot: 2.2 + ratio * 4.5,
      color: yzLangColor(language, index),
    };
  });

  const links = [];
  const groups = {};
  stars.forEach((star) => {
    const key = star.language || "Dil yok";
    (groups[key] = groups[key] || []).push(star);
  });
  Object.values(groups).forEach((group) => {
    if (group.length < 2) return;
    const ordered = group.slice().sort((a, b) => a.angle - b.angle);
    for (let i = 1; i < ordered.length && links.length < 14; i++) {
      const a = ordered[i - 1];
      const b = ordered[i];
      if (Math.abs(a.angle - b.angle) < 52) links.push([a, b]);
    }
  });

  const brightest = stars.reduce(
    (best, star) => (!best || (star.stars || 0) > (best.stars || 0) ? star : best),
    null
  );

  return { arcs, stars, links, brightest };
}

export function Wheel({
  repos = [],
  languages = [],
  centerValue = "0",
  centerLabel = "yıldız",
  centerNote = "GÜNEŞ",
  sample = false,
}) {
  const { arcs, stars, links, brightest } = layout(repos.slice(0, 14), languages);
  const houseLabels = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

  return (
    <svg
      className="yz-wheel"
      viewBox="0 0 760 760"
      role="img"
      aria-label={
        sample
          ? "Örnek repo haritası: diller renkli yaylar, repolar yıldız sayısına göre büyüyen yıldızlar."
          : `Repo haritası: ${repos.length} repo, ${languages.length} dil. Yıldız büyüklüğü yıldız sayısını gösterir.`
      }
    >
      <defs>
        <radialGradient id="yz-core-fill" cx="50%" cy="44%" r="60%">
          <stop offset="0%" stopColor="#17233b" />
          <stop offset="100%" stopColor="#080c17" />
        </radialGradient>
        <radialGradient id="yz-wheel-haze" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(216,180,111,0.09)" />
          <stop offset="72%" stopColor="rgba(134,185,212,0.035)" />
          <stop offset="100%" stopColor="rgba(6,9,18,0)" />
        </radialGradient>
      </defs>

      <circle cx={CX} cy={CY} r="330" fill="url(#yz-wheel-haze)" />

      <circle
        className="yz-wheel__orbit"
        cx={CX}
        cy={CY}
        r="316"
        fill="none"
        stroke={YZ_COLORS.lineSoft}
        strokeWidth="1"
        strokeDasharray="1 8"
      />

      <circle
        className="yz-wheel__ring yz-wheel__ring--outer"
        cx={CX}
        cy={CY}
        r={RING_OUTER}
        fill="none"
        stroke={YZ_COLORS.line}
        strokeWidth="1"
        pathLength="1"
      />
      <circle
        className="yz-wheel__ring"
        cx={CX}
        cy={CY}
        r={RING_LANG_OUT}
        fill="none"
        stroke={YZ_COLORS.lineSoft}
        strokeWidth="0.8"
        pathLength="1"
      />
      <circle
        className="yz-wheel__ring"
        cx={CX}
        cy={CY}
        r={RING_LANG_IN}
        fill="none"
        stroke={YZ_COLORS.lineSoft}
        strokeWidth="0.8"
        pathLength="1"
      />
      <circle
        className="yz-wheel__ring"
        cx={CX}
        cy={CY}
        r={RING_STARS_OUT}
        fill="none"
        stroke={YZ_COLORS.lineSoft}
        strokeWidth="0.7"
        pathLength="1"
      />
      <circle
        className="yz-wheel__ring"
        cx={CX}
        cy={CY}
        r={RING_STARS_IN}
        fill="none"
        stroke={YZ_COLORS.lineSoft}
        strokeWidth="0.7"
        pathLength="1"
      />

      <g aria-hidden="true">
        {Array.from({ length: 72 }).map((_, index) => {
          const angle = index * 5;
          const major = angle % 30 === 0;
          const [x1, y1] = polar(major ? 280 : 287, angle);
          const [x2, y2] = polar(RING_OUTER, angle);
          return (
            <line
              key={`tick-${index}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={major ? YZ_COLORS.line : YZ_COLORS.lineSoft}
              strokeWidth={major ? 0.9 : 0.6}
            />
          );
        })}

        {Array.from({ length: 12 }).map((_, index) => {
          const angle = index * 30;
          const [x1, y1] = polar(RING_LANG_OUT, angle);
          const [x2, y2] = polar(RING_OUTER, angle);
          const [tx, ty] = polar(RING_HOUSE, angle + 15);
          return (
            <g key={`house-${index}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={YZ_COLORS.lineSoft}
                strokeWidth="0.7"
              />
              <text
                x={tx}
                y={ty}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="rgba(216,180,111,0.62)"
                fontFamily="DM Mono, monospace"
                fontSize="9.5"
                letterSpacing="0.08em"
              >
                {houseLabels[index]}
              </text>
            </g>
          );
        })}
      </g>

      <g aria-hidden="true">
        {arcs.length === 0 && (
          <circle
            cx={CX}
            cy={CY}
            r={RING_LANG_MID}
            fill="none"
            stroke={YZ_COLORS.line}
            strokeWidth="1"
            strokeDasharray="2 7"
          />
        )}
        {arcs.map((arc, index) => (
          <path
            key={`lang-${arc.name}`}
            className="yz-wheel__arc"
            d={arcPath(RING_LANG_MID, arc.start, arc.end)}
            fill="none"
            stroke={arc.color}
            strokeWidth="28"
            strokeLinecap="butt"
            opacity="0.92"
            pathLength="1"
            style={{ animationDelay: `${180 + index * 70}ms` }}
          >
            <title>{`${arc.name}: ${arc.count} repo`}</title>
          </path>
        ))}
      </g>

      <g aria-hidden="true">
        {links.map(([a, b], index) => {
          const [x1, y1] = polar(a.radius, a.angle);
          const [x2, y2] = polar(b.radius, b.angle);
          return (
            <line
              key={`link-${index}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={a.color}
              strokeWidth="0.65"
              opacity="0.3"
            />
          );
        })}
      </g>

      <g>
        {stars.map((star) => {
          const [x, y] = polar(star.radius, star.angle);
          const isBrightest = brightest && star.name === brightest.name;
          return (
            <g key={star.name} className="yz-wheel__star">
              <title>{`${star.name} — ${star.stars || 0} yıldız, ${star.language || "dil yok"}`}</title>
              <circle cx={x} cy={y} r={star.dot + 5} fill="transparent" />
              {isBrightest && (
                <>
                  <circle
                    cx={x}
                    cy={y}
                    r={star.dot + 5}
                    fill="none"
                    stroke={YZ_COLORS.goldHi}
                    strokeWidth="0.8"
                    opacity="0.8"
                  />
                  <line
                    x1={x - star.dot - 9}
                    y1={y}
                    x2={x + star.dot + 9}
                    y2={y}
                    stroke={YZ_COLORS.goldHi}
                    strokeWidth="0.7"
                    opacity="0.72"
                  />
                  <line
                    x1={x}
                    y1={y - star.dot - 9}
                    x2={x}
                    y2={y + star.dot + 9}
                    stroke={YZ_COLORS.goldHi}
                    strokeWidth="0.7"
                    opacity="0.72"
                  />
                </>
              )}
              <circle
                className="yz-wheel__dot"
                cx={x}
                cy={y}
                r={star.dot}
                fill={star.color}
                stroke={isBrightest ? YZ_COLORS.goldHi : "rgba(240,233,218,0.32)"}
                strokeWidth="0.7"
                style={{ animationDelay: `${420 + star.index * 55}ms` }}
              />
            </g>
          );
        })}
      </g>

      <g>
        <circle
          cx={CX}
          cy={CY}
          r={RING_CORE + 12}
          fill="none"
          stroke={YZ_COLORS.lineSoft}
          strokeWidth="0.7"
        />
        {Array.from({ length: 12 }).map((_, index) => {
          const angle = index * 30;
          const [x1, y1] = polar(RING_CORE + 2, angle);
          const [x2, y2] = polar(RING_CORE + 9, angle);
          return (
            <line
              key={`ray-${index}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={index % 3 === 0 ? YZ_COLORS.gold : "rgba(216,180,111,0.45)"}
              strokeWidth={index % 3 === 0 ? 1.1 : 0.7}
            />
          );
        })}
        <circle
          cx={CX}
          cy={CY}
          r={RING_CORE}
          fill="url(#yz-core-fill)"
          stroke={YZ_COLORS.line}
          strokeWidth="1"
        />
        <text
          x={CX}
          y={CY - 22}
          textAnchor="middle"
          fill="rgba(216,180,111,0.78)"
          fontFamily="DM Mono, monospace"
          fontSize="9.5"
          letterSpacing="0.18em"
        >
          {centerNote}
        </text>
        <text
          x={CX}
          y={CY + 9}
          textAnchor="middle"
          fill={YZ_COLORS.bone}
          fontFamily="Marcellus, Georgia, serif"
          fontSize="40"
        >
          {centerValue}
        </text>
        <text
          x={CX}
          y={CY + 30}
          textAnchor="middle"
          fill={YZ_COLORS.muted}
          fontFamily="DM Mono, monospace"
          fontSize="9"
          letterSpacing="0.12em"
        >
          {centerLabel}
        </text>
      </g>
    </svg>
  );
}

export const YZ_SAMPLE_REPOS = [
  { name: "ephemeris", stars: 842, language: "TypeScript" },
  { name: "zodiac-engine", stars: 316, language: "Rust" },
  { name: "star-atlas", stars: 128, language: "JavaScript" },
  { name: "orbit-ui", stars: 94, language: "TypeScript" },
  { name: "moon-phase", stars: 57, language: "Python" },
  { name: "meridian", stars: 31, language: "Go" },
  { name: "comet", stars: 12, language: "Rust" },
  { name: "inkwell", stars: 6, language: "CSS" },
  { name: "tide", stars: 0, language: "Python" },
  { name: "parallax", stars: 0, language: "TypeScript" },
];
