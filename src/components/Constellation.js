import { COLORS, langColor } from "../constants";

// Deterministik dağılım: aynı repo adı her zaman aynı yıldız konumuna düşer.
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

const W = 760;
const H = 430;
const PAD = 56;

function freeSpot(x, y, r, placed) {
  return placed.every((p) => {
    const min = Math.max(24, r + p.r + 16);
    return Math.hypot(p.x - x, p.y - y) > min;
  });
}

function layout(repos) {
  const placed = [];
  repos.forEach((repo) => {
    const big = repo.stars > 0 ? Math.min(11, 3 + Math.sqrt(repo.stars) * 1.5) : 2.4;
    let spot = { x: PAD, y: PAD };
    for (let attempt = 0; attempt < 60; attempt++) {
      const x = PAD + hash(`${repo.name}:x:${attempt}`) * (W - PAD * 2);
      const y = PAD + hash(`${repo.name}:y:${attempt}`) * (H - PAD * 2);
      spot = { x, y };
      if (freeSpot(x, y, big, placed)) break;
    }
    placed.push({ ...repo, ...spot, r: big });
  });
  return placed;
}

function labelsFor(stars) {
  const used = [];
  return stars
    .slice()
    .sort((a, b) => b.r - a.r)
    .slice(0, 6)
    .filter((s) => {
      if (used.some((u) => Math.abs(u.y - s.y) < 15)) return false;
      used.push(s);
      return true;
    });
}

export function Constellation({ repos = [], sample = false }) {
  const stars = layout(repos.slice(0, 14));
  const labelled = labelsFor(stars);

  const links = [];
  const byLang = {};
  stars.forEach((s) => {
    (byLang[s.language] = byLang[s.language] || []).push(s);
  });
  Object.values(byLang).forEach((group) => {
    if (group.length < 2) return;
    const ordered = group.slice().sort((a, b) => a.x - b.x);
    for (let i = 1; i < ordered.length; i++) {
      const a = ordered[i - 1];
      const b = ordered[i];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 300) links.push([a, b]);
    }
  });

  const langs = Object.entries(byLang)
    .map(([name, group]) => ({ name, count: group.length, color: langColor(name) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const brightest = stars.reduce((best, s) => (s.stars > (best?.stars || 0) ? s : best), null);

  return (
    <figure className="constellation" style={{ margin: 0 }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          sample
            ? "Örnek repo takımyıldızı: repolar yıldız sayısına göre büyüklük kazanmış yıldızlar olarak yerleştirilmiş."
            : `Repo takımyıldızı: ${stars.length} repo, yıldız büyüklüğü yıldız sayısını gösteriyor.`
        }
      >
        {/* Koordinat ızgarası */}
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={`v${i}`}
            className="grid-line"
            x1={PAD + i * ((W - PAD * 2) / 8)}
            y1={PAD - 14}
            x2={PAD + i * ((W - PAD * 2) / 8)}
            y2={H - PAD + 14}
          />
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <line
            key={`h${i}`}
            className="grid-line"
            x1={PAD - 14}
            y1={PAD + i * ((H - PAD * 2) / 4)}
            x2={W - PAD + 14}
            y2={PAD + i * ((H - PAD * 2) / 4)}
          />
        ))}

        {/* Çerçeve ve koordinat çentikleri */}
        <rect
          x="1"
          y="1"
          width={W - 2}
          height={H - 2}
          fill="none"
          stroke={COLORS.ink}
          strokeWidth="1"
        />
        <rect
          x="14"
          y="14"
          width={W - 28}
          height={H - 28}
          fill="none"
          stroke={COLORS.ruleStrong}
          strokeWidth="0.6"
        />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={`t${i}`} aria-hidden="true">
            <line
              className="grid-tick"
              x1={PAD + i * ((W - PAD * 2) / 8)}
              y1="14"
              x2={PAD + i * ((W - PAD * 2) / 8)}
              y2="20"
            />
            <text
              className="grid-text"
              x={PAD + i * ((W - PAD * 2) / 8)}
              y="11"
              textAnchor="middle"
            >
              {String(i * 10).padStart(2, "0")}
            </text>
          </g>
        ))}

        {/* Takımyıldız çizgileri */}
        <g aria-hidden="true">
          {links.map(([a, b], i) => (
            <line
              key={`l${i}`}
              className="star-line"
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
            />
          ))}
        </g>

        {/* Yıldızlar */}
        {stars.map((s, i) => {
          const color = langColor(s.language);
          return (
            <g key={s.name} className="star-hit">
              <title>{`${s.name} — ${s.stars} yıldız, ${s.language}`}</title>
              <circle cx={s.x} cy={s.y} r={s.r + 7} fill="transparent" />
              <circle
                className="star-body"
                cx={s.x}
                cy={s.y}
                r={s.r}
                fill={color}
                fillOpacity="0.92"
                stroke={s === brightest ? COLORS.ink : "none"}
                strokeWidth={s === brightest ? 1.4 : 0}
                style={{ animationDelay: `${i * 45}ms` }}
              />
              {s.stars >= 100 && (
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={s.r + 4}
                  fill="none"
                  stroke={color}
                  strokeOpacity="0.35"
                  strokeWidth="0.7"
                />
              )}
            </g>
          );
        })}

        {/* Etiketler */}
        {labelled.map((s, i) => {
          const right = s.x < W * 0.66;
          const lx = right ? s.x + s.r + 16 : s.x - s.r - 16;
          const ly = s.y - s.r - 6;
          return (
            <g
              key={`lab-${s.name}`}
              className={`star-lab${i >= 3 ? " star-lab--minor" : ""}`}
              aria-hidden="true"
            >
              <line
                className="star-leader"
                x1={s.x + (right ? s.r + 2 : -(s.r + 2))}
                y1={s.y}
                x2={lx}
                y2={ly}
              />
              <text
                className="star-label"
                x={lx}
                y={ly - 3}
                textAnchor={right ? "start" : "end"}
              >
                {s.name.length > 17 ? `${s.name.slice(0, 16)}…` : s.name}
              </text>
              <text className="grid-text" x={lx} y={ly + 8} textAnchor={right ? "start" : "end"}>
                {s.stars > 0 ? `+${s.stars}` : "0"}
              </text>
            </g>
          );
        })}

        {stars.length === 0 && (
          <text
            className="grid-text"
            x={W / 2}
            y={H / 2}
            textAnchor="middle"
            style={{ fontSize: 10, letterSpacing: "0.2em" }}
          >
            KAYIT YOK
          </text>
        )}

        <text className="grid-text" x={W - 16} y={H - 18} textAnchor="end" aria-hidden="true">
          {sample ? "ÖRNEK VERİ" : "REPO TAKIMYILDIZI"}
        </text>
      </svg>

      <figcaption className="constellation__cap">
        <span>
          <b>Büyüklük</b> yıldız sayısı
        </span>
        <span>
          <b>Çizgi</b> aynı dil
        </span>
        {langs.map((l) => (
          <span key={l.name} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
            <i className="dot" style={{ background: l.color, width: 7, height: 7 }} />
            {l.name}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export const SAMPLE_REPOS = [
  { name: "cartography", stars: 248, language: "TypeScript" },
  { name: "spectral-ui", stars: 96, language: "TypeScript" },
  { name: "orbit", stars: 61, language: "Rust" },
  { name: "paper-atlas", stars: 44, language: "JavaScript" },
  { name: "grid-engine", stars: 32, language: "Rust" },
  { name: "meridian", stars: 18, language: "Python" },
  { name: "inkwell", stars: 11, language: "JavaScript" },
  { name: "silver-halide", stars: 6, language: "Python" },
  { name: "zinc", stars: 3, language: "Go" },
  { name: "plotter", stars: 0, language: "Go" },
];
