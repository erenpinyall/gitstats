import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { ProfileCard, StatsGrid } from "./components/ProfileCard";
import {
  LanguageComposition,
  ActivityChart,
  HeatMap,
  CommitTimeHeatmap,
  ContributionTypeChart,
} from "./components/Charts";
import { BrightestRepos, RepoList } from "./components/Repos";
import { AIAnalysis, ProfileScore } from "./components/Analysis";
import { RecentActivity } from "./components/RecentActivity";
import { Constellation, SAMPLE_REPOS } from "./components/Constellation";

const TABS = [
  { id: "overview", label: "Genel bakış" },
  { id: "repos", label: "Repolar" },
  { id: "activity", label: "Aktivite" },
  { id: "analysis", label: "Okuma" },
];

const INDEX = [
  { name: "Kimlik", desc: "Avatar, bio, konum, bağlantılar ve hesap yaşı tek levhada." },
  { name: "Parlaklık", desc: "0–100 arası profil skoru, güncel ve en uzun seri." },
  { name: "Repo takımyıldızı", desc: "Repolar yıldız sayısına göre büyüyen yıldızlar olarak." },
  { name: "Dil kompozisyonu", desc: "Hangi dilde kaç repo var; baskı şeridi ve yüzdeler." },
  { name: "Aktivite", desc: "52 haftalık ısı haritası, saatlik ve günlük ritim." },
  { name: "Okuma notları", desc: "Veriden çıkarılmış seviye, etki ve gelişim önerileri." },
];

function Plate({ title, note, children, bodyClass = "", className = "" }) {
  const flush = bodyClass.split(" ").includes("plate__body--flush");
  const classes = ["plate", flush ? "plate--flush" : "", className].filter(Boolean).join(" ");
  return (
    <section className={classes}>
      <div className="plate__head">
        <h2 className="plate__title">{title}</h2>
        {note && <span className="plate__note">{note}</span>}
      </div>
      <div className={`plate__body ${bodyClass}`.trim()}>{children}</div>
    </section>
  );
}

function SearchForm({ value, onChange, onSubmit, loading, compact = false }) {
  return (
    <form
      className={`search ${compact ? "search--compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      role="search"
    >
      <span className="search__prefix" aria-hidden="true">
        github.com/
      </span>
      <input
        className="search__input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="kullanıcı adı… (örn: torvalds)"
        aria-label="GitHub kullanıcı adı"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck="false"
      />
      <button className="btn" type="submit" disabled={loading || !value.trim()}>
        {loading ? "Aranıyor" : compact ? "Aç" : "Analiz et"}
      </button>
    </form>
  );
}

export default function App() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const resultsRef = useRef(null);
  const noticeRef = useRef(null);
  const hasData = Boolean(data);

  useEffect(() => {
    document.title = data
      ? `${data.user.login} — GitStats`
      : "GitStats — GitHub profil atlası";
  }, [data]);

  // Hata, aramanın hemen altında görünür; klavye odağı da oraya taşınır.
  useEffect(() => {
    if (!error) return;
    noticeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    noticeRef.current?.focus({ preventScroll: true });
  }, [error]);

  // Paylaşılabilir bağlantı: /?u=kullanici&tab=aktivite
  useEffect(() => {
    const u = new URLSearchParams(window.location.search).get("u");
    if (u) {
      setUsername(u);
      fetchData(u);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchData(name) {
    const query = (name ?? username).trim();
    if (!query) return;
    setUsername(query);
    setLoading(true);
    setError("");
    setData(null);
    setEvents([]);
    setActiveTab("overview");

    try {
      const res = await axios.get(`/api/github?username=${encodeURIComponent(query)}`);
      const user = res.data.user;
      const repos = res.data.repos;
      const evts = res.data.events || [];
      const totalStars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
      const totalForks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);

      const langMap = {};
      repos.forEach((r) => {
        if (r.language) langMap[r.language] = (langMap[r.language] || 0) + 1;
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
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      const topRepos = [...withStars, ...withoutStars].slice(0, 100).map((r) => ({
        name: r.name,
        stars: r.stargazers_count,
        forks: r.forks_count,
        url: r.html_url,
        description: r.description || "",
        language: r.language || "Belirtilmemiş",
        updated_at: new Date(r.updated_at).toLocaleDateString("tr-TR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        openIssues: r.open_issues_count,
        archived: r.archived,
        fork: r.fork,
        topics: r.topics || [],
      }));

      setEvents(evts);
      setData({ user, repos, totalStars, totalForks, languages, topRepos });

      const params = new URLSearchParams();
      params.set("u", query);
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (TABS.some((t) => t.id === tabParam)) {
        setActiveTab(tabParam);
        params.set("tab", tabParam);
      }
      window.history.replaceState(null, "", `?${params.toString()}`);

      window.requestAnimationFrame(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (e) {
      const status = e.response?.status;
      setError(
        status === 404
          ? "Böyle bir kullanıcı yok. Kullanıcı adını kontrol et."
          : status === 403
          ? "GitHub istek sınırı doldu. Bir dakika sonra tekrar dene."
          : "Veri alınamadı. Bağlantını kontrol edip tekrar dene."
      );
    } finally {
      setLoading(false);
    }
  }

  function selectTab(id) {
    setActiveTab(id);
    const params = new URLSearchParams(window.location.search);
    params.set("tab", id);
    window.history.replaceState(null, "", `?${params.toString()}`);
  }

  function onTabKeyDown(e) {
    const i = TABS.findIndex((t) => t.id === activeTab);
    let next = null;
    if (e.key === "ArrowRight") next = TABS[(i + 1) % TABS.length].id;
    if (e.key === "ArrowLeft") next = TABS[(i - 1 + TABS.length) % TABS.length].id;
    if (e.key === "Home") next = TABS[0].id;
    if (e.key === "End") next = TABS[TABS.length - 1].id;
    if (!next) return;
    e.preventDefault();
    selectTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  return (
    <div className="shell">
      <a className="skip" href="#main">
        İçeriğe geç
      </a>

      <header className="topbar">
        <div className="topbar__inner">
          <a
            className="brand"
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setData(null);
              setEvents([]);
              setError("");
              setUsername("");
              setActiveTab("overview");
              window.history.replaceState(null, "", window.location.pathname);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span className="brand__word">GitStats</span>
            <span className="brand__sub">GitHub profil atlası</span>
          </a>

          <div className={`topbar__search ${hasData || loading ? "is-visible" : ""}`}>
            <SearchForm
              value={username}
              onChange={setUsername}
              onSubmit={() => fetchData()}
              loading={loading}
              compact
            />
          </div>

          <div className="topbar__links">
            <a
              className="link"
              href="https://docs.github.com/en/rest"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub API ↗
            </a>
          </div>
        </div>
      </header>

      <main id="main">
        {!hasData && (
          <section className="hero" id="top">
            <div className="wrap">
              <div className="hero__grid">
                <div>
                  <h1 className="display">
                    Git<em>Stats</em>
                  </h1>
                  <p className="hero__lede">
                    Bir kullanıcı adı gir. Repolar, diller, seriler ve saatlik ritim
                    tek bir gravür plakada okunur hâle gelsin.
                  </p>

                  <div className="hero__search">
                    <SearchForm
                      value={username}
                      onChange={setUsername}
                      onSubmit={() => fetchData()}
                      loading={loading}
                    />
                    {error && !loading && (
                      <div className="notice notice--inline" ref={noticeRef} role="alert" tabIndex={-1}>
                        <span className="notice__label">Hata</span>
                        <p>{error}</p>
                      </div>
                    )}
                  </div>

                  <div className="hero__hints">
                    <span>Dene:</span>
                    {["torvalds", "gaearon", "sindresorhus"].map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => {
                          setUsername(name);
                          fetchData(name);
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>

                  <div className="hero__foot">
                    <span>
                      <b>Veri</b> GitHub REST API
                    </span>
                    <span>
                      <b>Giriş</b> gerekmez
                    </span>
                    <span>
                      <b>Sınır</b> 60 istek / saat
                    </span>
                  </div>
                </div>

                <div className="hero__plate">
                  <Constellation repos={SAMPLE_REPOS} sample />
                </div>
              </div>

              <div className="index">
                <div className="index__head">
                  <h2 className="index__title">İçindekiler</h2>
                  <span className="index__title">Altı levha</span>
                </div>
                <div className="index__cols">
                  {INDEX.map((item) => (
                    <div className="index__item" key={item.name}>
                      <h3 className="index__name">{item.name}</h3>
                      <p className="index__desc">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        <div className="wrap" ref={resultsRef}>
          <div aria-live="polite" className="sr-only">
            {loading
              ? "Profil analiz ediliyor"
              : data
              ? `${data.user.login} profili yüklendi`
              : ""}
          </div>

          {loading && (
            <div className="loading">
              <div className="loading__mark">
                <span className="loading__dot" />
                Çözümleniyor
              </div>
              <div className="loading__text">GitHub verisi okunuyor</div>
            </div>
          )}

          {data && !loading && (
            <div className="results">
              <div className="profile-hero">
                <ProfileCard user={data.user} />

                <div className="profile-hero__ledger">
                  <StatsGrid
                    repos={data.repos}
                    totalStars={data.totalStars}
                    totalForks={data.totalForks}
                    user={data.user}
                  />
                </div>

                <div className="profile-hero__sky">
                  <Plate
                    className="plate--sky"
                    title="Repo takımyıldızı"
                    note={`${data.repos.length} repo · en parlak ${Math.min(14, data.topRepos.length)}`}
                  >
                    <Constellation repos={data.topRepos} />
                  </Plate>
                </div>
              </div>

              <div className="tabs-wrap">
                <div className="tabs" role="tablist" aria-label="Profil bölümleri">
                  {TABS.map((tab) => (
                    <button
                      key={tab.id}
                      id={`tab-${tab.id}`}
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={activeTab === tab.id ? 0 : -1}
                      className="tab"
                      onClick={() => selectTab(tab.id)}
                      onKeyDown={onTabKeyDown}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="tabpanel"
                id={`panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`tab-${activeTab}`}
              >
                {activeTab === "overview" && (
                  <div className="stack">
                    <ProfileScore
                      events={events}
                      repos={data.repos}
                      totalStars={data.totalStars}
                      totalForks={data.totalForks}
                      user={data.user}
                    />

                    <div className="grid grid--2">
                      <Plate title="Dil kompozisyonu" note="repo sayısına göre">
                        {data.languages.length > 0 ? (
                          <LanguageComposition
                            languages={data.languages}
                            totalRepos={data.repos.length}
                          />
                        ) : (
                          <div className="empty">Dil bilgisi olan repo yok.</div>
                        )}
                      </Plate>

                      <Plate
                        title="Son hareketler"
                        note={events.length ? `Son ${Math.min(events.length, 12)} olay` : "Veri yok"}
                      >
                        <RecentActivity events={events} />
                      </Plate>
                    </div>
                  </div>
                )}

                {activeTab === "repos" && (
                  <div className="stack">
                    {data.topRepos.some((r) => r.stars > 0) && (
                      <BrightestRepos repos={data.topRepos} />
                    )}

                    <Plate
                      title="Repo kataloğu"
                      note={`${data.topRepos.length} kayıt · yıldıza göre`}
                      bodyClass="plate__body--flush"
                    >
                      <RepoList repos={data.topRepos} />
                    </Plate>
                  </div>
                )}

                {activeTab === "activity" && (
                  <div className="stack">
                    {events.length > 0 ? (
                      <>
                        <Plate title="Aktivite eğrisi" note="olay sayısı">
                          <ActivityChart
                            username={data.user.login}
                            initialEvents={events}
                          />
                        </Plate>

                        <Plate title="Isı haritası" note="son 52 hafta">
                          <HeatMap events={events} />
                        </Plate>

                        <div className="grid grid--2">
                          <Plate title="Günün ritmi" note="saat ve gün">
                            <CommitTimeHeatmap events={events} />
                          </Plate>

                          <Plate title="Olay türleri" note="son 100 olay">
                            <ContributionTypeChart events={events} />
                          </Plate>
                        </div>
                      </>
                    ) : (
                      <Plate title="Aktivite" note="veri yok">
                        <div className="empty">
                          Bu kullanıcı için herkese açık aktivite verisi bulunamadı.
                        </div>
                      </Plate>
                    )}
                  </div>
                )}

                {activeTab === "analysis" && (
                  <div className="stack">
                    <AIAnalysis
                      user={data.user}
                      repos={data.repos}
                      totalStars={data.totalStars}
                      languages={data.languages}
                      events={events}
                    />

                    <Plate title="Teknoloji dağılımı" note="repo sayısına göre">
                      <LanguageComposition
                        languages={data.languages}
                        totalRepos={data.repos.length}
                      />
                    </Plate>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="foot wrap">
        <span>GitStats · {new Date().getFullYear()}</span>
        <span>Veri: GitHub REST API</span>
        <span>Giriş yok, takip yok</span>
        <span className="foot__spacer">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
        </span>
      </footer>
    </div>
  );
}
