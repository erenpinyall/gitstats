import { COLORS } from "../constants";
import { ScrollReveal, TiltCard, AnimatedCounter } from "./InteractiveEffects";

const S = {
  profileCard: {
    display: "flex",
    alignItems: "center",
    gap: "28px",
    background: "linear-gradient(135deg, rgba(13,17,23,0.98) 0%, rgba(16,22,35,0.98) 100%)",
    border: "1px solid rgba(0,255,136,0.15)",
    borderRadius: "24px",
    padding: "32px 36px",
    marginBottom: "28px",
    position: "relative",
    overflow: "hidden",
    flexWrap: "wrap",
  },
  avatar: {
    width: "110px",
    height: "110px",
    borderRadius: "50%",
    border: "2.5px solid #00ff88",
    boxShadow: "0 0 24px rgba(0,255,136,0.25)",
    flexShrink: 0,
  },
  badge: {
    padding: "5px 13px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    background: "rgba(0,255,136,0.08)",
    border: "1px solid rgba(0,255,136,0.2)",
    color: COLORS.accent,
    display: "inline-block",
    textDecoration: "none",
  },
  statCard: {
    background: "rgba(13,17,23,0.85)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "18px",
    padding: "26px 20px",
    textAlign: "center",
  },
  statNum: {
    fontSize: "38px",
    fontWeight: "700",
    background: "linear-gradient(135deg, #00ff88, #7c3aed)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    lineHeight: 1.1,
  },
};

export function ProfileCard({ user, repos }) {
  return (
    <ScrollReveal>
      <TiltCard style={S.profileCard} className="fade-up card-hover">
        <div className="glow-line" />
        <img
          src={user.avatar_url}
          alt="avatar"
          style={S.avatar}
          className="avatar-img"
        />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "8px",
          }}
        >
          <span style={{ fontSize: "26px", fontWeight: "700" }}>
            {user.name || user.login}
          </span>
          <a
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
            style={S.badge}
          >
            🔗 GitHub'a Git
          </a>
          {user.twitter_username && (
            <a
              href={`https://twitter.com/${user.twitter_username}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ ...S.badge, background: "rgba(29,161,242,0.08)", borderColor: "rgba(29,161,242,0.2)", color: "#1da1f2" }}
            >
              𝕏 @{user.twitter_username}
            </a>
          )}
        </div>
        {user.bio && (
          <div
            style={{
              color: COLORS.muted,
              marginBottom: "12px",
              fontSize: "14px",
              lineHeight: "1.5",
              maxWidth: "600px",
            }}
          >
            {user.bio}
          </div>
        )}
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {user.location && (
            <span style={S.badge}>📍 {user.location}</span>
          )}
          {user.company && (
            <span style={S.badge}>🏢 {user.company}</span>
          )}
          {user.blog && (
            <a
              href={user.blog.startsWith("http") ? user.blog : `https://${user.blog}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ ...S.badge, background: "rgba(0,191,255,0.08)", borderColor: "rgba(0,191,255,0.2)", color: COLORS.accent4 }}
            >
              🌐 {user.blog.replace(/^https?:\/\//, "").slice(0, 30)}
            </a>
          )}
          <span style={S.badge}>
            📅 {new Date(user.created_at).toLocaleDateString("tr-TR")}
          </span>
          <span style={S.badge}>📦 {repos.length} repo</span>
          {user.hireable && (
            <span style={{ ...S.badge, background: "rgba(255,215,0,0.08)", borderColor: "rgba(255,215,0,0.2)", color: COLORS.gold }}>
              🟢 İş arıyor
            </span>
          )}
        </div>
      </div>
      </TiltCard>
    </ScrollReveal>
  );
}

export function StatsGrid({ repos, totalStars, totalForks, user }) {
  const stats = [
    { label: "📚 Toplam Repo", value: repos.length },
    { label: "⭐ Toplam Yıldız", value: totalStars },
    { label: "🍴 Toplam Fork", value: totalForks },
    { label: "👥 Takipçi", value: user.followers },
    { label: "🎯 Takip Edilen", value: user.following },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
        gap: "16px",
        marginBottom: "28px",
      }}
    >
      {stats.map((s, i) => (
        <ScrollReveal key={i} delay={i * 0.05}>
          <TiltCard
            className={`stat-card fade-up fade-up-${i + 1}`}
            style={S.statCard}
          >
            <div style={S.statNum}>
              <AnimatedCounter value={s.value} />
            </div>
          <div
            style={{
              marginTop: "8px",
              color: COLORS.muted,
              fontSize: "13px",
            }}
          >
            {s.label}
          </div>
          </TiltCard>
        </ScrollReveal>
      ))}
    </div>
  );
}
