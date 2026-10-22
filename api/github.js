const TOKEN = process.env.GITHUB_TOKEN;

const BASE_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "gitstats",
};

if (TOKEN) BASE_HEADERS.Authorization = `Bearer ${TOKEN}`;

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: BASE_HEADERS,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {}
  return { status: res.status, data };
}

export default async function handler(req, res) {
  const { username, type } = req.query;
  if (!username || typeof username !== "string") {
    return res.status(400).json({ error: "username gerekli" });
  }
  const u = encodeURIComponent(username);

  try {
    if (type === "user") {
      const user = await gh(`/users/${u}`);
      if (user.status === 404) return res.status(404).json({ error: "not_found" });
      if (user.status !== 200) return res.status(502).json({ error: "github_error" });
      return res.json({ user: user.data });
    }

    if (type === "repos") {
      const repos = await gh(`/users/${u}/repos?per_page=100&sort=stargazers_count`);
      if (repos.status === 404) return res.status(404).json({ error: "not_found" });
      if (repos.status !== 200) return res.status(502).json({ error: "github_error" });
      return res.json({ repos: repos.data });
    }

    if (type === "events") {
      const events = await gh(`/users/${u}/events?per_page=100`);
      if (events.status === 404) return res.json({ events: [] });
      if (events.status !== 200) return res.status(502).json({ error: "github_error" });
      return res.json({ events: events.data });
    }

    const [user, repos, events] = await Promise.all([
      gh(`/users/${u}`),
      gh(`/users/${u}/repos?per_page=100&sort=stargazers_count`),
      gh(`/users/${u}/events?per_page=100`),
    ]);
    if (user.status === 404) return res.status(404).json({ error: "not_found" });
    if (user.status !== 200 || repos.status !== 200) {
      return res.status(502).json({ error: "github_error" });
    }
    return res.json({
      user: user.data,
      repos: repos.data,
      events: events.status === 200 ? events.data : [],
    });
  } catch (e) {
    return res.status(502).json({ error: "github_error" });
  }
}
