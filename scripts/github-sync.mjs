import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

/**
 * Optional GitHub REST API sync helper for live stats & top language breakdown.
 * Falls back gracefully when using placeholder username or offline.
 */

const ACCENT_CYCLE = ["yellow", "sky", "mint", "coral", "lilac"];

/**
 * Fetches public GitHub user metrics and language share for `config.username`.
 * Returns a merged config copy without modifying the original input object.
 */
export async function syncWithGitHub(config) {
  const username = config.username?.trim();
  if (!username || username === "your-username") {
    console.log("[sync] Skipping GitHub fetch: set a real 'username' in profile.config.json first.");
    return config;
  }

  const headers = {
    "Accept": "application/vnd.github+json",
    "User-Agent": "neo-brutalist-github-profile"
  };
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers });
    if (!userRes.ok) {
      throw new Error(`GitHub user lookup failed (${userRes.status})`);
    }
    const user = await userRes.json();

    const reposRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      { headers }
    );
    if (!reposRes.ok) {
      throw new Error(`GitHub repos lookup failed (${reposRes.status})`);
    }
    const repos = await reposRes.json();
    const ownRepos = Array.isArray(repos) ? repos.filter((r) => !r.fork) : [];

    const totalStars = ownRepos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
    const langCounts = new Map();
    for (const repo of ownRepos) {
      if (!repo.language) continue;
      langCounts.set(repo.language, (langCounts.get(repo.language) || 0) + Math.max(1, repo.size || 1));
    }

    const languages = buildLanguagePercentages(langCounts, config.languages);

    console.log(`[sync] Synced @${username}: ${user.public_repos} repos, ${totalStars} stars, ${user.followers} followers.`);

    return {
      ...config,
      stats: {
        ...config.stats,
        publicRepos: user.public_repos ?? config.stats.publicRepos,
        totalStars,
        followers: user.followers ?? config.stats.followers
      },
      languages
    };
  } catch (err) {
    console.warn(`[sync] Could not fetch live GitHub stats (${err.message}). Using profile.config.json values.`);
    return config;
  }
}

function buildLanguagePercentages(langCounts, fallback) {
  const entries = [...langCounts.entries()].sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return fallback;

  const total = entries.reduce((sum, [, count]) => sum + count, 0);
  const top = entries.slice(0, 3);
  const restSum = entries.slice(3).reduce((sum, [, count]) => sum + count, 0);

  const slices = top.map(([name, count], idx) => ({
    name,
    percent: Math.max(1, Math.round((count / total) * 100)),
    accent: ACCENT_CYCLE[idx % ACCENT_CYCLE.length]
  }));

  if (restSum > 0) {
    slices.push({
      name: "Other",
      percent: Math.max(1, Math.round((restSum / total) * 100)),
      accent: ACCENT_CYCLE[3]
    });
  }

  // Normalize sum to 100% cleanly on the top language.
  const sum = slices.reduce((acc, s) => acc + s.percent, 0);
  if (sum !== 100 && slices.length > 0) {
    slices[0].percent = Math.max(1, slices[0].percent + (100 - sum));
  }
  return slices;
}
