import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Wheel,
  YZ_SAMPLE_REPOS,
  buildLanguages,
  yzLangColor,
} from "./Wheel";
import {
  ActivityPanel,
  AnalysisPanel,
  OverviewPanel,
  ReposPanel,
} from "./panels";
import { compactNumber, formatNumber, formatRepoDate, short } from "./format";
import "./preview.css";

const TABS = [
  { id: "overview", label: "Genel bakış" },
  { id: "repos", label: "Repolar" },
  { id: "activity", label: "Aktivite" },
  { id: "analysis", label: "Okuma" },
];

const INDEX = [
  {
    name: "Kimlik",
    desc: "Avatar, bio, bağlantılar ve hesap yaşı.",
  },
  {
    name: "Repolar",
    desc: "En parlak repolar ve dil haritası.",
  },
  {
    name: "Aktivite",
    desc: "Katkı ritmi, seri ve yoğunluk.",
  },
  {
    name: "Okuma",
    desc: "Profil notu, güçlü yönler ve sonraki adım.",
  },
];

function Mark({ size = 16 }) {
  return (
    <svg
      className="yz-mark"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 1.5 14.4 9.6 22.5 12 14.4 14.4 12 22.5 9.6 14.4 1.5 12 9.6 9.6Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="2.05" fill="#060912" />
    </svg>
  );
}

function SearchForm({ value, onChange, onSubmit, loading, compact = false, id = "yz-user" }) {
  return (
    <form
      className={`yz-search${compact ? " yz-search--compact" : ""}`}
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <span className="yz-search__prefix" aria-hidden="true">
        github.com/
      </span>
      <input
        className="yz-search__input"
        id={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={compact ? "kullanıcı adı" : "kullanıcı adı… (örn: gaearon)"}
        aria-label={compact ? "Yeni GitHub kullanıcı adı" : "GitHub kullanıcı adı"}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck="false"
      />
      <button className="yz-search__button" type="submit" disabled={loading || !value.trim()}>
        {loading ? "Aranıyor" : compact ? "Ara" : "Haritayı aç"}
      </button>
    </form>
  );
}

function Chart({
  repos = [],
  languages = [],
  repoTotal = repos.length,
  totalStars = 0,
  topRepos = [],
  sample = false,
}) {
  const leading = topRepos.find((repo) => repo.stars > 0) || topRepos[0] || null;
  const languageCount = languages.filter(
    (language) => language.name !== "Dil yok" && language.name !== "Diğer"
  ).length;

  return (
    <section className="yz-chart" aria-label={sample ? "Örnek repo haritası" : "Repo haritası"}>
      <div className="yz-chart__head">
        <span className="yz-eyebrow">{sample ? "Örnek harita" : "Repo haritası"}</span>
        <span className="yz-mono">
          {formatNumber(repoTotal)} repo · {languageCount} dil
        </span>
      </div>

      <div className="yz-chart__body">
        <div className="yz-chart__wheel">
          <Wheel
            repos={repos}
            languages={languages}
            centerValue={compactNumber(totalStars)}
            centerLabel="yıldız"
            centerNote={sample ? "ÖRNEK" : "GÜNEŞ"}
            sample={sample}
          />
        </div>

        {!sample && topRepos.length > 0 && (
          <aside className="yz-chart__rail" aria-label="En parlak repolar">
            <p className="yz-chart__rail-title">En parlak</p>
            <ol className="yz-chart__rail-list">
              {topRepos.slice(0, 3).map((repo, index) => (
                <li
                  key={repo.name}
                  aria-label={`${repo.name}, ${formatNumber(repo.stars)} yıldız`}
                >
                  <span className="yz-chart__rank" aria-hidden="true">
                    {["I", "II", "III"][index]}
                  </span>
                  <span className="yz-chart__repo">
                    <a href={repo.url} target="_blank" rel="noopener noreferrer" title={repo.name}>
                      {short(repo.name, 20)}
                    </a>
                    <span>{formatNumber(repo.stars)} yıldız</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="yz-chart__rail-note">
              Yıldız büyüklüğü,
              <br />
              yıldız sayısı.
            </p>
          </aside>
        )}
      </div>

      <div className="yz-chart__legend" aria-label="Diller">
        {languages.map((language, index) => (
          <span
            className="yz-chart__legend-item"
            key={language.name}
            aria-label={`${language.name}: ${formatNumber(language.count)} repo`}
          >
            <i
              aria-hidden="true"
              style={{ background: yzLangColor(language.name, index) }}
            />
            {language.name}
            <b>{formatNumber(language.count)}</b>
          </span>
        ))}
      </div>

      <div className="yz-chart__foot">
        <span>Büyüklük = yıldız sayısı</span>
        <span>Renk = dil</span>
        {leading && (
          <span className="yz-chart__bright">
            {leading.stars > 0 ? "En parlak" : "En güncel"} · {short(leading.name, 24)}
          </span>
        )}
      </div>

      {!sample && repos.length < repoTotal && (
        <p className="yz-chart__subset">
          Haritada en parlak {formatNumber(repos.length)} repo gösterilir.
        </p>
      )}
    </section>
  );
}

function Landing({ value, onChange, onSubmit, loading, error, noticeRef, onHint }) {
  const sampleLanguages = buildLanguages(YZ_SAMPLE_REPOS);
  const sampleStars = YZ_SAMPLE_REPOS.reduce((sum, repo) => sum + repo.stars, 0);

  return (
    <main className="yz-main yz-main--landing" id="yz-main">
      <div className="yz-wrap yz-hero">
        <div className="yz-hero__copy">
          <p className="yz-eyebrow yz-rise yz-rise--1">
            <span className="yz-dot" aria-hidden="true" />
            Gök kayıtları · GitHub profil haritası
          </p>

          <h1 className="yz-h1 yz-rise yz-rise--2">
            <span>Profilin bir</span>{" "}
            <span className="yz-h1__accent">yıldız haritası.</span>
          </h1>

          <p className="yz-lede yz-rise yz-rise--3">
            Bir kullanıcı adı gir. Repolar, diller ve ritim; gece göğünde okunan tek bir
            profile dönüşsün.
          </p>

          <div className="yz-search-wrap yz-rise yz-rise--4">
            <SearchForm
              value={value}
              onChange={onChange}
              onSubmit={onSubmit}
              loading={loading}
            />
            {error && (
              <div
                className="yz-alert"
                role="alert"
                tabIndex={-1}
                ref={noticeRef}
              >
                <span className="yz-eyebrow">Harita çıkarılamadı</span>
                <p>{error}</p>
              </div>
            )}
          </div>

          <div className="yz-hints yz-rise yz-rise--5">
            <span className="yz-hints__label">Dene</span>
            {["torvalds", "gaearon", "sindresorhus"].map((name) => (
              <button key={name} type="button" onClick={() => onHint(name)} disabled={loading}>
                {name}
              </button>
            ))}
          </div>

          <div className="yz-facts yz-rise yz-rise--6">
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

        <div className="yz-hero__chart yz-rise yz-rise--3">
          <Chart
            repos={YZ_SAMPLE_REPOS}
            languages={sampleLanguages}
            repoTotal={YZ_SAMPLE_REPOS.length}
            totalStars={sampleStars}
            sample
          />
        </div>
      </div>

      <div className="yz-wrap yz-index">
        <div className="yz-index__head">
          <span className="yz-eyebrow">İçindekiler</span>
          <span className="yz-mono">IV bölüm</span>
        </div>
        <div className="yz-index__grid">
          {INDEX.map((item, index) => (
            <div className="yz-index__item" key={item.name}>
              <span className="yz-index__num">{String(index + 1).padStart(2, "0")}</span>
              <h2>{item.name}</h2>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function Identity({ user, rising }) {
  const joinedYear = user.created_at ? new Date(user.created_at).getFullYear() : null;
  const tags = [];

  if (user.location) tags.push({ label: user.location });
  if (user.company) tags.push({ label: user.company });
  if (user.blog) {
    const href = /^https?:\/\//.test(user.blog) ? user.blog : `https://${user.blog}`;
    tags.push({
      label: short(user.blog.replace(/^https?:\/\//, "").replace(/\/$/, ""), 26),
      href,
    });
  }
  if (user.twitter_username) {
    tags.push({
      label: `@${user.twitter_username}`,
      href: `https://x.com/${user.twitter_username}`,
    });
  }
  if (joinedYear) tags.push({ label: `${joinedYear} · katılım` });
  if (user.hireable) tags.push({ label: "İş arıyor" });
  if (user.site_admin) tags.push({ label: "GitHub ekibi" });

  return (
    <section className="yz-id" aria-labelledby="yz-name">
      <div className="yz-id__head">
        <span className="yz-eyebrow">Künye</span>
        <span className="yz-mark-wrap" aria-hidden="true">
          <Mark size={13} />
        </span>
      </div>

      <div className="yz-id__main">
        <div className="yz-avatar">
          <img
            src={user.avatar_url}
            alt={`${user.login} profil fotoğrafı`}
            width="84"
            height="84"
            loading="eager"
          />
          <span className="yz-avatar__orbit" aria-hidden="true" />
        </div>

        <div className="yz-id__text">
          <h1 id="yz-name">{user.name || user.login}</h1>
          <a
            className="yz-id__login"
            href={user.html_url}
            target="_blank"
            rel="noopener noreferrer"
          >
            @{user.login}
          </a>
          {user.bio && <p className="yz-id__bio">{user.bio}</p>}
        </div>
      </div>

      {tags.length > 0 && (
        <div className="yz-tags">
          {tags.slice(0, 6).map((tag) =>
            tag.href ? (
              <a
                key={`${tag.label}-${tag.href}`}
                href={tag.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {tag.label}
              </a>
            ) : (
              <span key={tag.label}>{tag.label}</span>
            )
          )}
        </div>
      )}

      <div className="yz-id__rising">
        <span className="yz-eyebrow">Yükselen</span>
        <span className="yz-id__rising-value">{rising || "Dil yok"}</span>
      </div>
    </section>
  );
}

function Ledger({ user, repos, totalStars, totalForks }) {
  const stats = [
    { label: "Repo", value: user.public_repos ?? repos.length },
    { label: "Yıldız", value: totalStars },
    { label: "Fork", value: totalForks },
    { label: "Takipçi", value: user.followers || 0 },
    { label: "Takip", value: user.following || 0 },
  ];

  return (
    <section className="yz-ledger" aria-label="Profil sayıları">
      <div className="yz-ledger__head">
        <span className="yz-eyebrow">Sayılar</span>
        <span className="yz-mono">KAYIT</span>
      </div>
      <dl className="yz-ledger__rows">
        {stats.map((stat) => (
          <div className="yz-ledger__row" key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{formatNumber(stat.value)}</dd>
          </div>
        ))}
      </dl>
      <p className="yz-ledger__note">
        Yıldız ve fork toplamı, API’nin döndürdüğü {formatNumber(repos.length)} herkese
        açık repodan hesaplanır.
      </p>
    </section>
  );
}

function Tabs({ active, onChange }) {
  function onKeyDown(event) {
    const index = TABS.findIndex((tab) => tab.id === active);
    let next = null;
    if (event.key === "ArrowRight") next = TABS[(index + 1) % TABS.length].id;
    if (event.key === "ArrowLeft") next = TABS[(index - 1 + TABS.length) % TABS.length].id;
    if (event.key === "Home") next = TABS[0].id;
    if (event.key === "End") next = TABS[TABS.length - 1].id;
    if (!next) return;
    event.preventDefault();
    onChange(next);
    requestAnimationFrame(() => {
      document.getElementById(`yz-tab-${next}`)?.focus();
    });
  }

  return (
    <nav className="yz-tabs" aria-label="Profil bölümleri">
      <div className="yz-tabs__list" role="tablist">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            id={`yz-tab-${tab.id}`}
            type="button"
            role="tab"
            className={`yz-tab${active === tab.id ? " is-active" : ""}`}
            aria-label={tab.label}
            aria-selected={active === tab.id}
            aria-controls={`yz-panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={onKeyDown}
          >
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {tab.label}
          </button>
        ))}
      </div>
      <span className="yz-tabs__meta">IV bölüm</span>
    </nav>
  );
}

function Results({ data, activeTab, onTab, panelRef }) {
  const { user, repos, topRepos, languages, totalStars, totalForks, events } = data;
  const rising =
    languages.find(
      (language) => language.name !== "Dil yok" && language.name !== "Diğer"
    )?.name || "Dil yok";

  return (
    <main className="yz-main yz-main--results" id="yz-main">
      <div className="yz-wrap">
        <div className="yz-results__meta">
          <span className="yz-eyebrow">Profil haritası</span>
          <span className="yz-mono">@{user.login} · GitHub’dan okundu</span>
        </div>

        <div className="yz-results__grid">
          <div className="yz-profile">
            <Identity user={user} rising={rising} />
            <Ledger
              user={user}
              repos={repos}
              totalStars={totalStars}
              totalForks={totalForks}
            />
          </div>

          <Chart
            repos={topRepos.slice(0, 14)}
            languages={languages}
            repoTotal={repos.length}
            totalStars={totalStars}
            topRepos={topRepos}
          />
        </div>

        <Tabs active={activeTab} onChange={onTab} />

        <section
          className="yz-panel"
          id={`yz-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`yz-tab-${activeTab}`}
          tabIndex={0}
          ref={panelRef}
        >
          {activeTab === "overview" && (
            <OverviewPanel
              user={user}
              repos={repos}
              events={events}
              languages={languages}
              totalStars={totalStars}
              totalForks={totalForks}
            />
          )}

          {activeTab === "repos" && <ReposPanel repos={topRepos} />}

          {activeTab === "activity" && <ActivityPanel events={events} />}

          {activeTab === "analysis" && (
            <AnalysisPanel
              user={user}
              repos={repos}
              languages={languages}
              events={events}
              totalStars={totalStars}
            />
          )}
        </section>

        <footer className="yz-footer">
          <span>GitStats · Yıldızname</span>
          <span>GitHub REST API · Giriş gerekmez</span>
          <span>2026</span>
        </footer>
      </div>
    </main>
  );
}

function Loading() {
  return (
    <main className="yz-main yz-main--loading" id="yz-main" aria-live="polite">
      <div className="yz-loading">
        <div className="yz-loading__orb" aria-hidden="true">
          <span />
          <span />
          <span />
          <i />
        </div>
        <p className="yz-eyebrow">Gök taranıyor</p>
        <h1>Harita çıkarılıyor</h1>
        <p>GitHub kayıtları okunuyor. Birkaç saniye.</p>
      </div>
    </main>
  );
}

function Topbar({ data, value, onChange, onSubmit, loading, onReset }) {
  return (
    <header className={`yz-topbar${data ? " yz-topbar--search" : ""}`}>
      <div className="yz-wrap yz-topbar__inner">
        <a
          className="yz-brand"
          href="?preview=1"
          onClick={(event) => {
            event.preventDefault();
            onReset();
          }}
          aria-label="GitStats ana sayfa"
        >
          <span className="yz-brand__mark" aria-hidden="true">
            <Mark size={15} />
          </span>
          <span className="yz-brand__word">GitStats</span>
          <span className="yz-brand__sub">Yıldızname</span>
        </a>

        <div className="yz-topbar__right">
          {data ? (
            <>
              <SearchForm
                compact
                id="yz-user-compact"
                value={value}
                onChange={onChange}
                onSubmit={onSubmit}
                loading={loading}
              />
              <button className="yz-topbar__reset" type="button" onClick={onReset}>
                Yeni harita
              </button>
            </>
          ) : (
            <>
              <a
                className="yz-topbar__link"
                href="https://docs.github.com/en/rest"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub API
              </a>
              <span className="yz-topbar__meta">Giriş gerekmez</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function FirstScreen() {
  const [username, setUsername] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const noticeRef = useRef(null);
  const panelRef = useRef(null);
  const requestRef = useRef(0);
  const pendingTabScrollRef = useRef(false);

  useEffect(() => {
    document.body.classList.add("yz-body");
    const theme = document.querySelector('meta[name="theme-color"]');
    const previous = theme?.getAttribute("content");
    theme?.setAttribute("content", "#060912");

    return () => {
      document.body.classList.remove("yz-body");
      if (previous) theme?.setAttribute("content", previous);
    };
  }, []);

  useEffect(() => {
    document.title = data
      ? `${data.user.login} — GitStats · Yıldızname`
      : "GitStats — Yıldızname";
  }, [data]);

  useEffect(() => {
    if (error) noticeRef.current?.focus({ preventScroll: true });
  }, [error]);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("u");
    if (initial) {
      setUsername(initial);
      load(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!data || !pendingTabScrollRef.current) return;
    pendingTabScrollRef.current = false;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }, [data]);

  function syncUrl(name, tab = "overview") {
    const params = new URLSearchParams();
    if (name) params.set("u", name);
    if (tab && tab !== "overview") params.set("tab", tab);
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}`
    );
  }

  function selectTab(id) {
    setActiveTab(id);
    syncUrl(username, id);
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  async function load(name) {
    const query = (name || username).trim();
    if (!query) return;

    const request = ++requestRef.current;
    setUsername(query);
    setLoading(true);
    setError("");
    setData(null);

    try {
      const response = await axios.get(
        `/api/github?username=${encodeURIComponent(query)}`
      );
      if (request !== requestRef.current) return;

      const user = response.data.user;
      const repos = response.data.repos || [];
      const totalStars = repos.reduce(
        (sum, repo) => sum + (repo.stargazers_count || 0),
        0
      );
      const totalForks = repos.reduce(
        (sum, repo) => sum + (repo.forks_count || 0),
        0
      );
      const languages = buildLanguages(repos);

      const withStars = [...repos]
        .filter((repo) => (repo.stargazers_count || 0) > 0)
        .sort((a, b) => b.stargazers_count - a.stargazers_count);
      const withoutStars = [...repos]
        .filter((repo) => !(repo.stargazers_count > 0))
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

      const events = response.data.events || [];
      const topRepos = [...withStars, ...withoutStars].slice(0, 100).map((repo) => ({
        name: repo.name,
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        openIssues: repo.open_issues_count || 0,
        url: repo.html_url,
        language: repo.language || "Dil yok",
        description: repo.description || "",
        topics: repo.topics || [],
        archived: Boolean(repo.archived),
        fork: Boolean(repo.fork),
        updated_at: formatRepoDate(repo.updated_at),
      }));

      const tabParam = new URLSearchParams(window.location.search).get("tab");
      const nextTab = TABS.some((tab) => tab.id === tabParam) ? tabParam : "overview";

      if (nextTab !== "overview") pendingTabScrollRef.current = true;
      setData({
        user,
        repos,
        topRepos,
        languages,
        totalStars,
        totalForks,
        events,
      });
      setActiveTab(nextTab);
      syncUrl(query, nextTab);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (requestError) {
      if (request !== requestRef.current) return;
      const status = requestError.response?.status;
      setError(
        status === 404
          ? "Böyle bir kullanıcı yok. Kullanıcı adını kontrol et."
          : status === 403
          ? "GitHub istek sınırı doldu. Bir dakika sonra tekrar dene."
          : "Veri alınamadı. Bağlantını kontrol edip tekrar dene."
      );
    } finally {
      if (request === requestRef.current) setLoading(false);
    }
  }

  function reset() {
    requestRef.current += 1;
    setUsername("");
    setData(null);
    setError("");
    setLoading(false);
    setActiveTab("overview");
    syncUrl(null, "overview");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function handleHint(name) {
    setUsername(name);
    load(name);
  }

  return (
    <div className="yz-root">
      <a className="yz-skip" href="#yz-main">
        İçeriğe geç
      </a>

      <div className="yz-stars" aria-hidden="true" />
      <div className="yz-grain" aria-hidden="true" />

      <Topbar
        data={data}
        value={username}
        onChange={setUsername}
        onSubmit={() => load()}
        loading={loading}
        onReset={reset}
      />

      <div className="yz-sr" role="status" aria-live="polite">
        {loading
          ? "Profil haritası çıkarılıyor"
          : data
          ? `${data.user.login} profili yüklendi`
          : ""}
      </div>

      {loading ? (
        <Loading />
      ) : data ? (
        <Results
          data={data}
          activeTab={activeTab}
          onTab={selectTab}
          panelRef={panelRef}
        />
      ) : (
        <Landing
          value={username}
          onChange={setUsername}
          onSubmit={() => load()}
          loading={loading}
          error={error}
          noticeRef={noticeRef}
          onHint={handleHint}
        />
      )}
    </div>
  );
}
