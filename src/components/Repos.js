import { COLORS, LANG_META } from "../constants";
import { ScrollReveal, TiltCard } from "./InteractiveEffects";

export function RepoPodium({ repos }) {
  if (!repos || repos.length === 0) return null;
  const sorted = [...repos]
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 3);

  const order =
    sorted.length === 1
      ? [null, sorted[0], null]
      : sorted.length === 2
      ? [sorted[1], sorted[0], null]
      : [sorted[1], sorted[0], sorted[2]];

  const medals = ["🥈", "🥇", "🥉"];
  const heights = [130, 175, 100];
  const delays = ["0.15s", "0s", "0.3s"];
  const borders = [
    "rgba(192,192,192,0.35)",
    "rgba(255,215,0,0.45)",
    "rgba(205,127,50,0.35)",
  ];
  const bgs = [
    "linear-gradient(180deg, rgba(192,192,192,0.12) 0%, rgba(192,192,192,0.04) 100%)",
    "linear-gradient(180deg, rgba(255,215,0,0.18) 0%, rgba(255,215,0,0.04) 100%)",
    "linear-gradient(180deg, rgba(205,127,50,0.12) 0%, rgba(205,127,50,0.04) 100%)",
  ];
  const rankNums = ["2", "1", "3"];

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        gap: "14px",
        padding: "16px 0 4px",
      }}
    >
      {order.map((repo, idx) => {
        if (!repo)
          return (
            <div
              key={idx}
              style={{ flex: 1, maxWidth: "230px" }}
            />
          );
        const langColor = LANG_META[repo.language]?.color || "#888";
        return (
          <ScrollReveal key={repo.name} delay={idx * 0.1} style={{ flex: 1, maxWidth: "230px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <TiltCard
                className="podium-card"
                onClick={() => window.open(repo.url, "_blank")}
                style={{
                  width: "100%",
                  padding: "16px 14px",
                  borderRadius: "18px",
                  background: "rgba(13,17,23,0.95)",
                  border: `1px solid ${borders[idx]}`,
                  textAlign: "center",
                  cursor: "pointer",
                  boxShadow: `0 4px 20px ${borders[idx]}44`,
                }}
              >
                <div style={{ fontSize: "24px", marginBottom: "8px" }}>
                  {medals[idx]}
                </div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: "700",
                  color: COLORS.text,
                  marginBottom: "6px",
                  wordBreak: "break-all",
                  lineHeight: 1.3,
                }}
              >
                {repo.name}
              </div>
              {repo.description && (
                <div
                  style={{
                    fontSize: "11px",
                    color: COLORS.muted,
                    marginBottom: "10px",
                    lineHeight: "1.45",
                    overflow: "hidden",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                  }}
                >
                  {repo.description}
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "10px",
                  flexWrap: "wrap",
                  fontSize: "12px",
                }}
              >
                {repo.stars > 0 ? (
                  <span style={{ color: "#ffd700", fontWeight: "700" }}>
                    ⭐ {repo.stars}
                  </span>
                ) : (
                  <span
                    style={{
                      padding: "2px 9px",
                      borderRadius: "10px",
                      background: "rgba(124,58,237,0.15)",
                      color: "#a78bfa",
                      border: "1px solid rgba(124,58,237,0.25)",
                      fontSize: "11px",
                    }}
                  >
                    Yeni proje
                  </span>
                )}
                {repo.forks > 0 && (
                  <span style={{ color: COLORS.muted }}>🍴 {repo.forks}</span>
                )}
              </div>
              <div
                style={{
                  marginTop: "8px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "5px",
                  fontSize: "11px",
                  color: COLORS.muted,
                }}
              >
                <span
                  style={{
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: langColor,
                    display: "inline-block",
                  }}
                />
                {repo.language}
              </div>
            </TiltCard>

            <div
              className="podium-bar"
              style={{
                width: "100%",
                height: `${heights[idx]}px`,
                background: bgs[idx],
                border: `1px solid ${borders[idx]}`,
                borderRadius: "12px 12px 0 0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "32px",
                fontWeight: "900",
                color: borders[idx],
                animationDelay: delays[idx],
              }}
            >
              {rankNums[idx]}
            </div>
          </div>
        </ScrollReveal>
        );
      })}
    </div>
  );
}

export function RepoList({ repos }) {
  const LANG_DOT = (lang) => LANG_META[lang]?.color || "#888";

  return (
    <div>
      {repos.map((repo, idx) => (
        <ScrollReveal key={idx} delay={idx * 0.02}>
          <div
            className="repo-row"
            style={{
              padding: "16px 20px",
              borderBottom:
                idx < repos.length - 1
                  ? "1px solid rgba(255,255,255,0.05)"
                  : "none",
            }}
            onClick={() => window.open(repo.url, "_blank")}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "12px",
              }}
            >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "4px",
                }}
              >
                <span
                  style={{
                    fontSize: "11px",
                    color: COLORS.muted,
                    minWidth: "22px",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: "700",
                  }}
                >
                  #{idx + 1}
                </span>
                <span
                  style={{
                    fontSize: "15px",
                    fontWeight: "600",
                    color: COLORS.accent,
                  }}
                >
                  {repo.name}
                </span>
                {repo.archived && (
                  <span
                    style={{
                      fontSize: "10px",
                      padding: "2px 8px",
                      borderRadius: "10px",
                      background: "rgba(255,107,107,0.1)",
                      border: "1px solid rgba(255,107,107,0.25)",
                      color: COLORS.accent2,
                    }}
                  >
                    Arşivlenmiş
                  </span>
                )}
                {repo.fork && (
                  <span
                    style={{
                      fontSize: "10px",
                      padding: "2px 8px",
                      borderRadius: "10px",
                      background: "rgba(0,191,255,0.08)",
                      border: "1px solid rgba(0,191,255,0.2)",
                      color: COLORS.accent4,
                    }}
                  >
                    Fork
                  </span>
                )}
              </div>
              {repo.description && (
                <div
                  style={{
                    fontSize: "13px",
                    color: COLORS.muted,
                    marginBottom: "10px",
                    lineHeight: "1.5",
                    paddingLeft: "30px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {repo.description}
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  flexWrap: "wrap",
                  paddingLeft: "30px",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    fontSize: "12px",
                    color: COLORS.muted,
                  }}
                >
                  <span
                    style={{
                      width: "9px",
                      height: "9px",
                      borderRadius: "50%",
                      background: LANG_DOT(repo.language),
                      display: "inline-block",
                    }}
                  />
                  {repo.language}
                </span>
                {repo.stars > 0 ? (
                  <span
                    style={{
                      fontSize: "12px",
                      color: "#ffd700",
                      fontWeight: "600",
                    }}
                  >
                    ⭐ {repo.stars}
                  </span>
                ) : (
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "2px 10px",
                      borderRadius: "12px",
                      background: "rgba(124,58,237,0.1)",
                      border: "1px solid rgba(124,58,237,0.25)",
                      color: "#a78bfa",
                    }}
                  >
                    Yeni proje
                  </span>
                )}
                {repo.forks > 0 && (
                  <span style={{ fontSize: "12px", color: COLORS.muted }}>
                    🍴 {repo.forks}
                  </span>
                )}
                {repo.openIssues > 0 && (
                  <span style={{ fontSize: "12px", color: COLORS.accent2 }}>
                    🐛 {repo.openIssues} açık issue
                  </span>
                )}
                <span style={{ fontSize: "11px", color: "#4d5966" }}>
                  🔄 {repo.updated_at}
                </span>
              </div>
              {repo.topics && repo.topics.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    paddingLeft: "30px",
                    marginTop: "8px",
                  }}
                >
                  {repo.topics.slice(0, 5).map((t) => (
                    <span
                      key={t}
                      style={{
                        fontSize: "10px",
                        padding: "2px 8px",
                        borderRadius: "10px",
                        background: "rgba(0,255,136,0.06)",
                        border: "1px solid rgba(0,255,136,0.12)",
                        color: COLORS.accent,
                      }}
                    >
                      {t}
                    </span>
                  ))}
                  {repo.topics.length > 5 && (
                    <span
                      style={{
                        fontSize: "10px",
                        color: COLORS.muted,
                        padding: "2px 8px",
                      }}
                    >
                      +{repo.topics.length - 5}
                    </span>
                  )}
                </div>
              )}
            </div>
            <span
              style={{
                fontSize: "16px",
                opacity: 0.3,
                flexShrink: 0,
                marginTop: "2px",
              }}
            >
              ↗
            </span>
            </div>
          </div>
        </ScrollReveal>
      ))}
    </div>
  );
}
