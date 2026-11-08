function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
  });
}

const number = (n) => (n || 0).toLocaleString("tr-TR");

export function ProfileCard({ user }) {
  const joined = formatDate(user.created_at);

  return (
    <section className="plate" aria-label="Profil">
      <div className="plate__head">
        <h2 className="plate__title">Kimlik</h2>
        <span className="plate__note">{user.login} · GitHub kaydı</span>
      </div>

      <div className="subject">
        <img
          className="avatar"
          src={user.avatar_url}
          alt={`${user.login} profil fotoğrafı`}
          width="108"
          height="108"
          loading="lazy"
        />

        <div style={{ minWidth: 0 }}>
          <h1 className="subject__name">
            {user.name || user.login}
            <a
              className="subject__login"
              href={user.html_url}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{user.login}
            </a>
          </h1>

          {user.bio && <p className="subject__bio">{user.bio}</p>}

          <div className="tags">
            {user.location && <span className="tag">{user.location}</span>}
            {user.company && <span className="tag">{user.company}</span>}
            {user.blog && (
              <a
                className="tag"
                href={/^https?:\/\//.test(user.blog) ? user.blog : `https://${user.blog}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {user.blog.replace(/^https?:\/\//, "").replace(/\/$/, "").slice(0, 34)}
              </a>
            )}
            {user.twitter_username && (
              <a
                className="tag"
                href={`https://x.com/${user.twitter_username}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{user.twitter_username}
              </a>
            )}
            {joined && <span className="tag">{joined}’dan beri</span>}
            {user.hireable && <span className="tag tag--hire">İş arıyor</span>}
            {user.site_admin && <span className="tag tag--accent">GitHub ekibi</span>}
          </div>
        </div>
      </div>
    </section>
  );
}

export function StatsGrid({ repos = [], totalStars = 0, totalForks = 0, user = {} }) {
  const stats = [
    { label: "Herkese açık repo", value: user.public_repos ?? repos.length },
    { label: "Toplam yıldız", value: totalStars },
    { label: "Toplam fork", value: totalForks },
    { label: "Takipçi", value: user.followers || 0 },
    { label: "Takip", value: user.following || 0 },
  ];

  return (
    <div>
      <div className="tally" role="list" aria-label="Profil sayıları">
        {stats.map((s) => (
          <div className="tally__cell" role="listitem" key={s.label}>
            <span className="tally__num">{number(s.value)}</span>
            <span className="tally__label">{s.label}</span>
          </div>
        ))}
      </div>
      <p className="tally__note">
        Yıldız ve fork toplamı, API’nin döndürdüğü ilk {repos.length} herkese açık repodan
        hesaplanır.
      </p>
    </div>
  );
}
