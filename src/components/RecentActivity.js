import { EVENT_LABELS } from "../constants";

function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "az önce";
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} gün önce`;
  return `${Math.floor(diff / 604800)} hafta önce`;
}

function describe(event) {
  const repo = event.repo?.name || "bilinmeyen repo";
  const action = event.payload?.action;

  switch (event.type) {
    case "PushEvent": {
      const n = event.payload?.commits?.length || 0;
      return `${repo} deposuna ${n} commit gönderdi`;
    }
    case "CreateEvent": {
      const ref = event.payload?.ref;
      const kind = event.payload?.ref_type === "repository" ? "repo" : event.payload?.ref_type;
      return `${repo} içinde ${kind}${ref ? ` “${ref}”` : ""} oluşturdu`;
    }
    case "DeleteEvent": {
      const ref = event.payload?.ref;
      return `${repo} içinde ${event.payload?.ref_type}${ref ? ` “${ref}”` : ""} sildi`;
    }
    case "IssuesEvent":
      return `${repo} deposunda issue ${action === "closed" ? "kapattı" : "açtı"}`;
    case "IssueCommentEvent":
      return `${repo} deposundaki bir issue'ya yorum yaptı`;
    case "PullRequestEvent":
      return `${repo} deposunda PR ${
        action === "closed" ? "kapattı" : action === "opened" ? "açtı" : "güncelledi"
      }`;
    case "PullRequestReviewEvent":
      return `${repo} deposunda bir PR'ı inceledi`;
    case "ForkEvent":
      return `${repo} deposunu fork'ladı`;
    case "WatchEvent":
      return `${repo} deposuna yıldız verdi`;
    case "ReleaseEvent":
      return `${repo} için ${event.payload?.release?.tag_name || "yeni"} sürümünü yayımladı`;
    case "MemberEvent":
      return `${repo} deposuna üye ekledi`;
    default:
      return `${repo} deposunda etkinlik`;
  }
}

export function RecentActivity({ events, limit = 12 }) {
  if (!events || events.length === 0) {
    return <div className="empty">Son 90 güne ait herkese açık olay bulunamadı.</div>;
  }
  const recent = events.slice(0, limit);

  return (
    <div>
      {recent.map((event, idx) => {
        const url = event.repo?.name ? `https://github.com/${event.repo.name}` : "https://github.com";
        return (
          <a
            className="feed__row"
            key={event.id || idx}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="feed__kind">{EVENT_LABELS[event.type] || "DİĞER"}</span>
            <span className="feed__text" title={describe(event)}>
              {describe(event)}
            </span>
            <span className="feed__time">{timeAgo(event.created_at)}</span>
          </a>
        );
      })}
    </div>
  );
}
