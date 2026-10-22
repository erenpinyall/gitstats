import { COLORS, EVENT_ICONS, EVENT_LABELS } from "../constants";
import { ScrollReveal } from "./InteractiveEffects";

function timeAgo(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);

  if (diff < 60) return "az önce";
  if (diff < 3600) return `${Math.floor(diff / 60)} dakika önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} saat önce`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} gün önce`;
  return `${Math.floor(diff / 604800)} hafta önce`;
}

function getEventDescription(event) {
  const type = event.type;
  const repo = event.repo?.name || "";

  switch (type) {
    case "PushEvent": {
      const count = event.payload?.commits?.length || 0;
      return `${count} commit${count !== 1 ? "" : ""} Pushed to ${repo}`;
    }
    case "CreateEvent": {
      const refType = event.payload?.ref_type || "";
      const ref = event.payload?.ref || "";
      return `Created ${refType}${ref ? ` "${ref}"` : ""} in ${repo}`;
    }
    case "DeleteEvent": {
      const refType = event.payload?.ref_type || "";
      const ref = event.payload?.ref || "";
      return `Deleted ${refType}${ref ? ` "${ref}"` : ""} in ${repo}`;
    }
    case "IssuesEvent":
      return `${event.payload?.action || ""} issue in ${repo}`;
    case "IssueCommentEvent":
      return `Commented on issue in ${repo}`;
    case "PullRequestEvent":
      return `${event.payload?.action || ""} PR in ${repo}`;
    case "PullRequestReviewEvent":
      return `Reviewed PR in ${repo}`;
    case "ForkEvent":
      return `Forked ${repo}`;
    case "WatchEvent":
      return `Starred ${repo}`;
    case "ReleaseEvent":
      return `Released ${event.payload?.release?.tag_name || ""} in ${repo}`;
    default:
      return `Activity in ${repo}`;
  }
}

export function RecentActivity({ events }) {
  if (!events || events.length === 0) return null;

  const recent = events.slice(0, 15);

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {recent.map((event, idx) => {
          const icon = EVENT_ICONS[event.type] || EVENT_ICONS.Unknown;
          const label = EVENT_LABELS[event.type] || EVENT_LABELS.Unknown;
          const description = getEventDescription(event);

          return (
            <ScrollReveal key={event.id || idx} delay={idx * 0.02}>
              <div
                className="repo-row"
                style={{
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  borderBottom: idx < recent.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                }}
                onClick={() => {
                  if (event.repo?.name) {
                    const [owner, repo] = event.repo.name.split("/");
                    window.open(`https://github.com/${owner}/${repo}`, "_blank");
                  }
                }}
              >
              <span style={{ fontSize: "20px", flexShrink: 0, width: "28px", textAlign: "center" }}>
                {icon}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "13px", color: COLORS.text, lineHeight: "1.4" }}>
                  {description}
                </div>
                <div style={{ fontSize: "11px", color: COLORS.muted, marginTop: "2px" }}>
                  {label} · {timeAgo(event.created_at)}
                </div>
              </div>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
