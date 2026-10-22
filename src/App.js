import { useState, useEffect } from "react";
import axios from "axios";
import { COLORS } from "./constants";
import { ProfileCard, StatsGrid } from "./components/ProfileCard";
import {
  LangPieChart,
  ActivityChart,
  CommitTimeHeatmap,
  ContributionTypeChart,
} from "./components/Charts";
import { RepoPodium, RepoList } from "./components/Repos";
import { AIAnalysis, ProfileScore } from "./components/Analysis";
import { RecentActivity } from "./components/RecentActivity";
import {
  MouseSpotlight,
  ScrollReveal,
  TiltCard,
  MagneticButton,
  CustomCursor,
  ScrollProgressBar,
} from "./components/InteractiveEffects";

const animationStyles = `
  *, *::before, *::after { box-sizing: border-box; }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes gradientShift {
    0%,100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes podiumRise {
    from { transform: scaleY(0); opacity: 0; }
    to   { transform: scaleY(1); opacity: 1; }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-10px); }
  }
  @keyframes glowPulse {
    0%, 100% { box-shadow: 0 0 20px rgba(0, 255, 136, 0.3); }
    50% { box-shadow: 0 0 40px rgba(0, 255, 136, 0.6); }
  }
  @keyframes gradientMove {
    0% { background-position: 0% 0%, 100% 0%, 50% 100%; }
    25% { background-position: 100% 20%, 0% 80%, 20% 50%; }
    50% { background-position: 50% 100%, 50% 20%, 80% 0%; }
    75% { background-position: 20% 50%, 80% 50%, 0% 80%; }
    100% { background-position: 0% 0%, 100% 0%, 50% 100%; }
  }

  .rainbow-text {
    background: linear-gradient(270deg, #00ff88, #7c3aed, #ff6b6b, #00bfff, #00ff88);
    background-size: 400% 400%;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    animation: gradientShift 8s ease infinite;
  }
  .fade-up   { animation: fadeUp 0.5s ease both; }
  .fade-up-1 { animation-delay: 0.05s; }
  .fade-up-2 { animation-delay: 0.12s; }
  .fade-up-3 { animation-delay: 0.20s; }
  .fade-up-4 { animation-delay: 0.28s; }
  .fade-up-5 { animation-delay: 0.36s; }

  .stat-card {
    transition: transform 0.25s cubic-bezier(.34,1.56,.64,1), box-shadow 0.25s ease, border-color 0.25s ease;
  }
  .stat-card:hover {
    transform: translateY(-6px) scale(1.03);
    border-color: rgba(0,255,136,0.5) !important;
    box-shadow: 0 16px 40px rgba(0,255,136,0.15);
  }
  .card-hover {
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  }
  .card-hover:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0,0,0,0.4);
    border-color: rgba(0,255,136,0.3) !important;
  }
  .repo-row {
    transition: background 0.2s ease, transform 0.2s ease, border-left-color 0.2s ease;
    border-left: 3px solid transparent;
  }
  .repo-row:hover {
    background: rgba(0,255,136,0.04) !important;
    transform: translateX(6px);
    border-left-color: #00ff88 !important;
    cursor: pointer;
  }
  .btn-primary { transition: transform 0.2s ease, box-shadow 0.2s ease; }
  .btn-primary:hover { transform: scale(1.04); box-shadow: 0 0 28px rgba(0,255,136,0.5); }
  .btn-primary:active { transform: scale(0.98); }
  .avatar-img {
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1), box-shadow 0.3s ease;
  }
  .avatar-img:hover {
    transform: scale(1.08) rotate(4deg);
    box-shadow: 0 0 40px rgba(0,255,136,0.5) !important;
  }
  .input-field:focus {
    outline: none;
    border-color: rgba(0,255,136,0.7) !important;
    box-shadow: 0 0 0 3px rgba(0,255,136,0.12);
  }
  .feature-card {
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1), border-color 0.3s ease, box-shadow 0.3s ease;
  }
  .feature-card:hover {
    transform: translateY(-8px);
    border-color: rgba(0,255,136,0.4) !important;
    box-shadow: 0 20px 40px rgba(0,255,136,0.1);
  }
  .grid-bg {
    background-image:
      linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .glow-line {
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(0,255,136,0.06) 0%, transparent 60%, rgba(124,58,237,0.06) 100%);
    pointer-events: none;
  }
  .lang-badge { transition: transform 0.15s ease, box-shadow 0.15s ease; }
  .lang-badge:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
  .spinner {
    width: 48px; height: 48px;
    border: 3px solid rgba(0,255,136,0.15);
    border-top-color: #00ff88;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  .podium-bar {
    transform-origin: bottom;
    animation: podiumRise 0.7s cubic-bezier(.34,1.2,.64,1) both;
  }
  .heat-cell { transition: transform 0.15s ease; }
  .heat-cell:hover { transform: scale(1.3); cursor: pointer; }
  .tab-btn { transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease; }
  .tab-btn:hover { border-color: rgba(0,255,136,0.4) !important; }
  .podium-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .podium-card:hover {
    transform: translateY(-4px);
  }
`;

const S = {
  app: {
    minHeight: "100vh",
    background: `
      radial-gradient(ellipse 90% 60% at 10% 0%, rgba(0, 255, 136, 0.18) 0%, transparent 50%),
      radial-gradient(ellipse 70% 50% at 90% 10%, rgba(124, 58, 237, 0.16) 0%, transparent 50%),
      radial-gradient(ellipse 80% 70% at 50% 90%, rgba(0, 191, 255, 0.14) 0%, transparent 60%),
      linear-gradient(135deg, #0f1620 0%, #07090f 40%, #050608 100%)
    `,
    backgroundSize: "200% 200%, 200% 200%, 200% 200%, 100% 100%",
    backgroundAttachment: "fixed",
    animation: "gradientMove 20s ease infinite",
    animation: "gradientMove 30s ease infinite",
    color: COLORS.text,
    fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif",
    position: "relative",
    overflowX: "hidden",
  },
  hero: {
    textAlign: "center",
    padding: "90px 20px 70px",
    position: "relative",
    borderBottom: "1px solid rgba(0,255,136,0.12)",
  },
  logo: {
    fontSize: "clamp(56px, 10vw, 88px)",
    fontWeight: "700",
    marginBottom: "12px",
    letterSpacing: "-3px",
    lineHeight: 1,
  },
  subtitle: {
    fontSize: "17px",
    marginBottom: "44px",
    color: COLORS.muted,
  },
  searchBox: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    maxWidth: "520px",
    margin: "0 auto",
  },
  input: {
    flex: 1,
    padding: "14px 20px",
    borderRadius: "14px",
    border: "1px solid rgba(0,255,136,0.2)",
    background: "rgba(13,17,23,0.9)",
    color: COLORS.text,
    fontSize: "15px",
    fontFamily: "'Space Grotesk', sans-serif",
    transition: "border-color 0.2s, box-shadow 0.2s",
  },
  button: {
    padding: "14px 30px",
    borderRadius: "14px",
    border: "none",
    background: "linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)",
    color: "#071a0e",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "15px",
    fontFamily: "'Space Grotesk', sans-serif",
    whiteSpace: "nowrap",
  },
  container: {
    maxWidth: "1300px",
    margin: "0 auto",
    padding: "44px 20px 80px",
  },
  card: {
    background: "rgba(13,17,23,0.85)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "28px",
    marginBottom: "24px",
    position: "relative",
    overflow: "hidden",
  },
  cardTitle: {
    fontSize: "17px",
    fontWeight: "600",
    marginBottom: "20px",
    color: COLORS.text,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  featureCard: {
    background: "rgba(13,17,23,0.7)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "20px",
    padding: "32px 24px",
    textAlign: "center",
  },
};

export default function App() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chartReady, setChartReady] = useState(false);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (window.Chart) {
      setChartReady(true);
      return;
    }
    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
    script.onload = () => setChartReady(true);
    document.head.appendChild(script);
  }, []);

  async function fetchData() {
    if (!username.trim()) return;
    setLoading(true);
    setError("");
    setData(null);
    setEvents([]);
    try {
      const res = await axios.get(
        `/api/github?username=${encodeURIComponent(username)}`
      );
      const user = res.data.user;
      const repos = res.data.repos;
      const events = res.data.events;
      const totalStars = repos.reduce(
        (s, r) => s + r.stargazers_count,
        0
      );
      const totalForks = repos.reduce((s, r) => s + r.forks_count, 0);

      const langMap = {};
      repos.forEach((r) => {
        if (r.language)
          langMap[r.language] = (langMap[r.language] || 0) + 1;
      });
      const languages = Object.entries(langMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, count]) => ({ name, count }));

      const withStars = [...repos]
        .filter((r) => r.stargazers_count > 0)
        .sort((a, b) => b.stargazers_count - a.stargazers_count);
      const withoutStars = [...repos]
        .filter((r) => r.stargazers_count === 0)
        .sort(
          (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
        );
      const topRepos = [...withStars, ...withoutStars]
        .slice(0, 8)
        .map((r) => ({
          name: r.name,
          stars: r.stargazers_count,
          forks: r.forks_count,
          url: r.html_url,
          description: r.description || "",
          language: r.language || "Belirtilmemiş",
          updated_at: new Date(r.updated_at).toLocaleDateString("tr-TR"),
          openIssues: r.open_issues_count,
          archived: r.archived,
          fork: r.fork,
          topics: r.topics || [],
        }));

      setEvents(events);
      setData({
        user,
        repos,
        totalStars,
        totalForks,
        languages,
        topRepos,
      });
    } catch (e) {
      setError(
        e.response?.status === 404
          ? "Kullanıcı bulunamadı 😕"
          : "Bir hata oluştu, tekrar dene."
      );
    } finally {
      setLoading(false);
    }
  }

  const tabs = [
    { id: "overview", label: "Genel Bakış", icon: "📊" },
    { id: "repos", label: "Repolar", icon: "📦" },
    { id: "activity", label: "Aktivite", icon: "📈" },
    { id: "analysis", label: "Analiz", icon: "🤖" },
  ];

  return (
    <div style={S.app} className="grid-bg">
      <style>{animationStyles}</style>
      <ScrollProgressBar />
      <MouseSpotlight />
      <CustomCursor />

      <div style={S.hero}>
        <div className="glow-line" />
        <div className="rainbow-text" style={{ ...S.logo, animation: "float 3s ease-in-out infinite, gradientShift 8s ease infinite" }}>
          GitStats
        </div>
        <div style={S.subtitle}>
          GitHub profilini derinlemesine analiz et 🚀
        </div>
        <div style={S.searchBox}>
          <input
            className="input-field"
            style={S.input}
            placeholder="GitHub kullanıcı adı... (örn: torvalds)"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchData()}
          />
          <MagneticButton
            className="btn-primary"
            style={S.button}
            onClick={fetchData}
            disabled={loading}
          >
            <span>⚡</span> Analiz Et
          </MagneticButton>
        </div>
      </div>

      <div style={S.container}>
        {loading && (
          <div
            style={{ textAlign: "center", padding: "80px 20px" }}
            className="fade-up"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginBottom: "24px",
              }}
            >
              <div className="spinner" />
            </div>
            <div style={{ color: COLORS.muted, fontSize: "15px" }}>
              Profil analiz ediliyor...
            </div>
          </div>
        )}

        {error && (
          <div
            className="fade-up"
            style={{
              textAlign: "center",
              padding: "48px 20px",
              color: COLORS.accent2,
              background: "rgba(255,107,107,0.06)",
              borderRadius: "20px",
              border: "1px solid rgba(255,107,107,0.15)",
              fontSize: "16px",
            }}
          >
            {error}
          </div>
        )}

        {!data && !loading && !error && (
          <div style={{ marginTop: "60px" }} className="fade-up">
            <h2
              style={{
                textAlign: "center",
                marginBottom: "40px",
                fontSize: "24px",
                fontWeight: "600",
              }}
            >
              ✨ Öne Çıkan Özellikler
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "24px",
              }}
            >
              {[
                {
                  icon: "🤖",
                  title: "AI Destekli Analiz",
                  desc: "Kişiselleştirilmiş analiz ve gelişim tavsiyeleri.",
                },
                {
                  icon: "📊",
                  title: "Dil Grafiği",
                  desc: "Kullandığın teknolojileri ikonlu pie chart ile gör.",
                },
                {
                  icon: "🔥",
                  title: "Aktivite Isı Haritası",
                  desc: "Haftalık, aylık, yıllık aktiviteni takip et.",
                },
                {
                  icon: "🏅",
                  title: "Profil Skoru",
                  desc: "0-100 arası skorunla profilini değerlendir.",
                },
                {
                  icon: "⏰",
                  title: "Saatlik Aktivite",
                  desc: "En çok hangi saatlerde kod yazdığını öğren.",
                },
                {
                  icon: "📋",
                  title: "Son Aktiviteler",
                  desc: "Son aktivitelerini zaman akışıyla görüntüle.",
                },
              ].map((f, i) => (
                <ScrollReveal key={i} delay={i * 0.1}>
                  <TiltCard className="feature-card" style={{ ...S.featureCard, height: "100%" }}>
                  <div
                    style={{
                      fontSize: "44px",
                      marginBottom: "16px",
                    }}
                  >
                    {f.icon}
                  </div>
                  <h3
                    style={{
                      margin: "0 0 10px",
                      fontSize: "17px",
                      fontWeight: "600",
                    }}
                  >
                    {f.title}
                  </h3>
                  <p
                    style={{
                      color: COLORS.muted,
                      margin: 0,
                      fontSize: "14px",
                      lineHeight: "1.6",
                    }}
                  >
                    {f.desc}
                  </p>
                </TiltCard>
              </ScrollReveal>
              ))}
            </div>
          </div>
        )}

        {data && (
          <>
            <ProfileCard user={data.user} repos={data.repos} />
            <StatsGrid
              repos={data.repos}
              totalStars={data.totalStars}
              totalForks={data.totalForks}
              user={data.user}
            />

            <ScrollReveal>
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  marginBottom: "28px",
                  padding: "6px",
                  background: "rgba(13,17,23,0.85)",
                  borderRadius: "16px",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                {tabs.map((tab) => (
                  <MagneticButton
                    key={tab.id}
                    className="tab-btn"
                    onClick={() => setActiveTab(tab.id)}
                    style={{
                      flex: 1,
                      padding: "10px 16px",
                      borderRadius: "12px",
                      fontSize: "13px",
                      fontWeight: "600",
                      border: "none",
                      background:
                        activeTab === tab.id
                          ? "rgba(0,255,136,0.12)"
                          : "transparent",
                      color:
                        activeTab === tab.id
                          ? COLORS.accent
                          : COLORS.muted,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <span>{tab.icon}</span>
                    {tab.label}
                  </MagneticButton>
                ))}
              </div>
            </ScrollReveal>

            {activeTab === "overview" && (
              <>
                <ProfileScore
                  events={events}
                  repos={data.repos}
                  totalStars={data.totalStars}
                  totalForks={data.totalForks}
                  user={data.user}
                />

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(400px, 1fr))",
                    gap: "24px",
                    marginBottom: "24px",
                  }}
                >
                  {data.languages.length > 0 && chartReady && (
                    <ScrollReveal>
                      <TiltCard
                        style={S.card}
                        className="card-hover fade-up"
                      >
                        <div className="glow-line" />
                        <div style={S.cardTitle}>
                          🛠️ Kullanılan Teknolojiler
                        </div>
                        <LangPieChart
                          languages={data.languages}
                          totalRepos={data.repos.length}
                        />
                      </TiltCard>
                    </ScrollReveal>
                  )}

                  {events.length > 0 && (
                    <ScrollReveal delay={0.1}>
                      <TiltCard
                        style={S.card}
                        className="card-hover fade-up"
                      >
                        <div className="glow-line" />
                        <div style={S.cardTitle}>
                          📋 Son Aktiviteler
                        </div>
                        <RecentActivity events={events} />
                      </TiltCard>
                    </ScrollReveal>
                  )}
                </div>
              </>
            )}

            {activeTab === "repos" && (
              <>
                {data.topRepos.filter((r) => r.stars > 0).length >= 1 && (
                  <div
                    style={S.card}
                    className="card-hover fade-up"
                  >
                    <div className="glow-line" />
                    <div style={S.cardTitle}>🏆 En Popüler Repolar</div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px 16px",
                        borderRadius: "12px",
                        background: "rgba(255,215,0,0.06)",
                        border: "1px solid rgba(255,215,0,0.15)",
                        marginBottom: "20px",
                      }}
                    >
                      <span style={{ fontSize: "20px" }}>🥇</span>
                      <span
                        style={{
                          fontSize: "13px",
                          color: COLORS.muted,
                        }}
                      >
                        En popüler repon:
                      </span>
                      <span
                        style={{
                          fontWeight: "700",
                          color: COLORS.accent,
                        }}
                      >
                        {data.topRepos[0].name}
                      </span>
                      <span
                        style={{
                          color: "#ffd700",
                          fontWeight: "700",
                          marginLeft: "4px",
                        }}
                      >
                        ⭐ {data.topRepos[0].stars}
                      </span>
                    </div>
                    <RepoPodium
                      repos={data.topRepos.filter((r) => r.stars > 0)}
                    />
                    <div
                      style={{
                        margin: "28px 0 16px",
                        borderTop:
                          "1px solid rgba(255,255,255,0.05)",
                        paddingTop: "20px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: "600",
                          color: COLORS.muted,
                          marginBottom: "4px",
                        }}
                      >
                        TÜM REPOLAR — Yıldıza Göre Sıralı
                      </div>
                    </div>
                    <RepoList repos={data.topRepos} />
                  </div>
                )}

                {data.topRepos.filter((r) => r.stars > 0).length === 0 && (
                  <div
                    style={S.card}
                    className="fade-up"
                  >
                    <div className="glow-line" />
                    <div style={S.cardTitle}>📦 Tüm Repolar</div>
                    <RepoList repos={data.topRepos} />
                  </div>
                )}
              </>
            )}

            {activeTab === "activity" && (
              <>
                {events.length > 0 && (
                  <>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(400px, 1fr))",
                        gap: "24px",
                        marginBottom: "24px",
                      }}
                    >
                      <div
                        style={S.card}
                        className="card-hover fade-up"
                      >
                        <div className="glow-line" />
                        <div style={S.cardTitle}>
                          📈 Aktivite Analizi
                        </div>
                        <ActivityChart username={data.user.login} />
                      </div>

                      <div
                        style={S.card}
                        className="card-hover fade-up"
                      >
                        <div className="glow-line" />
                        <div style={S.cardTitle}>
                          ⏰ Zaman Analizi
                        </div>
                        <CommitTimeHeatmap events={events} />
                      </div>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(400px, 1fr))",
                        gap: "24px",
                        marginBottom: "24px",
                      }}
                    >
                      <div
                        style={S.card}
                        className="card-hover fade-up"
                      >
                        <div className="glow-line" />
                        <div style={S.cardTitle}>
                          📊 Katkı Türleri
                        </div>
                        <ContributionTypeChart events={events} />
                      </div>

                      <div
                        style={S.card}
                        className="card-hover fade-up"
                      >
                        <div className="glow-line" />
                        <div style={S.cardTitle}>
                          📋 Son Aktiviteler
                        </div>
                        <RecentActivity events={events} />
                      </div>
                    </div>
                  </>
                )}

                {events.length === 0 && (
                  <div
                    style={S.card}
                    className="fade-up"
                  >
                    <div className="glow-line" />
                    <div style={S.cardTitle}>📈 Aktivite Verisi</div>
                    <div
                      style={{
                        textAlign: "center",
                        padding: "40px",
                        color: COLORS.muted,
                      }}
                    >
                      Bu kullanıcı için aktivite verisi bulunamadı.
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === "analysis" && (
              <>
                <AIAnalysis
                  user={data.user}
                  repos={data.repos}
                  totalStars={data.totalStars}
                  languages={data.languages}
                  events={events}
                />

                {data.languages.length > 0 && chartReady && (
                  <div
                    style={S.card}
                    className="card-hover fade-up"
                  >
                    <div className="glow-line" />
                    <div style={S.cardTitle}>
                      🛠️ Teknoloji Dağılımı
                    </div>
                    <LangPieChart
                      languages={data.languages}
                      totalRepos={data.repos.length}
                    />
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
