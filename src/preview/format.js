const NUMBER = new Intl.NumberFormat("tr-TR");
const COMPACT = new Intl.NumberFormat("tr-TR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatNumber = (value) => NUMBER.format(value || 0);
export const compactNumber = (value) =>
  value >= 1000000 ? COMPACT.format(value) : formatNumber(value);

export function short(value, length = 28) {
  if (!value) return "";
  return value.length > length ? `${value.slice(0, length - 1)}…` : value;
}

export function timeAgo(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "az önce";
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} gün önce`;
  return `${Math.floor(diff / 604800)} hafta önce`;
}

export function describeEvent(event) {
  const repo = event.repo?.name || "bilinmeyen repo";
  const action = event.payload?.action;

  switch (event.type) {
    case "PushEvent": {
      const branch = String(event.payload?.ref || "").replace("refs/heads/", "");
      const n = event.payload?.commits?.length || event.payload?.size || 0;
      if (n > 0) return `${repo} deposuna ${n} commit gönderdi`;
      return `${repo} deposunda${branch ? ` “${branch}” dalına` : ""} commit gönderdi`;
    }
    case "CreateEvent": {
      const ref = event.payload?.ref;
      const kind =
        event.payload?.ref_type === "repository" ? "repo" : event.payload?.ref_type;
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

export function formatRepoDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
