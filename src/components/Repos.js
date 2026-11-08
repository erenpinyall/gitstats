import { useState } from "react";
import { langColor } from "../constants";

export function BrightestRepos({ repos }) {
  const top = [...(repos || [])]
    .filter((r) => r.stars > 0)
    .sort((a, b) => b.stars - a.stars)
    .slice(0, 3);

  if (top.length === 0) return null;

  return (
    <section className="plate" aria-label="En parlak repolar">
      <div className="plate__head">
        <h2 className="plate__title">En parlak yıldızlar</h2>
        <span className="plate__note">yıldız sayısına göre ilk üç</span>
      </div>
      <div className="bright">
        {top.map((repo, i) => (
          <a
            key={repo.name}
            className="bright__item"
            href={repo.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="bright__rank">
              <span>Sıra</span>
              <b>{String(i + 1).padStart(2, "0")}</b>
              <span>{repo.stars.toLocaleString("tr-TR")} yıldız</span>
            </div>
            <h3 className="bright__name">{repo.name}</h3>
            <p className="bright__desc">{repo.description || "Açıklama yok."}</p>
            <div className="bright__meta">
              <span>
                <i className="dot" style={{ background: langColor(repo.language) }} />
                {repo.language}
              </span>
              {repo.forks > 0 && <span>{repo.forks.toLocaleString("tr-TR")} fork</span>}
              {repo.openIssues > 0 && <span>{repo.openIssues} issue</span>}
              <span>{repo.updated_at}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

const PAGE = 25;

export function RepoList({ repos }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  if (!repos?.length) {
    return <div className="empty">Bu kullanıcının herkese açık reposu yok.</div>;
  }

  const q = query.trim().toLocaleLowerCase("tr");
  const filtered = q
    ? repos.filter((r) =>
        [r.name, r.description, r.language, ...(r.topics || [])]
          .join(" ")
          .toLocaleLowerCase("tr")
          .includes(q)
      )
    : repos;

  const visible = q || showAll ? filtered : filtered.slice(0, PAGE);

  return (
    <div>
      <div className="repolist__tools">
        <div className="repolist__search">
          <span aria-hidden="true">Ara</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="repo adı, dil veya konu"
            aria-label="Repo kataloğunda ara"
          />
        </div>
        <span className="repolist__count">
          {filtered.length} / {repos.length} repo
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="empty">“{query}” ile eşleşen repo yok.</div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 44 }}>#</th>
                <th>Repo</th>
                <th style={{ width: 130 }}>Dil</th>
                <th style={{ width: 70, textAlign: "right" }}>Yıldız</th>
                <th style={{ width: 70, textAlign: "right" }}>Fork</th>
                <th style={{ width: 120, textAlign: "right" }}>Güncellendi</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((repo) => {
                const idx = repos.indexOf(repo);
                return (
                  <tr key={`${repo.name}-${idx}`}>
                    <td className="rank">{String(idx + 1).padStart(2, "0")}</td>
                    <td>
                      <a
                        className="repo-name"
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {repo.name}
                        {repo.archived && <span className="badge badge--warn">arşiv</span>}
                        {repo.fork && <span className="badge badge--info">fork</span>}
                      </a>
                      {repo.description && <p className="repo-desc">{repo.description}</p>}
                      {repo.topics?.length > 0 && (
                        <div className="tags" style={{ marginTop: 6 }}>
                          {repo.topics.slice(0, 5).map((t) => (
                            <span className="tag" key={t}>
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12,
                          color: "var(--ink-2)",
                        }}
                      >
                        <i className="dot" style={{ background: langColor(repo.language) }} />
                        {repo.language}
                      </span>
                    </td>
                    <td className="r">{repo.stars.toLocaleString("tr-TR")}</td>
                    <td className="r">{repo.forks.toLocaleString("tr-TR")}</td>
                    <td className="r" style={{ color: "var(--ink-3)" }}>
                      {repo.updated_at}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!q && !showAll && filtered.length > PAGE && (
        <div className="repolist__more">
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setShowAll(true)}
          >
            {filtered.length - PAGE} repo daha göster
          </button>
        </div>
      )}
    </div>
  );
}
