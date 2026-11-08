import { useMemo, useState } from "react";
import {
  calculateProfileScore,
  calculateStreak,
  getAdvancedAIAnalysis,
  getScoreLabel,
} from "../components/Analysis";
import { EVENT_TITLES } from "../constants";
import { YZ_COLORS, yzLangColor } from "./Wheel";
import { describeEvent, formatNumber, timeAgo } from "./format";
import {
  buildActivitySeries,
  buildEventTypes,
  buildHeatmap,
  buildLanguageInsights,
  buildRhythm,
  getActivityYears,
} from "./insights";

const SERIES = [
  YZ_COLORS.gold,
  YZ_COLORS.sky,
  YZ_COLORS.sage,
  YZ_COLORS.rose,
  YZ_COLORS.lilac,
  YZ_COLORS.rust,
  YZ_COLORS.teal,
  YZ_COLORS.amber,
];

const HEAT_STEPS = [
  "rgba(240, 233, 218, 0.045)",
  "rgba(216, 180, 111, 0.18)",
  "rgba(216, 180, 111, 0.34)",
  "rgba(216, 180, 111, 0.55)",
  "rgba(216, 180, 111, 0.84)",
];

export function Plate({ title, note, children, className = "" }) {
  return (
    <section className={`yz-plate ${className}`.trim()}>
      <div className="yz-plate__head">
        <h2 className="yz-plate__title">{title}</h2>
        {note && <span className="yz-plate__note">{note}</span>}
      </div>
      <div className="yz-plate__body">{children}</div>
    </section>
  );
}

function Empty({ children }) {
  return <p className="yz-empty">{children}</p>;
}

export function LanguageBar({ languages = [], total }) {
  const sum = total || languages.reduce((value, language) => value + language.count, 0);
  if (!languages.length || !sum) return <Empty>Dil bilgisi olan repo yok.</Empty>;

  return (
    <div>
      <div
        className="yz-langbar"
        role="img"
        aria-label={languages
          .map(
            (language) =>
              `${language.name} yüzde ${Math.round((language.count / sum) * 100)}`
          )
          .join(", ")}
      >
        {languages.map((language, index) => (
          <span
            key={language.name}
            style={{
              width: `${(language.count / sum) * 100}%`,
              background: yzLangColor(language.name, index),
            }}
            title={`${language.name}: ${language.count} repo`}
          />
        ))}
      </div>

      <div className="yz-langlegend">
        {languages.map((language, index) => {
          const pct = (language.count / sum) * 100;
          return (
            <div className="yz-langlegend__row" key={language.name}>
              <i
                className="yz-swatch"
                aria-hidden="true"
                style={{ background: yzLangColor(language.name, index) }}
              />
              <span className="yz-langlegend__name">{language.name}</span>
              <span className="yz-langlegend__count">
                {formatNumber(language.count)} repo
              </span>
              <span className="yz-langlegend__pct">
                %{pct.toFixed(pct < 10 ? 1 : 0).replace(".", ",")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EventFeed({ events = [], limit = 8 }) {
  if (!events.length) {
    return <Empty>Son 90 güne ait herkese açık olay bulunamadı.</Empty>;
  }

  return (
    <div className="yz-feed">
      {events.slice(0, limit).map((event, index) => {
        const url = event.repo?.name
          ? `https://github.com/${event.repo.name}`
          : "https://github.com";
        return (
          <a
            className="yz-feed__row"
            key={event.id || index}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="yz-feed__kind">
              {EVENT_TITLES[event.type]?.toUpperCase() || "DİĞER"}
            </span>
            <span className="yz-feed__text" title={describeEvent(event)}>
              {describeEvent(event)}
            </span>
            <span className="yz-feed__time">{timeAgo(event.created_at)}</span>
          </a>
        );
      })}
    </div>
  );
}

export function OverviewPanel({
  user,
  repos,
  events,
  languages,
  totalStars,
  totalForks,
}) {
  const streak = calculateStreak(events);
  const score = calculateProfileScore(
    repos,
    totalStars,
    totalForks,
    user,
    events
  );
  const label = getScoreLabel(score);

  return (
    <div className="yz-panel__stack">
      <Plate title="Parlaklık" note="0–100 · son 100 olay" className="yz-plate--score">
        <div className="yz-score">
          <div className="yz-score__figure">
            <strong>{score}</strong>
            <span>/100</span>
            <p>{label}</p>
          </div>

          <div className="yz-score__body">
            <div
              className="yz-meter"
              role="img"
              aria-label={`Profil skoru ${score} / 100, ${label}`}
            >
              <span style={{ width: `${score}%` }} />
            </div>
            <div className="yz-meter__ticks" aria-hidden="true">
              {[0, 20, 40, 60, 80, 100].map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>

            <dl className="yz-score__stats">
              <div>
                <dt>Güncel seri</dt>
                <dd>
                  {formatNumber(streak.current)}
                  <small>gün</small>
                </dd>
              </div>
              <div>
                <dt>En uzun seri</dt>
                <dd>
                  {formatNumber(streak.longest)}
                  <small>gün</small>
                </dd>
              </div>
              <div>
                <dt>Aktif gün</dt>
                <dd>
                  {formatNumber(streak.totalActiveDays)}
                  <small>gün</small>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Plate>

      <div className="yz-panel__two">
        <Plate title="Dil kompozisyonu" note="repo sayısına göre">
          <LanguageBar languages={languages} total={repos.length} />
        </Plate>

        <Plate
          title="Son hareketler"
          note={events.length ? `Son ${Math.min(events.length, 8)} olay` : "Veri yok"}
        >
          <EventFeed events={events} limit={8} />
        </Plate>
      </div>
    </div>
  );
}

export function ReposPanel({ repos }) {
  const top = repos.filter((repo) => repo.stars > 0).slice(0, 3);

  return (
    <div className="yz-panel__stack">
      {top.length > 0 && (
        <Plate
          title="En parlak yıldızlar"
          note="yıldız sayısına göre ilk üç"
          className="yz-plate--bright"
        >
          <div className="yz-bright">
            {top.map((repo, index) => (
              <a
                className="yz-bright__item"
                key={repo.name}
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${repo.name}, ${formatNumber(repo.stars)} yıldız`}
              >
                <div className="yz-bright__rank">
                  <span>Sıra</span>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  <span>{formatNumber(repo.stars)} yıldız</span>
                </div>
                <h3>{repo.name}</h3>
                <p>{repo.description || "Açıklama yok."}</p>
                <div className="yz-bright__meta">
                  <span>
                    <i
                      className="yz-swatch"
                      aria-hidden="true"
                      style={{ background: yzLangColor(repo.language) }}
                    />
                    {repo.language}
                  </span>
                  {repo.forks > 0 && <span>{formatNumber(repo.forks)} fork</span>}
                  {repo.openIssues > 0 && (
                    <span>{formatNumber(repo.openIssues)} issue</span>
                  )}
                </div>
                <span className="yz-bright__date">{repo.updated_at}</span>
              </a>
            ))}
          </div>
        </Plate>
      )}

      <Plate title="Repo kataloğu" note={`${repos.length} kayıt · yıldıza göre`}>
        <RepoCatalog repos={repos} />
      </Plate>
    </div>
  );
}

function RepoCatalog({ repos }) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(20);

  if (!repos.length) {
    return <Empty>Bu kullanıcının herkese açık reposu yok.</Empty>;
  }

  const normalized = query.trim().toLocaleLowerCase("tr");
  const filtered = normalized
    ? repos.filter((repo) =>
        [repo.name, repo.description, repo.language, ...(repo.topics || [])]
          .join(" ")
          .toLocaleLowerCase("tr")
          .includes(normalized)
      )
    : repos;
  const shown = normalized ? filtered : filtered.slice(0, visible);

  return (
    <div>
      <div className="yz-repotools">
        <label className="yz-reposearch">
          <span>Ara</span>
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="repo adı, dil veya konu"
            aria-label="Repo kataloğunda ara"
          />
        </label>
        <span className="yz-repocount">
          {formatNumber(filtered.length)} / {formatNumber(repos.length)} repo
        </span>
      </div>

      {shown.length === 0 ? (
        <Empty>“{query}” ile eşleşen repo yok.</Empty>
      ) : (
        <ol className="yz-repolist">
          {shown.map((repo) => {
            const index = repos.indexOf(repo);
            return (
              <li className="yz-repo" key={`${repo.name}-${index}`}>
                <span className="yz-repo__rank" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="yz-repo__main">
                  <div className="yz-repo__top">
                    <a
                      className="yz-repo__name"
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {repo.name}
                    </a>
                    {repo.archived && <span className="yz-badge">arşiv</span>}
                    {repo.fork && <span className="yz-badge yz-badge--soft">fork</span>}
                  </div>
                  {repo.description && (
                    <p className="yz-repo__desc">{repo.description}</p>
                  )}
                  {repo.topics?.length > 0 && (
                    <div className="yz-repo__topics">
                      {repo.topics.slice(0, 5).map((topic) => (
                        <span key={topic}>{topic}</span>
                      ))}
                    </div>
                  )}
                  <div className="yz-repo__meta">
                    <span className="yz-repo__lang">
                      <i
                        className="yz-swatch"
                        aria-hidden="true"
                        style={{ background: yzLangColor(repo.language) }}
                      />
                      {repo.language}
                    </span>
                    <span>
                      <b>{formatNumber(repo.stars)}</b> yıldız
                    </span>
                    {repo.forks > 0 && (
                      <span>
                        <b>{formatNumber(repo.forks)}</b> fork
                      </span>
                    )}
                    <span className="yz-repo__date">{repo.updated_at}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {!normalized && visible < filtered.length && (
        <div className="yz-more">
          <button
            type="button"
            className="yz-more__button"
            onClick={() => setVisible((value) => value + 20)}
          >
            {formatNumber(filtered.length - visible)} repo daha göster
          </button>
        </div>
      )}
    </div>
  );
}

export function ActivityPanel({ events }) {
  if (!events.length) {
    return (
      <Plate title="Aktivite" note="veri yok">
        <Empty>Bu kullanıcı için herkese açık aktivite verisi bulunamadı.</Empty>
      </Plate>
    );
  }

  return (
    <div className="yz-panel__stack">
      <Plate title="Aktivite eğrisi" note="olay sayısı">
        <ActivityCurve events={events} />
      </Plate>

      <Plate title="Isı haritası" note="son 52 hafta">
        <HeatMap events={events} />
      </Plate>

      <div className="yz-panel__two">
        <Plate title="Günün ritmi" note="saat ve gün">
          <Rhythm events={events} />
        </Plate>
        <Plate title="Olay türleri" note={`son ${formatNumber(events.length)} olay`}>
          <EventTypes events={events} />
        </Plate>
      </div>
    </div>
  );
}

function ActivityCurve({ events }) {
  const years = useMemo(() => getActivityYears(events), [events]);
  const [mode, setMode] = useState("weekly");
  const [year, setYear] = useState(years[0]);

  const series = useMemo(
    () => buildActivitySeries(events, mode, year),
    [events, mode, year]
  );
  const max = Math.max(...series.map((item) => item.value), 1);
  const total = series.reduce((sum, item) => sum + item.value, 0);
  const peak = series.reduce(
    (best, item) => (item.value > (best?.value || 0) ? item : best),
    null
  );

  return (
    <div>
      <div className="yz-activity__controls">
        <div className="yz-seg" role="group" aria-label="Zaman aralığı">
          {[
            ["weekly", "Haftalık"],
            ["monthly", "Aylık"],
            ["yearly", "Yıllık"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="yz-seg__button"
              aria-pressed={mode === id}
              onClick={() => setMode(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {mode !== "yearly" && years.length > 0 && (
          <div className="yz-years" role="group" aria-label="Yıl">
            {years.map((value) => (
              <button
                key={value}
                type="button"
                className="yz-years__button"
                aria-pressed={year === value}
                onClick={() => setYear(value)}
              >
                {value}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="yz-chart-caption">
        {total > 0 && peak ? (
          <>
            En yoğun <b>{peak.label}</b> · <b>{formatNumber(peak.value)}</b> olay
            <span>{" · "}{formatNumber(total)} olay toplam</span>
          </>
        ) : (
          <span>Bu dönem için veri bulunamadı.</span>
        )}
      </div>

      <div
        className="yz-curve"
        role="img"
        aria-label={
          total > 0
            ? `${mode} aktivite grafiği. En yoğun ${peak.label}, ${peak.value} olay.`
            : "Bu dönem için aktivite verisi yok."
        }
      >
        {series.map((item) => (
          <div className="yz-curve__col" key={item.label}>
            <div className="yz-curve__bar-wrap">
              <span
                className="yz-curve__bar"
                style={{
                  height: `${Math.max((item.value / max) * 100, item.value ? 3 : 1)}%`,
                  opacity: item.value ? 1 : 0.28,
                }}
                title={`${item.label}: ${item.value} olay`}
              />
            </div>
            <span className="yz-curve__label">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HeatMap({ events }) {
  const { weeks, monthLabels, maxVal, activeDays, total } = useMemo(
    () => buildHeatmap(events),
    [events]
  );

  const step = (value) => {
    if (value === 0) return HEAT_STEPS[0];
    const index = Math.min(4, 1 + Math.floor((value / maxVal) * 3.999));
    return HEAT_STEPS[index];
  };

  return (
    <div className="yz-heat-layout">
      <div className="yz-heat">
        <div className="yz-heat__months" aria-hidden="true">
          {weeks.map((_, index) => {
            const month = monthLabels.find((item) => item.index === index);
            return (
              <span key={index} className="yz-heat__month">
                {month ? month.label : "\u00a0"}
              </span>
            );
          })}
        </div>

        <div className="yz-heat__weeks">
          {weeks.map((week, weekIndex) => (
            <div className="yz-heat__week" key={weekIndex}>
              {week.map(([date, count]) => (
                <span
                  key={date}
                  className="yz-heat__cell"
                  style={{ background: step(count) }}
                  title={`${date}: ${count} olay`}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="yz-heat__scale" aria-hidden="true">
          <span>Az</span>
          {HEAT_STEPS.map((color) => (
            <i key={color} style={{ background: color }} />
          ))}
          <span>Çok</span>
        </div>
      </div>

      <dl className="yz-heat__stats">
        <div>
          <dt>Son 52 haftada</dt>
          <dd>{formatNumber(activeDays)} gün aktif</dd>
        </div>
        <div>
          <dt>En yoğun gün</dt>
          <dd>{formatNumber(maxVal)} olay</dd>
        </div>
        <div>
          <dt>Kayıt</dt>
          <dd>{formatNumber(total)} olay</dd>
        </div>
        <p>GitHub olay akışı son 90 günü kapsar.</p>
      </dl>
    </div>
  );
}

function Rhythm({ events }) {
  const { hours, dayActivity, dayNames, maxHour, maxDay, peakHour, peakDay } =
    useMemo(() => buildRhythm(events), [events]);

  return (
    <div>
      <div className="yz-chart-caption">
        En aktif saat <b>{String(peakHour).padStart(2, "0")}:00</b>
        <span>
          {" · "}En aktif gün <b>{peakDay}</b>
        </span>
      </div>

      <div
        className="yz-hist"
        role="img"
        aria-label={`Saatlik dağılım. En aktif saat ${peakHour}:00.`}
      >
        {hours.map((count, hour) => (
          <span
            key={hour}
            className="yz-hist__bar"
            style={{ height: `${Math.max((count / maxHour) * 100, 2)}%` }}
            title={`${String(hour).padStart(2, "0")}:00 — ${count} olay`}
          />
        ))}
      </div>
      <div className="yz-axis" aria-hidden="true">
        {[0, 6, 12, 18, 23].map((hour) => (
          <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
        ))}
      </div>

      <div
        className="yz-daybars"
        role="img"
        aria-label={`Günlük dağılım. En aktif gün ${peakDay}.`}
      >
        {dayNames.map((name, index) => (
          <div className="yz-daybars__col" key={name}>
            <span
              className="yz-daybars__bar"
              style={{
                height: `${Math.max((dayActivity[index] / maxDay) * 54, 3)}px`,
              }}
              title={`${name}: ${dayActivity[index]} olay`}
            />
            <span className="yz-daybars__label">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EventTypes({ events }) {
  const { types, total } = useMemo(() => buildEventTypes(events), [events]);

  return (
    <div
      className="yz-types"
      role="img"
      aria-label={types
        .map(([type, count]) => `${EVENT_TITLES[type] || type}: ${count}`)
        .join(", ")}
    >
      {types.map(([type, count], index) => {
        const pct = (count / total) * 100;
        return (
          <div className="yz-type" key={type}>
            <span className="yz-type__label">
              {EVENT_TITLES[type] || type.replace("Event", "")}
            </span>
            <span className="yz-type__track">
              <i
                style={{
                  width: `${pct}%`,
                  background: SERIES[index % SERIES.length],
                }}
              />
            </span>
            <span className="yz-type__value">
              {formatNumber(count)} · %{pct.toFixed(0)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function AnalysisPanel({
  user,
  repos,
  languages,
  events,
  totalStars,
}) {
  const languageInsights = useMemo(() => buildLanguageInsights(repos), [repos]);
  const streak = calculateStreak(events);
  const score = calculateProfileScore(
    repos,
    totalStars,
    repos.reduce((sum, repo) => sum + (repo.forks || 0), 0),
    user,
    events
  );
  const notes = getAdvancedAIAnalysis(
    user,
    repos,
    totalStars,
    languageInsights,
    repos.length,
    streak
  );
  const topLanguage = languageInsights[0]?.name || "Dil yok";

  return (
    <div className="yz-analysis">
      <Plate
        title="Profil notu"
        note="veriden çıkarılmış yorum, model değil"
        className="yz-plate--reading"
      >
        <div className="yz-reading">
          {notes.map((note, index) => (
            <article className="yz-reading__item" key={`${note.title}-${index}`}>
              <span className="yz-reading__num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{note.title}</h3>
                <p>{note.content}</p>
              </div>
            </article>
          ))}
        </div>
      </Plate>

      <aside className="yz-analysis__side">
        <Plate title="Teknoloji dağılımı" note="repo sayısına göre">
          <LanguageBar languages={languages} total={repos.length} />
        </Plate>

        <Plate title="Kısa künye" note="özet">
          <dl className="yz-summary">
            <div>
              <dt>Baskın dil</dt>
              <dd>{topLanguage}</dd>
            </div>
            <div>
              <dt>Parlaklık</dt>
              <dd>
                {score}
                <small>/100</small>
              </dd>
            </div>
            <div>
              <dt>Yıldız</dt>
              <dd>{formatNumber(totalStars)}</dd>
            </div>
            <div>
              <dt>Takipçi</dt>
              <dd>{formatNumber(user.followers || 0)}</dd>
            </div>
          </dl>
        </Plate>
      </aside>
    </div>
  );
}
